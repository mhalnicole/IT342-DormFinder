package com.dormfinder.repository;

import com.dormfinder.entity.RoomListing;
import com.dormfinder.entity.RoomStatus;
import com.dormfinder.entity.User;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface RoomListingRepository extends JpaRepository<RoomListing, Long> {
    List<RoomListing> findByStatus(RoomStatus status);
    long countByPropertyLandlord(User landlord);
}
