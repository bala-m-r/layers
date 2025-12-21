package com.spark.layersServer.service;

import com.spark.layersServer.config.JwtUtils;
import com.spark.layersServer.config.UserDetailsServiceImpl;
import com.spark.layersServer.config.UserPrincipal;
import com.spark.layersServer.dto.JwtResponse;
import com.spark.layersServer.dto.LoginRequest;
import com.spark.layersServer.dto.SignupRequest;
import com.spark.layersServer.model.Customer;
import com.spark.layersServer.model.Role;
import com.spark.layersServer.model.User;
import com.spark.layersServer.repository.CustomerRepository;
import com.spark.layersServer.repository.RoleRepository;
import com.spark.layersServer.repository.UserRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.GrantedAuthority;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.HashSet;
import java.util.List;
import java.util.Set;
import java.util.stream.Collectors;

@Service
public class AuthService {
    
    @Autowired
    AuthenticationManager authenticationManager;
    
    @Autowired
    UserRepository userRepository;
    
    @Autowired
    RoleRepository roleRepository;
    
    @Autowired
    PasswordEncoder encoder;
    
    @Autowired
    JwtUtils jwtUtils;
    
    @Autowired
    UserDetailsServiceImpl userDetailsService;
    
    @Autowired
    CustomerRepository customerRepository;
    
    @Autowired(required = false)
    private com.spark.layersServer.service.EmailService emailService;
    
    public JwtResponse authenticateUser(LoginRequest loginRequest) {
        UserPrincipal userPrincipal = null;
        
        // Try username first, then email
        try {
            userPrincipal = (UserPrincipal) userDetailsService.loadUserByUsername(loginRequest.getUsernameOrEmail());
        } catch (Exception e) {
            try {
                userPrincipal = (UserPrincipal) userDetailsService.loadUserByEmail(loginRequest.getUsernameOrEmail());
            } catch (Exception ex) {
                throw new RuntimeException("Invalid username/email or password");
            }
        }
        
        if (userPrincipal == null) {
            throw new RuntimeException("Invalid username/email or password");
        }
        
        Authentication authentication = authenticationManager.authenticate(
            new UsernamePasswordAuthenticationToken(userPrincipal.getUsername(), loginRequest.getPassword())
        );
        
        SecurityContextHolder.getContext().setAuthentication(authentication);
        String jwt = jwtUtils.generateJwtToken(authentication);
        
        UserPrincipal userDetails = (UserPrincipal) authentication.getPrincipal();
        List<String> roles = null;
        if (userDetails != null) {
            roles = userDetails.getAuthorities().stream()
                .map(GrantedAuthority::getAuthority)
                .collect(Collectors.toList());
        }

        assert userDetails != null;
        return new JwtResponse(jwt, "Bearer", userDetails.getId(), userDetails.getUsername(),
                              userDetails.getEmail(), roles);
    }
    
    @Transactional
    public User registerUser(SignupRequest signUpRequest) {
        if (userRepository.existsByUsername(signUpRequest.getUsername())) {
            throw new RuntimeException("Error: Username is already taken!");
        }
        
        if (userRepository.existsByEmail(signUpRequest.getEmail())) {
            throw new RuntimeException("Error: Email is already in use!");
        }
        
        User user = new User();
        user.setUsername(signUpRequest.getUsername());
        user.setEmail(signUpRequest.getEmail());
        user.setPassword(encoder.encode(signUpRequest.getPassword()));
        
        Set<Role> roles = new HashSet<>();
        Role userRole = roleRepository.findByRoleName("USER")
            .orElseThrow(() -> new RuntimeException("Error: Role is not found."));
        roles.add(userRole);
        
        user.setRoles(roles);
        User savedUser = userRepository.save(user);
        
        // Create corresponding Customer record
        Customer customer = new Customer();
        customer.setEmail(savedUser.getEmail());
        customer.setName(savedUser.getUsername());
        customerRepository.save(customer);
        
        // Send welcome email
        if (emailService != null) {
            emailService.sendWelcomeEmail(savedUser.getEmail(), savedUser.getUsername());
        }
        
        return savedUser;
    }
}

