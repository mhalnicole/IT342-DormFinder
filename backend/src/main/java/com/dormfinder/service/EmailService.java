package com.dormfinder.service;

import com.dormfinder.exception.ExternalServiceException;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.mail.MailException;
import org.springframework.mail.SimpleMailMessage;
import org.springframework.mail.javamail.JavaMailSender;
import org.springframework.stereotype.Service;

@Service
public class EmailService {

    private static final Logger logger = LoggerFactory.getLogger(EmailService.class);

    @Autowired
    private JavaMailSender mailSender;

    @Value("${spring.mail.username}")
    private String fromAddress;

    public void sendPasswordResetEmail(String toAddress, String resetLink, int expiryMinutes) {
        if (fromAddress == null || fromAddress.isEmpty()) {
            logger.warn("Email is not set up. Password reset link for {}: {}", toAddress, resetLink);
            return;
        }

        SimpleMailMessage message = new SimpleMailMessage();
        message.setFrom(fromAddress);
        message.setTo(toAddress);
        message.setSubject("DormFinder Password Reset");
        message.setText("Hello,\n\n"
                + "We received a request to reset your DormFinder password.\n"
                + "Open this link to choose a new password:\n\n"
                + resetLink + "\n\n"
                + "This link expires in " + expiryMinutes + " minutes and can only be used once.\n"
                + "If you did not ask for this, you can ignore this email.\n\n"
                + "DormFinder");

        try {
            mailSender.send(message);
            logger.info("Password reset email sent to {}", toAddress);
        } catch (MailException ex) {
            logger.error("Gmail SMTP failed while sending a password reset email to {}: {}", toAddress, ex.getMessage());
            throw new ExternalServiceException("We could not send the reset email right now. Please try again in a few minutes.", ex);
        }
    }
}
