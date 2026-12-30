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
Invoke-Terraform @("apply", "-auto-approve", "-input=false", "-var=backend_image_tag=$ImageTag", "-var=frontend_image_tag=$ImageTag")

$BackendRepoUrl = (Invoke-Terraform @("output", "-raw", "backend_ecr_repository_url")).Trim()
$FrontendRepoUrl = (Invoke-Terraform @("output", "-raw", "frontend_ecr_repository_url")).Trim()

Write-Host "[2/5] Autenticando no ECR do Floci..."
$LoginPassword = Invoke-AwsCli @("ecr", "get-login-password")
$LoginPassword | docker login --username AWS --password-stdin ($BackendRepoUrl.Split("/")[0])

Write-Host "[3/5] Buildando e enviando imagem do backend para o ECR ($BackendRepoUrl`:$ImageTag)..."
docker build --target production -t "${BackendRepoUrl}:${ImageTag}" -t "${BackendRepoUrl}:latest" ./backend
docker push "${BackendRepoUrl}:${ImageTag}"
docker push "${BackendRepoUrl}:latest"

Write-Host "[4/5] Buildando e enviando imagem do frontend para o ECR ($FrontendRepoUrl`:$ImageTag)..."
docker build --target production -t "${FrontendRepoUrl}:${ImageTag}" -t "${FrontendRepoUrl}:latest" ./frontend
docker push "${FrontendRepoUrl}:${ImageTag}"
docker push "${FrontendRepoUrl}:latest"

Write-Host "[5/5] Atualizando servicos ECS (rolling deploy)..."
Invoke-AwsCli @(
    "ecs", "update-service",
    "--cluster", "daily-log-cluster",
    "--service", "daily-log-backend-service",
    "--force-new-deployment"
) | Out-Null

Invoke-AwsCli @(
    "ecs", "update-service",
    "--cluster", "daily-log-cluster",
    "--service", "daily-log-frontend-service",
    "--force-new-deployment"
) | Out-Null

Write-Host ""
Write-Host "Pipeline concluido com sucesso!"
Write-Host "  - Floci UI:     $EndpointHost/_floci/ui"
Write-Host "  - Backend ECR:  ${BackendRepoUrl}:${ImageTag}"
Write-Host "  - Frontend ECR: ${FrontendRepoUrl}:${ImageTag}"
