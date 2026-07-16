package com.faculty.faculty_management.repository;

import com.faculty.faculty_management.entity.SubstituteAssignment;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.time.LocalDate;
import java.util.List;

@Repository
public interface SubstituteAssignmentRepository extends JpaRepository<SubstituteAssignment, Long> {
    List<SubstituteAssignment> findByDate(LocalDate date);
    List<SubstituteAssignment> findByStatusAndDate(String status, LocalDate date);
    List<SubstituteAssignment> findByOriginalFacultyIdAndDate(Long facultyId, LocalDate date);
    List<SubstituteAssignment> findBySubstituteFacultyIdAndDate(Long facultyId, LocalDate date);
    List<SubstituteAssignment> findBySubstituteFacultyIdAndStatusAndDate(Long facultyId, String status, LocalDate date);
    List<SubstituteAssignment> findByOriginalFacultyIdAndStatusAndDate(Long facultyId, String status, LocalDate date);
}
