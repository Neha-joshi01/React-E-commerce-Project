import React from "react";
import { useNavigate } from "react-router-dom";

const OrderDetails = ({ order }) => {
  const navigate = useNavigate();

  const handlePayNow = () => {
    if (!order?.id) {
      alert("Order ID missing");
      return;
    }

    navigate(`/confirm-payment/${order.id}`);
  };

  return (
    <div>
      <h2>Order ID: {order.id}</h2>
      <p>Total: ₹{order.total_amount}</p>

      <button
        onClick={handlePayNow}
        style={{
          padding: "10px 20px",
          backgroundColor: "#6772e5",
          color: "#fff",
          border: "none",
          borderRadius: "6px",
          cursor: "pointer",
        }}
      >
        Pay Now
      </button>
    </div>
  );
};

export default OrderDetails;