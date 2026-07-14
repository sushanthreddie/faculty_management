package com.faculty.faculty_management.repository;

import com.faculty.faculty_management.entity.Subject;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface SubjectRepository extends JpaRepository<Subject, Long> {
    boolean existsByCode(String code);
    List<Subject> findByDepartmentId(Long departmentId);
    List<Subject> findByFacultyId(Long facultyId);
}