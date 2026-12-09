package com.dormfinder.service;

import com.dormfinder.exception.ConflictException;
import com.dormfinder.dto.AppointmentDTO;
import com.dormfinder.dto.AppointmentRequest;
import com.dormfinder.entity.AppointmentStatus;
import com.dormfinder.entity.Gender;
import com.dormfinder.entity.GenderRestriction;
import com.dormfinder.entity.Property;
import com.dormfinder.entity.Role;
import com.dormfinder.entity.RoomListing;
import com.dormfinder.entity.RoomStatus;
import com.dormfinder.entity.RoomType;
import com.dormfinder.entity.StudentProfile;
import com.dormfinder.entity.User;
import com.dormfinder.entity.VerificationStatus;
import com.dormfinder.entity.ViewingAppointment;
import com.dormfinder.repository.RoomListingRepository;
import com.dormfinder.repository.UserRepository;
import com.dormfinder.repository.ViewingAppointmentRepository;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.List;
import java.util.Optional;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertFalse;
import static org.junit.jupiter.api.Assertions.assertThrows;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.ArgumentMatchers.anyList;
import static org.mockito.Mockito.never;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;

@ExtendWith(MockitoExtension.class)
class AppointmentServiceTest {

    @Mock
    private UserRepository userRepository;

    @Mock
    private RoomListingRepository roomListingRepository;

    @Mock
    private ViewingAppointmentRepository appointmentRepository;

    @InjectMocks
    private AppointmentService appointmentService;

    private User student;
    private User landlord;
    private RoomListing room;

    @BeforeEach
    void setUp() {
        student = new User("student@cit.edu", "hash", "Juan", "Dela Cruz", "09171234567", Role.STUDENT);
        student.setId(5L);
        landlord = new User("landlord@dormfinder.com", "hash", "Maria", "Santos", "09391234567", Role.LANDLORD);
        landlord.setId(1L);

        Property property = new Property();
        property.setLandlord(landlord);
        property.setName("Sambag Green Boarding House");
        property.setAddress("45 V. Rama Avenue");
        property.setGenderRestriction(GenderRestriction.COED);
        property.setVerificationStatus(VerificationStatus.APPROVED);

        room = new RoomListing();
        room.setId(20L);
        room.setProperty(property);
        room.setRoomName("Room 101");
        room.setRoomType(RoomType.SHARED);
        room.setMonthlyRate(new BigDecimal("3500"));
        room.setStatus(RoomStatus.AVAILABLE);
    }

    private AppointmentRequest request(LocalDate date, String timeSlot) {
        AppointmentRequest request = new AppointmentRequest();
        request.setRoomId(20L);
        request.setPreferredDate(date);
        request.setTimeSlot(timeSlot);
        request.setNotes("Can I see the bathroom?");
        return request;
    }

    private ViewingAppointment appointment(AppointmentStatus status, LocalDate date) {
        ViewingAppointment appointment = new ViewingAppointment();
        appointment.setStudent(student);
        appointment.setRoom(room);
        appointment.setPreferredDate(date);
        appointment.setTimeSlot("9:00 AM - 10:00 AM");
        appointment.setStatus(status);
        return appointment;
    }

    @Test
    void requestViewingSavesPendingAppointment() {
        when(userRepository.findByEmail("student@cit.edu")).thenReturn(Optional.of(student));
        when(roomListingRepository.findById(20L)).thenReturn(Optional.of(room));
        when(appointmentRepository.save(any(ViewingAppointment.class))).thenAnswer(call -> call.getArgument(0));

        AppointmentDTO result = appointmentService.requestViewing("student@cit.edu", request(LocalDate.now().plusDays(3), "9:00 AM - 10:00 AM"));

        assertEquals(AppointmentStatus.PENDING, result.getStatus());
        assertEquals("Room 101", result.getRoomName());
    }

    private void giveStudentGender(Gender gender) {
        StudentProfile profile = new StudentProfile();
        profile.setUser(student);
        profile.setGender(gender);
        student.setStudentProfile(profile);
    }

    @Test
    void requestViewingRejectsPlaceWaitingForVerification() {
        room.getProperty().setVerificationStatus(VerificationStatus.PENDING);
        when(userRepository.findByEmail("student@cit.edu")).thenReturn(Optional.of(student));
        when(roomListingRepository.findById(20L)).thenReturn(Optional.of(room));

        IllegalArgumentException error = assertThrows(IllegalArgumentException.class,
                () -> appointmentService.requestViewing("student@cit.edu", request(LocalDate.now().plusDays(3), "9:00 AM - 10:00 AM")));
        assertEquals("This place is still waiting for admin verification.", error.getMessage());
        verify(appointmentRepository, never()).save(any());
    }

    @Test
    void requestViewingRejectsMaleStudentForFemaleOnlyRoom() {
        room.getProperty().setGenderRestriction(GenderRestriction.FEMALE);
        giveStudentGender(Gender.MALE);
        when(userRepository.findByEmail("student@cit.edu")).thenReturn(Optional.of(student));
        when(roomListingRepository.findById(20L)).thenReturn(Optional.of(room));

        IllegalArgumentException error = assertThrows(IllegalArgumentException.class,
                () -> appointmentService.requestViewing("student@cit.edu", request(LocalDate.now().plusDays(3), "9:00 AM - 10:00 AM")));
        assertEquals("This room is for female students only.", error.getMessage());
        verify(appointmentRepository, never()).save(any());
    }

    @Test
    void requestViewingRejectsStudentWithoutGenderForRestrictedRoom() {
        room.getProperty().setGenderRestriction(GenderRestriction.MALE);
        when(userRepository.findByEmail("student@cit.edu")).thenReturn(Optional.of(student));
        when(roomListingRepository.findById(20L)).thenReturn(Optional.of(room));

        assertThrows(IllegalArgumentException.class,
                () -> appointmentService.requestViewing("student@cit.edu", request(LocalDate.now().plusDays(3), "9:00 AM - 10:00 AM")));
        verify(appointmentRepository, never()).save(any());
    }

    @Test
    void requestViewingAllowsFemaleStudentForFemaleOnlyRoom() {
        room.getProperty().setGenderRestriction(GenderRestriction.FEMALE);
        giveStudentGender(Gender.FEMALE);
        when(userRepository.findByEmail("student@cit.edu")).thenReturn(Optional.of(student));
        when(roomListingRepository.findById(20L)).thenReturn(Optional.of(room));
        when(appointmentRepository.save(any(ViewingAppointment.class))).thenAnswer(call -> call.getArgument(0));

        AppointmentDTO result = appointmentService.requestViewing("student@cit.edu", request(LocalDate.now().plusDays(3), "9:00 AM - 10:00 AM"));

        assertEquals(AppointmentStatus.PENDING, result.getStatus());
    }

    @Test
    void availableTimeSlotsLeaveOutConfirmedSlot() {
        LocalDate date = LocalDate.now().plusDays(4);
        ViewingAppointment confirmed = appointment(AppointmentStatus.CONFIRMED, date);
        when(roomListingRepository.findById(20L)).thenReturn(Optional.of(room));
        when(appointmentRepository.findByRoomAndPreferredDateAndStatus(room, date, AppointmentStatus.CONFIRMED)).thenReturn(List.of(confirmed));

        List<String> slots = appointmentService.getAvailableTimeSlots(20L, date);

        assertEquals(AppointmentService.TIME_SLOTS.size() - 1, slots.size());
        assertFalse(slots.contains("9:00 AM - 10:00 AM"));
    }

    @Test
    void requestViewingRejectsUnknownTimeSlot() {
        when(userRepository.findByEmail("student@cit.edu")).thenReturn(Optional.of(student));
        when(roomListingRepository.findById(20L)).thenReturn(Optional.of(room));

        assertThrows(IllegalArgumentException.class,
                () -> appointmentService.requestViewing("student@cit.edu", request(LocalDate.now().plusDays(3), "11:00 PM - 12:00 AM")));
        verify(appointmentRepository, never()).save(any());
    }

    @Test
    void requestViewingRejectsRoomThatIsNotAvailable() {
        room.setStatus(RoomStatus.UNDER_MAINTENANCE);
        when(userRepository.findByEmail("student@cit.edu")).thenReturn(Optional.of(student));
        when(roomListingRepository.findById(20L)).thenReturn(Optional.of(room));

        assertThrows(IllegalArgumentException.class,
                () -> appointmentService.requestViewing("student@cit.edu", request(LocalDate.now().plusDays(3), "9:00 AM - 10:00 AM")));
    }

    @Test
    void requestViewingRejectsDuplicateActiveRequest() {
        when(userRepository.findByEmail("student@cit.edu")).thenReturn(Optional.of(student));
        when(roomListingRepository.findById(20L)).thenReturn(Optional.of(room));
        when(appointmentRepository.existsByStudentAndRoomAndStatusIn(any(), any(), anyList())).thenReturn(true);

        assertThrows(ConflictException.class,
                () -> appointmentService.requestViewing("student@cit.edu", request(LocalDate.now().plusDays(3), "9:00 AM - 10:00 AM")));
    }

    @Test
    void confirmChangesPendingToConfirmed() {
        ViewingAppointment pending = appointment(AppointmentStatus.PENDING, LocalDate.now().plusDays(2));
        when(userRepository.findByEmail("landlord@dormfinder.com")).thenReturn(Optional.of(landlord));
        when(appointmentRepository.findById(30L)).thenReturn(Optional.of(pending));
        when(appointmentRepository.save(pending)).thenReturn(pending);

        AppointmentDTO result = appointmentService.confirm("landlord@dormfinder.com", 30L);

        assertEquals(AppointmentStatus.CONFIRMED, result.getStatus());
    }

    @Test
    void completeRejectsViewingThatHasNotHappenedYet() {
        ViewingAppointment confirmed = appointment(AppointmentStatus.CONFIRMED, LocalDate.now().plusDays(2));
        when(userRepository.findByEmail("landlord@dormfinder.com")).thenReturn(Optional.of(landlord));
        when(appointmentRepository.findById(30L)).thenReturn(Optional.of(confirmed));

        assertThrows(IllegalArgumentException.class, () -> appointmentService.complete("landlord@dormfinder.com", 30L));
    }

    @Test
    void studentCannotCancelCompletedViewing() {
        ViewingAppointment completed = appointment(AppointmentStatus.COMPLETED, LocalDate.now().minusDays(1));
        when(userRepository.findByEmail("student@cit.edu")).thenReturn(Optional.of(student));
        when(appointmentRepository.findById(30L)).thenReturn(Optional.of(completed));

        assertThrows(IllegalArgumentException.class, () -> appointmentService.cancelByStudent("student@cit.edu", 30L));
    }
}
