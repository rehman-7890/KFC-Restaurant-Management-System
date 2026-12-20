package com.kfc.backend;

import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.web.bind.annotation.*;

import java.math.BigDecimal;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/order-details")
public class OrderDetailsController {

    private final JdbcTemplate jdbcTemplate;

    public OrderDetailsController(JdbcTemplate jdbcTemplate) {
        this.jdbcTemplate = jdbcTemplate;
    }

    // 1. Display All Order Details
    @GetMapping
    public List<Map<String, Object>> getAllOrderDetails() {
        String sql = """
            SELECT ORDER_DETAIL_ID, ORDER_ID, ITEM_ID,
                   QUANTITY, UNIT_PRICE
            FROM ORDER_DETAILS
            ORDER BY ORDER_DETAIL_ID
            """;

        return jdbcTemplate.queryForList(sql);
    }

    // 2. Add Order Detail
    @PostMapping
    public String addOrderDetail(@RequestBody Map<String, String> detail) {
        String sql = """
            INSERT INTO ORDER_DETAILS
            (ORDER_DETAIL_ID, ORDER_ID, ITEM_ID, QUANTITY, UNIT_PRICE)
            VALUES (SEQ_ORDER_DETAILS.NEXTVAL, ?, ?, ?, ?)
            """;

        jdbcTemplate.update(sql,
            Integer.parseInt(detail.get("orderId")),
            Integer.parseInt(detail.get("itemId")),
            Integer.parseInt(detail.get("quantity")),
            new BigDecimal(detail.get("unitPrice"))
        );

        return "Order Detail Added Successfully!";
    }

    // 3. Search Order Detail By ID
    @GetMapping("/{id}")
    public List<Map<String, Object>> getOrderDetailById(@PathVariable int id) {
        String sql = """
            SELECT ORDER_DETAIL_ID, ORDER_ID, ITEM_ID,
                   QUANTITY, UNIT_PRICE
            FROM ORDER_DETAILS
            WHERE ORDER_DETAIL_ID = ?
            """;

        return jdbcTemplate.queryForList(sql, id);
    }

    // 4. Update Order Detail
    @PutMapping("/{id}")
    public String updateOrderDetail(
            @PathVariable int id,
            @RequestBody Map<String, String> detail) {

        String sql = """
            UPDATE ORDER_DETAILS
            SET ORDER_ID = ?, ITEM_ID = ?,
                QUANTITY = ?, UNIT_PRICE = ?
            WHERE ORDER_DETAIL_ID = ?
            """;

        int rows = jdbcTemplate.update(sql,
            Integer.parseInt(detail.get("orderId")),
            Integer.parseInt(detail.get("itemId")),
            Integer.parseInt(detail.get("quantity")),
            new BigDecimal(detail.get("unitPrice")),
            id
        );

        return rows > 0
                ? "Order Detail Updated Successfully!"
                : "Order Detail Not Found!";
    }

    // 5. Delete Order Detail
    @DeleteMapping("/{id}")
    public String deleteOrderDetail(@PathVariable int id) {
        String sql = "DELETE FROM ORDER_DETAILS WHERE ORDER_DETAIL_ID = ?";
        int rows = jdbcTemplate.update(sql, id);

        return rows > 0
                ? "Order Detail Deleted Successfully!"
                : "Order Detail Not Found!";
    }
}