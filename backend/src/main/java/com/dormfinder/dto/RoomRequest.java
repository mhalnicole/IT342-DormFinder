package com.dormfinder.dto;

import com.dormfinder.entity.RoomType;
import jakarta.validation.constraints.DecimalMin;
import jakarta.validation.constraints.Max;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;
import java.math.BigDecimal;

public class RoomRequest {

    @NotBlank(message = "Room name or number is required")
    @Size(max = 60, message = "Room name must be 60 characters or less")
    private String roomName;

    @NotNull(message = "Room type is required")
    private RoomType roomType;

    @NotNull(message = "Capacity is required")
    @Min(value = 1, message = "Capacity must be at least 1")
    @Max(value = 20, message = "Capacity must be 20 or less")
    private Integer capacity;

    @NotNull(message = "Vacant slots is required")
    @Min(value = 0, message = "Vacant slots cannot be negative")
    private Integer vacantSlots;

    @NotNull(message = "Monthly rate is required")
    @DecimalMin(value = "1", message = "Monthly rate must be greater than zero")
    private BigDecimal monthlyRate;

    @NotNull(message = "Security deposit is required")
    @DecimalMin(value = "0", message = "Security deposit cannot be negative")
    private BigDecimal securityDeposit;

    @Size(max = 1000, message = "Description must be 1000 characters or less")
    private String description;

    private boolean wifi;

    private boolean aircon;

    private boolean privateBathroom;

    private boolean kitchenAccess;

    public RoomRequest() {}

    public String getRoomName() { return roomName; }
    public void setRoomName(String roomName) { this.roomName = roomName; }

    public RoomType getRoomType() { return roomType; }
    public void setRoomType(RoomType roomType) { this.roomType = roomType; }

    public Integer getCapacity() { return capacity; }
    public void setCapacity(Integer capacity) { this.capacity = capacity; }

    public Integer getVacantSlots() { return vacantSlots; }
    public void setVacantSlots(Integer vacantSlots) { this.vacantSlots = vacantSlots; }

    public BigDecimal getMonthlyRate() { return monthlyRate; }
    public void setMonthlyRate(BigDecimal monthlyRate) { this.monthlyRate = monthlyRate; }

    public BigDecimal getSecurityDeposit() { return securityDeposit; }
    public void setSecurityDeposit(BigDecimal securityDeposit) { this.securityDeposit = securityDeposit; }

    public String getDescription() { return description; }
    public void setDescription(String description) { this.description = description; }

    public boolean isWifi() { return wifi; }
    public void setWifi(boolean wifi) { this.wifi = wifi; }

    public boolean isAircon() { return aircon; }
    public void setAircon(boolean aircon) { this.aircon = aircon; }

    public boolean isPrivateBathroom() { return privateBathroom; }
    public void setPrivateBathroom(boolean privateBathroom) { this.privateBathroom = privateBathroom; }

    public boolean isKitchenAccess() { return kitchenAccess; }
    public void setKitchenAccess(boolean kitchenAccess) { this.kitchenAccess = kitchenAccess; }
}
