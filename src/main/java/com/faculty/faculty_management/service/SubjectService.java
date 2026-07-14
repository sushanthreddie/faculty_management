package com.faculty.faculty_management.service;

import com.faculty.faculty_management.dto.SubjectDTO;
import com.faculty.faculty_management.entity.Department;
import com.faculty.faculty_management.entity.Faculty;
import com.faculty.faculty_management.entity.Subject;
import com.faculty.faculty_management.repository.DepartmentRepository;
import com.faculty.faculty_management.repository.FacultyRepository;
import com.faculty.faculty_management.repository.SubjectRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
@RequiredArgsConstructor
public class SubjectService {

    private final SubjectRepository subjectRepository;
    private final DepartmentRepository departmentRepository;
    private final FacultyRepository facultyRepository;

    @Transactional
    public SubjectDTO createSubject(SubjectDTO dto) {
        if (subjectRepository.existsByCode(dto.getCode())) {
            throw new RuntimeException("Subject code already exists");
        }

        Department department = departmentRepository.findById(dto.getDepartmentId())
                .orElseThrow(() -> new RuntimeException("Department not found"));

        Subject subject = new Subject();
        subject.setCode(dto.getCode());
        subject.setName(dto.getName());
        subject.setDescription(dto.getDescription());
        subject.setCredits(dto.getCredits());
        subject.setSemester(dto.getSemester());
        subject.setDepartment(department);

        if (dto.getFacultyId() != null) {
            Faculty faculty = facultyRepository.findById(dto.getFacultyId())
                    .orElseThrow(() -> new RuntimeException("Faculty not found"));
            subject.setFaculty(faculty);
        }

        Subject saved = subjectRepository.save(subject);
        return mapToDTO(saved);
    }

    public Page<SubjectDTO> getAllSubjects(Pageable pageable) {
        return subjectRepository.findAll(pageable).map(this::mapToDTO);
    }

    public SubjectDTO getSubjectById(Long id) {
        Subject subject = subjectRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Subject not found"));
        return mapToDTO(subject);
    }

    @Transactional
    public SubjectDTO updateSubject(Long id, SubjectDTO dto) {
        Subject subject = subjectRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Subject not found"));

        subject.setName(dto.getName());
        subject.setDescription(dto.getDescription());
        subject.setCredits(dto.getCredits());
        subject.setSemester(dto.getSemester());

        if (dto.getDepartmentId() != null) {
            Department department = departmentRepository.findById(dto.getDepartmentId())
                    .orElseThrow(() -> new RuntimeException("Department not found"));
            subject.setDepartment(department);
        }

        if (dto.getFacultyId() != null) {
            Faculty faculty = facultyRepository.findById(dto.getFacultyId())
                    .orElseThrow(() -> new RuntimeException("Faculty not found"));
            subject.setFaculty(faculty);
        }

        Subject updated = subjectRepository.save(subject);
        return mapToDTO(updated);
    }

    @Transactional
    public void deleteSubject(Long id) {
        if (!subjectRepository.existsById(id)) {
            throw new RuntimeException("Subject not found");
        }
        subjectRepository.deleteById(id);
    }

    private SubjectDTO mapToDTO(Subject subject) {
        SubjectDTO dto = new SubjectDTO();
        dto.setId(subject.getId());
        dto.setCode(subject.getCode());
        dto.setName(subject.getName());
        dto.setDescription(subject.getDescription());
        dto.setCredits(subject.getCredits());
        dto.setSemester(subject.getSemester());
        dto.setDepartmentId(subject.getDepartment().getId());
        dto.setDepartmentName(subject.getDepartment().getName());
        if (subject.getFaculty() != null) {
            dto.setFacultyId(subject.getFaculty().getId());
            dto.setFacultyName(subject.getFaculty().getName());
        }
        return dto;
    }
}