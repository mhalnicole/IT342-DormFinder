package com.dormfinder.controller;

import com.dormfinder.dto.ApiResponse;
import com.dormfinder.dto.AppointmentDTO;
import com.dormfinder.dto.AppointmentRequest;
import com.dormfinder.service.AppointmentService;
import jakarta.validation.Valid;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.format.annotation.DateTimeFormat;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDate;
import java.util.List;

@RestController
public class AppointmentController {

    @Autowired
    private AppointmentService appointmentService;

    @GetMapping("/api/student/appointments/time-slots")
    @PreAuthorize("hasRole('STUDENT')")
    public ResponseEntity<ApiResponse<List<String>>> getTimeSlots(
            @RequestParam(required = false) Long roomId,
            @RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate date) {
        if (roomId == null || date == null) {
            return ResponseEntity.ok(ApiResponse.success("Available time slots.", AppointmentService.TIME_SLOTS));
        }
        List<String> freeSlots = appointmentService.getAvailableTimeSlots(roomId, date);
        return ResponseEntity.ok(ApiResponse.success("Available time slots.", freeSlots));
    }

    @PostMapping("/api/student/appointments")
    @PreAuthorize("hasRole('STUDENT')")
    public ResponseEntity<ApiResponse<AppointmentDTO>> requestViewing(Authentication authentication, @Valid @RequestBody AppointmentRequest request) {
        AppointmentDTO appointment = appointmentService.requestViewing(authentication.getName(), request);
        return new ResponseEntity<>(ApiResponse.success("Viewing request sent. Please wait for the landlord to confirm.", appointment), HttpStatus.CREATED);
    }

    @GetMapping("/api/student/appointments")
    @PreAuthorize("hasRole('STUDENT')")
    public ResponseEntity<ApiResponse<List<AppointmentDTO>>> getStudentAppointments(Authentication authentication) {
        List<AppointmentDTO> appointments = appointmentService.getStudentAppointments(authentication.getName());
        return ResponseEntity.ok(ApiResponse.success("Appointments retrieved successfully.", appointments));
    }

    @PatchMapping("/api/student/appointments/{id}/cancel")
    @PreAuthorize("hasRole('STUDENT')")
    public ResponseEntity<ApiResponse<AppointmentDTO>> cancelAppointment(Authentication authentication, @PathVariable Long id) {
        AppointmentDTO appointment = appointmentService.cancelByStudent(authentication.getName(), id);
        return ResponseEntity.ok(ApiResponse.success("Viewing appointment cancelled.", appointment));
    }

    @GetMapping("/api/landlord/appointments")
    @PreAuthorize("hasRole('LANDLORD')")
    public ResponseEntity<ApiResponse<List<AppointmentDTO>>> getLandlordAppointments(Authentication authentication) {
        List<AppointmentDTO> appointments = appointmentService.getLandlordAppointments(authentication.getName());
        return ResponseEntity.ok(ApiResponse.success("Appointments retrieved successfully.", appointments));
    }

    @PatchMapping("/api/landlord/appointments/{id}/confirm")
    @PreAuthorize("hasRole('LANDLORD')")
    public ResponseEntity<ApiResponse<AppointmentDTO>> confirmAppointment(Authentication authentication, @PathVariable Long id) {
        AppointmentDTO appointment = appointmentService.confirm(authentication.getName(), id);
        return ResponseEntity.ok(ApiResponse.success("Viewing appointment confirmed.", appointment));
    }

    @PatchMapping("/api/landlord/appointments/{id}/decline")
    @PreAuthorize("hasRole('LANDLORD')")
    public ResponseEntity<ApiResponse<AppointmentDTO>> declineAppointment(Authentication authentication, @PathVariable Long id) {
        AppointmentDTO appointment = appointmentService.decline(authentication.getName(), id);
        return ResponseEntity.ok(ApiResponse.success("Viewing appointment declined.", appointment));
    }

    @PatchMapping("/api/landlord/appointments/{id}/complete")
    @PreAuthorize("hasRole('LANDLORD')")
    public ResponseEntity<ApiResponse<AppointmentDTO>> completeAppointment(Authentication authentication, @PathVariable Long id) {
        AppointmentDTO appointment = appointmentService.complete(authentication.getName(), id);
        return ResponseEntity.ok(ApiResponse.success("Viewing marked as completed.", appointment));
    }
}
