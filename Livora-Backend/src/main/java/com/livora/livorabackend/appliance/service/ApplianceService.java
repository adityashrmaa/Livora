
package com.livora.livorabackend.appliance.service;

import com.livora.livorabackend.appliance.dto.*;
import com.livora.livorabackend.appliance.entity.*;
import com.livora.livorabackend.appliance.repository.ApplianceRepository;
import com.livora.livorabackend.repository.UserRepository;
import com.livora.livorabackend.entity.User;

import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.web.server.ResponseStatusException;

import java.util.List;

@Service
public class ApplianceService {

    private final ApplianceRepository applianceRepository;
    private final UserRepository userRepository;

    public ApplianceService(ApplianceRepository applianceRepository,
                            UserRepository userRepository) {
        this.applianceRepository = applianceRepository;
        this.userRepository = userRepository;
    }

    public ApplianceResponse create(CreateApplianceRequest request, String email) {

        User owner = userRepository.findByEmail(email)
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND, "User not found"));

        Appliance appliance = new Appliance();
        appliance.setOwner(owner);
        appliance.setCategory(request.getCategory());
        appliance.setTitle(request.getTitle());
        appliance.setDescription(request.getDescription());
        appliance.setMonthlyRent(request.getMonthlyRent());
        appliance.setSecurityDeposit(request.getSecurityDeposit());
        appliance.setCity(request.getCity());
        appliance.setCondition(request.getCondition());

        return toResponse(applianceRepository.save(appliance));
    }

    public List<ApplianceResponse> getAll() {
        return applianceRepository.findByAvailableTrue()
                .stream().map(this::toResponse).toList();
    }

    public List<ApplianceResponse> getMine(String email) {
        return applianceRepository.findByOwner_EmailIgnoreCase(email)
                .stream().map(this::toResponse).toList();
    }

    public ApplianceResponse getById(Long id) {
        return toResponse(findAppliance(id));
    }

    public List<ApplianceResponse> getByCategory(ApplianceCategory category) {
        return applianceRepository.findByCategoryAndAvailableTrue(category)
                .stream().map(this::toResponse).toList();
    }

    public List<ApplianceResponse> getByCity(String city) {
        return applianceRepository.findByCityIgnoreCase(city)
                .stream().filter(Appliance::isAvailable)
                .map(this::toResponse).toList();
    }

    public ApplianceResponse update(Long id, UpdateApplianceRequest request,
                                    String email) {

        Appliance appliance = findAppliance(id);
        checkOwner(appliance, email);

        appliance.setCategory(request.getCategory());
        appliance.setTitle(request.getTitle());
        appliance.setDescription(request.getDescription());
        appliance.setMonthlyRent(request.getMonthlyRent());
        appliance.setSecurityDeposit(request.getSecurityDeposit());
        appliance.setCity(request.getCity());
        appliance.setCondition(request.getCondition());
        appliance.setAvailable(request.getAvailable());

        return toResponse(applianceRepository.save(appliance));
    }

    public void delete(Long id, String email) {
        Appliance appliance = findAppliance(id);
        checkOwner(appliance, email);
        applianceRepository.delete(appliance);
    }

    private Appliance findAppliance(Long id) {
        return applianceRepository.findById(id)
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND, "Appliance not found"));
    }

    private void checkOwner(Appliance appliance, String email) {
        if (!appliance.getOwner().getEmail().equals(email)) {
            throw new ResponseStatusException(
                    HttpStatus.FORBIDDEN, "You cannot modify this appliance");
        }
    }

    private ApplianceResponse toResponse(Appliance appliance) {

        ApplianceResponse response = new ApplianceResponse();

        response.setId(appliance.getId());
        response.setOwnerId(appliance.getOwner().getId());
        response.setOwnerName(appliance.getOwner().getName());
        response.setCategory(appliance.getCategory());
        response.setTitle(appliance.getTitle());
        response.setDescription(appliance.getDescription());
        response.setMonthlyRent(appliance.getMonthlyRent());
        response.setSecurityDeposit(appliance.getSecurityDeposit());
        response.setCity(appliance.getCity());
        response.setCondition(appliance.getCondition());
        response.setAvailable(appliance.isAvailable());
        response.setCreatedAt(appliance.getCreatedAt());

        return response;
    }
}
