package com.dormfinder.dto;

import com.dormfinder.entity.RoomStatus;
import jakarta.validation.constraints.NotNull;

public class RoomStatusRequest {

    @NotNull(message = "Room status is required")
    private RoomStatus status;

    public RoomStatusRequest() {}

    public RoomStatus getStatus() { return status; }
    public void setStatus(RoomStatus status) { this.status = status; }
}
