package com.faculty.faculty_management.repository;

import com.faculty.faculty_management.entity.Timetable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.time.LocalTime;
import java.util.List;

@Repository
public interface TimetableRepository extends JpaRepository<Timetable, Long> {

    List<Timetable> findByFacultyId(Long facultyId);

    List<Timetable> findByDepartmentId(Long departmentId);

    List<Timetable> findByDayOfWeek(String dayOfWeek);

    @Query("SELECT t FROM Timetable t WHERE t.faculty.id = :facultyId AND t.dayOfWeek = :dayOfWeek " +
            "AND t.startTime <= :endTime AND t.endTime >= :startTime")
    List<Timetable> findByFacultyIdAndDayOfWeekAndStartTimeLessThanEqualAndEndTimeGreaterThanEqual(
            @Param("facultyId") Long facultyId,
            @Param("dayOfWeek") String dayOfWeek,
            @Param("endTime") LocalTime endTime,
            @Param("startTime") LocalTime startTime);

    @Query("SELECT t FROM Timetable t WHERE t.dayOfWeek = :dayOfWeek AND t.startTime >= :startTime AND t.endTime <= :endTime")
    List<Timetable> findTimetableInTimeRange(
            @Param("dayOfWeek") String dayOfWeek,
            @Param("startTime") LocalTime startTime,
            @Param("endTime") LocalTime endTime);
}