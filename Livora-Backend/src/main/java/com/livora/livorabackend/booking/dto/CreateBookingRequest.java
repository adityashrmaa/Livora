package com.livora.livorabackend.booking.dto;

import com.livora.livorabackend.booking.entity.BookingResourceType;
import jakarta.validation.constraints.*;

import java.time.LocalDate;

public class CreateBookingRequest {

    @NotNull
    private BookingResourceType resourceType;

    @NotNull
    @Positive
    private Long resourceId;

    @NotNull
    @FutureOrPresent
    private LocalDate startDate;

    @NotNull
    private LocalDate endDate;

    private String notes;

    public BookingResourceType getResourceType() { return resourceType; }
    public void setResourceType(BookingResourceType resourceType) {
        this.resourceType = resourceType;
    }

    public Long getResourceId() { return resourceId; }
    public void setResourceId(Long resourceId) { this.resourceId = resourceId; }

    public LocalDate getStartDate() { return startDate; }
    public void setStartDate(LocalDate startDate) { this.startDate = startDate; }

    public LocalDate getEndDate() { return endDate; }
    public void setEndDate(LocalDate endDate) { this.endDate = endDate; }

    public String getNotes() { return notes; }
    public void setNotes(String notes) { this.notes = notes; }
}