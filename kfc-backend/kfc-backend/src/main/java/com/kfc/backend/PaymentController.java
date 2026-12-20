package com.kfc.backend;

import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.web.bind.annotation.*;

import java.math.BigDecimal;
import java.sql.Date;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/payments")
public class PaymentController {

    private final JdbcTemplate jdbcTemplate;

    public PaymentController(JdbcTemplate jdbcTemplate) {
        this.jdbcTemplate = jdbcTemplate;
    }

    // 1. Display All Payments
    @GetMapping
    public List<Map<String, Object>> getAllPayments() {

        String sql = """
            SELECT PAYMENT_ID, ORDER_ID, PAYMENT_DATE,
                   PAYMENT_METHOD, AMOUNT, PAYMENT_STATUS
            FROM PAYMENT
            ORDER BY PAYMENT_ID
            """;

        return jdbcTemplate.queryForList(sql);
    }

    // 2. Add Payment
    @PostMapping
    public String addPayment(@RequestBody Map<String, String> payment) {

        String sql = """
            INSERT INTO PAYMENT
            (PAYMENT_ID, ORDER_ID, PAYMENT_DATE,
             PAYMENT_METHOD, AMOUNT, PAYMENT_STATUS)
            VALUES (SEQ_PAYMENT.NEXTVAL, ?, ?, ?, ?, ?)
            """;

        jdbcTemplate.update(sql,
            Integer.parseInt(payment.get("orderId")),
            Date.valueOf(payment.get("paymentDate")),
            payment.get("paymentMethod"),
            new BigDecimal(payment.get("amount")),
            payment.get("paymentStatus")
        );

        return "Payment Added Successfully!";
    }

    // 3. Search Payment By ID
    @GetMapping("/{id}")
    public List<Map<String, Object>> getPaymentById(@PathVariable int id) {

        String sql = """
            SELECT PAYMENT_ID, ORDER_ID, PAYMENT_DATE,
                   PAYMENT_METHOD, AMOUNT, PAYMENT_STATUS
            FROM PAYMENT
            WHERE PAYMENT_ID = ?
            """;

        return jdbcTemplate.queryForList(sql, id);
    }

    // 4. Update Payment
    @PutMapping("/{id}")
    public String updatePayment(
            @PathVariable int id,
            @RequestBody Map<String, String> payment) {

        String sql = """
            UPDATE PAYMENT
            SET ORDER_ID = ?, PAYMENT_DATE = ?,
                PAYMENT_METHOD = ?, AMOUNT = ?,
                PAYMENT_STATUS = ?
            WHERE PAYMENT_ID = ?
            """;

        int rows = jdbcTemplate.update(sql,
            Integer.parseInt(payment.get("orderId")),
            Date.valueOf(payment.get("paymentDate")),
            payment.get("paymentMethod"),
            new BigDecimal(payment.get("amount")),
            payment.get("paymentStatus"),
            id
        );

        return rows > 0
                ? "Payment Updated Successfully!"
                : "Payment Not Found!";
    }

    // 5. Delete Payment
    @DeleteMapping("/{id}")
    public String deletePayment(@PathVariable int id) {

        String sql = "DELETE FROM PAYMENT WHERE PAYMENT_ID = ?";

        int rows = jdbcTemplate.update(sql, id);

        return rows > 0
                ? "Payment Deleted Successfully!"
                : "Payment Not Found!";
    }
}