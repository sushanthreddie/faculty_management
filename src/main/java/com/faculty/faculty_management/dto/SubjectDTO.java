package com.faculty.faculty_management.dto;

import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@NoArgsConstructor
@AllArgsConstructor
public class SubjectDTO {
    private Long id;
    private String code;
    private String name;
    private String description;
    private Integer credits;
    private Integer semester;
    private Long departmentId;
    private String departmentName;
    private Long facultyId;
    private String facultyName;
}