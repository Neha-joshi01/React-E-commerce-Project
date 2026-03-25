import React, { useEffect, useState } from "react";
import { useLocation, useNavigate, useParams } from "react-router-dom";
import API from "../../api/api";
import AdminLayout from "./AdminLayout";
import "./EmployeeDetails.css"; // reuse same CSS as employee details

const UserDetails = () => {
  const { userId } = useParams();
  const uid = Number(userId);

  const navigate = useNavigate();
  const location = useLocation();

  const [loading, setLoading] = useState(true);
  const [msg, setMsg] = useState("");
  const [user, setUser] = useState(null);

  const [showEdit, setShowEdit] = useState(false);
  const [saving, setSaving] = useState(false);

  const [editForm, setEditForm] = useState({
    full_name: "",
    email: "",
    role: "user",
    is_active: true,
    phone_number: "",
    designation: "",
  });

  //  Dynamic title: Admin Details vs User Details
  const detailsTitle =
    (user?.role || "").toLowerCase() === "admin"
      ? "Admin Details"
      : "User Details";

  const goBack = () => {
    //  keeps ?tab=Users&role=...&q=...&active=...&page=...&sort_by=...&sort_dir=...
    navigate(`/admin-dashboard${location.search || "?tab=Users"}`, { replace: true });
  };

  //  Fetch user via /admin/users list (no separate backend details endpoint needed)
const fetchUser = async () => {
  setLoading(true);
  setMsg("");

  try {
    const res = await API.get(`/admin/users/${uid}`);
    const found = res.data;

    //  if employee → open EmployeeDetails (permissions page)
    if ((found.role || "").toLowerCase() === "employee") {
      navigate(`/admin/employees/${uid}${location.search || ""}`, { replace: true });
      return;
    }

    setUser(found);
  } catch (err) {
    console.error("User details error:", err?.response?.status, err?.response?.data || err);
    setUser(null);
    setMsg(err?.response?.data?.detail || "Failed to load user.");
  } finally {
    setLoading(false);
  }
};

useEffect(() => {
  fetchUser();
  // eslint-disable-next-line
}, [userId]);

  //  ESC closes modal
  useEffect(() => {
    const onKeyDown = (e) => {
      if (e.key === "Escape") setShowEdit(false);
    };
    if (showEdit) window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [showEdit]);

  const openEdit = () => {
    if (!user) return;
    setEditForm({
      full_name: user.full_name || "",
      email: user.email || "",
      role: user.role || "user",
      is_active: user.is_active ?? true,
      phone_number: user.phone_number || "",
      designation: user.designation || "",
    });
    setShowEdit(true);
  };

  const closeEdit = () => setShowEdit(false);

  const onSave = async (e) => {
    e.preventDefault();
    if (!user) return;

    setSaving(true);
    setMsg("");

    try {
      await API.put(`/admin/users/${user.id}`, {
        full_name: editForm.full_name,
        role: editForm.role,
        is_active: Boolean(editForm.is_active),
        phone_number: editForm.phone_number || null,
        designation: editForm.designation || null,
      });

      setShowEdit(false);

      //  if role changed to employee -> go to EmployeeDetails
      if ((editForm.role || "").toLowerCase() === "employee") {
        navigate(`/admin/employees/${user.id}${location.search || ""}`, { replace: true });
        return;
      }

      await fetchUserViaList();
      setMsg("Updated ");
    } catch (err) {
      setMsg(err?.response?.data?.detail || "Update failed");
    } finally {
      setSaving(false);
    }
  };

  const onDelete = async () => {
    if (!user) return;
    if (!window.confirm("Delete this user?")) return;

    setMsg("");
    try {
      await API.delete(`/admin/users/${user.id}`);
      setMsg("Deleted ");
      goBack();
    } catch (err) {
      setMsg(err?.response?.data?.detail || "Delete failed");
    }
  };

  return (
    // <AdminLayout>
    <AdminLayout hideSidebar={true}>
      <div className="ed-card">
        <div className="ed-top">
          <button className="ed-btn ed-outline ed-backBtn" type="button" onClick={goBack}>
            ←
          </button>

          <div className="ed-actions">
            <button className="ed-btn" type="button" onClick={openEdit} disabled={!user}>
              ✏️
            </button>
            <button className="ed-btn ed-danger" type="button" onClick={onDelete} disabled={!user}>
              🗑️
            </button>
          </div>
        </div>

        {/*  Title changes automatically */}
        <h2 className="ed-title">{detailsTitle}</h2>

        {msg && <div className="ed-msg">{msg}</div>}

        {loading ? (
          <div className="ed-loading">Loading...</div>
        ) : !user ? (
          <div className="ed-muted">No user found.</div>
        ) : (
          <div className="ed-detailsBox">
            <div className="ed-detailsGrid">
              <div><b>Full Name:</b> {user.full_name || "-"}</div>
              <div><b>Email:</b> {user.email || "-"}</div>
              <div><b>Role:</b> {user.role || "-"}</div>
              <div><b>Active:</b> {String(user.is_active)}</div>
              <div><b>Phone:</b> {user.phone_number || "-"}</div>
              <div><b>Designation:</b> {user.designation || "-"}</div>
            </div>
          </div>
        )}

        {/*  EDIT MODAL */}
        {showEdit && (
          <div className="ed-modalOverlay" onClick={closeEdit} role="presentation">
            <div
              className="ed-modalCard"
              onClick={(e) => e.stopPropagation()}
              role="dialog"
              aria-modal="true"
            >
              <div className="ed-modalHeader">
                <h3 className="ed-modalTitle">
                  {(user?.role || "").toLowerCase() === "admin" ? "Edit Admin" : "Edit User"}
                </h3>
                <button className="ed-closeBtn" type="button" onClick={closeEdit} title="Close">
                  ✕
                </button>
              </div>

              <form onSubmit={onSave}>
                <input
                  className="ed-input"
                  placeholder="Full name"
                  value={editForm.full_name}
                  onChange={(e) => setEditForm({ ...editForm, full_name: e.target.value })}
                  required
                />

                <input className="ed-input" placeholder="Email" value={editForm.email} disabled />

                <input
                  className="ed-input"
                  placeholder="Phone"
                  value={editForm.phone_number}
                  onChange={(e) => setEditForm({ ...editForm, phone_number: e.target.value })}
                />

                <input
                  className="ed-input"
                  placeholder="Designation"
                  value={editForm.designation}
                  onChange={(e) => setEditForm({ ...editForm, designation: e.target.value })}
                />

                <div className="ed-row2">
                  <select
                    className="ed-input"
                    value={editForm.role}
                    onChange={(e) => setEditForm({ ...editForm, role: e.target.value })}
                  >
                    <option value="user">user</option>
                    <option value="admin">admin</option>
                    <option value="employee">employee</option>
                  </select>

                  <select
                    className="ed-input"
                    value={String(editForm.is_active)}
                    onChange={(e) =>
                      setEditForm({ ...editForm, is_active: e.target.value === "true" })
                    }
                  >
                    <option value="true">Active</option>
                    <option value="false">Inactive</option>
                  </select>
                </div>

                <div className="ed-actions ed-actionsBottom">
                  <button className="ed-btn ed-outline" type="button" onClick={closeEdit}>
                    Cancel
                  </button>
                  <button className="ed-btn" type="submit" disabled={saving}>
                    {saving ? "Saving..." : "Save"}
                  </button>
                </div>

                <p className="ed-muted" style={{ marginTop: 10 }}>
                  Permissions are only for <b>employee</b>.
                </p>
              </form>
            </div>
          </div>
        )}
      </div>
    </AdminLayout>
  );
};

export default UserDetails;