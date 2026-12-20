package com.kfc.backend;

import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/categories")
public class MenuCategoryController {

    private final JdbcTemplate jdbcTemplate;

    public MenuCategoryController(JdbcTemplate jdbcTemplate) {
        this.jdbcTemplate = jdbcTemplate;
    }

    // 1. Display All Categories
    @GetMapping
    public List<Map<String, Object>> getAllCategories() {
        String sql = """
            SELECT CATEGORY_ID, CATEGORY_NAME, DESCRIPTION
            FROM MENU_CATEGORY
            ORDER BY CATEGORY_ID
            """;

        return jdbcTemplate.queryForList(sql);
    }

    // 2. Add New Category
    @PostMapping
    public String addCategory(@RequestBody Map<String, String> category) {
        String sql = """
            INSERT INTO MENU_CATEGORY
            (CATEGORY_ID, CATEGORY_NAME, DESCRIPTION)
            VALUES (SEQ_MENU_CATEGORY.NEXTVAL, ?, ?)
            """;

        jdbcTemplate.update(sql,
            category.get("categoryName"),
            category.get("description")
        );

        return "Category Added Successfully!";
    }

    // 3. Search Category By ID
    @GetMapping("/{id}")
    public List<Map<String, Object>> getCategoryById(@PathVariable int id) {
        String sql = """
            SELECT CATEGORY_ID, CATEGORY_NAME, DESCRIPTION
            FROM MENU_CATEGORY
            WHERE CATEGORY_ID = ?
            """;

        return jdbcTemplate.queryForList(sql, id);
    }

    // 4. Update Category
    @PutMapping("/{id}")
    public String updateCategory(
            @PathVariable int id,
            @RequestBody Map<String, String> category) {

        String sql = """
            UPDATE MENU_CATEGORY
            SET CATEGORY_NAME = ?, DESCRIPTION = ?
            WHERE CATEGORY_ID = ?
            """;

        int rows = jdbcTemplate.update(sql,
            category.get("categoryName"),
            category.get("description"),
            id
        );

        return rows > 0
                ? "Category Updated Successfully!"
                : "Category Not Found!";
    }

    // 5. Delete Category
    @DeleteMapping("/{id}")
    public String deleteCategory(@PathVariable int id) {
        String sql = "DELETE FROM MENU_CATEGORY WHERE CATEGORY_ID = ?";
        int rows = jdbcTemplate.update(sql, id);

        return rows > 0
                ? "Category Deleted Successfully!"
                : "Category Not Found!";
    }
}