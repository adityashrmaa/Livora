package com.livora.livorabackend.localservice.service;

import com.livora.livorabackend.entity.User;
import com.livora.livorabackend.repository.UserRepository;
import com.livora.livorabackend.localservice.dto.*;
import com.livora.livorabackend.localservice.entity.*;
import com.livora.livorabackend.localservice.repository.LocalServiceRepository;

import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.web.server.ResponseStatusException;

import java.util.List;

@Service
public class LocalServiceService {

    private final LocalServiceRepository serviceRepository;
    private final UserRepository userRepository;

    public LocalServiceService(
            LocalServiceRepository serviceRepository,
            UserRepository userRepository
    ) {
        this.serviceRepository = serviceRepository;
        this.userRepository = userRepository;
    }

    public ServiceResponse create(
            CreateServiceRequest request,
            String email
    ) {
        User provider = userRepository.findByEmail(email)
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND, "User not found"
                ));

        LocalService service = new LocalService();

        service.setProvider(provider);
        service.setCategory(request.getCategory());
        service.setTitle(request.getTitle());
        service.setDescription(request.getDescription());
        service.setPrice(request.getPrice());
        service.setCity(request.getCity());
        service.setExperienceYears(request.getExperienceYears());
        service.setAvailable(true);

        return mapToResponse(serviceRepository.save(service));
    }

    public List<ServiceResponse> getAll() {
        return serviceRepository.findByAvailableTrue()
                .stream()
                .map(this::mapToResponse)
                .toList();
    }

    public List<ServiceResponse> getMine(String email) {
        return serviceRepository.findByProvider_EmailIgnoreCase(email)
                .stream().map(this::mapToResponse).toList();
    }

    public ServiceResponse getById(Long id) {
        return mapToResponse(findService(id));
    }

    public List<ServiceResponse> getByCategory(
            ServiceCategory category
    ) {
        return serviceRepository.findByCategoryAndAvailableTrue(category)
                .stream()
                .map(this::mapToResponse)
                .toList();
    }

    public List<ServiceResponse> getByCity(String city) {
        return serviceRepository.findByCityIgnoreCaseAndAvailableTrue(city)
                .stream()
                .map(this::mapToResponse)
                .toList();
    }

    public List<ServiceResponse> getByCategoryAndCity(
            ServiceCategory category,
            String city
    ) {
        return serviceRepository
                .findByCategoryAndCityIgnoreCaseAndAvailableTrue(
                        category, city
                )
                .stream()
                .map(this::mapToResponse)
                .toList();
    }

    public ServiceResponse update(
            Long id,
            UpdateServiceRequest request,
            String email
    ) {
        LocalService service = findService(id);
        checkOwner(service, email);

        service.setCategory(request.getCategory());
        service.setTitle(request.getTitle());
        service.setDescription(request.getDescription());
        service.setPrice(request.getPrice());
        service.setCity(request.getCity());
        service.setExperienceYears(request.getExperienceYears());
        service.setAvailable(request.getAvailable());

        return mapToResponse(serviceRepository.save(service));
    }

    public void delete(Long id, String email) {
        LocalService service = findService(id);
        checkOwner(service, email);
        serviceRepository.delete(service);
    }

    private LocalService findService(Long id) {
        return serviceRepository.findById(id)
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND, "Service not found"
                ));
    }

    private void checkOwner(LocalService service, String email) {
        if (!service.getProvider().getEmail().equals(email)) {
            throw new ResponseStatusException(
                    HttpStatus.FORBIDDEN,
                    "You cannot modify this service"
            );
        }
    }

    private ServiceResponse mapToResponse(LocalService service) {
        ServiceResponse response = new ServiceResponse();

        response.setId(service.getId());
        response.setProviderId(service.getProvider().getId());
        response.setProviderName(service.getProvider().getName());
        response.setCategory(service.getCategory());
        response.setTitle(service.getTitle());
        response.setDescription(service.getDescription());
        response.setPrice(service.getPrice());
        response.setCity(service.getCity());
        response.setExperienceYears(service.getExperienceYears());
        response.setAvailable(service.isAvailable());
        response.setCreatedAt(service.getCreatedAt());

        return response;
    }
}