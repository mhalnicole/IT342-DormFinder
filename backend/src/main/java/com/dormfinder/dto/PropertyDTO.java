package com.dormfinder.dto;

import com.dormfinder.entity.GenderRestriction;
import com.dormfinder.entity.VerificationStatus;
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

    private VerificationStatus verificationStatus;

    private String verificationNote;

    private String permitPhotoUrl;

    private String landlordName;

    private String landlordEmail;

    private String businessPermitNo;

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

    public VerificationStatus getVerificationStatus() { return verificationStatus; }
    public void setVerificationStatus(VerificationStatus verificationStatus) { this.verificationStatus = verificationStatus; }

    public String getVerificationNote() { return verificationNote; }
    public void setVerificationNote(String verificationNote) { this.verificationNote = verificationNote; }

    public String getPermitPhotoUrl() { return permitPhotoUrl; }
    public void setPermitPhotoUrl(String permitPhotoUrl) { this.permitPhotoUrl = permitPhotoUrl; }

    public String getLandlordName() { return landlordName; }
    public void setLandlordName(String landlordName) { this.landlordName = landlordName; }

    public String getLandlordEmail() { return landlordEmail; }
    public void setLandlordEmail(String landlordEmail) { this.landlordEmail = landlordEmail; }

    public String getBusinessPermitNo() { return businessPermitNo; }
    public void setBusinessPermitNo(String businessPermitNo) { this.businessPermitNo = businessPermitNo; }
}
