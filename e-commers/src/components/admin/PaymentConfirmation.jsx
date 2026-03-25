import React, { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import API from "../../api/api";

const PaymentConfirmation = () => {
  const { orderId } = useParams();
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const createPaymentSession = async () => {
      if (!orderId) {
        setError("Order ID missing");
        setLoading(false);
        return;
      }

      try {
        const res = await API.post("/payments/create-checkout-session", {
          order_id: Number(orderId),
        });

        const { session_id, checkout_url } = res.data;

        localStorage.setItem("stripe_session_id", session_id || "");
        localStorage.setItem("stripe_checkout_url", checkout_url || "");

        if (checkout_url) {
          window.location.href = checkout_url;
        } else {
          setError("Checkout URL not received");
        }
      } catch (err) {
        console.error("Payment error:", err);
        setError(err?.response?.data?.detail || "Payment failed");
      } finally {
        setLoading(false);
      }
    };

    createPaymentSession();
  }, [orderId]);

  return (
    <div style={{ padding: "40px", textAlign: "center" }}>
      {loading && <h2>Preparing your payment...</h2>}

      {!loading && !error && <h2>Redirecting to payment page...</h2>}

      {error && (
        <div>
          <h2 style={{ color: "red" }}>Error</h2>
          <p>{error}</p>
        </div>
      )}
    </div>
  );
};

export default PaymentConfirmation;