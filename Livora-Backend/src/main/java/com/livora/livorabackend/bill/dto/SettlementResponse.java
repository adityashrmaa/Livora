package com.livora.livorabackend.bill.dto;

import java.math.BigDecimal;

public class SettlementResponse {

    private String fromName;
    private String fromEmail;
    private String toName;
    private String toEmail;
    private BigDecimal amount;

    public SettlementResponse(
            String fromName,
            String fromEmail,
            String toName,
            String toEmail,
            BigDecimal amount
    ) {
        this.fromName = fromName;
        this.fromEmail = fromEmail;
        this.toName = toName;
        this.toEmail = toEmail;
        this.amount = amount;
    }

    public String getFromName() { return fromName; }
    public String getFromEmail() { return fromEmail; }
    public String getToName() { return toName; }
    public String getToEmail() { return toEmail; }
    public BigDecimal getAmount() { return amount; }
}