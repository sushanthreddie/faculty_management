package com.faculty.faculty_management.service;

import com.faculty.faculty_management.dto.FacultyDTO;
import com.faculty.faculty_management.dto.SubstituteAssignmentDTO;
import com.faculty.faculty_management.entity.*;
import com.faculty.faculty_management.repository.*;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDate;
import java.time.LocalDateTime;
import java.time.LocalTime;
import java.util.ArrayList;
import java.util.List;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class SubstituteService {

    private final SubstituteAssignmentRepository substituteAssignmentRepository;
    private final TimetableRepository timetableRepository;
    private final FacultyRepository facultyRepository;
    private final LeaveRequestRepository leaveRequestRepository;
    private final NotificationService notificationService;
    private final SubjectRepository subjectRepository;

    public List<SubstituteAssignmentDTO> getSubstituteHistory() {
        return substituteAssignmentRepository.findAll().stream()
                .map(this::mapToDTO)
                .collect(Collectors.toList());
    }

    public List<SubstituteAssignmentDTO> getActiveSubstitutesForDate(LocalDate date) {
        return substituteAssignmentRepository.findByStatusAndDate("ASSIGNED", date).stream()
                .map(this::mapToDTO)
                .collect(Collectors.toList());
    }

    public List<FacultyDTO> getAvailableSubstituteFaculty(Long timetableId, LocalDate date) {
        Timetable slot = timetableRepository.findById(timetableId)
                .orElseThrow(() -> new RuntimeException("Timetable slot not found"));

        String dayOfWeek = date.getDayOfWeek().toString();
        LocalTime startTime = slot.getStartTime();
        LocalTime endTime = slot.getEndTime();
        Long originalFacultyId = slot.getFaculty().getId();

        // 1. Fetch active and available faculty members
        List<Faculty> activeFaculties = facultyRepository.findAll().stream()
                .filter(f -> "ACTIVE".equalsIgnoreCase(f.getStatus()) && f.isAvailable())
                .collect(Collectors.toList());

        List<FacultyDTO> results = new ArrayList<>();

        for (Faculty f : activeFaculties) {
            // Rule 1: Exclude the original faculty
            if (f.getId().equals(originalFacultyId)) {
                continue;
            }

            // Rule 2: Exclude faculty already teaching in this slot
            List<Timetable> teachingSlots = timetableRepository
                    .findByFacultyIdAndDayOfWeekAndStartTimeLessThanEqualAndEndTimeGreaterThanEqual(
                            f.getId(), dayOfWeek, endTime, startTime);
            if (!teachingSlots.isEmpty()) {
                continue;
            }

            // Rule 3: Exclude faculty on approved leave on date D
            boolean onLeave = leaveRequestRepository
                    .existsByFacultyIdAndStatusAndStartDateLessThanEqualAndEndDateGreaterThanEqual(
                            f.getId(), "APPROVED", date, date);
            if (onLeave) {
                continue;
            }

            // Rule 4: Exclude faculty already assigned as substitute during that slot on date D
            List<SubstituteAssignment> subs = substituteAssignmentRepository
                    .findBySubstituteFacultyIdAndStatusAndDate(f.getId(), "ASSIGNED", date);
            boolean alreadySubstituting = subs.stream().anyMatch(sub -> 
                sub.getTimetable().getStartTime().isBefore(endTime) && 
                sub.getTimetable().getEndTime().isAfter(startTime)
            );
            if (alreadySubstituting) {
                continue;
            }

            // Faculty is free! Compute workload statistics
            FacultyDTO fDto = mapFacultyToDTO(f);

            // Compute Today's Workload: regular classes today + substitute classes today
            long regularToday = timetableRepository.findByFacultyId(f.getId()).stream()
                    .filter(t -> t.getDayOfWeek().equalsIgnoreCase(dayOfWeek))
                    .count();
            long subToday = substituteAssignmentRepository
                    .findBySubstituteFacultyIdAndStatusAndDate(f.getId(), "ASSIGNED", date)
                    .size();
            fDto.setTodayWorkload((int) (regularToday + subToday));

            // Compute Weekly Workload: regular classes in week + substitute classes in current week
            long regularWeekly = timetableRepository.findByFacultyId(f.getId()).size();

            LocalDate startOfWeek = date.minusDays(date.getDayOfWeek().getValue() - 1);
            LocalDate endOfWeek = startOfWeek.plusDays(5);
            long subWeekly = substituteAssignmentRepository.findAll().stream()
                    .filter(sa -> sa.getSubstituteFaculty().getId().equals(f.getId()) &&
                            "ASSIGNED".equals(sa.getStatus()) &&
                            !sa.getDate().isBefore(startOfWeek) &&
                            !sa.getDate().isAfter(endOfWeek))
                    .count();
            fDto.setWeeklyWorkload((int) (regularWeekly + subWeekly));

            // Set slot range text
            fDto.setAvailableTimeSlot(startTime.toString().substring(0, 5) + " - " + endTime.toString().substring(0, 5));

            // Find all subjects assigned to this faculty
            List<String> subjects = subjectRepository.findAll().stream()
                    .filter(sub -> sub.getFaculty() != null && sub.getFaculty().getId().equals(f.getId()))
                    .map(Subject::getName)
                    .collect(Collectors.toList());
            fDto.setAssignedSubjects(subjects);

            results.add(fDto);
        }

        return results;
    }

    @Transactional
    public SubstituteAssignmentDTO assignSubstitute(SubstituteAssignmentDTO dto) {
        Timetable timetable = timetableRepository.findById(dto.getTimetableId())
                .orElseThrow(() -> new RuntimeException("Timetable slot not found"));

        Faculty original = facultyRepository.findById(dto.getOriginalFacultyId())
                .orElseThrow(() -> new RuntimeException("Original faculty not found"));

        Faculty substitute = facultyRepository.findById(dto.getSubstituteFacultyId())
                .orElseThrow(() -> new RuntimeException("Substitute faculty not found"));

        // Check if there's already an active assignment for this timetable slot and date
        List<SubstituteAssignment> existing = substituteAssignmentRepository.findAll().stream()
                .filter(sa -> sa.getTimetable().getId().equals(timetable.getId()) &&
                        sa.getDate().equals(dto.getDate()) &&
                        "ASSIGNED".equals(sa.getStatus()))
                .collect(Collectors.toList());

        if (!existing.isEmpty()) {
            throw new RuntimeException("A substitute is already assigned for this class on this date");
        }

        SubstituteAssignment sa = new SubstituteAssignment();
        sa.setTimetable(timetable);
        sa.setOriginalFaculty(original);
        sa.setSubstituteFaculty(substitute);
        sa.setDate(dto.getDate());
        sa.setStatus("ASSIGNED");

        SubstituteAssignment saved = substituteAssignmentRepository.save(sa);

        // Send Notification to substitute faculty
        try {
            if (substitute.getUser() != null) {
                notificationService.createNotification(
                        substitute.getUser().getUsername(),
                        "Substitute Class Assigned",
                        "You have been assigned to cover " + timetable.getSubject().getName() + " on " + dto.getDate() + " at " + timetable.getStartTime(),
                        "SUBSTITUTE_ASSIGNED",
                        "/timetable"
                );
            }
        } catch (Exception e) {
            System.err.println("Failed to send notification: " + e.getMessage());
        }

        return mapToDTO(saved);
    }

    @Transactional
    public SubstituteAssignmentDTO reassignSubstitute(Long assignmentId, Long newSubstituteFacultyId) {
        SubstituteAssignment sa = substituteAssignmentRepository.findById(assignmentId)
                .orElseThrow(() -> new RuntimeException("Substitute assignment not found"));

        Faculty newSubstitute = facultyRepository.findById(newSubstituteFacultyId)
                .orElseThrow(() -> new RuntimeException("New substitute faculty not found"));

        Faculty oldSubstitute = sa.getSubstituteFaculty();

        sa.setSubstituteFaculty(newSubstitute);
        sa.setUpdatedAt(LocalDateTime.now());
        SubstituteAssignment saved = substituteAssignmentRepository.save(sa);

        // Send notifications
        try {
            if (oldSubstitute.getUser() != null) {
                notificationService.createNotification(
                        oldSubstitute.getUser().getUsername(),
                        "Substitute Assignment Cancelled",
                        "Your assignment to cover " + sa.getTimetable().getSubject().getName() + " on " + sa.getDate() + " has been cancelled.",
                        "SUBSTITUTE_CANCELLED",
                        "/timetable"
                );
            }
            if (newSubstitute.getUser() != null) {
                notificationService.createNotification(
                        newSubstitute.getUser().getUsername(),
                        "Substitute Class Assigned",
                        "You have been assigned to cover " + sa.getTimetable().getSubject().getName() + " on " + sa.getDate() + " at " + sa.getTimetable().getStartTime(),
                        "SUBSTITUTE_ASSIGNED",
                        "/timetable"
                );
            }
        } catch (Exception e) {
            System.err.println("Failed to send notification: " + e.getMessage());
        }

        return mapToDTO(saved);
    }

    @Transactional
    public void cancelSubstitute(Long assignmentId) {
        SubstituteAssignment sa = substituteAssignmentRepository.findById(assignmentId)
                .orElseThrow(() -> new RuntimeException("Substitute assignment not found"));

        sa.setStatus("CANCELLED");
        sa.setUpdatedAt(LocalDateTime.now());
        substituteAssignmentRepository.save(sa);

        Faculty substitute = sa.getSubstituteFaculty();

        // Send notification
        try {
            if (substitute.getUser() != null) {
                notificationService.createNotification(
                        substitute.getUser().getUsername(),
                        "Substitute Assignment Cancelled",
                        "Your assignment to cover " + sa.getTimetable().getSubject().getName() + " on " + sa.getDate() + " has been cancelled.",
                        "SUBSTITUTE_CANCELLED",
                        "/timetable"
                );
            }
        } catch (Exception e) {
            System.err.println("Failed to send notification: " + e.getMessage());
        }
    }

    private SubstituteAssignmentDTO mapToDTO(SubstituteAssignment sa) {
        SubstituteAssignmentDTO dto = new SubstituteAssignmentDTO();
        dto.setId(sa.getId());
        dto.setTimetableId(sa.getTimetable().getId());
        dto.setOriginalFacultyId(sa.getOriginalFaculty().getId());
        dto.setOriginalFacultyName(sa.getOriginalFaculty().getName());
        dto.setSubstituteFacultyId(sa.getSubstituteFaculty().getId());
        dto.setSubstituteFacultyName(sa.getSubstituteFaculty().getName());
        dto.setDate(sa.getDate());
        dto.setStatus(sa.getStatus());
        dto.setSubjectName(sa.getTimetable().getSubject().getName());
        dto.setStartTime(sa.getTimetable().getStartTime());
        dto.setEndTime(sa.getTimetable().getEndTime());
        dto.setClassroom(sa.getTimetable().getClassroom());
        dto.setSemester(sa.getTimetable().getSemester());
        dto.setSection(sa.getTimetable().getSection());
        return dto;
    }

    private FacultyDTO mapFacultyToDTO(Faculty faculty) {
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
