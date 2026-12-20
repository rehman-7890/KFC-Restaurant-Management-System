package com.kfc.backend;

import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.web.bind.annotation.*;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/locations")
public class LocationController {

    private final JdbcTemplate jdbcTemplate;

    public LocationController(JdbcTemplate jdbcTemplate) {
        this.jdbcTemplate = jdbcTemplate;
    }

    // 1. Display All Locations
    @GetMapping
    public List<Map<String, Object>> getAllLocations() {
        String sql = "SELECT LOCATION_ID, CITY, AREA, POSTAL_CODE FROM LOCATION ORDER BY LOCATION_ID";
        return jdbcTemplate.queryForList(sql);
    }

    // 2. Add New Location
    @PostMapping
    public String addLocation(@RequestBody Map<String, String> location) {
        String sql = """
            INSERT INTO LOCATION
            (LOCATION_ID, CITY, AREA, POSTAL_CODE)
            VALUES (SEQ_LOCATION.NEXTVAL, ?, ?, ?)
            """;

        jdbcTemplate.update(sql,
            location.get("city"),
            location.get("area"),
            location.get("postalCode")
        );

        return "Location Added Successfully!";
    }

    // 3. Search Location By ID
    @GetMapping("/{id}")
    public List<Map<String, Object>> getLocationById(@PathVariable int id) {
        String sql = "SELECT LOCATION_ID, CITY, AREA, POSTAL_CODE FROM LOCATION WHERE LOCATION_ID = ?";
        return jdbcTemplate.queryForList(sql, id);
    }

    // 4. Update Location
    @PutMapping("/{id}")
    public String updateLocation(
            @PathVariable int id,
            @RequestBody Map<String, String> location) {

        String sql = """
            UPDATE LOCATION
            SET CITY = ?, AREA = ?, POSTAL_CODE = ?
            WHERE LOCATION_ID = ?
            """;

        int rows = jdbcTemplate.update(sql,
            location.get("city"),
            location.get("area"),
            location.get("postalCode"),
            id
        );

        return rows > 0
                ? "Location Updated Successfully!"
                : "Location Not Found!";
    }

    // 5. Delete Location
    @DeleteMapping("/{id}")
    public String deleteLocation(@PathVariable int id) {
        String sql = "DELETE FROM LOCATION WHERE LOCATION_ID = ?";
        int rows = jdbcTemplate.update(sql, id);

        return rows > 0
                ? "Location Deleted Successfully!"
                : "Location Not Found!";
    }
}