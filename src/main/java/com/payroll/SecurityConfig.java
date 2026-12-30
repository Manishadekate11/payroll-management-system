package com.payroll;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.context.annotation.*;
import org.springframework.http.HttpStatus;
import org.springframework.security.config.annotation.web.builders.HttpSecurity;
import org.springframework.security.core.userdetails.*;
import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.security.web.SecurityFilterChain;
import org.springframework.security.web.authentication.HttpStatusEntryPoint;

@Configuration
class SecurityConfig {
    @Bean PasswordEncoder encoder() { return new BCryptPasswordEncoder(); }

    @Bean UserDetailsService users(EmployeeRepo repo, PasswordEncoder enc, @Value("${ADMIN_PASSWORD}") String adminPassword) {
        String adminHash = enc.encode(adminPassword);
        return name -> {
            if (name.equals("admin")) return User.withUsername(name).password(adminHash).roles("ADMIN").build();
            Employee e = repo.findByCodeAndActiveTrue(name).orElseThrow(() -> new UsernameNotFoundException(name));
            return User.withUsername(name).password(e.password).roles("EMPLOYEE").build();
        };
    }

    // CSRF is off because React sends the Authorization header itself; no cookies are used
    @Bean SecurityFilterChain chain(HttpSecurity http) throws Exception {
        return http.csrf(c -> c.disable())
            .authorizeHttpRequests(a -> a.requestMatchers("/error").permitAll()
                .requestMatchers("/api/me", "/api/me/**").hasRole("EMPLOYEE")
                    .requestMatchers("/api/**").hasRole("ADMIN")
                    .anyRequest().permitAll())
            .httpBasic(h -> h.authenticationEntryPoint(new HttpStatusEntryPoint(HttpStatus.UNAUTHORIZED)))
            .build();
    }
}
