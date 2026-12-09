package com.dormfinder.service;

import com.dormfinder.exception.ExternalServiceException;
import org.junit.jupiter.api.Test;
import org.springframework.mail.MailSendException;
import jakarta.mail.Session;
import jakarta.mail.internet.MimeMessage;
import org.springframework.mail.javamail.JavaMailSender;
import org.springframework.mock.web.MockMultipartFile;
import org.springframework.test.util.ReflectionTestUtils;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertThrows;
import static org.junit.jupiter.api.Assertions.assertTrue;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.doThrow;
import static org.mockito.Mockito.mock;
import static org.mockito.Mockito.never;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;

class ExternalServiceTest {

    private MockMultipartFile samplePhoto() {
        return new MockMultipartFile("file", "room.jpg", "image/jpeg", new byte[] {1, 2, 3});
    }

    private CloudinaryService cloudinaryWith(String cloudName, String apiKey, String apiSecret, String baseUrl) {
        CloudinaryService service = new CloudinaryService();
        ReflectionTestUtils.setField(service, "cloudName", cloudName);
        ReflectionTestUtils.setField(service, "apiKey", apiKey);
        ReflectionTestUtils.setField(service, "apiSecret", apiSecret);
        ReflectionTestUtils.setField(service, "baseUrl", baseUrl);
        ReflectionTestUtils.setField(service, "connectTimeoutMs", 2000);
        ReflectionTestUtils.setField(service, "readTimeoutMs", 2000);
        return service;
    }

    @Test
    void cloudinaryWithoutKeysGivesClearError() {
        CloudinaryService service = cloudinaryWith("", "", "", "https://api.cloudinary.com");

        ExternalServiceException error = assertThrows(ExternalServiceException.class,
                () -> service.uploadImage(samplePhoto()));

        assertEquals("Photo upload is not available right now. Please try again later.", error.getMessage());
    }

    @Test
    void cloudinaryUnreachableGivesClearError() {
        CloudinaryService service = cloudinaryWith("demo", "key", "secret", "http://127.0.0.1:1");

        ExternalServiceException error = assertThrows(ExternalServiceException.class,
                () -> service.uploadImage(samplePhoto()));

        assertEquals("The photo service is not responding right now. Your room is saved, so please try uploading the photo again later.", error.getMessage());
    }

    @Test
    void gmailFailureGivesClearError() {
        JavaMailSender mailSender = mock(JavaMailSender.class);
        when(mailSender.createMimeMessage()).thenReturn(new MimeMessage((Session) null));
        doThrow(new MailSendException("Connection timed out")).when(mailSender).send(any(MimeMessage.class));
        EmailService service = new EmailService();
        ReflectionTestUtils.setField(service, "mailSender", mailSender);
        ReflectionTestUtils.setField(service, "fromAddress", "dormfinder@gmail.com");

        ExternalServiceException error = assertThrows(ExternalServiceException.class,
                () -> service.sendPasswordResetEmail("student@cit.edu", "http://localhost:5173/reset-password?token=abc", 15));

        assertEquals("We could not send the reset email right now. Please try again in a few minutes.", error.getMessage());
    }

    @Test
    void resetEmailHasClickableButton() throws Exception {
        JavaMailSender mailSender = mock(JavaMailSender.class);
        MimeMessage message = new MimeMessage((Session) null);
        when(mailSender.createMimeMessage()).thenReturn(message);
        EmailService service = new EmailService();
        ReflectionTestUtils.setField(service, "mailSender", mailSender);
        ReflectionTestUtils.setField(service, "fromAddress", "dormfinder@gmail.com");

        service.sendPasswordResetEmail("student@cit.edu", "http://localhost:5173/reset-password?token=abc", 15);

        verify(mailSender).send(message);
        message.saveChanges();
        java.io.ByteArrayOutputStream raw = new java.io.ByteArrayOutputStream();
        message.writeTo(raw);
        String content = raw.toString("UTF-8");
        assertTrue(content.contains("text/html"));
        assertTrue(content.contains("Reset my password"));
    }

    @Test
    void gmailNotSetUpSkipsSending() {
        JavaMailSender mailSender = mock(JavaMailSender.class);
        EmailService service = new EmailService();
        ReflectionTestUtils.setField(service, "mailSender", mailSender);
        ReflectionTestUtils.setField(service, "fromAddress", "");

        service.sendPasswordResetEmail("student@cit.edu", "http://localhost:5173/reset-password?token=abc", 15);

        verify(mailSender, never()).send(any(MimeMessage.class));
    }
}
