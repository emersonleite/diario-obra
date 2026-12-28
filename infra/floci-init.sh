#!/bin/sh
set -eu

ENDPOINT="${AWS_ENDPOINT_URL:-http://floci:4566}"
export AWS_PAGER=""

echo "[floci-init] Aguardando Floci responder em ${ENDPOINT}..."
MAX_RETRIES=30
COUNT=0
until aws --endpoint-url "${ENDPOINT}" sqs list-queues >/dev/null 2>&1; do
  COUNT=$((COUNT + 1))
  if [ "${COUNT}" -ge "${MAX_RETRIES}" ]; then
    echo "[floci-init] ERRO: Floci nao respondeu apos ${MAX_RETRIES} tentativas."
    exit 1
  fi
  sleep 2
done
echo "[floci-init] Floci disponivel!"

# 1. RDS (Instancia Isolada de Banco de Dados)
echo "[floci-init] Verificando instancia RDS 'daily-log-postgres-rds'..."
if aws --endpoint-url "${ENDPOINT}" rds describe-db-instances --db-instance-identifier daily-log-postgres-rds >/dev/null 2>&1; then
  echo "[floci-init] Instancia RDS 'daily-log-postgres-rds' ja existe."
else
  echo "[floci-init] Criando instancia RDS 'daily-log-postgres-rds'..."
  aws --endpoint-url "${ENDPOINT}" rds create-db-instance \
    --db-instance-identifier daily-log-postgres-rds \
    --engine postgres \
    --db-name daily_log_db \
    --master-username postgres \
    --master-user-password postgres \
    --db-instance-class db.t3.micro \
    --allocated-storage 20 >/dev/null
fi

echo "[floci-init] Aguardando RDS ficar disponivel..."
aws --endpoint-url "${ENDPOINT}" rds wait db-instance-available \
  --db-instance-identifier daily-log-postgres-rds

RDS_ADDRESS=$(aws --endpoint-url "${ENDPOINT}" rds describe-db-instances \
  --db-instance-identifier daily-log-postgres-rds \
  --query "DBInstances[0].Endpoint.Address" \
  --output text)
RDS_PORT=$(aws --endpoint-url "${ENDPOINT}" rds describe-db-instances \
  --db-instance-identifier daily-log-postgres-rds \
  --query "DBInstances[0].Endpoint.Port" \
  --output text)

echo "[floci-init] RDS pronto -> Endpoint.Address=${RDS_ADDRESS}, Endpoint.Port=${RDS_PORT}"

# 2. SQS (Mensageria com DLQ)
echo "[floci-init] Provisionando DLQ 'daily-log-critical-incidents-dlq'..."
DLQ_URL=$(aws --endpoint-url "${ENDPOINT}" sqs create-queue \
  --queue-name daily-log-critical-incidents-dlq \
  --query "QueueUrl" \
  --output text)

DLQ_ARN=$(aws --endpoint-url "${ENDPOINT}" sqs get-queue-attributes \
  --queue-url "${DLQ_URL}" \
  --attribute-names QueueArn \
  --query "Attributes.QueueArn" \
  --output text)

echo "[floci-init] DLQ ARN=${DLQ_ARN}"

cat <<EOF > /tmp/sqs-attributes.json
{
  "RedrivePolicy": "{\"deadLetterTargetArn\":\"${DLQ_ARN}\",\"maxReceiveCount\":\"3\"}"
}
EOF

echo "[floci-init] Provisionando fila principal 'daily-log-critical-incidents-queue'..."
MAIN_QUEUE_URL=$(aws --endpoint-url "${ENDPOINT}" sqs create-queue \
  --queue-name daily-log-critical-incidents-queue \
  --attributes file:///tmp/sqs-attributes.json \
  --query "QueueUrl" \
  --output text)

echo "[floci-init] SQS pronto -> MainQueueUrl=${MAIN_QUEUE_URL}"

# 3. S3 (Storage de Evidencias)
echo "[floci-init] Provisionando bucket S3 'daily-log-incident-evidences'..."
if aws --endpoint-url "${ENDPOINT}" s3api head-bucket --bucket daily-log-incident-evidences >/dev/null 2>&1; then
  echo "[floci-init] Bucket 'daily-log-incident-evidences' ja existe."
else
  aws --endpoint-url "${ENDPOINT}" s3api create-bucket \
    --bucket daily-log-incident-evidences >/dev/null
fi

cat <<'EOF' > /tmp/s3-cors.json
{
  "CORSRules": [
    {
      "AllowedOrigins": ["http://localhost:3000"],
      "AllowedMethods": ["GET", "PUT", "POST", "HEAD"],
      "AllowedHeaders": ["*"],
      "ExposeHeaders": ["ETag"],
      "MaxAgeSeconds": 3000
    }
  ]
}
EOF

aws --endpoint-url "${ENDPOINT}" s3api put-bucket-cors \
  --bucket daily-log-incident-evidences \
  --cors-configuration file:///tmp/s3-cors.json

echo "[floci-init] S3 pronto -> Bucket=daily-log-incident-evidences (CORS configurado)"
echo "[floci-init] Provisionamento concluido com sucesso!"
