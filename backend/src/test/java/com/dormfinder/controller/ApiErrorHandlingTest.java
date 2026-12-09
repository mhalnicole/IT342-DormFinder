package com.dormfinder.controller;

import com.dormfinder.config.CorsConfig;
import com.dormfinder.config.SecurityConfig;
import com.dormfinder.dto.ForgotPasswordRequest;
import com.dormfinder.dto.PropertyDTO;
import com.dormfinder.dto.PropertyRequest;
import com.dormfinder.dto.RoomDTO;
import com.dormfinder.exception.ConflictException;
import com.dormfinder.exception.ExternalServiceException;
import com.dormfinder.exception.ResourceNotFoundException;
import com.dormfinder.repository.UserRepository;
import com.dormfinder.security.CustomUserDetailsService;
import com.dormfinder.security.JwtUtil;
import com.dormfinder.service.AuthService;
import com.dormfinder.service.ListingService;
import com.dormfinder.service.PasswordResetService;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.WebMvcTest;
import org.springframework.boot.test.mock.mockito.MockBean;
import org.springframework.context.annotation.Import;
import org.springframework.http.MediaType;
import org.springframework.mock.web.MockMultipartFile;
import org.springframework.security.test.context.support.WithMockUser;
import org.springframework.test.web.servlet.MockMvc;

import java.util.ArrayList;
import java.util.List;

import static org.mockito.ArgumentMatchers.any;
import static org.mockito.ArgumentMatchers.eq;
import static org.mockito.Mockito.doThrow;
import static org.mockito.Mockito.when;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.delete;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.multipart;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

@WebMvcTest(controllers = {ListingController.class, RoomSearchController.class, AuthController.class})
@Import({SecurityConfig.class, CorsConfig.class})
class ApiErrorHandlingTest {

    private static final String LANDLORD_EMAIL = "landlord@dormfinder.com";

    @Autowired
    private MockMvc mockMvc;

    @MockBean
    private ListingService listingService;

    @MockBean
    private AuthService authService;

    @MockBean
    private PasswordResetService passwordResetService;

    @MockBean
    private JwtUtil jwtUtil;

    @MockBean
    private CustomUserDetailsService customUserDetailsService;

    @MockBean
    private UserRepository userRepository;

    private String validPropertyJson() {
        return "{"
                + "\"name\":\"Sambag Green Boarding House\","
                + "\"classification\":\"Boarding House\","
                + "\"address\":\"45 V. Rama Avenue, Cebu City\","
                + "\"barangay\":\"Sambag 2\","
                + "\"genderRestriction\":\"FEMALE\""
                + "}";
    }

    @Test
    @WithMockUser(username = LANDLORD_EMAIL, roles = "LANDLORD")
    void landlordCanListOwnProperties() throws Exception {
        PropertyDTO property = new PropertyDTO();
        property.setId(1L);
        property.setName("Sambag Green Boarding House");
        List<PropertyDTO> properties = new ArrayList<>();
        properties.add(property);
        when(listingService.getMyProperties(LANDLORD_EMAIL)).thenReturn(properties);

        mockMvc.perform(get("/api/landlord/properties"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.success").value(true))
                .andExpect(jsonPath("$.data[0].name").value("Sambag Green Boarding House"));
    }

    @Test
    @WithMockUser(username = LANDLORD_EMAIL, roles = "LANDLORD")
    void landlordCanCreatePropertyWithValidData() throws Exception {
        PropertyDTO saved = new PropertyDTO();
        saved.setId(5L);
        saved.setName("Sambag Green Boarding House");
        when(listingService.createProperty(eq(LANDLORD_EMAIL), any(PropertyRequest.class))).thenReturn(saved);

        mockMvc.perform(post("/api/landlord/properties")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(validPropertyJson()))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.data.id").value(5));
    }

    @Test
    @WithMockUser(username = LANDLORD_EMAIL, roles = "LANDLORD")
    void blankPropertyNameReturns400() throws Exception {
        String json = validPropertyJson().replace("Sambag Green Boarding House", "");

        mockMvc.perform(post("/api/landlord/properties")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(json))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.success").value(false))
                .andExpect(jsonPath("$.message").value("Property name is required"));
    }

    @Test
    @WithMockUser(username = LANDLORD_EMAIL, roles = "LANDLORD")
    void brokenJsonReturns400() throws Exception {
        mockMvc.perform(post("/api/landlord/properties")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{ this is not json"))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.message").value("Some information is missing or not filled in correctly. Please check the form and try again."));
    }

    @Test
    @WithMockUser(username = "student@cit.edu", roles = "STUDENT")
    void pageSizeTooLargeReturns400() throws Exception {
        mockMvc.perform(get("/api/student/rooms").param("size", "500"))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.success").value(false));
    }

    @Test
    void noLoginReturns401() throws Exception {
        mockMvc.perform(get("/api/landlord/properties"))
                .andExpect(status().isUnauthorized())
                .andExpect(jsonPath("$.success").value(false));
    }

    @Test
    @WithMockUser(username = "student@cit.edu", roles = "STUDENT")
    void studentCannotOpenLandlordPages() throws Exception {
        mockMvc.perform(get("/api/landlord/properties"))
                .andExpect(status().isForbidden());
    }

    @Test
    @WithMockUser(username = LANDLORD_EMAIL, roles = "LANDLORD")
    void deletingAnotherLandlordsRoomReturns404() throws Exception {
        doThrow(new ResourceNotFoundException("Room listing not found."))
                .when(listingService).deleteRoom(LANDLORD_EMAIL, 99L);

        mockMvc.perform(delete("/api/landlord/rooms/99"))
                .andExpect(status().isNotFound())
                .andExpect(jsonPath("$.message").value("Room listing not found."));
    }

    @Test
    @WithMockUser(username = LANDLORD_EMAIL, roles = "LANDLORD")
    void deletingRoomWithActiveViewingsReturns409() throws Exception {
        doThrow(new ConflictException("Room 101 still has pending or confirmed viewings. Decline or finish them before deleting."))
                .when(listingService).deleteRoom(LANDLORD_EMAIL, 2L);

        mockMvc.perform(delete("/api/landlord/rooms/2"))
                .andExpect(status().isConflict())
                .andExpect(jsonPath("$.success").value(false));
    }

    @Test
    @WithMockUser(username = LANDLORD_EMAIL, roles = "LANDLORD")
    void photoServiceDownReturns503() throws Exception {
        MockMultipartFile photo = new MockMultipartFile("file", "room.jpg", "image/jpeg", new byte[] {1, 2, 3});
        when(listingService.uploadRoomPhoto(eq(LANDLORD_EMAIL), eq(2L), any()))
                .thenThrow(new ExternalServiceException("The photo service is not responding right now.", new RuntimeException("timeout")));

        mockMvc.perform(multipart("/api/landlord/rooms/2/photo").file(photo))
                .andExpect(status().isServiceUnavailable())
                .andExpect(jsonPath("$.message").value("The photo service is not responding right now."));
    }

    @Test
    void emailServiceDownReturns503() throws Exception {
        doThrow(new ExternalServiceException("We could not send the reset email right now. Please try again in a few minutes.", new RuntimeException("smtp down")))
                .when(passwordResetService).requestPasswordReset(any(ForgotPasswordRequest.class));

        mockMvc.perform(post("/api/auth/forgot-password")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"email\":\"student@cit.edu\"}"))
                .andExpect(status().isServiceUnavailable())
                .andExpect(jsonPath("$.success").value(false));
    }

    @Test
    void forgotPasswordWithInvalidEmailReturns400() throws Exception {
        mockMvc.perform(post("/api/auth/forgot-password")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"email\":\"not-an-email\"}"))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.message").value("Please provide a valid email address."));
    }

    @Test
    @WithMockUser(username = "student@cit.edu", roles = "STUDENT")
    void studentSearchReturnsFirstPage() throws Exception {
        List<RoomDTO> rooms = new ArrayList<>();
        for (int i = 1; i <= 12; i++) {
            RoomDTO room = new RoomDTO();
            room.setId((long) i);
            room.setRoomName("Room " + i);
            rooms.add(room);
        }
        when(listingService.searchRooms(any(), any(), any(), any(), any(), any(), any(), any(), any(), any())).thenReturn(rooms);

        mockMvc.perform(get("/api/student/rooms").param("page", "0").param("size", "9"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.data.totalElements").value(12))
                .andExpect(jsonPath("$.data.totalPages").value(2))
                .andExpect(jsonPath("$.data.content.length()").value(9));
    }
}
