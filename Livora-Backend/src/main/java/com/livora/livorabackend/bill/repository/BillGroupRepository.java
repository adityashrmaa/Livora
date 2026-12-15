package com.livora.livorabackend.bill.repository;

import com.livora.livorabackend.bill.entity.BillGroup;
import org.springframework.data.jpa.repository.JpaRepository;

public interface BillGroupRepository extends JpaRepository<BillGroup, Long> {
}