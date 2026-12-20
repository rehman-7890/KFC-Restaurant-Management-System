package com.kfc.backend;

import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.web.bind.annotation.*;

import java.util.HashMap;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/dashboard")
public class DashboardController {

    private final JdbcTemplate jdbcTemplate;

    public DashboardController(JdbcTemplate jdbcTemplate) {
        this.jdbcTemplate = jdbcTemplate;
    }

    // 1. Dashboard Summary
    @GetMapping("/summary")
    public Map<String, Object> getSummary() {

        Map<String, Object> data = new HashMap<>();

        data.put("totalCustomers",
            jdbcTemplate.queryForObject(
                "SELECT COUNT(*) FROM CUSTOMER", Integer.class));

        data.put("totalBranches",
            jdbcTemplate.queryForObject(
                "SELECT COUNT(*) FROM BRANCH", Integer.class));

        data.put("totalEmployees",
            jdbcTemplate.queryForObject(
                "SELECT COUNT(*) FROM EMPLOYEE", Integer.class));

        data.put("totalMenuItems",
            jdbcTemplate.queryForObject(
                "SELECT COUNT(*) FROM MENU_ITEM", Integer.class));

        data.put("totalOrders",
            jdbcTemplate.queryForObject(
                "SELECT COUNT(*) FROM ORDERS", Integer.class));

        data.put("totalRevenue",
            jdbcTemplate.queryForObject(
                "SELECT NVL(SUM(AMOUNT), 0) FROM PAYMENT",
                java.math.BigDecimal.class));

        data.put("lowStockItems",
            jdbcTemplate.queryForObject(
                "SELECT COUNT(*) FROM INVENTORY WHERE QUANTITY <= REORDER_LEVEL",
                Integer.class));

        return data;
    }

    // 2. Recent Orders
    @GetMapping("/recent-orders")
    public List<Map<String, Object>> getRecentOrders() {

        String sql = """
            SELECT *
            FROM (
                SELECT O.ORDER_ID,
                       C.FIRST_NAME || ' ' || C.LAST_NAME AS CUSTOMER_NAME,
                       B.BRANCH_NAME,
                       O.ORDER_DATE,
                       O.TOTAL_AMOUNT,
                       O.ORDER_STATUS
                FROM ORDERS O
                LEFT JOIN CUSTOMER C ON O.CUSTOMER_ID = C.CUSTOMER_ID
                JOIN BRANCH B ON O.BRANCH_ID = B.BRANCH_ID
                ORDER BY O.ORDER_DATE DESC
            )
            WHERE ROWNUM <= 10
            """;

        return jdbcTemplate.queryForList(sql);
    }

    // 3. Low Stock Inventory
    @GetMapping("/low-stock")
    public List<Map<String, Object>> getLowStock() {

        String sql = """
            SELECT INVENTORY_ID, BRANCH_ID,
                   INGREDIENT_NAME, QUANTITY,
                   UNIT, REORDER_LEVEL
            FROM INVENTORY
            WHERE QUANTITY <= REORDER_LEVEL
            ORDER BY QUANTITY
            """;

        return jdbcTemplate.queryForList(sql);
    }

    // 4. Total Sales
    @GetMapping("/sales")
    public Map<String, Object> getSales() {

        String sql = """
            SELECT COUNT(*) AS TOTAL_PAYMENTS,
                   NVL(SUM(AMOUNT), 0) AS TOTAL_SALES
            FROM PAYMENT
            """;

        return jdbcTemplate.queryForMap(sql);
    }
}