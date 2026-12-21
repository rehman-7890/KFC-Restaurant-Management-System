package com.kfc.backend;

import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.stereotype.Service;

import java.util.*;

@Service
public class SmartAIService {

    private final JdbcTemplate jdbcTemplate;

    public SmartAIService(JdbcTemplate jdbcTemplate) {
        this.jdbcTemplate = jdbcTemplate;
    }

    public Map<String, Object> processMessage(String message) {

        String input = message.toLowerCase().trim();

        Map<String, Object> response = new HashMap<>();

        // Get available menu items from Oracle
        List<Map<String, Object>> menu = jdbcTemplate.queryForList(
            """
            SELECT ITEM_ID, ITEM_NAME, DESCRIPTION, PRICE, AVAILABILITY
            FROM MENU_ITEM
            ORDER BY ITEM_ID
            """
        );

        // Greeting
        if (input.matches(".*\\b(hi|hello|hey|salam|assalamualaikum)\\b.*")) {
            response.put("reply",
                "Welcome to KFC! How can I help you today? You can ask me about our menu, prices and food items.");
            response.put("items", Collections.emptyList());
            return response;
        }

        // Show menu
        if (input.contains("menu") || input.contains("what do you have")) {
            response.put("reply", "Here is our available KFC menu:");
            response.put("menu", menu);
            response.put("items", Collections.emptyList());
            return response;
        }

        // Search and recommend items
        List<Map<String, Object>> matchedItems = new ArrayList<>();

        for (Map<String, Object> item : menu) {

            String name = item.get("ITEM_NAME").toString().toLowerCase();

            if (input.contains(name)) {

                if (!item.get("AVAILABILITY").toString()
                        .equalsIgnoreCase("Available")) {
                    continue;
                }

                Map<String, Object> selected = new HashMap<>();

                selected.put("itemId", item.get("ITEM_ID"));
                selected.put("itemName", item.get("ITEM_NAME"));
                selected.put("price", item.get("PRICE"));
                selected.put("quantity", extractQuantity(input));

                matchedItems.add(selected);
            }
        }

        if (!matchedItems.isEmpty()) {

            response.put("reply",
                "I found your requested items! Please review them and add them to your cart.");

            response.put("items", matchedItems);

            return response;
        }

        // Price question
        if (input.contains("price") || input.contains("rate") ||
                input.contains("kitne ka") || input.contains("how much")) {

            response.put("reply",
                "Please mention the food item name so I can check its price from our menu.");

            response.put("items", Collections.emptyList());

            return response;
        }

        // Default response
        response.put("reply",
            "I can help you with KFC menu, prices, burgers, drinks and ordering. Please mention the food item you are interested in.");

        response.put("items", Collections.emptyList());

        return response;
    }

    private int extractQuantity(String input) {

        String[] words = input.split("\\s+");

        for (int i = 0; i < words.length; i++) {

            try {
                int quantity = Integer.parseInt(words[i]);

                if (quantity > 0 && quantity <= 20) {
                    return quantity;
                }

            } catch (NumberFormatException ignored) {
            }
        }

        if (input.contains("two")) return 2;
        if (input.contains("three")) return 3;
        if (input.contains("four")) return 4;
        if (input.contains("five")) return 5;

        return 1;
    }
}