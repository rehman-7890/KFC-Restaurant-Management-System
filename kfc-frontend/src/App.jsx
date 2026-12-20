
import { useState, useEffect, useCallback } from "react";
import api from "./api";
import "./App.css";

const branches = [
  { id: 1, name: "KFC Blue Area" },
  { id: 2, name: "KFC Saddar" },
  { id: 3, name: "KFC Gulberg" },
  { id: 4, name: "KFC Clifton" },
  { id: 5, name: "KFC Peshawar" },
  { id: 6, name: "KFC Faisalabad" },
  { id: 7, name: "KFC Multan" },
  { id: 8, name: "KFC Attock" },
  { id: 9, name: "KFC Sialkot" },
  { id: 10, name: "KFC Gujranwala" },
  { id: 11, name: "KFC Abbottabad" },
  { id: 12, name: "KFC Quetta" },
  { id: 13, name: "KFC Sargodha" },
  { id: 14, name: "KFC Bahawalpur" },
  { id: 15, name: "KFC Gujrat" }
];

function App() {
  const [activePage, setActivePage] = useState("Home");

  const [menuItems, setMenuItems] = useState([]);
  const [cart, setCart] = useState([]);

  const [loading, setLoading] = useState(false);
  const [checkoutLoading, setCheckoutLoading] = useState(false);

  const [error, setError] = useState("");
  const [success, setSuccess] = useState(null);

  const [dashboard, setDashboard] = useState(null);
  const [dashboardLoading, setDashboardLoading] = useState(false);
  const [dashboardError, setDashboardError] = useState("");
  const [recentOrders, setRecentOrders] = useState([]);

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

  // Load Menu Items
  useEffect(() => {
    if (activePage !== "Menu") return;

    let cancelled = false;

    const loadMenuItems = async () => {
      try {
        setLoading(true);
        setError("");

        const response = await api.get("/menu-items");

        if (!cancelled) {
          setMenuItems(
            Array.isArray(response.data) ? response.data : []
          );
        }
      } catch (err) {
        console.error(err);

        if (!cancelled) {
          setError("Unable to load menu items. Please try again.");
        }
      } finally {
        if (!cancelled) {
          setLoading(false);
        }
      }
    };

    loadMenuItems();

    return () => {
      cancelled = true;
    };
  }, [activePage]);

  // Load Dashboard
  const loadDashboard = useCallback(async () => {
    try {
      setDashboardLoading(true);
      setDashboardError("");

      const response = await api.get("/dashboard/summary");
      setDashboard(response.data);

      try {
        const ordersResponse = await api.get("/orders");

        const ordersData = ordersResponse.data;

        const orderList = Array.isArray(ordersData)
          ? ordersData
          : ordersData.content || ordersData.data || [];

        setRecentOrders(orderList.slice(0, 5));
      } catch (orderError) {
        console.error("Recent orders could not load:", orderError);
        setRecentOrders([]);
      }
    } catch (err) {
      console.error(err);
      setDashboardError("Unable to load dashboard data.");
    } finally {
      setDashboardLoading(false);
    }
  }, []);

  useEffect(() => {
    if (activePage !== "Dashboard") return;

    const timer = setTimeout(loadDashboard, 0);

    return () => clearTimeout(timer);
  }, [activePage, loadDashboard]);

  // Add To Cart
  const addToCart = (item) => {
    setCart((previousCart) => {
      const existing = previousCart.find(
        (cartItem) => cartItem.ITEM_ID === item.ITEM_ID
      );

      if (existing) {
        return previousCart.map((cartItem) =>
          cartItem.ITEM_ID === item.ITEM_ID
            ? { ...cartItem, quantity: cartItem.quantity + 1 }
            : cartItem
        );
      }

      return [...previousCart, { ...item, quantity: 1 }];
    });

    alert(item.ITEM_NAME + " added to cart!");
  };

  // Increase Quantity
  const increaseQuantity = (id) => {
    setCart((previousCart) =>
      previousCart.map((item) =>
        item.ITEM_ID === id
          ? { ...item, quantity: item.quantity + 1 }
          : item
      )
    );
  };

  // Decrease Quantity
  const decreaseQuantity = (id) => {
    setCart((previousCart) =>
      previousCart
        .map((item) =>
          item.ITEM_ID === id
            ? { ...item, quantity: item.quantity - 1 }
            : item
        )
        .filter((item) => item.quantity > 0)
    );
  };

  // Remove Item
  const removeItem = (id) => {
    setCart((previousCart) =>
      previousCart.filter((item) => item.ITEM_ID !== id)
    );
  };

  // Total Amount
  const totalAmount = cart.reduce(
    (total, item) =>
      total + Number(item.PRICE) * item.quantity,
    0
  );

  // Customer Form
  const handleCustomerChange = (event) => {
    const { name, value } = event.target;

    setCustomer((previous) => ({
      ...previous,
      [name]: value
    }));
  };

  // Place Order
  const placeOrder = async (event) => {
    event.preventDefault();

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
          itemId: item.ITEM_ID,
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

  // Dashboard Cards
  const dashboardCards = dashboard
    ? [
        {
          title: "Total Menu Items",
          value: dashboard.totalMenuItems,
          icon: "🍗"
        },
        {
          title: "Total Customers",
          value: dashboard.totalCustomers,
          icon: "👥"
        },
        {
          title: "Total Branches",
          value: dashboard.totalBranches,
          icon: "🏢"
        },
        {
          title: "Total Orders",
          value: dashboard.totalOrders,
          icon: "🛒"
        },
        {
          title: "Total Revenue",
value: "Rs. " + Number(dashboard.totalRevenue).toLocaleString(),          icon: "💰"
        },
        {
          title: "Total Employees",
          value: dashboard.totalEmployees,
          icon: "👨‍💼"
        },
        {
          title: "Low Stock Items",
          value: dashboard.lowStockItems,
          icon: "📦"
        }
      ]
    : [];

  return (
    <div>

      {/* NAVBAR */}
      <header className="navbar">
        <div className="logo">KFC</div>

        <nav>
          {["Home", "Dashboard", "Menu", "About", "Contact"].map((page) => (
            <button
              key={page}
              className={activePage === page ? "active" : ""}
              onClick={() => {
                setSuccess(null);
                setError("");
                setActivePage(page);
              }}
            >
              {page}
            </button>
          ))}
        </nav>

        <button
          className="cart"
          onClick={() => {
            setSuccess(null);
            setError("");
            setActivePage("Cart");
          }}
        >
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
                onClick={() => setActivePage("Menu")}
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

          {dashboardLoading && (
            <p className="dashboard-message">
              Loading dashboard data...
            </p>
          )}

          {dashboardError && (
            <p className="dashboard-error">{dashboardError}</p>
          )}

          {dashboard && (
            <>
              <div className="dashboard-grid">
                {dashboardCards.map((card) => (
                  <div className="dashboard-card" key={card.title}>
                    <div className="dashboard-icon">{card.icon}</div>

                    <div>
                      <p>{card.title}</p>
                      <h2>{card.value ?? 0}</h2>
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
                        {recentOrders.map((order, index) => (
                          <tr
                            key={
                              order.ORDER_ID ??
                              order.orderId ??
                              index
                            }
                          >
                            <td>
                              {order.ORDER_ID ?? order.orderId ?? "-"}
                            </td>

                            <td>
                              {order.CUSTOMER_ID ?? order.customerId ?? "-"}
                            </td>

                            <td>
                              {order.ORDER_DATE
                                ? String(order.ORDER_DATE).substring(0, 10)
                                : order.orderDate
                                  ? String(order.orderDate).substring(0, 10)
                                  : "-"}
                            </td>

                            <td>
                              {order.ORDER_TYPE ?? order.orderType ?? "-"}
                            </td>

                            <td>
                              Rs.{" "}
                              {Number(
                                order.TOTAL_AMOUNT ??
                                order.totalAmount ??
                                0
                              ).toLocaleString()}
                            </td>

                            <td>
                              <span className="status-badge">
                                {order.ORDER_STATUS ??
                                  order.orderStatus ??
                                  "-"}
                              </span>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                ) : (
                  <p className="dashboard-message">
                    Recent orders are not available from the orders API.
                    Dashboard statistics are working independently.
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

          {error && <p className="dashboard-error">{error}</p>}

          {!loading && !error && menuItems.length === 0 && (
            <p>No menu items available.</p>
          )}

          <div className="menu-grid">
            {menuItems.map((item) => (
              <div className="menu-card" key={item.ITEM_ID}>
                <div className="food-icon">
                  <img
                    src="https://images.unsplash.com/photo-1626082927389-6cd097cdc6ec?w=600"
                    alt={item.ITEM_NAME}
                    onError={(event) => {
                      event.currentTarget.style.display = "none";
                    }}
                  />
                </div>

                <h3>{item.ITEM_NAME}</h3>
                <p>{item.DESCRIPTION}</p>

                <h4>
                  Rs. {Number(item.PRICE).toLocaleString()}
                </h4>

                <p>{item.AVAILABILITY}</p>

                <button
                  disabled={
                    String(item.AVAILABILITY).toUpperCase() !== "AVAILABLE"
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

      {/* CART */}
      {activePage === "Cart" && (
        <section className="menu-section">
          <h1>Shopping Cart</h1>

          {cart.length === 0 ? (
            <div>
              <h2>Your Cart is Empty!</h2>

              <button onClick={() => setActivePage("Menu")}>
                Explore Menu
              </button>
            </div>
          ) : (
            <>
              <div className="menu-grid">
                {cart.map((item) => (
                  <div className="menu-card" key={item.ITEM_ID}>
                    <h3>{item.ITEM_NAME}</h3>

                    <h4>
                      Rs. {Number(item.PRICE).toLocaleString()}
                    </h4>

                    <p>Quantity: {item.quantity}</p>

                    <p>
                      Subtotal: Rs.{" "}
                      {(
                        Number(item.PRICE) * item.quantity
                      ).toLocaleString()}
                    </p>

                    <button onClick={() => decreaseQuantity(item.ITEM_ID)}>
                      -
                    </button>

                    <button onClick={() => increaseQuantity(item.ITEM_ID)}>
                      +
                    </button>

                    <button onClick={() => removeItem(item.ITEM_ID)}>
                      Remove
                    </button>
                  </div>
                ))}
              </div>

              <h2>
                Total Amount: Rs. {totalAmount.toLocaleString()}
              </h2>

              <hr />

              <h1>Customer Checkout</h1>

              <form onSubmit={placeOrder} className="checkout-form">
                <input
                  type="text"
                  name="firstName"
                  placeholder="First Name"
                  value={customer.firstName}
                  onChange={handleCustomerChange}
                  required
                />

                <input
                  type="text"
                  name="lastName"
                  placeholder="Last Name"
                  value={customer.lastName}
                  onChange={handleCustomerChange}
                  required
                />

                <input
                  type="tel"
                  name="phone"
                  placeholder="Phone Number"
                  value={customer.phone}
                  onChange={handleCustomerChange}
                  required
                />

                <input
                  type="email"
                  name="email"
                  placeholder="Email Address"
                  value={customer.email}
                  onChange={handleCustomerChange}
                  required
                />

                <select
                  name="gender"
                  value={customer.gender}
                  onChange={handleCustomerChange}
                  required
                >
                  <option value="Male">Male</option>
                  <option value="Female">Female</option>
                  <option value="Other">Other</option>
                </select>

                <select
                  name="branchId"
                  value={customer.branchId}
                  onChange={handleCustomerChange}
                  required
                >
                  <option value="">Select Branch</option>

                  {branches.map((branch) => (
                    <option key={branch.id} value={branch.id}>
                      {branch.name}
                    </option>
                  ))}
                </select>

                <select
                  name="orderType"
                  value={customer.orderType}
                  onChange={handleCustomerChange}
                >
                  <option value="Delivery">Delivery</option>
                  <option value="Dine-In">Dine-In</option>
                  <option value="Takeaway">Takeaway</option>
                </select>

                <select
                  name="paymentMethod"
                  value={customer.paymentMethod}
                  onChange={handleCustomerChange}
                >
                  <option value="Cash">Cash</option>
                  <option value="Card">Card</option>
                  <option value="Online">Online</option>
                </select>

                {error && <p className="dashboard-error">{error}</p>}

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
            Total: Rs.{" "}
            {Number(success.totalAmount).toLocaleString()}
          </h2>

          <p>Order Status: {success.orderStatus}</p>
          <p>Payment Status: {success.paymentStatus}</p>

          <button
            onClick={() => {
              setSuccess(null);
              setActivePage("Menu");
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
            Welcome to our KFC Restaurant Management System.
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
