package com.kfc.backend;

import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.web.bind.annotation.*;

import java.math.BigDecimal;
import java.sql.Date;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/orders")
public class OrderController {

    private final JdbcTemplate jdbcTemplate;

    public OrderController(JdbcTemplate jdbcTemplate) {
        this.jdbcTemplate = jdbcTemplate;
    }

    // 1. Display All Orders
    @GetMapping
    public List<Map<String, Object>> getAllOrders() {

        String sql = "SELECT ORDER_ID, CUSTOMER_ID, BRANCH_ID, " +
                "EMPLOYEE_ID, ORDER_DATE, ORDER_TYPE, " +
                "TOTAL_AMOUNT, ORDER_STATUS " +
                "FROM ORDERS ORDER BY ORDER_ID";

        return jdbcTemplate.queryForList(sql);
    }

    // 2. Add New Order
    @PostMapping
    public String addOrder(@RequestBody Map<String, String> order) {

        String sql = "INSERT INTO ORDERS " +
                "(ORDER_ID, CUSTOMER_ID, BRANCH_ID, EMPLOYEE_ID, " +
                "ORDER_DATE, ORDER_TYPE, TOTAL_AMOUNT, ORDER_STATUS) " +
                "VALUES (SEQ_ORDERS.NEXTVAL, ?, ?, ?, ?, ?, ?, ?)";

        jdbcTemplate.update(sql,
                order.get("customerId") == null ? null :
                        Integer.parseInt(order.get("customerId")),
                Integer.parseInt(order.get("branchId")),
                order.get("employeeId") == null ? null :
                        Integer.parseInt(order.get("employeeId")),
                Date.valueOf(order.get("orderDate")),
                order.get("orderType"),
                new BigDecimal(order.get("totalAmount")),
                order.get("orderStatus")
        );

        return "Order Added Successfully!";
    }

    // 3. Search Order By ID
    @GetMapping("/{id}")
    public List<Map<String, Object>> getOrderById(@PathVariable int id) {

        String sql = "SELECT ORDER_ID, CUSTOMER_ID, BRANCH_ID, " +
                "EMPLOYEE_ID, ORDER_DATE, ORDER_TYPE, " +
                "TOTAL_AMOUNT, ORDER_STATUS " +
                "FROM ORDERS WHERE ORDER_ID = ?";

        return jdbcTemplate.queryForList(sql, id);
    }

    // 4. Update Complete Order
    @PutMapping("/{id}")
    public String updateOrder(
            @PathVariable int id,
            @RequestBody Map<String, String> order) {

        String sql = "UPDATE ORDERS SET CUSTOMER_ID = ?, " +
                "BRANCH_ID = ?, EMPLOYEE_ID = ?, ORDER_DATE = ?, " +
                "ORDER_TYPE = ?, TOTAL_AMOUNT = ?, ORDER_STATUS = ? " +
                "WHERE ORDER_ID = ?";

        int rows = jdbcTemplate.update(sql,
                order.get("customerId") == null ? null :
                        Integer.parseInt(order.get("customerId")),
                Integer.parseInt(order.get("branchId")),
                order.get("employeeId") == null ? null :
                        Integer.parseInt(order.get("employeeId")),
                Date.valueOf(order.get("orderDate")),
                order.get("orderType"),
                new BigDecimal(order.get("totalAmount")),
                order.get("orderStatus"),
                id
        );

        return rows > 0
                ? "Order Updated Successfully!"
                : "Order Not Found!";
    }

    // 5. Delete Order
    @DeleteMapping("/{id}")
    public String deleteOrder(@PathVariable int id) {

        String sql = "DELETE FROM ORDERS WHERE ORDER_ID = ?";

        int rows = jdbcTemplate.update(sql, id);

        return rows > 0
                ? "Order Deleted Successfully!"
                : "Order Not Found!";
    }

    // 6. Update Only Order Status
    @PutMapping("/{id}/status")
    public String updateOrderStatus(
            @PathVariable int id,
            @RequestBody Map<String, String> data) {

        String status = data.get("orderStatus");

        if (status == null ||
                !List.of("Pending", "Preparing", "Completed", "Cancelled")
                        .contains(status)) {
            return "Invalid Order Status!";
        }

        String sql = "UPDATE ORDERS SET ORDER_STATUS = ? WHERE ORDER_ID = ?";

        int rows = jdbcTemplate.update(sql, status, id);

        return rows > 0
                ? "Order Status Updated Successfully!"
                : "Order Not Found!";
    }
}