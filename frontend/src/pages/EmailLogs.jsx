
import { useEffect, useState } from "react";
import {
  Mail,
  Search,
  RefreshCw,
  Clock,
  CheckCircle2,
  XCircle,
  Inbox,
  Plus,
  X,
  Save,
  CalendarDays,
  FilterX,
} from "lucide-react";

import API from "../api";

function EmailLogs() {
  const [emails, setEmails] = useState([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState("All");
  const [dateFilter, setDateFilter] = useState("");

  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [showForm, setShowForm] = useState(false);

  const [formData, setFormData] = useState({
    recipient: "",
    subject: "",
    message: "",
    status: "Pending",
  });

  // FETCH EMAIL LOGS
  const fetchEmails = async () => {
    setLoading(true);
    setError("");

    try {
      const token = localStorage.getItem("procrm-token");

      const response = await fetch(`${API}/emails`, {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Unable to load emails");
      }

      setEmails(Array.isArray(data) ? data : []);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchEmails();
  }, []);

  // FORM INPUT CHANGE
  const handleChange = (event) => {
    setFormData({
      ...formData,
      [event.target.name]: event.target.value,
    });
  };

  // SEND EMAIL
  const handleSubmit = async (event) => {
    event.preventDefault();

    setSaving(true);
    setError("");
    setSuccess("");

    try {
      const token = localStorage.getItem("procrm-token");

      const response = await fetch(`${API}/emails`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify(formData),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Unable to send email");
      }

      setFormData({
        recipient: "",
        subject: "",
        message: "",
        status: "Pending",
      });

      setShowForm(false);
      setSuccess(data.message || "Email sent successfully!");

      await fetchEmails();
    } catch (err) {
      setError(err.message);
    } finally {
      setSaving(false);
    }
  };

  // SEARCH + STATUS + DATE FILTER
  const filteredEmails = emails.filter((email) => {
    const searchText = [
      email.recipient,
      email.subject,
      email.message,
    ]
      .join(" ")
      .toLowerCase();

    const matchesSearch = searchText.includes(
      search.toLowerCase().trim()
    );

    const matchesStatus =
      filter === "All" || email.status === filter;

    const emailDate = email.sentAt || email.createdAt;

    const matchesDate = dateFilter
      ? emailDate &&
        new Date(emailDate).toLocaleDateString("en-CA") === dateFilter
      : true;

    return matchesSearch && matchesStatus && matchesDate;
  });

  // CLEAR FILTERS
  const clearFilters = () => {
    setSearch("");
    setFilter("All");
    setDateFilter("");
  };

  const hasActiveFilters =
    search !== "" || filter !== "All" || dateFilter !== "";

  // STATISTICS
  const sentCount = emails.filter(
    (email) => email.status === "Sent"
  ).length;

  const failedCount = emails.filter(
    (email) => email.status === "Failed"
  ).length;

  const pendingCount = emails.filter(
    (email) => email.status === "Pending"
  ).length;

  // DATE FORMAT
  const formatDate = (date) => {
    if (!date) return "-";

    return new Date(date).toLocaleString("en-IN", {
      dateStyle: "medium",
      timeStyle: "short",
    });
  };

  return (
    <div className="email-logs-page">

      {/* HEADER */}
      <div className="email-page-header">
        <div>
          <span className="email-eyebrow">
            COMMUNICATION CENTER
          </span>

          <h1>Email Logs</h1>

          <p>
            Track and manage your email communication history.
          </p>
        </div>

        <div className="email-header-actions">
          <button
            className="email-add-button"
            onClick={() => {
              setShowForm(!showForm);
              setError("");
              setSuccess("");
            }}
          >
            {showForm ? <X size={17} /> : <Plus size={17} />}
            {showForm ? "Close Form" : "Add Email Log"}
          </button>

          <button
            className="email-refresh-button"
            onClick={fetchEmails}
            disabled={loading}
          >
            <RefreshCw size={17} />
            Refresh
          </button>
        </div>
      </div>

      {/* SUCCESS MESSAGE */}
      {success && (
        <div className="email-success-message">
          <CheckCircle2 size={18} />
          {success}
        </div>
      )}

      {/* ADD EMAIL FORM */}
      {showForm && (
        <div className="email-form-panel">
          <h2>
            <Mail size={20} />
            Add Email Record
          </h2>

          <p>Enter the email communication details below.</p>

          <form onSubmit={handleSubmit}>
            <div className="email-form-grid">

              <div className="email-form-group">
                <label>Recipient Email</label>

                <input
                  type="email"
                  name="recipient"
                  placeholder="example@gmail.com"
                  value={formData.recipient}
                  onChange={handleChange}
                  required
                />
              </div>

              <div className="email-form-group">
                <label>Subject</label>

                <input
                  type="text"
                  name="subject"
                  placeholder="Enter email subject"
                  value={formData.subject}
                  onChange={handleChange}
                  required
                />
              </div>

              <div className="email-form-group email-full-width">
                <label>Message</label>

                <textarea
                  name="message"
                  placeholder="Enter email message..."
                  value={formData.message}
                  onChange={handleChange}
                  rows="5"
                  required
                />
              </div>

              <div className="email-form-group">
                <label>Status</label>

                <select
                  name="status"
                  value={formData.status}
                  onChange={handleChange}
                >
                  <option value="Pending">Pending</option>
                  <option value="Sent">Sent</option>
                  <option value="Failed">Failed</option>
                </select>
              </div>

            </div>

            {error && (
              <p className="email-form-error">{error}</p>
            )}

            <button
              type="submit"
              className="email-save-button"
              disabled={saving}
            >
              <Save size={17} />
              {saving ? "Sending..." : "Send Email"}
            </button>
          </form>
        </div>
      )}

      {/* ERROR MESSAGE */}
      {error && !showForm && (
        <div className="email-form-error">
          {error}
        </div>
      )}

      {/* STATISTICS */}
      <div className="email-stats-grid">

        <div className="email-stat-card">
          <span className="email-stat-icon">
            <Mail size={21} />
          </span>

          <div>
            <h3>Total Emails</h3>
            <h2>{emails.length}</h2>
          </div>
        </div>

        <div className="email-stat-card">
          <span className="email-stat-icon sent">
            <CheckCircle2 size={21} />
          </span>

          <div>
            <h3>Sent</h3>
            <h2>{sentCount}</h2>
          </div>
        </div>

        <div className="email-stat-card">
          <span className="email-stat-icon failed">
            <XCircle size={21} />
          </span>

          <div>
            <h3>Failed</h3>
            <h2>{failedCount}</h2>
          </div>
        </div>

        <div className="email-stat-card">
          <span className="email-stat-icon pending">
            <Clock size={21} />
          </span>

          <div>
            <h3>Pending</h3>
            <h2>{pendingCount}</h2>
          </div>
        </div>

      </div>

      {/* EMAIL HISTORY */}
      <div className="email-logs-panel">

        <div className="email-toolbar">
          <div>
            <h2>Email History</h2>

            <p>
              Showing {filteredEmails.length} of {emails.length} emails
            </p>
          </div>

          {/* FILTERS */}
          <div className="email-filters">

            <div className="email-search">
              <Search size={17} />

              <input
                type="text"
                placeholder="Search recipient, subject..."
                value={search}
                onChange={(event) =>
                  setSearch(event.target.value)
                }
              />
            </div>

            <select
              value={filter}
              onChange={(event) => setFilter(event.target.value)}
            >
              <option value="All">All Status</option>
              <option value="Sent">Sent</option>
              <option value="Failed">Failed</option>
              <option value="Pending">Pending</option>
            </select>

            <div className="email-search">
              <CalendarDays size={17} />

              <input
                type="date"
                value={dateFilter}
                onChange={(event) =>
                  setDateFilter(event.target.value)
                }
                aria-label="Filter by date"
              />
            </div>

            <button
              className="email-refresh-button"
              onClick={clearFilters}
              disabled={!hasActiveFilters}
              title="Clear all filters"
            >
              <FilterX size={17} />
              Clear
            </button>

          </div>
        </div>

        {/* EMAIL TABLE */}
        {loading ? (
          <div className="email-empty-state">
            <RefreshCw size={25} />
            <p>Loading email history...</p>
          </div>
        ) : filteredEmails.length === 0 ? (
          <div className="email-empty-state">
            <Inbox size={35} />

            <strong>No email records found</strong>

            <p>
              {hasActiveFilters
                ? "Try changing or clearing your filters."
                : "Email history will appear here when emails are sent."}
            </p>

            {hasActiveFilters && (
              <button
                className="email-refresh-button"
                onClick={clearFilters}
              >
                <FilterX size={17} />
                Clear Filters
              </button>
            )}
          </div>
        ) : (
          <div className="email-table-wrapper">
            <table className="email-table">

              <thead>
                <tr>
                  <th>Recipient</th>
                  <th>Subject</th>
                  <th>Message</th>
                  <th>Status</th>
                  <th>Date & Time</th>
                </tr>
              </thead>

              <tbody>
                {filteredEmails.map((email) => (
                  <tr key={email._id}>

                    <td>
                      <div className="email-recipient">
                        {email.recipient}
                      </div>
                    </td>

                    <td>{email.subject}</td>

                    <td className="email-message-cell">
                      {email.message}
                    </td>

                    <td>
                      <span
                        className={`email-status ${String(
                          email.status
                        ).toLowerCase()}`}
                      >
                        {email.status}
                      </span>
                    </td>

                    <td>
                      {formatDate(
                        email.sentAt || email.createdAt
                      )}
                    </td>

                  </tr>
                ))}
              </tbody>

            </table>
          </div>
        )}

      </div>
    </div>
  );
}

export default EmailLogs;
