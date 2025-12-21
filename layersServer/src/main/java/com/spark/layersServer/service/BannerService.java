package com.spark.layersServer.service;

import com.spark.layersServer.dto.BannerRequest;
import com.spark.layersServer.model.Banner;
import com.spark.layersServer.repository.BannerRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.util.List;
import java.util.Optional;

@Service
public class BannerService {
    
    @Autowired
    private BannerRepository bannerRepository;
    
    @Transactional(readOnly = true)
    public List<Banner> getAllBanners() {
        return bannerRepository.findAll();
    }
    
    @Transactional(readOnly = true)
    public List<Banner> getActiveBannersByPosition(String position) {
        LocalDateTime now = LocalDateTime.now();
        return bannerRepository.findByPositionAndIsActiveTrueAndValidFromBeforeAndValidUntilAfterOrderByDisplayOrderAsc(
            position, now, now);
    }
    
    @Transactional(readOnly = true)
    public Optional<Banner> getBannerById(Integer bannerId) {
        return bannerRepository.findById(bannerId);
    }
    
    @Transactional
    public Banner createBanner(BannerRequest request) {
        Banner banner = new Banner();
        banner.setTitle(request.getTitle());
        banner.setDescription(request.getDescription());
        banner.setImageUrl(request.getImageUrl());
        banner.setLinkUrl(request.getLinkUrl());
        banner.setPosition(request.getPosition());
        banner.setDisplayOrder(request.getDisplayOrder() != null ? request.getDisplayOrder() : 0);
        banner.setIsActive(request.getIsActive() != null ? request.getIsActive() : true);
        banner.setValidFrom(request.getValidFrom());
        banner.setValidUntil(request.getValidUntil());
        
        return bannerRepository.save(banner);
    }
    
    @Transactional
    public Banner updateBanner(Integer bannerId, BannerRequest request) {
        Banner banner = bannerRepository.findById(bannerId)
            .orElseThrow(() -> new RuntimeException("Banner not found"));
        
        if (request.getTitle() != null) {
            banner.setTitle(request.getTitle());
        }
        if (request.getDescription() != null) {
            banner.setDescription(request.getDescription());
        }
        if (request.getImageUrl() != null) {
            banner.setImageUrl(request.getImageUrl());
        }
        if (request.getLinkUrl() != null) {
            banner.setLinkUrl(request.getLinkUrl());
        }
        if (request.getPosition() != null) {
            banner.setPosition(request.getPosition());
        }
        if (request.getDisplayOrder() != null) {
            banner.setDisplayOrder(request.getDisplayOrder());
        }
        if (request.getIsActive() != null) {
            banner.setIsActive(request.getIsActive());
        }
        if (request.getValidFrom() != null) {
            banner.setValidFrom(request.getValidFrom());
        }
        if (request.getValidUntil() != null) {
            banner.setValidUntil(request.getValidUntil());
        }
        
        return bannerRepository.save(banner);
    }
    
    @Transactional
    public void deleteBanner(Integer bannerId) {
        Banner banner = bannerRepository.findById(bannerId)
            .orElseThrow(() -> new RuntimeException("Banner not found"));
        bannerRepository.delete(banner);
    }
}

