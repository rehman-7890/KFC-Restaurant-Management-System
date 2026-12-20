package com.kfc.backend;

import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.web.bind.annotation.*;

import java.sql.Date;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/employees")
public class EmployeeController {

    private final JdbcTemplate jdbcTemplate;

    public EmployeeController(JdbcTemplate jdbcTemplate) {
        this.jdbcTemplate = jdbcTemplate;
    }

    // 1. Display All Employees
    @GetMapping
    public List<Map<String, Object>> getAllEmployees() {
        String sql = """
            SELECT EMPLOYEE_ID, BRANCH_ID, EMPLOYEE_NAME,
                   PHONE, EMAIL, DESIGNATION, SALARY, HIRE_DATE
            FROM EMPLOYEE
            ORDER BY EMPLOYEE_ID
            """;

        return jdbcTemplate.queryForList(sql);
    }

    // 2. Add New Employee
    @PostMapping
    public String addEmployee(@RequestBody Map<String, String> employee) {
        String sql = """
            INSERT INTO EMPLOYEE
            (EMPLOYEE_ID, BRANCH_ID, EMPLOYEE_NAME, PHONE,
             EMAIL, DESIGNATION, SALARY, HIRE_DATE)
            VALUES (SEQ_EMPLOYEE.NEXTVAL, ?, ?, ?, ?, ?, ?, ?)
            """;

        jdbcTemplate.update(sql,
            Integer.parseInt(employee.get("branchId")),
            employee.get("employeeName"),
            employee.get("phone"),
            employee.get("email"),
            employee.get("designation"),
            new java.math.BigDecimal(employee.get("salary")),
            Date.valueOf(employee.get("hireDate"))
        );

        return "Employee Added Successfully!";
    }

    // 3. Search Employee By ID
    @GetMapping("/{id}")
    public List<Map<String, Object>> getEmployeeById(@PathVariable int id) {
        String sql = """
            SELECT EMPLOYEE_ID, BRANCH_ID, EMPLOYEE_NAME,
                   PHONE, EMAIL, DESIGNATION, SALARY, HIRE_DATE
            FROM EMPLOYEE
            WHERE EMPLOYEE_ID = ?
            """;

        return jdbcTemplate.queryForList(sql, id);
    }

    // 4. Update Employee
    @PutMapping("/{id}")
    public String updateEmployee(
            @PathVariable int id,
            @RequestBody Map<String, String> employee) {

        String sql = """
            UPDATE EMPLOYEE
            SET BRANCH_ID = ?, EMPLOYEE_NAME = ?, PHONE = ?,
                EMAIL = ?, DESIGNATION = ?, SALARY = ?, HIRE_DATE = ?
            WHERE EMPLOYEE_ID = ?
            """;

        int rows = jdbcTemplate.update(sql,
            Integer.parseInt(employee.get("branchId")),
            employee.get("employeeName"),
            employee.get("phone"),
            employee.get("email"),
            employee.get("designation"),
            new java.math.BigDecimal(employee.get("salary")),
            Date.valueOf(employee.get("hireDate")),
            id
        );

        return rows > 0
                ? "Employee Updated Successfully!"
                : "Employee Not Found!";
    }

    // 5. Delete Employee
    @DeleteMapping("/{id}")
    public String deleteEmployee(@PathVariable int id) {
        String sql = "DELETE FROM EMPLOYEE WHERE EMPLOYEE_ID = ?";
        int rows = jdbcTemplate.update(sql, id);

        return rows > 0
                ? "Employee Deleted Successfully!"
                : "Employee Not Found!";
    }
}