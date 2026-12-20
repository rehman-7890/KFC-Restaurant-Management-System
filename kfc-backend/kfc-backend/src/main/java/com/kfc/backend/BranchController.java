package com.kfc.backend;

import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.web.bind.annotation.*;

import java.sql.Date;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/branches")
public class BranchController {

    private final JdbcTemplate jdbcTemplate;

    public BranchController(JdbcTemplate jdbcTemplate) {
        this.jdbcTemplate = jdbcTemplate;
    }

    // 1. Display All Branches
    @GetMapping
    public List<Map<String, Object>> getAllBranches() {
        String sql = """
            SELECT BRANCH_ID, LOCATION_ID, BRANCH_NAME,
                   BRANCH_PHONE, OPENING_DATE, BRANCH_STATUS
            FROM BRANCH
            ORDER BY BRANCH_ID
            """;

        return jdbcTemplate.queryForList(sql);
    }

    // 2. Add New Branch
    @PostMapping
    public String addBranch(@RequestBody Map<String, String> branch) {

        String sql = """
            INSERT INTO BRANCH
            (BRANCH_ID, LOCATION_ID, BRANCH_NAME,
             BRANCH_PHONE, OPENING_DATE, BRANCH_STATUS)
            VALUES (SEQ_BRANCH.NEXTVAL, ?, ?, ?, ?, ?)
            """;

        jdbcTemplate.update(sql,
            Integer.parseInt(branch.get("locationId")),
            branch.get("branchName"),
            branch.get("branchPhone"),
            Date.valueOf(branch.get("openingDate")),
            branch.get("branchStatus")
        );

        return "Branch Added Successfully!";
    }

    // 3. Search Branch By ID
    @GetMapping("/{id}")
    public List<Map<String, Object>> getBranchById(@PathVariable int id) {

        String sql = """
            SELECT BRANCH_ID, LOCATION_ID, BRANCH_NAME,
                   BRANCH_PHONE, OPENING_DATE, BRANCH_STATUS
            FROM BRANCH
            WHERE BRANCH_ID = ?
            """;

        return jdbcTemplate.queryForList(sql, id);
    }

    // 4. Update Branch
    @PutMapping("/{id}")
    public String updateBranch(
            @PathVariable int id,
            @RequestBody Map<String, String> branch) {

        String sql = """
            UPDATE BRANCH
            SET LOCATION_ID = ?, BRANCH_NAME = ?,
                BRANCH_PHONE = ?, OPENING_DATE = ?,
                BRANCH_STATUS = ?
            WHERE BRANCH_ID = ?
            """;

        int rows = jdbcTemplate.update(sql,
            Integer.parseInt(branch.get("locationId")),
            branch.get("branchName"),
            branch.get("branchPhone"),
            Date.valueOf(branch.get("openingDate")),
            branch.get("branchStatus"),
            id
        );

        return rows > 0
                ? "Branch Updated Successfully!"
                : "Branch Not Found!";
    }

    // 5. Delete Branch
    @DeleteMapping("/{id}")
    public String deleteBranch(@PathVariable int id) {

        String sql = "DELETE FROM BRANCH WHERE BRANCH_ID = ?";

        int rows = jdbcTemplate.update(sql, id);

        return rows > 0
                ? "Branch Deleted Successfully!"
                : "Branch Not Found!";
    }
}