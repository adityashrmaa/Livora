package com.livora.livorabackend.localservice.repository;

import com.livora.livorabackend.localservice.entity.LocalService;
import com.livora.livorabackend.localservice.entity.ServiceCategory;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface LocalServiceRepository
        extends JpaRepository<LocalService, Long> {

    List<LocalService> findByAvailableTrue();

    List<LocalService> findByProvider_EmailIgnoreCase(String email);

    List<LocalService> findByCategoryAndAvailableTrue(
            ServiceCategory category
    );

    List<LocalService> findByCityIgnoreCaseAndAvailableTrue(
            String city
    );

    List<LocalService> findByCategoryAndCityIgnoreCaseAndAvailableTrue(
            ServiceCategory category,
            String city
    );
}