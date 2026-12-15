package com.livora.livorabackend.bill.dto;

import java.math.BigDecimal;

public class MemberBalanceResponse {

    private String name;
    private String email;
    private BigDecimal balance;

    public MemberBalanceResponse(String name, String email, BigDecimal balance) {
        this.name = name;
        this.email = email;
        this.balance = balance;
    }

    public String getName() { return name; }
    public String getEmail() { return email; }
    public BigDecimal getBalance() { return balance; }
}