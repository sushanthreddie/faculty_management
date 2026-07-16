package com.faculty.faculty_management.dto;

import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.LocalTime;

@Data
@NoArgsConstructor
@AllArgsConstructor
public class TimetableDTO {
    private Long id;
    private Long subjectId;
    private String subjectName;
    private Long facultyId;
    private String facultyName;
    private Long departmentId;
    private String departmentName;
    private String dayOfWeek;
    private LocalTime startTime;
    private LocalTime endTime;
    private String classroom;
    private String semester;
    private String section;
    private boolean isSubstitute;
    private Long substituteFacultyId;
    private String substituteFacultyName;
}