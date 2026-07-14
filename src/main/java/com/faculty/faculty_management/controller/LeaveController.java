package com.faculty.faculty_management.controller;

import com.faculty.faculty_management.dto.LeaveRequestDTO;
import com.faculty.faculty_management.service.LeaveService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/leaves")
@CrossOrigin(origins = "*")
@RequiredArgsConstructor
public class LeaveController {

    private final LeaveService leaveService;

    @PostMapping
    public ResponseEntity<LeaveRequestDTO> applyLeave(@Valid @RequestBody LeaveRequestDTO dto) {
        return ResponseEntity.status(HttpStatus.CREATED).body(leaveService.applyLeave(dto));
    }

    @GetMapping
    public ResponseEntity<List<LeaveRequestDTO>> getLeaves(
            @RequestParam(required = false) String status,
            @RequestParam(required = false) Long facultyId) {
        if (status != null && facultyId != null) {
            return ResponseEntity.ok(leaveService.getLeavesByFacultyAndStatus(facultyId, status));
        } else if (status != null) {
            return ResponseEntity.ok(leaveService.getLeavesByStatus(status));
        } else if (facultyId != null) {
            return ResponseEntity.ok(leaveService.getLeavesByFaculty(facultyId));
        }
        return ResponseEntity.ok(leaveService.getAllLeaves());
    }

    @GetMapping("/pending")
    public ResponseEntity<List<LeaveRequestDTO>> getPendingLeaves() {
        return ResponseEntity.ok(leaveService.getPendingLeaves());
    }

    @PutMapping("/{id}/approve")
    public ResponseEntity<LeaveRequestDTO> approveLeave(
            @PathVariable Long id,
            @RequestParam Long adminId) {
        return ResponseEntity.ok(leaveService.approveLeave(id, adminId));
    }

    @PutMapping("/{id}/reject")
    public ResponseEntity<LeaveRequestDTO> rejectLeave(
            @PathVariable Long id,
            @RequestParam Long adminId) {
        return ResponseEntity.ok(leaveService.rejectLeave(id, adminId));
    }

    @PutMapping("/{id}/cancel")
    public ResponseEntity<Void> cancelLeave(@PathVariable Long id) {
        leaveService.cancelLeave(id);
        return ResponseEntity.noContent().build();
    }
}