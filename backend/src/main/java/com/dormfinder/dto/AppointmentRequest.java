package com.dormfinder.dto;

import jakarta.validation.constraints.Future;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;
import java.time.LocalDate;

public class AppointmentRequest {

    @NotNull(message = "Room is required")
    private Long roomId;

    @NotNull(message = "Preferred date is required")
    @Future(message = "Preferred date must be a future date")
    private LocalDate preferredDate;

    @NotBlank(message = "Time slot is required")
    private String timeSlot;

    @Size(max = 500, message = "Notes must be 500 characters or less")
    private String notes;

    public AppointmentRequest() {}

    public Long getRoomId() { return roomId; }
    public void setRoomId(Long roomId) { this.roomId = roomId; }

    public LocalDate getPreferredDate() { return preferredDate; }
    public void setPreferredDate(LocalDate preferredDate) { this.preferredDate = preferredDate; }

    public String getTimeSlot() { return timeSlot; }
    public void setTimeSlot(String timeSlot) { this.timeSlot = timeSlot; }

    public String getNotes() { return notes; }
    public void setNotes(String notes) { this.notes = notes; }
}
