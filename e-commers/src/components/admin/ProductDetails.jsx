import React, { useEffect, useState } from "react";
import { useLocation, useNavigate, useParams } from "react-router-dom";
import API from "../../api/api";
import AdminLayout from "./AdminLayout";
import "./ProductDetails.css";

const ProductDetails = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const location = useLocation();

  const [product, setProduct] = useState(null);
  const [loading, setLoading] = useState(true);
  const [msg, setMsg] = useState("");

  const goBack = () => {
    navigate(`/admin-dashboard${location.search || "?tab=Products"}`, {
      replace: true,
    });
  };

  const fetchProduct = async () => {
    setLoading(true);
    setMsg("");

    try {
      const res = await API.get(`/products/${id}`);
      setProduct(res.data);
    } catch (error) {
      console.error("Error loading product:", error);
      setMsg(error?.response?.data?.detail || "Failed to load product details");
      setProduct(null);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (id) fetchProduct();
  }, [id]);

  const getImageUrl = () => {
    if (!product) return "";

    const raw =
      product.image_url ||
      product.image ||
      product.thumbnail ||
      product.photo ||
      (product.images && product.images.length > 0
        ? product.images[0].url || product.images[0].image_url
        : "");

    if (!raw) return "";

    if (raw.startsWith("data:image/")) return raw;
    if (raw.startsWith("http://") || raw.startsWith("https://")) return raw;

    return `http://127.0.0.1:8000/${raw.replace(/^\/+/, "")}`;
  };

  const imageUrl = getImageUrl();

  return (
    <AdminLayout hideSidebar={true}>
      <div className="pd-shell">
        <div className="pd-card">
          <div className="pd-top">
            <button className="pd-backBtn" type="button" onClick={goBack}>
              ←
            </button>
          </div>

          <h2 className="pd-title">Product Details</h2>

          {msg && <div className="pd-msg">{msg}</div>}

          {loading ? (
            <div className="pd-loading">Loading...</div>
          ) : !product ? (
            <div className="pd-muted">No product found.</div>
          ) : (
            <>
              <div className="pd-content">
                <div className="pd-detailsBox">
                  <div className="pd-detailsGrid">
                    <div>
                      <b>Title:</b> {product.title || "-"}
                    </div>

                    <div>
                      <b>Slug:</b> {product.slug || "-"}
                    </div>

                    <div>
                      <b>Brand:</b> {product.brand || "-"}
                    </div>

                    <div>
                      <b>Published:</b> {String(product.is_published)}
                    </div>

                    <div>
                      <b>Price:</b> {product.min_price ?? "-"}
                    </div>

                    <div className="pd-descRow">
                      <b>Description:</b> {product.description || "-"}
                    </div>
                  </div>
                </div>

                <div className="pd-imagePanel">
                  {imageUrl ? (
                    <img
                      src={imageUrl}
                      alt={product.title || "product"}
                      className="pd-image"
                    />
                  ) : (
                    <div className="pd-imagePlaceholder">No Image</div>
                  )}
                </div>
              </div>

              <div className="pd-sellerSection">
                <h3 className="pd-title">Seller Details</h3>

                {!product.seller_details ? (
                  <div className="pd-muted">No seller details available.</div>
                ) : (
                  <div className="pd-sellerBox">
                    <div className="pd-sellerGrid">
                      <div>
                        <b>Seller Name:</b> {product.seller_details.name || "-"}
                      </div>

                      <div>
                        <b>Email:</b> {product.seller_details.email || "-"}
                      </div>

                      <div>
                        <b>Phone:</b> {product.seller_details.phone || "-"}
                      </div>

                      <div>
                        <b>City:</b> {product.seller_details.city || "-"}
                      </div>

                      <div>
                        <b>State:</b> {product.seller_details.state || "-"}
                      </div>

                      <div>
                        <b>Pincode:</b> {product.seller_details.pincode || "-"}
                      </div>

                      <div className="pd-sellerAddress">
                        <b>Address:</b> {product.seller_details.address || "-"}
                      </div>
                    </div>
                  </div>
                )}
              </div>
            </>
          )}
        </div>
      </div>
    </AdminLayout>
  );
};

export default ProductDetails;