package com.dormfinder.service;

import com.dormfinder.exception.ConflictException;
import com.dormfinder.dto.LoginRequest;
import com.dormfinder.dto.RegisterRequest;
import com.dormfinder.entity.Role;
import com.dormfinder.entity.User;
import com.dormfinder.repository.UserRepository;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.authentication.DisabledException;
import org.springframework.security.authentication.InternalAuthenticationServiceException;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertThrows;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.never;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;

@ExtendWith(MockitoExtension.class)
class AuthServiceTest {

    @Mock
    private UserRepository userRepository;

    @Mock
    private AuthenticationManager authenticationManager;

    @InjectMocks
    private AuthService authService;

    @Test
    void registerFailsWhenEmailIsAlreadyUsed() {
        RegisterRequest request = new RegisterRequest();
        request.setEmail("student@cit.edu");
        request.setRole(Role.STUDENT);
        when(userRepository.existsByEmail("student@cit.edu")).thenReturn(true);

        assertThrows(ConflictException.class, () -> authService.register(request));
        verify(userRepository, never()).save(any(User.class));
    }

    @Test
    void registerFailsForAdminRole() {
        RegisterRequest request = new RegisterRequest();
        request.setEmail("newadmin@cit.edu");
        request.setRole(Role.ADMIN);
        when(userRepository.existsByEmail("newadmin@cit.edu")).thenReturn(false);

        assertThrows(IllegalArgumentException.class, () -> authService.register(request));
        verify(userRepository, never()).save(any(User.class));
    }

    @Test
    void loginShowsClearMessageForDeactivatedAccount() {
        LoginRequest request = new LoginRequest();
        request.setEmail("student@cit.edu");
        request.setPassword("Student@123");
        DisabledException cause = new DisabledException("User account is deactivated.");
        when(authenticationManager.authenticate(any())).thenThrow(new InternalAuthenticationServiceException("wrapped", cause));

        DisabledException error = assertThrows(DisabledException.class, () -> authService.login(request));
        assertEquals("Your account has been deactivated. Please contact the administrator.", error.getMessage());
    }
}
