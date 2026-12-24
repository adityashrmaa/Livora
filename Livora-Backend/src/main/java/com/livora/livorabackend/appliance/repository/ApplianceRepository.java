
package com.livora.livorabackend.appliance.repository;

import com.livora.livorabackend.appliance.entity.Appliance;
import com.livora.livorabackend.appliance.entity.ApplianceCategory;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface ApplianceRepository extends JpaRepository<Appliance, Long> {

    List<Appliance> findByCategory(ApplianceCategory category);

    List<Appliance> findByCityIgnoreCase(String city);

    List<Appliance> findByCategoryAndCityIgnoreCase(
            ApplianceCategory category, String city);

    List<Appliance> findByAvailableTrue();

    List<Appliance> findByOwner_EmailIgnoreCase(String email);

    List<Appliance> findByCategoryAndAvailableTrue(
            ApplianceCategory category);
}
