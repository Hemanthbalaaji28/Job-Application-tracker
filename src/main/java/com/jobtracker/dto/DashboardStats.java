package com.jobtracker.dto;

/**
 * Aggregated counts displayed on the JobTrack dashboard.
 */
public record DashboardStats(
        long total,
        long applied,
        long assessment,
        long interview,
        long offer,
        long rejected,
        long withdrawn
) {
}
