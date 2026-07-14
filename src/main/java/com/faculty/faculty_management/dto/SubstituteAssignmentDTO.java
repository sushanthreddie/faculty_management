package com.faculty.faculty_management.dto;

import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.LocalDate;
import java.time.LocalTime;

@Data
@NoArgsConstructor
@AllArgsConstructor
public class SubstituteAssignmentDTO {
    private Long id;
    private Long timetableId;
    private Long originalFacultyId;
    private String originalFacultyName;
    private Long substituteFacultyId;
    private String substituteFacultyName;
    private LocalDate date;
    private String status; // ASSIGNED, CANCELLED
    private String subjectName;
    private LocalTime startTime;
    private LocalTime endTime;
    private String classroom;
    private String semester;
    private String section;
}
