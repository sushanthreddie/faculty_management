package com.faculty.faculty_management.repository;

import com.faculty.faculty_management.entity.LeaveRequest;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.time.LocalDate;
import java.util.List;

@Repository
public interface LeaveRequestRepository extends JpaRepository<LeaveRequest, Long> {
    List<LeaveRequest> findByStatus(String status);

    List<LeaveRequest> findByFacultyId(Long facultyId);

    List<LeaveRequest> findByFacultyIdAndStatus(Long facultyId, String status);

    List<LeaveRequest> findByStartDateLessThanEqualAndEndDateGreaterThanEqualAndStatus(
            LocalDate endDate, LocalDate startDate, String status);

    boolean existsByFacultyIdAndStatusAndStartDateLessThanEqualAndEndDateGreaterThanEqual(
            Long facultyId, String status, LocalDate endDate, LocalDate startDate);
}