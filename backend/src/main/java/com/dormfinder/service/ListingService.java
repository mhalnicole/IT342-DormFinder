package com.dormfinder.service;

import com.dormfinder.exception.ConflictException;
import com.dormfinder.exception.ResourceNotFoundException;
import org.springframework.security.access.AccessDeniedException;
import com.dormfinder.dto.PropertyDTO;
import com.dormfinder.dto.PropertyRequest;
import com.dormfinder.dto.RoomDTO;
import com.dormfinder.dto.RoomPhotoDTO;
import com.dormfinder.dto.RoomRequest;
import com.dormfinder.entity.AppointmentStatus;
import com.dormfinder.entity.LandlordProfile;
import com.dormfinder.entity.GenderRestriction;
import com.dormfinder.entity.Property;
import com.dormfinder.entity.Role;
import com.dormfinder.entity.RoomListing;
import com.dormfinder.entity.RoomPhoto;
import com.dormfinder.entity.RoomStatus;
import com.dormfinder.entity.RoomType;
import com.dormfinder.entity.User;
import com.dormfinder.entity.VerificationStatus;
import com.dormfinder.repository.LandlordProfileRepository;
import com.dormfinder.repository.PropertyRepository;
import com.dormfinder.repository.RoomListingRepository;
import com.dormfinder.repository.UserRepository;
import com.dormfinder.repository.ViewingAppointmentRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.multipart.MultipartFile;

import java.math.BigDecimal;
import java.util.ArrayList;
import java.util.Comparator;
import java.util.List;

@Service
public class ListingService {

    private static final long MAX_PHOTO_BYTES = 5L * 1024 * 1024;
    public static final int MAX_PHOTOS_PER_ROOM = 6;
    public static final double CAMPUS_LATITUDE = 10.2958;
    public static final double CAMPUS_LONGITUDE = 123.8804;
    private static final double EARTH_RADIUS_KM = 6371.0;

    @Autowired
    private UserRepository userRepository;

    @Autowired
    private PropertyRepository propertyRepository;

    @Autowired
    private RoomListingRepository roomListingRepository;

    @Autowired
    private ViewingAppointmentRepository appointmentRepository;

    @Autowired
    private CloudinaryService cloudinaryService;

    @Autowired
    private LandlordProfileRepository landlordProfileRepository;

    @Transactional(readOnly = true)
    public List<PropertyDTO> getMyProperties(String email) {
        User landlord = findLandlord(email);
        List<PropertyDTO> result = new ArrayList<>();
        for (Property property : propertyRepository.findByLandlordOrderByCreatedAtDesc(landlord)) {
            result.add(toPropertyDTO(property));
        }
        return result;
    }

    @Transactional
    public PropertyDTO createProperty(String email, PropertyRequest request) {
        User landlord = findLandlord(email);
        Property property = new Property();
        property.setLandlord(landlord);
        property.setVerificationStatus(VerificationStatus.PENDING);
        copyPropertyFields(request, property);
        Property saved = propertyRepository.save(property);
        return toPropertyDTO(saved);
    }

    @Transactional
    public PropertyDTO updateProperty(String email, Long propertyId, PropertyRequest request) {
        User landlord = findLandlord(email);
        Property property = findOwnedProperty(landlord, propertyId);
        copyPropertyFields(request, property);
        sendBackForReview(property);
        Property saved = propertyRepository.save(property);
        return toPropertyDTO(saved);
    }

    @Transactional
    public PropertyDTO uploadPermitPhoto(String email, Long propertyId, MultipartFile file) {
        User landlord = findLandlord(email);
        Property property = findOwnedProperty(landlord, propertyId);
        checkPhotoFile(file);

        String photoUrl = cloudinaryService.uploadImage(file);
        property.setPermitPhotoUrl(photoUrl);
        sendBackForReview(property);
        Property saved = propertyRepository.save(property);
        return toPropertyDTO(saved);
    }

    @Transactional(readOnly = true)
    public List<PropertyDTO> getPropertiesForReview(VerificationStatus status) {
        List<PropertyDTO> result = new ArrayList<>();
        for (Property property : propertyRepository.findByVerificationStatusOrderByCreatedAtAsc(status)) {
            result.add(toPropertyDTO(property));
        }
        return result;
    }

    @Transactional
    public PropertyDTO reviewProperty(Long propertyId, VerificationStatus decision, String note) {
        Property property = propertyRepository.findById(propertyId)
                .orElseThrow(() -> new ResourceNotFoundException("Property not found."));
        String reason = cleanText(note);

        if (decision == VerificationStatus.PENDING) {
            throw new IllegalArgumentException("Please choose Approve, Reject or Request Resubmission.");
        }
        if (decision == VerificationStatus.APPROVED && property.getPermitPhotoUrl() == null) {
            throw new IllegalArgumentException("This place has no permit document yet. Request a resubmission instead.");
        }
        if (decision != VerificationStatus.APPROVED && reason.isEmpty()) {
            throw new IllegalArgumentException("Please write a reason so the landlord knows what to fix.");
        }

        property.setVerificationStatus(decision);
        property.setVerificationNote(reason);
        Property saved = propertyRepository.save(property);

        if (decision == VerificationStatus.APPROVED) {
            markLandlordVerified(property.getLandlord());
        }
        return toPropertyDTO(saved);
    }

    private void sendBackForReview(Property property) {
        VerificationStatus status = property.getVerificationStatus();
        if (status == VerificationStatus.REJECTED || status == VerificationStatus.NEEDS_RESUBMISSION) {
            property.setVerificationStatus(VerificationStatus.PENDING);
        }
    }

    private void markLandlordVerified(User landlord) {
        LandlordProfile profile = landlord.getLandlordProfile();
        if (profile != null) {
            profile.setVerificationStatus("VERIFIED");
            landlordProfileRepository.save(profile);
        }
    }

    @Transactional
    public void deleteProperty(String email, Long propertyId) {
        User landlord = findLandlord(email);
        Property property = findOwnedProperty(landlord, propertyId);
        for (RoomListing room : property.getRooms()) {
            checkNoActiveViewings(room);
        }
        for (RoomListing room : property.getRooms()) {
            appointmentRepository.deleteAll(appointmentRepository.findByRoom(room));
        }
        propertyRepository.delete(property);
    }

    @Transactional
    public RoomDTO addRoom(String email, Long propertyId, RoomRequest request) {
        User landlord = findLandlord(email);
        Property property = findOwnedProperty(landlord, propertyId);
        validateRoom(request);

        RoomListing room = new RoomListing();
        room.setProperty(property);
        room.setStatus(RoomStatus.AVAILABLE);
        copyRoomFields(request, room);
        property.getRooms().add(room);

        RoomListing saved = roomListingRepository.save(room);
        return toRoomDTO(saved);
    }

    @Transactional
    public RoomDTO updateRoom(String email, Long roomId, RoomRequest request) {
        User landlord = findLandlord(email);
        RoomListing room = findOwnedRoom(landlord, roomId);
        validateRoom(request);
        copyRoomFields(request, room);
        RoomListing saved = roomListingRepository.save(room);
        return toRoomDTO(saved);
    }

    @Transactional
    public RoomDTO updateRoomStatus(String email, Long roomId, RoomStatus status) {
        User landlord = findLandlord(email);
        RoomListing room = findOwnedRoom(landlord, roomId);
        room.setStatus(status);
        RoomListing saved = roomListingRepository.save(room);
        return toRoomDTO(saved);
    }

    @Transactional
    public void deleteRoom(String email, Long roomId) {
        User landlord = findLandlord(email);
        RoomListing room = findOwnedRoom(landlord, roomId);
        checkNoActiveViewings(room);
        appointmentRepository.deleteAll(appointmentRepository.findByRoom(room));
        room.getProperty().getRooms().remove(room);
        roomListingRepository.delete(room);
    }

    @Transactional(readOnly = true)
    public List<RoomDTO> searchRooms(String keyword, BigDecimal minPrice, BigDecimal maxPrice, RoomType roomType,
                                     GenderRestriction gender, Boolean wifi, Boolean aircon,
                                     Boolean privateBathroom, Boolean kitchenAccess, String sort) {
        List<RoomDTO> result = new ArrayList<>();

        for (RoomListing room : roomListingRepository.findByStatus(RoomStatus.AVAILABLE)) {
            Property property = room.getProperty();

            if (!property.isApproved()) {
                continue;
            }

            if (keyword != null && !keyword.trim().isEmpty()) {
                String word = keyword.trim().toLowerCase();
                boolean matches = property.getName().toLowerCase().contains(word)
                        || property.getAddress().toLowerCase().contains(word)
                        || property.getBarangay().toLowerCase().contains(word);
                if (!matches) {
                    continue;
                }
            }
            if (minPrice != null && room.getMonthlyRate().compareTo(minPrice) < 0) {
                continue;
            }
            if (maxPrice != null && room.getMonthlyRate().compareTo(maxPrice) > 0) {
                continue;
            }
            if (roomType != null && room.getRoomType() != roomType) {
                continue;
            }
            if (gender != null && property.getGenderRestriction() != gender) {
                continue;
            }
            if (Boolean.TRUE.equals(wifi) && !room.isWifi()) {
                continue;
            }
            if (Boolean.TRUE.equals(aircon) && !room.isAircon()) {
                continue;
            }
            if (Boolean.TRUE.equals(privateBathroom) && !room.isPrivateBathroom()) {
                continue;
            }
            if (Boolean.TRUE.equals(kitchenAccess) && !room.isKitchenAccess()) {
                continue;
            }

            result.add(toRoomDTO(room));
        }

        if ("priceHigh".equals(sort)) {
            result.sort(Comparator.comparing(RoomDTO::getMonthlyRate).reversed());
        } else if ("nearest".equals(sort)) {
            result.sort(Comparator.comparing(RoomDTO::getDistanceKm, Comparator.nullsLast(Comparator.naturalOrder())));
        } else {
            result.sort(Comparator.comparing(RoomDTO::getMonthlyRate));
        }

        return result;
    }

    @Transactional(readOnly = true)
    public RoomDTO getRoomDetails(Long roomId) {
        RoomListing room = roomListingRepository.findById(roomId)
                .orElseThrow(() -> new ResourceNotFoundException("Room listing not found."));
        if (!room.getProperty().isApproved()) {
            throw new ResourceNotFoundException("Room listing not found.");
        }
        return toRoomDTO(room);
    }

    @Transactional
    public RoomDTO uploadRoomPhoto(String email, Long roomId, MultipartFile file) {
        User landlord = findLandlord(email);
        RoomListing room = findOwnedRoom(landlord, roomId);
        if (room.getPhotos().size() >= MAX_PHOTOS_PER_ROOM) {
            throw new IllegalArgumentException("A room can have up to " + MAX_PHOTOS_PER_ROOM + " photos. Delete one first.");
        }
        checkPhotoFile(file);

        String photoUrl = cloudinaryService.uploadImage(file);
        RoomPhoto photo = new RoomPhoto(room, photoUrl, room.getPhotos().size());
        room.getPhotos().add(photo);
        updateCoverPhoto(room);
        RoomListing saved = roomListingRepository.save(room);
        return toRoomDTO(saved);
    }

    @Transactional
    public RoomDTO deleteRoomPhoto(String email, Long roomId, Long photoId) {
        User landlord = findLandlord(email);
        RoomListing room = findOwnedRoom(landlord, roomId);
        RoomPhoto photo = findPhoto(room, photoId);

        room.getPhotos().remove(photo);
        updateCoverPhoto(room);
        RoomListing saved = roomListingRepository.save(room);
        return toRoomDTO(saved);
    }

    @Transactional
    public RoomDTO setCoverPhoto(String email, Long roomId, Long photoId) {
        User landlord = findLandlord(email);
        RoomListing room = findOwnedRoom(landlord, roomId);
        RoomPhoto photo = findPhoto(room, photoId);

        room.getPhotos().remove(photo);
        room.getPhotos().add(0, photo);
        updateCoverPhoto(room);
        RoomListing saved = roomListingRepository.save(room);
        return toRoomDTO(saved);
    }

    private RoomPhoto findPhoto(RoomListing room, Long photoId) {
        for (RoomPhoto photo : room.getPhotos()) {
            if (photo.getId().equals(photoId)) {
                return photo;
            }
        }
        throw new ResourceNotFoundException("Photo not found.");
    }

    private void updateCoverPhoto(RoomListing room) {
        List<RoomPhoto> photos = room.getPhotos();
        for (int i = 0; i < photos.size(); i++) {
            photos.get(i).setPosition(i);
        }
        if (photos.isEmpty()) {
            room.setPhotoUrl(null);
        } else {
            room.setPhotoUrl(photos.get(0).getUrl());
        }
    }

    private void checkPhotoFile(MultipartFile file) {
        if (file == null || file.isEmpty()) {
            throw new IllegalArgumentException("Please choose a photo to upload.");
        }
        String type = file.getContentType();
        boolean allowed = "image/jpeg".equals(type) || "image/png".equals(type) || "image/webp".equals(type);
        if (!allowed) {
            throw new IllegalArgumentException("Only JPG, PNG or WEBP photos are allowed.");
        }
        if (file.getSize() > MAX_PHOTO_BYTES) {
            throw new IllegalArgumentException("The photo is too large. Please upload an image up to 5 MB.");
        }
    }

    private void checkNoActiveViewings(RoomListing room) {
        List<AppointmentStatus> activeStatuses = List.of(AppointmentStatus.PENDING, AppointmentStatus.CONFIRMED);
        if (appointmentRepository.existsByRoomAndStatusIn(room, activeStatuses)) {
            throw new ConflictException(room.getRoomName() + " still has pending or confirmed viewings. Decline or finish them before deleting.");
        }
    }

    private User findLandlord(String email) {
        User user = userRepository.findByEmail(email.trim().toLowerCase())
                .orElseThrow(() -> new ResourceNotFoundException("User not found."));
        if (user.getRole() != Role.LANDLORD) {
            throw new AccessDeniedException("Only landlords can manage listings.");
        }
        return user;
    }

    private Property findOwnedProperty(User landlord, Long propertyId) {
        Property property = propertyRepository.findById(propertyId)
                .orElseThrow(() -> new ResourceNotFoundException("Property not found."));
        if (!property.getLandlord().getId().equals(landlord.getId())) {
            throw new ResourceNotFoundException("Property not found.");
        }
        return property;
    }

    private RoomListing findOwnedRoom(User landlord, Long roomId) {
        RoomListing room = roomListingRepository.findById(roomId)
                .orElseThrow(() -> new ResourceNotFoundException("Room listing not found."));
        if (!room.getProperty().getLandlord().getId().equals(landlord.getId())) {
            throw new ResourceNotFoundException("Room listing not found.");
        }
        return room;
    }

    private void validateRoom(RoomRequest request) {
        if (request.getVacantSlots() > request.getCapacity()) {
            throw new IllegalArgumentException("Vacant slots cannot be more than the room capacity.");
        }
        if (request.getRoomType() == RoomType.SINGLE && request.getCapacity() != 1) {
            throw new IllegalArgumentException("A single room must have a capacity of 1.");
        }
    }

    private void copyPropertyFields(PropertyRequest request, Property property) {
        property.setName(request.getName().trim());
        property.setClassification(request.getClassification().trim());
        property.setAddress(request.getAddress().trim());
        property.setBarangay(request.getBarangay().trim());
        property.setGenderRestriction(request.getGenderRestriction());
        property.setCurfewPolicy(cleanText(request.getCurfewPolicy()));
        property.setHouseRules(cleanText(request.getHouseRules()));
        checkMapPin(request.getLatitude(), request.getLongitude());
        property.setLatitude(request.getLatitude());
        property.setLongitude(request.getLongitude());
    }

    private void checkMapPin(Double latitude, Double longitude) {
        if (latitude == null && longitude == null) {
            return;
        }
        if (latitude == null || longitude == null) {
            throw new IllegalArgumentException("Please set both latitude and longitude, or remove the map pin.");
        }
    }

    public static double distanceToCampusKm(double latitude, double longitude) {
        double latitudeDiff = Math.toRadians(latitude - CAMPUS_LATITUDE);
        double longitudeDiff = Math.toRadians(longitude - CAMPUS_LONGITUDE);
        double a = Math.sin(latitudeDiff / 2) * Math.sin(latitudeDiff / 2)
                + Math.cos(Math.toRadians(CAMPUS_LATITUDE)) * Math.cos(Math.toRadians(latitude))
                * Math.sin(longitudeDiff / 2) * Math.sin(longitudeDiff / 2);
        double c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
        double km = EARTH_RADIUS_KM * c;
        return Math.round(km * 10) / 10.0;
    }

    private void copyRoomFields(RoomRequest request, RoomListing room) {
        room.setRoomName(request.getRoomName().trim());
        room.setRoomType(request.getRoomType());
        room.setCapacity(request.getCapacity());
        room.setVacantSlots(request.getVacantSlots());
        room.setMonthlyRate(request.getMonthlyRate());
        room.setSecurityDeposit(request.getSecurityDeposit());
        room.setDescription(cleanText(request.getDescription()));
        room.setWifi(request.isWifi());
        room.setAircon(request.isAircon());
        room.setPrivateBathroom(request.isPrivateBathroom());
        room.setKitchenAccess(request.isKitchenAccess());
    }

    private String cleanText(String text) {
        if (text == null) {
            return "";
        }
        return text.trim();
    }

    private PropertyDTO toPropertyDTO(Property property) {
        PropertyDTO dto = new PropertyDTO();
        dto.setId(property.getId());
        dto.setName(property.getName());
        dto.setClassification(property.getClassification());
        dto.setAddress(property.getAddress());
        dto.setBarangay(property.getBarangay());
        dto.setGenderRestriction(property.getGenderRestriction());
        dto.setCurfewPolicy(property.getCurfewPolicy());
        dto.setHouseRules(property.getHouseRules());
        dto.setLatitude(property.getLatitude());
        dto.setLongitude(property.getLongitude());
        dto.setVerificationStatus(property.getVerificationStatus());
        dto.setVerificationNote(property.getVerificationNote());
        dto.setPermitPhotoUrl(property.getPermitPhotoUrl());

        User landlord = property.getLandlord();
        dto.setLandlordName(landlord.getFirstName() + " " + landlord.getLastName());
        dto.setLandlordEmail(landlord.getEmail());
        if (landlord.getLandlordProfile() != null) {
            dto.setBusinessPermitNo(landlord.getLandlordProfile().getBusinessPermitNo());
        }

        List<RoomDTO> rooms = new ArrayList<>();
        for (RoomListing room : property.getRooms()) {
            rooms.add(toRoomDTO(room));
        }
        dto.setRooms(rooms);
        return dto;
    }

    private RoomDTO toRoomDTO(RoomListing room) {
        Property property = room.getProperty();
        User landlord = property.getLandlord();

        RoomDTO dto = new RoomDTO();
        dto.setId(room.getId());
        dto.setRoomName(room.getRoomName());
        dto.setRoomType(room.getRoomType());
        dto.setCapacity(room.getCapacity());
        dto.setVacantSlots(room.getVacantSlots());
        dto.setMonthlyRate(room.getMonthlyRate());
        dto.setSecurityDeposit(room.getSecurityDeposit());
        dto.setStatus(room.getStatus());
        dto.setDescription(room.getDescription());
        dto.setWifi(room.isWifi());
        dto.setAircon(room.isAircon());
        dto.setPrivateBathroom(room.isPrivateBathroom());
        dto.setKitchenAccess(room.isKitchenAccess());
        dto.setPropertyId(property.getId());
        dto.setPropertyName(property.getName());
        dto.setClassification(property.getClassification());
        dto.setAddress(property.getAddress());
        dto.setBarangay(property.getBarangay());
        dto.setGenderRestriction(property.getGenderRestriction());
        dto.setCurfewPolicy(property.getCurfewPolicy());
        dto.setHouseRules(property.getHouseRules());
        dto.setLandlordName(landlord.getFirstName() + " " + landlord.getLastName());
        dto.setLandlordPhone(landlord.getPhoneNumber());
        dto.setPhotoUrl(room.getPhotoUrl());
        List<RoomPhotoDTO> photos = new ArrayList<>();
        for (RoomPhoto photo : room.getPhotos()) {
            photos.add(new RoomPhotoDTO(photo.getId(), photo.getUrl()));
        }
        dto.setPhotos(photos);
        dto.setLatitude(property.getLatitude());
        dto.setLongitude(property.getLongitude());
        if (property.getLatitude() != null && property.getLongitude() != null) {
            dto.setDistanceKm(distanceToCampusKm(property.getLatitude(), property.getLongitude()));
        }
        return dto;
    }
}
