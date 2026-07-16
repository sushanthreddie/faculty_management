package com.faculty.faculty_management.controller;

import com.faculty.faculty_management.dto.AttendanceDTO;
import com.faculty.faculty_management.service.AttendanceService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDate;
import java.util.List;

@RestController
@RequestMapping("/api/attendance")
@CrossOrigin(origins = "*")
@RequiredArgsConstructor
public class AttendanceController {

    private final AttendanceService attendanceService;

    @PostMapping
    public ResponseEntity<AttendanceDTO> markAttendance(@Valid @RequestBody AttendanceDTO dto) {
        return ResponseEntity.status(HttpStatus.CREATED).body(attendanceService.markAttendance(dto));
    }

    @GetMapping
    public ResponseEntity<List<AttendanceDTO>> getAttendance(
            @RequestParam(required = false) LocalDate date,
            @RequestParam(required = false) Long facultyId,
            @RequestParam(required = false) String status) {
        if (date != null && facultyId != null) {
            return ResponseEntity.ok(attendanceService.getAttendanceByFacultyAndDate(facultyId, date));
        } else if (facultyId != null) {
            return ResponseEntity.ok(attendanceService.getAttendanceByFaculty(facultyId));
        } else if (date != null) {
            return ResponseEntity.ok(attendanceService.getAttendanceByDate(date));
        }
        return ResponseEntity.ok(attendanceService.getAllAttendance());
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> deleteAttendance(@PathVariable Long id) {
        attendanceService.deleteAttendance(id);
        return ResponseEntity.noContent().build();
    }
}