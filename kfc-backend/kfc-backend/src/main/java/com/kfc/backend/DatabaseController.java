package com.kfc.backend;

import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
public class DatabaseController {

    private final JdbcTemplate jdbcTemplate;

    public DatabaseController(JdbcTemplate jdbcTemplate) {
        this.jdbcTemplate = jdbcTemplate;
    }

    @GetMapping("/api/database-test")
    public String databaseTest() {

        Integer count = jdbcTemplate.queryForObject(
            "SELECT COUNT(*) FROM LOCATION",
            Integer.class
        );

        return "Oracle Database Connected Successfully! Total Locations: " + count;
    }
}