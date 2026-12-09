package com.dormfinder.dto;

import com.dormfinder.entity.VerificationStatus;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;

public class VerificationRequest {

    @NotNull(message = "Please choose a decision")
    private VerificationStatus status;

    @Size(max = 300, message = "The reason must be 300 characters or less")
    private String note;

    public VerificationRequest() {}

    public VerificationStatus getStatus() { return status; }
    public void setStatus(VerificationStatus status) { this.status = status; }

    public String getNote() { return note; }
    public void setNote(String note) { this.note = note; }
}
