package com.jobtracker.dto;

import com.jobtracker.entity.ApplicationStatus;
import jakarta.validation.constraints.NotNull;

/**
 * Payload for updating only the status of a job application.
 */
public record StatusUpdateRequest(
        @NotNull(message = "Status is required")
        ApplicationStatus status
) {
}
