package com.dormfinder.controller;

import com.dormfinder.dto.ApiResponse;
import com.dormfinder.dto.PropertyDTO;
import com.dormfinder.dto.PropertyRequest;
import com.dormfinder.dto.RoomDTO;
import com.dormfinder.dto.RoomRequest;
import com.dormfinder.dto.RoomStatusRequest;
import com.dormfinder.service.ListingService;
import jakarta.validation.Valid;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

import java.util.List;

@RestController
@RequestMapping("/api/landlord")
@PreAuthorize("hasRole('LANDLORD')")
public class ListingController {

    @Autowired
    private ListingService listingService;

    @GetMapping("/properties")
    public ResponseEntity<ApiResponse<List<PropertyDTO>>> getMyProperties(Authentication authentication) {
        List<PropertyDTO> properties = listingService.getMyProperties(authentication.getName());
        return ResponseEntity.ok(ApiResponse.success("Properties retrieved successfully.", properties));
    }

    @PostMapping("/properties")
    public ResponseEntity<ApiResponse<PropertyDTO>> createProperty(Authentication authentication, @Valid @RequestBody PropertyRequest request) {
        PropertyDTO property = listingService.createProperty(authentication.getName(), request);
        return new ResponseEntity<>(ApiResponse.success("Property created successfully.", property), HttpStatus.CREATED);
    }

    @PutMapping("/properties/{id}")
    public ResponseEntity<ApiResponse<PropertyDTO>> updateProperty(Authentication authentication, @PathVariable Long id, @Valid @RequestBody PropertyRequest request) {
        PropertyDTO property = listingService.updateProperty(authentication.getName(), id, request);
        return ResponseEntity.ok(ApiResponse.success("Property updated successfully.", property));
    }

    @DeleteMapping("/properties/{id}")
    public ResponseEntity<ApiResponse<String>> deleteProperty(Authentication authentication, @PathVariable Long id) {
        listingService.deleteProperty(authentication.getName(), id);
        return ResponseEntity.ok(ApiResponse.success("Property and its rooms were deleted."));
    }

    @PostMapping("/properties/{id}/rooms")
    public ResponseEntity<ApiResponse<RoomDTO>> addRoom(Authentication authentication, @PathVariable Long id, @Valid @RequestBody RoomRequest request) {
        RoomDTO room = listingService.addRoom(authentication.getName(), id, request);
        return new ResponseEntity<>(ApiResponse.success("Room listing added successfully.", room), HttpStatus.CREATED);
    }

    @PutMapping("/rooms/{id}")
    public ResponseEntity<ApiResponse<RoomDTO>> updateRoom(Authentication authentication, @PathVariable Long id, @Valid @RequestBody RoomRequest request) {
        RoomDTO room = listingService.updateRoom(authentication.getName(), id, request);
        return ResponseEntity.ok(ApiResponse.success("Room listing updated successfully.", room));
    }

    @PatchMapping("/rooms/{id}/status")
    public ResponseEntity<ApiResponse<RoomDTO>> updateRoomStatus(Authentication authentication, @PathVariable Long id, @Valid @RequestBody RoomStatusRequest request) {
        RoomDTO room = listingService.updateRoomStatus(authentication.getName(), id, request.getStatus());
        return ResponseEntity.ok(ApiResponse.success("Room status updated successfully.", room));
    }

    @PostMapping("/properties/{id}/permit")
    public ResponseEntity<ApiResponse<PropertyDTO>> uploadPermitPhoto(Authentication authentication, @PathVariable Long id, @RequestParam("file") MultipartFile file) {
        PropertyDTO property = listingService.uploadPermitPhoto(authentication.getName(), id, file);
        return ResponseEntity.ok(ApiResponse.success("Permit document uploaded. The admin will review it.", property));
    }

    @PostMapping("/rooms/{id}/photo")
    public ResponseEntity<ApiResponse<RoomDTO>> uploadRoomPhoto(Authentication authentication, @PathVariable Long id, @RequestParam("file") MultipartFile file) {
        RoomDTO room = listingService.uploadRoomPhoto(authentication.getName(), id, file);
        return ResponseEntity.ok(ApiResponse.success("Room photo uploaded.", room));
    }

    @DeleteMapping("/rooms/{roomId}/photos/{photoId}")
    public ResponseEntity<ApiResponse<RoomDTO>> deleteRoomPhoto(Authentication authentication, @PathVariable Long roomId, @PathVariable Long photoId) {
        RoomDTO room = listingService.deleteRoomPhoto(authentication.getName(), roomId, photoId);
        return ResponseEntity.ok(ApiResponse.success("Photo deleted.", room));
    }

    @PatchMapping("/rooms/{roomId}/photos/{photoId}/cover")
    public ResponseEntity<ApiResponse<RoomDTO>> setCoverPhoto(Authentication authentication, @PathVariable Long roomId, @PathVariable Long photoId) {
        RoomDTO room = listingService.setCoverPhoto(authentication.getName(), roomId, photoId);
        return ResponseEntity.ok(ApiResponse.success("Cover photo updated.", room));
    }

    @DeleteMapping("/rooms/{id}")
    public ResponseEntity<ApiResponse<String>> deleteRoom(Authentication authentication, @PathVariable Long id) {
        listingService.deleteRoom(authentication.getName(), id);
        return ResponseEntity.ok(ApiResponse.success("Room listing deleted."));
    }
}
