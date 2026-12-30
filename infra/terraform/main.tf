# 1. ECR - Registros de Imagens Docker (Backend e Frontend)
resource "aws_ecr_repository" "backend" {
  name                 = "${var.project_name}-backend"
  image_tag_mutability = "MUTABLE"
  force_delete         = true
}

resource "aws_ecr_repository" "frontend" {
  name                 = "${var.project_name}-frontend"
  image_tag_mutability = "MUTABLE"
  force_delete         = true
}

# 2. RDS - Banco de Dados PostgreSQL
resource "aws_db_instance" "postgres" {
  identifier          = "${var.project_name}-postgres-rds"
  engine              = "postgres"
  instance_class      = "db.t3.micro"
  allocated_storage   = 20
  db_name             = var.db_name
  username            = var.db_username
  password            = var.db_password
  skip_final_snapshot = true
  publicly_accessible = true
}

# 3. SQS - Mensageria com DLQ
resource "aws_sqs_queue" "incidents_dlq" {
  name = "${var.project_name}-critical-incidents-dlq"
}

resource "aws_sqs_queue" "incidents_queue" {
  name = "${var.project_name}-critical-incidents-queue"

  redrive_policy = jsonencode({
    deadLetterTargetArn = aws_sqs_queue.incidents_dlq.arn
    maxReceiveCount     = 3
  })
}

# 4. S3 - Storage de Evidencias (Presigned URLs)
resource "aws_s3_bucket" "evidences" {
  bucket        = "${var.project_name}-incident-evidences"
  force_destroy = true
}

resource "aws_s3_bucket_cors_configuration" "evidences" {
  bucket = aws_s3_bucket.evidences.id

  cors_rule {
    allowed_headers = ["*"]
    allowed_methods = ["GET", "PUT", "POST", "HEAD"]
    allowed_origins = ["http://localhost:3000", "*"]
    expose_headers  = ["ETag"]
    max_age_seconds = 3000
  }
}

# 5. ECS - Cluster e Services (Backend e Frontend)
resource "aws_ecs_cluster" "main" {
  name = "${var.project_name}-cluster"
}

resource "aws_ecs_task_definition" "backend" {
  family                   = "${var.project_name}-backend-task"
  network_mode             = "bridge"
  requires_compatibilities = ["EC2"]
  cpu                      = "256"
  memory                   = "512"

  container_definitions = jsonencode([
    {
      name      = "daily-log-backend"
      image     = "${aws_ecr_repository.backend.repository_url}:${var.backend_image_tag}"
      essential = true
      portMappings = [
        {
          containerPort = 3001
          hostPort      = 3001
          protocol      = "tcp"
        }
      ]
      environment = [
        { name = "NODE_ENV", value = "production" },
        { name = "PORT", value = "3001" },
        { name = "AWS_ENDPOINT_URL", value = var.aws_endpoint },
        { name = "AWS_REGION", value = var.aws_region },
        { name = "AWS_ACCESS_KEY_ID", value = "test" },
        { name = "AWS_SECRET_ACCESS_KEY", value = "test" },
        { name = "RDS_HOST", value = "floci" },
        { name = "RDS_PORT", value = tostring(aws_db_instance.postgres.port) },
        { name = "RDS_DB", value = var.db_name },
        { name = "RDS_USER", value = var.db_username },
        { name = "RDS_PASSWORD", value = var.db_password },
        { name = "SQS_INCIDENTS_QUEUE_URL", value = aws_sqs_queue.incidents_queue.url },
        { name = "S3_EVIDENCES_BUCKET", value = aws_s3_bucket.evidences.bucket }
      ]
    }
  ])
}

resource "aws_ecs_service" "backend" {
  name            = "${var.project_name}-backend-service"
  cluster         = aws_ecs_cluster.main.id
  task_definition = aws_ecs_task_definition.backend.arn
  desired_count   = 1
}

resource "aws_ecs_task_definition" "frontend" {
  family                   = "${var.project_name}-frontend-task"
  network_mode             = "bridge"
  requires_compatibilities = ["EC2"]
  cpu                      = "256"
  memory                   = "512"

  container_definitions = jsonencode([
    {
      name      = "daily-log-frontend"
      image     = "${aws_ecr_repository.frontend.repository_url}:${var.frontend_image_tag}"
      essential = true
      portMappings = [
        {
          containerPort = 3000
          hostPort      = 3000
          protocol      = "tcp"
        }
      ]
      environment = [
        { name = "NODE_ENV", value = "production" },
        { name = "NEXT_PUBLIC_API_URL", value = "http://localhost:3001" }
      ]
    }
  ])
}

resource "aws_ecs_service" "frontend" {
  name            = "${var.project_name}-frontend-service"
  cluster         = aws_ecs_cluster.main.id
  task_definition = aws_ecs_task_definition.frontend.arn
  desired_count   = 1
}
