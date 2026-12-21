package com.kfc.backend;

import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.stereotype.Service;

import java.util.*;
import java.util.regex.*;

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

        List<Map<String, Object>> availableMenu = new ArrayList<>();

        for (Map<String, Object> item : menu) {
            if ("Available".equalsIgnoreCase(
                    String.valueOf(item.get("AVAILABILITY")))) {
                availableMenu.add(item);
            }
        }

        // QUICK REPLY OPTIONS
        List<String> quickReplies = Arrays.asList(
            "View Menu",
            "Special Recommendations",
            "Check Prices",
            "How to Place Order",
            "Show Burgers",
            "Show Drinks",
            "Branch Information",
            "Contact Us"
        );

        // 1. Interactive Welcome Greeting

        boolean salamGreeting = input.matches(
            ".*\\b(salam|salaam|assalamualaikum|assalamu alaikum)\\b.*"
        );

        boolean normalGreeting = input.matches(
            ".*\\b(hi|hello|hey)\\b.*"
        );

        if (salamGreeting || normalGreeting) {

            String greeting;

            if (salamGreeting) {
                greeting =
                    "Wa Alaikum Assalam! Welcome to KFC. " +
                    "How can I help you today?";
            } else {
                greeting =
                    "Hello Sir! Welcome to KFC. " +
                    "How can I help you today?";
            }

            response.put("reply", greeting);
            response.put("items", Collections.emptyList());
            response.put("quickReplies", quickReplies);

            return response;
        }

        // 2. Show complete menu
        if (containsAny(input, "menu", "what do you have",
                "show food", "available food")) {

            response.put("reply", "Here is our available KFC menu:");
            response.put("menu", availableMenu);
            response.put("items", Collections.emptyList());

            return response;
        }

        // 3. Match exact food item names
        List<Map<String, Object>> matchedItems = new ArrayList<>();

        for (Map<String, Object> item : availableMenu) {

            String name = String.valueOf(item.get("ITEM_NAME"))
                    .toLowerCase();

            if (input.contains(name)) {

                Map<String, Object> selected = new HashMap<>();

                selected.put("itemId", item.get("ITEM_ID"));
                selected.put("itemName", item.get("ITEM_NAME"));
                selected.put("price", item.get("PRICE"));
                selected.put("quantity", extractQuantity(input));

                matchedItems.add(selected);
            }
        }

        // 4. Specific item price
        if (!matchedItems.isEmpty()) {

            if (containsAny(input, "price", "rate",
                    "how much", "kitne ka", "cost")) {

                Map<String, Object> item = matchedItems.get(0);

                return reply(response,
                    item.get("ITEM_NAME") + " costs Rs. " +
                    item.get("PRICE") + " according to our menu."
                );
            }

            response.put("reply",
                "I found your requested food items! You can add them to your cart."
            );

            response.put("items", matchedItems);

            return response;
        }

        // 5. Price question
        if (containsAny(input, "price", "rate",
                "how much", "kitne ka", "cost")) {

            return reply(response,
                "Which food item would you like to know the price of? " +
                "I can check its actual price from our menu."
            );
        }

        // 6. Cheapest item
        if (containsAny(input, "cheapest", "lowest price",
                "most affordable", "sab se sasta", "sasti item")) {

            if (availableMenu.isEmpty()) {
                return reply(response,
                    "Currently no available food items found."
                );
            }

            Map<String, Object> cheapest = availableMenu.stream()
                .min(Comparator.comparingDouble(this::getPrice))
                .get();

            return reply(response,
                "Our lowest-priced available item is " +
                cheapest.get("ITEM_NAME") +
                " for Rs. " + cheapest.get("PRICE") + "."
            );
        }

        // 7. Budget-based food search
        if (containsAny(input, "under", "below",
                "less than", "within budget")) {

            Matcher matcher = Pattern.compile(
                "(?:under|below|less than|within budget)\\s*(?:rs\\.?\\s*)?(\\d+)"
            ).matcher(input);

            if (matcher.find()) {

                double budget = Double.parseDouble(matcher.group(1));

                List<Map<String, Object>> results = new ArrayList<>();

                for (Map<String, Object> item : availableMenu) {
                    if (getPrice(item) <= budget) {
                        results.add(item);
                    }
                }

                return showResults(response, results,
                    "Available food items within Rs. " + budget + ":");
            }
        }

        // 8. Burger recommendations
        if (containsAny(input, "burger", "burgers")) {

            List<Map<String, Object>> results =
                filterMenu(availableMenu, "burger");

            return showResults(response, results,
                "Here are our available burgers:");
        }

        // 9. Drinks
        if (containsAny(input, "drink", "drinks",
                "beverage", "beverages", "cold drink", "juice")) {

            List<Map<String, Object>> results =
                filterMenu(availableMenu,
                    "drink", "beverage", "pepsi",
                    "cola", "water", "juice");

            return showResults(response, results,
                "Here are the available drinks:");
        }

        // 10. Spicy food
        if (containsAny(input, "spicy", "spice",
                "hot", "masalaydar", "masaledar")) {

            List<Map<String, Object>> results =
                filterMenu(availableMenu,
                    "spicy", "spice", "hot");

            return showResults(response, results,
                "Here are the menu items matching your spicy food preference:");
        }

        // 11. Special recommendations
        if (containsAny(input, "special", "something good",
                "something delicious", "recommend",
                "suggest", "what should i order",
                "best food", "best item")) {

            List<Map<String, Object>> results =
                filterMenu(availableMenu,
                    "special", "deal", "combo",
                    "bucket", "meal", "box");

            if (results.isEmpty()) {
                results = new ArrayList<>(
                    availableMenu.subList(
                        0, Math.min(3, availableMenu.size())
                    )
                );
            }

            return showResults(response, results,
                "Here are some recommendations from our available menu:");
        }

        // 12. Food for two people
        if (containsAny(input, "for two", "two people",
                "2 people", "couple", "for 2")) {

            List<Map<String, Object>> results =
                filterMenu(availableMenu,
                    "deal", "combo", "bucket", "meal", "box");

            if (results.isEmpty()) {
                results = new ArrayList<>(
                    availableMenu.subList(
                        0, Math.min(3, availableMenu.size())
                    )
                );
            }

            return showResults(response, results,
                "Here are some available meal and combo options:");
        }

        // 13. Ordering help
        if (containsAny(input, "how to order",
                "how can i order", "place an order",
                "ordering", "how do i order",
                "order food", "how to place")) {

            return reply(response,
                "Ordering is easy! Follow these steps:\n" +
                "1. Open our Menu page.\n" +
                "2. Select your favourite food items.\n" +
                "3. Click Add to Cart.\n" +
                "4. Open your Cart and review your order.\n" +
                "5. Proceed to Checkout.\n" +
                "6. Complete your order and payment."
            );
        }

        // 14. Branch information
        if (containsAny(input, "branch information",
                "branches", "branch details",
                "branch location", "locations")) {

            return reply(response,
                "You can visit the Branches section of our KFC " +
                "Restaurant Management System to explore available branches."
            );
        }

        // 15. Contact information
        if (containsAny(input, "contact", "phone number",
                "email", "address", "contact details")) {

            return reply(response,
                "Please visit the Contact page of our KFC Restaurant " +
                "Management System for available contact information."
            );
        }

        // 16. Thanks
        if (containsAny(input, "thanks", "thank you", "shukriya")) {

            return reply(response,
                "You're welcome! Thank you for choosing KFC. Enjoy your meal!"
            );
        }

        // 17. Goodbye
        if (containsAny(input, "bye", "goodbye", "see you")) {

            return reply(response,
                "Thank you for visiting KFC! Have a great day."
            );
        }

        // Default response
        return reply(response,
            "I can help you explore our menu, find prices, recommend food, " +
            "discover burgers and drinks, and guide you through ordering. " +
            "What would you like to know?"
        );
    }

    // Create text response
    private Map<String, Object> reply(
            Map<String, Object> response, String message) {

        response.put("reply", message);
        response.put("items", Collections.emptyList());

        return response;
    }

    // Check keywords
    private boolean containsAny(String input, String... keywords) {

        for (String keyword : keywords) {
            if (input.contains(keyword)) {
                return true;
            }
        }

        return false;
    }

    // Search menu by name and description
    private List<Map<String, Object>> filterMenu(
            List<Map<String, Object>> menu,
            String... keywords) {

        List<Map<String, Object>> results = new ArrayList<>();

        for (Map<String, Object> item : menu) {

            String name = String.valueOf(item.get("ITEM_NAME"))
                    .toLowerCase();

            String description = String.valueOf(
                item.get("DESCRIPTION") == null
                    ? ""
                    : item.get("DESCRIPTION")
            ).toLowerCase();

            for (String keyword : keywords) {

                if (name.contains(keyword) ||
                        description.contains(keyword)) {

                    results.add(item);
                    break;
                }
            }
        }

        return results;
    }

    // Display menu results
    private Map<String, Object> showResults(
            Map<String, Object> response,
            List<Map<String, Object>> results,
            String message) {

        if (results.isEmpty()) {
            return reply(response,
                "Sorry! I could not find matching available items in our menu."
            );
        }

        response.put("reply", message);
        response.put("menu", results);
        response.put("items", Collections.emptyList());

        return response;
    }

    // Get price
    private double getPrice(Map<String, Object> item) {

        Object price = item.get("PRICE");

        if (price instanceof Number) {
            return ((Number) price).doubleValue();
        }

        return Double.parseDouble(String.valueOf(price));
    }

    // Extract quantity
    private int extractQuantity(String input) {

        Matcher matcher = Pattern.compile(
            "\\b([1-9]|1[0-9]|20)\\b"
        ).matcher(input);

        if (matcher.find()) {
            return Integer.parseInt(matcher.group(1));
        }

        if (input.contains("two")) return 2;
        if (input.contains("three")) return 3;
        if (input.contains("four")) return 4;
        if (input.contains("five")) return 5;

        return 1;
    }
}