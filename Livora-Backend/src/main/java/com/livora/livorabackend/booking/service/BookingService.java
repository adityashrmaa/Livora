package com.livora.livorabackend.booking.service;

import com.livora.livorabackend.booking.dto.*;
import com.livora.livorabackend.booking.entity.*;
import com.livora.livorabackend.booking.repository.BookingRepository;

import com.livora.livorabackend.entity.User;
import com.livora.livorabackend.repository.UserRepository;

import com.livora.livorabackend.property.entity.Property;
import com.livora.livorabackend.property.repository.PropertyRepository;

import com.livora.livorabackend.appliance.entity.Appliance;
import com.livora.livorabackend.appliance.repository.ApplianceRepository;

import com.livora.livorabackend.localservice.entity.LocalService;
import com.livora.livorabackend.localservice.repository.LocalServiceRepository;

import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

import java.time.LocalDate;
import java.util.List;

@Service
@Transactional
public class BookingService {

    private final BookingRepository bookingRepository;
    private final UserRepository userRepository;
    private final PropertyRepository propertyRepository;
    private final ApplianceRepository applianceRepository;
    private final LocalServiceRepository localServiceRepository;

    public BookingService(
            BookingRepository bookingRepository,
            UserRepository userRepository,
            PropertyRepository propertyRepository,
            ApplianceRepository applianceRepository,
            LocalServiceRepository localServiceRepository
    ) {
        this.bookingRepository = bookingRepository;
        this.userRepository = userRepository;
        this.propertyRepository = propertyRepository;
        this.applianceRepository = applianceRepository;
        this.localServiceRepository = localServiceRepository;
    }

    public BookingResponse createBooking(
            CreateBookingRequest request,
            String email
    ) {
        User customer = getUser(email);

        if (!request.getEndDate().isAfter(request.getStartDate())) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "End date must be after start date"
            );
        }

        User owner = getResourceOwner(
                request.getResourceType(),
                request.getResourceId()
        );

        if (owner.getId().equals(customer.getId())) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "You cannot book your own listing"
            );
        }

        boolean overlap = bookingRepository.findAll().stream()
                .filter(booking ->
                        booking.getResourceType() == request.getResourceType()
                                && booking.getResourceId().equals(request.getResourceId())
                                && (booking.getStatus() == BookingStatus.PENDING
                                || booking.getStatus() == BookingStatus.CONFIRMED)
                )
                .anyMatch(booking ->
                        request.getStartDate().isBefore(booking.getEndDate())
                                && request.getEndDate().isAfter(booking.getStartDate())
                );

        if (overlap) {
            throw new ResponseStatusException(
                    HttpStatus.CONFLICT,
                    "This listing already has a booking during those dates"
            );
        }

        Booking booking = new Booking();
        booking.setBookedBy(customer);
        booking.setResourceType(request.getResourceType());
        booking.setResourceId(request.getResourceId());
        booking.setStartDate(request.getStartDate());
        booking.setEndDate(request.getEndDate());
        booking.setNotes(request.getNotes());
        booking.setStatus(BookingStatus.PENDING);

        return mapResponse(bookingRepository.save(booking));
    }

    @Transactional(readOnly = true)
    public List<BookingResponse> getMyBookings(String email) {
        return bookingRepository
                .findByBookedBy_EmailOrderByCreatedAtDesc(email)
                .stream()
                .map(this::mapResponse)
                .toList();
    }

    @Transactional(readOnly = true)
    public List<BookingResponse> getReceivedBookings(String email) {
        return bookingRepository.findAll().stream()
                .filter(booking ->
                        getResourceOwner(
                                booking.getResourceType(),
                                booking.getResourceId()
                        ).getEmail().equals(email)
                )
                .map(this::mapResponse)
                .toList();
    }

    public BookingResponse updateStatus(
            Long bookingId,
            BookingStatus newStatus,
            String email
    ) {
        Booking booking = getBooking(bookingId);

        if (newStatus != BookingStatus.CONFIRMED
                && newStatus != BookingStatus.REJECTED
                && newStatus != BookingStatus.COMPLETED) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "Invalid owner status update"
            );
        }

        User owner = getResourceOwner(
                booking.getResourceType(),
                booking.getResourceId()
        );

        if (!owner.getEmail().equals(email)) {
            throw new ResponseStatusException(
                    HttpStatus.FORBIDDEN,
                    "Only the listing owner can update this booking"
            );
        }

        if (booking.getStatus() != BookingStatus.PENDING
                && !(booking.getStatus() == BookingStatus.CONFIRMED
                && newStatus == BookingStatus.COMPLETED)) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "This booking cannot be updated from its current status"
            );
        }

        booking.setStatus(newStatus);
        return mapResponse(bookingRepository.save(booking));
    }

    public BookingResponse cancelBooking(Long bookingId, String email) {
        Booking booking = getBooking(bookingId);

        if (!booking.getBookedBy().getEmail().equals(email)) {
            throw new ResponseStatusException(
                    HttpStatus.FORBIDDEN,
                    "You can only cancel your own booking"
            );
        }

        if (booking.getStatus() != BookingStatus.PENDING
                && booking.getStatus() != BookingStatus.CONFIRMED) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "This booking cannot be cancelled"
            );
        }

        booking.setStatus(BookingStatus.CANCELLED);
        return mapResponse(bookingRepository.save(booking));
    }

    private User getUser(String email) {
        return userRepository.findByEmail(email)
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND, "User not found"
                ));
    }

    private Booking getBooking(Long id) {
        return bookingRepository.findById(id)
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND, "Booking not found"
                ));
    }

    private User getResourceOwner(
            BookingResourceType type,
            Long resourceId
    ) {
        return switch (type) {
            case PROPERTY -> {
                Property property = propertyRepository.findById(resourceId)
                        .orElseThrow(() -> new ResponseStatusException(
                                HttpStatus.NOT_FOUND, "Property not found"
                        ));
                if (!property.isAvailable()) {
                    throw new ResponseStatusException(
                            HttpStatus.CONFLICT, "Property is unavailable"
                    );
                }
                yield property.getOwner();
            }
            case APPLIANCE -> {
                Appliance appliance = applianceRepository.findById(resourceId)
                        .orElseThrow(() -> new ResponseStatusException(
                                HttpStatus.NOT_FOUND, "Appliance not found"
                        ));
                if (!appliance.isAvailable()) {
                    throw new ResponseStatusException(
                            HttpStatus.CONFLICT, "Appliance is unavailable"
                    );
                }
                yield appliance.getOwner();
            }
            case LOCAL_SERVICE -> {
                LocalService service = localServiceRepository.findById(resourceId)
                        .orElseThrow(() -> new ResponseStatusException(
                                HttpStatus.NOT_FOUND, "Service not found"
                        ));
                if (!service.isAvailable()) {
                    throw new ResponseStatusException(
                            HttpStatus.CONFLICT, "Service is unavailable"
                    );
                }
                yield service.getProvider();
            }
        };
    }

    private BookingResponse mapResponse(Booking booking) {
        BookingResponse response = new BookingResponse();

        response.setId(booking.getId());
        response.setCustomerName(booking.getBookedBy().getName());
        response.setCustomerEmail(booking.getBookedBy().getEmail());
        response.setResourceType(booking.getResourceType());
        response.setResourceId(booking.getResourceId());
        response.setStartDate(booking.getStartDate());
        response.setEndDate(booking.getEndDate());
        response.setStatus(booking.getStatus());
        response.setNotes(booking.getNotes());
        response.setCreatedAt(booking.getCreatedAt());

        switch (booking.getResourceType()) {
            case PROPERTY -> {
                Property property = propertyRepository.findById(
                        booking.getResourceId()
                ).orElse(null);
                if (property != null) {
                    response.setResourceTitle(property.getTitle());
                    response.setOwnerName(property.getOwner().getName());
                }
            }
            case APPLIANCE -> {
                Appliance appliance = applianceRepository.findById(
                        booking.getResourceId()
                ).orElse(null);
                if (appliance != null) {
                    response.setResourceTitle(appliance.getTitle());
                    response.setOwnerName(appliance.getOwner().getName());
                }
            }
            case LOCAL_SERVICE -> {
                LocalService service = localServiceRepository.findById(
                        booking.getResourceId()
                ).orElse(null);
                if (service != null) {
                    response.setResourceTitle(service.getTitle());
                    response.setOwnerName(service.getProvider().getName());
                }
            }
        }

        return response;
    }
}