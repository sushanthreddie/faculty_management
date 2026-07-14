package com.faculty.faculty_management.service;

import com.faculty.faculty_management.dto.AttendanceDTO;
import com.faculty.faculty_management.entity.Attendance;
import com.faculty.faculty_management.entity.Faculty;
import com.faculty.faculty_management.entity.Subject;
import com.faculty.faculty_management.repository.AttendanceRepository;
import com.faculty.faculty_management.repository.FacultyRepository;
import com.faculty.faculty_management.repository.SubjectRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDate;
import java.util.List;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class AttendanceService {

    private final AttendanceRepository attendanceRepository;
    private final FacultyRepository facultyRepository;
    private final SubjectRepository subjectRepository;

    @Transactional
    public AttendanceDTO markAttendance(AttendanceDTO dto) {
        Faculty faculty = facultyRepository.findById(dto.getFacultyId())
                .orElseThrow(() -> new RuntimeException("Faculty not found"));

        Subject subject = subjectRepository.findById(dto.getSubjectId())
                .orElseThrow(() -> new RuntimeException("Subject not found"));

        Attendance attendance = new Attendance();
        attendance.setFaculty(faculty);
        attendance.setSubject(subject);
        attendance.setDate(dto.getDate());
        attendance.setStatus(dto.getStatus());
        attendance.setMarkedBy(dto.getMarkedBy() != null ? dto.getMarkedBy() : "Admin");

        Attendance saved = attendanceRepository.save(attendance);
        return mapToDTO(saved);
    }

    public List<AttendanceDTO> getAllAttendance() {
        return attendanceRepository.findAll().stream()
                .map(this::mapToDTO)
                .collect(Collectors.toList());
    }

    public List<AttendanceDTO> getAttendanceByFaculty(Long facultyId) {
        return attendanceRepository.findByFacultyId(facultyId).stream()
                .map(this::mapToDTO)
                .collect(Collectors.toList());
    }

    public List<AttendanceDTO> getAttendanceByDate(LocalDate date) {
        return attendanceRepository.findByDate(date).stream()
                .map(this::mapToDTO)
                .collect(Collectors.toList());
    }

    public List<AttendanceDTO> getAttendanceByFacultyAndDate(Long facultyId, LocalDate date) {
        return attendanceRepository.findByFacultyIdAndDateBetween(facultyId, date, date).stream()
                .map(this::mapToDTO)
                .collect(Collectors.toList());
    }

    @Transactional
    public void deleteAttendance(Long id) {
        if (!attendanceRepository.existsById(id)) {
            throw new RuntimeException("Attendance record not found");
        }
        attendanceRepository.deleteById(id);
    }

    private AttendanceDTO mapToDTO(Attendance attendance) {
        AttendanceDTO dto = new AttendanceDTO();
        dto.setId(attendance.getId());
        dto.setFacultyId(attendance.getFaculty().getId());
        dto.setFacultyName(attendance.getFaculty().getName());
        dto.setSubjectId(attendance.getSubject().getId());
        dto.setSubjectName(attendance.getSubject().getName());
        dto.setDate(attendance.getDate());
        dto.setStatus(attendance.getStatus());
        dto.setMarkedBy(attendance.getMarkedBy());
        return dto;
    }
}