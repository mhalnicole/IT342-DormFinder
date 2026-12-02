package com.dormfinder.service;

import com.dormfinder.dto.ChangePasswordRequest;
import com.dormfinder.entity.Role;
import com.dormfinder.entity.User;
import com.dormfinder.repository.UserRepository;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.Spy;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.security.authentication.BadCredentialsException;
import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;
import org.springframework.security.crypto.password.PasswordEncoder;

import java.util.Optional;

import static org.junit.jupiter.api.Assertions.assertFalse;
import static org.junit.jupiter.api.Assertions.assertNotNull;
import static org.junit.jupiter.api.Assertions.assertThrows;
import static org.junit.jupiter.api.Assertions.assertTrue;
import static org.mockito.Mockito.never;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;

@ExtendWith(MockitoExtension.class)
class UserServiceTest {

    @Mock
    private UserRepository userRepository;

    @Spy
    private PasswordEncoder passwordEncoder = new BCryptPasswordEncoder(4);

    @InjectMocks
    private UserService userService;

    private User user;

    @BeforeEach
    void setUp() {
        user = new User("student@cit.edu", passwordEncoder.encode("OldPass@123"), "Juan", "Dela Cruz", "09171234567", Role.STUDENT);
        when(userRepository.findByEmail("student@cit.edu")).thenReturn(Optional.of(user));
    }

    @Test
    void changePasswordSavesNewPasswordAndChangeTime() {
        ChangePasswordRequest request = new ChangePasswordRequest("OldPass@123", "NewPass@123", "NewPass@123");

        userService.changePassword("student@cit.edu", request);

        assertTrue(passwordEncoder.matches("NewPass@123", user.getPasswordHash()));
        assertFalse(passwordEncoder.matches("OldPass@123", user.getPasswordHash()));
        assertNotNull(user.getPasswordChangedAt());
        verify(userRepository).save(user);
    }

    @Test
    void changePasswordFailsWhenCurrentPasswordIsWrong() {
        ChangePasswordRequest request = new ChangePasswordRequest("WrongPass@123", "NewPass@123", "NewPass@123");

        assertThrows(BadCredentialsException.class, () -> userService.changePassword("student@cit.edu", request));
        verify(userRepository, never()).save(user);
    }

    @Test
    void changePasswordFailsWhenConfirmationDoesNotMatch() {
        ChangePasswordRequest request = new ChangePasswordRequest("OldPass@123", "NewPass@123", "Different@123");

        assertThrows(IllegalArgumentException.class, () -> userService.changePassword("student@cit.edu", request));
        verify(userRepository, never()).save(user);
    }

    @Test
    void changePasswordFailsWhenNewPasswordIsTheSame() {
        ChangePasswordRequest request = new ChangePasswordRequest("OldPass@123", "OldPass@123", "OldPass@123");

        assertThrows(IllegalArgumentException.class, () -> userService.changePassword("student@cit.edu", request));
        verify(userRepository, never()).save(user);
    }
}
