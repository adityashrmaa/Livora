package com.livora.livorabackend.bill.repository;

import com.livora.livorabackend.bill.entity.ExpenseSplit;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface ExpenseSplitRepository extends JpaRepository<ExpenseSplit, Long> {

    List<ExpenseSplit> findByExpense_BillGroup_Id(Long groupId);
}