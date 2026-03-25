import React, { useEffect, useMemo, useState } from "react";
import { useNavigate, useParams, useLocation } from "react-router-dom";
import API from "../../api/api";
import "./EmployeeDetails.css";
import AdminLayout from "./AdminLayout";

const EmployeeDetails = () => {
  const { userId } = useParams();
  const navigate = useNavigate();
  const location = useLocation();

  const [loading, setLoading] = useState(true);
  const [msg, setMsg] = useState("");

  const [emp, setEmp] = useState(null);

  // NEW permission states
  const [allPerms, setAllPerms] = useState([]);
  const [selectedIds, setSelectedIds] = useState(new Set());
  const [editSelectedIds, setEditSelectedIds] = useState(new Set());

  const [showEdit, setShowEdit] = useState(false);
  const [saving, setSaving] = useState(false);

  const [editForm, setEditForm] = useState({
    full_name: "",
    email: "",
    role: "employee",
    is_active: true,
    phone_number: "",
    designation: "",
  });

  const goBack = () => {
    navigate(`/admin-dashboard${location.search || "?tab=Users"}`, {
      replace: true,
    });
  };

  // -------------------------
  // Fetch Employee Details
  // -------------------------
  const fetchDetails = async () => {
    setLoading(true);
    setMsg("");

    try {
      const res = await API.get(`/admin/users/${userId}`);
      const user = res.data || {};

      setEmp({
        id: userId,
        full_name: user.full_name,
        email: user.email,
        role: user.role,
        is_active: user.is_active,
        phone_number: user.phone_number,
        designation: user.designation,
      });
    } catch (err) {
      setMsg("Employee not found");
    } finally {
      setLoading(false);
    }
  };

  // -------------------------
  // Fetch Permission Master + Assigned
  // -------------------------
  const fetchPermissions = async () => {
    try {
      const master = await API.get("/employee-permissions/all");
      setAllPerms(master.data || []);

      const assigned = await API.get(`/employee-permissions/user/${userId}`);
      const ids = assigned.data?.permission_ids || [];

      setSelectedIds(new Set(ids));
      setEditSelectedIds(new Set(ids));
    } catch {
      setAllPerms([]);
    }
  };

  useEffect(() => {
    fetchDetails();
    fetchPermissions();
  }, [userId]);

  // -------------------------
  // Toggle Permission
  // -------------------------
  const togglePerm = (id) => {
    setEditSelectedIds((prev) => {
      const next = new Set(prev);
      next.has(id) ? next.delete(id) : next.add(id);
      return next;
    });
  };

  // -------------------------
  // Edit Modal
  // -------------------------
  const openEdit = () => {
    if (!emp) return;

    setEditForm({
      full_name: emp.full_name || "",
      email: emp.email || "",
      role: emp.role || "employee",
      is_active: emp.is_active ?? true,
      phone_number: emp.phone_number || "",
      designation: emp.designation || "",
    });

    setEditSelectedIds(new Set(selectedIds));
    setShowEdit(true);
  };

  const closeEdit = () => setShowEdit(false);

  // -------------------------
  // Save
  // -------------------------
  const onSave = async (e) => {
    e.preventDefault();
    if (!emp) return;

    setSaving(true);
    setMsg("");

    try {
      await API.put(`/admin/users/${emp.id}`, {
        full_name: editForm.full_name,
        role: editForm.role,
        is_active: Boolean(editForm.is_active),
        phone_number: editForm.phone_number || null,
        designation: editForm.designation || null,
      });

      // Save permissions
      await API.post("/employee-permissions/set", {
        user_id: emp.id,
        permission_ids: Array.from(editSelectedIds),
      });

      setShowEdit(false);
      await fetchPermissions();
      await fetchDetails();

      setMsg("Updated successfully");
    } catch {
      setMsg("Update failed");
    } finally {
      setSaving(false);
    }
  };

  const onDelete = async () => {
    if (!emp) return;
    if (!window.confirm("Delete this employee user?")) return;

    try {
      await API.delete(`/admin/users/${emp.id}`);
      goBack();
    } catch {
      setMsg("Delete failed");
    }
  };

  return (
    // <AdminLayout>
    <AdminLayout hideSidebar={true}>
      <div className="ed-card">
        <div className="ed-top">
          <button
            className="ed-btn ed-outline ed-backBtn"
            type="button"
            onClick={goBack}
          >
            ←
          </button>

          <div className="ed-actions">
            <button
              className="ed-btn"
              type="button"
              onClick={openEdit}
              disabled={!emp}
            >
              ✏️
            </button>
            <button
              className="ed-btn ed-danger"
              type="button"
              onClick={onDelete}
              disabled={!emp}
            >
              🗑️
            </button>
          </div>
        </div>

        <h2 className="ed-title">Employee Details</h2>

        {msg && <div className="ed-msg">{msg}</div>}

        {loading ? (
          <div className="ed-loading">Loading...</div>
        ) : !emp ? (
          <div>No employee found</div>
        ) : (
          <>
            <div className="ed-detailsBox">
              <div className="ed-detailsGrid">
                <div><b>Full Name:</b> {emp.full_name}</div>
                <div><b>Email:</b> {emp.email}</div>
                <div><b>Role:</b> {emp.role}</div>
                <div><b>Active:</b> {String(emp.is_active)}</div>
                <div><b>Phone:</b> {emp.phone_number}</div>
                <div><b>Designation:</b> {emp.designation}</div>
              </div>
            </div>

            <div className="ed-permBox">
              <div className="ed-permHead">Employee Permissions</div>

              <div className="ed-permGrid">
                {allPerms.map((p) => (
                  <label key={p.id} className="ed-check">
                    <input
                      type="checkbox"
                      checked={selectedIds.has(p.id)}
                      readOnly
                    />
                    <span>{p.label}</span>
                  </label>
                ))}
              </div>
            </div>
          </>
        )}

        {showEdit && (
          <div className="ed-modalOverlay" onClick={closeEdit}>
            <div
              className="ed-modalCard"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="ed-modalHeader">
                <h3>Edit Employee</h3>
                <button className="ed-closeBtn" onClick={closeEdit}>✕</button>
              </div>

              <form onSubmit={onSave}>
                <input
                  className="ed-input"
                  value={editForm.full_name}
                  onChange={(e) =>
                    setEditForm({ ...editForm, full_name: e.target.value })
                  }
                />

                <input
                  className="ed-input"
                  value={editForm.email}
                  disabled
                />

                <input
                  className="ed-input"
                  value={editForm.phone_number}
                  onChange={(e) =>
                    setEditForm({ ...editForm, phone_number: e.target.value })
                  }
                />

                <input
                  className="ed-input"
                  value={editForm.designation}
                  onChange={(e) =>
                    setEditForm({ ...editForm, designation: e.target.value })
                  }
                />

                <div className="ed-permBox">
                  <div className="ed-permHead">Employee Permissions</div>

                  <div className="ed-permGrid">
                    {allPerms.map((p) => (
                      <label key={p.id} className="ed-check">
                        <input
                          type="checkbox"
                          checked={editSelectedIds.has(p.id)}
                          onChange={() => togglePerm(p.id)}
                        />
                        <span>{p.label}</span>
                      </label>
                    ))}
                  </div>
                </div>

                <div className="ed-actions">
                  <button
                    className="ed-btn ed-outline"
                    type="button"
                    onClick={closeEdit}
                  >
                    Cancel
                  </button>

                  <button className="ed-btn" type="submit" disabled={saving}>
                    {saving ? "Saving..." : "Save"}
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}
      </div>
    </AdminLayout>
  );
};

export default EmployeeDetails;