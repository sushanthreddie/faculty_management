package com.faculty.faculty_management.exception;

import org.springframework.http.HttpStatus;

/**
 * Thrown by service/controller code for expected, user-facing failures
 * (e.g. "Department not found"). Handled by GlobalExceptionHandler and
 * returned to the frontend as a clean JSON error instead of a raw 500.
 */
public class BusinessException extends RuntimeException {

    private final HttpStatus status;

    public BusinessException(String message) {
        this(message, HttpStatus.BAD_REQUEST);
    }

    public BusinessException(String message, HttpStatus status) {
        super(message);
        this.status = status;
    }

    public HttpStatus getStatus() {
        return status;
    }
}
