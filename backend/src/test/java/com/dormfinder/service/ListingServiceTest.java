package com.dormfinder.service;

import com.dormfinder.exception.ResourceNotFoundException;
import org.springframework.security.access.AccessDeniedException;
import com.dormfinder.dto.RoomDTO;
import com.dormfinder.dto.RoomRequest;
import com.dormfinder.entity.GenderRestriction;
import com.dormfinder.entity.Property;
import com.dormfinder.entity.Role;
import com.dormfinder.entity.RoomListing;
import com.dormfinder.entity.RoomStatus;
import com.dormfinder.entity.RoomType;
import com.dormfinder.entity.User;
import com.dormfinder.repository.PropertyRepository;
import com.dormfinder.repository.RoomListingRepository;
import com.dormfinder.repository.UserRepository;
import com.dormfinder.repository.ViewingAppointmentRepository;
import org.junit.jupiter.api.BeforeEach;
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
}
