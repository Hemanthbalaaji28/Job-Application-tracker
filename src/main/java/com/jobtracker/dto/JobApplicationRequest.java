package com.jobtracker.dto;

import com.jobtracker.entity.ApplicationStatus;
import jakarta.validation.constraints.DecimalMin;
import jakarta.validation.constraints.Digits;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Pattern;
import jakarta.validation.constraints.Size;

import java.math.BigDecimal;
import java.time.LocalDate;

/**
 * Request payload for creating or updating a job application.
 */
public record JobApplicationRequest(
        @NotBlank(message = "Company name is required")
        @Size(max = 150, message = "Company name must not exceed 150 characters")
        String companyName,

        @NotBlank(message = "Job title is required")
        @Size(max = 150, message = "Job title must not exceed 150 characters")
        String jobTitle,

        @Size(max = 50, message = "Job type must not exceed 50 characters")
        String jobType,

        @Size(max = 150, message = "Location must not exceed 150 characters")
        String location,

        @DecimalMin(value = "0.00", message = "Salary must be zero or positive")
        @Digits(integer = 10, fraction = 2, message = "Salary can have up to 10 integer digits and 2 decimal places")
        BigDecimal salary,

        @NotNull(message = "Application date is required")
        LocalDate applicationDate,

        @NotNull(message = "Application status is required")
        ApplicationStatus status,

        @Size(max = 500, message = "Job URL must not exceed 500 characters")
        @Pattern(regexp = "^(\\s*|https?://.+)$", message = "Job URL must start with http:// or https://")
        String jobUrl,

        LocalDate interviewDate,

        @Size(max = 5000, message = "Notes must not exceed 5000 characters")
        String notes
) {
}
