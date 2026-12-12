package com.jobtracker.dto;

import com.jobtracker.entity.ApplicationStatus;
import com.jobtracker.entity.JobApplication;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.LocalDateTime;

/**
 * Response payload returned by JobApplication REST endpoints.
 */
public record JobApplicationResponse(
        Long id,
        String companyName,
        String jobTitle,
        String jobType,
        String location,
        BigDecimal salary,
        LocalDate applicationDate,
        ApplicationStatus status,
        String jobUrl,
        LocalDate interviewDate,
        String notes,
        LocalDateTime createdAt
) {
    public static JobApplicationResponse fromEntity(JobApplication entity) {
        return new JobApplicationResponse(
                entity.getId(),
                entity.getCompanyName(),
                entity.getJobTitle(),
                entity.getJobType(),
                entity.getLocation(),
                entity.getSalary(),
                entity.getApplicationDate(),
                entity.getStatus(),
                entity.getJobUrl(),
                entity.getInterviewDate(),
                entity.getNotes(),
                entity.getCreatedAt()
        );
    }
}
