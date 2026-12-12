
package com.livora.livorabackend.appliance.dto;

import com.livora.livorabackend.appliance.entity.ApplianceCategory;
import com.livora.livorabackend.appliance.entity.ApplianceCondition;

import java.math.BigDecimal;
import java.time.LocalDateTime;

public class ApplianceResponse {

    private Long id;
    private Long ownerId;
    private String ownerName;
    private ApplianceCategory category;
    private String title;
    private String description;
    private BigDecimal monthlyRent;
    private BigDecimal securityDeposit;
    private String city;
    private ApplianceCondition condition;
    private boolean available;
    private LocalDateTime createdAt;

    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }

    public Long getOwnerId() { return ownerId; }
    public void setOwnerId(Long ownerId) { this.ownerId = ownerId; }

    public String getOwnerName() { return ownerName; }
    public void setOwnerName(String ownerName) { this.ownerName = ownerName; }

    public ApplianceCategory getCategory() { return category; }
    public void setCategory(ApplianceCategory category) { this.category = category; }

    public String getTitle() { return title; }
    public void setTitle(String title) { this.title = title; }

    public String getDescription() { return description; }
    public void setDescription(String description) { this.description = description; }

    public BigDecimal getMonthlyRent() { return monthlyRent; }
    public void setMonthlyRent(BigDecimal monthlyRent) { this.monthlyRent = monthlyRent; }

    public BigDecimal getSecurityDeposit() { return securityDeposit; }
    public void setSecurityDeposit(BigDecimal securityDeposit) { this.securityDeposit = securityDeposit; }

    public String getCity() { return city; }
    public void setCity(String city) { this.city = city; }

    public ApplianceCondition getCondition() { return condition; }
    public void setCondition(ApplianceCondition condition) { this.condition = condition; }

    public boolean isAvailable() { return available; }
    public void setAvailable(boolean available) { this.available = available; }

    public LocalDateTime getCreatedAt() { return createdAt; }
    public void setCreatedAt(LocalDateTime createdAt) { this.createdAt = createdAt; }
}
