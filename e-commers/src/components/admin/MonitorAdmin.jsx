import React, { useEffect, useState } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import API from "../../api/api";
import "./MonitorAdmin.css";

const MonitorAdmin = () => {
  const navigate = useNavigate();
  const location = useLocation();

  const [jobs, setJobs] = useState([]);
  const [msg, setMsg] = useState("");
  const [loading, setLoading] = useState(false);

  const [page, setPage] = useState(1);
  const limit = 10;
  const [total, setTotal] = useState(0);

  const [sortConfig, setSortConfig] = useState({
    key: "id",
    direction: "desc",
  });

  const totalPages = Math.max(1, Math.ceil(total / limit));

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

  const fetchJobs = async (customPage = page) => {
    setLoading(true);
    setMsg("");

    try {
      const res = await API.get("/jobs", {
        params: {
          page: customPage,
          limit,
          sort_by: sortConfig.key,
          sort_dir: sortConfig.direction,
        },
      });

      setJobs(res.data.items || []);
      setTotal(res.data.total || 0);
    } catch (err) {
      console.error("Jobs fetch failed:", err);
      setMsg(err?.response?.data?.detail || "Failed to load jobs");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchJobs(page);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [page, sortConfig.key, sortConfig.direction]);

  const handleJobClick = (job) => {
    navigate(`/admin/jobs/${job.id}${location.search || ""}`, {
      state: { job },
    });
  };

  const formatDateTime = (value) => {
    if (!value) return "-";
    const d = new Date(value);
    if (Number.isNaN(d.getTime())) return value;
    return d.toLocaleString();
  };

  const SortTH = ({ label, sortKey }) => {
    const activeSort = sortConfig.key === sortKey;
    return (
      <th
        className="ma-thSort"
        onClick={() => requestSort(sortKey)}
        title="Click to sort"
      >
        <div className="ma-thInner">
          <span>{label}</span>
          <span className={`ma-sortIcon ${activeSort ? "active" : ""}`}>
            ⇅
          </span>
        </div>
      </th>
    );
  };

  return (
    <div className="ma-card">
      <div className="ma-head">
        <div>
          <h3 className="ma-title">Jobs</h3>
          {msg && <p className="ma-msg">{msg}</p>}
        </div>
      </div>

      <div className="ma-tableWrap">
        {loading ? (
          <div className="ma-loading">Loading...</div>
        ) : (
          <table className="ma-table">
            <thead>
              <tr>
                {/* <SortTH label="ID" sortKey="id" /> */}
                <th>Job Code</th>
                <th>Job Name</th>
                <th>Job Type</th>
                <th>Schedule Type</th>
                <th>Interval Minutes</th>
                <th>Cron Expression</th>
                <th>Active</th>
                <th>Next Run</th>
                <th>Last Run</th>
                <th>Last Status</th>
              </tr>
            </thead>

            <tbody>
              {jobs.map((job) => (
                <tr
                  key={job.id}
                  className="ma-row"
                  onClick={() => handleJobClick(job)}
                  title="Click row to view execution logs"
                  style={{ cursor: "pointer" }}
                >
                  {/* <td>{job.id}</td> */}
                  <td>{job.job_code || "-"}</td>
                  <td>{job.job_name || "-"}</td>
                  <td>{job.job_type || "-"}</td>
                  <td>{job.schedule_type || "-"}</td>
                  <td>{job.interval_minutes ?? "-"}</td>
                  <td>{job.cron_expression || "-"}</td>
                  <td>{job.is_active ? "Yes" : "No"}</td>
                  <td>{formatDateTime(job.next_run_at)}</td>
                  <td>{formatDateTime(job.last_run_at)}</td>
                  <td>{job.last_status || "-"}</td>
                </tr>
              ))}

              {jobs.length === 0 && (
                <tr>
                  <td colSpan={11} className="ma-empty">
                    No jobs found
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        )}
      </div>

      <div className="ma-pagination">
        <button
          className="ma-btn"
          disabled={page <= 1}
          onClick={() => setPage((p) => p - 1)}
        >
          Prev
        </button>

        <div className="ma-pageText">
          Page {page} / {totalPages}
        </div>

        <button
          className="ma-btn"
          disabled={page >= totalPages}
          onClick={() => setPage((p) => p + 1)}
        >
          Next
        </button>
      </div>
    </div>
  );
};

export default MonitorAdmin;