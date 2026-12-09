package com.dormfinder.controller;

import com.dormfinder.dto.ApiResponse;
import com.dormfinder.dto.PageResponse;
import com.dormfinder.dto.PropertyDTO;
import com.dormfinder.dto.VerificationRequest;
import com.dormfinder.dto.UserSummaryDTO;
import com.dormfinder.entity.VerificationStatus;
import com.dormfinder.service.AdminService;
import com.dormfinder.service.ListingService;
import jakarta.validation.Valid;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/admin")
@PreAuthorize("hasRole('ADMIN')")
public class AdminController {

    @Autowired
    private AdminService adminService;

    @Autowired
    private ListingService listingService;

    @GetMapping("/properties")
    public ResponseEntity<ApiResponse<List<PropertyDTO>>> getPropertiesForReview(
            @RequestParam(defaultValue = "PENDING") VerificationStatus status) {
        List<PropertyDTO> properties = listingService.getPropertiesForReview(status);
        return ResponseEntity.ok(ApiResponse.success("Properties retrieved successfully", properties));
    }

    @PatchMapping("/properties/{id}/verification")
    public ResponseEntity<ApiResponse<PropertyDTO>> reviewProperty(@PathVariable Long id, @Valid @RequestBody VerificationRequest request) {
        PropertyDTO property = listingService.reviewProperty(id, request.getStatus(), request.getNote());
        return ResponseEntity.ok(ApiResponse.success("Decision saved for " + property.getName() + ".", property));
    }

    @GetMapping("/dashboard")
    public ResponseEntity<ApiResponse<Map<String, Object>>> getDashboardMetrics() {
        Map<String, Object> metrics = adminService.getAdminDashboardMetrics();
        return ResponseEntity.ok(ApiResponse.success("Admin metrics retrieved successfully", metrics));
    }

    @GetMapping("/users")
    public ResponseEntity<ApiResponse<PageResponse<UserSummaryDTO>>> getUsers(
            @RequestParam(required = false) String keyword,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "10") int size) {
        PageResponse<UserSummaryDTO> users = adminService.getUsers(keyword, page, size);
        return ResponseEntity.ok(ApiResponse.success("Registered users list retrieved successfully", users));
    }

    @PatchMapping("/users/{id}/toggle-status")
    public ResponseEntity<ApiResponse<UserSummaryDTO>> toggleUserStatus(@PathVariable Long id) {
        UserSummaryDTO updatedUser = adminService.toggleUserStatus(id);
        String statusLabel = updatedUser.isActive() ? "activated" : "deactivated";
        return ResponseEntity.ok(ApiResponse.success("User successfully " + statusLabel + ".", updatedUser));
    }
}
