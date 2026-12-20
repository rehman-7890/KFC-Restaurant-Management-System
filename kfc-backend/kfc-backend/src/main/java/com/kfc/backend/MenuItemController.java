package com.kfc.backend;

import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.web.bind.annotation.*;

import java.math.BigDecimal;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/menu-items")
public class MenuItemController {

    private final JdbcTemplate jdbcTemplate;

    public MenuItemController(JdbcTemplate jdbcTemplate) {
        this.jdbcTemplate = jdbcTemplate;
    }

    // 1. Display All Menu Items
    @GetMapping
    public List<Map<String, Object>> getAllMenuItems() {
        String sql = """
            SELECT ITEM_ID, CATEGORY_ID, ITEM_NAME,
                   DESCRIPTION, PRICE, AVAILABILITY
            FROM MENU_ITEM
            ORDER BY ITEM_ID
            """;

        return jdbcTemplate.queryForList(sql);
    }

    // 2. Add New Menu Item
    @PostMapping
    public String addMenuItem(@RequestBody Map<String, String> item) {
        String sql = """
            INSERT INTO MENU_ITEM
            (ITEM_ID, CATEGORY_ID, ITEM_NAME,
             DESCRIPTION, PRICE, AVAILABILITY)
            VALUES (SEQ_MENU_ITEM.NEXTVAL, ?, ?, ?, ?, ?)
            """;

        jdbcTemplate.update(sql,
            Integer.parseInt(item.get("categoryId")),
            item.get("itemName"),
            item.get("description"),
            new BigDecimal(item.get("price")),
            item.get("availability")
        );

        return "Menu Item Added Successfully!";
    }

    // 3. Search Menu Item By ID
    @GetMapping("/{id}")
    public List<Map<String, Object>> getMenuItemById(@PathVariable int id) {
        String sql = """
            SELECT ITEM_ID, CATEGORY_ID, ITEM_NAME,
                   DESCRIPTION, PRICE, AVAILABILITY
            FROM MENU_ITEM
            WHERE ITEM_ID = ?
            """;

        return jdbcTemplate.queryForList(sql, id);
    }

    // 4. Update Menu Item
    @PutMapping("/{id}")
    public String updateMenuItem(
            @PathVariable int id,
            @RequestBody Map<String, String> item) {

        String sql = """
            UPDATE MENU_ITEM
            SET CATEGORY_ID = ?, ITEM_NAME = ?, DESCRIPTION = ?,
                PRICE = ?, AVAILABILITY = ?
            WHERE ITEM_ID = ?
            """;

        int rows = jdbcTemplate.update(sql,
            Integer.parseInt(item.get("categoryId")),
            item.get("itemName"),
            item.get("description"),
            new BigDecimal(item.get("price")),
            item.get("availability"),
            id
        );

        return rows > 0
                ? "Menu Item Updated Successfully!"
                : "Menu Item Not Found!";
    }

    // 5. Delete Menu Item
    @DeleteMapping("/{id}")
    public String deleteMenuItem(@PathVariable int id) {
        String sql = "DELETE FROM MENU_ITEM WHERE ITEM_ID = ?";
        int rows = jdbcTemplate.update(sql, id);

        return rows > 0
                ? "Menu Item Deleted Successfully!"
                : "Menu Item Not Found!";
    }
}