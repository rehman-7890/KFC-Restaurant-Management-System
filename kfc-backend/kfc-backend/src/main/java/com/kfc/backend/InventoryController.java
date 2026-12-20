package com.kfc.backend;

import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.web.bind.annotation.*;

import java.math.BigDecimal;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/inventory")
public class InventoryController {

    private final JdbcTemplate jdbcTemplate;

    public InventoryController(JdbcTemplate jdbcTemplate) {
        this.jdbcTemplate = jdbcTemplate;
    }

    // 1. Get All Inventory
    @GetMapping
    public List<Map<String, Object>> getAllInventory() {

        String sql = """
            SELECT INVENTORY_ID, BRANCH_ID, INGREDIENT_NAME,
                   QUANTITY, UNIT, REORDER_LEVEL, LAST_UPDATED
            FROM INVENTORY
            ORDER BY INVENTORY_ID
            """;

        return jdbcTemplate.queryForList(sql);
    }

    // 2. Add Inventory
    @PostMapping
    public String addInventory(@RequestBody Map<String, String> inventory) {

        String sql = """
            INSERT INTO INVENTORY
            (INVENTORY_ID, BRANCH_ID, INGREDIENT_NAME,
             QUANTITY, UNIT, REORDER_LEVEL, LAST_UPDATED)
            VALUES (SEQ_INVENTORY.NEXTVAL, ?, ?, ?, ?, ?, SYSDATE)
            """;

        jdbcTemplate.update(sql,
            Integer.parseInt(inventory.get("branchId")),
            inventory.get("ingredientName"),
            new BigDecimal(inventory.get("quantity")),
            inventory.get("unit"),
            new BigDecimal(inventory.get("reorderLevel"))
        );

        return "Inventory Added Successfully!";
    }

    // 3. Get Inventory By ID
    @GetMapping("/{id}")
    public List<Map<String, Object>> getInventoryById(@PathVariable int id) {

        String sql = """
            SELECT INVENTORY_ID, BRANCH_ID, INGREDIENT_NAME,
                   QUANTITY, UNIT, REORDER_LEVEL, LAST_UPDATED
            FROM INVENTORY
            WHERE INVENTORY_ID = ?
            """;

        return jdbcTemplate.queryForList(sql, id);
    }

    // 4. Update Inventory
    @PutMapping("/{id}")
    public String updateInventory(
            @PathVariable int id,
            @RequestBody Map<String, String> inventory) {

        String sql = """
            UPDATE INVENTORY
            SET BRANCH_ID = ?,
                INGREDIENT_NAME = ?,
                QUANTITY = ?,
                UNIT = ?,
                REORDER_LEVEL = ?
            WHERE INVENTORY_ID = ?
            """;

        int rows = jdbcTemplate.update(sql,
            Integer.parseInt(inventory.get("branchId")),
            inventory.get("ingredientName"),
            new BigDecimal(inventory.get("quantity")),
            inventory.get("unit"),
            new BigDecimal(inventory.get("reorderLevel")),
            id
        );

        return rows > 0
                ? "Inventory Updated Successfully!"
                : "Inventory Not Found!";
    }

    // 5. Delete Inventory
    @DeleteMapping("/{id}")
    public String deleteInventory(@PathVariable int id) {

        String sql = "DELETE FROM INVENTORY WHERE INVENTORY_ID = ?";

        int rows = jdbcTemplate.update(sql, id);

        return rows > 0
                ? "Inventory Deleted Successfully!"
                : "Inventory Not Found!";
    }
}