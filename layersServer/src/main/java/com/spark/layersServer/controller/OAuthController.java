package com.spark.layersServer.controller;

import com.spark.layersServer.config.JwtUtils;
import com.spark.layersServer.config.UserPrincipal;
import com.spark.layersServer.dto.JwtResponse;
import com.spark.layersServer.model.Customer;
import com.spark.layersServer.model.Role;
import com.spark.layersServer.model.User;
import com.spark.layersServer.repository.CustomerRepository;
import com.spark.layersServer.repository.RoleRepository;
import com.spark.layersServer.repository.UserRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.web.bind.annotation.*;

import java.util.HashSet;
import java.util.List;
import java.util.Set;
import java.util.stream.Collectors;

@RestController
@RequestMapping("/api/auth/oauth")
public class OAuthController {
    
    @Autowired
    private UserRepository userRepository;
    
    @Autowired
    private CustomerRepository customerRepository;
    
    @Autowired
    private RoleRepository roleRepository;
    
    @Autowired
    private PasswordEncoder passwordEncoder;
    
    @Autowired
    private JwtUtils jwtUtils;
    
    @PostMapping("/google")
    public ResponseEntity<?> googleLogin(@RequestBody GoogleOAuthRequest request) {
        try {
            // Verify Google token (simplified - in production, verify with Google)
            String email = request.getEmail();
            String name = request.getName();
            
            // Find or create user
            User user = userRepository.findByEmail(email)
                .orElseGet(() -> {
                    User newUser = new User();
                    newUser.setEmail(email);
                    newUser.setUsername(name != null ? name : email.split("@")[0]);
                    newUser.setPassword(passwordEncoder.encode(java.util.UUID.randomUUID().toString()));
                    
                    Set<Role> roles = new HashSet<>();
                    Role userRole = roleRepository.findByRoleName("USER")
                        .orElseThrow(() -> new RuntimeException("Role not found"));
                    roles.add(userRole);
                    newUser.setRoles(roles);
                    
                    User savedUser = userRepository.save(newUser);
                    
                    // Create customer
                    Customer customer = new Customer();
                    customer.setEmail(savedUser.getEmail());
                    customer.setName(savedUser.getUsername());
                    customerRepository.save(customer);
                    
                    return savedUser;
                });
            
            // Create authentication
            UserPrincipal userPrincipal = new UserPrincipal(
                user.getUserId(),
                user.getUsername(),
                user.getEmail(),
                user.getPassword(),
                user.getRoles().stream()
                    .map(r -> new org.springframework.security.core.authority.SimpleGrantedAuthority("ROLE_" + r.getRoleName()))
                    .collect(Collectors.toList())
            );
            
            Authentication authentication = new UsernamePasswordAuthenticationToken(
                userPrincipal, null, userPrincipal.getAuthorities());
            SecurityContextHolder.getContext().setAuthentication(authentication);
            
            String jwt = jwtUtils.generateJwtToken(authentication);
            List<String> roles = userPrincipal.getAuthorities().stream()
                .map(a -> a.getAuthority())
                .collect(Collectors.toList());
            
            return ResponseEntity.ok(new JwtResponse(jwt, "Bearer", user.getUserId(),
                user.getUsername(), user.getEmail(), roles));
        } catch (Exception e) {
            return ResponseEntity.badRequest().body("Error: " + e.getMessage());
        }
    }
    
    public static class GoogleOAuthRequest {
        private String email;
        private String name;
        private String idToken;
        
        public String getEmail() { return email; }
        public void setEmail(String email) { this.email = email; }
        public String getName() { return name; }
        public void setName(String name) { this.name = name; }
        public String getIdToken() { return idToken; }
        public void setIdToken(String idToken) { this.idToken = idToken; }
    }
}

