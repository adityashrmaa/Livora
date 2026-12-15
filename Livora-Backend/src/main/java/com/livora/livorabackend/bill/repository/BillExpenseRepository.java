package com.livora.livorabackend.bill.repository;

import com.livora.livorabackend.bill.entity.BillExpense;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface BillExpenseRepository extends JpaRepository<BillExpense, Long> {

    List<BillExpense> findByBillGroup_IdOrderByCreatedAtDesc(Long groupId);
}