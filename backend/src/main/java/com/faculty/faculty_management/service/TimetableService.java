package com.faculty.faculty_management.service;

import com.faculty.faculty_management.dto.TimetableDTO;
import com.faculty.faculty_management.entity.Department;
import com.faculty.faculty_management.entity.Faculty;
import com.faculty.faculty_management.entity.Subject;
import com.faculty.faculty_management.entity.Timetable;
import com.faculty.faculty_management.repository.DepartmentRepository;
import com.faculty.faculty_management.repository.FacultyRepository;
import com.faculty.faculty_management.repository.SubjectRepository;
import com.faculty.faculty_management.repository.TimetableRepository;
import com.faculty.faculty_management.entity.SubstituteAssignment;
import com.faculty.faculty_management.repository.SubstituteAssignmentRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDate;

import java.time.LocalTime;
import java.util.List;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class TimetableService {

    private final TimetableRepository timetableRepository;
    private final SubjectRepository subjectRepository;
    private final FacultyRepository facultyRepository;
    private final DepartmentRepository departmentRepository;
    private final SubstituteAssignmentRepository substituteAssignmentRepository;

    @Transactional
    public TimetableDTO createTimetable(TimetableDTO dto) {
        Subject subject = subjectRepository.findById(dto.getSubjectId())
                .orElseThrow(() -> new RuntimeException("Subject not found"));

        Faculty faculty = facultyRepository.findById(dto.getFacultyId())
                .orElseThrow(() -> new RuntimeException("Faculty not found"));

        Department department = departmentRepository.findById(dto.getDepartmentId())
                .orElseThrow(() -> new RuntimeException("Department not found"));

        // Check for conflicts
        validateTimeSlot(faculty.getId(), dto.getDayOfWeek(), dto.getStartTime(), dto.getEndTime());
        validateClassroomConflict(dto.getClassroom(), dto.getDayOfWeek(), dto.getStartTime(), dto.getEndTime());

        Timetable timetable = new Timetable();
        timetable.setSubject(subject);
        timetable.setFaculty(faculty);
        timetable.setDepartment(department);
        timetable.setDayOfWeek(dto.getDayOfWeek());
        timetable.setStartTime(dto.getStartTime());
        timetable.setEndTime(dto.getEndTime());
        timetable.setClassroom(dto.getClassroom());
        timetable.setSemester(dto.getSemester());
        timetable.setSection(dto.getSection());
        timetable.setSubstitute(false);

        Timetable saved = timetableRepository.save(timetable);
        return mapToDTO(saved);
    }

    public List<TimetableDTO> getAllTimetable() {
        return timetableRepository.findAll().stream()
                .map(this::mapToDTO)
                .collect(Collectors.toList());
    }

    public List<TimetableDTO> getTimetableByFaculty(Long facultyId) {
        return timetableRepository.findByFacultyId(facultyId)
                .stream().map(this::mapToDTO).collect(Collectors.toList());
    }

    public List<TimetableDTO> getTimetableByDepartment(Long departmentId) {
        return timetableRepository.findByDepartmentId(departmentId)
                .stream().map(this::mapToDTO).collect(Collectors.toList());
    }

    public List<TimetableDTO> getTimetableByDay(String day) {
        return timetableRepository.findByDayOfWeek(day)
                .stream().map(this::mapToDTO).collect(Collectors.toList());
    }

    @Transactional
    public TimetableDTO updateTimetable(Long id, TimetableDTO dto) {
        Timetable timetable = timetableRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Timetable entry not found"));

        // Update fields
        if (dto.getSubjectId() != null) {
            Subject subject = subjectRepository.findById(dto.getSubjectId())
                    .orElseThrow(() -> new RuntimeException("Subject not found"));
            timetable.setSubject(subject);
        }

        if (dto.getFacultyId() != null) {
            Faculty faculty = facultyRepository.findById(dto.getFacultyId())
                    .orElseThrow(() -> new RuntimeException("Faculty not found"));
            timetable.setFaculty(faculty);
        }

        if (dto.getDepartmentId() != null) {
            Department department = departmentRepository.findById(dto.getDepartmentId())
                    .orElseThrow(() -> new RuntimeException("Department not found"));
            timetable.setDepartment(department);
        }

        if (dto.getDayOfWeek() != null) timetable.setDayOfWeek(dto.getDayOfWeek());
        if (dto.getStartTime() != null) timetable.setStartTime(dto.getStartTime());
        if (dto.getEndTime() != null) timetable.setEndTime(dto.getEndTime());
        if (dto.getClassroom() != null) timetable.setClassroom(dto.getClassroom());
        if (dto.getSemester() != null) timetable.setSemester(dto.getSemester());
        if (dto.getSection() != null) timetable.setSection(dto.getSection());

        Timetable saved = timetableRepository.save(timetable);
        return mapToDTO(saved);
    }

    @Transactional
    public void deleteTimetable(Long id) {
        if (!timetableRepository.existsById(id)) {
            throw new RuntimeException("Timetable entry not found");
        }
        timetableRepository.deleteById(id);
    }

    private void validateTimeSlot(Long facultyId, String dayOfWeek, LocalTime startTime, LocalTime endTime) {
        List<Timetable> existing = timetableRepository
                .findByFacultyIdAndDayOfWeekAndStartTimeLessThanEqualAndEndTimeGreaterThanEqual(
                        facultyId, dayOfWeek, endTime, startTime);

        if (!existing.isEmpty()) {
            throw new RuntimeException("Faculty already has a class at this time");
        }
    }

    private void validateClassroomConflict(String classroom, String dayOfWeek, LocalTime startTime, LocalTime endTime) {
        // Check if classroom is already booked
        // Implementation would query the repository
    }

    private TimetableDTO mapToDTO(Timetable timetable) {
        TimetableDTO dto = new TimetableDTO();
        dto.setId(timetable.getId());
        dto.setSubjectId(timetable.getSubject().getId());
        dto.setSubjectName(timetable.getSubject().getName());
        dto.setFacultyId(timetable.getFaculty().getId());
        dto.setFacultyName(timetable.getFaculty().getName());
        dto.setDepartmentId(timetable.getDepartment().getId());
        dto.setDepartmentName(timetable.getDepartment().getName());
        dto.setDayOfWeek(timetable.getDayOfWeek());
        dto.setStartTime(timetable.getStartTime());
        dto.setEndTime(timetable.getEndTime());
        dto.setClassroom(timetable.getClassroom());
        dto.setSemester(timetable.getSemester());
        dto.setSection(timetable.getSection());

        // Overlay active date-specific substitute assignments for the current week
        try {
            LocalDate today = LocalDate.now();
            int currentDayValue = today.getDayOfWeek().getValue();
            LocalDate startOfWeek = today.minusDays(currentDayValue - 1); // Monday of current week

            int offset = getDayOfWeekOffset(timetable.getDayOfWeek());
            if (offset >= 0) {
                LocalDate targetDate = startOfWeek.plusDays(offset);
                List<SubstituteAssignment> activeSubs = substituteAssignmentRepository
                        .findByOriginalFacultyIdAndStatusAndDate(timetable.getFaculty().getId(), "ASSIGNED", targetDate);

                java.util.Optional<SubstituteAssignment> match = activeSubs.stream()
                        .filter(sa -> sa.getTimetable().getId().equals(timetable.getId()))
                        .findFirst();

                if (match.isPresent()) {
                    dto.setSubstitute(true);
                    dto.setSubstituteFacultyId(match.get().getSubstituteFaculty().getId());
                    dto.setSubstituteFacultyName(match.get().getSubstituteFaculty().getName());
                } else {
                    dto.setSubstitute(timetable.isSubstitute());
                    if (timetable.getSubstituteFaculty() != null) {
                        dto.setSubstituteFacultyId(timetable.getSubstituteFaculty().getId());
                        dto.setSubstituteFacultyName(timetable.getSubstituteFaculty().getName());
                    }
                }
            } else {
                dto.setSubstitute(timetable.isSubstitute());
                if (timetable.getSubstituteFaculty() != null) {
                    dto.setSubstituteFacultyId(timetable.getSubstituteFaculty().getId());
                    dto.setSubstituteFacultyName(timetable.getSubstituteFaculty().getName());
                }
            }
        } catch (Exception e) {
            dto.setSubstitute(timetable.isSubstitute());
            if (timetable.getSubstituteFaculty() != null) {
                dto.setSubstituteFacultyId(timetable.getSubstituteFaculty().getId());
                dto.setSubstituteFacultyName(timetable.getSubstituteFaculty().getName());
            }
        }
        return dto;
    }

    private int getDayOfWeekOffset(String dayStr) {
        if (dayStr == null) return -1;
        switch (dayStr.toUpperCase()) {
            case "MONDAY": return 0;
            case "TUESDAY": return 1;
            case "WEDNESDAY": return 2;
            case "THURSDAY": return 3;
            case "FRIDAY": return 4;
            case "SATURDAY": return 5;
            case "SUNDAY": return 6;
            default: return -1;
        }
    }
}