
package com.livora.livorabackend.appliance.controller;

import com.livora.livorabackend.appliance.dto.*;
import com.livora.livorabackend.appliance.entity.ApplianceCategory;
import com.livora.livorabackend.appliance.service.ApplianceService;

import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/appliances")
@CrossOrigin(origins = "http://localhost:5173")
public class ApplianceController {

    private final ApplianceService applianceService;

    public ApplianceController(ApplianceService applianceService) {
        this.applianceService = applianceService;
    }

    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    public ApplianceResponse create(
            @Valid @RequestBody CreateApplianceRequest request,
            Authentication authentication) {
        return applianceService.create(request, authentication.getName());
    }

    @GetMapping
    public List<ApplianceResponse> getAll() {
        return applianceService.getAll();
    }

    @GetMapping("/mine")
    public List<ApplianceResponse> getMine(Authentication authentication) {
        return applianceService.getMine(authentication.getName());
    }

    @GetMapping("/{id}")
    public ApplianceResponse getById(@PathVariable Long id) {
        return applianceService.getById(id);
    }

    @GetMapping("/category/{category}")
    public List<ApplianceResponse> getByCategory(
            @PathVariable ApplianceCategory category) {
        return applianceService.getByCategory(category);
    }

    @GetMapping("/city/{city}")
    public List<ApplianceResponse> getByCity(@PathVariable String city) {
        return applianceService.getByCity(city);
    }

    @PutMapping("/{id}")
    public ApplianceResponse update(
            @PathVariable Long id,
            @Valid @RequestBody UpdateApplianceRequest request,
            Authentication authentication) {
        return applianceService.update(id, request, authentication.getName());
    }

    @DeleteMapping("/{id}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void delete(
            @PathVariable Long id,
            Authentication authentication) {
        applianceService.delete(id, authentication.getName());
    }
}
