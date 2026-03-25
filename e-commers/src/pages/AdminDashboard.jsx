import React, { useContext, useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import { AuthContext } from "../context/AuthContext";
import UsersAdmin from "../components/admin/UsersAdmin";
import CategoryAdmin from "../components/admin/CategoryAdmin";
import SubCategoryAdmin from "../components/admin/SubCategoryAdmin";
import API from "../api/api";
import "./AdminDashboard.css";
import { useLocation } from "react-router-dom";
import ProductsAdmin from "../components/admin/ProductsAdmin";
import MonitorAdmin from "../components/admin/MonitorAdmin";
const AdminDashboard = () => {
  const { user, logout } = useContext(AuthContext);
  const navigate = useNavigate();

  const [showDropdown, setShowDropdown] = useState(false);

  //  First screen = Dashboard stats
  const [activeTab, setActiveTab] = useState("Dashboard");

  //  Stats counts
  const [stats, setStats] = useState({ users: 0, employees: 0, products: 0 });
  const [statsLoading, setStatsLoading] = useState(true);

  //  fallback from localStorage
  const storedUser = useMemo(() => {
    try {
      return JSON.parse(localStorage.getItem("user") || "null");
    } catch {
      return null;
    }
  }, []);
const location = useLocation();

useEffect(() => {
  const sp = new URLSearchParams(location.search);
  const tabFromUrl = sp.get("tab"); // Users / Dashboard / Product

  if (tabFromUrl) {
    setActiveTab(tabFromUrl);
  }
}, [location.search]);
  const currentUser = user || storedUser;
  const displayName = currentUser?.full_name || currentUser?.name || "Admin";

  //  Auth + Role check
  useEffect(() => {
    const token = localStorage.getItem("access_token");
    if (!token) {
      navigate("/login", { replace: true });
      return;
    }

    if ((currentUser?.role || "").toLowerCase() !== "admin") {
      navigate("/dashboard", { replace: true });
    }
  }, [navigate, currentUser?.role]);

  
useEffect(() => {
  if (activeTab !== "Dashboard") return;

  const fetchStats = async () => {
    setStatsLoading(true);
    try {
      const res = await API.get("/admin/admin-dashboard");
      setStats({
        users: res.data?.users ?? 0,
        employees: res.data?.employees ?? 0,
        products: res.data?.products ?? 0,
      });
    } catch (err) {
      console.error("Stats fetch failed:", err?.response?.status, err?.response?.data || err);
      setStats({ users: 0, employees: 0, products: 0 });
    } finally {
      setStatsLoading(false);
    }
  };

  fetchStats();
}, [activeTab]);

  return (
    <div className="admin-page">
      <header className="admin-topbar">
        <div className="admin-brand" onClick={() => (window.location.href = "/")}>
          <img src="/logo.svg" alt="logo" className="admin-brand-logo" />
        </div>

        <div className="admin-profile">
          <div className="admin-avatar" onClick={() => setShowDropdown((s) => !s)}>
            {currentUser?.profile_image ? (
              <img src={currentUser.profile_image} alt="Profile" className="admin-avatar-img" />
            ) : (
              <span className="admin-avatar-letter">
                {(currentUser?.email?.charAt(0) || "A").toUpperCase()}
              </span>
            )}
          </div>

          {showDropdown && (
            <div className="admin-dropdown">
              <button
                onClick={() => {
                  setShowDropdown(false);
                  alert(`${displayName}\n${currentUser?.email || ""}`);
                }}
              >
                Profile
              </button>

              <button
                onClick={() => {
                  setShowDropdown(false);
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

      <main className="admin-body">
        <aside className="admin-sidebar">
          <button
            className={`side-btn ${activeTab === "Dashboard" ? "active" : ""}`}
            onClick={() => setActiveTab("Dashboard")}
          >
            Dashboard
          </button>

          <button
            className={`side-btn ${activeTab === "Users" ? "active" : ""}`}
            onClick={() => setActiveTab("Users")}
          >
            Users
          </button>

          <button
            className={`side-btn ${activeTab === "Products" ? "active" : ""}`}
            onClick={() => setActiveTab("Products")}
          >
            Products
          </button>

          {/*  NEW */}
          <button
            className={`side-btn ${activeTab === "Category" ? "active" : ""}`}
            onClick={() => setActiveTab("Category")}
          >
            Category
          </button>

          {/*  NEW */}
          <button
            className={`side-btn ${activeTab === "SubCategory" ? "active" : ""}`}
            onClick={() => setActiveTab("SubCategory")}
          >
            SubCategory
          </button>

          <button
            className={`side-btn ${activeTab === "Monitor" ? "active" : ""}`}
            onClick={() => setActiveTab("Monitor")}
          >
            Monitor
          </button>
        </aside>

        {/* Center */}
        <section className="admin-center">
          {/*  Dashboard page */}
          {activeTab === "Dashboard" && (
            <>
              <div className="admin-title">
                <h2>Dashboard</h2>
                {/* <p>Overview of Users, Employees and Products</p> */}
              </div>

              <div className="admin-details-card">
                <div className="admin-details-left">
                  <div className="admin-big-avatar">
                    {(currentUser?.email?.charAt(0) || "A").toUpperCase()}
                  </div>

                  <div>
                    <h3 className="admin-name">{displayName}</h3>
                    <p className="admin-email">{currentUser?.email || "-"}</p>
                    {/* <p className="admin-role"> */}
                      {/* Role: <b>{currentUser?.role || "admin"}</b>
                    </p> */}

                    {currentUser?.phone_number && (
                      <p className="admin-email">Phone: {currentUser.phone_number}</p>
                    )}
                    {currentUser?.designation && (
                      <p className="admin-email">Designation: {currentUser.designation}</p>
                    )}
                    {activeTab === "Category" && (
                      <div className="admin-table-card" style={{ padding: "18px" }}>
                        <h3>Category Management</h3>
                        <p style={{ opacity: 0.7 }}>Category module will appear here.</p>
                        {/* <CategoryAdmin /> */}
                      </div>
                    )}
                    {/* SubCategory tab */}
                      {activeTab === "SubCategory" && (
                        <div className="admin-table-card" style={{ padding: "18px" }}>
                          <h3>SubCategory Management</h3>
                          <p style={{ opacity: 0.7 }}>SubCategory module will appear here.</p>
                          {/* <SubCategoryAdmin /> */}
                        </div>
                      )}
                  </div>
                </div>

                {/*  Using your existing CSS: admin-stats + stat */}
                <div className="admin-stats">
                  <div
                    className="stat"
                    onClick={() => setActiveTab("Users")}
                    style={{ cursor: "pointer" }}
                    title="Open Users"
                  >
                    <span>Total Users</span>
                    <b>{statsLoading ? "..." : stats.users}</b>
                  </div>

                  <div
                    className="stat"
                    onClick={() => setActiveTab("Employees")}
                    style={{ cursor: "pointer" }}
                    title="Open Employees"
                  >
                    <span>Total Employees</span>
                    <b>{statsLoading ? "..." : stats.employees}</b>
                  </div>

                  <div
                    className="stat"
                    onClick={() => setActiveTab("Products")}
                    style={{ cursor: "pointer" }}
                    title="Open Products"
                  >
                    <span>Total Products</span>
                    <b>{statsLoading ? "..." : stats.products}</b>
                  </div>
                </div>
              </div>

              
            </>
          )}

          {/*  Users tab */}
          {activeTab === "Users" && <UsersAdmin />}

          {/*  Employees tab */}
          {activeTab === "Employees" && <EmployeesAdmin />}

          {/*  Products placeholder */}
          {activeTab === "Products" && <ProductsAdmin />}
          {/* Category */}
          {activeTab === "Category" && <CategoryAdmin />}
           {/* SubCategory */}
          {activeTab === "SubCategory" && <SubCategoryAdmin />}
          {activeTab === "Monitor" && <MonitorAdmin />}
        </section>
      </main>
    </div>
  );
};

export default AdminDashboard;