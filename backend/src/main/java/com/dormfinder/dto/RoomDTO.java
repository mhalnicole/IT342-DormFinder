package com.dormfinder.dto;

import com.dormfinder.entity.GenderRestriction;
import com.dormfinder.entity.RoomStatus;
import com.dormfinder.entity.RoomType;
import java.math.BigDecimal;
import java.util.ArrayList;
import java.util.List;

public class RoomDTO {

    private Long id;

    private String roomName;

    private RoomType roomType;

    private int capacity;

    private int vacantSlots;

    private BigDecimal monthlyRate;

    private BigDecimal securityDeposit;

    private RoomStatus status;

    private String description;

    private boolean wifi;

    private boolean aircon;

    private boolean privateBathroom;

    private boolean kitchenAccess;

    private Long propertyId;

    private String propertyName;

    private String classification;

    private String address;

    private String barangay;

    private GenderRestriction genderRestriction;

    private String curfewPolicy;

    private String houseRules;

    private String landlordName;

    private String landlordPhone;

    private String photoUrl;

    private List<RoomPhotoDTO> photos = new ArrayList<>();

    private Double latitude;

    private Double longitude;

    private Double distanceKm;

    public RoomDTO() {}

    public String getPhotoUrl() { return photoUrl; }
    public void setPhotoUrl(String photoUrl) { this.photoUrl = photoUrl; }

    public List<RoomPhotoDTO> getPhotos() { return photos; }
    public void setPhotos(List<RoomPhotoDTO> photos) { this.photos = photos; }

    public Double getLatitude() { return latitude; }
    public void setLatitude(Double latitude) { this.latitude = latitude; }

    public Double getLongitude() { return longitude; }
    public void setLongitude(Double longitude) { this.longitude = longitude; }

    public Double getDistanceKm() { return distanceKm; }
    public void setDistanceKm(Double distanceKm) { this.distanceKm = distanceKm; }

    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }

    public String getRoomName() { return roomName; }
    public void setRoomName(String roomName) { this.roomName = roomName; }

    public RoomType getRoomType() { return roomType; }
    public void setRoomType(RoomType roomType) { this.roomType = roomType; }

    public int getCapacity() { return capacity; }
    public void setCapacity(int capacity) { this.capacity = capacity; }

    public int getVacantSlots() { return vacantSlots; }
    public void setVacantSlots(int vacantSlots) { this.vacantSlots = vacantSlots; }

    public BigDecimal getMonthlyRate() { return monthlyRate; }
    public void setMonthlyRate(BigDecimal monthlyRate) { this.monthlyRate = monthlyRate; }

    public BigDecimal getSecurityDeposit() { return securityDeposit; }
    public void setSecurityDeposit(BigDecimal securityDeposit) { this.securityDeposit = securityDeposit; }

    public RoomStatus getStatus() { return status; }
    public void setStatus(RoomStatus status) { this.status = status; }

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

    public Long getPropertyId() { return propertyId; }
    public void setPropertyId(Long propertyId) { this.propertyId = propertyId; }

    public String getPropertyName() { return propertyName; }
    public void setPropertyName(String propertyName) { this.propertyName = propertyName; }

    public String getClassification() { return classification; }
    public void setClassification(String classification) { this.classification = classification; }

    public String getAddress() { return address; }
    public void setAddress(String address) { this.address = address; }

    public String getBarangay() { return barangay; }
    public void setBarangay(String barangay) { this.barangay = barangay; }

    public GenderRestriction getGenderRestriction() { return genderRestriction; }
    public void setGenderRestriction(GenderRestriction genderRestriction) { this.genderRestriction = genderRestriction; }

    public String getCurfewPolicy() { return curfewPolicy; }
    public void setCurfewPolicy(String curfewPolicy) { this.curfewPolicy = curfewPolicy; }

    public String getHouseRules() { return houseRules; }
    public void setHouseRules(String houseRules) { this.houseRules = houseRules; }

    public String getLandlordName() { return landlordName; }
    public void setLandlordName(String landlordName) { this.landlordName = landlordName; }

    public String getLandlordPhone() { return landlordPhone; }
    public void setLandlordPhone(String landlordPhone) { this.landlordPhone = landlordPhone; }
}
