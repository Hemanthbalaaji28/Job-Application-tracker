package com.jobtracker.service;

import com.jobtracker.dto.DashboardStats;
import com.jobtracker.dto.JobApplicationRequest;
import com.jobtracker.dto.JobApplicationResponse;
import com.jobtracker.entity.ApplicationStatus;
import com.jobtracker.entity.JobApplication;
import com.jobtracker.exception.ResourceNotFoundException;
import com.jobtracker.repository.JobApplicationRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.EnumMap;
import java.util.List;
import java.util.Map;

/**
 * Default implementation of {@link JobApplicationService}.
 */
@Service
@Transactional(readOnly = true)
public class JobApplicationServiceImpl implements JobApplicationService {

    private final JobApplicationRepository repository;

    public JobApplicationServiceImpl(JobApplicationRepository repository) {
        this.repository = repository;
    }

    @Override
    public List<JobApplicationResponse> getAllApplications(ApplicationStatus status, String search) {
        String trimmedSearch = normalizeOptional(search);
        return repository.searchApplications(status, trimmedSearch)
                .stream()
                .map(JobApplicationResponse::fromEntity)
                .toList();
    }

    @Override
    public JobApplicationResponse getApplicationById(Long id) {
        return JobApplicationResponse.fromEntity(findOrThrow(id));
    }

    @Override
    @Transactional
    public JobApplicationResponse createApplication(JobApplicationRequest request) {
        JobApplication entity = new JobApplication();
        applyRequestToEntity(request, entity);
        JobApplication saved = repository.save(entity);
        return JobApplicationResponse.fromEntity(saved);
    }

    @Override
    @Transactional
    public JobApplicationResponse updateApplication(Long id, JobApplicationRequest request) {
        JobApplication entity = findOrThrow(id);
        applyRequestToEntity(request, entity);
        JobApplication updated = repository.save(entity);
        return JobApplicationResponse.fromEntity(updated);
    }

    @Override
    @Transactional
    public JobApplicationResponse updateStatus(Long id, ApplicationStatus status) {
        JobApplication entity = findOrThrow(id);
        entity.setStatus(status);
        JobApplication updated = repository.save(entity);
        return JobApplicationResponse.fromEntity(updated);
    }

    @Override
    @Transactional
    public void deleteApplication(Long id) {
        JobApplication entity = findOrThrow(id);
        repository.delete(entity);
    }

    @Override
    public DashboardStats getDashboardStats() {
        Map<ApplicationStatus, Long> counts = new EnumMap<>(ApplicationStatus.class);
        for (ApplicationStatus status : ApplicationStatus.values()) {
            counts.put(status, 0L);
        }

        long total = 0L;
        for (Object[] row : repository.countGroupedByStatus()) {
            ApplicationStatus status = (ApplicationStatus) row[0];
            long count = ((Number) row[1]).longValue();
            counts.put(status, count);
            total += count;
        }

        return new DashboardStats(
                total,
                counts.get(ApplicationStatus.APPLIED),
                counts.get(ApplicationStatus.ASSESSMENT),
                counts.get(ApplicationStatus.INTERVIEW),
                counts.get(ApplicationStatus.OFFER),
                counts.get(ApplicationStatus.REJECTED),
                counts.get(ApplicationStatus.WITHDRAWN)
        );
    }

    private JobApplication findOrThrow(Long id) {
        return repository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Job application not found with id: " + id));
    }

    private void applyRequestToEntity(JobApplicationRequest request, JobApplication entity) {
        entity.setCompanyName(request.companyName().trim());
        entity.setJobTitle(request.jobTitle().trim());
        entity.setJobType(normalizeOptional(request.jobType()));
        entity.setLocation(normalizeOptional(request.location()));
        entity.setSalary(request.salary());
        entity.setApplicationDate(request.applicationDate());
        entity.setStatus(request.status());
        entity.setJobUrl(normalizeOptional(request.jobUrl()));
        entity.setInterviewDate(request.interviewDate());
        entity.setNotes(normalizeOptional(request.notes()));
    }

    private String normalizeOptional(String value) {
        if (value == null) {
            return null;
        }
        String trimmed = value.trim();
        return trimmed.isEmpty() ? null : trimmed;
    }
}
