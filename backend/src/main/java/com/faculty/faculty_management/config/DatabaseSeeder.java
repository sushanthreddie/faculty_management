package com.faculty.faculty_management.config;

import com.faculty.faculty_management.entity.*;
import com.faculty.faculty_management.repository.*;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.boot.CommandLineRunner;
import org.springframework.stereotype.Component;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDate;
import java.time.LocalDateTime;
import java.time.LocalTime;
import java.util.*;

@Component
@RequiredArgsConstructor
@Slf4j
public class DatabaseSeeder implements CommandLineRunner {

    private final UserRepository userRepository;
    private final DepartmentRepository departmentRepository;
    private final FacultyRepository facultyRepository;
    private final SubjectRepository subjectRepository;
    private final TimetableRepository timetableRepository;
    private final AttendanceRepository attendanceRepository;
    private final LeaveRequestRepository leaveRequestRepository;
    private final NotificationRepository notificationRepository;

    @Override
    @Transactional
    public void run(String... args) throws Exception {
        // Seed only if no users exist
        if (userRepository.count() > 0) {
            log.info("Database already seeded. Skipping seeder.");
            return;
        }

        log.info("Starting database seeding...");

        // 1. Seed Admin User
        User admin = new User();
        admin.setUsername("admin@college.com");
        admin.setPassword("admin123");
        admin.setRole("ADMIN");
        admin.setActive(true);
        userRepository.save(admin);

        // Save an extra user for the default 'admin' username to preserve existing login behavior
        User adminAlias = new User();
        adminAlias.setUsername("admin");
        adminAlias.setPassword("admin123");
        adminAlias.setRole("ADMIN");
        adminAlias.setActive(true);
        userRepository.save(adminAlias);

        log.info("Seeded Admin users: admin@college.com, admin");

        // 2. Seed Departments
        String[] deptNames = {
                "Computer Science Engineering",
                "Information Technology",
                "Electronics & Communication Engineering",
                "Mechanical Engineering",
                "Civil Engineering"
        };
        String[] deptDescs = {
                "Department of Computer Science & Engineering focusing on software engineering, AI, and computing systems.",
                "Department of Information Technology focusing on cloud networks, web systems, and information architectures.",
                "Department of Electronics & Communication Engineering focusing on embedded systems, IoT, and telecommunications.",
                "Department of Mechanical Engineering focusing on robotics, thermal engineering, and mechanical designs.",
                "Department of Civil Engineering focusing on structural design, environmental systems, and smart city architectures."
        };

        List<Department> departments = new ArrayList<>();
        for (int i = 0; i < deptNames.length; i++) {
            Department dept = new Department();
            dept.setName(deptNames[i]);
            dept.setDescription(deptDescs[i]);
            departments.add(departmentRepository.save(dept));
        }
        log.info("Seeded 5 Departments.");

        // 3. Seed Faculty Members (10–15 Members)
        String[][] facultyData = {
                // Name, Email, Phone, Designation, Qualification, Specialization, DeptIndex, Experience, Status
                {"Dr. Sarah Connor", "sarah.connor@college.com", "9876543210", "Professor", "Ph.D.", "Artificial Intelligence & ML", "0", "15 Years", "ACTIVE"},
                {"Dr. Alan Turing", "alan.turing@college.com", "8765432109", "Professor", "Ph.D.", "Theoretical Computer Science", "0", "18 Years", "ACTIVE"},
                {"Dr. Grace Hopper", "grace.hopper@college.com", "7654321098", "Associate Professor", "Ph.D.", "Compiler Design & Languages", "0", "12 Years", "ACTIVE"},
                {"Dr. John von Neumann", "john.neumann@college.com", "6543210987", "Professor", "Ph.D.", "Computer Architecture", "1", "16 Years", "ACTIVE"},
                {"Prof. Richard Feynman", "richard.feynman@college.com", "5432109876", "Professor", "Ph.D.", "Quantum Computing & Nano", "2", "14 Years", "ACTIVE"},
                {"Dr. Ada Lovelace", "ada.lovelace@college.com", "4321098765", "Associate Professor", "Ph.D.", "Algorithms & Discrete Math", "0", "10 Years", "ACTIVE"},
                {"Prof. Stephen Hawking", "stephen.hawking@college.com", "3210987654", "Professor", "Ph.D.", "Cosmology & Relativistic Sys", "2", "20 Years", "ON_LEAVE"},
                {"Dr. Marie Curie", "marie.curie@college.com", "2109876543", "Professor", "Ph.D.", "Nuclear Engineering & Dynamics", "3", "17 Years", "ACTIVE"},
                {"Dr. Nikola Tesla", "nikola.tesla@college.com", "1098765432", "Associate Professor", "Ph.D.", "Power Systems & Alternating Current", "2", "11 Years", "ACTIVE"},
                {"Dr. Katherine Johnson", "katherine.johnson@college.com", "9988776655", "Associate Professor", "Ph.D.", "Aerospace Dynamics & Math", "3", "9 Years", "ACTIVE"},
                {"Dr. Albert Einstein", "albert.einstein@college.com", "8877665544", "Professor", "Ph.D.", "Relativity & Materials", "3", "22 Years", "ACTIVE"},
                {"Prof. Charles Babbage", "charles.babbage@college.com", "7766554433", "Professor", "Ph.D.", "Analytical Engines & Mechanics", "3", "19 Years", "ACTIVE"},
                {"Dr. Jane Goodall", "jane.goodall@college.com", "6655443322", "Assistant Professor", "Ph.D.", "Environmental Engineering", "4", "4 Years", "ACTIVE"},
                {"Dr. Rachel Carson", "rachel.carson@college.com", "5544332211", "Assistant Professor", "Ph.D.", "Ecological Systems & Water Resources", "4", "6 Years", "ACTIVE"},
                {"Demo Faculty", "faculty@college.com", "9876543211", "Assistant Professor", "M.Tech.", "Computer Science", "0", "2 Years", "ACTIVE"}
        };

        List<Faculty> faculties = new ArrayList<>();
        for (String[] fd : facultyData) {
            Faculty f = new Faculty();
            f.setName(fd[0]);
            f.setEmail(fd[1]);
            f.setPhone(fd[2]);
            f.setDesignation(fd[3]);
            f.setQualification(fd[4]);
            f.setSpecialization(fd[5]);
            f.setDepartment(departments.get(Integer.parseInt(fd[6])));
            f.setExperience(fd[7]);
            f.setStatus(fd[8]);
            f.setJoiningDate(LocalDate.now().minusYears(Long.parseLong(fd[7].split(" ")[0])).minusMonths(3));
            f.setAvailable(!"ON_LEAVE".equals(fd[8]));
            f.setAddress("College Campus, Staff Quarters, Block " + (char)('A' + new Random().nextInt(5)));
            
            Faculty savedFaculty = facultyRepository.save(f);
            faculties.add(savedFaculty);

            // Also seed a login User for this Faculty member
            User fUser = new User();
            if (fd[1].equals("faculty@college.com")) {
                fUser.setUsername("faculty");
                fUser.setPassword("faculty123");
            } else {
                fUser.setUsername(fd[1]); // Login with full email
                fUser.setPassword("password123");
            }
            fUser.setRole("FACULTY");
            fUser.setFaculty(savedFaculty);
            fUser.setActive(true);
            userRepository.save(fUser);
        }
        log.info("Seeded 14 Faculty Members with associated user accounts.");

        // 4. Seed Subjects (20+ Subjects)
        String[][] subjectData = {
                // Code, Name, Credits, Sem, DeptIndex, FacultyIndex
                {"CSE-101", "Introduction to Programming", "4", "1", "0", "5"},
                {"CSE-201", "Programming in Java", "4", "3", "0", "2"},
                {"CSE-202", "Data Structures & Algorithms", "4", "3", "0", "5"},
                {"CSE-301", "Database Management Systems", "3", "5", "0", "0"},
                {"CSE-302", "Operating Systems", "4", "5", "0", "3"},
                {"CSE-303", "Software Engineering", "3", "5", "0", "2"},
                {"CSE-401", "Artificial Intelligence", "4", "7", "0", "0"},
                {"CSE-402", "Machine Learning", "4", "7", "0", "1"},
                {"CSE-403", "Cloud Computing", "3", "7", "0", "3"},
                
                {"IT-101", "Web Technologies", "3", "1", "1", "3"},
                {"IT-201", "Computer Networks", "4", "3", "1", "3"},
                {"IT-301", "Data Analytics", "3", "5", "1", "0"},
                {"IT-302", "Spring Boot Development", "4", "5", "1", "2"},
                
                {"ECE-101", "Basic Electronics", "3", "1", "2", "4"},
                {"ECE-201", "Embedded Systems", "4", "3", "2", "8"},
                {"ECE-301", "Internet of Things", "3", "5", "2", "8"},
                {"ECE-401", "Digital Signal Processing", "4", "7", "2", "4"},
                
                {"ME-101", "Engineering Mechanics", "3", "1", "3", "7"},
                {"ME-201", "Thermodynamics", "4", "3", "3", "10"},
                {"ME-301", "Fluid Mechanics & Machines", "4", "5", "3", "7"},
                {"ME-401", "Robotics & Automation", "3", "7", "3", "9"},
                
                {"CE-101", "Surveying & Levelling", "3", "1", "4", "12"},
                {"CE-201", "Structural Analysis", "4", "3", "4", "13"},
                {"CE-301", "Geotechnical Engineering", "4", "5", "4", "12"}
        };

        List<Subject> subjects = new ArrayList<>();
        for (String[] sd : subjectData) {
            Subject s = new Subject();
            s.setCode(sd[0]);
            s.setName(sd[1]);
            s.setCredits(Integer.parseInt(sd[2]));
            s.setSemester(Integer.parseInt(sd[3]));
            s.setDepartment(departments.get(Integer.parseInt(sd[4])));
            s.setFaculty(faculties.get(Integer.parseInt(sd[5])));
            subjects.add(subjectRepository.save(s));
        }
        log.info("Seeded 24 Subjects.");

        // 5. Seed Time Table (Monday - Saturday)
        // Let's create standard classes that don't conflict
        // Slots:
        // Slot 1: 09:00:00 - 10:00:00
        // Slot 2: 10:00:00 - 11:00:00
        // Slot 3: 11:00:00 - 12:00:00
        // Lunch Break: 12:00:00 - 13:00:00 (Handled at UI level)
        // Slot 4: 13:00:00 - 14:00:00
        // Slot 5: 14:00:00 - 15:00:00
        // Slot 6: 15:00:00 - 16:00:00
        
        String[] days = {"MONDAY", "TUESDAY", "WEDNESDAY", "THURSDAY", "FRIDAY", "SATURDAY"};
        
        // Define schedules (Day, Start, End, SubjectIndex, FacultyIndex, Classroom, Semester, Section)
        // We will generate a nice distribute timetable to avoid overlap conflicts
        Object[][] timetableConfig = {
                // Mon
                {"MONDAY", LocalTime.of(9, 0), LocalTime.of(10, 0), 1, 2, "Room 101", "3", "A"}, // Java with Grace Hopper
                {"MONDAY", LocalTime.of(10, 0), LocalTime.of(11, 0), 2, 5, "Room 101", "3", "A"}, // DS with Ada Lovelace
                {"MONDAY", LocalTime.of(11, 0), LocalTime.of(12, 0), 3, 0, "Room 101", "5", "A"}, // DBMS with Sarah Connor
                {"MONDAY", LocalTime.of(13, 0), LocalTime.of(14, 0), 6, 0, "Room 201", "7", "B"}, // AI with Sarah Connor
                {"MONDAY", LocalTime.of(14, 0), LocalTime.of(15, 0), 7, 1, "Room 201", "7", "B"}, // ML with Alan Turing
                
                // Tue
                {"TUESDAY", LocalTime.of(9, 0), LocalTime.of(10, 0), 2, 5, "Room 102", "3", "B"}, // DS with Ada Lovelace
                {"TUESDAY", LocalTime.of(10, 0), LocalTime.of(11, 0), 1, 2, "Room 102", "3", "B"}, // Java with Grace Hopper
                {"TUESDAY", LocalTime.of(11, 0), LocalTime.of(12, 0), 4, 3, "Room 101", "5", "A"}, // OS with John von Neumann
                {"TUESDAY", LocalTime.of(13, 0), LocalTime.of(14, 0), 12, 2, "Room 105", "5", "B"}, // Spring Boot with Grace Hopper
                {"TUESDAY", LocalTime.of(14, 0), LocalTime.of(15, 0), 11, 0, "Room 105", "5", "B"}, // Data Analytics with Sarah Connor
                
                // Wed
                {"WEDNESDAY", LocalTime.of(9, 0), LocalTime.of(10, 0), 14, 8, "Room 202", "3", "A"}, // Embedded with Nikola Tesla
                {"WEDNESDAY", LocalTime.of(10, 0), LocalTime.of(11, 0), 15, 8, "Room 202", "5", "A"}, // IoT with Nikola Tesla
                {"WEDNESDAY", LocalTime.of(11, 0), LocalTime.of(12, 0), 8, 3, "Room 101", "7", "A"}, // Cloud with John von Neumann
                {"WEDNESDAY", LocalTime.of(13, 0), LocalTime.of(14, 0), 18, 10, "Room 301", "3", "A"}, // Thermo with Albert Einstein
                {"WEDNESDAY", LocalTime.of(14, 0), LocalTime.of(15, 0), 19, 7, "Room 301", "5", "A"}, // Fluid with Marie Curie

                // Thu
                {"THURSDAY", LocalTime.of(9, 0), LocalTime.of(10, 0), 3, 0, "Room 101", "5", "A"}, // DBMS with Sarah Connor
                {"THURSDAY", LocalTime.of(10, 0), LocalTime.of(11, 0), 4, 3, "Room 101", "5", "A"}, // OS with John von Neumann
                {"THURSDAY", LocalTime.of(11, 0), LocalTime.of(12, 0), 5, 2, "Room 102", "5", "B"}, // SE with Grace Hopper
                {"THURSDAY", LocalTime.of(13, 0), LocalTime.of(14, 0), 20, 9, "Room 302", "7", "A"}, // Robotics with Katherine Johnson
                {"THURSDAY", LocalTime.of(14, 0), LocalTime.of(15, 0), 22, 13, "Room 401", "3", "B"}, // Struct with Rachel Carson

                // Fri
                {"FRIDAY", LocalTime.of(9, 0), LocalTime.of(10, 0), 1, 2, "Room 101", "3", "A"}, // Java with Grace Hopper
                {"FRIDAY", LocalTime.of(10, 0), LocalTime.of(11, 0), 7, 1, "Room 201", "7", "A"}, // ML with Alan Turing
                {"FRIDAY", LocalTime.of(11, 0), LocalTime.of(12, 0), 6, 0, "Room 201", "7", "A"}, // AI with Sarah Connor
                {"FRIDAY", LocalTime.of(13, 0), LocalTime.of(14, 0), 21, 12, "Room 401", "1", "A"}, // Survey with Jane Goodall
                {"FRIDAY", LocalTime.of(14, 0), LocalTime.of(15, 0), 23, 12, "Room 401", "5", "A"}, // Geo with Jane Goodall

                // Sat
                {"SATURDAY", LocalTime.of(9, 0), LocalTime.of(10, 0), 2, 5, "Room 101", "3", "A"}, // DS with Ada Lovelace
                {"SATURDAY", LocalTime.of(10, 0), LocalTime.of(11, 0), 10, 3, "Room 103", "3", "B"}, // Networks with John von Neumann
                {"SATURDAY", LocalTime.of(11, 0), LocalTime.of(12, 0), 9, 3, "Room 103", "1", "B"}  // Web with John von Neumann
        };

        List<Timetable> timetables = new ArrayList<>();
        for (Object[] tc : timetableConfig) {
            Timetable t = new Timetable();
            t.setDayOfWeek((String) tc[0]);
            t.setStartTime((LocalTime) tc[1]);
            t.setEndTime((LocalTime) tc[2]);
            
            Subject sub = subjects.get((int) tc[3]);
            t.setSubject(sub);
            
            Faculty fac = faculties.get((int) tc[4]);
            t.setFaculty(fac);
            
            t.setDepartment(sub.getDepartment());
            t.setClassroom((String) tc[5]);
            t.setSemester((String) tc[6]);
            t.setSection((String) tc[7]);
            
            // Mark Stephen Hawking's Wednesday 11 AM class as substitute because he is ON_LEAVE
            if (fac.getName().equals("Prof. Stephen Hawking")) {
                t.setSubstitute(true);
                // Assign Richard Feynman (4) as substitute
                t.setSubstituteFaculty(faculties.get(4));
            } else {
                t.setSubstitute(false);
            }
            
            timetables.add(timetableRepository.save(t));
        }
        log.info("Seeded 28 Timetable entries.");

        // 6. Seed Leave Requests
        // Dr. Stephen Hawking is currently on leave
        LocalDate today = LocalDate.now();
        
        LeaveRequest leave1 = new LeaveRequest();
        leave1.setFaculty(faculties.get(6)); // Stephen Hawking
        leave1.setStartDate(today.minusDays(5));
        leave1.setEndDate(today.plusDays(10));
        leave1.setReason("Medical checkup and research conference travel abroad.");
        leave1.setStatus("APPROVED");
        leave1.setApprovedBy(faculties.get(0)); // Sarah Connor
        leave1.setApprovedAt(LocalDateTime.now().minusDays(6));
        leaveRequestRepository.save(leave1);

        // A pending leave request
        LeaveRequest leave2 = new LeaveRequest();
        leave2.setFaculty(faculties.get(2)); // Grace Hopper
        leave2.setStartDate(today.plusDays(3));
        leave2.setEndDate(today.plusDays(5));
        leave2.setReason("Urgent personal work at home town.");
        leave2.setStatus("PENDING");
        leaveRequestRepository.save(leave2);

        // A rejected leave request
        LeaveRequest leave3 = new LeaveRequest();
        leave3.setFaculty(faculties.get(8)); // Nikola Tesla
        leave3.setStartDate(today.minusDays(12));
        leave3.setEndDate(today.minusDays(10));
        leave3.setReason("Attending electric energy exhibition.");
        leave3.setStatus("REJECTED");
        leave3.setApprovedBy(faculties.get(1)); // Alan Turing
        leave3.setApprovedAt(LocalDateTime.now().minusDays(13));
        leaveRequestRepository.save(leave3);
        
        log.info("Seeded Leave Requests.");

        // 7. Seed Substitute Faculty Assignments
        // Let's explicitly set a substitute class on the timetable.
        // We will make one of the Thursday classes for Stephen Hawking substituted by Richard Feynman.
        // Stephen Hawking is faculty index 6. Let's find if we have any timetable entry for him.
        // Wait, Stephen Hawking is Prof. Stephen Hawking, but in our config we did not add him to timetableConfig to prevent runtime exceptions if we missed his index.
        // Let's modify one existing class to be a substitute class.
        // Thursday 13:00 - Robotics with Katherine Johnson (faculty 9) substituted by Sarah Connor (faculty 0)
        for (Timetable t : timetables) {
            if (t.getDayOfWeek().equals("THURSDAY") && t.getStartTime().equals(LocalTime.of(13, 0))) {
                t.setSubstitute(true);
                t.setSubstituteFaculty(faculties.get(0)); // Sarah Connor
                timetableRepository.save(t);
                log.info("Marked Thursday 13:00 class as Substituted.");
                break;
            }
        }

        // 8. Seed Attendance Records for the last 30 days
        // We will loop over 30 days. For each day, we mark attendance for all faculty members.
        Random rand = new Random();
        for (int d = 30; d >= 0; d--) {
            LocalDate date = today.minusDays(d);
            // Skip Sunday
            if (date.getDayOfWeek().toString().equals("SUNDAY")) {
                continue;
            }
            
            for (Faculty f : faculties) {
                // If this is Stephen Hawking and the date falls in his leave period, status = LEAVE
                if (f.getName().equals("Prof. Stephen Hawking") && !date.isBefore(leave1.getStartDate()) && !date.isAfter(leave1.getEndDate())) {
                    Attendance att = new Attendance();
                    att.setFaculty(f);
                    att.setSubject(subjects.get(0)); // dummy reference
                    att.setDate(date);
                    att.setStatus("LEAVE");
                    att.setMarkedBy("System");
                    att.setCreatedAt(date);
                    attendanceRepository.save(att);
                } else {
                    // 90% Present, 8% Absent, 2% Leave
                    int r = rand.nextInt(100);
                    String status = "PRESENT";
                    if (r >= 95) {
                        status = "ABSENT";
                    } else if (r >= 92) {
                        status = "LEAVE";
                    }
                    
                    Attendance att = new Attendance();
                    att.setFaculty(f);
                    // Match a subject from their department
                    Subject fSub = subjects.stream()
                            .filter(s -> s.getFaculty().getId().equals(f.getId()))
                            .findFirst()
                            .orElse(subjects.get(0));
                    att.setSubject(fSub);
                    att.setDate(date);
                    att.setStatus(status);
                    att.setMarkedBy("admin");
                    att.setCreatedAt(date);
                    attendanceRepository.save(att);
                }
            }
        }
        log.info("Seeded 30 days of Faculty Attendance records.");

        // 9. Seed Notifications
        String[][] notificationData = {
                // username, title, message, type, actionUrl
                {"admin", "Leave Request Pending", "Grace Hopper has applied for leave from " + today.plusDays(3) + " to " + today.plusDays(5), "LEAVE_APPROVED", "/leaves"},
                {"admin", "System Update Completed", "Faculty management platform upgraded to version 2.5 (Enterprise Admin Center Theme).", "ANNOUNCEMENT", "/"},
                {"sarah.connor@college.com", "Leave Approved", "Your leave request for medical checkup has been approved.", "LEAVE_APPROVED", "/leaves"},
                {"grace.hopper@college.com", "Substitute Class Assigned", "You have been assigned as a substitute for Programming in Java on Thursday at 11:00 AM.", "SUBSTITUTE_ASSIGNED", "/timetable"},
                {"nikola.tesla@college.com", "Leave Request Rejected", "Your leave request for attending electric energy exhibition was rejected due to exam duties.", "LEAVE_REJECTED", "/leaves"},
                {"sarah.connor@college.com", "Department Meeting", "Departmental meeting scheduled for Friday at 3:30 PM in Boardroom 2.", "MEETING", "/"}
        };

        for (String[] nd : notificationData) {
            User user = userRepository.findByUsername(nd[0]).orElse(admin);
            Notification n = new Notification();
            n.setUser(user);
            n.setTitle(nd[1]);
            n.setMessage(nd[2]);
            n.setType(nd[3]);
            n.setActionUrl(nd[4]);
            n.setRead(false);
            notificationRepository.save(n);
        }
        log.info("Seeded system notifications.");

        log.info("Database seeding successfully completed!");
    }
}
