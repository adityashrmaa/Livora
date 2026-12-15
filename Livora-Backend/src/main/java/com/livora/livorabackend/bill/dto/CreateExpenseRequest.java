package com.livora.livorabackend.bill.dto;

import jakarta.validation.constraints.*;
import java.math.BigDecimal;

public class CreateExpenseRequest {

    @NotBlank
    private String description;

    @NotNull
    @DecimalMin("0.01")
    private BigDecimal amount;

    public String getDescription() { return description; }
    public void setDescription(String description) { this.description = description; }

    public BigDecimal getAmount() { return amount; }
    public void setAmount(BigDecimal amount) { this.amount = amount; }
}