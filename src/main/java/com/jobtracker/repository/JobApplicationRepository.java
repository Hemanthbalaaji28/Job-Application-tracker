package com.jobtracker.repository;

import com.jobtracker.entity.ApplicationStatus;
import com.jobtracker.entity.JobApplication;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.util.List;

/**
 * Spring Data JPA repository for {@link JobApplication} entities.
 */
@Repository
public interface JobApplicationRepository extends JpaRepository<JobApplication, Long> {

    @Query("""
            SELECT j FROM JobApplication j
            WHERE (:status IS NULL OR j.status = :status)
              AND (:search IS NULL OR :search = ''
                   OR LOWER(j.companyName) LIKE LOWER(CONCAT('%', :search, '%'))
                   OR LOWER(j.jobTitle) LIKE LOWER(CONCAT('%', :search, '%'))
                   OR LOWER(COALESCE(j.location, '')) LIKE LOWER(CONCAT('%', :search, '%')))
            ORDER BY j.applicationDate DESC, j.createdAt DESC
            """)
    List<JobApplication> searchApplications(
            @Param("status") ApplicationStatus status,
            @Param("search") String search
    );

    @Query("SELECT j.status, COUNT(j) FROM JobApplication j GROUP BY j.status")
    List<Object[]> countGroupedByStatus();
}
