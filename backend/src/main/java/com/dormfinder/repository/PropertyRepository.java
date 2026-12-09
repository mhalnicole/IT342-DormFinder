package com.dormfinder.repository;

import com.dormfinder.entity.Property;
import com.dormfinder.entity.User;
import com.dormfinder.entity.VerificationStatus;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface PropertyRepository extends JpaRepository<Property, Long> {
    List<Property> findByLandlordOrderByCreatedAtDesc(User landlord);
    long countByLandlord(User landlord);
    List<Property> findByVerificationStatusOrderByCreatedAtAsc(VerificationStatus verificationStatus);
    long countByVerificationStatus(VerificationStatus verificationStatus);
}
