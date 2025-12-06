package com.spark.layersServer.controller;

import com.spark.layersServer.config.UserPrincipal;
import com.spark.layersServer.model.Address;
import com.spark.layersServer.model.Customer;
import com.spark.layersServer.repository.AddressRepository;
import com.spark.layersServer.repository.CustomerRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Optional;

@RestController
@RequestMapping("/api/addresses")
public class AddressController {
    
    @Autowired
    private AddressRepository addressRepository;
    
    @Autowired
    private CustomerRepository customerRepository;
    
    private Customer getCurrentCustomer() {
        UserPrincipal userPrincipal = (UserPrincipal) SecurityContextHolder.getContext()
            .getAuthentication().getPrincipal();
        
        return customerRepository.findByEmail(userPrincipal.getEmail())
            .orElseGet(() -> {
                Customer customer = new Customer();
                customer.setEmail(userPrincipal.getEmail());
                customer.setName(userPrincipal.getUsername());
                return customerRepository.save(customer);
            });
    }
    
    @PostMapping
    public ResponseEntity<?> createAddress(@RequestBody Address addressData) {
        try {
            Customer customer = getCurrentCustomer();
            Address address = new Address();
            address.setCustomer(customer);
            address.setAddressLine1(addressData.getAddressLine1());
            address.setAddressLine2(addressData.getAddressLine2());
            address.setCity(addressData.getCity());
            address.setState(addressData.getState());
            address.setPincode(addressData.getPincode());
            address.setCountry(addressData.getCountry() != null ? addressData.getCountry() : "India");
            address.setIsDefault(addressData.getIsDefault() != null ? addressData.getIsDefault() : true);
            
            address = addressRepository.save(address);
            return ResponseEntity.ok(address);
        } catch (Exception e) {
            return ResponseEntity.badRequest().body("Error: " + e.getMessage());
        }
    }
    
    @GetMapping
    public ResponseEntity<List<Address>> getAddresses() {
        Customer customer = getCurrentCustomer();
        List<Address> addresses = addressRepository.findByCustomerCustomerId(customer.getCustomerId());
        return ResponseEntity.ok(addresses);
    }
    
    @PutMapping("/{addressId}")
    public ResponseEntity<?> updateAddress(@PathVariable Integer addressId, @RequestBody Address addressData) {
        try {
            Optional<Address> addressOpt = addressRepository.findById(addressId);
            if (addressOpt.isEmpty()) {
                return ResponseEntity.notFound().build();
            }
            
            Address address = addressOpt.get();
            address.setAddressLine1(addressData.getAddressLine1());
            address.setAddressLine2(addressData.getAddressLine2());
            address.setCity(addressData.getCity());
            address.setState(addressData.getState());
            address.setPincode(addressData.getPincode());
            address.setCountry(addressData.getCountry());
            address.setIsDefault(addressData.getIsDefault());
            
            address = addressRepository.save(address);
            return ResponseEntity.ok(address);
        } catch (Exception e) {
            return ResponseEntity.badRequest().body("Error: " + e.getMessage());
        }
    }
    
    @DeleteMapping("/{addressId}")
    public ResponseEntity<?> deleteAddress(@PathVariable Integer addressId) {
        try {
            addressRepository.deleteById(addressId);
            return ResponseEntity.ok("Address deleted successfully");
        } catch (Exception e) {
            return ResponseEntity.badRequest().body("Error: " + e.getMessage());
        }
    }
}

