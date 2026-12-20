package com.kfc.backend;

import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.bind.annotation.*;

import java.math.BigDecimal;
import java.util.*;

@RestController
@RequestMapping("/api/checkout")
public class CheckoutController {

    private final JdbcTemplate jdbcTemplate;

    public CheckoutController(JdbcTemplate jdbcTemplate) {
        this.jdbcTemplate = jdbcTemplate;
    }

    @SuppressWarnings("unchecked")
    @PostMapping
    @Transactional
    public Map<String, Object> checkout(@RequestBody Map<String, Object> data) {

        // Customer Information
        String firstName = data.get("firstName").toString();
        String lastName = data.get("lastName").toString();
        String phone = data.get("phone").toString();
        String email = data.get("email").toString();
        String gender = data.get("gender").toString();

        int branchId = Integer.parseInt(data.get("branchId").toString());

        String orderType = data.get("orderType").toString();
        String paymentMethod = data.get("paymentMethod").toString();

        List<Map<String, Object>> items =
                (List<Map<String, Object>>) data.get("items");

        if (items == null || items.isEmpty()) {
            throw new IllegalArgumentException("Cart is empty!");
        }

        if (!Arrays.asList("Delivery", "Dine-In", "Takeaway")
                .contains(orderType)) {
            throw new IllegalArgumentException("Invalid order type!");
        }

        if (!Arrays.asList("Online", "Cash", "Card")
                .contains(paymentMethod)) {
            throw new IllegalArgumentException("Invalid payment method!");
        }

        // Check Branch
        Integer branchCount = jdbcTemplate.queryForObject(
                "SELECT COUNT(*) FROM BRANCH WHERE BRANCH_ID = ?",
                Integer.class,
                branchId
        );

        if (branchCount == null || branchCount == 0) {
            throw new IllegalArgumentException("Branch not found!");
        }

        // Create Customer
        Long customerId = jdbcTemplate.queryForObject(
                "SELECT SEQ_CUSTOMER.NEXTVAL FROM DUAL",
                Long.class
        );

        jdbcTemplate.update("""
                INSERT INTO CUSTOMER
                (CUSTOMER_ID, FIRST_NAME, LAST_NAME, PHONE, EMAIL, GENDER)
                VALUES (?, ?, ?, ?, ?, ?)
                """,
                customerId, firstName, lastName, phone, email, gender
        );

        // Calculate Total Using Database Prices
        BigDecimal totalAmount = BigDecimal.ZERO;

        List<Map<String, Object>> orderItems = new ArrayList<>();

        for (Map<String, Object> item : items) {

            int itemId = Integer.parseInt(item.get("itemId").toString());
            int quantity = Integer.parseInt(item.get("quantity").toString());

            if (quantity <= 0) {
                throw new IllegalArgumentException("Invalid quantity!");
            }

            Map<String, Object> menuItem = jdbcTemplate.queryForMap(
                    """
                    SELECT PRICE, AVAILABILITY
                    FROM MENU_ITEM
                    WHERE ITEM_ID = ?
                    """,
                    itemId
            );

            String availability = menuItem.get("AVAILABILITY").toString();

            if (!availability.equalsIgnoreCase("Available")) {
                throw new IllegalArgumentException(
                        "Menu item is not available: " + itemId
                );
            }

            BigDecimal price = new BigDecimal(
                    menuItem.get("PRICE").toString()
            );

            BigDecimal subtotal = price.multiply(
                    BigDecimal.valueOf(quantity)
            );

            totalAmount = totalAmount.add(subtotal);

            Map<String, Object> orderItem = new HashMap<>();
            orderItem.put("itemId", itemId);
            orderItem.put("quantity", quantity);
            orderItem.put("price", price);

            orderItems.add(orderItem);
        }

        // Create Order
        Long orderId = jdbcTemplate.queryForObject(
                "SELECT SEQ_ORDERS.NEXTVAL FROM DUAL",
                Long.class
        );

        jdbcTemplate.update(
                """
                INSERT INTO ORDERS
                (ORDER_ID, CUSTOMER_ID, BRANCH_ID, EMPLOYEE_ID,
                 ORDER_DATE, ORDER_TYPE, TOTAL_AMOUNT, ORDER_STATUS)
                VALUES (?, ?, ?, NULL, SYSDATE, ?, ?, 'Pending')
                """,
                orderId, customerId, branchId, orderType, totalAmount
        );

        // Save Order Details
        for (Map<String, Object> item : orderItems) {

            Long detailId = jdbcTemplate.queryForObject(
                    "SELECT SEQ_ORDER_DETAILS.NEXTVAL FROM DUAL",
                    Long.class
            );

            jdbcTemplate.update(
                    """
                    INSERT INTO ORDER_DETAILS
                    (ORDER_DETAIL_ID, ORDER_ID, ITEM_ID, QUANTITY, UNIT_PRICE)
                    VALUES (?, ?, ?, ?, ?)
                    """,
                    detailId,
                    orderId,
                    item.get("itemId"),
                    item.get("quantity"),
                    item.get("price")
            );
        }

        // Create Payment
        Long paymentId = jdbcTemplate.queryForObject(
                "SELECT SEQ_PAYMENT.NEXTVAL FROM DUAL",
                Long.class
        );

        jdbcTemplate.update(
                """
                INSERT INTO PAYMENT
                (PAYMENT_ID, ORDER_ID, PAYMENT_DATE,
                 PAYMENT_METHOD, AMOUNT, PAYMENT_STATUS)
                VALUES (?, ?, SYSDATE, ?, ?, 'Paid')
                """,
                paymentId, orderId, paymentMethod, totalAmount
        );

        // Response
        Map<String, Object> response = new HashMap<>();

        response.put("message", "Order Placed Successfully!");
        response.put("customerId", customerId);
        response.put("orderId", orderId);
        response.put("paymentId", paymentId);
        response.put("totalAmount", totalAmount);
        response.put("orderStatus", "Pending");
        response.put("paymentStatus", "Paid");

        return response;
    }
}