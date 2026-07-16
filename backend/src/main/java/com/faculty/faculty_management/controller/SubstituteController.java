package com.faculty.faculty_management.controller;

import com.faculty.faculty_management.dto.FacultyDTO;
import com.faculty.faculty_management.dto.SubstituteAssignmentDTO;
import com.faculty.faculty_management.service.SubstituteService;
import lombok.RequiredArgsConstructor;
import org.springframework.format.annotation.DateTimeFormat;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDate;
import java.util.List;

@RestController
@RequestMapping("/api/substitutes")
@CrossOrigin(origins = "*")
@RequiredArgsConstructor
public class SubstituteController {

    private final SubstituteService substituteService;

    @GetMapping
    public ResponseEntity<List<SubstituteAssignmentDTO>> getSubstituteHistory() {
        return ResponseEntity.ok(substituteService.getSubstituteHistory());
    }

    @GetMapping("/date/{date}")
    public ResponseEntity<List<SubstituteAssignmentDTO>> getActiveSubstitutesForDate(
            @PathVariable @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate date) {
        return ResponseEntity.ok(substituteService.getActiveSubstitutesForDate(date));
    }

    @GetMapping("/available-faculty")
    public ResponseEntity<List<FacultyDTO>> getAvailableSubstituteFaculty(
            @RequestParam Long timetableId,
            @RequestParam @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate date) {
        return ResponseEntity.ok(substituteService.getAvailableSubstituteFaculty(timetableId, date));
    }

    @PostMapping
    public ResponseEntity<SubstituteAssignmentDTO> assignSubstitute(@RequestBody SubstituteAssignmentDTO dto) {
        return ResponseEntity.ok(substituteService.assignSubstitute(dto));
    }

    @PutMapping("/{id}")
    public ResponseEntity<SubstituteAssignmentDTO> reassignSubstitute(
            @PathVariable Long id,
            @RequestParam Long substituteFacultyId) {
        return ResponseEntity.ok(substituteService.reassignSubstitute(id, substituteFacultyId));
    }

    @PutMapping("/{id}/cancel")
    public ResponseEntity<Void> cancelSubstitute(@PathVariable Long id) {
        substituteService.cancelSubstitute(id);
        return ResponseEntity.ok().build();
    }
}
