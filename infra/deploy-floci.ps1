$ErrorActionPreference = "Stop"

$EndpointInternal = "http://floci:4566"
$EndpointHost = "http://localhost:4566"
$Network = "daily-log-network"
$TfDir = (Resolve-Path "./infra/terraform").Path
$ImageTag = (Get-Date -Format "yyyyMMddHHmmss")

function Invoke-Terraform {
    param([string[]]$TfArgs)
    docker run --rm `
        --network $Network `
        -v "${TfDir}:/workspace" `
        -w /workspace `
        hashicorp/terraform:latest `
        @TfArgs
}

function Invoke-AwsCli {
    param([string[]]$AwsArgs)
    docker run --rm `
        --network $Network `
        -e AWS_ACCESS_KEY_ID=test `
        -e AWS_SECRET_ACCESS_KEY=test `
        -e AWS_DEFAULT_REGION=us-east-1 `
        amazon/aws-cli:latest `
        --endpoint-url $EndpointInternal @AwsArgs
}

Write-Host "[1/5] Provisionando infraestrutura com Terraform (IaC)..."
Invoke-Terraform @("init", "-input=false")
Invoke-Terraform @("apply", "-auto-approve", "-input=false", "-var=backend_image_tag=$ImageTag")

$EcrRepoUrl = (Invoke-Terraform @("output", "-raw", "ecr_repository_url")).Trim()
$FrontendBucket = (Invoke-Terraform @("output", "-raw", "s3_frontend_bucket")).Trim()
$CfDistId = (Invoke-Terraform @("output", "-raw", "cloudfront_distribution_id")).Trim()
$CfDomain = (Invoke-Terraform @("output", "-raw", "cloudfront_domain_name")).Trim()

Write-Host "[2/5] Buildando imagem de producao do backend e enviando para o ECR ($EcrRepoUrl:$ImageTag)..."
$LoginPassword = Invoke-AwsCli @("ecr", "get-login-password")
$LoginPassword | docker login --username AWS --password-stdin ($EcrRepoUrl.Split("/")[0])

docker build --target production -t "${EcrRepoUrl}:${ImageTag}" -t "${EcrRepoUrl}:latest" ./backend
docker push "${EcrRepoUrl}:${ImageTag}"
docker push "${EcrRepoUrl}:latest"

Write-Host "[3/5] Atualizando servico ECS (rolling deploy)..."
Invoke-AwsCli @(
    "ecs", "update-service",
    "--cluster", "daily-log-cluster",
    "--service", "daily-log-backend-service",
    "--force-new-deployment"
) | Out-Null

Write-Host "[4/5] Gerando build estatico do frontend (Next.js export) e publicando no S3..."
$TempDir = Join-Path $PSScriptRoot ".tmp-deploy"
$FrontendOutDir = Join-Path $TempDir "frontend-out"
if (Test-Path $FrontendOutDir) { Remove-Item -Recurse -Force $FrontendOutDir }
New-Item -ItemType Directory -Force -Path $FrontendOutDir | Out-Null

$FrontendPath = (Resolve-Path "./frontend").Path
docker run --rm `
    -v "${FrontendPath}:/app" `
    -v "${FrontendOutDir}:/out-export" `
    -w /app `
    -e STATIC_EXPORT=true `
    -e NEXT_PUBLIC_API_URL=http://localhost:3001 `
    node:20-alpine `
    sh -c "npm ci --silent || npm install && npm run build && cp -r out/. /out-export/"

docker run --rm `
    --network $Network `
    -v "${FrontendOutDir}:/site:ro" `
    -e AWS_ACCESS_KEY_ID=test `
    -e AWS_SECRET_ACCESS_KEY=test `
    -e AWS_DEFAULT_REGION=us-east-1 `
    amazon/aws-cli:latest `
    --endpoint-url $EndpointInternal `
    s3 sync /site "s3://$FrontendBucket" --delete

Remove-Item -Recurse -Force $TempDir

Write-Host "[5/5] Invalidando cache do CloudFront ($CfDistId)..."
Invoke-AwsCli @(
    "cloudfront", "create-invalidation",
    "--distribution-id", $CfDistId,
    "--paths", "/*"
) | Out-Null

Write-Host ""
Write-Host "Pipeline concluido com sucesso!"
Write-Host "  - Floci UI:   $EndpointHost/_floci/ui"
Write-Host "  - ECR Repo:   $EcrRepoUrl`:$ImageTag"
Write-Host "  - CloudFront: $CfDomain"
