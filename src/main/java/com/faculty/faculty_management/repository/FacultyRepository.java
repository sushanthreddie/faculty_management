package com.faculty.faculty_management.repository;

import com.faculty.faculty_management.entity.Faculty;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface FacultyRepository extends JpaRepository<Faculty, Long> {
    Optional<Faculty> findByFacultyId(String facultyId);
    List<Faculty> findByDepartmentId(Long departmentId);
    List<Faculty> findByNameContainingIgnoreCase(String name);
    boolean existsByEmail(String email);

    @Query("SELECT COUNT(f) FROM Faculty f")
    long countTotalFaculty();

    // Add these new methods
    List<Faculty> findByStatus(String status);

    @Query("SELECT f FROM Faculty f WHERE f.available = true AND f.status = 'ACTIVE'")
    List<Faculty> findAvailableFaculty();
}