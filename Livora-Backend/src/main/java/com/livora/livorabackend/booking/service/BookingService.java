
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

import com.livora.livorabackend.notification.entity.NotificationType;
import com.livora.livorabackend.notification.service.NotificationService;

import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

import java.util.List;

@Service
@Transactional
public class BookingService {

    private final BookingRepository bookingRepository;
    private final UserRepository userRepository;
    private final PropertyRepository propertyRepository;
    private final ApplianceRepository applianceRepository;
    private final LocalServiceRepository localServiceRepository;
    private final NotificationService notificationService;

    public BookingService(
            BookingRepository bookingRepository,
            UserRepository userRepository,
            PropertyRepository propertyRepository,
            ApplianceRepository applianceRepository,
            LocalServiceRepository localServiceRepository,
            NotificationService notificationService
    ) {
        this.bookingRepository = bookingRepository;
        this.userRepository = userRepository;
        this.propertyRepository = propertyRepository;
        this.applianceRepository = applianceRepository;
        this.localServiceRepository = localServiceRepository;
        this.notificationService = notificationService;
    }

    // CREATE BOOKING
    public BookingResponse createBooking(
            CreateBookingRequest request,
            String email
    ) {
        User customer = getUser(email);

        if (request.getEndDate().isBefore(request.getStartDate())) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "End date cannot be before start date"
            );
        }

        ensureResourceAvailable(request.getResourceType(), request.getResourceId());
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
                .anyMatch(booking -> {
                    // A same-day visit/appointment is represented by equal dates.
                    // Convert such ranges to a one-day half-open interval for overlap checks.
                    var requestEndExclusive = request.getEndDate().equals(request.getStartDate())
                            ? request.getEndDate().plusDays(1) : request.getEndDate();
                    var existingEndExclusive = booking.getEndDate().equals(booking.getStartDate())
                            ? booking.getEndDate().plusDays(1) : booking.getEndDate();
                    return request.getStartDate().isBefore(existingEndExclusive)
                            && requestEndExclusive.isAfter(booking.getStartDate());
                });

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

        Booking savedBooking = bookingRepository.save(booking);

        // Notify property owner / appliance owner / service provider
        notificationService.createNotification(
                owner,
                customer,
                NotificationType.BOOKING_REQUEST,
                customer.getName() + " sent you a booking request.",
                savedBooking.getId()
        );

        return mapResponse(savedBooking);
    }

    // GET CUSTOMER BOOKINGS
    @Transactional(readOnly = true)
    public List<BookingResponse> getMyBookings(String email) {
        return bookingRepository
                .findByBookedBy_EmailOrderByCreatedAtDesc(email)
                .stream()
                .map(this::mapResponse)
                .toList();
    }

    // GET RECEIVED BOOKINGS
    @Transactional(readOnly = true)
    public List<BookingResponse> getReceivedBookings(String email) {

        return bookingRepository.findAll().stream()
                .filter(booking -> isOwnedByEmail(booking, email))
                .map(this::mapResponse)
                .toList();
    }

    private boolean isOwnedByEmail(Booking booking, String email) {

        return switch (booking.getResourceType()) {

            case PROPERTY -> propertyRepository
                    .findById(booking.getResourceId())
                    .map(property ->
                            property.getOwner().getEmail().equalsIgnoreCase(email))
                    .orElse(false);

            case APPLIANCE -> applianceRepository
                    .findById(booking.getResourceId())
                    .map(appliance ->
                            appliance.getOwner().getEmail().equalsIgnoreCase(email))
                    .orElse(false);

            case LOCAL_SERVICE -> localServiceRepository
                    .findById(booking.getResourceId())
                    .map(service ->
                            service.getProvider().getEmail().equalsIgnoreCase(email))
                    .orElse(false);
        };
    }

    // UPDATE BOOKING STATUS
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

        Booking savedBooking = bookingRepository.save(booking);

        // Notify customer about booking status
        if (newStatus == BookingStatus.CONFIRMED) {

            notificationService.createNotification(
                    booking.getBookedBy(),
                    owner,
                    NotificationType.BOOKING_CONFIRMED,
                    "Your booking has been confirmed.",
                    booking.getId()
            );

        } else if (newStatus == BookingStatus.REJECTED) {

            notificationService.createNotification(
                    booking.getBookedBy(),
                    owner,
                    NotificationType.BOOKING_REJECTED,
                    "Your booking has been rejected.",
                    booking.getId()
            );

        } else if (newStatus == BookingStatus.COMPLETED) {

            notificationService.createNotification(
                    booking.getBookedBy(),
                    owner,
                    NotificationType.BOOKING_COMPLETED,
                    "Your booking has been marked as completed.",
                    booking.getId()
            );
        }

        return mapResponse(savedBooking);
    }

    // CANCEL BOOKING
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

        User owner = getResourceOwner(
                booking.getResourceType(),
                booking.getResourceId()
        );

        booking.setStatus(BookingStatus.CANCELLED);

        Booking savedBooking = bookingRepository.save(booking);

        // Notify owner about cancellation
        notificationService.createNotification(
                owner,
                booking.getBookedBy(),
                NotificationType.BOOKING_CANCELLED,
                booking.getBookedBy().getName() + " cancelled a booking.",
                booking.getId()
        );

        return mapResponse(savedBooking);
    }

    // FIND USER
    private User getUser(String email) {
        return userRepository.findByEmail(email)
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND, "User not found"
                ));
    }

    // FIND BOOKING
    private Booking getBooking(Long id) {
        return bookingRepository.findById(id)
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND, "Booking not found"
                ));
    }

    // FIND RESOURCE OWNER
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
                yield property.getOwner();
            }
            case APPLIANCE -> {
                Appliance appliance = applianceRepository.findById(resourceId)
                        .orElseThrow(() -> new ResponseStatusException(
                                HttpStatus.NOT_FOUND, "Appliance not found"
                        ));
                yield appliance.getOwner();
            }
            case LOCAL_SERVICE -> {
                LocalService service = localServiceRepository.findById(resourceId)
                        .orElseThrow(() -> new ResponseStatusException(
                                HttpStatus.NOT_FOUND, "Service not found"
                        ));
                yield service.getProvider();
            }
        };
    }

    // Availability is checked only when creating a new request. Existing requests
    // must remain visible/manageable even if the provider later pauses a listing.
    private void ensureResourceAvailable(BookingResourceType type, Long resourceId) {
        boolean available = switch (type) {
            case PROPERTY -> propertyRepository.findById(resourceId)
                    .orElseThrow(() -> new ResponseStatusException(
                            HttpStatus.NOT_FOUND, "Property not found"))
                    .isAvailable();
            case APPLIANCE -> applianceRepository.findById(resourceId)
                    .orElseThrow(() -> new ResponseStatusException(
                            HttpStatus.NOT_FOUND, "Appliance not found"))
                    .isAvailable();
            case LOCAL_SERVICE -> localServiceRepository.findById(resourceId)
                    .orElseThrow(() -> new ResponseStatusException(
                            HttpStatus.NOT_FOUND, "Service not found"))
                    .isAvailable();
        };
        if (!available) {
            throw new ResponseStatusException(HttpStatus.CONFLICT, "This listing is unavailable");
        }
    }

    // MAP BOOKING RESPONSE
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
