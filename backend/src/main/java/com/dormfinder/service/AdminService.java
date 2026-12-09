package com.dormfinder.service;

import com.dormfinder.exception.ResourceNotFoundException;
import com.dormfinder.dto.PageResponse;
import com.dormfinder.dto.UserSummaryDTO;
import com.dormfinder.entity.Role;
import com.dormfinder.entity.User;
import com.dormfinder.entity.VerificationStatus;
import com.dormfinder.repository.PropertyRepository;
import com.dormfinder.repository.LandlordProfileRepository;
import com.dormfinder.repository.StudentProfileRepository;
import com.dormfinder.repository.UserRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.data.domain.Sort;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.ArrayList;
import java.util.HashMap;
import java.util.List;
import java.util.Map;

@Service
public class AdminService {

    @Autowired
    private UserRepository userRepository;

    @Autowired
    private StudentProfileRepository studentProfileRepository;

    @Autowired
    private LandlordProfileRepository landlordProfileRepository;

    @Autowired
    private PropertyRepository propertyRepository;

    @Transactional(readOnly = true)
    public Map<String, Object> getAdminDashboardMetrics() {
        long totalUsers = userRepository.count();
        long totalStudents = userRepository.countByRole(Role.STUDENT);
        long totalLandlords = userRepository.countByRole(Role.LANDLORD);
        long pendingVerifications = propertyRepository.countByVerificationStatus(VerificationStatus.PENDING);

        Map<String, Object> metrics = new HashMap<>();
        metrics.put("totalUsers", totalUsers);
        metrics.put("totalStudents", totalStudents);
        metrics.put("totalLandlords", totalLandlords);
        metrics.put("pendingVerifications", pendingVerifications);
        metrics.put("systemHealth", "OPERATIONAL");
        metrics.put("databaseConnected", true);

        return metrics;
    }

    @Transactional(readOnly = true)
    public PageResponse<UserSummaryDTO> getUsers(String keyword, int page, int size) {
        PageResponse.checkPageValues(page, size);
        Pageable pageable = PageRequest.of(page, size, Sort.by("id"));

        Page<User> userPage;
        if (keyword == null || keyword.trim().isEmpty()) {
            userPage = userRepository.findAll(pageable);
        } else {
            String word = keyword.trim();
            userPage = userRepository.findByEmailContainingIgnoreCaseOrFirstNameContainingIgnoreCaseOrLastNameContainingIgnoreCase(word, word, word, pageable);
        }

        List<UserSummaryDTO> content = new ArrayList<>();
        for (User user : userPage.getContent()) {
            content.add(mapToUserSummary(user));
        }
        return new PageResponse<>(content, page, size, userPage.getTotalElements(), userPage.getTotalPages());
    }

    @Transactional
    public UserSummaryDTO toggleUserStatus(Long userId) {
        User user = userRepository.findById(userId)
                .orElseThrow(() -> new ResourceNotFoundException("User not found."));

        if (user.getRole() == Role.ADMIN) {
            throw new IllegalArgumentException("Administrator accounts cannot be deactivated.");
        }

        user.setActive(!user.isActive());
        User updated = userRepository.save(user);
        return mapToUserSummary(updated);
    }

    private UserSummaryDTO mapToUserSummary(User user) {
        String additionalInfo = "";
        if (user.getRole() == Role.STUDENT && user.getStudentProfile() != null) {
            additionalInfo = "ID: " + user.getStudentProfile().getStudentIdNumber() +
                    " (" + user.getStudentProfile().getCourse() + " Y" + user.getStudentProfile().getYearLevel() + ")";
        } else if (user.getRole() == Role.LANDLORD && user.getLandlordProfile() != null) {
            additionalInfo = "Permit: " + user.getLandlordProfile().getBusinessPermitNo() +
                    " [" + user.getLandlordProfile().getVerificationStatus() + "]";
        } else if (user.getRole() == Role.ADMIN) {
            additionalInfo = "CIT-U Housing Administration";
        }

        return new UserSummaryDTO(
                user.getId(),
                user.getEmail(),
                user.getFirstName(),
                user.getLastName(),
                user.getPhoneNumber(),
                user.getRole(),
                user.isActive(),
                user.getCreatedAt(),
                additionalInfo
        );
    }
}
