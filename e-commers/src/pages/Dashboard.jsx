// import React, { useEffect, useMemo, useState, useContext } from "react";
// import { AuthContext } from "../context/AuthContext";
// import { useNavigate } from "react-router-dom";
// import API from "../api/api";
// import "./Dashboard.css";

// const ADDRESS_STORAGE_KEY = "saved_order_addresses";

// const Dashboard = () => {
//   const { user, logout } = useContext(AuthContext);
//   const navigate = useNavigate();

//   const [loading, setLoading] = useState(true);
//   const [showDropdown, setShowDropdown] = useState(false);

//   const [products, setProducts] = useState([]);
//   const [productsLoading, setProductsLoading] = useState(false);
//   const [productsMsg, setProductsMsg] = useState("");
//   const [search, setSearch] = useState("");

//   const [showOrderPopup, setShowOrderPopup] = useState(false);
//   const [selectedProduct, setSelectedProduct] = useState(null);
//   const [ordering, setOrdering] = useState(false);
//   const [orderMsg, setOrderMsg] = useState("");

//   const [savedAddresses, setSavedAddresses] = useState([]);
//   const [showAddressDropdown, setShowAddressDropdown] = useState(false);

//   const [showMyOrdersPopup, setShowMyOrdersPopup] = useState(false);
//   const [myOrders, setMyOrders] = useState([]);
//   const [myOrdersLoading, setMyOrdersLoading] = useState(false);
//   const [myOrdersMsg, setMyOrdersMsg] = useState("");

//   const [openActionOrderId, setOpenActionOrderId] = useState(null);

//   const [orderForm, setOrderForm] = useState({
//     name: "",
//     phone: "",
//     email: "",
//     address: "",
//     quantity: 1,
//   });

//   const storedUser = useMemo(() => {
//     try {
//       return JSON.parse(localStorage.getItem("user") || "null");
//     } catch {
//       return null;
//     }
//   }, []);

//   const currentUser = user || storedUser;

//   useEffect(() => {
//     const token =
//       localStorage.getItem("token") || localStorage.getItem("access_token");

//     if (!token) {
//       navigate("/login", { replace: true });
//       return;
//     }

//     if ((currentUser?.role || "").toLowerCase() === "admin") {
//       navigate("/admin-dashboard", { replace: true });
//       return;
//     }

//     const checkAuth = async () => {
//       try {
//         await API.get("/auth/dashboard");
//       } catch (err) {
//         console.error(err);
//         if (err.response?.status === 401) logout();
//       } finally {
//         setLoading(false);
//       }
//     };

//     checkAuth();
//   }, [navigate, logout, currentUser?.role]);

//   useEffect(() => {
//     const fetchProducts = async () => {
//       setProductsLoading(true);
//       setProductsMsg("");

//       try {
//         const res = await API.get("/products", {
//           params: { page: 1, limit: 50 },
//         });
//         setProducts(res.data.items || res.data || []);
//       } catch (err) {
//         console.error("Failed to load products:", err);
//         setProductsMsg(
//           err?.response?.data?.detail || "Failed to load products"
//         );
//         setProducts([]);
//       } finally {
//         setProductsLoading(false);
//       }
//     };

//     fetchProducts();
//   }, []);

//   const loadSavedAddresses = () => {
//     try {
//       const stored = JSON.parse(
//         localStorage.getItem(ADDRESS_STORAGE_KEY) || "[]"
//       );
//       setSavedAddresses(Array.isArray(stored) ? stored : []);
//     } catch {
//       setSavedAddresses([]);
//     }
//   };

//   const saveAddressToHistory = (address) => {
//     const cleanAddress = (address || "").trim();
//     if (!cleanAddress) return;

//     try {
//       const stored = JSON.parse(
//         localStorage.getItem(ADDRESS_STORAGE_KEY) || "[]"
//       );
//       const addressList = Array.isArray(stored) ? stored : [];

//       const updated = [
//         cleanAddress,
//         ...addressList.filter(
//           (item) => item.toLowerCase() !== cleanAddress.toLowerCase()
//         ),
//       ].slice(0, 5);

//       localStorage.setItem(ADDRESS_STORAGE_KEY, JSON.stringify(updated));
//       setSavedAddresses(updated);
//     } catch (err) {
//       console.error("Failed to save address history:", err);
//     }
//   };

//   const getImageUrl = (product) => {
//     const raw =
//       product?.image_url ||
//       product?.image ||
//       product?.thumbnail ||
//       product?.photo ||
//       (product?.images && product.images.length > 0
//         ? product.images[0].url || product.images[0].image_url
//         : "");

//     if (!raw) return "";
//     if (raw.startsWith("data:image/")) return raw;
//     if (raw.startsWith("http://") || raw.startsWith("https://")) return raw;

//     return `http://127.0.0.1:8000/${raw.replace(/^\/+/, "")}`;
//   };

//   const getUnitPrice = (product) => {
//     return Number(product?.min_price ?? product?.price ?? 0);
//   };

//   const getAvailableStock = (product) => {
//     return Number(
//       product?.total_stock ?? product?.stock_qty ?? product?.stock ?? 0
//     );
//   };

//   const filteredProducts = products.filter((p) => {
//     const q = search.toLowerCase();
//     return (
//       (p.title || "").toLowerCase().includes(q) ||
//       (p.brand || "").toLowerCase().includes(q) ||
//       (p.description || "").toLowerCase().includes(q)
//     );
//   });

//   const openOrderPopup = (product) => {
//     const availableStock = getAvailableStock(product);

//     loadSavedAddresses();
//     setSelectedProduct(product);
//     setOrderMsg("");
//     setShowAddressDropdown(false);
//     setOrderForm({
//       name: currentUser?.full_name || currentUser?.name || "",
//       phone: currentUser?.phone_number || "",
//       email: currentUser?.email || "",
//       address: "",
//       quantity: availableStock > 0 ? 1 : 0,
//     });
//     setShowOrderPopup(true);
//   };

//   const closeOrderPopup = () => {
//     setShowOrderPopup(false);
//     setSelectedProduct(null);
//     setOrderMsg("");
//     setShowAddressDropdown(false);
//     setOrderForm({
//       name: "",
//       phone: "",
//       email: "",
//       address: "",
//       quantity: 1,
//     });
//   };

//   const handleOrderChange = (e) => {
//     const { name, value } = e.target;

//     if (name === "quantity") {
//       const maxStock = getAvailableStock(selectedProduct);
//       const qty = Number(value) || 1;

//       setOrderForm((prev) => ({
//         ...prev,
//         quantity: Math.min(Math.max(1, qty), maxStock || 1),
//       }));
//       return;
//     }

//     setOrderForm((prev) => ({
//       ...prev,
//       [name]: value,
//     }));
//   };

//   const totalPrice = selectedProduct
//     ? (
//         getUnitPrice(selectedProduct) * Number(orderForm.quantity || 1)
//       ).toFixed(2)
//     : "0.00";

//   const getProductSkuId = async (product) => {
//     if (product?.sku_id) return product.sku_id;

//     const res = await API.get(`/products/${product.id}`);
//     const firstSku = res?.data?.variants?.[0]?.skus?.[0];

//     return firstSku?.id || null;
//   };

//   const fetchMyOrders = async () => {
//     try {
//       setMyOrdersLoading(true);
//       setMyOrdersMsg("");
//       setOpenActionOrderId(null);

//       const res = await API.get("/orders/my-orders");
//       setMyOrders(res.data.items || res.data || []);
//       setShowMyOrdersPopup(true);
//     } catch (err) {
//       console.error("Failed to load orders:", err);
//       setMyOrdersMsg(err?.response?.data?.detail || "Failed to load orders");
//       setMyOrders([]);
//       setShowMyOrdersPopup(true);
//     } finally {
//       setMyOrdersLoading(false);
//     }
//   };

//   useEffect(() => {
//     const shouldRefresh = localStorage.getItem("payment_refresh_orders");

//     if (shouldRefresh === "true") {
//       localStorage.removeItem("payment_refresh_orders");
//       fetchMyOrders();
//     }
//   }, []);

//   const handlePayNow = (orderId) => {
//     if (!orderId) {
//       alert("Order ID missing");
//       return;
//     }

//     setOpenActionOrderId(null);
//     navigate(`/confirm-payment/${orderId}`);
//   };

//   const handleCancelOrder = async (orderId) => {
//     const yes = window.confirm("Are you sure you want to cancel this order?");
//     if (!yes) return;

//     try {
//       await API.patch(`/orders/${orderId}/cancel`);
//       setOpenActionOrderId(null);
//       await fetchMyOrders();
//     } catch (err) {
//       console.error("Cancel order failed:", err);
//       alert(err?.response?.data?.detail || "Failed to cancel order");
//     }
//   };

//   const handlePlaceOrder = async () => {
//     if (!selectedProduct) return;

//     if (!orderForm.name.trim()) {
//       setOrderMsg("Name is required");
//       return;
//     }

//     if (!orderForm.phone.trim()) {
//       setOrderMsg("Phone number is required");
//       return;
//     }

//     if (!orderForm.email.trim()) {
//       setOrderMsg("Email is required");
//       return;
//     }

//     if (!orderForm.address.trim()) {
//       setOrderMsg("Address is required");
//       return;
//     }

//     const availableStock = getAvailableStock(selectedProduct);

//     if (availableStock <= 0) {
//       setOrderMsg("This product is out of stock");
//       return;
//     }

//     if (Number(orderForm.quantity) > availableStock) {
//       setOrderMsg(`Only ${availableStock} item(s) available in stock`);
//       return;
//     }

//     try {
//       setOrdering(true);
//       setOrderMsg("");

//       const skuId = await getProductSkuId(selectedProduct);

//       if (!skuId) {
//         setOrderMsg("SKU id is missing for this product");
//         setOrdering(false);
//         return;
//       } 

//     const res = await API.post("/orders", {
//   name: orderForm.name,
//   phone: orderForm.phone,
//   email: orderForm.email,
//   address: orderForm.address,
//       items: [
//         {
//           sku_id: skuId,
//           quantity: Number(orderForm.quantity),
//         },
//       ],
//     });

//     saveAddressToHistory(orderForm.address);

//     const orderId = res.data?.id;

//     if (!orderId) {
//       setOrderMsg("Order created but order ID missing");
//       return;
//     }

//     navigate(`/confirm-payment/${orderId}`);
//     } catch (err) {
//       console.error("Order failed:", err);
//       setOrderMsg(err?.response?.data?.detail || "Failed to place order");
//     } finally {
//       setOrdering(false);
//     }
//   };

//   if (loading) {
//     return <div className="dash-loading">Loading...</div>;
//   }

//   const email = (currentUser?.email || "").trim();

//   return (
//     <div className="dash-page">
//       <header className="dash-header">
//         <img src="/logo.svg" alt="Logo" className="dash-logo" />

//         <div className="dash-profileWrap">
//           <div
//             className="dash-avatar"
//             onClick={() => setShowDropdown((s) => !s)}
//             title="Profile"
//           >
//             {(email.charAt(0) || "U").toUpperCase()}
//           </div>

//           {showDropdown && (
//             <div className="dash-dropdown">
//               <button onClick={() => setShowDropdown(false)}>Profile</button>
//               <button
//                 onClick={() => {
//                   logout();
//                   navigate("/login", { replace: true });
//                 }}
//               >
//                 Logout
//               </button>
//             </div>
//           )}
//         </div>
//       </header>

//       <section className="dash-searchRow">
//         <div className="dash-searchCenter">
//           <div className="dash-searchBox">
//             <input
//               type="text"
//               placeholder="Search product..."
//               value={search}
//               onChange={(e) => setSearch(e.target.value)}
//             />
//             <button type="button">🔍</button>
//           </div>
//         </div>

//         <div className="dash-searchRight">
//           <button className="dash-myOrdersBtn" onClick={fetchMyOrders}>
//             My Orders
//           </button>
//         </div>
//       </section>

//       <main className="dash-productsArea">
//         {productsMsg && <div className="dash-msg">{productsMsg}</div>}

//         {productsLoading ? (
//           <div className="dash-msg">Loading products...</div>
//         ) : filteredProducts.length === 0 ? (
//           <div className="dash-msg">No products found.</div>
//         ) : (
//           <div className="dash-cardGrid">
//             {filteredProducts.map((product) => {
//               const imageUrl = getImageUrl(product);
//               const availableStock = getAvailableStock(product);

//               return (
//                 <div className="dash-card" key={product.id}>
//                   <div className="dash-cardTop">
//                     <div className="dash-details">
//                       <h3>{product.title || "-"}</h3>
//                       <p>
//                         <b>Brand:</b> {product.brand || "-"}
//                       </p>
//                       <p>
//                         <b>Price:</b> ₹{" "}
//                         {Number(
//                           product.min_price ?? product.price ?? 0
//                         ).toFixed(2)}
//                       </p>
//                     </div>

//                     <div className="dash-imageBox">
//                       {imageUrl ? (
//                         <img
//                           src={imageUrl}
//                           alt={product.title || "product"}
//                           className="dash-productImage"
//                         />
//                       ) : (
//                         <div className="dash-noImage">No Image</div>
//                       )}
//                     </div>
//                   </div>

//                   <div className="dash-cardBottom">
//                     <button
//                       className="dash-orderBtn"
//                       onClick={() => openOrderPopup(product)}
//                       disabled={availableStock <= 0}
//                     >
//                       {availableStock <= 0 ? "Out of Stock" : "Order"}
//                     </button>
//                   </div>
//                 </div>
//               );
//             })}
//           </div>
//         )}
//       </main>

//       {showOrderPopup && selectedProduct && (
//         <div className="order-overlay" onClick={closeOrderPopup}>
//           <div className="order-popup" onClick={(e) => e.stopPropagation()}>
//             <div className="order-popup-head">
//               <h2>Place Order</h2>
//               <button className="order-closeBtn" onClick={closeOrderPopup}>
//                 ×
//               </button>
//             </div>

//             <div className="order-productBox">
//               <h3>{selectedProduct.title || "-"}</h3>
//               <p>
//                 <b>Price:</b> ₹ {getUnitPrice(selectedProduct).toFixed(2)}
//               </p>
//               <p>
//                 <b>Available Stock:</b> {getAvailableStock(selectedProduct)}
//               </p>
//             </div>

//             <div className="order-form">
//               <div className="order-field">
//                 <label>Receive Name</label>
//                 <input
//                   type="text"
//                   name="name"
//                   value={orderForm.name}
//                   onChange={handleOrderChange}
//                   placeholder="Enter name"
//                 />
//               </div>

//               <div className="order-field">
//                 <label>Receive Phone Number</label>
//                 <input
//                   type="tel"
//                   name="phone"
//                   value={orderForm.phone}
//                   onChange={handleOrderChange}
//                   placeholder="Enter phone number"
//                 />
//               </div>

//               <div className="order-field">
//                 <label>Receive Email</label>
//                 <input
//                   type="email"
//                   name="email"
//                   value={orderForm.email}
//                   onChange={handleOrderChange}
//                   placeholder="Enter email"
//                 />
//               </div>

//               <div className="order-field address-field">
//                 <label>Receive Address</label>

//                 <div className="address-input-wrap">
//                   <input
//                     type="text"
//                     name="address"
//                     value={orderForm.address}
//                     onChange={handleOrderChange}
//                     placeholder="Enter address"
//                     onFocus={() => {
//                       if (savedAddresses.length > 0) {
//                         setShowAddressDropdown(true);
//                       }
//                     }}
//                   />

//                   <button
//                     type="button"
//                     className="address-toggle-btn"
//                     onClick={() => {
//                       loadSavedAddresses();
//                       setShowAddressDropdown((prev) => !prev);
//                     }}
//                   >
//                     ▼
//                   </button>
//                 </div>

//                 {showAddressDropdown && savedAddresses.length > 0 && (
//                   <div className="address-dropdown">
//                     {savedAddresses.map((addr, index) => (
//                       <div
//                         key={index}
//                         className="address-dropdown-item"
//                         onMouseDown={() => {
//                           setOrderForm((prev) => ({
//                             ...prev,
//                             address: addr,
//                           }));
//                           setShowAddressDropdown(false);
//                         }}
//                       >
//                         {addr}
//                       </div>
//                     ))}
//                   </div>
//                 )}
//               </div>

//               <div className="order-field">
//                 <label>Quantity</label>

//                 <div className="qty-stepper">
//                   <button
//                     type="button"
//                     className="qty-btn"
//                     onClick={() =>
//                       setOrderForm((prev) => ({
//                         ...prev,
//                         quantity: Math.max(1, Number(prev.quantity) - 1),
//                       }))
//                     }
//                     disabled={Number(orderForm.quantity) <= 1}
//                   >
//                     -
//                   </button>

//                   <div className="qty-value">{orderForm.quantity}</div>

//                   <button
//                     type="button"
//                     className="qty-btn"
//                     onClick={() =>
//                       setOrderForm((prev) => ({
//                         ...prev,
//                         quantity: Math.min(
//                           getAvailableStock(selectedProduct),
//                           Number(prev.quantity) + 1
//                         ),
//                       }))
//                     }
//                     disabled={
//                       Number(orderForm.quantity) >=
//                       getAvailableStock(selectedProduct)
//                     }
//                   >
//                     +
//                   </button>
//                 </div>

//                 <div
//                   style={{
//                     marginTop: "8px",
//                     fontSize: "14px",
//                     color: "#666",
//                   }}
//                 >
//                   Available Stock: {getAvailableStock(selectedProduct)}
//                 </div>
//               </div>

//               <div className="order-totalBox">
//                 <span>Total Price</span>
//                 <strong>₹ {totalPrice}</strong>
//               </div>

//               {orderMsg && <div className="order-msg">{orderMsg}</div>}

//               <button
//                 type="button"
//                 className="order-confirmBtn"
//                 onClick={handlePlaceOrder}
//                 disabled={ordering || getAvailableStock(selectedProduct) <= 0}
//               >
//                 {ordering ? "Placing Order..." : "Confirm Order"}
//               </button>
//             </div>
//           </div>
//         </div>
//       )}

//       {showMyOrdersPopup && (
//         <div
//           className="order-overlay"
//           onClick={() => {
//             setShowMyOrdersPopup(false);
//             setOpenActionOrderId(null);
//           }}
//         >
//           <div
//             className="myorders-popup"
//             onClick={(e) => e.stopPropagation()}
//           >
//             <div className="order-popup-head">
//               <h2>My Orders</h2>
//               <button
//                 className="order-closeBtn"
//                 onClick={() => {
//                   setShowMyOrdersPopup(false);
//                   setOpenActionOrderId(null);
//                 }}
//               >
//                 ×
//               </button>
//             </div>

//             {myOrdersMsg && <div className="order-msg">{myOrdersMsg}</div>}

//             {myOrdersLoading ? (
//               <div className="dash-msg">Loading orders...</div>
//             ) : myOrders.length === 0 ? (
//               <div className="dash-msg">No orders found.</div>
//             ) : (
//               <div className="myorders-tableWrap">
//                 <table className="myorders-table">
//                   <thead>
//                     <tr>
//                       <th>ID</th>
//                       <th>Status</th>
//                       <th>Payment</th>
//                       <th>Total</th>
//                       <th>Product</th>
//                       <th>Name</th>
//                       <th>Email</th>
//                       <th>Phone</th>
//                       <th>Address</th>
//                       <th>Created</th>
//                       <th>Action</th>
//                     </tr>
//                   </thead>
//                   <tbody>
//                     {myOrders.map((order) => {
//                       const paymentStatus = (
//                         order.payment_status || ""
//                       ).toLowerCase();
//                       const orderStatus = (order.status || "").toLowerCase();
//                       const isPaid = paymentStatus === "paid";
//                       const isCancelled =
//                         orderStatus === "cancelled" ||
//                         paymentStatus === "cancelled";

//                       return (
//                         <tr key={order.id}>
//                           <td>{order.id}</td>
//                           <td>{order.order_status || order.status || "-"}</td>
//                           <td>{order.payment_status || "-"}</td>
//                           <td>₹ {Number(order.total_amount || 0).toFixed(2)}</td>
//                           <td>
//                             {order.items && order.items.length > 0
//                               ? order.items.map((item, index) => (
//                                   <div key={index}>
//                                     {item.product_name || "-"} (x{item.quantity})
//                                   </div>
//                                 ))
//                               : "-"}
//                           </td>
//                           <td>{order.user_name || order.name || "-"}</td>
//                           <td>{order.user_email || order.email || "-"}</td>
//                           <td>{order.user_phone || order.phone || "-"}</td>
//                           <td>
//                             {order.delivery_address || order.address || "-"}
//                           </td>
//                           <td>
//                             {order.created_at || order.created_date
//                               ? new Date(
//                                   order.created_at || order.created_date
//                                 ).toLocaleString()
//                               : "-"}
//                           </td>
//                          <td className="myorders-actionCell">
//                             {isPaid ? (
//                               <span className="myorders-paidText">Paid</span>
//                             ) : isCancelled ? (
//                               <span className="myorders-cancelledText">Cancelled</span>
//                             ) : (
//                               <button
//                                 className="myorders-cancelBtn"
//                                 onClick={() => handleCancelOrder(order.id)}
//                               >
//                                 Cancel
//                               </button>
//                             )}
//                           </td>
//                         </tr>
//                       );
//                     })}
//                   </tbody>
//                 </table>
//               </div>
//             )}
//           </div>
//         </div>
//       )}
//     </div>
//   );
// };

// export default Dashboard;


import React, { useEffect, useMemo, useState, useContext } from "react";
import { AuthContext } from "../context/AuthContext";
import { useNavigate } from "react-router-dom";
import API from "../api/api";
import "./Dashboard.css";

const ADDRESS_STORAGE_KEY = "saved_order_addresses";

const Dashboard = () => {
  const { user, logout } = useContext(AuthContext);
  const navigate = useNavigate();

  const [loading, setLoading] = useState(true);
  const [showDropdown, setShowDropdown] = useState(false);

  const [products, setProducts] = useState([]);
  const [productsLoading, setProductsLoading] = useState(false);
  const [productsMsg, setProductsMsg] = useState("");
  const [search, setSearch] = useState("");

  const [showOrderPopup, setShowOrderPopup] = useState(false);
  const [selectedProduct, setSelectedProduct] = useState(null);
  const [ordering, setOrdering] = useState(false);
  const [orderMsg, setOrderMsg] = useState("");

  const [savedAddresses, setSavedAddresses] = useState([]);
  const [showAddressDropdown, setShowAddressDropdown] = useState(false);

  const [showMyOrdersPopup, setShowMyOrdersPopup] = useState(false);
  const [myOrders, setMyOrders] = useState([]);
  const [myOrdersLoading, setMyOrdersLoading] = useState(false);
  const [myOrdersMsg, setMyOrdersMsg] = useState("");

  const [orderForm, setOrderForm] = useState({
    name: "",
    phone: "",
    email: "",
    address: "",
    quantity: 1,
  });

  const storedUser = useMemo(() => {
    try {
      return JSON.parse(localStorage.getItem("user") || "null");
    } catch {
      return null;
    }
  }, []);

  const currentUser = user || storedUser;

  useEffect(() => {
    const token =
      localStorage.getItem("token") || localStorage.getItem("access_token");

    if (!token) {
      navigate("/login", { replace: true });
      return;
    }

    if ((currentUser?.role || "").toLowerCase() === "admin") {
      navigate("/admin-dashboard", { replace: true });
      return;
    }

    const checkAuth = async () => {
      try {
        await API.get("/auth/dashboard");
      } catch (err) {
        console.error(err);
        if (err.response?.status === 401) logout();
      } finally {
        setLoading(false);
      }
    };

    checkAuth();
  }, [navigate, logout, currentUser?.role]);

  useEffect(() => {
    const fetchProducts = async () => {
      setProductsLoading(true);
      setProductsMsg("");

      try {
        const res = await API.get("/products", {
          params: { page: 1, limit: 50 },
        });
        setProducts(res.data.items || res.data || []);
      } catch (err) {
        console.error("Failed to load products:", err);
        setProductsMsg(
          err?.response?.data?.detail || "Failed to load products"
        );
        setProducts([]);
      } finally {
        setProductsLoading(false);
      }
    };

    fetchProducts();
  }, []);

  const loadSavedAddresses = () => {
    try {
      const stored = JSON.parse(
        localStorage.getItem(ADDRESS_STORAGE_KEY) || "[]"
      );
      setSavedAddresses(Array.isArray(stored) ? stored : []);
    } catch {
      setSavedAddresses([]);
    }
  };

  const saveAddressToHistory = (address) => {
    const cleanAddress = (address || "").trim();
    if (!cleanAddress) return;

    try {
      const stored = JSON.parse(
        localStorage.getItem(ADDRESS_STORAGE_KEY) || "[]"
      );
      const addressList = Array.isArray(stored) ? stored : [];

      const updated = [
        cleanAddress,
        ...addressList.filter(
          (item) => item.toLowerCase() !== cleanAddress.toLowerCase()
        ),
      ].slice(0, 5);

      localStorage.setItem(ADDRESS_STORAGE_KEY, JSON.stringify(updated));
      setSavedAddresses(updated);
    } catch (err) {
      console.error("Failed to save address history:", err);
    }
  };

  const getImageUrl = (product) => {
    const raw =
      product?.image_url ||
      product?.image ||
      product?.thumbnail ||
      product?.photo ||
      (product?.images && product.images.length > 0
        ? product.images[0].url || product.images[0].image_url
        : "");

    if (!raw) return "";
    if (raw.startsWith("data:image/")) return raw;
    if (raw.startsWith("http://") || raw.startsWith("https://")) return raw;

    return `http://127.0.0.1:8000/${raw.replace(/^\/+/, "")}`;
  };

  const getUnitPrice = (product) => {
    return Number(product?.min_price ?? product?.price ?? 0);
  };

  const getAvailableStock = (product) => {
    return Number(
      product?.total_stock ?? product?.stock_qty ?? product?.stock ?? 0
    );
  };

  const filteredProducts = products.filter((p) => {
    const q = search.toLowerCase();
    return (
      (p.title || "").toLowerCase().includes(q) ||
      (p.brand || "").toLowerCase().includes(q) ||
      (p.description || "").toLowerCase().includes(q)
    );
  });

  const openOrderPopup = (product) => {
    const availableStock = getAvailableStock(product);

    loadSavedAddresses();
    setSelectedProduct(product);
    setOrderMsg("");
    setShowAddressDropdown(false);
    setOrderForm({
      name: currentUser?.full_name || currentUser?.name || "",
      phone: currentUser?.phone_number || "",
      email: currentUser?.email || "",
      address: "",
      quantity: availableStock > 0 ? 1 : 0,
    });
    setShowOrderPopup(true);
  };

  const closeOrderPopup = () => {
    setShowOrderPopup(false);
    setSelectedProduct(null);
    setOrderMsg("");
    setShowAddressDropdown(false);
    setOrderForm({
      name: "",
      phone: "",
      email: "",
      address: "",
      quantity: 1,
    });
  };

  const handleOrderChange = (e) => {
    const { name, value } = e.target;

    if (name === "quantity") {
      const maxStock = getAvailableStock(selectedProduct);
      const qty = Number(value) || 1;

      setOrderForm((prev) => ({
        ...prev,
        quantity: Math.min(Math.max(1, qty), maxStock || 1),
      }));
      return;
    }

    setOrderForm((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  const totalPrice = selectedProduct
    ? (
        getUnitPrice(selectedProduct) * Number(orderForm.quantity || 1)
      ).toFixed(2)
    : "0.00";

  const getProductSkuId = async (product) => {
    if (product?.sku_id) return product.sku_id;

    const res = await API.get(`/products/${product.id}`);
    const firstSku = res?.data?.variants?.[0]?.skus?.[0];
    return firstSku?.id || null;
  };

  const fetchMyOrders = async () => {
    try {
      setMyOrdersLoading(true);
      setMyOrdersMsg("");

      const res = await API.get("/orders/my-orders");
      setMyOrders(res.data.items || res.data || []);
      setShowMyOrdersPopup(true);
    } catch (err) {
      console.error("Failed to load orders:", err);
      setMyOrdersMsg(err?.response?.data?.detail || "Failed to load orders");
      setMyOrders([]);
      setShowMyOrdersPopup(true);
    } finally {
      setMyOrdersLoading(false);
    }
  };

  useEffect(() => {
    const shouldRefresh = localStorage.getItem("payment_refresh_orders");

    if (shouldRefresh === "true") {
      localStorage.removeItem("payment_refresh_orders");
      fetchMyOrders();
    }
  }, []);

  const handleCancelOrder = async (orderId) => {
    const yes = window.confirm("Are you sure you want to cancel this order?");
    if (!yes) return;

    try {
      await API.patch(`/orders/${orderId}/cancel`);
      await fetchMyOrders();
    } catch (err) {
      console.error("Cancel order failed:", err);
      alert(err?.response?.data?.detail || "Failed to cancel order");
    }
  };

  const handleInvoiceDownload = async (orderId) => {
    try {
      const response = await API.get(`/payments/order/${orderId}/invoice`, {
        responseType: "blob",
      });

      const pdfBlob = new Blob([response.data], {
        type: "application/pdf",
      });
      const fileURL = window.URL.createObjectURL(pdfBlob);

      const link = document.createElement("a");
      link.href = fileURL;
      link.download = `invoice-order-${orderId}.pdf`;
      document.body.appendChild(link);
      link.click();
      link.remove();

      setTimeout(() => {
        window.URL.revokeObjectURL(fileURL);
      }, 1000);
    } catch (error) {
      console.error("Invoice download failed:", error);

      if (error?.response?.status === 401) {
        alert("Your session expired. Please login again.");
        return;
      }

      if (error?.response?.data instanceof Blob) {
        try {
          const text = await error.response.data.text();
          const json = JSON.parse(text);
          alert(json?.detail || "Failed to download invoice");
          return;
        } catch {
          alert("Failed to download invoice");
          return;
        }
      }

      alert(error?.response?.data?.detail || "Failed to download invoice");
    }
  };

  const handlePlaceOrder = async () => {
    if (!selectedProduct) return;

    if (!orderForm.name.trim()) {
      setOrderMsg("Name is required");
      return;
    }

    if (!orderForm.phone.trim()) {
      setOrderMsg("Phone number is required");
      return;
    }

    if (!orderForm.email.trim()) {
      setOrderMsg("Email is required");
      return;
    }

    if (!orderForm.address.trim()) {
      setOrderMsg("Address is required");
      return;
    }

    const availableStock = getAvailableStock(selectedProduct);

    if (availableStock <= 0) {
      setOrderMsg("This product is out of stock");
      return;
    }

    if (Number(orderForm.quantity) > availableStock) {
      setOrderMsg(`Only ${availableStock} item(s) available in stock`);
      return;
    }

    try {
      setOrdering(true);
      setOrderMsg("");

      const skuId = await getProductSkuId(selectedProduct);

      if (!skuId) {
        setOrderMsg("SKU id is missing for this product");
        setOrdering(false);
        return;
      }

      const res = await API.post("/orders", {
        name: orderForm.name,
        phone: orderForm.phone,
        email: orderForm.email,
        address: orderForm.address,
        items: [
          {
            sku_id: skuId,
            quantity: Number(orderForm.quantity),
          },
        ],
      });

      saveAddressToHistory(orderForm.address);

      const orderId = res.data?.id;

      if (!orderId) {
        setOrderMsg("Order created but order ID missing");
        return;
      }

      closeOrderPopup();
      navigate(`/confirm-payment/${orderId}`);
    } catch (err) {
      console.error("Order failed:", err);
      setOrderMsg(err?.response?.data?.detail || "Failed to place order");
    } finally {
      setOrdering(false);
    }
  };

  if (loading) {
    return <div className="dash-loading">Loading...</div>;
  }

  const email = (currentUser?.email || "").trim();

  return (
    <div className="dash-page">
      <header className="dash-header">
        <img src="/logo.svg" alt="Logo" className="dash-logo" />

        <div className="dash-profileWrap">
          <div
            className="dash-avatar"
            onClick={() => setShowDropdown((s) => !s)}
            title="Profile"
          >
            {(email.charAt(0) || "U").toUpperCase()}
          </div>

          {showDropdown && (
            <div className="dash-dropdown">
              <button onClick={() => setShowDropdown(false)}>Profile</button>
              <button
                onClick={() => {
                  logout();
                  navigate("/login", { replace: true });
                }}
              >
                Logout
              </button>
            </div>
          )}
        </div>
      </header>

      <section className="dash-searchRow">
        <div className="dash-searchCenter">
          <div className="dash-searchBox">
            <input
              type="text"
              placeholder="Search product..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
            <button type="button">🔍</button>
          </div>
        </div>

        <div className="dash-searchRight">
          <button className="dash-myOrdersBtn" onClick={fetchMyOrders}>
            My Orders
          </button>
        </div>
      </section>

      <main className="dash-productsArea">
        {productsMsg && <div className="dash-msg">{productsMsg}</div>}

        {productsLoading ? (
          <div className="dash-msg">Loading products...</div>
        ) : filteredProducts.length === 0 ? (
          <div className="dash-msg">No products found.</div>
        ) : (
          <div className="dash-cardGrid">
            {filteredProducts.map((product) => {
              const imageUrl = getImageUrl(product);
              const availableStock = getAvailableStock(product);

              return (
                <div className="dash-card" key={product.id}>
                  <div className="dash-cardTop">
                    <div className="dash-details">
                      <h3>{product.title || "-"}</h3>
                      <p>
                        <b>Brand:</b> {product.brand || "-"}
                      </p>
                      <p>
                        <b>Price:</b> ₹{" "}
                        {Number(
                          product.min_price ?? product.price ?? 0
                        ).toFixed(2)}
                      </p>
                    </div>

                    <div className="dash-imageBox">
                      {imageUrl ? (
                        <img
                          src={imageUrl}
                          alt={product.title || "product"}
                          className="dash-productImage"
                        />
                      ) : (
                        <div className="dash-noImage">No Image</div>
                      )}
                    </div>
                  </div>

                  <div className="dash-cardBottom">
                    <button
                      className="dash-orderBtn"
                      onClick={() => openOrderPopup(product)}
                      disabled={availableStock <= 0}
                    >
                      {availableStock <= 0 ? "Out of Stock" : "Order"}
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </main>

      {showOrderPopup && selectedProduct && (
        <div className="order-overlay" onClick={closeOrderPopup}>
          <div className="order-popup" onClick={(e) => e.stopPropagation()}>
            <div className="order-popup-head">
              <h2>Place Order</h2>
              <button className="order-closeBtn" onClick={closeOrderPopup}>
                ×
              </button>
            </div>

            <div className="order-productBox">
              <h3>{selectedProduct.title || "-"}</h3>
              <p>
                <b>Price:</b> ₹ {getUnitPrice(selectedProduct).toFixed(2)}
              </p>
              <p>
                <b>Available Stock:</b> {getAvailableStock(selectedProduct)}
              </p>
            </div>

            <div className="order-form">
              <div className="order-field">
                <label>Receive Name</label>
                <input
                  type="text"
                  name="name"
                  value={orderForm.name}
                  onChange={handleOrderChange}
                  placeholder="Enter name"
                />
              </div>

              <div className="order-field">
                <label>Receive Phone Number</label>
                <input
                  type="tel"
                  name="phone"
                  value={orderForm.phone}
                  onChange={handleOrderChange}
                  placeholder="Enter phone number"
                />
              </div>

              <div className="order-field">
                <label>Receive Email</label>
                <input
                  type="email"
                  name="email"
                  value={orderForm.email}
                  onChange={handleOrderChange}
                  placeholder="Enter email"
                />
              </div>

              <div className="order-field address-field">
                <label>Receive Address</label>

                <div className="address-input-wrap">
                  <input
                    type="text"
                    name="address"
                    value={orderForm.address}
                    onChange={handleOrderChange}
                    placeholder="Enter address"
                    onFocus={() => {
                      if (savedAddresses.length > 0) {
                        setShowAddressDropdown(true);
                      }
                    }}
                  />

                  <button
                    type="button"
                    className="address-toggle-btn"
                    onClick={() => {
                      loadSavedAddresses();
                      setShowAddressDropdown((prev) => !prev);
                    }}
                  >
                    ▼
                  </button>
                </div>

                {showAddressDropdown && savedAddresses.length > 0 && (
                  <div className="address-dropdown">
                    {savedAddresses.map((addr, index) => (
                      <div
                        key={index}
                        className="address-dropdown-item"
                        onMouseDown={() => {
                          setOrderForm((prev) => ({
                            ...prev,
                            address: addr,
                          }));
                          setShowAddressDropdown(false);
                        }}
                      >
                        {addr}
                      </div>
                    ))}
                  </div>
                )}
              </div>

              <div className="order-field">
                <label>Quantity</label>

                <div className="qty-stepper">
                  <button
                    type="button"
                    className="qty-btn"
                    onClick={() =>
                      setOrderForm((prev) => ({
                        ...prev,
                        quantity: Math.max(1, Number(prev.quantity) - 1),
                      }))
                    }
                    disabled={Number(orderForm.quantity) <= 1}
                  >
                    -
                  </button>

                  <div className="qty-value">{orderForm.quantity}</div>

                  <button
                    type="button"
                    className="qty-btn"
                    onClick={() =>
                      setOrderForm((prev) => ({
                        ...prev,
                        quantity: Math.min(
                          getAvailableStock(selectedProduct),
                          Number(prev.quantity) + 1
                        ),
                      }))
                    }
                    disabled={
                      Number(orderForm.quantity) >=
                      getAvailableStock(selectedProduct)
                    }
                  >
                    +
                  </button>
                </div>

                <div
                  style={{
                    marginTop: "8px",
                    fontSize: "14px",
                    color: "#666",
                  }}
                >
                  Available Stock: {getAvailableStock(selectedProduct)}
                </div>
              </div>

              <div className="order-totalBox">
                <span>Total Price</span>
                <strong>₹ {totalPrice}</strong>
              </div>

              {orderMsg && <div className="order-msg">{orderMsg}</div>}

              <button
                type="button"
                className="order-confirmBtn"
                onClick={handlePlaceOrder}
                disabled={ordering || getAvailableStock(selectedProduct) <= 0}
              >
                {ordering ? "Placing Order..." : "Confirm Order"}
              </button>
            </div>
          </div>
        </div>
      )}

      {showMyOrdersPopup && (
        <div
          className="order-overlay"
          onClick={() => {
            setShowMyOrdersPopup(false);
          }}
        >
          <div
            className="myorders-popup"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="order-popup-head">
              <h2>My Orders</h2>
              <button
                className="order-closeBtn"
                onClick={() => {
                  setShowMyOrdersPopup(false);
                }}
              >
                ×
              </button>
            </div>

            {myOrdersMsg && <div className="order-msg">{myOrdersMsg}</div>}

            {myOrdersLoading ? (
              <div className="dash-msg">Loading orders...</div>
            ) : myOrders.length === 0 ? (
              <div className="dash-msg">No orders found.</div>
            ) : (
              <div className="myorders-tableWrap">
                <table className="myorders-table">
                  <thead>
                    <tr>
                      <th>ID</th>
                      <th>Status</th>
                      <th>Payment</th>
                      <th>Total</th>
                      <th>Product</th>
                      <th>Name</th>
                      <th>Email</th>
                      <th>Phone</th>
                      <th>Address</th>
                      <th>Created</th>
                      <th>Action</th>
                    </tr>
                  </thead>
                  <tbody>
                    {myOrders.map((order) => {
                      const paymentStatus = (
                        order.payment_status || ""
                      ).toLowerCase();
                      const orderStatus = (order.status || "").toLowerCase();

                      const isPaid =
                        paymentStatus === "paid" ||
                        paymentStatus === "success" ||
                        paymentStatus === "completed";

                      const isCancelled =
                        orderStatus === "cancelled" ||
                        paymentStatus === "cancelled";

                      return (
                        <tr key={order.id}>
                          <td>{order.id}</td>
                          <td>{order.order_status || order.status || "-"}</td>
                          <td>{order.payment_status || "-"}</td>
                          <td>₹ {Number(order.total_amount || 0).toFixed(2)}</td>
                          <td>
                            {order.items && order.items.length > 0
                              ? order.items.map((item, index) => (
                                  <div key={index}>
                                    {item.product_name || "-"} (x{item.quantity})
                                  </div>
                                ))
                              : "-"}
                          </td>
                          <td>{order.user_name || order.name || "-"}</td>
                          <td>{order.user_email || order.email || "-"}</td>
                          <td>{order.user_phone || order.phone || "-"}</td>
                          <td>
                            {order.delivery_address || order.address || "-"}
                          </td>
                          <td>
                            {order.created_at || order.created_date
                              ? new Date(
                                  order.created_at || order.created_date
                                ).toLocaleString()
                              : "-"}
                          </td>
                          <td className="myorders-actionCell">
                            {isPaid ? (
                              <button
                                className="myorders-invoiceBtn"
                                onClick={() => handleInvoiceDownload(order.id)}
                              >
                                Invoice
                              </button>
                            ) : isCancelled ? (
                              <span className="myorders-cancelledText">
                                Cancelled
                              </span>
                            ) : (
                              <button
                                className="myorders-cancelBtn"
                                onClick={() => handleCancelOrder(order.id)}
                              >
                                Cancel
                              </button>
                            )}
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
};

export default Dashboard;