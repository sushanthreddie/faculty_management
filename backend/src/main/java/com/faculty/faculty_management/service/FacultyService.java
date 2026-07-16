package com.faculty.faculty_management.service;

import com.faculty.faculty_management.dto.FacultyDTO;
import com.faculty.faculty_management.entity.Department;
import com.faculty.faculty_management.entity.Faculty;
import com.faculty.faculty_management.entity.User;
import com.faculty.faculty_management.repository.DepartmentRepository;
import com.faculty.faculty_management.repository.FacultyRepository;
import com.faculty.faculty_management.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class FacultyService {

    private final FacultyRepository facultyRepository;
    private final DepartmentRepository departmentRepository;
    private final UserRepository userRepository;

    @Transactional
    public FacultyDTO createFaculty(FacultyDTO facultyDTO) {
        if (facultyRepository.existsByEmail(facultyDTO.getEmail())) {
            throw new RuntimeException("Faculty with this email already exists");
        }

        if (facultyDTO.getFacultyId() != null &&
                facultyRepository.findByFacultyId(facultyDTO.getFacultyId()).isPresent()) {
            throw new RuntimeException("Faculty ID already exists");
        }

        Department department = departmentRepository.findById(facultyDTO.getDepartmentId())
                .orElseThrow(() -> new RuntimeException("Department not found"));

        Faculty faculty = new Faculty();
        faculty.setFacultyId(facultyDTO.getFacultyId());
        faculty.setFirstName(facultyDTO.getFirstName());
        faculty.setLastName(facultyDTO.getLastName());
        faculty.setName(facultyDTO.getName());
        faculty.setEmail(facultyDTO.getEmail());
        faculty.setPhone(facultyDTO.getPhone());
        faculty.setDesignation(facultyDTO.getDesignation());
        faculty.setJoiningDate(facultyDTO.getJoiningDate());
        faculty.setQualification(facultyDTO.getQualification());
        faculty.setSpecialization(facultyDTO.getSpecialization());
        faculty.setAddress(facultyDTO.getAddress());
        faculty.setDepartment(department);
        faculty.setGender(facultyDTO.getGender());
        faculty.setDateOfBirth(facultyDTO.getDateOfBirth());
        faculty.setExperience(facultyDTO.getExperience());
        faculty.setStatus("ACTIVE");
        faculty.setAvailable(true);

        Faculty saved = facultyRepository.save(faculty);
        return mapToDTO(saved);
    }

    public List<FacultyDTO> getAllFaculty() {
        return facultyRepository.findAll().stream()
                .map(this::mapToDTO)
                .collect(Collectors.toList());
    }

    public Page<FacultyDTO> getAllFacultyPaginated(Pageable pageable) {
        return facultyRepository.findAll(pageable).map(this::mapToDTO);
    }

    public FacultyDTO getFacultyById(Long id) {
        Faculty faculty = facultyRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Faculty not found"));
        return mapToDTO(faculty);
    }

    public FacultyDTO getFacultyByUserId(Long userId) {
        User user = userRepository.findById(userId)
                .orElseThrow(() -> new RuntimeException("User not found"));
        if (user.getFaculty() == null) {
            throw new RuntimeException("Faculty not found for this user");
        }
        return mapToDTO(user.getFaculty());
    }

    @Transactional
    public FacultyDTO updateFaculty(Long id, FacultyDTO facultyDTO) {
        Faculty faculty = facultyRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Faculty not found"));

        // Check the HTTP headers to see if caller is a FACULTY
        org.springframework.web.context.request.ServletRequestAttributes attrs =
                (org.springframework.web.context.request.ServletRequestAttributes)
                org.springframework.web.context.request.RequestContextHolder.getRequestAttributes();

        boolean isFacultyRole = false;
        if (attrs != null) {
            jakarta.servlet.http.HttpServletRequest request = attrs.getRequest();
            String userRole = request.getHeader("X-User-Role");
            String userIdStr = request.getHeader("X-User-Id");
            if ("FACULTY".equalsIgnoreCase(userRole)) {
                isFacultyRole = true;
                // Verify that they are updating their own profile
                if (faculty.getUser() == null || !faculty.getUser().getId().toString().equals(userIdStr)) {
                    throw new RuntimeException("Unauthorized: You can only edit your own profile");
                }
            }
        }

        if (isFacultyRole) {
            // Faculty can only edit permitted personal fields: phone, address, and profile photo
            if (facultyDTO.getPhone() != null) faculty.setPhone(facultyDTO.getPhone());
            if (facultyDTO.getAddress() != null) faculty.setAddress(facultyDTO.getAddress());
            if (facultyDTO.getProfilePhoto() != null) faculty.setProfilePhoto(facultyDTO.getProfilePhoto());
        } else {
            // Admin (or Seeder) can edit all details
            Department department = departmentRepository.findById(facultyDTO.getDepartmentId())
                    .orElseThrow(() -> new RuntimeException("Department not found"));

            faculty.setName(facultyDTO.getName());
            faculty.setEmail(facultyDTO.getEmail());
            faculty.setPhone(facultyDTO.getPhone());
            faculty.setDesignation(facultyDTO.getDesignation());
            if (facultyDTO.getJoiningDate() != null) faculty.setJoiningDate(facultyDTO.getJoiningDate());
            faculty.setQualification(facultyDTO.getQualification());
            faculty.setSpecialization(facultyDTO.getSpecialization());
            faculty.setAddress(facultyDTO.getAddress());
            faculty.setDepartment(department);
            faculty.setGender(facultyDTO.getGender());
            if (facultyDTO.getDateOfBirth() != null) faculty.setDateOfBirth(facultyDTO.getDateOfBirth());
            faculty.setExperience(facultyDTO.getExperience());
            faculty.setStatus(facultyDTO.getStatus());
            if (facultyDTO.getProfilePhoto() != null) faculty.setProfilePhoto(facultyDTO.getProfilePhoto());
        }

        Faculty updated = facultyRepository.save(faculty);
        return mapToDTO(updated);
    }

    @Transactional
    public void deleteFaculty(Long id) {
        if (!facultyRepository.existsById(id)) {
            throw new RuntimeException("Faculty not found");
        }
        facultyRepository.deleteById(id);
    }

    public long getTotalFacultyCount() {
        return facultyRepository.countTotalFaculty();
    }

    public List<FacultyDTO> getAvailableFaculty() {
        return facultyRepository.findAvailableFaculty().stream()
                .map(this::mapToDTO)
                .collect(Collectors.toList());
    }

    public List<FacultyDTO> getFacultyByDepartment(Long departmentId) {
        return facultyRepository.findByDepartmentId(departmentId).stream()
                .map(this::mapToDTO)
                .collect(Collectors.toList());
    }

    public List<FacultyDTO> searchFaculty(String query) {
        return facultyRepository.findByNameContainingIgnoreCase(query).stream()
                .map(this::mapToDTO)
                .collect(Collectors.toList());
    }

    private FacultyDTO mapToDTO(Faculty faculty) {
        FacultyDTO dto = new FacultyDTO();
        dto.setId(faculty.getId());
        dto.setFacultyId(faculty.getFacultyId());
        dto.setFirstName(faculty.getFirstName());
        dto.setLastName(faculty.getLastName());
        dto.setName(faculty.getName());
        dto.setEmail(faculty.getEmail());
        dto.setPhone(faculty.getPhone());
        dto.setDesignation(faculty.getDesignation());
        dto.setJoiningDate(faculty.getJoiningDate());
        dto.setQualification(faculty.getQualification());
        dto.setSpecialization(faculty.getSpecialization());
        dto.setAddress(faculty.getAddress());
        dto.setDepartmentId(faculty.getDepartment().getId());
        dto.setDepartmentName(faculty.getDepartment().getName());
        dto.setGender(faculty.getGender());
        dto.setDateOfBirth(faculty.getDateOfBirth());
        dto.setExperience(faculty.getExperience());
        dto.setStatus(faculty.getStatus());
        dto.setAvailable(faculty.isAvailable());
        dto.setProfilePhoto(faculty.getProfilePhoto());
        if (faculty.getUser() != null) {
            dto.setUserId(faculty.getUser().getId());
            dto.setRole(faculty.getUser().getRole());
        }
        return dto;
    }
}