package com.spark.layersServer.config;

import jakarta.servlet.FilterChain;
import jakarta.servlet.ServletException;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.GrantedAuthority;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.security.web.authentication.WebAuthenticationDetailsSource;
import org.springframework.stereotype.Component;
import org.springframework.util.StringUtils;
import org.springframework.web.filter.OncePerRequestFilter;

import java.io.IOException;
import java.util.List;

@Component
public class JwtAuthenticationFilter extends OncePerRequestFilter {
    @Autowired
    private JwtUtils jwtUtils;
    
    @Autowired
    private UserDetailsServiceImpl userDetailsService;
    
    @Override
    protected void doFilterInternal(HttpServletRequest request, HttpServletResponse response, FilterChain filterChain)
            throws ServletException, IOException {
        try {
            String jwt = parseJwt(request);
            if (jwt != null && jwtUtils.validateJwtToken(jwt)) {
                String username = jwtUtils.getUsernameFromJwtToken(jwt);
                
                // Extract roles from JWT token
                List<GrantedAuthority> authorities = jwtUtils.getRolesFromJwtToken(jwt);
                
                // Load user details to get password and other info
                UserDetails userDetails = userDetailsService.loadUserByUsername(username);
                
                // Use roles from JWT token instead of reloading from database
                UsernamePasswordAuthenticationToken authentication =
                    new UsernamePasswordAuthenticationToken(userDetails, null, authorities);
                authentication.setDetails(new WebAuthenticationDetailsSource().buildDetails(request));
                
                SecurityContextHolder.getContext().setAuthentication(authentication);
                
                // Enhanced logging for admin endpoints
                if (request.getRequestURI().startsWith("/api/admin")) {
                    String rolesStr = authorities.stream().map(a -> a.getAuthority()).collect(java.util.stream.Collectors.joining(", "));
                    logger.info("Admin endpoint access attempt - User: " + username + ", Roles: " + rolesStr + ", URI: " + request.getRequestURI());
                }
            } else {
                // Log if JWT is missing or invalid for admin endpoints
                if (request.getRequestURI().startsWith("/api/admin")) {
                    logger.warn("Admin endpoint access denied - No valid JWT token found for URI: " + request.getRequestURI());
                }
            }
        } catch (Exception e) {
            logger.error("Cannot set user authentication: {}", e);
            if (request.getRequestURI().startsWith("/api/admin")) {
                logger.error("Admin endpoint access error: " + e.getMessage());
            }
        }
        
        filterChain.doFilter(request, response);
    }
    
    private String parseJwt(HttpServletRequest request) {
        String headerAuth = request.getHeader("Authorization");
        
        if (StringUtils.hasText(headerAuth) && headerAuth.startsWith("Bearer ")) {
            return headerAuth.substring(7);
        }
        
        return null;
    }
}

