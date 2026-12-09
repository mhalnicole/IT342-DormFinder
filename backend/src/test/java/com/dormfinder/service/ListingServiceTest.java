package com.dormfinder.service;

import com.dormfinder.exception.ResourceNotFoundException;
import org.springframework.security.access.AccessDeniedException;
import com.dormfinder.dto.PropertyDTO;
import com.dormfinder.dto.PropertyRequest;
import com.dormfinder.dto.RoomDTO;
import com.dormfinder.dto.RoomRequest;
import com.dormfinder.entity.GenderRestriction;
import com.dormfinder.entity.LandlordProfile;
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
import org.junit.jupiter.api.BeforeEach;
import org.springframework.mock.web.MockMultipartFile;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

import java.math.BigDecimal;
import java.util.List;
import java.util.Optional;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertThrows;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.never;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;

@ExtendWith(MockitoExtension.class)
class ListingServiceTest {

    @Mock
    private UserRepository userRepository;

    @Mock
    private PropertyRepository propertyRepository;

    @Mock
    private RoomListingRepository roomListingRepository;

    @Mock
    private ViewingAppointmentRepository appointmentRepository;

    @Mock
    private LandlordProfileRepository landlordProfileRepository;

    @Mock
    private CloudinaryService cloudinaryService;

    @InjectMocks
    private ListingService listingService;

    private User landlord;
    private Property property;

    @BeforeEach
    void setUp() {
        landlord = new User("landlord@dormfinder.com", "hash", "Maria", "Santos", "09391234567", Role.LANDLORD);
        landlord.setId(1L);

        property = new Property();
        property.setId(10L);
        property.setLandlord(landlord);
        property.setName("Sambag Green Boarding House");
        property.setClassification("Boarding House");
        property.setAddress("45 V. Rama Avenue");
        property.setBarangay("Sambag 2");
        property.setGenderRestriction(GenderRestriction.FEMALE);
        property.setVerificationStatus(VerificationStatus.APPROVED);
    }

    private RoomRequest roomRequest(RoomType type, int capacity, int vacantSlots) {
        RoomRequest request = new RoomRequest();
        request.setRoomName("Room 101");
        request.setRoomType(type);
        request.setCapacity(capacity);
        request.setVacantSlots(vacantSlots);
        request.setMonthlyRate(new BigDecimal("3500"));
        request.setSecurityDeposit(new BigDecimal("3500"));
        return request;
    }

    private RoomListing room(String name, String rate, boolean wifi) {
        RoomListing room = new RoomListing();
        room.setProperty(property);
        room.setRoomName(name);
        room.setRoomType(RoomType.SHARED);
        room.setCapacity(4);
        room.setVacantSlots(2);
        room.setMonthlyRate(new BigDecimal(rate));
        room.setSecurityDeposit(new BigDecimal(rate));
        room.setStatus(RoomStatus.AVAILABLE);
        room.setWifi(wifi);
        return room;
    }

    @Test
    void addRoomRejectsMoreVacantSlotsThanCapacity() {
        when(userRepository.findByEmail("landlord@dormfinder.com")).thenReturn(Optional.of(landlord));
        when(propertyRepository.findById(10L)).thenReturn(Optional.of(property));

        assertThrows(IllegalArgumentException.class,
                () -> listingService.addRoom("landlord@dormfinder.com", 10L, roomRequest(RoomType.SHARED, 2, 3)));
        verify(roomListingRepository, never()).save(any());
    }

    @Test
    void addRoomRejectsSingleRoomWithMoreThanOneCapacity() {
        when(userRepository.findByEmail("landlord@dormfinder.com")).thenReturn(Optional.of(landlord));
        when(propertyRepository.findById(10L)).thenReturn(Optional.of(property));

        assertThrows(IllegalArgumentException.class,
                () -> listingService.addRoom("landlord@dormfinder.com", 10L, roomRequest(RoomType.SINGLE, 2, 1)));
    }

    @Test
    void addRoomSavesAvailableRoom() {
        when(userRepository.findByEmail("landlord@dormfinder.com")).thenReturn(Optional.of(landlord));
        when(propertyRepository.findById(10L)).thenReturn(Optional.of(property));
        when(roomListingRepository.save(any(RoomListing.class))).thenAnswer(call -> call.getArgument(0));

        RoomDTO result = listingService.addRoom("landlord@dormfinder.com", 10L, roomRequest(RoomType.SHARED, 4, 3));

        assertEquals(RoomStatus.AVAILABLE, result.getStatus());
        assertEquals(1, property.getRooms().size());
    }

    @Test
    void landlordCannotEditAnotherLandlordsProperty() {
        User otherLandlord = new User("other@dormfinder.com", "hash", "Pedro", "Reyes", "09170000000", Role.LANDLORD);
        otherLandlord.setId(2L);
        when(userRepository.findByEmail("other@dormfinder.com")).thenReturn(Optional.of(otherLandlord));
        when(propertyRepository.findById(10L)).thenReturn(Optional.of(property));

        assertThrows(ResourceNotFoundException.class,
                () -> listingService.addRoom("other@dormfinder.com", 10L, roomRequest(RoomType.SHARED, 4, 3)));
    }

    @Test
    void studentCannotManageListings() {
        User student = new User("student@cit.edu", "hash", "Juan", "Dela Cruz", "09171234567", Role.STUDENT);
        when(userRepository.findByEmail("student@cit.edu")).thenReturn(Optional.of(student));

        assertThrows(AccessDeniedException.class, () -> listingService.getMyProperties("student@cit.edu"));
    }

    @Test
    void searchFiltersByKeywordPriceAndWifi() {
        RoomListing cheapWithWifi = room("Room A", "3000", true);
        RoomListing cheapNoWifi = room("Room B", "2500", false);
        RoomListing expensive = room("Room C", "6000", true);
        when(roomListingRepository.findByStatus(RoomStatus.AVAILABLE)).thenReturn(List.of(cheapWithWifi, cheapNoWifi, expensive));

        List<RoomDTO> result = listingService.searchRooms("sambag", null, new BigDecimal("4000"), null, null, true, null, null, null, "priceLow");

        assertEquals(1, result.size());
        assertEquals("Room A", result.get(0).getRoomName());
    }

    @Test
    void searchSortsByPriceHighToLow() {
        when(roomListingRepository.findByStatus(RoomStatus.AVAILABLE))
                .thenReturn(List.of(room("Room A", "3000", true), room("Room B", "5000", true)));

        List<RoomDTO> result = listingService.searchRooms(null, null, null, null, null, null, null, null, null, "priceHigh");

        assertEquals("Room B", result.get(0).getRoomName());
        assertEquals("Room A", result.get(1).getRoomName());
    }

    private PropertyRequest propertyRequest(Double latitude, Double longitude) {
        PropertyRequest request = new PropertyRequest();
        request.setName("Sambag Green Boarding House");
        request.setClassification("Boarding House");
        request.setAddress("45 V. Rama Avenue");
        request.setBarangay("Sambag 2");
        request.setGenderRestriction(GenderRestriction.FEMALE);
        request.setLatitude(latitude);
        request.setLongitude(longitude);
        return request;
    }

    @Test
    void distanceIsZeroAtCampus() {
        double km = ListingService.distanceToCampusKm(ListingService.CAMPUS_LATITUDE, ListingService.CAMPUS_LONGITUDE);
        assertEquals(0.0, km);
    }

    @Test
    void distanceIsAboutOneKilometerForOneHundredthDegreeNorth() {
        double km = ListingService.distanceToCampusKm(ListingService.CAMPUS_LATITUDE + 0.01, ListingService.CAMPUS_LONGITUDE);
        assertEquals(1.1, km);
    }

    @Test
    void createPropertyRejectsHalfMapPin() {
        when(userRepository.findByEmail("landlord@dormfinder.com")).thenReturn(Optional.of(landlord));

        assertThrows(IllegalArgumentException.class,
                () -> listingService.createProperty("landlord@dormfinder.com", propertyRequest(10.30, null)));
        verify(propertyRepository, never()).save(any(Property.class));
    }

    @Test
    void createPropertySavesMapPin() {
        when(userRepository.findByEmail("landlord@dormfinder.com")).thenReturn(Optional.of(landlord));
        when(propertyRepository.save(any(Property.class))).thenAnswer(invocation -> invocation.getArgument(0));

        PropertyDTO result = listingService.createProperty("landlord@dormfinder.com", propertyRequest(10.3060, 123.8905));

        assertEquals(10.3060, result.getLatitude());
        assertEquals(123.8905, result.getLongitude());
    }

    @Test
    void searchSortsNearestToCampusFirst() {
        Property farProperty = new Property();
        farProperty.setId(11L);
        farProperty.setLandlord(landlord);
        farProperty.setName("Far House");
        farProperty.setAddress("Far Street");
        farProperty.setBarangay("Talamban");
        farProperty.setGenderRestriction(GenderRestriction.COED);
        farProperty.setLatitude(10.3500);
        farProperty.setLongitude(123.9100);
        farProperty.setVerificationStatus(VerificationStatus.APPROVED);

        Property noPinProperty = new Property();
        noPinProperty.setId(12L);
        noPinProperty.setLandlord(landlord);
        noPinProperty.setName("No Pin House");
        noPinProperty.setAddress("Some Street");
        noPinProperty.setBarangay("Basak");
        noPinProperty.setGenderRestriction(GenderRestriction.COED);
        noPinProperty.setVerificationStatus(VerificationStatus.APPROVED);

        property.setLatitude(10.2990);
        property.setLongitude(123.8830);

        RoomListing nearRoom = room("Near Room", "4000", false);
        RoomListing farRoom = room("Far Room", "3000", false);
        farRoom.setProperty(farProperty);
        RoomListing noPinRoom = room("No Pin Room", "2000", false);
        noPinRoom.setProperty(noPinProperty);
        when(roomListingRepository.findByStatus(RoomStatus.AVAILABLE)).thenReturn(List.of(noPinRoom, farRoom, nearRoom));

        List<RoomDTO> result = listingService.searchRooms(null, null, null, null, null, null, null, null, null, "nearest");

        assertEquals("Near Room", result.get(0).getRoomName());
        assertEquals("Far Room", result.get(1).getRoomName());
        assertEquals("No Pin Room", result.get(2).getRoomName());
    }

    @Test
    void newPropertyStartsPendingReview() {
        when(userRepository.findByEmail("landlord@dormfinder.com")).thenReturn(Optional.of(landlord));
        when(propertyRepository.save(any(Property.class))).thenAnswer(invocation -> invocation.getArgument(0));

        PropertyDTO result = listingService.createProperty("landlord@dormfinder.com", propertyRequest(null, null));

        assertEquals(VerificationStatus.PENDING, result.getVerificationStatus());
    }

    @Test
    void searchHidesPlacesThatAreNotApproved() {
        Property pendingProperty = new Property();
        pendingProperty.setId(13L);
        pendingProperty.setLandlord(landlord);
        pendingProperty.setName("New House");
        pendingProperty.setAddress("New Street");
        pendingProperty.setBarangay("Basak");
        pendingProperty.setGenderRestriction(GenderRestriction.COED);
        pendingProperty.setVerificationStatus(VerificationStatus.PENDING);

        RoomListing approvedRoom = room("Approved Room", "3000", false);
        RoomListing pendingRoom = room("Pending Room", "2000", false);
        pendingRoom.setProperty(pendingProperty);
        when(roomListingRepository.findByStatus(RoomStatus.AVAILABLE)).thenReturn(List.of(approvedRoom, pendingRoom));

        List<RoomDTO> result = listingService.searchRooms(null, null, null, null, null, null, null, null, null, null);

        assertEquals(1, result.size());
        assertEquals("Approved Room", result.get(0).getRoomName());
    }

    @Test
    void reviewRejectNeedsAReason() {
        property.setVerificationStatus(VerificationStatus.PENDING);
        when(propertyRepository.findById(10L)).thenReturn(Optional.of(property));

        IllegalArgumentException error = assertThrows(IllegalArgumentException.class,
                () -> listingService.reviewProperty(10L, VerificationStatus.REJECTED, "  "));
        assertEquals("Please write a reason so the landlord knows what to fix.", error.getMessage());
        verify(propertyRepository, never()).save(any());
    }

    @Test
    void reviewApproveNeedsPermitDocument() {
        property.setVerificationStatus(VerificationStatus.PENDING);
        when(propertyRepository.findById(10L)).thenReturn(Optional.of(property));

        assertThrows(IllegalArgumentException.class,
                () -> listingService.reviewProperty(10L, VerificationStatus.APPROVED, null));
        verify(propertyRepository, never()).save(any());
    }

    @Test
    void reviewApproveWithPermitMakesPlaceApproved() {
        property.setVerificationStatus(VerificationStatus.PENDING);
        property.setPermitPhotoUrl("https://res.cloudinary.com/demo/permit.jpg");
        LandlordProfile profile = new LandlordProfile();
        profile.setVerificationStatus("PENDING");
        landlord.setLandlordProfile(profile);
        when(propertyRepository.findById(10L)).thenReturn(Optional.of(property));
        when(propertyRepository.save(any(Property.class))).thenAnswer(invocation -> invocation.getArgument(0));

        PropertyDTO result = listingService.reviewProperty(10L, VerificationStatus.APPROVED, null);

        assertEquals(VerificationStatus.APPROVED, result.getVerificationStatus());
        assertEquals("VERIFIED", profile.getVerificationStatus());
    }

    @Test
    void editingRejectedPlaceSendsItBackForReview() {
        property.setVerificationStatus(VerificationStatus.REJECTED);
        when(userRepository.findByEmail("landlord@dormfinder.com")).thenReturn(Optional.of(landlord));
        when(propertyRepository.findById(10L)).thenReturn(Optional.of(property));
        when(propertyRepository.save(any(Property.class))).thenAnswer(invocation -> invocation.getArgument(0));

        PropertyDTO result = listingService.updateProperty("landlord@dormfinder.com", 10L, propertyRequest(null, null));

        assertEquals(VerificationStatus.PENDING, result.getVerificationStatus());
    }

    private RoomListing roomWithPhotos(int count) {
        RoomListing photoRoom = room("Room 101", "3500", true);
        photoRoom.setId(20L);
        for (int i = 0; i < count; i++) {
            RoomPhoto photo = new RoomPhoto(photoRoom, "https://res.cloudinary.com/demo/photo" + i + ".jpg", i);
            photo.setId(100L + i);
            photoRoom.getPhotos().add(photo);
        }
        if (count > 0) {
            photoRoom.setPhotoUrl(photoRoom.getPhotos().get(0).getUrl());
        }
        return photoRoom;
    }

    private MockMultipartFile jpgFile() {
        return new MockMultipartFile("file", "room.jpg", "image/jpeg", new byte[] {1, 2, 3});
    }

    @Test
    void firstUploadedPhotoBecomesCover() {
        RoomListing photoRoom = roomWithPhotos(0);
        when(userRepository.findByEmail("landlord@dormfinder.com")).thenReturn(Optional.of(landlord));
        when(roomListingRepository.findById(20L)).thenReturn(Optional.of(photoRoom));
        when(cloudinaryService.uploadImage(any())).thenReturn("https://res.cloudinary.com/demo/new.jpg");
        when(roomListingRepository.save(any(RoomListing.class))).thenAnswer(invocation -> invocation.getArgument(0));

        RoomDTO result = listingService.uploadRoomPhoto("landlord@dormfinder.com", 20L, jpgFile());

        assertEquals(1, result.getPhotos().size());
        assertEquals("https://res.cloudinary.com/demo/new.jpg", result.getPhotoUrl());
    }

    @Test
    void uploadRejectsSeventhPhoto() {
        RoomListing photoRoom = roomWithPhotos(ListingService.MAX_PHOTOS_PER_ROOM);
        when(userRepository.findByEmail("landlord@dormfinder.com")).thenReturn(Optional.of(landlord));
        when(roomListingRepository.findById(20L)).thenReturn(Optional.of(photoRoom));

        IllegalArgumentException error = assertThrows(IllegalArgumentException.class,
                () -> listingService.uploadRoomPhoto("landlord@dormfinder.com", 20L, jpgFile()));
        assertEquals("A room can have up to 6 photos. Delete one first.", error.getMessage());
        verify(cloudinaryService, never()).uploadImage(any());
    }

    @Test
    void deletingCoverMakesNextPhotoTheCover() {
        RoomListing photoRoom = roomWithPhotos(3);
        when(userRepository.findByEmail("landlord@dormfinder.com")).thenReturn(Optional.of(landlord));
        when(roomListingRepository.findById(20L)).thenReturn(Optional.of(photoRoom));
        when(roomListingRepository.save(any(RoomListing.class))).thenAnswer(invocation -> invocation.getArgument(0));

        RoomDTO result = listingService.deleteRoomPhoto("landlord@dormfinder.com", 20L, 100L);

        assertEquals(2, result.getPhotos().size());
        assertEquals("https://res.cloudinary.com/demo/photo1.jpg", result.getPhotoUrl());
    }

    @Test
    void deletingLastPhotoClearsCover() {
        RoomListing photoRoom = roomWithPhotos(1);
        when(userRepository.findByEmail("landlord@dormfinder.com")).thenReturn(Optional.of(landlord));
        when(roomListingRepository.findById(20L)).thenReturn(Optional.of(photoRoom));
        when(roomListingRepository.save(any(RoomListing.class))).thenAnswer(invocation -> invocation.getArgument(0));

        RoomDTO result = listingService.deleteRoomPhoto("landlord@dormfinder.com", 20L, 100L);

        assertEquals(0, result.getPhotos().size());
        assertEquals(null, result.getPhotoUrl());
    }

    @Test
    void setCoverMovesPhotoToTheFront() {
        RoomListing photoRoom = roomWithPhotos(3);
        when(userRepository.findByEmail("landlord@dormfinder.com")).thenReturn(Optional.of(landlord));
        when(roomListingRepository.findById(20L)).thenReturn(Optional.of(photoRoom));
        when(roomListingRepository.save(any(RoomListing.class))).thenAnswer(invocation -> invocation.getArgument(0));

        RoomDTO result = listingService.setCoverPhoto("landlord@dormfinder.com", 20L, 102L);

        assertEquals(102L, result.getPhotos().get(0).getId());
        assertEquals("https://res.cloudinary.com/demo/photo2.jpg", result.getPhotoUrl());
        assertEquals(0, photoRoom.getPhotos().get(0).getPosition());
    }

    @Test
    void unknownPhotoIsNotFound() {
        RoomListing photoRoom = roomWithPhotos(2);
        when(userRepository.findByEmail("landlord@dormfinder.com")).thenReturn(Optional.of(landlord));
        when(roomListingRepository.findById(20L)).thenReturn(Optional.of(photoRoom));

        assertThrows(ResourceNotFoundException.class,
                () -> listingService.deleteRoomPhoto("landlord@dormfinder.com", 20L, 999L));
    }
}
