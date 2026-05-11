package com.example.demo.config;

import org.springframework.context.annotation.Configuration;
import org.springframework.web.servlet.config.annotation.ResourceHandlerRegistry;
import org.springframework.web.servlet.config.annotation.ViewControllerRegistry;
import org.springframework.web.servlet.config.annotation.WebMvcConfigurer;

@Configuration
public class WebConfig implements WebMvcConfigurer {

    @Override
    public void addResourceHandlers(ResourceHandlerRegistry registry) {
        // Serve all files from Templates/ as static resources
        registry.addResourceHandler("/**")
                .addResourceLocations("classpath:/Templates/");
    }

    @Override
    public void addViewControllers(ViewControllerRegistry registry) {
        // Redirect root "/" to dashboard.html
        registry.addRedirectViewController("/", "/dashboard.html");
    }
}
