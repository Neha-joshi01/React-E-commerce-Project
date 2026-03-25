import React, { useEffect, useMemo, useRef, useState } from "react";
import API from "../../api/api";
import "./ProductsAdmin.css";
import { useNavigate, useSearchParams } from "react-router-dom";

const fileToBase64 = (file) =>
  new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.readAsDataURL(file);
    reader.onload = () => resolve(reader.result);
    reader.onerror = reject;
  });

const emptyForm = {
  id: null,
  category_id: "",
  subcategory_id: "",
  title: "",
  slug: "",
  brand: "",
  description: "",
  seller_id: "",
  seller_location_id: "",
  sku_code: "",
  mrp: "",
  price: "",
  stock_qty: "",
};

const ProductsAdmin = () => {
  const navigate = useNavigate();
  const [sp, setSp] = useSearchParams();

  const [products, setProducts] = useState([]);
  const [msg, setMsg] = useState("");
  const [loading, setLoading] = useState(false);

  const [q, setQ] = useState(sp.get("q") || "");
  const [debouncedQ, setDebouncedQ] = useState("");
  const [page, setPage] = useState(Number(sp.get("page") || 1));
  const limit = 10;

  const [total, setTotal] = useState(0);

  const [sortConfig, setSortConfig] = useState({
    key: sp.get("sort_by") || "title",
    direction: sp.get("sort_dir") || "asc",
  });

  const [actionMenu, setActionMenu] = useState({
    open: false,
    x: 0,
    y: 0,
    product: null,
  });
  const menuRef = useRef(null);

  const [categories, setCategories] = useState([]);
  const [subcategories, setSubcategories] = useState([]);
  const [sellers, setSellers] = useState([]);
  const [sellerLocations, setSellerLocations] = useState([]);

  const [showCreateModal, setShowCreateModal] = useState(false);
  const [creating, setCreating] = useState(false);
  const [createMsg, setCreateMsg] = useState("");
  const [createForm, setCreateForm] = useState(emptyForm);
  const [imageBase64, setImageBase64] = useState("");
  const [preview, setPreview] = useState("");

  const [showEditModal, setShowEditModal] = useState(false);
  const [editing, setEditing] = useState(false);
  const [editMsg, setEditMsg] = useState("");
  const [editForm, setEditForm] = useState(emptyForm);
  const [editImageBase64, setEditImageBase64] = useState("");
  const [editPreview, setEditPreview] = useState("");

  const filteredCreateSubcategories = useMemo(() => {
    if (!createForm.category_id) return [];
    return subcategories.filter(
      (item) => Number(item.category_id) === Number(createForm.category_id)
    );
  }, [subcategories, createForm.category_id]);

  const filteredEditSubcategories = useMemo(() => {
    if (!editForm.category_id) return [];
    return subcategories.filter(
      (item) => Number(item.category_id) === Number(editForm.category_id)
    );
  }, [subcategories, editForm.category_id]);

  const filteredCreateLocations = useMemo(() => {
    if (!createForm.seller_id) return [];
    return sellerLocations.filter(
      (item) => Number(item.seller_id) === Number(createForm.seller_id)
    );
  }, [sellerLocations, createForm.seller_id]);

  const filteredEditLocations = useMemo(() => {
    if (!editForm.seller_id) return [];
    return sellerLocations.filter(
      (item) => Number(item.seller_id) === Number(editForm.seller_id)
    );
  }, [sellerLocations, editForm.seller_id]);

  const requestSort = (key) => {
    setSortConfig((prev) => {
      if (prev.key === key) {
        return {
          key,
          direction: prev.direction === "asc" ? "desc" : "asc",
        };
      }
      return { key, direction: "asc" };
    });
    setPage(1);
  };

  useEffect(() => {
    const t = setTimeout(() => {
      const value = q.trim();
      if (value.length >= 3) setDebouncedQ(value);
      else setDebouncedQ("");
    }, 500);

    return () => clearTimeout(t);
  }, [q]);

  useEffect(() => {
    const next = new URLSearchParams();
    next.set("tab", "Products");
    next.set("page", String(page));
    next.set("sort_by", sortConfig.key);
    next.set("sort_dir", sortConfig.direction);

    if (q.trim()) next.set("q", q.trim());

    setSp(next, { replace: true });
  }, [q, page, sortConfig.key, sortConfig.direction, setSp]);

  const buildParams = (customPage) => {
    const params = {
      page: customPage,
      limit,
      sort_by: sortConfig.key,
      sort_dir: sortConfig.direction,
    };

    if (debouncedQ) params.q = debouncedQ;
    return params;
  };

  const fetchMasters = async () => {
    try {
      const [catRes, subRes, sellerRes, locRes] = await Promise.allSettled([
        API.get("/categories", { params: { page: 1, limit: 100 } }),
        API.get("/subcategories", { params: { page: 1, limit: 100 } }),
        API.get("/sellers", { params: { page: 1, limit: 100 } }),
        API.get("/seller-locations", { params: { page: 1, limit: 100 } }),
      ]);

      if (catRes.status === "fulfilled") {
        setCategories(catRes.value?.data?.items || []);
      } else {
        setCategories([]);
        console.error("categories failed:", catRes.reason);
      }

      if (subRes.status === "fulfilled") {
        setSubcategories(
          Array.isArray(subRes.value?.data)
            ? subRes.value.data
            : subRes.value?.data?.items || []
        );
      } else {
        setSubcategories([]);
        console.error("subcategories failed:", subRes.reason);
      }

      if (sellerRes.status === "fulfilled") {
        setSellers(sellerRes.value?.data?.items || []);
      } else {
        setSellers([]);
        console.error("sellers failed:", sellerRes.reason);
      }

      if (locRes.status === "fulfilled") {
        setSellerLocations(locRes.value?.data?.items || []);
      } else {
        setSellerLocations([]);
        console.error("seller locations failed:", locRes.reason);
      }
    } catch (error) {
      console.error("Error loading dropdown data:", error);
    }
  };

  const fetchProducts = async (customPage = page) => {
    setLoading(true);
    setMsg("");

    try {
      const res = await API.get("/products", {
        params: buildParams(customPage),
      });

      setProducts(res.data.items || []);
      setTotal(res.data.total || 0);
    } catch (error) {
      console.error("Error loading products:", error);
      setMsg(error?.response?.data?.detail || "Failed to load products");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchProducts(page);
    fetchMasters();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [page, sortConfig.key, sortConfig.direction]);

  useEffect(() => {
    setPage(1);
    fetchProducts(1);
    setActionMenu((s) => ({ ...s, open: false, product: null }));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [debouncedQ]);

  useEffect(() => {
    const onDown = (e) => {
      if (!actionMenu.open) return;
      if (menuRef.current && !menuRef.current.contains(e.target)) {
        setActionMenu((s) => ({ ...s, open: false, product: null }));
      }
    };

    const onKey = (e) => {
      if (e.key === "Escape") {
        setActionMenu((s) => ({ ...s, open: false, product: null }));
        setShowCreateModal(false);
        setShowEditModal(false);
      }
    };

    document.addEventListener("mousedown", onDown);
    document.addEventListener("keydown", onKey);

    return () => {
      document.removeEventListener("mousedown", onDown);
      document.removeEventListener("keydown", onKey);
    };
  }, [actionMenu.open]);

  const totalPages = Math.max(1, Math.ceil(total / limit));

  const openActionMenu = (e, p) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const x = Math.min(rect.right - 220, window.innerWidth - 230);
    const y = rect.bottom + 8;
    setActionMenu({ open: true, x, y, product: p });
  };

  const handleDelete = async (id) => {
    if (!window.confirm("Delete this product?")) return;

    setMsg("");
    try {
      await API.delete(`/products/${id}`);
      setMsg("Product deleted successfully");

      const nextPage = page > 1 && products.length === 1 ? page - 1 : page;
      setPage(nextPage);
      fetchProducts(nextPage);

      setActionMenu((s) => ({ ...s, open: false, product: null }));
    } catch (err) {
      setMsg(err?.response?.data?.detail || "Delete failed");
    }
  };

  const resetCreateForm = () => {
    setCreateForm(emptyForm);
    setImageBase64("");
    setPreview("");
    setCreateMsg("");
  };

  const resetEditForm = () => {
    setEditForm(emptyForm);
    setEditImageBase64("");
    setEditPreview("");
    setEditMsg("");
  };

  const openCreateModal = async () => {
    setMsg("");
    resetCreateForm();
    await fetchMasters();
    setShowCreateModal(true);
    setActionMenu((s) => ({ ...s, open: false, product: null }));
  };

  const closeCreateModal = () => {
    setShowCreateModal(false);
    resetCreateForm();
  };

  const closeEditModal = () => {
    setShowEditModal(false);
    resetEditForm();
  };

  const handleImageChange = async (e, mode = "create") => {
    const file = e.target.files?.[0];
    if (!file) {
      if (mode === "create") {
        setImageBase64("");
        setPreview("");
      } else {
        setEditImageBase64("");
        setEditPreview("");
      }
      return;
    }

    try {
      const base64 = await fileToBase64(file);
      if (mode === "create") {
        setImageBase64(base64);
        setPreview(base64);
      } else {
        setEditImageBase64(base64);
        setEditPreview(base64);
      }
    } catch (err) {
      console.error("Image convert failed", err);
      if (mode === "create") setCreateMsg("Image convert failed");
      else setEditMsg("Image convert failed");
    }
  };

  const getErrorMessage = (err, fallback = "Action failed") => {
    if (Array.isArray(err?.response?.data?.detail)) {
      return err.response.data.detail
        .map((item) => `${item.loc?.join(" > ")}: ${item.msg}`)
        .join(" | ");
    }

    if (typeof err?.response?.data?.detail === "string") {
      return err.response.data.detail;
    }

    if (typeof err?.response?.data?.message === "string") {
      return err.response.data.message;
    }

    return fallback;
  };

  const validateProductForm = (form, setError, isEdit = false) => {
    if (!form.category_id || Number(form.category_id) <= 0) {
      setError("Category is required");
      return false;
    }

    if (!form.subcategory_id || Number(form.subcategory_id) <= 0) {
      setError("Subcategory is required");
      return false;
    }

    if (!form.title.trim()) {
      setError("Title is required");
      return false;
    }

    if (!form.slug.trim()) {
      setError("Slug is required");
      return false;
    }

    if (!form.seller_id || Number(form.seller_id) <= 0) {
      setError("Seller is required");
      return false;
    }

    const hasAnySkuField =
      form.seller_location_id ||
      form.sku_code.trim() ||
      form.mrp !== "" ||
      form.price !== "" ||
      form.stock_qty !== "";

    if (hasAnySkuField) {
      if (!form.seller_location_id) {
        setError("Seller location is required");
        return false;
      }
      if (!form.sku_code.trim()) {
        setError("SKU code is required");
        return false;
      }
      if (form.price === "" || Number(form.price) < 0) {
        setError("Valid price is required");
        return false;
      }
      if (form.stock_qty === "" || Number(form.stock_qty) < 0) {
        setError("Valid stock is required");
        return false;
      }
      if (form.mrp !== "" && Number(form.mrp) < Number(form.price)) {
        setError("MRP must be greater than or equal to Price");
        return false;
      }
    }

    return true;
  };

  const buildCreatePayload = (form, imageValue) => {
    const hasSkuData =
      form.seller_id &&
      form.seller_location_id &&
      form.sku_code.trim() &&
      form.price !== "" &&
      form.stock_qty !== "";

    return {
      category_id: Number(form.category_id),
      subcategory_id: Number(form.subcategory_id),
      seller_id: Number(form.seller_id),
      title: form.title.trim(),
      slug: form.slug.trim(),
      brand: form.brand.trim() || null,
      description: form.description.trim() || null,
      images: imageValue
        ? [
            {
              url: imageValue,
              is_primary: true,
              sort_order: 0,
            },
          ]
        : [],
      variants: hasSkuData
        ? [
            {
              variant_name: form.title.trim(),
              color: null,
              size: null,
              skus: [
                {
                  seller_id: Number(form.seller_id),
                  seller_location_id: Number(form.seller_location_id),
                  sku_code: form.sku_code.trim(),
                  mrp: form.mrp === "" ? Number(form.price) : Number(form.mrp),
                  price: Number(form.price),
                  stock_qty: Number(form.stock_qty),
                },
              ],
            },
          ]
        : [],
    };
  };

  const buildUpdatePayload = (form, imageValue) => {
    const hasSkuData =
      form.seller_id &&
      form.seller_location_id &&
      form.sku_code.trim() &&
      form.price !== "" &&
      form.stock_qty !== "";

    return {
      category_id: Number(form.category_id),
      subcategory_id: Number(form.subcategory_id),
      seller_id: Number(form.seller_id),
      title: form.title.trim(),
      slug: form.slug.trim(),
      brand: form.brand.trim() || null,
      description: form.description.trim() || null,
      images: imageValue
        ? [
            {
              url: imageValue,
              is_primary: true,
              sort_order: 0,
            },
          ]
        : [],
      variants: hasSkuData
        ? [
            {
              variant_name: form.title.trim(),
              color: null,
              size: null,
              skus: [
                {
                  seller_id: Number(form.seller_id),
                  seller_location_id: Number(form.seller_location_id),
                  sku_code: form.sku_code.trim(),
                  mrp: form.mrp === "" ? Number(form.price) : Number(form.mrp),
                  price: Number(form.price),
                  stock_qty: Number(form.stock_qty),
                },
              ],
            },
          ]
        : [],
    };
  };

  const onCreate = async (e) => {
    e.preventDefault();
    setMsg("");
    setCreateMsg("");
    setCreating(true);

    if (!validateProductForm(createForm, setCreateMsg, false)) {
      setCreating(false);
      return;
    }

    try {
      const payload = buildCreatePayload(createForm, imageBase64);
      await API.post("/products", payload);

      setMsg("Product created successfully");
      closeCreateModal();
      setPage(1);
      fetchProducts(1);
    } catch (err) {
      console.error("Create failed:", err?.response?.data || err);
      setCreateMsg(getErrorMessage(err, "Create failed"));
    } finally {
      setCreating(false);
    }
  };

  const openEditModal = async (product) => {
    setMsg("");
    setEditMsg("");

    try {
      await fetchMasters();

      const res = await API.get(`/products/${product.id}`);
      const p = res.data;

      const firstSku = p?.variants?.[0]?.skus?.[0] || null;
      const existingImage =
        p?.images && p.images.length > 0 ? p.images[0].url || "" : "";

      setEditForm({
        id: p.id,
        category_id: p.category_id || "",
        subcategory_id: p.subcategory_id || "",
        title: p.title || "",
        slug: p.slug || "",
        brand: p.brand || "",
        description: p.description || "",
        seller_id: p.seller_id || "",
        seller_location_id: firstSku?.seller_location_id || "",
        sku_code: firstSku?.sku_code || "",
        mrp: firstSku?.mrp ?? "",
        price: firstSku?.price ?? "",
        stock_qty: firstSku?.stock_qty ?? "",
      });

      setEditImageBase64(existingImage || "");
      setEditPreview(existingImage || "");
      setShowEditModal(true);
      setActionMenu((s) => ({ ...s, open: false, product: null }));
    } catch (err) {
      console.error("Open edit failed:", err);
      setMsg(err?.response?.data?.detail || "Failed to open edit product");
    }
  };

  const onUpdate = async (e) => {
    e.preventDefault();
    setMsg("");
    setEditMsg("");
    setEditing(true);

    if (!validateProductForm(editForm, setEditMsg, true)) {
      setEditing(false);
      return;
    }

    try {
      const payload = buildUpdatePayload(editForm, editImageBase64);
      await API.put(`/products/${editForm.id}`, payload);

      setMsg("Product updated successfully");
      closeEditModal();
      fetchProducts(page);
    } catch (err) {
      console.error("Update failed:", err?.response?.data || err);
      setEditMsg(getErrorMessage(err, "Update failed"));
    } finally {
      setEditing(false);
    }
  };

  const SortTH = ({ label, sortKey }) => {
    const activeSort = sortConfig.key === sortKey;
    return (
      <th
        className="pa-thSort"
        onClick={() => requestSort(sortKey)}
        title="Click to sort"
      >
        <div className="pa-thInner">
          <span>{label}</span>
          <span className={`pa-sortIcon ${activeSort ? "active" : ""}`}>
            ⇅
          </span>
        </div>
      </th>
    );
  };

  const renderProductModal = ({
    title,
    form,
    setForm,
    errorMsg,
    imagePreview,
    onImageInput,
    onSubmit,
    onClose,
    loadingFlag,
    buttonText,
    filteredSubs,
    filteredLocs,
    isEdit = false,
  }) => {
    return (
      <div className="pa-modalOverlay">
        <div className="pa-modalCard">
          <div className="pa-modalHeader">
            <h3 className="pa-modalTitle">{title}</h3>
            <button
              className="pa-closeBtn"
              type="button"
              onClick={onClose}
              title="Close"
            >
              ✕
            </button>
          </div>

          <form onSubmit={onSubmit}>
            {errorMsg && (
              <div
                style={{
                  marginBottom: "12px",
                  padding: "10px 12px",
                  borderRadius: "8px",
                  background: "#fee2e2",
                  color: "#b91c1c",
                  fontWeight: 700,
                  fontSize: "14px",
                }}
              >
                {errorMsg}
              </div>
            )}

            <select
              className="pa-input"
              value={form.category_id}
              onChange={(e) =>
                setForm({
                  ...form,
                  category_id: e.target.value,
                  subcategory_id: "",
                })
              }
              required
            >
              <option value="">Select Category</option>
              {categories.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.name}
                </option>
              ))}
            </select>

            <select
              className="pa-input"
              value={form.subcategory_id}
              onChange={(e) =>
                setForm({ ...form, subcategory_id: e.target.value })
              }
              required
              disabled={!form.category_id}
            >
              <option value="">Select SubCategory</option>
              {filteredSubs.map((s) => (
                <option key={s.id} value={s.id}>
                  {s.name}
                </option>
              ))}
            </select>

            <input
              className="pa-input"
              placeholder="Title"
              value={form.title}
              onChange={(e) => setForm({ ...form, title: e.target.value })}
              required
            />

            <input
              className="pa-input"
              placeholder="Slug"
              value={form.slug}
              onChange={(e) => setForm({ ...form, slug: e.target.value })}
              required
            />

            <input
              className="pa-input"
              placeholder="Brand"
              value={form.brand}
              onChange={(e) => setForm({ ...form, brand: e.target.value })}
            />

            <textarea
              className="pa-input"
              placeholder="Description"
              value={form.description}
              onChange={(e) =>
                setForm({ ...form, description: e.target.value })
              }
              rows={4}
              style={{ resize: "vertical", minHeight: "100px" }}
            />

            <select
              className="pa-input"
              value={form.seller_id}
              onChange={(e) =>
                setForm({
                  ...form,
                  seller_id: e.target.value,
                  seller_location_id: "",
                })
              }
              required
            >
              <option value="">Select Seller</option>
              {sellers.map((s) => (
                <option key={s.id} value={s.id}>
                  {s.name}
                </option>
              ))}
            </select>

            <select
              className="pa-input"
              value={form.seller_location_id}
              onChange={(e) =>
                setForm({ ...form, seller_location_id: e.target.value })
              }
              disabled={!form.seller_id}
            >
              <option value="">Select Seller Location</option>
              {filteredLocs.map((loc) => (
                <option key={loc.id} value={loc.id}>
                  {[loc.city, loc.state, loc.pincode]
                    .filter(Boolean)
                    .join(" - ") || `Location ${loc.id}`}
                </option>
              ))}
            </select>

            <input
              className="pa-input"
              placeholder="SKU Code"
              value={form.sku_code}
              onChange={(e) => setForm({ ...form, sku_code: e.target.value })}
              disabled={isEdit}
            />

            <input
              className="pa-input"
              type="number"
              step="0.01"
              placeholder="MRP"
              value={form.mrp}
              onChange={(e) => setForm({ ...form, mrp: e.target.value })}
            />

            <input
              className="pa-input"
              type="number"
              step="0.01"
              placeholder="Price"
              value={form.price}
              onChange={(e) => setForm({ ...form, price: e.target.value })}
            />

            <input
              className="pa-input"
              type="number"
              placeholder="Stock Qty"
              value={form.stock_qty}
              onChange={(e) => setForm({ ...form, stock_qty: e.target.value })}
            />

            <input
              className="pa-input"
              type="file"
              accept="image/*"
              onChange={onImageInput}
            />

            {imagePreview && (
              <div style={{ marginBottom: "12px" }}>
                <img
                  src={imagePreview}
                  alt="Preview"
                  style={{
                    width: "100px",
                    height: "100px",
                    objectFit: "cover",
                    borderRadius: "8px",
                    border: "1px solid rgba(11,31,58,0.12)",
                  }}
                />
              </div>
            )}

            <div className="pa-actions">
              <button
                className="pa-btn pa-outline"
                type="button"
                onClick={onClose}
              >
                Cancel
              </button>
              <button className="pa-btn" type="submit" disabled={loadingFlag}>
                {loadingFlag ? "Please wait..." : buttonText}
              </button>
            </div>
          </form>
        </div>
      </div>
    );
  };

  return (
    <div className="pa-card">
      <div className="pa-head">
        <div>
          <h3 className="pa-title">Products</h3>
          {msg && <p className="pa-msg">{msg}</p>}
          {q.trim().length > 0 && q.trim().length < 3 && (
            <p className="pa-muted">Type at least 3 letters to search</p>
          )}
        </div>
      </div>

      <div className="pa-toolbar pa-toolbarMulti">
        <input
          className="pa-input pa-search"
          value={q}
          onChange={(e) => setQ(e.target.value)}
          placeholder="Search title/slug/brand (min 3 chars)"
        />

        <button
          className="pa-btn pa-newBtn"
          onClick={openCreateModal}
          type="button"
        >
          New Record
        </button>

        <button
          className="pa-iconBtn"
          title="Refresh"
          type="button"
          onClick={() => fetchProducts(page)}
        >
          ⟳
        </button>
      </div>

      <div className="pa-tableWrap">
        {loading ? (
          <div className="pa-loading">Loading...</div>
        ) : (
          <table className="pa-table">
            <thead>
              <tr>
                <SortTH label="Title" sortKey="title" />
                <th>Slug</th>
                <th>Brand</th>
                <th>Description</th>
                <th>Published</th>
                <SortTH label="Price" sortKey="price" />
                <SortTH label="Stock" sortKey="stock" />
                <th className="pa-menuCol">Action</th>
              </tr>
            </thead>

            <tbody>
              {products.map((p) => (
                <tr
                  key={p.id}
                  className="pa-row"
                  onClick={(e) => openActionMenu(e, p)}
                  title="Click row to open actions"
                >
                  <td
                    style={{
                      color: "#1f3c88",
                      cursor: "pointer",
                      fontWeight: 600,
                      textDecoration: "underline",
                    }}
                    onClick={(e) => {
                      e.stopPropagation();
                      const qs = new URLSearchParams({
                        tab: "Products",
                        q,
                        page: String(page),
                        sort_by: sortConfig.key,
                        sort_dir: sortConfig.direction,
                      }).toString();

                      navigate(`/admin/products/${p.id}?${qs}`);
                    }}
                    title="View product details"
                  >
                    {p.title}
                  </td>
                  <td>{p.slug || "-"}</td>
                  <td>{p.brand || "-"}</td>
                  <td>{p.description || "-"}</td>
                  <td>{p.is_published ? "Yes" : "No"}</td>
                  <td>{p.min_price ?? "-"}</td>
                  <td>{p.total_stock ?? 0}</td>
                  <td className="pa-menuCol">
                    <span className="pa-dots">⋯</span>
                  </td>
                </tr>
              ))}

              {products.length === 0 && (
                <tr>
                  <td colSpan={8} className="pa-empty">
                    No products found
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        )}
      </div>

      <div className="pa-pagination">
        <button
          className="pa-btn"
          disabled={page <= 1}
          onClick={() => setPage((p) => p - 1)}
        >
          Prev
        </button>

        <div className="pa-pageText">
          Page {page} / {totalPages}
        </div>

        <button
          className="pa-btn"
          disabled={page >= totalPages}
          onClick={() => setPage((p) => p + 1)}
        >
          Next
        </button>
      </div>

      {actionMenu.open && actionMenu.product && (
        <div
          ref={menuRef}
          className="pa-menuBox"
          style={{ left: actionMenu.x, top: actionMenu.y }}
          onClick={(e) => e.stopPropagation()}
        >
          <button
            className="pa-menuBtn"
            type="button"
            onClick={() => openEditModal(actionMenu.product)}
          >
            Edit
          </button>

          <button
            className="pa-menuBtn pa-danger"
            type="button"
            onClick={() => handleDelete(actionMenu.product.id)}
          >
            Delete
          </button>
        </div>
      )}

      {showCreateModal &&
        renderProductModal({
          title: "Add New Product",
          form: createForm,
          setForm: setCreateForm,
          errorMsg: createMsg,
          imagePreview: preview,
          onImageInput: (e) => handleImageChange(e, "create"),
          onSubmit: onCreate,
          onClose: closeCreateModal,
          loadingFlag: creating,
          buttonText: "Create",
          filteredSubs: filteredCreateSubcategories,
          filteredLocs: filteredCreateLocations,
          isEdit: false,
        })}

      {showEditModal &&
        renderProductModal({
          title: "Edit Product",
          form: editForm,
          setForm: setEditForm,
          errorMsg: editMsg,
          imagePreview: editPreview,
          onImageInput: (e) => handleImageChange(e, "edit"),
          onSubmit: onUpdate,
          onClose: closeEditModal,
          loadingFlag: editing,
          buttonText: "Update",
          filteredSubs: filteredEditSubcategories,
          filteredLocs: filteredEditLocations,
          isEdit: true,
        })}
    </div>
  );
};

export default ProductsAdmin;