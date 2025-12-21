package com.spark.layersServer.controller;

import com.spark.layersServer.dto.BannerRequest;
import com.spark.layersServer.model.Banner;
import com.spark.layersServer.service.BannerService;
import jakarta.validation.Valid;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Optional;

@RestController
@RequestMapping("/api/banners")
public class BannerController {
    
    @Autowired
    private BannerService bannerService;
    
    @GetMapping
    public ResponseEntity<List<Banner>> getAllBanners() {
        List<Banner> banners = bannerService.getAllBanners();
        return ResponseEntity.ok(banners);
    }
    
    @GetMapping("/position/{position}")
    public ResponseEntity<List<Banner>> getBannersByPosition(@PathVariable String position) {
        List<Banner> banners = bannerService.getActiveBannersByPosition(position);
        return ResponseEntity.ok(banners);
    }
    
    @GetMapping("/{bannerId}")
    public ResponseEntity<Banner> getBannerById(@PathVariable Integer bannerId) {
        Optional<Banner> banner = bannerService.getBannerById(bannerId);
        return banner.map(ResponseEntity::ok)
                .orElse(ResponseEntity.notFound().build());
    }
    
    @PostMapping
    @PreAuthorize("hasRole('ROLE_ADMIN')")
    public ResponseEntity<?> createBanner(@Valid @RequestBody BannerRequest request) {
        try {
            Banner banner = bannerService.createBanner(request);
            return ResponseEntity.ok(banner);
        } catch (RuntimeException e) {
            return ResponseEntity.badRequest().body("Error: " + e.getMessage());
        }
    }
    
    @PutMapping("/{bannerId}")
    @PreAuthorize("hasRole('ROLE_ADMIN')")
    public ResponseEntity<?> updateBanner(@PathVariable Integer bannerId,
                                         @Valid @RequestBody BannerRequest request) {
        try {
            Banner banner = bannerService.updateBanner(bannerId, request);
            return ResponseEntity.ok(banner);
        } catch (RuntimeException e) {
            return ResponseEntity.badRequest().body("Error: " + e.getMessage());
        }
    }
    
    @DeleteMapping("/{bannerId}")
    @PreAuthorize("hasRole('ROLE_ADMIN')")
    public ResponseEntity<?> deleteBanner(@PathVariable Integer bannerId) {
        try {
            bannerService.deleteBanner(bannerId);
            return ResponseEntity.ok("Banner deleted successfully");
        } catch (RuntimeException e) {
            return ResponseEntity.badRequest().body("Error: " + e.getMessage());
        }
    }
}

