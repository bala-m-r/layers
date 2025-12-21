package com.spark.layersServer.repository;

import com.spark.layersServer.model.Banner;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.time.LocalDateTime;
import java.util.List;

@Repository
public interface BannerRepository extends JpaRepository<Banner, Integer> {
    List<Banner> findByPositionAndIsActiveTrue(String position);
    List<Banner> findByIsActiveTrueAndValidFromBeforeAndValidUntilAfter(
        LocalDateTime now1, LocalDateTime now2);
    List<Banner> findByPositionAndIsActiveTrueAndValidFromBeforeAndValidUntilAfterOrderByDisplayOrderAsc(
        String position, LocalDateTime now1, LocalDateTime now2);
}

