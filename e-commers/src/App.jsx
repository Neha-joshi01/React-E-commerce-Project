// import React, { useMemo } from "react";
// import { Routes, Route, useLocation, Navigate } from "react-router-dom";

// import Navbar from "./components/Navbar";
// import Home from "./pages/Home";
// import Signup from "./pages/Signup";
// import Login from "./pages/Login";
// import Dashboard from "./pages/Dashboard";
// import AdminDashboard from "./pages/AdminDashboard";
// import ForgotPassword from "./pages/ForgotPassword";
// import ResetPassword from "./pages/ResetPassword";
// import AdminRoute from "./routes/AdminRoute";

// import EmployeeDetails from "./components/admin/EmployeeDetails";
// import UserDetails from "./components/admin/UserDetails";
// import ProductDetails from "./components/admin/ProductDetails";
// import JobDetails from "./components/admin/JobDetails";
// import PaymentConfirmation from "./components/admin/PaymentConfirmation";

// const App = () => {
//   const location = useLocation();

//   const token = localStorage.getItem("access_token");

//   const role = useMemo(() => {
//     try {
//       const u = JSON.parse(localStorage.getItem("user") || "null");
//       return (u?.role || "").toLowerCase();
//     } catch {
//       return "";
//     }
//   }, [token]);

//   const defaultRedirect = role === "admin" ? "/admin-dashboard" : "/dashboard";

//   const hideNavbar =
//     location.pathname === "/dashboard" ||
//     location.pathname.startsWith("/admin");

//   return (
//     <>
//       {!hideNavbar && <Navbar />}

//       <Routes>
//         <Route
//           path="/"
//           element={token ? <Navigate to={defaultRedirect} replace /> : <Home />}
//         />

//         <Route
//           path="/signup"
//           element={token ? <Navigate to={defaultRedirect} replace /> : <Signup />}
//         />

//         <Route
//           path="/login"
//           element={token ? <Navigate to={defaultRedirect} replace /> : <Login />}
//         />

//         <Route path="/forgot-password" element={<ForgotPassword />} />
//         <Route path="/reset-password" element={<ResetPassword />} />

//         <Route path="/dashboard" element={<Dashboard />} />

//         <Route element={<AdminRoute />}>
//           <Route path="/admin-dashboard" element={<AdminDashboard />} />
//           <Route path="/admin/employees/:userId" element={<EmployeeDetails />} />
//           <Route path="/admin/users/:userId" element={<UserDetails />} />
//           <Route path="/admin/products/:id" element={<ProductDetails />} />
//           <Route path="/admin/jobs/:id" element={<JobDetails />} />
//           <Route path="/confirm-payment/:orderId" element={<PaymentConfirmation />} />
//         </Route>

//         <Route path="*" element={<Navigate to="/" replace />} />
//       </Routes>
//     </>
//   );
// };

// export default App;

import React, { useMemo } from "react";
import { Routes, Route, useLocation, Navigate } from "react-router-dom";

import Navbar from "./components/Navbar";
import Home from "./pages/Home";
import Signup from "./pages/Signup";
import Login from "./pages/Login";
import Dashboard from "./pages/Dashboard";
import AdminDashboard from "./pages/AdminDashboard";
import ForgotPassword from "./pages/ForgotPassword";
import ResetPassword from "./pages/ResetPassword";
import AdminRoute from "./routes/AdminRoute";

import EmployeeDetails from "./components/admin/EmployeeDetails";
import UserDetails from "./components/admin/UserDetails";
import ProductDetails from "./components/admin/ProductDetails";
import JobDetails from "./components/admin/JobDetails";
import PaymentConfirmation from "./components/admin/PaymentConfirmation";
import PaymentSuccess from "./components/admin/PaymentSuccess";
import PaymentCancel from "./components/admin/PaymentCancel";

const App = () => {
  const location = useLocation();

  const token = localStorage.getItem("access_token");

  const role = useMemo(() => {
    try {
      const u = JSON.parse(localStorage.getItem("user") || "null");
      return (u?.role || "").toLowerCase();
    } catch {
      return "";
    }
  }, [token]);

  const defaultRedirect = role === "admin" ? "/admin-dashboard" : "/dashboard";

  const hideNavbar =
    location.pathname === "/dashboard" ||
    location.pathname.startsWith("/admin");

  return (
    <>
      {!hideNavbar && <Navbar />}

      <Routes>
        <Route
          path="/"
          element={token ? <Navigate to={defaultRedirect} replace /> : <Home />}
        />

        <Route
          path="/signup"
          element={token ? <Navigate to={defaultRedirect} replace /> : <Signup />}
        />

        <Route
          path="/login"
          element={token ? <Navigate to={defaultRedirect} replace /> : <Login />}
        />

        <Route path="/forgot-password" element={<ForgotPassword />} />
        <Route path="/reset-password" element={<ResetPassword />} />

        <Route path="/dashboard" element={<Dashboard />} />
        <Route path="/confirm-payment/:orderId" element={<PaymentConfirmation />} />
        <Route path="/payment-success" element={<PaymentSuccess />} />
        <Route path="/payment-cancel" element={<PaymentCancel />} />

        <Route element={<AdminRoute />}>
          <Route path="/admin-dashboard" element={<AdminDashboard />} />
          <Route path="/admin/employees/:userId" element={<EmployeeDetails />} />
          <Route path="/admin/users/:userId" element={<UserDetails />} />
          <Route path="/admin/products/:id" element={<ProductDetails />} />
          <Route path="/admin/jobs/:id" element={<JobDetails />} />
        </Route>

        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </>
  );
};

export default App;