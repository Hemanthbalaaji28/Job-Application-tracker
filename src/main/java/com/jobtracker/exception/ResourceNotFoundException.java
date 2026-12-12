package com.jobtracker.exception;

/**
 * Exception thrown when a requested job application does not exist.
 */
public class ResourceNotFoundException extends RuntimeException {

    public ResourceNotFoundException(String message) {
        super(message);
    }
}
