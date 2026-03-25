import React, { useEffect, useMemo, useRef, useState } from "react";
import API from "../../api/api";
import "./SubCategoryAdmin.css";

const emptyForm = {
  category_id: "",
  name: "",
  slug: "",
};

const SubCategoryAdmin = () => {
  const [rows, setRows] = useState([]);
  const [categories, setCategories] = useState([]);

  const [q, setQ] = useState("");
  const [debouncedQ, setDebouncedQ] = useState("");
  const [categoryId, setCategoryId] = useState("");

  const [page, setPage] = useState(1);
  const limit = 10;

  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(false);
  const [categoryLoading, setCategoryLoading] = useState(false);
  const [msg, setMsg] = useState("");

  const [showModal, setShowModal] = useState(false);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState(emptyForm);

  const [actionMenu, setActionMenu] = useState({
    open: false,
    x: 0,
    y: 0,
    row: null,
  });

  const menuRef = useRef(null);

  const totalPages = useMemo(() => Math.max(1, Math.ceil(total / limit)), [total]);

  const fetchCategories = async () => {
    setCategoryLoading(true);
    try {
      const res = await API.get("/categories", {
        params: { page: 1, limit: 100 },
      });

      console.log("CATEGORY RESPONSE:", res.data);

      const items = res?.data?.items || [];
      setCategories(Array.isArray(items) ? items : []);
    } catch (err) {
      console.error("Failed to load categories:", err);
      setCategories([]);
    } finally {
      setCategoryLoading(false);
    }
  };

  const fetchSubcategories = async (customPage = page) => {
    setLoading(true);
    setMsg("");

    try {
      const res = await API.get("/subcategories", {
        params: {
          page: customPage,
          limit,
          q: debouncedQ || undefined,
          category_id: categoryId || undefined,
        },
      });

      console.log("SUBCATEGORY RESPONSE:", res.data);

      const items = res?.data?.items || [];
      const totalCount = res?.data?.total || 0;

      setRows(Array.isArray(items) ? items : []);
      setTotal(totalCount);
    } catch (err) {
      console.error("Failed to load subcategories:", err);
      setRows([]);
      setTotal(0);
      setMsg(err?.response?.data?.detail || "Failed to load subcategories");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchCategories();
    fetchSubcategories(1);
  }, []);

  useEffect(() => {
    const t = setTimeout(() => {
      setDebouncedQ(q.trim());
    }, 500);

    return () => clearTimeout(t);
  }, [q]);

  useEffect(() => {
    setPage(1);
    fetchSubcategories(1);
    setActionMenu((s) => ({ ...s, open: false, row: null }));
  }, [debouncedQ, categoryId]);

  useEffect(() => {
    fetchSubcategories(page);
  }, [page]);

  useEffect(() => {
    const onDown = (e) => {
      if (!actionMenu.open) return;
      if (menuRef.current && !menuRef.current.contains(e.target)) {
        setActionMenu((s) => ({ ...s, open: false, row: null }));
      }
    };

    const onKey = (e) => {
      if (e.key === "Escape") {
        setActionMenu((s) => ({ ...s, open: false, row: null }));
        setShowModal(false);
      }
    };

    document.addEventListener("mousedown", onDown);
    document.addEventListener("keydown", onKey);

    return () => {
      document.removeEventListener("mousedown", onDown);
      document.removeEventListener("keydown", onKey);
    };
  }, [actionMenu.open]);

  const getCategoryName = (catId) => {
    const found = categories.find((c) => Number(c.id) === Number(catId));
    return found?.name || "-";
  };

  const openCreate = async () => {
    await fetchCategories();
    setEditing(null);
    setForm({
      category_id: categoryId || "",
      name: "",
      slug: "",
    });
    setShowModal(true);
    setActionMenu((s) => ({ ...s, open: false, row: null }));
  };

  const openEdit = async (row) => {
    await fetchCategories();
    setEditing(row);
    setForm({
      category_id: String(row?.category_id ?? ""),
      name: row?.name || "",
      slug: row?.slug || "",
    });
    setShowModal(true);
    setActionMenu((s) => ({ ...s, open: false, row: null }));
  };

  const closeModal = () => {
    setShowModal(false);
    setEditing(null);
    setForm(emptyForm);
  };

  const submit = async (e) => {
    e.preventDefault();
    setMsg("");

    const payload = {
      category_id: Number(form.category_id),
      name: form.name.trim(),
      slug: (form.slug || "").trim() || undefined,
    };

    if (!payload.category_id) {
      setMsg("Category is required");
      return;
    }

    if (!payload.name) {
      setMsg("Name is required");
      return;
    }

    try {
      if (editing?.id) {
        await API.put(`/subcategories/${editing.id}`, payload);
        setMsg("SubCategory updated");
      } else {
        await API.post("/subcategories", payload);
        setMsg("SubCategory created");
      }

      closeModal();
      fetchSubcategories(page);
    } catch (err) {
      console.error("Save failed:", err);
      setMsg(err?.response?.data?.detail || "Save failed");
    }
  };

  const onDelete = async (id) => {
    if (!window.confirm("Delete this subcategory?")) return;

    setMsg("");

    try {
      await API.delete(`/subcategories/${id}`);
      setMsg("SubCategory deleted");
      setActionMenu((s) => ({ ...s, open: false, row: null }));

      const nextPage = rows.length === 1 && page > 1 ? page - 1 : page;
      setPage(nextPage);
      fetchSubcategories(nextPage);
    } catch (err) {
      console.error("Delete failed:", err);
      setMsg(err?.response?.data?.detail || "Delete failed");
    }
  };

  const openActionMenu = (e, row) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const x = Math.min(rect.right - 220, window.innerWidth - 230);
    const y = rect.bottom + 8;
    setActionMenu({ open: true, x, y, row });
  };

  return (
    <div className="sca-card">
      <div className="sca-head">
        <div>
          <h3 className="sca-title">SubCategory</h3>
          {msg && <p className="sca-msg">{msg}</p>}
          <p style={{ marginTop: 6, fontSize: 13, opacity: 0.7 }}>
            Categories loaded: {categories.length}
          </p>
        </div>
      </div>

      <div className="sca-toolbar sca-toolbarMulti">
        <input
          className="sca-input sca-search"
          value={q}
          onChange={(e) => setQ(e.target.value)}
          placeholder="Search subcategory..."
        />

        <select
          className="sca-input sca-select"
          value={categoryId}
          onChange={(e) => setCategoryId(e.target.value)}
        >
          <option value="">
            {categoryLoading ? "Loading categories..." : "All Categories"}
          </option>
          {categories.map((c) => (
            <option key={c.id} value={c.id}>
              {c.name}
            </option>
          ))}
        </select>

        <button className="sca-btn sca-newBtn" onClick={openCreate} type="button">
          Add SubCategory
        </button>
      </div>

      <div className="sca-tableWrap">
        {loading ? (
          <div className="sca-loading">Loading...</div>
        ) : (
          <table className="sca-table">
            <thead>
              <tr>
                <th>Category</th>
                <th>Name</th>
                <th>Slug</th>
                <th className="sca-menuCol">Action</th>
              </tr>
            </thead>

            <tbody>
              {rows.map((r) => (
                <tr
                  key={r.id}
                  className="sca-row"
                  onClick={(e) => openActionMenu(e, r)}
                  title="Click row to open actions"
                >
                  <td>{r.category_name || getCategoryName(r.category_id)}</td>
                  <td>{r.name}</td>
                  <td style={{ opacity: 0.75 }}>{r.slug || "-"}</td>
                  <td className="sca-menuCol">
                    <span className="sca-dots">⋯</span>
                  </td>
                </tr>
              ))}

              {rows.length === 0 && (
                <tr>
                  <td colSpan={4} className="sca-empty">
                    No subcategories found
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        )}
      </div>

      <div className="sca-pagination">
        <button
          className="sca-btn"
          disabled={page <= 1}
          onClick={() => setPage((p) => p - 1)}
          type="button"
        >
          Prev
        </button>

        <div className="sca-pageText">
          Page {page} / {totalPages}
        </div>

        <button
          className="sca-btn"
          disabled={page >= totalPages}
          onClick={() => setPage((p) => p + 1)}
          type="button"
        >
          Next
        </button>
      </div>

      {actionMenu.open && actionMenu.row && (
        <div
          ref={menuRef}
          className="sca-menuBox"
          style={{ left: actionMenu.x, top: actionMenu.y }}
          onClick={(e) => e.stopPropagation()}
        >
          <button className="sca-menuBtn" type="button" onClick={() => openEdit(actionMenu.row)}>
            Edit
          </button>
          <button className="sca-menuBtn sca-danger" type="button" onClick={() => onDelete(actionMenu.row.id)}>
            Delete
          </button>
        </div>
      )}

      {showModal && (
        <div className="sca-modalOverlay" onClick={closeModal}>
          <div className="sca-modalCard" onClick={(e) => e.stopPropagation()}>
            <div className="sca-modalHeader">
              <h3 className="sca-modalTitle">
                {editing ? "Edit SubCategory" : "Create SubCategory"}
              </h3>

              <button className="sca-closeBtn" onClick={closeModal} type="button" title="Close">
                ✕
              </button>
            </div>

            <form onSubmit={submit}>
              <label className="sca-label">Category</label>
              <select
                className="sca-input"
                value={form.category_id}
                onChange={(e) =>
                  setForm((f) => ({
                    ...f,
                    category_id: e.target.value,
                  }))
                }
              >
                <option value="">
                  {categoryLoading ? "Loading categories..." : "Select Category"}
                </option>
                {categories.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.name}
                  </option>
                ))}
              </select>

              <label className="sca-label" style={{ marginTop: 10 }}>
                Name
              </label>
              <input
                className="sca-input"
                value={form.name}
                onChange={(e) =>
                  setForm((f) => ({
                    ...f,
                    name: e.target.value,
                  }))
                }
                placeholder="SubCategory name"
              />

              <label className="sca-label" style={{ marginTop: 10 }}>
                Slug (optional)
              </label>
              <input
                className="sca-input"
                value={form.slug}
                onChange={(e) =>
                  setForm((f) => ({
                    ...f,
                    slug: e.target.value,
                  }))
                }
                placeholder="mobile-phones"
              />

              <div className="sca-actions">
                <button type="button" className="sca-btn sca-outline" onClick={closeModal}>
                  Cancel
                </button>
                <button type="submit" className="sca-btn">
                  {editing ? "Save" : "Create"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default SubCategoryAdmin;