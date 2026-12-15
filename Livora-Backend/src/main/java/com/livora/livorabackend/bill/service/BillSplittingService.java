package com.livora.livorabackend.bill.service;

import com.livora.livorabackend.bill.dto.*;
import com.livora.livorabackend.bill.entity.*;
import com.livora.livorabackend.bill.repository.*;
import com.livora.livorabackend.entity.User;
import com.livora.livorabackend.repository.UserRepository;

import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

import java.math.BigDecimal;
import java.math.RoundingMode;
import java.util.*;

@Service
@Transactional
public class BillSplittingService {

    private final BillGroupRepository groupRepository;
    private final BillExpenseRepository expenseRepository;
    private final ExpenseSplitRepository splitRepository;
    private final UserRepository userRepository;

    public BillSplittingService(
            BillGroupRepository groupRepository,
            BillExpenseRepository expenseRepository,
            ExpenseSplitRepository splitRepository,
            UserRepository userRepository
    ) {
        this.groupRepository = groupRepository;
        this.expenseRepository = expenseRepository;
        this.splitRepository = splitRepository;
        this.userRepository = userRepository;
    }

    // CREATE GROUP

    public BillGroupResponse createGroup(
            CreateBillGroupRequest request,
            String email
    ) {
        User creator = getUser(email);

        BillGroup group = new BillGroup();
        group.setName(request.getName());
        group.setDescription(request.getDescription());
        group.setCreatedBy(creator);
        group.getMembers().add(creator);

        return mapGroup(groupRepository.save(group));
    }

    // GET GROUPS FOR LOGGED-IN USER

    @Transactional(readOnly = true)
    public List<BillGroupResponse> getMyGroups(String email) {
        User user = getUser(email);

        return groupRepository.findAll()
                .stream()
                .filter(group -> isMember(group, user))
                .map(this::mapGroup)
                .toList();
    }

    // ADD MEMBER

    public BillGroupResponse addMember(
            Long groupId,
            AddGroupMemberRequest request,
            String email
    ) {
        BillGroup group = getGroup(groupId);

        if (!group.getCreatedBy().getEmail().equals(email)) {
            throw new ResponseStatusException(
                    HttpStatus.FORBIDDEN,
                    "Only the group creator can add members"
            );
        }

        User member = getUser(request.getEmail());

        if (isMember(group, member)) {
            throw new ResponseStatusException(
                    HttpStatus.CONFLICT,
                    "User is already a group member"
            );
        }

        group.getMembers().add(member);

        return mapGroup(groupRepository.save(group));
    }

    // ADD EXPENSE AND SPLIT EQUALLY

    public ExpenseResponse addExpense(
            Long groupId,
            CreateExpenseRequest request,
            String email
    ) {
        BillGroup group = getGroup(groupId);
        User payer = getUser(email);

        requireMember(group, payer);

        List<User> members = group.getMembers()
                .stream()
                .sorted(Comparator.comparing(User::getId))
                .toList();

        BigDecimal amount = request.getAmount()
                .setScale(2, RoundingMode.HALF_UP);

        BigDecimal baseShare = amount.divide(
                BigDecimal.valueOf(members.size()),
                2,
                RoundingMode.DOWN
        );

        int extraPaise = amount.subtract(
                baseShare.multiply(BigDecimal.valueOf(members.size()))
        ).movePointRight(2).intValueExact();

        BillExpense expense = new BillExpense();
        expense.setBillGroup(group);
        expense.setPaidBy(payer);
        expense.setDescription(request.getDescription());
        expense.setAmount(amount);

        expense = expenseRepository.save(expense);

        for (int i = 0; i < members.size(); i++) {
            BigDecimal share = baseShare;

            if (i < extraPaise) {
                share = share.add(new BigDecimal("0.01"));
            }

            ExpenseSplit split = new ExpenseSplit();
            split.setExpense(expense);
            split.setUser(members.get(i));
            split.setShareAmount(share);

            splitRepository.save(split);
        }

        return mapExpense(expense);
    }

    // GET EXPENSE HISTORY

    @Transactional(readOnly = true)
    public List<ExpenseResponse> getExpenses(
            Long groupId,
            String email
    ) {
        BillGroup group = getGroup(groupId);
        requireMember(group, getUser(email));

        return expenseRepository
                .findByBillGroup_IdOrderByCreatedAtDesc(groupId)
                .stream()
                .map(this::mapExpense)
                .toList();
    }

    // CALCULATE MEMBER BALANCES

    @Transactional(readOnly = true)
    public List<MemberBalanceResponse> getBalances(
            Long groupId,
            String email
    ) {
        BillGroup group = getGroup(groupId);
        requireMember(group, getUser(email));

        Map<Long, BigDecimal> balances = new HashMap<>();

        for (User member : group.getMembers()) {
            balances.put(member.getId(), BigDecimal.ZERO);
        }

        List<BillExpense> expenses =
                expenseRepository.findByBillGroup_IdOrderByCreatedAtDesc(groupId);

        for (BillExpense expense : expenses) {

            Long payerId = expense.getPaidBy().getId();

            balances.merge(
                    payerId,
                    expense.getAmount(),
                    BigDecimal::add
            );
        }

        List<ExpenseSplit> splits =
                splitRepository.findByExpense_BillGroup_Id(groupId);

        for (ExpenseSplit split : splits) {

            Long userId = split.getUser().getId();

            balances.merge(
                    userId,
                    split.getShareAmount().negate(),
                    BigDecimal::add
            );
        }

        return group.getMembers()
                .stream()
                .map(member -> new MemberBalanceResponse(
                        member.getName(),
                        member.getEmail(),
                        balances.get(member.getId())
                                .setScale(2, RoundingMode.HALF_UP)
                ))
                .sorted(Comparator.comparing(MemberBalanceResponse::getName))
                .toList();
    }

    // CALCULATE WHO OWES WHOM

    @Transactional(readOnly = true)
    public List<SettlementResponse> getSettlements(
            Long groupId,
            String email
    ) {
        List<MemberBalanceResponse> balances =
                getBalances(groupId, email);

        List<SettlementResponse> settlements = new ArrayList<>();

        List<MemberBalanceResponse> debtors = new ArrayList<>();
        List<MemberBalanceResponse> creditors = new ArrayList<>();

        for (MemberBalanceResponse member : balances) {

            if (member.getBalance().compareTo(BigDecimal.ZERO) < 0) {
                debtors.add(member);
            } else if (member.getBalance().compareTo(BigDecimal.ZERO) > 0) {
                creditors.add(member);
            }
        }

        int debtorIndex = 0;
        int creditorIndex = 0;

        while (debtorIndex < debtors.size()
                && creditorIndex < creditors.size()) {

            MemberBalanceResponse debtor = debtors.get(debtorIndex);
            MemberBalanceResponse creditor = creditors.get(creditorIndex);

            BigDecimal owed = debtor.getBalance().abs();
            BigDecimal receivable = creditor.getBalance();

            BigDecimal payment = owed.min(receivable)
                    .setScale(2, RoundingMode.HALF_UP);

            settlements.add(new SettlementResponse(
                    debtor.getName(),
                    debtor.getEmail(),
                    creditor.getName(),
                    creditor.getEmail(),
                    payment
            ));

            debtor = new MemberBalanceResponse(
                    debtor.getName(),
                    debtor.getEmail(),
                    debtor.getBalance().add(payment)
            );

            creditor = new MemberBalanceResponse(
                    creditor.getName(),
                    creditor.getEmail(),
                    creditor.getBalance().subtract(payment)
            );

            debtors.set(debtorIndex, debtor);
            creditors.set(creditorIndex, creditor);

            if (debtor.getBalance().compareTo(BigDecimal.ZERO) == 0) {
                debtorIndex++;
            }

            if (creditor.getBalance().compareTo(BigDecimal.ZERO) == 0) {
                creditorIndex++;
            }
        }

        return settlements;
    }

    // HELPER METHODS

    private User getUser(String email) {
        return userRepository.findByEmail(email)
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND,
                        "User not found"
                ));
    }

    private BillGroup getGroup(Long id) {
        return groupRepository.findById(id)
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND,
                        "Bill group not found"
                ));
    }

    private boolean isMember(BillGroup group, User user) {
        return group.getMembers()
                .stream()
                .anyMatch(member -> member.getId().equals(user.getId()));
    }

    private void requireMember(BillGroup group, User user) {
        if (!isMember(group, user)) {
            throw new ResponseStatusException(
                    HttpStatus.FORBIDDEN,
                    "You are not a member of this group"
            );
        }
    }

    private BillGroupResponse mapGroup(BillGroup group) {
        BillGroupResponse response = new BillGroupResponse();

        response.setId(group.getId());
        response.setName(group.getName());
        response.setDescription(group.getDescription());
        response.setCreatedBy(group.getCreatedBy().getName());

        response.setMembers(
                group.getMembers()
                        .stream()
                        .map(User::getEmail)
                        .sorted()
                        .toList()
        );

        response.setCreatedAt(group.getCreatedAt());

        return response;
    }

    private ExpenseResponse mapExpense(BillExpense expense) {
        ExpenseResponse response = new ExpenseResponse();

        response.setId(expense.getId());
        response.setDescription(expense.getDescription());
        response.setAmount(expense.getAmount());
        response.setPaidBy(expense.getPaidBy().getName());
        response.setCreatedAt(expense.getCreatedAt());

        return response;
    }
}