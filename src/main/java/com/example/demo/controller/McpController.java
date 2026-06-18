package com.example.demo.controller;

import com.example.demo.dtos.ApiResponse;
import com.example.demo.entity.Stock;
import com.example.demo.entity.Don;
import com.example.demo.service.McpToolsService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/mcp")
@RequiredArgsConstructor
public class McpController {

    private final McpToolsService mcpToolsService;

    @GetMapping("/expiring-products")
    public ResponseEntity<ApiResponse<List<Map<String, Object>>>> getExpiringProducts(
            @RequestParam(defaultValue = "3") Integer daysLimit) {
        return ResponseEntity.ok(ApiResponse.ok(mcpToolsService.getExpiringProducts(daysLimit)));
    }

    @GetMapping("/low-stock")
    public ResponseEntity<ApiResponse<List<Stock>>> getLowStockProducts() {
        return ResponseEntity.ok(ApiResponse.ok(mcpToolsService.getLowStockProducts()));
    }

    @PostMapping("/assign-driver/{donId}")
    public ResponseEntity<ApiResponse<Map<String, Object>>> assignNearestDriver(@PathVariable Long donId) {
        Map<String, Object> result = mcpToolsService.assignNearestDriver(donId);
        if (Boolean.TRUE.equals(result.get("success"))) {
            return ResponseEntity.ok(ApiResponse.ok("Livreur assigné automatiquement", result));
        } else {
            return ResponseEntity.badRequest().body(ApiResponse.error((String) result.get("message")));
        }
    }

    @GetMapping("/optimize-route/{driverId}")
    public ResponseEntity<ApiResponse<Map<String, Object>>> optimizeRoute(@PathVariable Long driverId) {
        return ResponseEntity.ok(ApiResponse.ok(mcpToolsService.optimizeRoute(driverId)));
    }

    @GetMapping("/distance")
    public ResponseEntity<ApiResponse<Map<String, Object>>> calculateDistance(
            @RequestParam String origin,
            @RequestParam String destination) {
        return ResponseEntity.ok(ApiResponse.ok(mcpToolsService.calculateDistance(origin, destination)));
    }

    @GetMapping("/stock-report")
    public ResponseEntity<ApiResponse<Map<String, Object>>> generateStockReport() {
        return ResponseEntity.ok(ApiResponse.ok(mcpToolsService.generateStockReport()));
    }

    @GetMapping("/logistics-report")
    public ResponseEntity<ApiResponse<Map<String, Object>>> generateLogisticsReport() {
        return ResponseEntity.ok(ApiResponse.ok(mcpToolsService.generateLogisticsReport()));
    }

    @GetMapping("/dashboard-stats")
    public ResponseEntity<ApiResponse<Map<String, Object>>> getDashboardStatistics() {
        return ResponseEntity.ok(ApiResponse.ok(mcpToolsService.getDashboardStatistics()));
    }

    @PostMapping("/analyze-donation/{donId}")
    public ResponseEntity<ApiResponse<Map<String, Object>>> analyzeDonation(@PathVariable Long donId) {
        return ResponseEntity.ok(ApiResponse.ok("Donation analysée", mcpToolsService.analyzeDonation(donId)));
    }

    @PostMapping("/validate-donation/{donId}")
    public ResponseEntity<ApiResponse<Don>> validateDonation(
            @PathVariable Long donId,
            @RequestParam boolean accepter,
            @RequestParam(defaultValue = "Traité par API") String raison) {
        return ResponseEntity.ok(ApiResponse.ok("Donation traitée", mcpToolsService.validateDonation(donId, accepter, raison)));
    }
}
