package com.dormfinder.repository;

import com.dormfinder.entity.AppointmentStatus;
import com.dormfinder.entity.RoomListing;
import com.dormfinder.entity.User;
import com.dormfinder.entity.ViewingAppointment;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.time.LocalDate;
import java.util.List;

@Repository
public interface ViewingAppointmentRepository extends JpaRepository<ViewingAppointment, Long> {
    List<ViewingAppointment> findByStudentOrderByPreferredDateDesc(User student);
    List<ViewingAppointment> findByRoomPropertyLandlordOrderByPreferredDateDesc(User landlord);
    List<ViewingAppointment> findByRoom(RoomListing room);
    boolean existsByRoomAndStatusIn(RoomListing room, List<AppointmentStatus> statuses);
    boolean existsByStudentAndRoomAndStatusIn(User student, RoomListing room, List<AppointmentStatus> statuses);
    List<ViewingAppointment> findByRoomAndPreferredDateAndStatus(RoomListing room, LocalDate preferredDate, AppointmentStatus status);
    boolean existsByRoomAndPreferredDateAndTimeSlotAndStatus(RoomListing room, LocalDate preferredDate, String timeSlot, AppointmentStatus status);
    long countByStudentAndStatusIn(User student, List<AppointmentStatus> statuses);
    long countByRoomPropertyLandlordAndStatus(User landlord, AppointmentStatus status);
}
