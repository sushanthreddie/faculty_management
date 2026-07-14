package com.faculty.faculty_management.controller;

import com.faculty.faculty_management.dto.TimetableDTO;
import com.faculty.faculty_management.service.TimetableService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/timetable")
@CrossOrigin(origins = "*")
@RequiredArgsConstructor
public class TimetableController {

    private final TimetableService timetableService;

    @PostMapping
    public ResponseEntity<TimetableDTO> createTimetable(@Valid @RequestBody TimetableDTO dto) {
        return ResponseEntity.status(HttpStatus.CREATED).body(timetableService.createTimetable(dto));
    }

    @GetMapping
    public ResponseEntity<List<TimetableDTO>> getAllTimetable() {
        return ResponseEntity.ok(timetableService.getAllTimetable());
    }

    @GetMapping("/faculty/{facultyId}")
    public ResponseEntity<List<TimetableDTO>> getTimetableByFaculty(@PathVariable Long facultyId) {
        return ResponseEntity.ok(timetableService.getTimetableByFaculty(facultyId));
    }

    @GetMapping("/department/{departmentId}")
    public ResponseEntity<List<TimetableDTO>> getTimetableByDepartment(@PathVariable Long departmentId) {
        return ResponseEntity.ok(timetableService.getTimetableByDepartment(departmentId));
    }

    @GetMapping("/day/{day}")
    public ResponseEntity<List<TimetableDTO>> getTimetableByDay(@PathVariable String day) {
        return ResponseEntity.ok(timetableService.getTimetableByDay(day));
    }

    @PutMapping("/{id}")
    public ResponseEntity<TimetableDTO> updateTimetable(@PathVariable Long id, @Valid @RequestBody TimetableDTO dto) {
        return ResponseEntity.ok(timetableService.updateTimetable(id, dto));
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> deleteTimetable(@PathVariable Long id) {
        timetableService.deleteTimetable(id);
        return ResponseEntity.noContent().build();
    }
}