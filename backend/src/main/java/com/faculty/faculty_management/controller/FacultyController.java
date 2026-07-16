package com.faculty.faculty_management.controller;

import com.faculty.faculty_management.dto.FacultyDTO;
import com.faculty.faculty_management.dto.RegisterRequest;
import com.faculty.faculty_management.service.FacultyService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/faculty")
@CrossOrigin(origins = "*")
@RequiredArgsConstructor
public class FacultyController {

    private final FacultyService facultyService;

    @PostMapping
    public ResponseEntity<FacultyDTO> createFaculty(@Valid @RequestBody FacultyDTO facultyDTO) {
        FacultyDTO created = facultyService.createFaculty(facultyDTO);
        return ResponseEntity.status(HttpStatus.CREATED).body(created);
    }

    @GetMapping
    public ResponseEntity<List<FacultyDTO>> getAllFaculty() {
        return ResponseEntity.ok(facultyService.getAllFaculty());
    }

    @GetMapping("/paginated")
    public ResponseEntity<Page<FacultyDTO>> getFacultyPaginated(
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "10") int size) {
        Pageable pageable = PageRequest.of(page, size);
        return ResponseEntity.ok(facultyService.getAllFacultyPaginated(pageable));
    }

    @GetMapping("/{id}")
    public ResponseEntity<FacultyDTO> getFacultyById(@PathVariable Long id) {
        return ResponseEntity.ok(facultyService.getFacultyById(id));
    }

    @GetMapping("/user/{userId}")
    public ResponseEntity<FacultyDTO> getFacultyByUserId(@PathVariable Long userId) {
        return ResponseEntity.ok(facultyService.getFacultyByUserId(userId));
    }

    @PutMapping("/{id}")
    public ResponseEntity<FacultyDTO> updateFaculty(
            @PathVariable Long id,
            @Valid @RequestBody FacultyDTO facultyDTO) {
        return ResponseEntity.ok(facultyService.updateFaculty(id, facultyDTO));
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> deleteFaculty(@PathVariable Long id) {
        facultyService.deleteFaculty(id);
        return ResponseEntity.noContent().build();
    }

    @GetMapping("/count")
    public ResponseEntity<Long> getTotalFacultyCount() {
        return ResponseEntity.ok(facultyService.getTotalFacultyCount());
    }

    @GetMapping("/available")
    public ResponseEntity<List<FacultyDTO>> getAvailableFaculty() {
        return ResponseEntity.ok(facultyService.getAvailableFaculty());
    }

    @GetMapping("/department/{departmentId}")
    public ResponseEntity<List<FacultyDTO>> getFacultyByDepartment(@PathVariable Long departmentId) {
        return ResponseEntity.ok(facultyService.getFacultyByDepartment(departmentId));
    }

    @GetMapping("/search")
    public ResponseEntity<List<FacultyDTO>> searchFaculty(@RequestParam String query) {
        return ResponseEntity.ok(facultyService.searchFaculty(query));
    }
}