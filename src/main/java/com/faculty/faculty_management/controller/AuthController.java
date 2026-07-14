package com.faculty.faculty_management.controller;

import com.faculty.faculty_management.dto.LoginRequest;
import com.faculty.faculty_management.dto.RegisterRequest;
import com.faculty.faculty_management.entity.Department;
import com.faculty.faculty_management.entity.Faculty;
import com.faculty.faculty_management.entity.User;
import com.faculty.faculty_management.repository.DepartmentRepository;
import com.faculty.faculty_management.repository.FacultyRepository;
import com.faculty.faculty_management.repository.UserRepository;
import com.faculty.faculty_management.service.NotificationService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDateTime;
import java.util.HashMap;
import java.util.Map;

@RestController
@RequestMapping("/api/auth")
@CrossOrigin(origins = "*")
@RequiredArgsConstructor
public class AuthController {

    private final UserRepository userRepository;
    private final FacultyRepository facultyRepository;
    private final DepartmentRepository departmentRepository;
    private final NotificationService notificationService;

    @PostMapping("/login")
    public ResponseEntity<Map<String, Object>> login(@RequestBody LoginRequest loginRequest) {
        Map<String, Object> response = new HashMap<>();

        User user = userRepository.findByUsername(loginRequest.getUsername())
                .orElse(null);

        if (user == null) {
            response.put("success", false);
            response.put("message", "Invalid username or password");
            return ResponseEntity.status(HttpStatus.UNAUTHORIZED).body(response);
        }

        // For demo, check password (in production, use BCrypt)
        if (!loginRequest.getPassword().equals(user.getPassword())) {
            response.put("success", false);
            response.put("message", "Invalid username or password");
            return ResponseEntity.status(HttpStatus.UNAUTHORIZED).body(response);
        }

        // Update last login
        user.setLastLogin(LocalDateTime.now());
        userRepository.save(user);

        response.put("success", true);
        response.put("message", "Login successful");

        Map<String, Object> userData = new HashMap<>();
        userData.put("id", user.getId());
        userData.put("username", user.getUsername());
        userData.put("role", user.getRole());

        if (user.getFaculty() != null) {
            userData.put("facultyId", user.getFaculty().getId());
            userData.put("facultyName", user.getFaculty().getName());
            userData.put("email", user.getFaculty().getEmail());
            userData.put("department", user.getFaculty().getDepartment() != null ?
                    user.getFaculty().getDepartment().getName() : null);
        }

        response.put("user", userData);
        return ResponseEntity.ok(response);
    }

    @PostMapping("/register")
    public ResponseEntity<Map<String, Object>> register(@Valid @RequestBody RegisterRequest request) {
        Map<String, Object> response = new HashMap<>();

        // Check if username exists
        if (userRepository.existsByUsername(request.getUsername())) {
            response.put("success", false);
            response.put("message", "Username already exists");
            return ResponseEntity.status(HttpStatus.BAD_REQUEST).body(response);
        }

        // Check if email exists
        if (facultyRepository.existsByEmail(request.getEmail())) {
            response.put("success", false);
            response.put("message", "Email already registered");
            return ResponseEntity.status(HttpStatus.BAD_REQUEST).body(response);
        }

        // Check if faculty ID exists
        if (facultyRepository.findByFacultyId(request.getFacultyId()).isPresent()) {
            response.put("success", false);
            response.put("message", "Faculty ID already exists");
            return ResponseEntity.status(HttpStatus.BAD_REQUEST).body(response);
        }

        // Create Faculty
        Faculty faculty = new Faculty();
        faculty.setFacultyId(request.getFacultyId());
        faculty.setFirstName(request.getFirstName());
        faculty.setLastName(request.getLastName());
        faculty.setName(request.getFirstName() + " " + request.getLastName());
        faculty.setEmail(request.getEmail());
        faculty.setPhone(request.getPhone());
        faculty.setGender(request.getGender());
        faculty.setDateOfBirth(request.getDateOfBirth());
        faculty.setQualification(request.getQualification());
        faculty.setExperience(request.getExperience());
        faculty.setDesignation(request.getDesignation());
        faculty.setJoiningDate(request.getJoiningDate());
        faculty.setStatus("ACTIVE");
        faculty.setAvailable(true);

        // Set department if provided
        if (request.getDepartmentId() != null) {
            Department department = departmentRepository.findById(request.getDepartmentId())
                    .orElseThrow(() -> new RuntimeException("Department not found"));
            faculty.setDepartment(department);
        } else {
            throw new RuntimeException("Department is required");
        }

        if (request.getProfilePhoto() != null) {
            faculty.setProfilePhoto(request.getProfilePhoto());
        }

        Faculty savedFaculty = facultyRepository.save(faculty);

        // Create User
        User user = new User();
        user.setUsername(request.getUsername());
        user.setPassword(request.getPassword()); // In production, hash this
        
        String assignedRole = "FACULTY";
        if (request.getRole() != null && !request.getRole().isEmpty()) {
            String roleUpper = request.getRole().toUpperCase();
            if (roleUpper.equals("ADMIN") || roleUpper.equals("FACULTY")) {
                assignedRole = roleUpper;
            }
        }
        user.setRole(assignedRole);
        user.setFaculty(savedFaculty);
        user.setActive(true);
        user.setFirstLogin(true);

        userRepository.save(user);

        // Send notification
        notificationService.createNotification(
                "admin",
                "New Faculty Registered",
                request.getFirstName() + " " + request.getLastName() + " has been registered as " + assignedRole.toLowerCase(),
                "FACULTY_REGISTERED",
                "/faculty"
        );

        response.put("success", true);
        response.put("message", "Faculty registered successfully");
        response.put("facultyId", savedFaculty.getId());
        return ResponseEntity.status(HttpStatus.CREATED).body(response);
    }

    @PostMapping("/logout")
    public ResponseEntity<Map<String, String>> logout() {
        Map<String, String> response = new HashMap<>();
        response.put("success", "true");
        response.put("message", "Logout successful");
        return ResponseEntity.ok(response);
    }

    @PostMapping("/change-password")
    public ResponseEntity<Map<String, Object>> changePassword(
            @RequestHeader("X-User-Id") Long userId,
            @RequestBody Map<String, String> requestBody) {
        Map<String, Object> response = new HashMap<>();
        String currentPassword = requestBody.get("currentPassword");
        String newPassword = requestBody.get("newPassword");
        String confirmPassword = requestBody.get("confirmPassword");

        if (currentPassword == null || newPassword == null || confirmPassword == null) {
            response.put("success", false);
            response.put("message", "All fields are required");
            return ResponseEntity.badRequest().body(response);
        }

        if (!newPassword.equals(confirmPassword)) {
            response.put("success", false);
            response.put("message", "New password and confirmation password do not match");
            return ResponseEntity.badRequest().body(response);
        }

        User user = userRepository.findById(userId).orElse(null);
        if (user == null) {
            response.put("success", false);
            response.put("message", "User not found");
            return ResponseEntity.status(HttpStatus.UNAUTHORIZED).body(response);
        }

        if (!currentPassword.equals(user.getPassword())) {
            response.put("success", false);
            response.put("message", "Incorrect current password");
            return ResponseEntity.badRequest().body(response);
        }

        user.setPassword(newPassword);
        userRepository.save(user);

        response.put("success", true);
        response.put("message", "Password changed successfully");
        return ResponseEntity.ok(response);
    }

    @GetMapping("/validate-email")
    public ResponseEntity<Map<String, Object>> validateEmail(@RequestParam String email) {
        Map<String, Object> response = new HashMap<>();
        boolean exists = facultyRepository.existsByEmail(email);
        response.put("available", !exists);
        return ResponseEntity.ok(response);
    }

    @GetMapping("/validate-username")
    public ResponseEntity<Map<String, Object>> validateUsername(@RequestParam String username) {
        Map<String, Object> response = new HashMap<>();
        boolean exists = userRepository.existsByUsername(username);
        response.put("available", !exists);
        return ResponseEntity.ok(response);
    }

    @GetMapping("/validate-faculty-id")
    public ResponseEntity<Map<String, Object>> validateFacultyId(@RequestParam String facultyId) {
        Map<String, Object> response = new HashMap<>();
        boolean exists = facultyRepository.findByFacultyId(facultyId).isPresent();
        response.put("available", !exists);
        return ResponseEntity.ok(response);
    }
}