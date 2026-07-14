package com.faculty.faculty_management.dto;

import jakarta.validation.constraints.NotNull;
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.LocalDate;

@Data
@NoArgsConstructor
@AllArgsConstructor
public class AttendanceDTO {
    private Long id;

    @NotNull(message = "Faculty ID is required")
    private Long facultyId;

    private String facultyName;

    @NotNull(message = "Subject ID is required")
    private Long subjectId;

    private String subjectName;

    @NotNull(message = "Date is required")
    private LocalDate date;

    @NotNull(message = "Status is required")
    private String status; // PRESENT, ABSENT, LEAVE

    private String markedBy;
}