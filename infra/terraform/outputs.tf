output "ecr_repository_url" {
  value = aws_ecr_repository.backend.repository_url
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

output "s3_frontend_bucket" {
  value = aws_s3_bucket.frontend.bucket
}

output "cloudfront_distribution_id" {
  value = aws_cloudfront_distribution.frontend.id
}

output "cloudfront_domain_name" {
  value = aws_cloudfront_distribution.frontend.domain_name
}
