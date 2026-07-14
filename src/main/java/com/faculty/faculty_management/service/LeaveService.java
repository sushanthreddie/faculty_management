package com.faculty.faculty_management.service;

import com.faculty.faculty_management.dto.LeaveRequestDTO;
import com.faculty.faculty_management.entity.Faculty;
import com.faculty.faculty_management.entity.LeaveRequest;
import com.faculty.faculty_management.repository.FacultyRepository;
import com.faculty.faculty_management.repository.LeaveRequestRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.util.List;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class LeaveService {

    private final LeaveRequestRepository leaveRequestRepository;
    private final FacultyRepository facultyRepository;
    private final NotificationService notificationService;

    @Transactional
    public LeaveRequestDTO applyLeave(LeaveRequestDTO dto) {
        Faculty faculty = facultyRepository.findById(dto.getFacultyId())
                .orElseThrow(() -> new RuntimeException("Faculty not found"));

        boolean hasOverlap = leaveRequestRepository.existsByFacultyIdAndStatusAndStartDateLessThanEqualAndEndDateGreaterThanEqual(
                faculty.getId(), "APPROVED", dto.getEndDate(), dto.getStartDate());

        if (hasOverlap) {
            throw new RuntimeException("You already have an approved leave during this period");
        }

        LeaveRequest leave = new LeaveRequest();
        leave.setFaculty(faculty);
        leave.setStartDate(dto.getStartDate());
        leave.setEndDate(dto.getEndDate());
        leave.setReason(dto.getReason());
        leave.setStatus("PENDING");

        LeaveRequest saved = leaveRequestRepository.save(leave);

        try {
            notificationService.createNotification(
                    "admin",
                    "New Leave Request",
                    faculty.getName() + " has requested leave from " + dto.getStartDate() + " to " + dto.getEndDate(),
                    "LEAVE_REQUEST",
                    "/leaves"
            );
        } catch (Exception e) {
            System.err.println("Failed to send notification: " + e.getMessage());
        }

        return mapToDTO(saved);
    }

    public List<LeaveRequestDTO> getAllLeaves() {
        return leaveRequestRepository.findAll().stream()
                .map(this::mapToDTO)
                .collect(Collectors.toList());
    }

    public List<LeaveRequestDTO> getLeavesByFaculty(Long facultyId) {
        return leaveRequestRepository.findByFacultyId(facultyId).stream()
                .map(this::mapToDTO)
                .collect(Collectors.toList());
    }

    public List<LeaveRequestDTO> getLeavesByStatus(String status) {
        return leaveRequestRepository.findByStatus(status).stream()
                .map(this::mapToDTO)
                .collect(Collectors.toList());
    }

    public List<LeaveRequestDTO> getLeavesByFacultyAndStatus(Long facultyId, String status) {
        return leaveRequestRepository.findByFacultyIdAndStatus(facultyId, status).stream()
                .map(this::mapToDTO)
                .collect(Collectors.toList());
    }

    public List<LeaveRequestDTO> getPendingLeaves() {
        return leaveRequestRepository.findByStatus("PENDING").stream()
                .map(this::mapToDTO)
                .collect(Collectors.toList());
    }

    @Transactional
    public LeaveRequestDTO approveLeave(Long leaveId, Long adminId) {
        LeaveRequest leave = leaveRequestRepository.findById(leaveId)
                .orElseThrow(() -> new RuntimeException("Leave request not found"));

        Faculty admin = facultyRepository.findById(adminId)
                .orElseThrow(() -> new RuntimeException("Admin not found"));

        if (!"PENDING".equals(leave.getStatus())) {
            throw new RuntimeException("Leave request is already " + leave.getStatus());
        }

        leave.setStatus("APPROVED");
        leave.setApprovedBy(admin);
        leave.setApprovedAt(LocalDateTime.now());

        LeaveRequest saved = leaveRequestRepository.save(leave);

        try {
            notificationService.createNotification(
                    saved.getFaculty().getUser().getUsername(),
                    "Leave Approved",
                    "Your leave request from " + saved.getStartDate() + " to " + saved.getEndDate() + " has been approved.",
                    "LEAVE_APPROVED",
                    "/leaves"
            );
        } catch (Exception e) {
            System.err.println("Failed to send notification: " + e.getMessage());
        }

        return mapToDTO(saved);
    }

    @Transactional
    public LeaveRequestDTO rejectLeave(Long leaveId, Long adminId) {
        LeaveRequest leave = leaveRequestRepository.findById(leaveId)
                .orElseThrow(() -> new RuntimeException("Leave request not found"));

        Faculty admin = facultyRepository.findById(adminId)
                .orElseThrow(() -> new RuntimeException("Admin not found"));

        if (!"PENDING".equals(leave.getStatus())) {
            throw new RuntimeException("Leave request is already " + leave.getStatus());
        }

        leave.setStatus("REJECTED");
        leave.setApprovedBy(admin);
        leave.setApprovedAt(LocalDateTime.now());

        LeaveRequest saved = leaveRequestRepository.save(leave);

        try {
            notificationService.createNotification(
                    saved.getFaculty().getUser().getUsername(),
                    "Leave Rejected",
                    "Your leave request from " + saved.getStartDate() + " to " + saved.getEndDate() + " has been rejected.",
                    "LEAVE_REJECTED",
                    "/leaves"
            );
        } catch (Exception e) {
            System.err.println("Failed to send notification: " + e.getMessage());
        }

        return mapToDTO(saved);
    }

    @Transactional
    public void cancelLeave(Long leaveId) {
        LeaveRequest leave = leaveRequestRepository.findById(leaveId)
                .orElseThrow(() -> new RuntimeException("Leave request not found"));

        if (!"PENDING".equals(leave.getStatus())) {
            throw new RuntimeException("Only pending leave requests can be cancelled");
        }

        leave.setStatus("CANCELLED");
        leaveRequestRepository.save(leave);
    }

    private LeaveRequestDTO mapToDTO(LeaveRequest leave) {
        LeaveRequestDTO dto = new LeaveRequestDTO();
        dto.setId(leave.getId());
        dto.setFacultyId(leave.getFaculty().getId());
        dto.setFacultyName(leave.getFaculty().getName());
        dto.setStartDate(leave.getStartDate());
        dto.setEndDate(leave.getEndDate());
        dto.setReason(leave.getReason());
        dto.setStatus(leave.getStatus());
        if (leave.getApprovedBy() != null) {
            dto.setApprovedById(leave.getApprovedBy().getId());
            dto.setApprovedByName(leave.getApprovedBy().getName());
        }
        dto.setApprovedAt(leave.getApprovedAt());
        dto.setCreatedAt(leave.getCreatedAt());
        return dto;
    }
}