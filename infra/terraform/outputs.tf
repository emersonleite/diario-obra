output "backend_ecr_repository_url" {
  value = aws_ecr_repository.backend.repository_url
}

output "frontend_ecr_repository_url" {
  value = aws_ecr_repository.frontend.repository_url
}

output "rds_endpoint" {
  value = aws_db_instance.postgres.endpoint
}

output "sqs_queue_url" {
  value = aws_sqs_queue.incidents_queue.url
}

output "s3_evidences_bucket" {
  value = aws_s3_bucket.evidences.bucket
}

output "ecs_cluster_name" {
  value = aws_ecs_cluster.main.name
}
