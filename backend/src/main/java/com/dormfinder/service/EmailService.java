package com.dormfinder.service;

import com.dormfinder.exception.ExternalServiceException;
import jakarta.mail.MessagingException;
import jakarta.mail.internet.MimeMessage;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.mail.MailException;
import org.springframework.mail.javamail.JavaMailSender;
import org.springframework.mail.javamail.MimeMessageHelper;
import org.springframework.stereotype.Service;

import java.io.UnsupportedEncodingException;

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

        String plainText = buildPlainText(resetLink, expiryMinutes);
        String htmlText = buildHtml(resetLink, expiryMinutes);

        try {
            MimeMessage message = mailSender.createMimeMessage();
            MimeMessageHelper helper = new MimeMessageHelper(message, true, "UTF-8");
            helper.setFrom(fromAddress, "DormFinder");
            helper.setTo(toAddress);
            helper.setSubject("Reset your DormFinder password");
            helper.setText(plainText, htmlText);
            mailSender.send(message);
            logger.info("Password reset email sent to {}", toAddress);
        } catch (MailException | MessagingException | UnsupportedEncodingException ex) {
            logger.error("Gmail SMTP failed while sending a password reset email to {}: {}", toAddress, ex.getMessage());
            throw new ExternalServiceException("We could not send the reset email right now. Please try again in a few minutes.", ex);
        }
    }

    private String buildPlainText(String resetLink, int expiryMinutes) {
        return "Hello,\n\n"
                + "We received a request to reset your DormFinder password.\n"
                + "Open this link to choose a new password:\n\n"
                + resetLink + "\n\n"
                + "This link expires in " + expiryMinutes + " minutes and can only be used once.\n"
                + "If you did not ask for this, you can ignore this email.\n\n"
                + "DormFinder";
    }

    private String buildHtml(String resetLink, int expiryMinutes) {
        String textStyle = "font-size:15px;line-height:1.5;margin:0 0 14px;";
        String smallStyle = "font-size:13px;line-height:1.5;color:#6b5d58;margin:0 0 12px;";
        String buttonStyle = "background:#7a1f2b;color:#ffffff;text-decoration:none;padding:14px 28px;"
                + "border-radius:999px;font-weight:bold;font-size:15px;display:inline-block;";

        return "<div style=\"font-family:Arial,sans-serif;max-width:480px;margin:0 auto;padding:24px;color:#2b1d1a;\">"
                + "<h2 style=\"color:#7a1f2b;margin:0 0 18px;\">DormFinder</h2>"
                + "<p style=\"" + textStyle + "\">Hello,</p>"
                + "<p style=\"" + textStyle + "\">We received a request to reset your DormFinder password. "
                + "Tap the button below to choose a new password.</p>"
                + "<p style=\"margin:26px 0;\"><a href=\"" + resetLink + "\" style=\"" + buttonStyle + "\">Reset my password</a></p>"
                + "<p style=\"" + smallStyle + "\">This link expires in " + expiryMinutes + " minutes and can only be used once. "
                + "If you did not ask for this, you can ignore this email.</p>"
                + "<p style=\"" + smallStyle + "\">If the button does not work, copy this link into your browser:<br>"
                + "<a href=\"" + resetLink + "\" style=\"color:#7a1f2b;word-break:break-all;\">" + resetLink + "</a></p>"
                + "</div>";
    }
}
