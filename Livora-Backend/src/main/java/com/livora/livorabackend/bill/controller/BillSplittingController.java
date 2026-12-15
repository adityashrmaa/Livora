package com.livora.livorabackend.bill.controller;

import com.livora.livorabackend.bill.dto.*;
import com.livora.livorabackend.bill.service.BillSplittingService;

import jakarta.validation.Valid;

import org.springframework.http.HttpStatus;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/bill-groups")
@CrossOrigin(origins = "http://localhost:5173")
public class BillSplittingController {

    private final BillSplittingService billService;

    public BillSplittingController(BillSplittingService billService) {
        this.billService = billService;
    }

    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    public BillGroupResponse createGroup(
            @Valid @RequestBody CreateBillGroupRequest request,
            Authentication authentication
    ) {
        return billService.createGroup(
                request,
                authentication.getName()
        );
    }

    @GetMapping
    public List<BillGroupResponse> getMyGroups(
            Authentication authentication
    ) {
        return billService.getMyGroups(authentication.getName());
    }

    @PostMapping("/{groupId}/members")
    public BillGroupResponse addMember(
            @PathVariable Long groupId,
            @Valid @RequestBody AddGroupMemberRequest request,
            Authentication authentication
    ) {
        return billService.addMember(
                groupId,
                request,
                authentication.getName()
        );
    }

    @PostMapping("/{groupId}/expenses")
    @ResponseStatus(HttpStatus.CREATED)
    public ExpenseResponse addExpense(
            @PathVariable Long groupId,
            @Valid @RequestBody CreateExpenseRequest request,
            Authentication authentication
    ) {
        return billService.addExpense(
                groupId,
                request,
                authentication.getName()
        );
    }

    @GetMapping("/{groupId}/expenses")
    public List<ExpenseResponse> getExpenses(
            @PathVariable Long groupId,
            Authentication authentication
    ) {
        return billService.getExpenses(
                groupId,
                authentication.getName()
        );
    }

    @GetMapping("/{groupId}/balances")
    public List<MemberBalanceResponse> getBalances(
            @PathVariable Long groupId,
            Authentication authentication
    ) {
        return billService.getBalances(
                groupId,
                authentication.getName()
        );
    }

    @GetMapping("/{groupId}/settlements")
    public List<SettlementResponse> getSettlements(
            @PathVariable Long groupId,
            Authentication authentication
    ) {
        return billService.getSettlements(
                groupId,
                authentication.getName()
        );
    }
}