package com.dormfinder.service;

import com.dormfinder.exception.ResourceNotFoundException;
import com.dormfinder.exception.ConflictException;
import org.springframework.security.access.AccessDeniedException;
import com.dormfinder.dto.AppointmentDTO;
import com.dormfinder.dto.AppointmentRequest;
import com.dormfinder.entity.AppointmentStatus;
import com.dormfinder.entity.Gender;
import com.dormfinder.entity.GenderRestriction;
import com.dormfinder.entity.Role;
import com.dormfinder.entity.RoomListing;
import com.dormfinder.entity.RoomStatus;
import com.dormfinder.entity.User;
import com.dormfinder.entity.ViewingAppointment;
import com.dormfinder.repository.RoomListingRepository;
import com.dormfinder.repository.UserRepository;
import com.dormfinder.repository.ViewingAppointmentRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDate;
import java.util.ArrayList;
import java.util.List;

@Service
public class AppointmentService {

    public static final List<String> TIME_SLOTS = List.of(
            "9:00 AM - 10:00 AM",
            "10:00 AM - 11:00 AM",
            "1:00 PM - 2:00 PM",
            "2:00 PM - 3:00 PM",
            "3:00 PM - 4:00 PM",
            "4:00 PM - 5:00 PM"
    );

    private static final List<AppointmentStatus> ACTIVE_STATUSES = List.of(AppointmentStatus.PENDING, AppointmentStatus.CONFIRMED);

    @Autowired
    private UserRepository userRepository;

    @Autowired
    private RoomListingRepository roomListingRepository;

    @Autowired
    private ViewingAppointmentRepository appointmentRepository;

    @Transactional
    public AppointmentDTO requestViewing(String email, AppointmentRequest request) {
        User student = findUser(email, Role.STUDENT);

        RoomListing room = roomListingRepository.findById(request.getRoomId())
                .orElseThrow(() -> new ResourceNotFoundException("Room listing not found."));

        if (room.getStatus() != RoomStatus.AVAILABLE) {
            throw new IllegalArgumentException("This room is not available for viewing right now.");
        }
        if (!room.getProperty().isApproved()) {
            throw new IllegalArgumentException("This place is still waiting for admin verification.");
        }
        checkGenderRestriction(student, room);
        if (!TIME_SLOTS.contains(request.getTimeSlot())) {
            throw new IllegalArgumentException("Please choose one of the available time slots.");
        }
        if (request.getPreferredDate().isAfter(LocalDate.now().plusDays(60))) {
            throw new IllegalArgumentException("Viewings can only be booked up to 60 days ahead.");
        }
        if (appointmentRepository.existsByStudentAndRoomAndStatusIn(student, room, ACTIVE_STATUSES)) {
            throw new ConflictException("You already have an active viewing request for this room.");
        }
        if (appointmentRepository.existsByRoomAndPreferredDateAndTimeSlotAndStatus(room, request.getPreferredDate(), request.getTimeSlot(), AppointmentStatus.CONFIRMED)) {
            throw new ConflictException("That time slot is already booked. Please choose another one.");
        }

        ViewingAppointment appointment = new ViewingAppointment();
        appointment.setStudent(student);
        appointment.setRoom(room);
        appointment.setPreferredDate(request.getPreferredDate());
        appointment.setTimeSlot(request.getTimeSlot());
        if (request.getNotes() == null) {
            appointment.setNotes("");
        } else {
            appointment.setNotes(request.getNotes().trim());
        }
        appointment.setStatus(AppointmentStatus.PENDING);

        ViewingAppointment saved = appointmentRepository.save(appointment);
        return toDTO(saved);
    }

    @Transactional(readOnly = true)
    public List<String> getAvailableTimeSlots(Long roomId, LocalDate date) {
        RoomListing room = roomListingRepository.findById(roomId)
                .orElseThrow(() -> new ResourceNotFoundException("Room listing not found."));

        List<ViewingAppointment> confirmed = appointmentRepository.findByRoomAndPreferredDateAndStatus(room, date, AppointmentStatus.CONFIRMED);

        List<String> freeSlots = new ArrayList<>();
        for (String slot : TIME_SLOTS) {
            boolean taken = false;
            for (ViewingAppointment appointment : confirmed) {
                if (appointment.getTimeSlot().equals(slot)) {
                    taken = true;
                }
            }
            if (!taken) {
                freeSlots.add(slot);
            }
        }
        return freeSlots;
    }

    private void checkGenderRestriction(User student, RoomListing room) {
        GenderRestriction restriction = room.getProperty().getGenderRestriction();
        if (restriction == null || restriction == GenderRestriction.COED) {
            return;
        }

        Gender studentGender = null;
        if (student.getStudentProfile() != null) {
            studentGender = student.getStudentProfile().getGender();
        }
        if (studentGender == null) {
            throw new IllegalArgumentException("Please set your gender on your profile before booking this room.");
        }

        if (restriction == GenderRestriction.FEMALE && studentGender != Gender.FEMALE) {
            throw new IllegalArgumentException("This room is for female students only.");
        }
        if (restriction == GenderRestriction.MALE && studentGender != Gender.MALE) {
            throw new IllegalArgumentException("This room is for male students only.");
        }
    }

    @Transactional(readOnly = true)
    public List<AppointmentDTO> getStudentAppointments(String email) {
        User student = findUser(email, Role.STUDENT);
        List<AppointmentDTO> result = new ArrayList<>();
        for (ViewingAppointment appointment : appointmentRepository.findByStudentOrderByPreferredDateDesc(student)) {
            result.add(toDTO(appointment));
        }
        return result;
    }

    @Transactional
    public AppointmentDTO cancelByStudent(String email, Long appointmentId) {
        User student = findUser(email, Role.STUDENT);
        ViewingAppointment appointment = findAppointment(appointmentId);

        if (!appointment.getStudent().getId().equals(student.getId())) {
            throw new ResourceNotFoundException("Appointment not found.");
        }
        if (!ACTIVE_STATUSES.contains(appointment.getStatus())) {
            throw new IllegalArgumentException("Only pending or confirmed appointments can be cancelled.");
        }

        appointment.setStatus(AppointmentStatus.CANCELLED);
        return toDTO(appointmentRepository.save(appointment));
    }

    @Transactional(readOnly = true)
    public List<AppointmentDTO> getLandlordAppointments(String email) {
        User landlord = findUser(email, Role.LANDLORD);
        List<AppointmentDTO> result = new ArrayList<>();
        for (ViewingAppointment appointment : appointmentRepository.findByRoomPropertyLandlordOrderByPreferredDateDesc(landlord)) {
            result.add(toDTO(appointment));
        }
        return result;
    }

    @Transactional
    public AppointmentDTO confirm(String email, Long appointmentId) {
        ViewingAppointment appointment = findLandlordAppointment(email, appointmentId);

        if (appointment.getStatus() != AppointmentStatus.PENDING) {
            throw new IllegalArgumentException("Only pending appointments can be confirmed.");
        }
        if (appointmentRepository.existsByRoomAndPreferredDateAndTimeSlotAndStatus(appointment.getRoom(), appointment.getPreferredDate(), appointment.getTimeSlot(), AppointmentStatus.CONFIRMED)) {
            throw new ConflictException("You already confirmed another viewing for this room at the same date and time.");
        }

        appointment.setStatus(AppointmentStatus.CONFIRMED);
        return toDTO(appointmentRepository.save(appointment));
    }

    @Transactional
    public AppointmentDTO decline(String email, Long appointmentId) {
        ViewingAppointment appointment = findLandlordAppointment(email, appointmentId);

        if (appointment.getStatus() != AppointmentStatus.PENDING) {
            throw new IllegalArgumentException("Only pending appointments can be declined.");
        }

        appointment.setStatus(AppointmentStatus.CANCELLED);
        return toDTO(appointmentRepository.save(appointment));
    }

    @Transactional
    public AppointmentDTO complete(String email, Long appointmentId) {
        ViewingAppointment appointment = findLandlordAppointment(email, appointmentId);

        if (appointment.getStatus() != AppointmentStatus.CONFIRMED) {
            throw new IllegalArgumentException("Only confirmed appointments can be marked as completed.");
        }
        if (appointment.getPreferredDate().isAfter(LocalDate.now())) {
            throw new IllegalArgumentException("You can only complete a viewing on or after its scheduled date.");
        }

        appointment.setStatus(AppointmentStatus.COMPLETED);
        return toDTO(appointmentRepository.save(appointment));
    }

    private User findUser(String email, Role role) {
        User user = userRepository.findByEmail(email.trim().toLowerCase())
                .orElseThrow(() -> new ResourceNotFoundException("User not found."));
        if (user.getRole() != role) {
            throw new AccessDeniedException("You are not allowed to do this action.");
        }
        return user;
    }

    private ViewingAppointment findAppointment(Long appointmentId) {
        return appointmentRepository.findById(appointmentId)
                .orElseThrow(() -> new ResourceNotFoundException("Appointment not found."));
    }

    private ViewingAppointment findLandlordAppointment(String email, Long appointmentId) {
        User landlord = findUser(email, Role.LANDLORD);
        ViewingAppointment appointment = findAppointment(appointmentId);
        if (!appointment.getRoom().getProperty().getLandlord().getId().equals(landlord.getId())) {
            throw new ResourceNotFoundException("Appointment not found.");
        }
        return appointment;
    }

    private AppointmentDTO toDTO(ViewingAppointment appointment) {
        RoomListing room = appointment.getRoom();
        User student = appointment.getStudent();
        User landlord = room.getProperty().getLandlord();

        AppointmentDTO dto = new AppointmentDTO();
        dto.setId(appointment.getId());
        dto.setRoomId(room.getId());
        dto.setRoomName(room.getRoomName());
        dto.setPropertyName(room.getProperty().getName());
        dto.setAddress(room.getProperty().getAddress());
        dto.setStudentName(student.getFirstName() + " " + student.getLastName());
        dto.setStudentEmail(student.getEmail());
        dto.setStudentPhone(student.getPhoneNumber());
        dto.setLandlordName(landlord.getFirstName() + " " + landlord.getLastName());
        dto.setLandlordPhone(landlord.getPhoneNumber());
        dto.setPreferredDate(appointment.getPreferredDate());
        dto.setTimeSlot(appointment.getTimeSlot());
        dto.setNotes(appointment.getNotes());
        dto.setStatus(appointment.getStatus());
        return dto;
    }
}
