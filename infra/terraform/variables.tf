variable "aws_region" {
  type        = string
  description = "Regiao AWS simulada"
  default     = "us-east-1"
}

variable "aws_endpoint" {
  type        = string
  description = "Endpoint do Floci na rede Docker"
  default     = "http://floci:4566"
}

variable "project_name" {
  type        = string
  description = "Prefixo dos recursos do projeto"
  default     = "daily-log"
}

variable "db_name" {
  type    = string
  default = "daily_log_db"
}

variable "db_username" {
  type    = string
  default = "postgres"
}

variable "db_password" {
  type      = string
  sensitive = true
  default   = "postgres"
}

variable "backend_image_tag" {
  type        = string
  description = "Tag da imagem do backend no ECR"
  default     = "latest"
}

variable "frontend_image_tag" {
  type        = string
  description = "Tag da imagem do frontend no ECR"
  default     = "latest"
}
