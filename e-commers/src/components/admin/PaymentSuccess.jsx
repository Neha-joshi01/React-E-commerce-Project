import React, { useEffect, useState } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import API from "../../api/api";

const PaymentSuccess = () => {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const [loading, setLoading] = useState(true);
  const [msg, setMsg] = useState("Verifying payment...");

  useEffect(() => {
    const verifyPayment = async () => {
      const sessionId = searchParams.get("session_id");

      if (!sessionId) {
        setMsg("Session id missing");
        setLoading(false);
        return;
      }

      try {
        const res = await API.post("/payments/verify-session", {
          session_id: sessionId,
        });

        localStorage.setItem("last_paid_session_id", sessionId);
        localStorage.setItem("payment_refresh_orders", "true");

        setMsg(res.data?.message || "Payment verified successfully");

        setTimeout(() => {
          navigate("/dashboard", { replace: true });
        }, 1500);
      } catch (error) {
        console.error("Verify payment error:", error);
        setMsg(error?.response?.data?.detail || "Payment verification failed");
        setLoading(false);
      }
    };

    verifyPayment();
  }, [navigate, searchParams]);

  return (
    <div style={{ padding: "40px", textAlign: "center" }}>
      <h2>{loading ? "Payment Success" : "Payment Status"}</h2>
      <p>{msg}</p>
    </div>
  );
};

export default PaymentSuccess;