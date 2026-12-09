package com.dormfinder.dto;

import com.dormfinder.entity.GenderRestriction;
import java.util.List;

public class PropertyDTO {

    private Long id;

    private String name;

    private String classification;

    private String address;

    private String barangay;

    private GenderRestriction genderRestriction;

    private String curfewPolicy;

    private String houseRules;

    private Double latitude;

    private Double longitude;

    private List<RoomDTO> rooms;

    public PropertyDTO() {}

    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }

    public String getName() { return name; }
    public void setName(String name) { this.name = name; }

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

    public Double getLatitude() { return latitude; }
    public void setLatitude(Double latitude) { this.latitude = latitude; }

    public Double getLongitude() { return longitude; }
    public void setLongitude(Double longitude) { this.longitude = longitude; }

    public List<RoomDTO> getRooms() { return rooms; }
    public void setRooms(List<RoomDTO> rooms) { this.rooms = rooms; }
}
