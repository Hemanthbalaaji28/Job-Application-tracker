package com.jobtracker.service;

import com.jobtracker.dto.DashboardStats;
import com.jobtracker.dto.JobApplicationRequest;
import com.jobtracker.dto.JobApplicationResponse;
import com.jobtracker.entity.ApplicationStatus;

import java.util.List;

/**
 * Service contract for managing job applications and dashboard metrics.
 */
public interface JobApplicationService {

    List<JobApplicationResponse> getAllApplications(ApplicationStatus status, String search);

    JobApplicationResponse getApplicationById(Long id);

    JobApplicationResponse createApplication(JobApplicationRequest request);

    JobApplicationResponse updateApplication(Long id, JobApplicationRequest request);

    JobApplicationResponse updateStatus(Long id, ApplicationStatus status);

    void deleteApplication(Long id);

    DashboardStats getDashboardStats();
}
