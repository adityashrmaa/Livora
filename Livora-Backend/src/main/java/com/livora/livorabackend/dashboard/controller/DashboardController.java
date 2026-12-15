package com.livora.livorabackend.dashboard.controller;

import com.livora.livorabackend.dashboard.dto.*;
import com.livora.livorabackend.dashboard.service.DashboardService;

import lombok.RequiredArgsConstructor;

import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/dashboard")
@RequiredArgsConstructor
public class DashboardController {

    private final DashboardService dashboardService;

    @GetMapping("/user")
    public ResponseEntity<UserDashboardResponse> getUserDashboard(
            Authentication authentication) {

        return ResponseEntity.ok(
                dashboardService.getUserDashboard(authentication.getName()));
    }

    @GetMapping("/provider")
    public ResponseEntity<ProviderDashboardResponse> getProviderDashboard(
            Authentication authentication) {

        return ResponseEntity.ok(
                dashboardService.getProviderDashboard(authentication.getName()));
    }
}