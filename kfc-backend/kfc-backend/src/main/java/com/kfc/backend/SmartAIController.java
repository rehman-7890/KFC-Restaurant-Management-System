package com.kfc.backend;

import org.springframework.web.bind.annotation.*;
import java.util.Map;

@RestController
@RequestMapping("/api/ai")
@CrossOrigin(origins = {
    "http://localhost:5173",
    "https://kfc-restaurant-management-system.vercel.app"
})
public class SmartAIController {

    private final SmartAIService smartAIService;

    public SmartAIController(SmartAIService smartAIService) {
        this.smartAIService = smartAIService;
    }

    @PostMapping("/chat")
    public Map<String, Object> chat(@RequestBody Map<String, String> request) {

        String message = request.get("message");

        if (message == null || message.trim().isEmpty()) {
            throw new IllegalArgumentException("Message cannot be empty!");
        }

        return smartAIService.processMessage(message);
    }
}