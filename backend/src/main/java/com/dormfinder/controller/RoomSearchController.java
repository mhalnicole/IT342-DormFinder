package com.dormfinder.controller;

import com.dormfinder.dto.ApiResponse;
import com.dormfinder.dto.PageResponse;
import com.dormfinder.dto.RoomDTO;
import com.dormfinder.entity.GenderRestriction;
import com.dormfinder.entity.RoomType;
import com.dormfinder.service.ListingService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.math.BigDecimal;
import java.util.List;

@RestController
@RequestMapping("/api/student/rooms")
@PreAuthorize("hasRole('STUDENT')")
public class RoomSearchController {

    @Autowired
    private ListingService listingService;

    @GetMapping
    public ResponseEntity<ApiResponse<PageResponse<RoomDTO>>> searchRooms(
            @RequestParam(required = false) String keyword,
            @RequestParam(required = false) BigDecimal minPrice,
            @RequestParam(required = false) BigDecimal maxPrice,
            @RequestParam(required = false) RoomType roomType,
            @RequestParam(required = false) GenderRestriction gender,
            @RequestParam(required = false) Boolean wifi,
            @RequestParam(required = false) Boolean aircon,
            @RequestParam(required = false) Boolean privateBathroom,
            @RequestParam(required = false) Boolean kitchenAccess,
            @RequestParam(required = false) String sort,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "9") int size) {
        PageResponse.checkPageValues(page, size);
        List<RoomDTO> rooms = listingService.searchRooms(keyword, minPrice, maxPrice, roomType, gender, wifi, aircon, privateBathroom, kitchenAccess, sort);
        PageResponse<RoomDTO> result = PageResponse.fromList(rooms, page, size);
        return ResponseEntity.ok(ApiResponse.success("Found " + rooms.size() + " available rooms.", result));
    }

    @GetMapping("/{id}")
    public ResponseEntity<ApiResponse<RoomDTO>> getRoom(@PathVariable Long id) {
        RoomDTO room = listingService.getRoomDetails(id);
        return ResponseEntity.ok(ApiResponse.success("Room details retrieved successfully.", room));
    }
}
