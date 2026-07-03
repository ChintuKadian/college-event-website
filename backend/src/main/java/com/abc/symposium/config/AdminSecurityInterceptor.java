package com.abc.symposium.config;

import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import org.springframework.stereotype.Component;
import org.springframework.web.servlet.HandlerInterceptor;

@Component
public class AdminSecurityInterceptor implements HandlerInterceptor {

    private static final String ADMIN_TOKEN_HEADER = "X-Admin-Token";
    private static final String ADMIN_TOKEN_VALUE = "admin-secret-token-123";

    @Override
    public boolean preHandle(HttpServletRequest request, HttpServletResponse response, Object handler) throws Exception {
        // Allow CORS preflight OPTIONS requests without validation
        if ("OPTIONS".equalsIgnoreCase(request.getMethod())) {
            return true;
        }

        String path = request.getRequestURI();
        String method = request.getMethod();

        // Identify admin-only endpoints:
        // 1. Any non-GET requests to /api/schedule, /api/speakers, /api/announcements
        // 2. All requests to /api/registrations (which contains list and delete)
        boolean isAdminRoute = false;

        if (path.startsWith("/api/registrations")) {
            isAdminRoute = true;
        } else if (path.startsWith("/api/schedule") || path.startsWith("/api/speakers") || path.startsWith("/api/announcements")) {
            if (!"GET".equalsIgnoreCase(method)) {
                isAdminRoute = true;
            }
        }

        if (isAdminRoute) {
            String token = request.getHeader(ADMIN_TOKEN_HEADER);
            if (token == null || !ADMIN_TOKEN_VALUE.equals(token)) {
                response.setStatus(HttpServletResponse.SC_UNAUTHORIZED);
                response.setContentType("application/json");
                response.getWriter().write("{\"error\": \"Unauthorized\", \"message\": \"Missing or invalid admin security token.\"}");
                return false;
            }
        }

        return true;
    }
}
