
package com.livora.livorabackend.property.service;

import com.livora.livorabackend.entity.User;
import com.livora.livorabackend.property.dto.*;
import com.livora.livorabackend.property.entity.*;
import com.livora.livorabackend.property.repository.PropertyRepository;
import com.livora.livorabackend.repository.UserRepository;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.web.server.ResponseStatusException;

import java.util.List;

@Service
public class PropertyService {

    private final PropertyRepository propertyRepository;
    private final UserRepository userRepository;

    public PropertyService(PropertyRepository propertyRepository,
                           UserRepository userRepository) {
        this.propertyRepository = propertyRepository;
        this.userRepository = userRepository;
    }

    public PropertyResponse create(CreatePropertyRequest request, String email) {

        User owner = userRepository.findByEmail(email)
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND, "User not found"));

        Property property = new Property();
        property.setOwner(owner);
        property.setCategory(request.getCategory());
        property.setTitle(request.getTitle());
        property.setDescription(request.getDescription());
        property.setRent(request.getRent());
        property.setSecurityDeposit(request.getSecurityDeposit());
        property.setAddress(request.getAddress());
        property.setCity(request.getCity());
        property.setFurnishingStatus(request.getFurnishingStatus());

        return toResponse(propertyRepository.save(property));
    }

    public List<PropertyResponse> getAll() {
        return propertyRepository.findAll()
                .stream().map(this::toResponse).toList();
    }

    public PropertyResponse getById(Long id) {
        return toResponse(findProperty(id));
    }

    public List<PropertyResponse> getByCategory(PropertyCategory category) {
        return propertyRepository.findByCategory(category)
                .stream().map(this::toResponse).toList();
    }

    public PropertyResponse update(Long id, UpdatePropertyRequest request,
                                   String email) {

        Property property = findProperty(id);
        checkOwner(property, email);

        property.setCategory(request.getCategory());
        property.setTitle(request.getTitle());
        property.setDescription(request.getDescription());
        property.setRent(request.getRent());
        property.setSecurityDeposit(request.getSecurityDeposit());
        property.setAddress(request.getAddress());
        property.setCity(request.getCity());
        property.setFurnishingStatus(request.getFurnishingStatus());
        property.setAvailable(request.getAvailable());

        return toResponse(propertyRepository.save(property));
    }

    public void delete(Long id, String email) {
        Property property = findProperty(id);
        checkOwner(property, email);
        propertyRepository.delete(property);
    }

    private Property findProperty(Long id) {
        return propertyRepository.findById(id)
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND, "Property not found"));
    }

    private void checkOwner(Property property, String email) {
        if (!property.getOwner().getEmail().equals(email)) {
            throw new ResponseStatusException(
                    HttpStatus.FORBIDDEN, "You cannot modify this property");
        }
    }

    private PropertyResponse toResponse(Property property) {
        PropertyResponse response = new PropertyResponse();

        response.setId(property.getId());
        response.setOwnerId(property.getOwner().getId());
        response.setOwnerName(property.getOwner().getName());
        response.setCategory(property.getCategory());
        response.setTitle(property.getTitle());
        response.setDescription(property.getDescription());
        response.setRent(property.getRent());
        response.setSecurityDeposit(property.getSecurityDeposit());
        response.setAddress(property.getAddress());
        response.setCity(property.getCity());
        response.setFurnishingStatus(property.getFurnishingStatus());
        response.setAvailable(property.isAvailable());
        response.setCreatedAt(property.getCreatedAt());

        return response;
    }
}
