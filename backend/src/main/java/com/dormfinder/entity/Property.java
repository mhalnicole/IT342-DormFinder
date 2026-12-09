package com.dormfinder.entity;

import jakarta.persistence.*;
import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.List;

@Entity
@Table(name = "properties")
public class Property {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Column(name = "property_id")
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "landlord_id", nullable = false)
    private User landlord;

    @Column(nullable = false, length = 120)
    private String name;

    @Column(nullable = false, length = 40)
    private String classification;

    @Column(nullable = false, length = 255)
    private String address;

    @Column(nullable = false, length = 80)
    private String barangay;

    @Enumerated(EnumType.STRING)
    @Column(name = "gender_restriction", nullable = false, length = 10)
    private GenderRestriction genderRestriction;

    @Column(name = "curfew_policy", length = 120)
    private String curfewPolicy;

    @Column(name = "house_rules", columnDefinition = "TEXT")
    private String houseRules;

    @Column(name = "latitude")
    private Double latitude;

    @Column(name = "longitude")
    private Double longitude;

    @Enumerated(EnumType.STRING)
    @Column(name = "verification_status", length = 25)
    private VerificationStatus verificationStatus = VerificationStatus.PENDING;

    @Column(name = "verification_note", length = 300)
    private String verificationNote;

    @Column(name = "permit_photo_url", length = 500)
    private String permitPhotoUrl;

    @Column(name = "created_at", nullable = false, updatable = false)
    private LocalDateTime createdAt = LocalDateTime.now();

    @OneToMany(mappedBy = "property", cascade = CascadeType.ALL, orphanRemoval = true)
    private List<RoomListing> rooms = new ArrayList<>();

    public Property() {}

    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }

    public User getLandlord() { return landlord; }
    public void setLandlord(User landlord) { this.landlord = landlord; }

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

    public VerificationStatus getVerificationStatus() {
        if (verificationStatus == null) {
            return VerificationStatus.PENDING;
        }
        return verificationStatus;
    }
    public void setVerificationStatus(VerificationStatus verificationStatus) { this.verificationStatus = verificationStatus; }

    public String getVerificationNote() { return verificationNote; }
    public void setVerificationNote(String verificationNote) { this.verificationNote = verificationNote; }

    public String getPermitPhotoUrl() { return permitPhotoUrl; }
    public void setPermitPhotoUrl(String permitPhotoUrl) { this.permitPhotoUrl = permitPhotoUrl; }

    public boolean isApproved() {
        return getVerificationStatus() == VerificationStatus.APPROVED;
    }

    public LocalDateTime getCreatedAt() { return createdAt; }
    public void setCreatedAt(LocalDateTime createdAt) { this.createdAt = createdAt; }

    public List<RoomListing> getRooms() { return rooms; }
    public void setRooms(List<RoomListing> rooms) { this.rooms = rooms; }
}
