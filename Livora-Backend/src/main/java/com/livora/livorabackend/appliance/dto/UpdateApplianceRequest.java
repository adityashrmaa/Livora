
package com.livora.livorabackend.appliance.dto;

import com.livora.livorabackend.appliance.entity.ApplianceCategory;
import com.livora.livorabackend.appliance.entity.ApplianceCondition;
import jakarta.validation.constraints.DecimalMin;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;

import java.math.BigDecimal;

public class UpdateApplianceRequest {

    @NotNull
    private ApplianceCategory category;

    @NotBlank
    private String title;

    private String description;

    @NotNull
    @DecimalMin("0.0")
    private BigDecimal monthlyRent;

    @DecimalMin("0.0")
    private BigDecimal securityDeposit;

    @NotBlank
    private String city;

    @NotNull
    private ApplianceCondition condition;

    @NotNull
    private Boolean available;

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

    public Boolean getAvailable() { return available; }
    public void setAvailable(Boolean available) { this.available = available; }
}
