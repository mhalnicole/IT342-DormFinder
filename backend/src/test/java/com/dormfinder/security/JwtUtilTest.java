package com.dormfinder.security;

import com.dormfinder.entity.Role;
import com.dormfinder.entity.User;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.test.util.ReflectionTestUtils;

import java.time.LocalDateTime;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertFalse;
import static org.junit.jupiter.api.Assertions.assertTrue;

class JwtUtilTest {

    private JwtUtil jwtUtil;
    private User user;

    @BeforeEach
    void setUp() {
        jwtUtil = new JwtUtil();
        ReflectionTestUtils.setField(jwtUtil, "secret", "404E635266556A586E3272357538782F413F4428472B4B6250645367566B5970");
        ReflectionTestUtils.setField(jwtUtil, "expirationMs", 86400000L);
        user = new User("student@cit.edu", "hash", "Juan", "Dela Cruz", "09171234567", Role.STUDENT);
        user.setId(1L);
    }

    @Test
    void newTokenIsValidForItsOwner() {
        String token = jwtUtil.generateToken(user);

        assertEquals("student@cit.edu", jwtUtil.extractUsername(token));
        assertTrue(jwtUtil.validateToken(token, "student@cit.edu"));
        assertFalse(jwtUtil.validateToken(token, "landlord@dormfinder.com"));
    }

    @Test
    void tokenIsTooOldAfterPasswordChange() {
        String token = jwtUtil.generateToken(user);
        LocalDateTime changedLater = LocalDateTime.now().plusMinutes(1);

        assertTrue(jwtUtil.isIssuedBeforePasswordChange(token, changedLater));
    }

    @Test
    void tokenIsFineWhenPasswordWasNeverChanged() {
        String token = jwtUtil.generateToken(user);

        assertFalse(jwtUtil.isIssuedBeforePasswordChange(token, null));
    }

    @Test
    void tokenMadeAfterPasswordChangeIsFine() {
        LocalDateTime changedBefore = LocalDateTime.now().minusMinutes(1).withNano(0);
        String token = jwtUtil.generateToken(user);

        assertFalse(jwtUtil.isIssuedBeforePasswordChange(token, changedBefore));
    }
}
