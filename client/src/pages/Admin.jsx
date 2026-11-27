
import { useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import API from "../services/api";
import "./Admin.css";

function Admin() {
  const navigate = useNavigate();

  const [leads, setLeads] = useState([]);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("All");
  const [loading, setLoading] = useState(true);
  const [updatingId, setUpdatingId] = useState(null);
  const [selectedLead, setSelectedLead] = useState(null);

  useEffect(() => {
    fetchLeads();
  }, []);

  const fetchLeads = async () => {
    try {
      setLoading(true);
      const res = await API.get("/leads");
      setLeads(Array.isArray(res.data) ? res.data : []);
    } catch (error) {
      console.error("Fetch leads error:", error);
    } finally {
      setLoading(false);
    }
  };

  const updateStatus = async (id, status) => {
    try {
      setUpdatingId(id);

      const res = await API.put(`/leads/${id}`, { status });

      setLeads((previousLeads) =>
        previousLeads.map((lead) =>
          lead._id === id
            ? { ...lead, ...res.data.lead }
            : lead
        )
      );

      if (selectedLead?._id === id) {
        setSelectedLead((previous) => ({
          ...previous,
          ...res.data.lead,
        }));
      }
    } catch (error) {
      console.error("Update status error:", error);
      alert("Unable to update lead status.");
    } finally {
      setUpdatingId(null);
    }
  };

  const deleteLead = async (id) => {
    const confirmDelete = window.confirm(
      "Are you sure you want to delete this lead?"
    );

    if (!confirmDelete) return;

    try {
      await API.delete(`/leads/${id}`);

      setLeads((previousLeads) =>
        previousLeads.filter((lead) => lead._id !== id)
      );

      if (selectedLead?._id === id) {
        setSelectedLead(null);
      }
    } catch (error) {
      console.error("Delete lead error:", error);
      alert("Unable to delete lead.");
    }
  };

  const logout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("isAdmin");
    navigate("/login");
  };

  const stats = useMemo(() => ({
    total: leads.length,
    new: leads.filter((lead) => lead.status === "New").length,
    contacted: leads.filter((lead) => lead.status === "Contacted").length,
    closed: leads.filter((lead) => lead.status === "Closed").length,
  }), [leads]);

  // Search by name, email or phone number
  const filteredLeads = leads.filter((lead) => {
    const searchText = search.toLowerCase().trim();

    const matchesSearch =
      (lead.name || "").toLowerCase().includes(searchText) ||
      (lead.email || "").toLowerCase().includes(searchText) ||
      (lead.phone || "").toLowerCase().includes(searchText);

    const matchesStatus =
      statusFilter === "All" || lead.status === statusFilter;

    return matchesSearch && matchesStatus;
  });

  const closePercentage = stats.total
    ? Math.round((stats.closed / stats.total) * 100)
    : 0;

  const formatDate = (date) => {
    if (!date) return "Date unavailable";

    return new Date(date).toLocaleString("en-IN", {
      day: "2-digit",
      month: "short",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    });
  };

  return (
    <div className="admin-layout">

      {/* SIDEBAR */}
      <aside className="sidebar">
        <div className="brand">
          <div className="brand-icon">L</div>
          <div>
            <h2>LeadDesk</h2>
            <span>CRM Workspace</span>
          </div>
        </div>

        <div className="sidebar-section">
          <p className="sidebar-label">WORKSPACE</p>

          <button className="sidebar-link active">
            <span>▦</span> Dashboard
          </button>

          <button
            className="sidebar-link"
            onClick={() => {
              document.getElementById("leads-section")?.scrollIntoView({
                behavior: "smooth",
              });
            }}
          >
            <span>♧</span> All Leads
          </button>

          <button
            className="sidebar-link"
            onClick={fetchLeads}
          >
            <span>↻</span> Refresh Data
          </button>
        </div>

        <div className="sidebar-bottom">
          <div className="admin-profile">
            <div className="profile-avatar">A</div>
            <div>
              <strong>Administrator</strong>
              <span>Workspace Admin</span>
            </div>
          </div>

          <button className="logout-btn" onClick={logout}>
            ↪ Logout
          </button>
        </div>
      </aside>

      {/* MAIN CONTENT */}
      <main className="admin-main">

        <header className="topbar">
          <div>
            <p className="breadcrumb">Workspace / Dashboard</p>
            <h1>Dashboard Overview</h1>
            <p className="welcome-text">
              Welcome back! Here's what's happening with your leads.
            </p>
          </div>

          <button className="refresh-btn" onClick={fetchLeads}>
            ↻ Refresh
          </button>
        </header>

        {/* STATISTICS */}
        <section className="stats-grid">

          <div className="stat-card total-card">
            <div className="stat-top">
              <span>Total Leads</span>
              <span className="stat-icon">▤</span>
            </div>
            <h2>{stats.total}</h2>
            <p>All collected leads</p>
          </div>

          <div className="stat-card new-card">
            <div className="stat-top">
              <span>New Leads</span>
              <span className="stat-icon">✦</span>
            </div>
            <h2>{stats.new}</h2>
            <p>Waiting for contact</p>
          </div>

          <div className="stat-card contacted-card">
            <div className="stat-top">
              <span>Contacted</span>
              <span className="stat-icon">↗</span>
            </div>
            <h2>{stats.contacted}</h2>
            <p>Follow-up in progress</p>
          </div>

          <div className="stat-card closed-card">
            <div className="stat-top">
              <span>Closed Leads</span>
              <span className="stat-icon">✓</span>
            </div>
            <h2>{stats.closed}</h2>
            <p>Successfully closed</p>
          </div>

        </section>

        {/* OVERVIEW */}
        <section className="overview-grid">

          <div className="overview-card">
            <div className="section-heading">
              <div>
                <h3>Lead Pipeline</h3>
                <p>Current lead distribution</p>
              </div>
              <span className="live-label">LIVE DATA</span>
            </div>

            {[
              { label: "New Leads", count: stats.new, fill: "fill-new", dot: "dot-new" },
              { label: "Contacted", count: stats.contacted, fill: "fill-contacted", dot: "dot-contacted" },
              { label: "Closed", count: stats.closed, fill: "fill-closed", dot: "dot-closed" },
            ].map((item) => (
              <div className="pipeline-row" key={item.label}>
                <div className="pipeline-info">
                  <span>
                    <i className={`dot ${item.dot}`}></i> {item.label}
                  </span>
                  <strong>{item.count}</strong>
                </div>

                <div className="progress-track">
                  <div
                    className={`progress-fill ${item.fill}`}
                    style={{
                      width: `${stats.total ? (item.count / stats.total) * 100 : 0}%`,
                    }}
                  ></div>
                </div>
              </div>
            ))}
          </div>

          <div className="overview-card conversion-card">
            <div className="section-heading">
              <div>
                <h3>Closure Overview</h3>
                <p>Closed leads percentage</p>
              </div>
              <span className="conversion-icon">◎</span>
            </div>

            <div className="conversion-value">
              <h2>{closePercentage}%</h2>
              <span>Closure Rate</span>
            </div>

            <div className="progress-track conversion-track">
              <div
                className="progress-fill fill-closed"
                style={{ width: `${closePercentage}%` }}
              ></div>
            </div>

            <p className="conversion-note">
              {stats.closed} out of {stats.total} total leads closed
            </p>
          </div>

        </section>

        {/* LEADS TABLE */}
        <section className="leads-section" id="leads-section">

          <div className="leads-heading">
            <div>
              <h2>Lead Management</h2>
              <p>View, search and manage your customer leads.</p>
            </div>

            <span className="lead-count">
              {filteredLeads.length} Records
            </span>
          </div>

          <div className="table-toolbar">
            <input
              type="text"
              placeholder="⌕ Search by name, email or phone..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />

            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
            >
              <option value="All">All Status</option>
              <option value="New">New</option>
              <option value="Contacted">Contacted</option>
              <option value="Closed">Closed</option>
            </select>
          </div>

          <div className="table-wrapper">
            <table className="leads-table">
              <thead>
                <tr>
                  <th>CONTACT DETAILS</th>
                  <th>BUDGET</th>
                  <th>PROJECT DETAILS</th>
                  <th>STATUS</th>
                  <th>ACTIVITY</th>
                  <th>ACTIONS</th>
                </tr>
              </thead>

              <tbody>
                {loading ? (
                  <tr>
                    <td colSpan="6" className="empty-state">
                      Loading leads...
                    </td>
                  </tr>
                ) : filteredLeads.length === 0 ? (
                  <tr>
                    <td colSpan="6" className="empty-state">
                      No leads found.
                    </td>
                  </tr>
                ) : (
                  filteredLeads.map((lead) => (
                    <tr key={lead._id}>
                      <td>
                        <div className="contact-cell">
                          <div className="contact-avatar">
                            {(lead.name || "L").charAt(0).toUpperCase()}
                          </div>
                          <div>
                            <strong>{lead.name}</strong>
                            <span>{lead.email}</span>
                            <span>
                              {lead.phone || "Phone not available"}
                            </span>
                          </div>
                        </div>
                      </td>

                      <td className="budget-cell">
                        {lead.budget || "Not specified"}
                      </td>

                      <td className="message-cell">
                        {lead.message || "No details"}
                      </td>

                      <td>
                        <select
                          className={`status-select ${
                            (lead.status || "New").toLowerCase()
                          }`}
                          value={lead.status || "New"}
                          disabled={updatingId === lead._id}
                          onChange={(e) =>
                            updateStatus(lead._id, e.target.value)
                          }
                        >
                          <option value="New">New</option>
                          <option value="Contacted">Contacted</option>
                          <option value="Closed">Closed</option>
                        </select>
                      </td>

                      <td>
                        <button
                          className="activity-btn"
                          onClick={() => setSelectedLead(lead)}
                        >
                          View Activity ({lead.activities?.length || 0})
                        </button>
                      </td>

                      <td>
                        <button
                          className="table-delete-btn"
                          onClick={() => deleteLead(lead._id)}
                          title="Delete lead"
                        >
                          Delete
                        </button>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>

        </section>

        {/* ACTIVITY HISTORY MODAL */}
        {selectedLead && (
          <div
            className="activity-overlay"
            onClick={() => setSelectedLead(null)}
          >
            <div
              className="activity-modal"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="activity-modal-header">
                <div>
                  <h2>Lead Activity History</h2>
                  <p>
                    {selectedLead.name} · {selectedLead.email}
                  </p>
                  <p>
                    Phone: {selectedLead.phone || "Not available"}
                  </p>
                </div>

                <button
                  className="activity-close"
                  onClick={() => setSelectedLead(null)}
                >
                  ×
                </button>
              </div>

              <div className="activity-content">

                <div className="activity-item">
                  <div className="activity-marker">●</div>
                  <div>
                    <strong>Lead Created</strong>
                    <p>New lead was submitted.</p>
                    <span>{formatDate(selectedLead.createdAt)}</span>
                  </div>
                </div>

                {selectedLead.activities?.length > 0 ? (
                  [...selectedLead.activities]
                    .sort(
                      (a, b) =>
                        new Date(b.createdAt) - new Date(a.createdAt)
                    )
                    .map((activity, index) => (
                      <div className="activity-item" key={index}>
                        <div className="activity-marker">↻</div>
                        <div>
                          <strong>{activity.action}</strong>
                          <p>{activity.description}</p>
                          <span>{formatDate(activity.createdAt)}</span>
                        </div>
                      </div>
                    ))
                ) : (
                  <p className="no-activity">
                    No status changes recorded yet.
                  </p>
                )}

              </div>

              <div className="activity-modal-footer">
                <span>
                  Current Status: <strong>{selectedLead.status}</strong>
                </span>
                <button onClick={() => setSelectedLead(null)}>
                  Close
                </button>
              </div>
            </div>
          </div>
        )}

        <footer className="dashboard-footer">
          LeadDesk Mini © 2026 | Lead Management Workspace
        </footer>

      </main>
    </div>
  );
}

export default Admin;
