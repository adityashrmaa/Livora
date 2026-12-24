package com.livora.livorabackend.localservice.controller;

import com.livora.livorabackend.localservice.dto.*;
import com.livora.livorabackend.localservice.entity.ServiceCategory;
import com.livora.livorabackend.localservice.service.LocalServiceService;

import jakarta.validation.Valid;

import org.springframework.http.HttpStatus;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/services")
@CrossOrigin(origins = "http://localhost:5173")
public class LocalServiceController {

    private final LocalServiceService service;

    public LocalServiceController(LocalServiceService service) {
        this.service = service;
    }

    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    public ServiceResponse create(
            @Valid @RequestBody CreateServiceRequest request,
            Authentication authentication
    ) {
        return service.create(request, authentication.getName());
    }

    @GetMapping
    public List<ServiceResponse> getAll() {
        return service.getAll();
    }

    @GetMapping("/mine")
    public List<ServiceResponse> getMine(Authentication authentication) {
        return service.getMine(authentication.getName());
    }

    @GetMapping("/{id}")
    public ServiceResponse getById(@PathVariable Long id) {
        return service.getById(id);
    }

    @GetMapping("/category/{category}")
    public List<ServiceResponse> getByCategory(
            @PathVariable ServiceCategory category
    ) {
        return service.getByCategory(category);
    }

    @GetMapping("/city/{city}")
    public List<ServiceResponse> getByCity(
            @PathVariable String city
    ) {
        return service.getByCity(city);
    }

    @GetMapping("/search")
    public List<ServiceResponse> search(
            @RequestParam ServiceCategory category,
            @RequestParam String city
    ) {
        return service.getByCategoryAndCity(category, city);
    }

    @PutMapping("/{id}")
    public ServiceResponse update(
            @PathVariable Long id,
            @Valid @RequestBody UpdateServiceRequest request,
            Authentication authentication
    ) {
        return service.update(id, request, authentication.getName());
    }

    @DeleteMapping("/{id}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void delete(
            @PathVariable Long id,
            Authentication authentication
    ) {
        service.delete(id, authentication.getName());
    }
}