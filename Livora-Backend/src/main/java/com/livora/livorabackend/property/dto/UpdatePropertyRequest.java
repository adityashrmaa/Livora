package com.livora.livorabackend.property.dto;

import com.livora.livorabackend.property.entity.FurnishingStatus;
import com.livora.livorabackend.property.entity.PropertyCategory;
import jakarta.validation.constraints.*;
import java.math.BigDecimal;

public class UpdatePropertyRequest {

    @NotNull
    private PropertyCategory category;

    @NotBlank
    private String title;

    private String description;

    @NotNull
    @DecimalMin("0.0")
    private BigDecimal rent;

    @DecimalMin("0.0")
    private BigDecimal securityDeposit;

    @NotBlank
    private String address;

    @NotBlank
    private String city;

    private FurnishingStatus furnishingStatus;

    @NotNull
    private Boolean available;

    public PropertyCategory getCategory() { return category; }
    public void setCategory(PropertyCategory category) { this.category = category; }

    public String getTitle() { return title; }
    public void setTitle(String title) { this.title = title; }

    public String getDescription() { return description; }
    public void setDescription(String description) { this.description = description; }

    public BigDecimal getRent() { return rent; }
    public void setRent(BigDecimal rent) { this.rent = rent; }

    public BigDecimal getSecurityDeposit() { return securityDeposit; }
    public void setSecurityDeposit(BigDecimal securityDeposit) { this.securityDeposit = securityDeposit; }

    public String getAddress() { return address; }
    public void setAddress(String address) { this.address = address; }

    public String getCity() { return city; }
    public void setCity(String city) { this.city = city; }

    public FurnishingStatus getFurnishingStatus() { return furnishingStatus; }
    public void setFurnishingStatus(FurnishingStatus furnishingStatus) { this.furnishingStatus = furnishingStatus; }

    public Boolean getAvailable() { return available; }
    public void setAvailable(Boolean available) { this.available = available; }
}