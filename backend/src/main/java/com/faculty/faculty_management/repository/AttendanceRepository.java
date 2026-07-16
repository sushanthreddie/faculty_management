package com.faculty.faculty_management.repository;

import com.faculty.faculty_management.entity.Attendance;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.time.LocalDate;
import java.util.List;

@Repository
public interface AttendanceRepository extends JpaRepository<Attendance, Long> {
    List<Attendance> findByFacultyId(Long facultyId);

    List<Attendance> findByFacultyIdAndDateBetween(Long facultyId, LocalDate startDate, LocalDate endDate);

    List<Attendance> findByDate(LocalDate date);

    long countByFacultyIdAndStatus(Long facultyId, String status);
}