package com.livora.livorabackend.booking.controller;

import com.livora.livorabackend.booking.dto.*;
import com.livora.livorabackend.booking.entity.BookingStatus;
import com.livora.livorabackend.booking.service.BookingService;

import jakarta.validation.Valid;

import org.springframework.http.HttpStatus;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/bookings")
@CrossOrigin(origins = "http://localhost:5173")
public class BookingController {

    private final BookingService bookingService;

    public BookingController(BookingService bookingService) {
        this.bookingService = bookingService;
    }

    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    public BookingResponse createBooking(
            @Valid @RequestBody CreateBookingRequest request,
            Authentication authentication
    ) {
        return bookingService.createBooking(
                request, authentication.getName()
        );
    }

    @GetMapping("/my")
    public List<BookingResponse> getMyBookings(
            Authentication authentication
    ) {
        return bookingService.getMyBookings(authentication.getName());
    }

    @GetMapping("/received")
    public List<BookingResponse> getReceivedBookings(
            Authentication authentication
    ) {
        return bookingService.getReceivedBookings(authentication.getName());
    }

    @PatchMapping("/{id}/status")
    public BookingResponse updateStatus(
            @PathVariable Long id,
            @Valid @RequestBody UpdateBookingStatusRequest request,
            Authentication authentication
    ) {
        return bookingService.updateStatus(
                id, request.getStatus(), authentication.getName()
        );
    }

    @PatchMapping("/{id}/cancel")
    public BookingResponse cancelBooking(
            @PathVariable Long id,
            Authentication authentication
    ) {
        return bookingService.cancelBooking(id, authentication.getName());
    }
}