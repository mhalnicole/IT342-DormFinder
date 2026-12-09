package com.dormfinder.service;

import com.dormfinder.exception.ResourceNotFoundException;
import com.dormfinder.entity.LandlordProfile;
import com.dormfinder.entity.User;
import com.dormfinder.entity.AppointmentStatus;
import com.dormfinder.repository.LandlordProfileRepository;
import com.dormfinder.repository.PropertyRepository;
import com.dormfinder.repository.RoomListingRepository;
import com.dormfinder.repository.ViewingAppointmentRepository;
import com.dormfinder.repository.UserRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.HashMap;
import java.util.Map;

@Service
public class LandlordService {

    @Autowired
    private UserRepository userRepository;

    @Autowired
    private LandlordProfileRepository landlordProfileRepository;

    @Autowired
    private PropertyRepository propertyRepository;

    @Autowired
    private RoomListingRepository roomListingRepository;

    @Autowired
    private ViewingAppointmentRepository appointmentRepository;

    @Transactional(readOnly = true)
    public Map<String, Object> getLandlordDashboard(String email) {
        User user = userRepository.findByEmail(email)
                .orElseThrow(() -> new ResourceNotFoundException("Landlord not found"));

        LandlordProfile profile = user.getLandlordProfile();

        Map<String, Object> dashboard = new HashMap<>();
        dashboard.put("landlordName", user.getFirstName() + " " + user.getLastName());
        dashboard.put("email", user.getEmail());
        dashboard.put("phoneNumber", user.getPhoneNumber());
        dashboard.put("businessPermitNo", profile != null ? profile.getBusinessPermitNo() : "N/A");
        dashboard.put("officeAddress", profile != null ? profile.getOfficeAddress() : "N/A");
        dashboard.put("verificationStatus", profile != null ? profile.getVerificationStatus() : "PENDING");

        dashboard.put("totalProperties", propertyRepository.countByLandlord(user));
        dashboard.put("totalRooms", roomListingRepository.countByPropertyLandlord(user));
        dashboard.put("pendingViewingAppointments", appointmentRepository.countByRoomPropertyLandlordAndStatus(user, AppointmentStatus.PENDING));

        return dashboard;
    }
}
