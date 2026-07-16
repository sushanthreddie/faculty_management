package com.faculty.faculty_management.config;

import com.faculty.faculty_management.entity.User;
import com.faculty.faculty_management.repository.UserRepository;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Component;
import org.springframework.web.servlet.HandlerInterceptor;

import java.util.Optional;

@Component
@RequiredArgsConstructor
public class RoleSecurityInterceptor implements HandlerInterceptor {

    private final UserRepository userRepository;

    @Override
    public boolean preHandle(HttpServletRequest request, HttpServletResponse response, Object handler) throws Exception {
        // Allow CORS preflight requests
        if ("OPTIONS".equalsIgnoreCase(request.getMethod())) {
            return true;
        }

        String path = request.getRequestURI();

        // 1. Allow public endpoints
        if (path.startsWith("/api/auth/login") || 
            path.startsWith("/api/auth/logout") || 
            path.startsWith("/api/auth/register") || 
            path.startsWith("/api/auth/validate-") ||
            (path.startsWith("/api/departments") && "GET".equalsIgnoreCase(request.getMethod()))) {
            return true;
        }

        // 2. Extract and validate headers
        String roleHeader = request.getHeader("X-User-Role");
        String userIdHeader = request.getHeader("X-User-Id");

        if (roleHeader == null || userIdHeader == null || userIdHeader.isEmpty()) {
            response.sendError(HttpServletResponse.SC_UNAUTHORIZED, "Missing authentication headers");
            return false;
        }

        Long userId;
        try {
            userId = Long.parseLong(userIdHeader);
        } catch (NumberFormatException e) {
            response.sendError(HttpServletResponse.SC_UNAUTHORIZED, "Invalid user ID format");
            return false;
        }

        Optional<User> userOpt = userRepository.findById(userId);
        if (userOpt.isEmpty()) {
            response.sendError(HttpServletResponse.SC_UNAUTHORIZED, "User not found in database");
            return false;
        }

        User user = userOpt.get();
        if (!user.getRole().equalsIgnoreCase(roleHeader)) {
            response.sendError(HttpServletResponse.SC_FORBIDDEN, "Header role spoofing detected");
            return false;
        }

        // Add user to request attributes so controllers can use it
        request.setAttribute("currentUser", user);

        // 3. Admin has access to everything
        if ("ADMIN".equalsIgnoreCase(user.getRole())) {
            return true;
        }

        // 4. Faculty restrictions
        if ("FACULTY".equalsIgnoreCase(user.getRole())) {
            // Write operations that FACULTY is allowed to perform
            if (path.equals("/api/auth/change-password") && "POST".equalsIgnoreCase(request.getMethod())) {
                return true;
            }
            if (path.startsWith("/api/leaves")) {
                if ("POST".equalsIgnoreCase(request.getMethod())) {
                    return true; // Apply leave
                }
                if ("PUT".equalsIgnoreCase(request.getMethod()) && path.endsWith("/cancel")) {
                    return true; // Cancel leave
                }
                if ("GET".equalsIgnoreCase(request.getMethod())) {
                    return true; // View leaves
                }
                // Disallow approve/reject for faculty
                response.sendError(HttpServletResponse.SC_FORBIDDEN, "Faculty cannot approve/reject leaves");
                return false;
            }
            if (path.startsWith("/api/faculty/")) {
                if ("PUT".equalsIgnoreCase(request.getMethod())) {
                    // Update profile (checking ID in controller/service)
                    return true;
                }
                if ("GET".equalsIgnoreCase(request.getMethod())) {
                    return true;
                }
                response.sendError(HttpServletResponse.SC_FORBIDDEN, "Faculty cannot create or delete faculty members");
                return false;
            }
            if (path.startsWith("/api/notifications")) {
                return true; // Notifications are scoped per user
            }

            // GET operations on other paths are allowed
            if ("GET".equalsIgnoreCase(request.getMethod())) {
                // Faculty can view timetable, departments, subjects, attendance
                return true;
            }

            // All other write operations are forbidden
            response.sendError(HttpServletResponse.SC_FORBIDDEN, "Access Denied: Admin role required for " + request.getMethod() + " on " + path);
            return false;
        }

        response.sendError(HttpServletResponse.SC_FORBIDDEN, "Unknown User Role");
        return false;
    }
}
