CREATE DATABASE IF NOT EXISTS jobtracker_db
    CHARACTER SET utf8mb4
    COLLATE utf8mb4_unicode_ci;

USE jobtracker_db;

CREATE TABLE IF NOT EXISTS job_applications (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    company_name VARCHAR(150) NOT NULL,
    job_title VARCHAR(150) NOT NULL,
    job_type VARCHAR(50),
    location VARCHAR(150),
    salary DECIMAL(12, 2),
    application_date DATE NOT NULL,
    status VARCHAR(30) NOT NULL DEFAULT 'APPLIED',
    job_url VARCHAR(500),
    interview_date DATE,
    notes TEXT,
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    INDEX idx_status (status),
    INDEX idx_company_name (company_name),
    INDEX idx_application_date (application_date)
);
