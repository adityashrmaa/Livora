
package com.livora.livorabackend.property.repository;

import com.livora.livorabackend.property.entity.Property;
import com.livora.livorabackend.property.entity.PropertyCategory;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface PropertyRepository extends JpaRepository<Property, Long> {

    List<Property> findByCategory(PropertyCategory category);

    List<Property> findByCityIgnoreCase(String city);

    List<Property> findByCategoryAndCityIgnoreCase(
            PropertyCategory category, String city
    );

    List<Property> findByAvailableTrue();

    List<Property> findByCategoryAndAvailableTrue(PropertyCategory category);
}
