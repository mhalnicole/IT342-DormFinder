package com.dormfinder.dto;

import com.dormfinder.entity.GenderRestriction;
import jakarta.validation.constraints.DecimalMax;
import jakarta.validation.constraints.DecimalMin;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;

public class PropertyRequest {

    @NotBlank(message = "Property name is required")
    @Size(max = 120, message = "Property name must be 120 characters or less")
    private String name;

    @NotBlank(message = "Property classification is required")
    private String classification;

    @NotBlank(message = "Complete address is required")
    @Size(max = 255, message = "Address must be 255 characters or less")
    private String address;

    @NotBlank(message = "Barangay is required")
    @Size(max = 80, message = "Barangay must be 80 characters or less")
    private String barangay;

    @NotNull(message = "Gender restriction is required")
    private GenderRestriction genderRestriction;

    @Size(max = 120, message = "Curfew policy must be 120 characters or less")
    private String curfewPolicy;

    @Size(max = 2000, message = "House rules must be 2000 characters or less")
    private String houseRules;

    @DecimalMin(value = "-90.0", message = "Latitude must be between -90 and 90")
    @DecimalMax(value = "90.0", message = "Latitude must be between -90 and 90")
    private Double latitude;

    @DecimalMin(value = "-180.0", message = "Longitude must be between -180 and 180")
    @DecimalMax(value = "180.0", message = "Longitude must be between -180 and 180")
    private Double longitude;

    public PropertyRequest() {}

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
}
