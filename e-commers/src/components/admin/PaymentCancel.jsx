import React from "react";
import { useNavigate, useSearchParams } from "react-router-dom";

const PaymentCancel = () => {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const orderId = searchParams.get("order_id");

  return (
    <div style={{ padding: "40px", textAlign: "center" }}>
      <h2>Payment Cancelled</h2>
      <p>Your payment was not completed.</p>
      {orderId && <p>Order ID: {orderId}</p>}

      <button
        onClick={() => navigate("/dashboard")}
        style={{
          padding: "10px 20px",
          backgroundColor: "#0b1f3a",
          color: "#fff",
          border: "none",
          borderRadius: "6px",
          cursor: "pointer",
        }}
      >
        Back to Dashboard
      </button>
    </div>
  );
};

export default PaymentCancel;