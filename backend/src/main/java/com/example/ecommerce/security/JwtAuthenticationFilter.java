package com.example.ecommerce.security;

import java.io.IOException;

import org.springframework.beans.factory.annotation.Qualifier;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.security.core.userdetails.UserDetailsService;
import org.springframework.stereotype.Component;
import org.springframework.web.filter.OncePerRequestFilter;

import jakarta.servlet.FilterChain;
import jakarta.servlet.ServletException;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;

@Component
public class JwtAuthenticationFilter extends OncePerRequestFilter {

    private final JwtService jwtService;
    private final UserDetailsService userDetailsService;

    public JwtAuthenticationFilter(
            JwtService jwtService,
            @Qualifier("customUserDetailsService")
            UserDetailsService userDetailsService) {

        this.jwtService = jwtService;
        this.userDetailsService = userDetailsService;
    }

    @Override
    protected void doFilterInternal(
            HttpServletRequest request,
            HttpServletResponse response,
            FilterChain filterChain)
            throws ServletException, IOException {

        String authHeader = request.getHeader("Authorization");

        System.out.println("==");
        System.out.println("JWT FILTER RUNNING");
        System.out.println("REQUEST: " + request.getMethod() + " " + request.getRequestURI());
        System.out.println("AUTH HEADER EXISTS: " + (authHeader != null));

        if (authHeader == null || !authHeader.startsWith("Bearer ")) {

            System.out.println("NO VALID BEARER TOKEN");
            System.out.println("==");

            filterChain.doFilter(request, response);
            return;
        }

        String token = authHeader.substring(7);
        System.out.println("TOKEN RECEIVED");
        boolean valid = jwtService.isTokenValid(token);
        System.out.println("TOKEN VALID: " + valid);

        if (!valid) {
            System.out.println("JWT TOKEN IS INVALID");
            System.out.println("==");

            filterChain.doFilter(request, response);
            return;
        }

        String username = jwtService.extractUsername(token);
        System.out.println("USERNAME FROM TOKEN: " + username);

        UserDetails userDetails = userDetailsService.loadUserByUsername(username);

        System.out.println("USER LOADED: " + userDetails.getUsername()
        );

        System.out.println("AUTHORITIES: " + userDetails.getAuthorities()
        );

        UsernamePasswordAuthenticationToken authentication =
                new UsernamePasswordAuthenticationToken(
                        userDetails,
                        null,
                        userDetails.getAuthorities());

        SecurityContextHolder
                .getContext()
                .setAuthentication(authentication);

        System.out.println("AUTHENTICATED: " +SecurityContextHolder.getContext()
                        .getAuthentication()
                        .isAuthenticated()
        );

        System.out.println("==");

        filterChain.doFilter(request, response);
    }
}