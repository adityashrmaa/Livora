
package com.livora.livorabackend.property.controller;

import com.livora.livorabackend.property.dto.CreatePropertyRequest;
import com.livora.livorabackend.property.dto.UpdatePropertyRequest;
import com.livora.livorabackend.property.dto.PropertyResponse;
import com.livora.livorabackend.property.entity.PropertyCategory;
import com.livora.livorabackend.property.service.PropertyService;

import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/properties")
@CrossOrigin(origins = "http://localhost:5173")
public class PropertyController {

    private final PropertyService propertyService;

    public PropertyController(PropertyService propertyService) {
        this.propertyService = propertyService;
    }

    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    public PropertyResponse create(
            @Valid @RequestBody CreatePropertyRequest request,
            Authentication authentication) {
        return propertyService.create(request, authentication.getName());
    }

    @GetMapping
    public List<PropertyResponse> getAll() {
        return propertyService.getAll();
    }

    @GetMapping("/{id}")
    public PropertyResponse getById(@PathVariable Long id) {
        return propertyService.getById(id);
    }

    @GetMapping("/category/{category}")
    public List<PropertyResponse> getByCategory(
            @PathVariable PropertyCategory category) {
        return propertyService.getByCategory(category);
    }

    @PutMapping("/{id}")
    public PropertyResponse update(
            @PathVariable Long id,
            @Valid @RequestBody UpdatePropertyRequest request,
            Authentication authentication) {
        return propertyService.update(id, request, authentication.getName());
    }

    @DeleteMapping("/{id}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void delete(
            @PathVariable Long id,
            Authentication authentication) {
        propertyService.delete(id, authentication.getName());
    }
}
