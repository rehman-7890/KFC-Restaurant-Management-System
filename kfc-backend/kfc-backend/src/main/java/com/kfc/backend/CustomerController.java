package com.kfc.backend;

import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.DeleteMapping;

import java.util.List;
import java.util.Map;

@RestController
public class CustomerController {

    private final JdbcTemplate jdbcTemplate;

    public CustomerController(JdbcTemplate jdbcTemplate) {
        this.jdbcTemplate = jdbcTemplate;
    }

    // 1. Display All Customers
    @GetMapping("/api/customers")
    public List<Map<String, Object>> getAllCustomers() {

        String sql = "SELECT CUSTOMER_ID, FIRST_NAME, LAST_NAME, PHONE, EMAIL, GENDER FROM CUSTOMER ORDER BY CUSTOMER_ID";

        return jdbcTemplate.queryForList(sql);
    }

    // 2. Add New Customer
    @PostMapping("/api/customers")
    public String addCustomer(@RequestBody Map<String, String> customer) {

        String sql = """
            INSERT INTO CUSTOMER
            (CUSTOMER_ID, FIRST_NAME, LAST_NAME, PHONE, EMAIL, GENDER)
            VALUES (SEQ_CUSTOMER.NEXTVAL, ?, ?, ?, ?, ?)
            """;

        jdbcTemplate.update(sql,
            customer.get("firstName"),
            customer.get("lastName"),
            customer.get("phone"),
            customer.get("email"),
            customer.get("gender")
        );

        return "Customer Registered Successfully!";
    }

    // 3. Search Customer By ID
    @GetMapping("/api/customers/{id}")
    public List<Map<String, Object>> getCustomerById(@PathVariable int id) {

        String sql = "SELECT CUSTOMER_ID, FIRST_NAME, LAST_NAME, PHONE, EMAIL, GENDER FROM CUSTOMER WHERE CUSTOMER_ID = ?";

        return jdbcTemplate.queryForList(sql, id);
    }

    // 4. Update Customer
    @PutMapping("/api/customers/{id}")
    public String updateCustomer(
            @PathVariable int id,
            @RequestBody Map<String, String> customer) {

        String sql = """
            UPDATE CUSTOMER
            SET FIRST_NAME = ?, LAST_NAME = ?, PHONE = ?, EMAIL = ?, GENDER = ?
            WHERE CUSTOMER_ID = ?
            """;

        int rows = jdbcTemplate.update(sql,
            customer.get("firstName"),
            customer.get("lastName"),
            customer.get("phone"),
            customer.get("email"),
            customer.get("gender"),
            id
        );

        return rows > 0
                ? "Customer Updated Successfully!"
                : "Customer Not Found!";
    }

    // 5. Delete Customer
    @DeleteMapping("/api/customers/{id}")
    public String deleteCustomer(@PathVariable int id) {

        String sql = "DELETE FROM CUSTOMER WHERE CUSTOMER_ID = ?";

        int rows = jdbcTemplate.update(sql, id);

        return rows > 0
                ? "Customer Deleted Successfully!"
                : "Customer Not Found!";
    }
}