package com.dormfinder.service;

import com.dormfinder.exception.ExternalServiceException;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.MediaType;
import org.springframework.http.client.SimpleClientHttpRequestFactory;
import org.springframework.stereotype.Service;
import org.springframework.util.LinkedMultiValueMap;
import org.springframework.util.MultiValueMap;
import org.springframework.web.client.RestClient;
import org.springframework.web.client.RestClientException;
import org.springframework.web.multipart.MultipartFile;

import java.nio.charset.StandardCharsets;
import java.security.MessageDigest;
import java.security.NoSuchAlgorithmException;
import java.util.Map;

@Service
public class CloudinaryService {

    private static final Logger logger = LoggerFactory.getLogger(CloudinaryService.class);
    private static final String FOLDER = "dormfinder/rooms";

    @Value("${app.cloudinary.cloud-name}")
    private String cloudName;

    @Value("${app.cloudinary.api-key}")
    private String apiKey;

    @Value("${app.cloudinary.api-secret}")
    private String apiSecret;

    @Value("${app.cloudinary.base-url}")
    private String baseUrl;

    @Value("${app.cloudinary.connect-timeout-ms}")
    private int connectTimeoutMs;

    @Value("${app.cloudinary.read-timeout-ms}")
    private int readTimeoutMs;

    public String uploadImage(MultipartFile file) {
        if (isBlank(cloudName) || isBlank(apiKey) || isBlank(apiSecret)) {
            logger.warn("Cloudinary is not set up. Set CLOUDINARY_CLOUD_NAME, CLOUDINARY_API_KEY and CLOUDINARY_API_SECRET.");
            throw new ExternalServiceException("Photo upload is not available right now. Please try again later.", null);
        }

        String timestamp = String.valueOf(System.currentTimeMillis() / 1000);
        String signature = sha1Hex("folder=" + FOLDER + "&timestamp=" + timestamp + apiSecret);

        MultiValueMap<String, Object> body = new LinkedMultiValueMap<>();
        body.add("file", file.getResource());
        body.add("api_key", apiKey);
        body.add("timestamp", timestamp);
        body.add("folder", FOLDER);
        body.add("signature", signature);

        String uploadUrl = baseUrl + "/v1_1/" + cloudName + "/image/upload";

        try {
            Map<?, ?> response = buildClient().post()
                    .uri(uploadUrl)
                    .contentType(MediaType.MULTIPART_FORM_DATA)
                    .body(body)
                    .retrieve()
                    .body(Map.class);

            if (response == null || response.get("secure_url") == null) {
                logger.error("Cloudinary returned no image URL.");
                throw new ExternalServiceException("The photo service gave an unexpected answer. Please try again later.", null);
            }

            String imageUrl = response.get("secure_url").toString();
            logger.info("Uploaded room photo to Cloudinary: {}", imageUrl);
            return imageUrl;
        } catch (RestClientException ex) {
            logger.error("Cloudinary upload failed: {}", ex.getMessage());
            throw new ExternalServiceException("The photo service is not responding right now. Your room is saved, so please try uploading the photo again later.", ex);
        }
    }

    private RestClient buildClient() {
        SimpleClientHttpRequestFactory factory = new SimpleClientHttpRequestFactory();
        factory.setConnectTimeout(connectTimeoutMs);
        factory.setReadTimeout(readTimeoutMs);
        return RestClient.builder().requestFactory(factory).build();
    }

    private String sha1Hex(String text) {
        try {
            MessageDigest digest = MessageDigest.getInstance("SHA-1");
            byte[] hash = digest.digest(text.getBytes(StandardCharsets.UTF_8));
            StringBuilder hex = new StringBuilder();
            for (byte b : hash) {
                hex.append(String.format("%02x", b));
            }
            return hex.toString();
        } catch (NoSuchAlgorithmException ex) {
            throw new IllegalStateException("SHA-1 is not available.", ex);
        }
    }

    private boolean isBlank(String value) {
        return value == null || value.trim().isEmpty();
    }
}
