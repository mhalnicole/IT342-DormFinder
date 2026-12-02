package com.dormfinder.service;

import com.dormfinder.dto.ForgotPasswordRequest;
import com.dormfinder.dto.ResetPasswordRequest;
import com.dormfinder.entity.PasswordResetToken;
import com.dormfinder.entity.Role;
import com.dormfinder.entity.User;
import com.dormfinder.repository.PasswordResetTokenRepository;
import com.dormfinder.repository.UserRepository;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.Spy;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.test.util.ReflectionTestUtils;

import java.util.ArrayList;
import java.util.Optional;

import static org.junit.jupiter.api.Assertions.assertNotNull;
import static org.junit.jupiter.api.Assertions.assertThrows;
import static org.junit.jupiter.api.Assertions.assertTrue;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.ArgumentMatchers.anyInt;
import static org.mockito.ArgumentMatchers.anyString;
import static org.mockito.ArgumentMatchers.eq;
import static org.mockito.ArgumentMatchers.startsWith;
import static org.mockito.Mockito.never;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;

@ExtendWith(MockitoExtension.class)
class PasswordResetServiceTest {

    @Mock
    private UserRepository userRepository;

    @Mock
    private PasswordResetTokenRepository passwordResetTokenRepository;

    @Mock
    private EmailService emailService;

    @Spy
    private PasswordEncoder passwordEncoder = new BCryptPasswordEncoder(4);

    @InjectMocks
    private PasswordResetService passwordResetService;

    private User user;

    @BeforeEach
    void setUp() {
        ReflectionTestUtils.setField(passwordResetService, "frontendUrl", "http://localhost:5173");
        user = new User("student@cit.edu", passwordEncoder.encode("OldPass@123"), "Juan", "Dela Cruz", "09171234567", Role.STUDENT);
    }

    @Test
    void forgotPasswordEmailsResetLinkToRegisteredUser() {
        when(userRepository.findByEmail("student@cit.edu")).thenReturn(Optional.of(user));
        when(passwordResetTokenRepository.findByUserAndUsedFalse(user)).thenReturn(new ArrayList<>());

        passwordResetService.requestPasswordReset(new ForgotPasswordRequest("Student@CIT.edu"));

        verify(passwordResetTokenRepository).save(any(PasswordResetToken.class));
        verify(emailService).sendPasswordResetEmail(eq("student@cit.edu"), startsWith("http://localhost:5173/reset-password?token="), eq(15));
    }

    @Test
    void forgotPasswordDoesNothingForUnknownEmail() {
        when(userRepository.findByEmail("nobody@cit.edu")).thenReturn(Optional.empty());

        passwordResetService.requestPasswordReset(new ForgotPasswordRequest("nobody@cit.edu"));

        verify(passwordResetTokenRepository, never()).save(any(PasswordResetToken.class));
        verify(emailService, never()).sendPasswordResetEmail(anyString(), anyString(), anyInt());
    }

    @Test
    void resetPasswordWithValidTokenChangesPasswordAndUsesToken() {
        PasswordResetToken token = new PasswordResetToken("abc-123", user, 15);
        when(passwordResetTokenRepository.findByTokenAndUsedFalse("abc-123")).thenReturn(Optional.of(token));

        passwordResetService.resetPassword(new ResetPasswordRequest("abc-123", "NewPass@123", "NewPass@123"));

        assertTrue(passwordEncoder.matches("NewPass@123", user.getPasswordHash()));
        assertNotNull(user.getPasswordChangedAt());
        assertTrue(token.isUsed());
    }

    @Test
    void resetPasswordFailsWithExpiredToken() {
        PasswordResetToken token = new PasswordResetToken("old-token", user, -1);
        when(passwordResetTokenRepository.findByTokenAndUsedFalse("old-token")).thenReturn(Optional.of(token));

        ResetPasswordRequest request = new ResetPasswordRequest("old-token", "NewPass@123", "NewPass@123");

        assertThrows(IllegalArgumentException.class, () -> passwordResetService.resetPassword(request));
        assertTrue(passwordEncoder.matches("OldPass@123", user.getPasswordHash()));
    }

    @Test
    void resetPasswordFailsWithUnknownToken() {
        when(passwordResetTokenRepository.findByTokenAndUsedFalse("fake")).thenReturn(Optional.empty());

        ResetPasswordRequest request = new ResetPasswordRequest("fake", "NewPass@123", "NewPass@123");

        assertThrows(IllegalArgumentException.class, () -> passwordResetService.resetPassword(request));
    }
}
