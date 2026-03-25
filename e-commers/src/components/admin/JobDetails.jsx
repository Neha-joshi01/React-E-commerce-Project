import React, { useEffect, useState } from "react";
import { useLocation, useNavigate, useParams } from "react-router-dom";
import API from "../../api/api";
import AdminLayout from "./AdminLayout";
import "./JobDetails.css";

const JobDetails = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const location = useLocation();

  const [job, setJob] = useState(location.state?.job || null);
  const [logs, setLogs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [msg, setMsg] = useState("");

  const goBack = () => {
    navigate("/admin-dashboard?tab=Monitor", { replace: true });
  };

  const formatDateTime = (value) => {
    if (!value) return "-";
    const d = new Date(value);
    if (Number.isNaN(d.getTime())) return value;
    return d.toLocaleString();
  };

  const fetchJobDetails = async () => {
    setLoading(true);
    setMsg("");

    try {
      if (!job) {
        const jobRes = await API.get(`/jobs/${id}`);
        setJob(jobRes.data);
      }

      const logsRes = await API.get(`/jobs/${id}/execution-logs`);
      setLogs(logsRes.data.items || logsRes.data || []);
    } catch (error) {
      console.error("Error loading job details:", error);
      setMsg(
        error?.response?.data?.detail || "Failed to load job execution logs"
      );
      setLogs([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (id) fetchJobDetails();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [id]);

  return (
    <AdminLayout hideSidebar={true}>
      <div className="jd-shell">
        <div className="jd-card">
          <div className="jd-top">
            <button className="jd-backBtn" type="button" onClick={goBack}>
              ←
            </button>
          </div>

          <h2 className="jd-title">Job Execution</h2>

          {msg && <div className="jd-msg">{msg}</div>}

          {loading ? (
            <div className="jd-loading">Loading...</div>
          ) : (
            <>
              <div className="jd-summary">
                {/* <div>
                  <b>Job ID:</b> {job?.id || id}
                </div> */}
                <div>
                  <b>Job Code:</b> {job?.job_code || "-"}
                </div>
                <div>
                  <b>Job Name:</b> {job?.job_name || "-"}
                </div>
                <div>
                  <b>Job Type:</b> {job?.job_type || "-"}
                </div>
                <div>
                  <b>Schedule Type:</b> {job?.schedule_type || "-"}
                </div>
                <div>
                  <b>Last Status:</b> {job?.last_status || "-"}
                </div>
              </div>

              <div className="jd-tableWrap">
                <table className="jd-table">
                  <thead>
                    <tr>
                      {/* <th>ID</th>
                      <th>Job ID</th> */}
                      <th>Job Name</th>
                      <th>Job Type</th>
                      <th>Started At</th>
                      <th>Ended At</th>
                      <th>Status</th>
                      <th>Affected Count</th>
                      <th>Error Message</th>
                      <th>Created At</th>
                    </tr>
                  </thead>

                  <tbody>
                    {logs.length > 0 ? (
                      logs.map((row) => (
                        <tr key={row.id}>
                          {/* <td>{row.id}</td>
                          <td>{row.job_id}</td> */}
                          <td>{row.job_name || "-"}</td>
                          <td>{row.job_type || "-"}</td>
                          <td>{formatDateTime(row.started_at)}</td>
                          <td>{formatDateTime(row.ended_at)}</td>
                          <td>
                            <span
                                className={`jd-status ${
                                (row.status || "").toLowerCase() === "completed"
                                    ? "success"
                                    : (row.status || "").toLowerCase() === "failed"
                                    ? "failed"
                                    : (row.status || "").toLowerCase() === "running"
                                    ? "running"
                                    : "default"
                                }`}
                            >
                                {row.status || "-"}
                            </span>
                            </td>
                          <td>{row.affected_count ?? "-"}</td>
                          <td className="jd-errorCell">
                            {row.error_message || "-"}
                          </td>
                          <td>{formatDateTime(row.created_at)}</td>
                        </tr>
                      ))
                    ) : (
                      <tr>
                        <td colSpan={10} className="jd-empty">
                          No job execution logs found
                        </td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>
            </>
          )}
        </div>
      </div>
    </AdminLayout>
  );
};

export default JobDetails;