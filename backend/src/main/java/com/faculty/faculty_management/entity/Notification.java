package com.faculty.faculty_management.entity;

import jakarta.persistence.*;
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.LocalDateTime;

@Entity
@Table(name = "notifications")
@Data
@NoArgsConstructor
@AllArgsConstructor
public class Notification {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne
    @JoinColumn(name = "user_id", nullable = false)
    private User user;

    @Column(nullable = false)
    private String title;

    @Column(nullable = false, columnDefinition = "TEXT")
    private String message;

    @Column(nullable = false)
    private String type; // LEAVE_APPROVED, LEAVE_REJECTED, SUBSTITUTE_ASSIGNED, TIMETABLE_UPDATED, MEETING, ANNOUNCEMENT

    @Column(name = "is_read")
    private Boolean read = false;

    public boolean isRead() {
        return this.read != null && this.read;
    }

    @Column(name = "created_at")
    private LocalDateTime createdAt;

    @Column(name = "action_url")
    private String actionUrl;

    @PrePersist
    protected void onCreate() {
        createdAt = LocalDateTime.now();
    }
}