package com.faculty.faculty_management.controller;

import com.faculty.faculty_management.dto.NotificationDTO;
import com.faculty.faculty_management.service.NotificationService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/notifications")
@CrossOrigin(origins = "*")
@RequiredArgsConstructor
public class NotificationController {

    private final NotificationService notificationService;

    @GetMapping("/user/{username}")
    public ResponseEntity<List<NotificationDTO>> getNotificationsByUser(@PathVariable String username) {
        return ResponseEntity.ok(notificationService.getNotificationsByUser(username));
    }

    @GetMapping("/user/{username}/unread")
    public ResponseEntity<List<NotificationDTO>> getUnreadNotifications(@PathVariable String username) {
        return ResponseEntity.ok(notificationService.getUnreadNotifications(username));
    }

    @GetMapping("/user/{username}/count")
    public ResponseEntity<Long> getUnreadCount(@PathVariable String username) {
        return ResponseEntity.ok(notificationService.getUnreadCount(username));
    }

    @PutMapping("/{id}/read")
    public ResponseEntity<Void> markAsRead(@PathVariable Long id) {
        notificationService.markAsRead(id);
        return ResponseEntity.ok().build();
    }

    @PutMapping("/user/{username}/read-all")
    public ResponseEntity<Void> markAllAsRead(@PathVariable String username) {
        notificationService.markAllAsRead(username);
        return ResponseEntity.ok().build();
    }
}