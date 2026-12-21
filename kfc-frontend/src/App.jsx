import { useState, useEffect } from "react";
import api from "./api";
import "./App.css";

const emptyEmployee = {
  branchId: "",
  employeeName: "",
  phone: "",
  email: "",
  designation: "",
  salary: "",
  hireDate: ""
};

const emptyCustomer = {
  firstName: "",
  lastName: "",
  phone: "",
  email: "",
  gender: "Male"
};

const emptyInventory = {
  branchId: "",
  ingredientName: "",
  quantity: "",
  unit: "",
  reorderLevel: ""
};

const getId = (row, upper, lower) =>
  row?.[upper] ?? row?.[lower];

const getDate = (value) => {
  if (!value) return "";
  const text = String(value);
  return /^\d{4}-\d{2}-\d{2}/.test(text)
    ? text.substring(0, 10)
    : "";
};

// MENU ITEM IMAGES
const getMenuImage = (item, index) => {
  const name = String(
    item.ITEM_NAME ?? item.itemName ?? ""
  ).toLowerCase();

  if (name.includes("burger") || name.includes("zinger")) {
    return "https://images.unsplash.com/photo-1568901346375-23c9450c58cd?w=600";
  }

  if (name.includes("fries")) {
    return "https://images.unsplash.com/photo-1573080496219-bb080dd4f877?w=600";
  }

  if (
    name.includes("chicken") ||
    name.includes("broast") ||
    name.includes("drumstick")
  ) {
    return "https://images.unsplash.com/photo-1562967914-608f82629710?w=600";
  }

  if (name.includes("pizza")) {
    return "https://images.unsplash.com/photo-1513104890138-7c749659a591?w=600";
  }

  if (name.includes("sandwich") || name.includes("wrap")) {
    return "https://images.unsplash.com/photo-1553909489-cd47e0ef937f?w=600";
  }

  if (
    name.includes("drink") ||
    name.includes("cola") ||
    name.includes("pepsi") ||
    name.includes("juice")
  ) {
    return "https://images.unsplash.com/photo-1544145945-f90425340c7e?w=600";
  }

  if (name.includes("ice cream") || name.includes("dessert")) {
    return "https://images.unsplash.com/photo-1563805042-7684c019e1cb?w=600";
  }

  if (name.includes("nugget")) {
    return "https://images.unsplash.com/photo-1562967914-608f82629710?w=600";
  }

  if (name.includes("rice") || name.includes("biryani")) {
    return "https://images.unsplash.com/photo-1512058564366-18510be2db19?w=600";
  }

  if (name.includes("cake")) {
    return "https://images.unsplash.com/photo-1578985545062-69928b1d9587?w=600";
  }

  if (name.includes("coffee") || name.includes("tea")) {
    return "https://images.unsplash.com/photo-1509042239860-f550ce710b93?w=600";
  }

  const fallbackImages = [
    "https://images.unsplash.com/photo-1568901346375-23c9450c58cd?w=600",
    "https://images.unsplash.com/photo-1573080496219-bb080dd4f877?w=600",
    "https://images.unsplash.com/photo-1562967914-608f82629710?w=600",
    "https://images.unsplash.com/photo-1513104890138-7c749659a591?w=600",
    "https://images.unsplash.com/photo-1544145945-f90425340c7e?w=600",
    "https://images.unsplash.com/photo-1563805042-7684c019e1cb?w=600"
  ];

  return fallbackImages[index % fallbackImages.length];
};

function App() {
  const [activePage, setActivePage] = useState("Home");

  const [branches, setBranches] = useState([]);
  const [menuItems, setMenuItems] = useState([]);
  const [cart, setCart] = useState([]);

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState(null);
  const [checkoutLoading, setCheckoutLoading] = useState(false);

  // SMART AI ASSISTANT
  const [aiOpen, setAiOpen] = useState(false);
  const [aiInput, setAiInput] = useState("");
  const [aiLoading, setAiLoading] = useState(false);

  const [aiMessages, setAiMessages] = useState([
  {
    role: "assistant",
    text: "Assalamualaikum! Welcome to KFC. I am your Smart AI Assistant. How can I help you today?",
    items: []
  }
]);

  // DASHBOARD
  const [dashboard, setDashboard] = useState(null);
  const [dashboardLoading, setDashboardLoading] = useState(false);
  const [dashboardError, setDashboardError] = useState("");
  const [recentOrders, setRecentOrders] = useState([]);

  // ORDER STATUS MANAGEMENT
  const [orderStatusDrafts, setOrderStatusDrafts] = useState({});
  const [orderStatusSaving, setOrderStatusSaving] = useState(null);
  const [orderStatusMessage, setOrderStatusMessage] = useState("");
  const [orderStatusError, setOrderStatusError] = useState("");

  // EMPLOYEES
  const [employees, setEmployees] = useState([]);
  const [employeeForm, setEmployeeForm] = useState(emptyEmployee);
  const [employeeSearch, setEmployeeSearch] = useState("");
  const [editingEmployeeId, setEditingEmployeeId] = useState(null);
  const [employeeLoading, setEmployeeLoading] = useState(false);
  const [employeeSaving, setEmployeeSaving] = useState(false);
  const [employeeError, setEmployeeError] = useState("");
  const [employeeMessage, setEmployeeMessage] = useState("");

  // CUSTOMERS
  const [customers, setCustomers] = useState([]);
  const [customerForm, setCustomerForm] = useState(emptyCustomer);
  const [customerSearch, setCustomerSearch] = useState("");
  const [editingCustomerId, setEditingCustomerId] = useState(null);
  const [customerLoading, setCustomerLoading] = useState(false);
  const [customerSaving, setCustomerSaving] = useState(false);
  const [customerError, setCustomerError] = useState("");
  const [customerMessage, setCustomerMessage] = useState("");

  // INVENTORY
  const [inventory, setInventory] = useState([]);
  const [inventoryForm, setInventoryForm] = useState(emptyInventory);
  const [inventorySearch, setInventorySearch] = useState("");
  const [editingInventoryId, setEditingInventoryId] = useState(null);
  const [inventoryLoading, setInventoryLoading] = useState(false);
  const [inventorySaving, setInventorySaving] = useState(false);
  const [inventoryError, setInventoryError] = useState("");
  const [inventoryMessage, setInventoryMessage] = useState("");

  // CHECKOUT
  const [customer, setCustomer] = useState({
    firstName: "",
    lastName: "",
    phone: "",
    email: "",
    gender: "Male",
    branchId: "",
    orderType: "Delivery",
    paymentMethod: "Cash"
  });

  const todayDate = new Date().toLocaleDateString("en-CA");

  // LOAD BRANCHES
  useEffect(() => {
    let ignore = false;

    const fetchBranches = async () => {
      try {
        const response = await api.get("/branches");

        if (!ignore) {
          setBranches(
            Array.isArray(response.data) ? response.data : []
          );
        }
      } catch (err) {
        console.error("Branch loading error:", err);
      }
    };

    fetchBranches();

    return () => {
      ignore = true;
    };
  }, []);

  // LOAD MENU
  useEffect(() => {
    if (activePage !== "Menu") return;

    let ignore = false;

    const fetchMenu = async () => {
      try {
        setLoading(true);
        setError("");

        const response = await api.get("/menu-items");

        if (!ignore) {
          setMenuItems(
            Array.isArray(response.data) ? response.data : []
          );
        }
      } catch (err) {
        if (!ignore) {
          console.error(err);
          setError("Unable to load menu items.");
        }
      } finally {
        if (!ignore) setLoading(false);
      }
    };

    fetchMenu();

    return () => {
      ignore = true;
    };
  }, [activePage]);

  // DASHBOARD DATA
  const loadDashboard = async () => {
    try {
      setDashboardLoading(true);
      setDashboardError("");

      const response = await api.get("/dashboard/summary");
      setDashboard(response.data);

      const ordersResponse = await api.get("/orders");
      const data = ordersResponse.data;

      const list = Array.isArray(data)
        ? data
        : data.content || data.data || [];

      setRecentOrders(list);
    } catch (err) {
      console.error(err);
      setDashboardError("Unable to load dashboard data.");
    } finally {
      setDashboardLoading(false);
    }
  };

  useEffect(() => {
    if (
      activePage !== "Dashboard" &&
      activePage !== "Orders" &&
      activePage !== "Reports"
    ) {
      return;
    }

    let ignore = false;

    const fetchDashboard = async () => {
      try {
        setDashboardLoading(true);
        setDashboardError("");

        const response = await api.get("/dashboard/summary");

        if (ignore) return;

        setDashboard(response.data);

        const ordersResponse = await api.get("/orders");

        if (ignore) return;

        const data = ordersResponse.data;
        const list = Array.isArray(data)
          ? data
          : data.content || data.data || [];

        setRecentOrders(list);
      } catch (err) {
        if (!ignore) {
          console.error(err);
          setDashboardError("Unable to load dashboard data.");
        }
      } finally {
        if (!ignore) setDashboardLoading(false);
      }
    };

    fetchDashboard();

    return () => {
      ignore = true;
    };
  }, [activePage]);

  // UPDATE ORDER STATUS
  const updateOrderStatus = async (orderId, newStatus) => {
    try {
      setOrderStatusSaving(orderId);
      setOrderStatusMessage("");
      setOrderStatusError("");

      const response = await api.put(
        `/orders/${orderId}/status`,
        {
          orderStatus: newStatus
        }
      );

      if (
        response.data !==
        "Order Status Updated Successfully!"
      ) {
        setOrderStatusError(
          typeof response.data === "string"
            ? response.data
            : "Unable to update order status."
        );
        return;
      }

      setRecentOrders((previous) =>
        previous.map((order) => {
          const id = getId(order, "ORDER_ID", "orderId");

          if (String(id) === String(orderId)) {
            return {
              ...order,
              ORDER_STATUS: newStatus,
              orderStatus: newStatus
            };
          }

          return order;
        })
      );

      setOrderStatusDrafts((previous) => {
        const updated = { ...previous };
        delete updated[orderId];
        return updated;
      });

      setOrderStatusMessage(
        `Order #${orderId} status updated to ${newStatus} successfully!`
      );

    } catch (err) {
      console.error("Order Status Update Error:", err);

      setOrderStatusError(
        err.response?.data?.message ||
        "Unable to update order status. Please try again."
      );
    } finally {
      setOrderStatusSaving(null);
    }
  };

  // EMPLOYEE MANAGEMENT
  const loadEmployees = async () => {
    try {
      setEmployeeLoading(true);
      setEmployeeError("");

      const response = await api.get("/employees");

      setEmployees(
        Array.isArray(response.data) ? response.data : []
      );
    } catch (err) {
      console.error(err);
      setEmployeeError("Unable to load employees.");
    } finally {
      setEmployeeLoading(false);
    }
  };

  useEffect(() => {
    if (activePage !== "Employees") return;

    let ignore = false;

    const fetchEmployees = async () => {
      try {
        setEmployeeLoading(true);

        const response = await api.get("/employees");

        if (!ignore) {
          setEmployees(
            Array.isArray(response.data) ? response.data : []
          );
          setEmployeeError("");
        }
      } catch (err) {
        if (!ignore) {
          console.error(err);
          setEmployeeError("Unable to load employees.");
        }
      } finally {
        if (!ignore) setEmployeeLoading(false);
      }
    };

    fetchEmployees();

    return () => {
      ignore = true;
    };
  }, [activePage]);

  const handleEmployeeChange = (e) => {
    const { name, value } = e.target;

    setEmployeeForm((previous) => ({
      ...previous,
      [name]: value
    }));
  };

  const resetEmployeeForm = () => {
    setEmployeeForm(emptyEmployee);
    setEditingEmployeeId(null);
  };

  const saveEmployee = async (e) => {
    e.preventDefault();

    try {
      setEmployeeSaving(true);
      setEmployeeError("");
      setEmployeeMessage("");

      const data = {
        branchId: Number(employeeForm.branchId),
        employeeName: employeeForm.employeeName.trim(),
        phone: employeeForm.phone.trim(),
        email: employeeForm.email.trim(),
        designation: employeeForm.designation,
        salary: Number(employeeForm.salary),
        hireDate: employeeForm.hireDate
      };

      if (editingEmployeeId !== null) {
        await api.put(`/employees/${editingEmployeeId}`, data);
        setEmployeeMessage("Employee updated successfully!");
      } else {
        await api.post("/employees", data);
        setEmployeeMessage("Employee added successfully!");
      }

      resetEmployeeForm();
      await loadEmployees();
    } catch (err) {
      console.error(err);
      setEmployeeError(
        err.response?.data?.message || "Unable to save employee."
      );
    } finally {
      setEmployeeSaving(false);
    }
  };

  const editEmployee = (item) => {
    const id = getId(item, "EMPLOYEE_ID", "employeeId");

    setEditingEmployeeId(id);

    setEmployeeForm({
      branchId: String(getId(item, "BRANCH_ID", "branchId") ?? ""),
      employeeName: getId(item, "EMPLOYEE_NAME", "employeeName") ?? "",
      phone: getId(item, "PHONE", "phone") ?? "",
      email: getId(item, "EMAIL", "email") ?? "",
      designation: getId(item, "DESIGNATION", "designation") ?? "",
      salary: String(getId(item, "SALARY", "salary") ?? ""),
      hireDate: getDate(getId(item, "HIRE_DATE", "hireDate"))
    });

    setEmployeeError("");
    setEmployeeMessage("");
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const deleteEmployee = async (id) => {
    if (!window.confirm("Delete this employee?")) return;

    try {
      await api.delete(`/employees/${id}`);
      setEmployeeMessage("Employee deleted successfully!");

      if (editingEmployeeId === id) resetEmployeeForm();

      await loadEmployees();
    } catch (err) {
      console.error(err);
      setEmployeeError(
        "Unable to delete employee. Employee may be linked to other records."
      );
    }
  };

  const filteredEmployees = employees.filter((item) => {
    const search = employeeSearch.toLowerCase();

    return [
      getId(item, "EMPLOYEE_ID", "employeeId"),
      getId(item, "EMPLOYEE_NAME", "employeeName"),
      getId(item, "EMAIL", "email"),
      getId(item, "DESIGNATION", "designation"),
      getId(item, "BRANCH_ID", "branchId")
    ].some((value) =>
      String(value ?? "").toLowerCase().includes(search)
    );
  });

  // CUSTOMER MANAGEMENT
  const loadCustomers = async () => {
    try {
      setCustomerLoading(true);
      setCustomerError("");

      const response = await api.get("/customers");

      setCustomers(
        Array.isArray(response.data) ? response.data : []
      );
    } catch (err) {
      console.error(err);
      setCustomerError("Unable to load customers.");
    } finally {
      setCustomerLoading(false);
    }
  };

  useEffect(() => {
    if (activePage !== "Customers") return;

    let ignore = false;

    const fetchCustomers = async () => {
      try {
        setCustomerLoading(true);

        const response = await api.get("/customers");

        if (!ignore) {
          setCustomers(
            Array.isArray(response.data) ? response.data : []
          );
          setCustomerError("");
        }
      } catch (err) {
        if (!ignore) {
          console.error(err);
          setCustomerError("Unable to load customers.");
        }
      } finally {
        if (!ignore) setCustomerLoading(false);
      }
    };

    fetchCustomers();

    return () => {
      ignore = true;
    };
  }, [activePage]);

  const handleCustomerFormChange = (e) => {
    const { name, value } = e.target;

    setCustomerForm((previous) => ({
      ...previous,
      [name]: value
    }));
  };

  const resetCustomerForm = () => {
    setCustomerForm(emptyCustomer);
    setEditingCustomerId(null);
  };

  const saveCustomer = async (e) => {
    e.preventDefault();

    try {
      setCustomerSaving(true);
      setCustomerError("");
      setCustomerMessage("");

      const data = {
        firstName: customerForm.firstName.trim(),
        lastName: customerForm.lastName.trim(),
        phone: customerForm.phone.trim(),
        email: customerForm.email.trim(),
        gender: customerForm.gender
      };

      if (editingCustomerId !== null) {
        await api.put(`/customers/${editingCustomerId}`, data);
        setCustomerMessage("Customer updated successfully!");
      } else {
        await api.post("/customers", data);
        setCustomerMessage("Customer added successfully!");
      }

      resetCustomerForm();
      await loadCustomers();
    } catch (err) {
      console.error(err);
      setCustomerError(
        err.response?.data?.message || "Unable to save customer."
      );
    } finally {
      setCustomerSaving(false);
    }
  };

  const editCustomer = (item) => {
    setEditingCustomerId(
      getId(item, "CUSTOMER_ID", "customerId")
    );

    setCustomerForm({
      firstName: getId(item, "FIRST_NAME", "firstName") ?? "",
      lastName: getId(item, "LAST_NAME", "lastName") ?? "",
      phone: getId(item, "PHONE", "phone") ?? "",
      email: getId(item, "EMAIL", "email") ?? "",
      gender: getId(item, "GENDER", "gender") ?? "Male"
    });

    setCustomerError("");
    setCustomerMessage("");
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const deleteCustomer = async (id) => {
    if (!window.confirm("Delete this customer?")) return;

    try {
      await api.delete(`/customers/${id}`);
      setCustomerMessage("Customer deleted successfully!");

      if (editingCustomerId === id) resetCustomerForm();

      await loadCustomers();
    } catch (err) {
      console.error(err);
      setCustomerError(
        "Unable to delete customer. This customer may be linked to existing orders."
      );
    }
  };

  const filteredCustomers = customers.filter((item) => {
    const search = customerSearch.toLowerCase();

    return [
      getId(item, "CUSTOMER_ID", "customerId"),
      getId(item, "FIRST_NAME", "firstName"),
      getId(item, "LAST_NAME", "lastName"),
      getId(item, "PHONE", "phone"),
      getId(item, "EMAIL", "email")
    ].some((value) =>
      String(value ?? "").toLowerCase().includes(search)
    );
  });

  // INVENTORY MANAGEMENT
  const loadInventory = async () => {
    try {
      setInventoryLoading(true);
      setInventoryError("");

      const response = await api.get("/inventory");

      setInventory(
        Array.isArray(response.data) ? response.data : []
      );
    } catch (err) {
      console.error(err);
      setInventoryError("Unable to load inventory.");
    } finally {
      setInventoryLoading(false);
    }
  };

  useEffect(() => {
    if (activePage !== "Inventory") return;

    let ignore = false;

    const fetchInventoryData = async () => {
      try {
        setInventoryLoading(true);

        const [inventoryResponse, branchResponse] = await Promise.all([
          api.get("/inventory"),
          api.get("/branches")
        ]);

        if (!ignore) {
          setInventory(
            Array.isArray(inventoryResponse.data)
              ? inventoryResponse.data
              : []
          );

          setBranches(
            Array.isArray(branchResponse.data)
              ? branchResponse.data
              : []
          );

          setInventoryError("");
        }
      } catch (err) {
        if (!ignore) {
          console.error(err);
          setInventoryError("Unable to load inventory.");
        }
      } finally {
        if (!ignore) setInventoryLoading(false);
      }
    };

    fetchInventoryData();

    return () => {
      ignore = true;
    };
  }, [activePage]);

  const handleInventoryChange = (e) => {
    const { name, value } = e.target;

    setInventoryForm((previous) => ({
      ...previous,
      [name]: value
    }));
  };

  const resetInventoryForm = () => {
    setInventoryForm(emptyInventory);
    setEditingInventoryId(null);
  };

  const saveInventory = async (e) => {
    e.preventDefault();

    try {
      setInventorySaving(true);
      setInventoryError("");
      setInventoryMessage("");

      const data = {
        branchId: Number(inventoryForm.branchId),
        ingredientName: inventoryForm.ingredientName.trim(),
        quantity: Number(inventoryForm.quantity),
        unit: inventoryForm.unit.trim(),
        reorderLevel: Number(inventoryForm.reorderLevel)
      };

      if (editingInventoryId !== null) {
        await api.put(`/inventory/${editingInventoryId}`, data);
        setInventoryMessage("Inventory updated successfully!");
      } else {
        await api.post("/inventory", data);
        setInventoryMessage("Inventory added successfully!");
      }

      resetInventoryForm();
      await loadInventory();
    } catch (err) {
      console.error(err);
      setInventoryError(
        err.response?.data?.message ||
        "Unable to save inventory. Check the entered information."
      );
    } finally {
      setInventorySaving(false);
    }
  };

  const editInventory = (item) => {
    const id = getId(item, "INVENTORY_ID", "inventoryId");

    setEditingInventoryId(id);

    setInventoryForm({
      branchId: String(getId(item, "BRANCH_ID", "branchId") ?? ""),
      ingredientName: getId(item, "INGREDIENT_NAME", "ingredientName") ?? "",
      quantity: String(getId(item, "QUANTITY", "quantity") ?? ""),
      unit: getId(item, "UNIT", "unit") ?? "",
      reorderLevel: String(getId(item, "REORDER_LEVEL", "reorderLevel") ?? "")
    });

    setInventoryError("");
    setInventoryMessage("");
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const deleteInventory = async (id) => {
    if (!window.confirm("Delete this inventory record?")) return;

    try {
      await api.delete(`/inventory/${id}`);
      setInventoryMessage("Inventory deleted successfully!");

      if (editingInventoryId === id) resetInventoryForm();

      await loadInventory();
    } catch (err) {
      console.error(err);
      setInventoryError("Unable to delete inventory record.");
    }
  };

  const filteredInventory = inventory.filter((item) => {
    const search = inventorySearch.toLowerCase();

    return [
      getId(item, "INVENTORY_ID", "inventoryId"),
      getId(item, "INGREDIENT_NAME", "ingredientName"),
      getId(item, "UNIT", "unit"),
      getId(item, "BRANCH_ID", "branchId")
    ].some((value) =>
      String(value ?? "").toLowerCase().includes(search)
    );
  });

  const lowStockCount = inventory.filter((item) => {
    const quantity = Number(
      getId(item, "QUANTITY", "quantity") ?? 0
    );

    const reorder = Number(
      getId(item, "REORDER_LEVEL", "reorderLevel") ?? 0
    );

    return quantity <= reorder;
  }).length;

  // CART
  const addToCart = (item) => {
    setCart((previous) => {
      const id = getId(item, "ITEM_ID", "itemId");

      const existing = previous.find(
        (row) => getId(row, "ITEM_ID", "itemId") === id
      );

      if (existing) {
        return previous.map((row) =>
          getId(row, "ITEM_ID", "itemId") === id
            ? { ...row, quantity: row.quantity + 1 }
            : row
        );
      }

      return [...previous, { ...item, quantity: 1 }];
    });
  };

  const increaseQuantity = (id) => {
    setCart((previous) =>
      previous.map((item) =>
        getId(item, "ITEM_ID", "itemId") === id
          ? { ...item, quantity: item.quantity + 1 }
          : item
      )
    );
  };

  const decreaseQuantity = (id) => {
    setCart((previous) =>
      previous
        .map((item) =>
          getId(item, "ITEM_ID", "itemId") === id
            ? { ...item, quantity: item.quantity - 1 }
            : item
        )
        .filter((item) => item.quantity > 0)
    );
  };

  const removeItem = (id) => {
    setCart((previous) =>
      previous.filter(
        (item) => getId(item, "ITEM_ID", "itemId") !== id
      )
    );
  };

  const totalAmount = cart.reduce(
    (total, item) =>
      total + Number(getId(item, "PRICE", "price") ?? 0) * item.quantity,
    0
  );

  // SMART AI ASSISTANT
  const sendAIMessage = async (e, presetMessage = "") => {

    if (e) {
      e.preventDefault();
    }

    const message = presetMessage || aiInput.trim();

    if (!message || aiLoading) return;

    setAiMessages((previous) => [
      ...previous,
      {
        role: "user",
        text: message,
        items: []
      }
    ]);

    setAiInput("");
    setAiLoading(true);

    try {

      const response = await api.post("/ai/chat", {
        message
      });

      const data = response.data ?? {};

      let aiItems = [];

      if (Array.isArray(data.items) && data.items.length > 0) {

        aiItems = data.items.map((item) => ({
          itemId: item.itemId ?? item.ITEM_ID,
          itemName: item.itemName ?? item.ITEM_NAME,
          price: item.price ?? item.PRICE,
          quantity: Number(item.quantity ?? 1),
          availability:
            item.availability ?? item.AVAILABILITY ?? "Available"
        }));

      } else if (Array.isArray(data.menu) && data.menu.length > 0) {

        aiItems = data.menu.map((item) => ({
          itemId: item.ITEM_ID ?? item.itemId,
          itemName: item.ITEM_NAME ?? item.itemName,
          price: item.PRICE ?? item.price,
          quantity: 1,
          availability: item.AVAILABILITY ?? item.availability
        }));

      }

      setAiMessages((previous) => [
        ...previous,
        {
          role: "assistant",
          text: data.reply ??
            "I could not understand that request. Please try again.",
          items: aiItems,
          quickReplies: Array.isArray(data.quickReplies)
            ? data.quickReplies
            : []
        }
      ]);

    } catch (error) {

      console.error("AI Assistant Error:", error);

      setAiMessages((previous) => [
        ...previous,
        {
          role: "assistant",
          text: "Sorry! I could not connect to the server. Please check that the backend is running and try again.",
          items: [],
          quickReplies: []
        }
      ]);

    } finally {

      setAiLoading(false);

    }
  };

  // QUICK REPLY BUTTON CLICK
  const handleAIQuickReply = (option) => {
    sendAIMessage(null, option);
  };

  // Add AI-selected item to the existing shopping cart.
  const addAIItemToCart = (item) => {
    const itemId = item.itemId ?? item.ITEM_ID;
    const quantity = Math.max(1, Number(item.quantity ?? 1));

    const cartItem = {
      ITEM_ID: itemId,
      ITEM_NAME: item.itemName ?? item.ITEM_NAME,
      PRICE: item.price ?? item.PRICE,
      quantity
    };

    setCart((previous) => {
      const existing = previous.find(
        (row) => String(getId(row, "ITEM_ID", "itemId")) === String(itemId)
      );

      if (existing) {
        return previous.map((row) =>
          String(getId(row, "ITEM_ID", "itemId")) === String(itemId)
            ? {
                ...row,
                quantity: Number(row.quantity ?? 0) + quantity
              }
            : row
        );
      }

      return [...previous, cartItem];
    });
  };

  // CHECKOUT
  const handleCheckoutChange = (e) => {
    const { name, value } = e.target;

    setCustomer((previous) => ({
      ...previous,
      [name]: value
    }));
  };

  const placeOrder = async (e) => {
    e.preventDefault();

    if (cart.length === 0) {
      alert("Your cart is empty!");
      return;
    }

    try {
      setCheckoutLoading(true);
      setError("");

      const orderData = {
        ...customer,
        items: cart.map((item) => ({
          itemId: getId(item, "ITEM_ID", "itemId"),
          quantity: item.quantity
        }))
      };

      const response = await api.post("/checkout", orderData);

      setSuccess(response.data);
      setCart([]);

      setCustomer({
        firstName: "",
        lastName: "",
        phone: "",
        email: "",
        gender: "Male",
        branchId: "",
        orderType: "Delivery",
        paymentMethod: "Cash"
      });
    } catch (err) {
      console.error(err);
      setError(
        err.response?.data?.message ||
        "Order could not be placed. Please try again."
      );
    } finally {
      setCheckoutLoading(false);
    }
  };

  // NAVIGATION
  const navigate = (page) => {
    setSuccess(null);
    setError("");
    setActivePage(page);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  // DASHBOARD CARDS
  const dashboardCards = dashboard
    ? [
        {
          title: "Total Menu Items",
          value: dashboard.totalMenuItems ?? 0,
          icon: "🍗",
          page: "Menu"
        },
        {
          title: "Total Customers",
          value: dashboard.totalCustomers ?? 0,
          icon: "👥",
          page: "Customers"
        },
        {
          title: "Total Branches",
          value: dashboard.totalBranches ?? 0,
          icon: "🏢",
          page: "Branches"
        },
        {
          title: "Total Orders",
          value: dashboard.totalOrders ?? 0,
          icon: "🛒",
          page: "Orders"
        },
        {
          title: "Total Revenue",
          value: "Rs. " + Number(dashboard.totalRevenue ?? 0).toLocaleString(),
          icon: "💰",
          page: "Reports"
        },
        {
          title: "Total Employees",
          value: dashboard.totalEmployees ?? 0,
          icon: "👨‍💼",
          page: "Employees"
        },
        {
          title: "Low Stock Items",
          value: dashboard.lowStockItems ?? lowStockCount,
          icon: "📦",
          page: "Inventory"
        }
      ]
    : [];

  return (
    <div>
      {/* NAVBAR */}
      <header className="navbar">
        <div className="logo">KFC</div>

        <nav>
          {[
            "Home",
            "Dashboard",
            "Menu",
            "Employees",
            "Customers",
            "Inventory",
            "Orders",
            "Branches",
            "Reports",
            "About",
            "Contact"
          ].map((page) => (
            <button
              key={page}
              className={activePage === page ? "active" : ""}
              onClick={() => navigate(page)}
            >
              {page}
            </button>
          ))}
        </nav>

        <button className="cart" onClick={() => navigate("Cart")}>
          🛒 Cart (
          {cart.reduce((sum, item) => sum + item.quantity, 0)}
          )
        </button>
      </header>

      {/* HOME */}
      {activePage === "Home" && (
        <main>
          <section className="hero">
            <div>
              <h1>IT'S FINGER LICKIN' GOOD!</h1>
              <p>Welcome to KFC Restaurant Management System</p>
              <button
                className="main-btn"
                onClick={() => navigate("Menu")}
              >
                Explore Our Menu
              </button>
            </div>
          </section>

          <section className="features">
            <h2>Why Choose KFC?</h2>

            <div className="feature-grid">
              <div className="feature-card">
                🍗
                <h3>Fresh Chicken</h3>
              </div>

              <div className="feature-card">
                🚚
                <h3>Fast Delivery</h3>
              </div>

              <div className="feature-card">
                ⭐
                <h3>Quality Food</h3>
              </div>
            </div>
          </section>
        </main>
      )}

      {/* DASHBOARD */}
      {activePage === "Dashboard" && (
        <section className="dashboard-section">
          <div className="dashboard-heading">
            <div>
              <h1>Admin Dashboard</h1>
              <p>KFC Restaurant Management Overview</p>
            </div>

            <button
              className="refresh-btn"
              onClick={loadDashboard}
              disabled={dashboardLoading}
            >
              {dashboardLoading ? "Refreshing..." : "↻ Refresh Dashboard"}
            </button>
          </div>

          {dashboardLoading && <p>Loading dashboard...</p>}

          {dashboardError && (
            <p className="dashboard-error">{dashboardError}</p>
          )}

          {dashboard && (
            <>
              <div className="dashboard-grid">
                {dashboardCards.map((card) => (
                  <div
                    className="dashboard-card clickable-card"
                    key={card.title}
                    onClick={() => navigate(card.page)}
                    role="button"
                    tabIndex={0}
                    onKeyDown={(e) => {
                      if (e.key === "Enter" || e.key === " ") {
                        e.preventDefault();
                        navigate(card.page);
                      }
                    }}
                  >
                    <div className="dashboard-icon">{card.icon}</div>

                    <div>
                      <p>{card.title}</p>
                      <h2>{card.value}</h2>
                    </div>
                  </div>
                ))}
              </div>

              <div className="recent-orders">
                <h2>Recent Orders</h2>

                {recentOrders.length > 0 ? (
                  <div className="table-container">
                    <table>
                      <thead>
                        <tr>
                          <th>Order ID</th>
                          <th>Customer ID</th>
                          <th>Order Date</th>
                          <th>Order Type</th>
                          <th>Amount</th>
                          <th>Status</th>
                        </tr>
                      </thead>

                      <tbody>
                        {recentOrders.slice(0, 5).map((order, index) => (
                          <tr key={getId(order, "ORDER_ID", "orderId") ?? index}>
                            <td>{getId(order, "ORDER_ID", "orderId") ?? "-"}</td>
                            <td>{getId(order, "CUSTOMER_ID", "customerId") ?? "-"}</td>
                            <td>{getDate(getId(order, "ORDER_DATE", "orderDate")) || "-"}</td>
                            <td>{getId(order, "ORDER_TYPE", "orderType") ?? "-"}</td>
                            <td>
                              Rs. {Number(
                                getId(order, "TOTAL_AMOUNT", "totalAmount") ?? 0
                              ).toLocaleString()}
                            </td>
                            <td>
                              {getId(order, "ORDER_STATUS", "orderStatus") ?? "-"}
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                ) : (
                  <p className="dashboard-message">
                    No recent orders available.
                  </p>
                )}
              </div>
            </>
          )}
        </section>
      )}

      {/* MENU */}
      {activePage === "Menu" && (
        <section className="menu-section">
          <h1>Our Menu</h1>

          {loading && <p>Loading menu items...</p>}

          {error && (
            <p className="dashboard-error">{error}</p>
          )}

          {!loading && menuItems.length === 0 && (
            <p>No menu items available.</p>
          )}

          <div className="menu-grid">
            {menuItems.map((item, index) => (
              <div
                className="menu-card"
                key={getId(item, "ITEM_ID", "itemId")}
              >
                <div className="food-icon">
                  <img
                    src={getMenuImage(item, index)}
                    alt={getId(item, "ITEM_NAME", "itemName") ?? "Food item"}
                    loading="lazy"
                    onError={(e) => {
                      e.currentTarget.onerror = null;
                      e.currentTarget.src =
                        "https://images.unsplash.com/photo-1562967914-608f82629710?w=600";
                    }}
                  />
                </div>

                <h3>
                  {getId(item, "ITEM_NAME", "itemName")}
                </h3>

                <p>
                  {getId(item, "DESCRIPTION", "description")}
                </p>

                <h4>
                  Rs. {Number(
                    getId(item, "PRICE", "price") ?? 0
                  ).toLocaleString()}
                </h4>

                <p>
                  {getId(item, "AVAILABILITY", "availability")}
                </p>

                <button
                  disabled={
                    String(
                      getId(item, "AVAILABILITY", "availability")
                    ).toUpperCase() !== "AVAILABLE"
                  }
                  onClick={() => addToCart(item)}
                >
                  Add to Cart
                </button>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* EMPLOYEES */}
      {activePage === "Employees" && (
        <section className="employee-section">
          <div className="employee-heading">
            <h1>Employee Management</h1>
            <p>Manage KFC restaurant employees.</p>
          </div>

          {employeeMessage && (
            <p className="employee-message">{employeeMessage}</p>
          )}

          {employeeError && (
            <p className="employee-message employee-error">
              {employeeError}
            </p>
          )}

          <div className="employee-form-card">
            <h2>
              {editingEmployeeId !== null
                ? "Update Employee"
                : "Add New Employee"}
            </h2>

            <form className="employee-form" onSubmit={saveEmployee}>
              <select
                name="branchId"
                value={employeeForm.branchId}
                onChange={handleEmployeeChange}
                required
              >
                <option value="">Select Branch</option>

                {branches.map((branch) => (
                  <option
                    key={getId(branch, "BRANCH_ID", "branchId")}
                    value={getId(branch, "BRANCH_ID", "branchId")}
                  >
                    {getId(branch, "BRANCH_NAME", "branchName")}
                  </option>
                ))}
              </select>

              <input
                name="employeeName"
                placeholder="Employee Name"
                value={employeeForm.employeeName}
                onChange={handleEmployeeChange}
                required
              />

              <input
                name="phone"
                placeholder="Phone Number"
                value={employeeForm.phone}
                onChange={handleEmployeeChange}
              />

              <input
                type="email"
                name="email"
                placeholder="Email Address"
                value={employeeForm.email}
                onChange={handleEmployeeChange}
              />

              <select
                name="designation"
                value={employeeForm.designation}
                onChange={handleEmployeeChange}
                required
              >
                <option value="">Select Designation</option>
                <option value="Manager">Manager</option>
                <option value="Counter Staff">Counter Staff</option>
                <option value="Cashier">Cashier</option>
                <option value="Kitchen Staff">Kitchen Staff</option>
                <option value="Waiter">Waiter</option>
                <option value="Cleaning Staff">Cleaning Staff</option>
              </select>

              <input
                type="number"
                name="salary"
                placeholder="Monthly Salary"
                min="0"
                value={employeeForm.salary}
                onChange={handleEmployeeChange}
                required
              />

              <input
                type="date"
                name="hireDate"
                value={employeeForm.hireDate}
                onChange={handleEmployeeChange}
                max={todayDate}
                required
              />

              <div className="employee-form-actions">
                <button type="submit" disabled={employeeSaving}>
                  {employeeSaving
                    ? "Saving..."
                    : editingEmployeeId !== null
                      ? "Update Employee"
                      : "Add Employee"}
                </button>

                {editingEmployeeId !== null && (
                  <button
                    type="button"
                    className="cancel-btn"
                    onClick={resetEmployeeForm}
                  >
                    Cancel Edit
                  </button>
                )}
              </div>
            </form>
          </div>

          <div className="employee-list-card">
            <h2>All Employees</h2>

            <input
              className="employee-search"
              placeholder="Search employee..."
              value={employeeSearch}
              onChange={(e) => setEmployeeSearch(e.target.value)}
            />

            <button
              className="refresh-btn"
              onClick={loadEmployees}
              disabled={employeeLoading}
            >
              ↻ Refresh Employees
            </button>

            {employeeLoading ? (
              <p>Loading employees...</p>
            ) : (
              <div className="table-container">
                <table>
                  <thead>
                    <tr>
                      <th>ID</th>
                      <th>Name</th>
                      <th>Branch ID</th>
                      <th>Phone</th>
                      <th>Email</th>
                      <th>Designation</th>
                      <th>Salary</th>
                      <th>Hire Date</th>
                      <th>Actions</th>
                    </tr>
                  </thead>

                  <tbody>
                    {filteredEmployees.map((item) => {
                      const id = getId(item, "EMPLOYEE_ID", "employeeId");

                      return (
                        <tr key={id}>
                          <td>{id}</td>
                          <td>{getId(item, "EMPLOYEE_NAME", "employeeName")}</td>
                          <td>{getId(item, "BRANCH_ID", "branchId")}</td>
                          <td>{getId(item, "PHONE", "phone")}</td>
                          <td>{getId(item, "EMAIL", "email")}</td>
                          <td>{getId(item, "DESIGNATION", "designation")}</td>
                          <td>
                            Rs. {Number(
                              getId(item, "SALARY", "salary") ?? 0
                            ).toLocaleString()}
                          </td>
                          <td>
                            {getDate(
                              getId(item, "HIRE_DATE", "hireDate")
                            ) || "-"}
                          </td>
                          <td>
                            <div className="employee-actions">
                              <button onClick={() => editEmployee(item)}>
                                Edit
                              </button>

                              <button
                                className="delete-btn"
                                onClick={() => deleteEmployee(id)}
                              >
                                Delete
                              </button>
                            </div>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            )}

            <p>Total Employees: {employees.length}</p>
          </div>
        </section>
      )}

      {/* CUSTOMERS */}
      {activePage === "Customers" && (
        <section className="employee-section">
          <div className="employee-heading">
            <h1>Customer Management</h1>
            <p>Manage KFC customers.</p>
          </div>

          {customerMessage && (
            <p className="employee-message">{customerMessage}</p>
          )}

          {customerError && (
            <p className="employee-message employee-error">
              {customerError}
            </p>
          )}

          <div className="employee-form-card">
            <h2>
              {editingCustomerId !== null
                ? "Update Customer"
                : "Add New Customer"}
            </h2>

            <form className="employee-form" onSubmit={saveCustomer}>
              <input
                name="firstName"
                placeholder="First Name"
                value={customerForm.firstName}
                onChange={handleCustomerFormChange}
                required
              />

              <input
                name="lastName"
                placeholder="Last Name"
                value={customerForm.lastName}
                onChange={handleCustomerFormChange}
                required
              />

              <input
                name="phone"
                placeholder="Phone Number"
                value={customerForm.phone}
                onChange={handleCustomerFormChange}
              />

              <input
                type="email"
                name="email"
                placeholder="Email Address"
                value={customerForm.email}
                onChange={handleCustomerFormChange}
              />

              <select
                name="gender"
                value={customerForm.gender}
                onChange={handleCustomerFormChange}
              >
                <option value="Male">Male</option>
                <option value="Female">Female</option>
                <option value="Other">Other</option>
              </select>

              <div className="employee-form-actions">
                <button type="submit" disabled={customerSaving}>
                  {customerSaving
                    ? "Saving..."
                    : editingCustomerId !== null
                      ? "Update Customer"
                      : "Add Customer"}
                </button>

                {editingCustomerId !== null && (
                  <button
                    type="button"
                    className="cancel-btn"
                    onClick={resetCustomerForm}
                  >
                    Cancel Edit
                  </button>
                )}
              </div>
            </form>
          </div>

          <div className="employee-list-card">
            <h2>All Customers</h2>

            <input
              className="employee-search"
              placeholder="Search customer..."
              value={customerSearch}
              onChange={(e) => setCustomerSearch(e.target.value)}
            />

            <button
              className="refresh-btn"
              onClick={loadCustomers}
              disabled={customerLoading}
            >
              ↻ Refresh Customers
            </button>

            {customerLoading ? (
              <p>Loading customers...</p>
            ) : (
              <div className="table-container">
                <table>
                  <thead>
                    <tr>
                      <th>ID</th>
                      <th>First Name</th>
                      <th>Last Name</th>
                      <th>Phone</th>
                      <th>Email</th>
                      <th>Gender</th>
                      <th>Actions</th>
                    </tr>
                  </thead>

                  <tbody>
                    {filteredCustomers.map((item) => {
                      const id = getId(item, "CUSTOMER_ID", "customerId");

                      return (
                        <tr key={id}>
                          <td>{id}</td>
                          <td>{getId(item, "FIRST_NAME", "firstName")}</td>
                          <td>{getId(item, "LAST_NAME", "lastName")}</td>
                          <td>{getId(item, "PHONE", "phone")}</td>
                          <td>{getId(item, "EMAIL", "email")}</td>
                          <td>{getId(item, "GENDER", "gender")}</td>
                          <td>
                            <div className="employee-actions">
                              <button onClick={() => editCustomer(item)}>
                                Edit
                              </button>

                              <button
                                className="delete-btn"
                                onClick={() => deleteCustomer(id)}
                              >
                                Delete
                              </button>
                            </div>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            )}

            <p>Total Customers: {customers.length}</p>
          </div>
        </section>
      )}

      {/* INVENTORY */}
      {activePage === "Inventory" && (
        <section className="employee-section">
          <div className="employee-heading">
            <h1>Inventory Management</h1>
            <p>Manage branch-wise ingredients and stock.</p>
          </div>

          <div className="dashboard-grid">
            <div className="dashboard-card">
              <div className="dashboard-icon">📦</div>
              <div>
                <p>Total Inventory Records</p>
                <h2>{inventory.length}</h2>
              </div>
            </div>

            <div className="dashboard-card">
              <div className="dashboard-icon">⚠️</div>
              <div>
                <p>Low Stock Items</p>
                <h2>{lowStockCount}</h2>
              </div>
            </div>
          </div>

          {inventoryMessage && (
            <p className="employee-message">{inventoryMessage}</p>
          )}

          {inventoryError && (
            <p className="employee-message employee-error">
              {inventoryError}
            </p>
          )}

          <div className="employee-form-card">
            <h2>
              {editingInventoryId !== null
                ? "Update Inventory"
                : "Add Inventory"}
            </h2>

            <form className="employee-form" onSubmit={saveInventory}>
              <select
                name="branchId"
                value={inventoryForm.branchId}
                onChange={handleInventoryChange}
                required
              >
                <option value="">Select Branch</option>

                {branches.map((branch) => (
                  <option
                    key={getId(branch, "BRANCH_ID", "branchId")}
                    value={getId(branch, "BRANCH_ID", "branchId")}
                  >
                    {getId(branch, "BRANCH_NAME", "branchName")}
                  </option>
                ))}
              </select>

              <input
                name="ingredientName"
                placeholder="Ingredient Name"
                value={inventoryForm.ingredientName}
                onChange={handleInventoryChange}
                required
              />

              <input
                type="number"
                name="quantity"
                placeholder="Available Quantity"
                min="0"
                step="0.01"
                value={inventoryForm.quantity}
                onChange={handleInventoryChange}
                required
              />

              <select
                name="unit"
                value={inventoryForm.unit}
                onChange={handleInventoryChange}
                required
              >
                <option value="">Select Unit</option>
                <option value="kg">Kilogram (kg)</option>
                <option value="g">Gram (g)</option>
                <option value="litre">Litre</option>
                <option value="ml">Millilitre (ml)</option>
                <option value="pcs">Pieces (pcs)</option>
                <option value="pack">Pack</option>
              </select>

              <input
                type="number"
                name="reorderLevel"
                placeholder="Reorder Level"
                min="0"
                step="0.01"
                value={inventoryForm.reorderLevel}
                onChange={handleInventoryChange}
                required
              />

              <div className="employee-form-actions">
                <button type="submit" disabled={inventorySaving}>
                  {inventorySaving
                    ? "Saving..."
                    : editingInventoryId !== null
                      ? "Update Inventory"
                      : "Add Inventory"}
                </button>

                {editingInventoryId !== null && (
                  <button
                    type="button"
                    className="cancel-btn"
                    onClick={resetInventoryForm}
                  >
                    Cancel Edit
                  </button>
                )}
              </div>
            </form>
          </div>

          <div className="employee-list-card">
            <h2>Inventory Records</h2>

            <input
              className="employee-search"
              placeholder="Search ingredient or branch..."
              value={inventorySearch}
              onChange={(e) => setInventorySearch(e.target.value)}
            />

            <button
              className="refresh-btn"
              onClick={loadInventory}
              disabled={inventoryLoading}
            >
              ↻ Refresh Inventory
            </button>

            {inventoryLoading ? (
              <p>Loading inventory...</p>
            ) : (
              <div className="table-container">
                <table>
                  <thead>
                    <tr>
                      <th>ID</th>
                      <th>Branch ID</th>
                      <th>Ingredient</th>
                      <th>Quantity</th>
                      <th>Unit</th>
                      <th>Reorder Level</th>
                      <th>Status</th>
                      <th>Actions</th>
                    </tr>
                  </thead>

                  <tbody>
                    {filteredInventory.map((item) => {
                      const id = getId(item, "INVENTORY_ID", "inventoryId");

                      const quantity = Number(
                        getId(item, "QUANTITY", "quantity") ?? 0
                      );

                      const reorder = Number(
                        getId(item, "REORDER_LEVEL", "reorderLevel") ?? 0
                      );

                      return (
                        <tr key={id}>
                          <td>{id}</td>
                          <td>{getId(item, "BRANCH_ID", "branchId")}</td>
                          <td>{getId(item, "INGREDIENT_NAME", "ingredientName")}</td>
                          <td>{quantity}</td>
                          <td>{getId(item, "UNIT", "unit")}</td>
                          <td>{reorder}</td>
                          <td>
                            {quantity <= reorder ? "Low Stock" : "Available"}
                          </td>
                          <td>
                            <div className="employee-actions">
                              <button onClick={() => editInventory(item)}>
                                Edit
                              </button>

                              <button
                                className="delete-btn"
                                onClick={() => deleteInventory(id)}
                              >
                                Delete
                              </button>
                            </div>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            )}

            <p>Total Inventory Records: {inventory.length}</p>
          </div>
        </section>
      )}

      {/* ORDERS */}
      {activePage === "Orders" && (
        <section className="employee-section">

          <div className="employee-heading">
            <h1>Order Management</h1>
            <p>View and manage all restaurant orders.</p>
          </div>

          <div className="employee-list-card">

            <h2>All Orders</h2>

            {orderStatusMessage && (
              <p className="employee-message">
                {orderStatusMessage}
              </p>
            )}

            {orderStatusError && (
              <p className="employee-message employee-error">
                {orderStatusError}
              </p>
            )}

            {dashboardError && (
              <p className="employee-message employee-error">
                {dashboardError}
              </p>
            )}

            <button
              className="refresh-btn"
              onClick={loadDashboard}
              disabled={dashboardLoading}
            >
              {dashboardLoading
                ? "Refreshing..."
                : "↻ Refresh Orders"}
            </button>

            {dashboardLoading ? (
              <p>Loading orders...</p>
            ) : recentOrders.length === 0 ? (
              <p>No orders available.</p>
            ) : (

              <div className="table-container">

                <table>

                  <thead>
                    <tr>
                      <th>Order ID</th>
                      <th>Customer ID</th>
                      <th>Branch ID</th>
                      <th>Employee ID</th>
                      <th>Order Date</th>
                      <th>Order Type</th>
                      <th>Amount</th>
                      <th>Current Status</th>
                      <th>Update Status</th>
                    </tr>
                  </thead>

                  <tbody>

                    {recentOrders.map((order, index) => {

                      const orderId = getId(
                        order,
                        "ORDER_ID",
                        "orderId"
                      );

                      const currentStatus =
                        getId(
                          order,
                          "ORDER_STATUS",
                          "orderStatus"
                        ) ?? "Pending";

                      const selectedStatus =
                        orderStatusDrafts[orderId] ?? currentStatus;

                      return (
                        <tr key={orderId ?? index}>

                          <td>{orderId ?? "-"}</td>

                          <td>
                            {getId(
                              order,
                              "CUSTOMER_ID",
                              "customerId"
                            ) ?? "-"}
                          </td>

                          <td>
                            {getId(
                              order,
                              "BRANCH_ID",
                              "branchId"
                            ) ?? "-"}
                          </td>

                          <td>
                            {getId(
                              order,
                              "EMPLOYEE_ID",
                              "employeeId"
                            ) ?? "-"}
                          </td>

                          <td>
                            {getDate(
                              getId(
                                order,
                                "ORDER_DATE",
                                "orderDate"
                              )
                            ) || "-"}
                          </td>

                          <td>
                            {getId(
                              order,
                              "ORDER_TYPE",
                              "orderType"
                            ) ?? "-"}
                          </td>

                          <td>
                            Rs. {Number(
                              getId(
                                order,
                                "TOTAL_AMOUNT",
                                "totalAmount"
                              ) ?? 0
                            ).toLocaleString()}
                          </td>

                          <td>
                            <strong>{currentStatus}</strong>
                          </td>

                          <td>
                            <div className="employee-actions">

                              <select
                                value={selectedStatus}
                                disabled={orderStatusSaving === orderId}
                                onChange={(e) => {
                                  setOrderStatusDrafts((previous) => ({
                                    ...previous,
                                    [orderId]: e.target.value
                                  }));

                                  setOrderStatusMessage("");
                                  setOrderStatusError("");
                                }}
                              >
                                <option value="Pending">
                                  Pending
                                </option>

                                <option value="Preparing">
                                  Preparing
                                </option>

                                <option value="Completed">
                                  Completed
                                </option>

                                <option value="Cancelled">
                                  Cancelled
                                </option>
                              </select>

                              <button
                                type="button"
                                disabled={
                                  orderStatusSaving === orderId ||
                                  selectedStatus === currentStatus
                                }
                                onClick={() =>
                                  updateOrderStatus(
                                    orderId,
                                    selectedStatus
                                  )
                                }
                              >
                                {orderStatusSaving === orderId
                                  ? "Updating..."
                                  : "Update"}
                              </button>

                            </div>
                          </td>

                        </tr>
                      );
                    })}

                  </tbody>

                </table>

              </div>
            )}

            <p>Total Orders: {recentOrders.length}</p>

          </div>

        </section>
      )}

      {/* BRANCHES */}
      {activePage === "Branches" && (
        <section className="employee-section">
          <div className="employee-heading">
            <h1>Branch Information</h1>
            <p>View all KFC restaurant branches.</p>
          </div>

          <div className="employee-list-card">
            <h2>All Branches</h2>

            <div className="table-container">
              <table>
                <thead>
                  <tr>
                    <th>Branch ID</th>
                    <th>Branch Name</th>
                    <th>Location ID</th>
                    <th>Phone</th>
                    <th>Opening Date</th>
                    <th>Status</th>
                  </tr>
                </thead>

                <tbody>
                  {branches.map((branch) => (
                    <tr key={getId(branch, "BRANCH_ID", "branchId")}>
                      <td>{getId(branch, "BRANCH_ID", "branchId")}</td>
                      <td>{getId(branch, "BRANCH_NAME", "branchName")}</td>
                      <td>{getId(branch, "LOCATION_ID", "locationId")}</td>
                      <td>{getId(branch, "BRANCH_PHONE", "branchPhone") || "-"}</td>
                      <td>
                        {getDate(
                          getId(branch, "OPENING_DATE", "openingDate")
                        ) || "-"}
                      </td>
                      <td>{getId(branch, "BRANCH_STATUS", "branchStatus") || "-"}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <p>Total Branches: {branches.length}</p>
          </div>
        </section>
      )}

      {/* REPORTS */}
      {activePage === "Reports" && (
        <section className="dashboard-section">
          <div className="dashboard-heading">
            <div>
              <h1>Payment & Reports</h1>
              <p>Restaurant business summary and revenue report.</p>
            </div>

            <button
              className="refresh-btn"
              onClick={loadDashboard}
              disabled={dashboardLoading}
            >
              ↻ Refresh Reports
            </button>
          </div>

          {dashboardError && (
            <p className="dashboard-error">{dashboardError}</p>
          )}

          {dashboard && (
            <div className="dashboard-grid">
              <div className="dashboard-card">
                <div className="dashboard-icon">💰</div>
                <div>
                  <p>Total Revenue</p>
                  <h2>
                    Rs. {Number(
                      dashboard.totalRevenue ?? 0
                    ).toLocaleString()}
                  </h2>
                </div>
              </div>

              <div className="dashboard-card">
                <div className="dashboard-icon">🛒</div>
                <div>
                  <p>Total Orders</p>
                  <h2>{dashboard.totalOrders ?? 0}</h2>
                </div>
              </div>

              <div className="dashboard-card">
                <div className="dashboard-icon">👥</div>
                <div>
                  <p>Total Customers</p>
                  <h2>{dashboard.totalCustomers ?? 0}</h2>
                </div>
              </div>
            </div>
          )}

          <div className="recent-orders">
            <h2>Order Revenue Summary</h2>

            <div className="table-container">
              <table>
                <thead>
                  <tr>
                    <th>Order ID</th>
                    <th>Order Date</th>
                    <th>Amount</th>
                    <th>Status</th>
                  </tr>
                </thead>

                <tbody>
                  {recentOrders.map((order, index) => (
                    <tr key={getId(order, "ORDER_ID", "orderId") ?? index}>
                      <td>{getId(order, "ORDER_ID", "orderId") ?? "-"}</td>
                      <td>{getDate(getId(order, "ORDER_DATE", "orderDate")) || "-"}</td>
                      <td>
                        Rs. {Number(
                          getId(order, "TOTAL_AMOUNT", "totalAmount") ?? 0
                        ).toLocaleString()}
                      </td>
                      <td>{getId(order, "ORDER_STATUS", "orderStatus") ?? "-"}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </section>
      )}

      {/* CART AND CHECKOUT */}
      {activePage === "Cart" && (
        <section className="menu-section">
          <h1>Shopping Cart</h1>

          {cart.length === 0 ? (
            <div>
              <h2>Your Cart is Empty!</h2>
              <button onClick={() => navigate("Menu")}>
                Explore Menu
              </button>
            </div>
          ) : (
            <>
              <div className="menu-grid">
                {cart.map((item) => {
                  const id = getId(item, "ITEM_ID", "itemId");

                  return (
                    <div className="menu-card" key={id}>
                      <h3>{getId(item, "ITEM_NAME", "itemName")}</h3>

                      <h4>
                        Rs. {Number(
                          getId(item, "PRICE", "price") ?? 0
                        ).toLocaleString()}
                      </h4>

                      <p>Quantity: {item.quantity}</p>

                      <p>
                        Subtotal: Rs.{" "}
                        {(
                          Number(getId(item, "PRICE", "price") ?? 0) *
                          item.quantity
                        ).toLocaleString()}
                      </p>

                      <button onClick={() => decreaseQuantity(id)}>
                        -
                      </button>

                      <button onClick={() => increaseQuantity(id)}>
                        +
                      </button>

                      <button onClick={() => removeItem(id)}>
                        Remove
                      </button>
                    </div>
                  );
                })}
              </div>

              <h2>
                Total Amount: Rs. {totalAmount.toLocaleString()}
              </h2>

              <hr />

              <h1>Customer Checkout</h1>

              <form onSubmit={placeOrder} className="checkout-form">
                <input
                  name="firstName"
                  placeholder="First Name"
                  value={customer.firstName}
                  onChange={handleCheckoutChange}
                  required
                />

                <input
                  name="lastName"
                  placeholder="Last Name"
                  value={customer.lastName}
                  onChange={handleCheckoutChange}
                  required
                />

                <input
                  name="phone"
                  placeholder="Phone Number"
                  value={customer.phone}
                  onChange={handleCheckoutChange}
                  required
                />

                <input
                  type="email"
                  name="email"
                  placeholder="Email Address"
                  value={customer.email}
                  onChange={handleCheckoutChange}
                  required
                />

                <select
                  name="gender"
                  value={customer.gender}
                  onChange={handleCheckoutChange}
                >
                  <option value="Male">Male</option>
                  <option value="Female">Female</option>
                  <option value="Other">Other</option>
                </select>

                <select
                  name="branchId"
                  value={customer.branchId}
                  onChange={handleCheckoutChange}
                  required
                >
                  <option value="">Select Branch</option>

                  {branches.map((branch) => (
                    <option
                      key={getId(branch, "BRANCH_ID", "branchId")}
                      value={getId(branch, "BRANCH_ID", "branchId")}
                    >
                      {getId(branch, "BRANCH_NAME", "branchName")}
                    </option>
                  ))}
                </select>

                <select
                  name="orderType"
                  value={customer.orderType}
                  onChange={handleCheckoutChange}
                >
                  <option value="Delivery">Delivery</option>
                  <option value="Dine-In">Dine-In</option>
                  <option value="Takeaway">Takeaway</option>
                </select>

                <select
                  name="paymentMethod"
                  value={customer.paymentMethod}
                  onChange={handleCheckoutChange}
                >
                  <option value="Cash">Cash</option>
                  <option value="Card">Card</option>
                  <option value="Online">Online</option>
                </select>

                {error && (
                  <p className="dashboard-error">{error}</p>
                )}

                <button type="submit" disabled={checkoutLoading}>
                  {checkoutLoading ? "Placing Order..." : "Place Order"}
                </button>
              </form>
            </>
          )}
        </section>
      )}

      {/* ORDER SUCCESS */}
      {success && (
        <section className="info-section">
          <h1>Order Placed Successfully!</h1>

          <h2>Order ID: {success.orderId}</h2>
          <h3>Customer ID: {success.customerId}</h3>
          <h3>Payment ID: {success.paymentId}</h3>

          <h2>
            Total: Rs. {Number(success.totalAmount).toLocaleString()}
          </h2>

          <p>Order Status: {success.orderStatus}</p>
          <p>Payment Status: {success.paymentStatus}</p>

          <button
            onClick={() => {
              setSuccess(null);
              navigate("Menu");
            }}
          >
            Continue Shopping
          </button>
        </section>
      )}

      {/* ABOUT */}
      {activePage === "About" && (
        <section className="info-section">
          <h1>About KFC</h1>
          <p>
            Welcome to KFC Restaurant Management System.
            Explore our menu and enjoy your favourite food.
          </p>
        </section>
      )}

      {/* CONTACT */}
      {activePage === "Contact" && (
        <section className="info-section">
          <h1>Contact Us</h1>
          <p>Email: support@kfc.example</p>
          <p>
            Customer Support: Available through our restaurant branches.
          </p>
        </section>
      )}

      {/* SMART AI ASSISTANT */}
      <div className="ai-assistant">
        {!aiOpen && (
          <button
            type="button"
            className="ai-chat-toggle"
            onClick={() => setAiOpen(true)}
          >
            🤖 Ask AI
          </button>
        )}

        {aiOpen && (
          <div className="ai-chat-panel">
            <div className="ai-chat-header">
              <div>
                <h3>🤖 KFC Smart Assistant</h3>
                <span>Online • Ready to help</span>
              </div>

              <button
                type="button"
                className="ai-close-btn"
                onClick={() => setAiOpen(false)}
                aria-label="Close AI assistant"
              >
                ✕
              </button>
            </div>

            <div className="ai-chat-body">
              {aiMessages.map((message, index) => (
                <div
                  key={index}
                  className={`ai-message ${message.role}`}
                >
                  <p>{message.text}</p>

                  {/* AI FOOD ITEMS */}
                  {message.items?.length > 0 && (
                    <div className="ai-product-list">
                      {message.items.map((item, itemIndex) => {
                        const itemId = item.itemId ?? item.ITEM_ID;
                        const itemName = item.itemName ?? item.ITEM_NAME;
                        const itemPrice = Number(item.price ?? item.PRICE ?? 0);
                        const quantity = Number(item.quantity ?? 1);
                        const availability =
                          item.availability ?? item.AVAILABILITY ?? "Available";
                        const unavailable =
                          String(availability).toLowerCase() !== "available";

                        return (
                          <div
                            className="ai-product-card"
                            key={`${itemId}-${itemIndex}`}
                          >
                            <div>
                              <h4>{itemName}</h4>
                              <p>Rs. {itemPrice.toLocaleString()}</p>
                              {quantity > 1 && (
                                <small>Quantity: {quantity}</small>
                              )}
                            </div>

                            <button
                              type="button"
                              disabled={unavailable}
                              onClick={() => addAIItemToCart(item)}
                            >
                              {unavailable ? "Unavailable" : "Add to Cart"}
                            </button>
                          </div>
                        );
                      })}
                    </div>
                  )}

                  {/* QUICK REPLY BUTTONS */}
{message.quickReplies?.length > 0 && (
  <div className="ai-quick-replies">
    {message.quickReplies.map((option, optionIndex) => {

      const icons = {
        "View Menu": "🍔",
        "Special Recommendations": "⭐",
        "Check Prices": "💰",
        "How to Place Order": "🛒",
        "Show Burgers": "🍔",
        "Show Drinks": "🥤",
        "Branch Information": "📍",
        "Contact Us": "📞"
      };

      return (
        <button
          type="button"
          key={`${option}-${optionIndex}`}
          className="ai-quick-reply-btn"
          disabled={aiLoading}
          onClick={() => handleAIQuickReply(option)}
        >
          <span className="ai-reply-icon">
            {icons[option] || "✨"}
          </span>

          <span>{option}</span>
        </button>
      );
    })}
  </div>
)}

                </div>
              ))}

              {aiLoading && (
                <div className="ai-message assistant">
                  <p>Thinking...</p>
                </div>
              )}
            </div>

            <div className="ai-cart-summary">
              🛒 Your Cart Total: Rs. {totalAmount.toLocaleString()}
            </div>

            <form className="ai-chat-input-row" onSubmit={sendAIMessage}>
              <input
                type="text"
                placeholder="Ask about food or prices..."
                value={aiInput}
                onChange={(e) => setAiInput(e.target.value)}
                disabled={aiLoading}
              />

              <button
                type="submit"
                disabled={aiLoading || !aiInput.trim()}
                aria-label="Send message"
              >
                ➤
              </button>
            </form>
          </div>
        )}
      </div>

      {/* FOOTER */}
      <footer>
        <h2>KFC</h2>
        <p>Restaurant Management System</p>
        <p>© 2026 KFC Project</p>
      </footer>
    </div>
  );
}

export default App;