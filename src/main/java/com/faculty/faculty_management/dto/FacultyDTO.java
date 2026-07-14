package com.faculty.faculty_management.dto;

import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.LocalDate;
import java.time.LocalDateTime;

@Data
@NoArgsConstructor
@AllArgsConstructor
public class FacultyDTO {
    private Long id;
    private String facultyId;
    private String firstName;
    private String lastName;
    private String name;
    private String email;
    private String phone;
    private String designation;
    private LocalDate joiningDate;
    private String qualification;
    private String specialization;
    private String address;
    private Long departmentId;
    private String departmentName;
    private String gender;
    private LocalDate dateOfBirth;
    private String experience;
    private String status;
    private boolean available;
    private String profilePhoto;
    private Long userId;
    private String role;

    // Workload fields
    private Integer todayWorkload;
    private Integer weeklyWorkload;
    private String availableTimeSlot;
    private java.util.List<String> assignedSubjects;
}