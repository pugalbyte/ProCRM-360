
import { useEffect, useState } from "react";
import {
  Plus,
  Search,
  Pencil,
  Trash2,
  X,
  CheckCircle,
  Clock,
  Users,
} from "lucide-react";

const API_URL = "http://localhost:5000/api/leads";

const getAuthHeaders = () => ({
  Authorization: `Bearer ${localStorage.getItem("procrm-token")}`,
});

function Leads() {
  const [leads, setLeads] = useState([]);
  const [search, setSearch] = useState("");
  const [showForm, setShowForm] = useState(false);
  const [editId, setEditId] = useState(null);
  const [loading, setLoading] = useState(true);

  const [formData, setFormData] = useState({
    name: "",
    email: "",
    phone: "",
    company: "",
    source: "Website",
    status: "New",
  });

  // Load leads from MongoDB
  const fetchLeads = async () => {
    try {
      setLoading(true);

      const response = await fetch(API_URL, {
        headers: getAuthHeaders(),
      });

      if (!response.ok) {
        throw new Error(
          response.status === 401
            ? "Session expired. Please login again."
            : "Failed to load leads"
        );
      }

      const data = await response.json();
      setLeads(data);
    } catch (error) {
      console.error("Error loading leads:", error);
      alert(error.message || "Unable to load leads.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchLeads();
  }, []);

  const totalLeads = leads.length;

  const converted = leads.filter(
    (lead) => lead.status === "Converted"
  ).length;

  const pending = leads.filter(
    (lead) => lead.status !== "Converted"
  ).length;

  const filteredLeads = leads.filter((lead) =>
    `${lead.name} ${lead.email} ${lead.company}`
      .toLowerCase()
      .includes(search.toLowerCase())
  );

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    });
  };

  const closeForm = () => {
    setShowForm(false);
    setEditId(null);
  };

  const openAddForm = () => {
    setEditId(null);

    setFormData({
      name: "",
      email: "",
      phone: "",
      company: "",
      source: "Website",
      status: "New",
    });

    setShowForm(true);
  };

  const openEditForm = (lead) => {
    setEditId(lead._id);

    setFormData({
      name: lead.name || "",
      email: lead.email || "",
      phone: lead.phone || "",
      company: lead.company || "",
      source: lead.source || "Website",
      status: lead.status || "New",
    });

    setShowForm(true);
  };

  // Add or update lead
  const handleSubmit = async (e) => {
    e.preventDefault();

    try {
      const url = editId ? `${API_URL}/${editId}` : API_URL;
      const method = editId ? "PUT" : "POST";

      const response = await fetch(url, {
        method,
        headers: {
          "Content-Type": "application/json",
          ...getAuthHeaders(),
        },
        body: JSON.stringify(formData),
      });

      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.message || "Unable to save lead");
      }

      alert(
        editId
          ? "Lead updated successfully!"
          : "Lead added successfully!"
      );

      closeForm();
      await fetchLeads();
    } catch (error) {
      console.error("Save lead error:", error);
      alert(error.message);
    }
  };

  // Delete lead
  const deleteLead = async (id) => {
    if (!window.confirm("Are you sure you want to delete this lead?")) {
      return;
    }

    try {
      const response = await fetch(`${API_URL}/${id}`, {
        method: "DELETE",
        headers: getAuthHeaders(),
      });

      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.message || "Unable to delete lead");
      }

      alert("Lead deleted successfully!");
      await fetchLeads();
    } catch (error) {
      console.error("Delete lead error:", error);
      alert(error.message);
    }
  };

  // Change lead status
  const changeStatus = async (id, status) => {
    try {
      const lead = leads.find((item) => item._id === id);
      if (!lead) return;

      const response = await fetch(`${API_URL}/${id}`, {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
          ...getAuthHeaders(),
        },
        body: JSON.stringify({
          ...lead,
          status,
        }),
      });

      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.message || "Unable to update status");
      }

      await fetchLeads();
    } catch (error) {
      console.error("Status update error:", error);
      alert(error.message);
    }
  };

  return (
    <div className="leads-page">
      <div className="leads-heading">
        <div>
          <h1>Lead Management</h1>
          <p>Track and manage your business leads efficiently.</p>
        </div>

        <button className="lead-add-btn" onClick={openAddForm}>
          <Plus size={18} />
          Add New Lead
        </button>
      </div>

      <div className="lead-stats">
        <div className="lead-stat-card">
          <div className="lead-stat-icon blue">
            <Users size={22} />
          </div>
          <div>
            <p>Total Leads</p>
            <h2>{totalLeads}</h2>
          </div>
        </div>

        <div className="lead-stat-card">
          <div className="lead-stat-icon green">
            <CheckCircle size={22} />
          </div>
          <div>
            <p>Converted Leads</p>
            <h2>{converted}</h2>
          </div>
        </div>

        <div className="lead-stat-card">
          <div className="lead-stat-icon orange">
            <Clock size={22} />
          </div>
          <div>
            <p>Pending Leads</p>
            <h2>{pending}</h2>
          </div>
        </div>
      </div>

      <div className="leads-table-card">
        <div className="leads-table-header">
          <div>
            <h3>All Leads</h3>
            <p>Manage your customer prospects</p>
          </div>

          <div className="lead-search">
            <Search size={18} />
            <input
              type="text"
              placeholder="Search leads..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>
        </div>

        <div className="leads-table-wrapper">
          <table className="leads-table">
            <thead>
              <tr>
                <th>LEAD NAME</th>
                <th>COMPANY</th>
                <th>EMAIL</th>
                <th>PHONE</th>
                <th>SOURCE</th>
                <th>STATUS</th>
                <th>ACTIONS</th>
              </tr>
            </thead>

            <tbody>
              {loading ? (
                <tr>
                  <td colSpan="7" className="lead-empty">
                    Loading leads...
                  </td>
                </tr>
              ) : (
                <>
                  {filteredLeads.map((lead) => (
                    <tr key={lead._id}>
                      <td>
                        <strong>{lead.name}</strong>
                      </td>

                      <td>{lead.company}</td>
                      <td>{lead.email}</td>
                      <td>{lead.phone}</td>
                      <td>{lead.source}</td>

                      <td>
                        <select
                          className={`lead-status ${(lead.status || "new").toLowerCase()}`}
                          value={lead.status}
                          onChange={(e) =>
                            changeStatus(lead._id, e.target.value)
                          }
                        >
                          <option value="New">New</option>
                          <option value="Contacted">Contacted</option>
                          <option value="Converted">Converted</option>
                          <option value="Lost">Lost</option>
                        </select>
                      </td>

                      <td>
                        <div className="lead-actions">
                          <button
                            className="lead-edit"
                            onClick={() => openEditForm(lead)}
                            title="Edit Lead"
                          >
                            <Pencil size={16} />
                          </button>

                          <button
                            className="lead-delete"
                            onClick={() => deleteLead(lead._id)}
                            title="Delete Lead"
                          >
                            <Trash2 size={16} />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}

                  {filteredLeads.length === 0 && (
                    <tr>
                      <td colSpan="7" className="lead-empty">
                        No leads found.
                      </td>
                    </tr>
                  )}
                </>
              )}
            </tbody>
          </table>
        </div>

        <div className="leads-table-footer">
          Showing {filteredLeads.length} of {totalLeads} leads
        </div>
      </div>

      {showForm && (
        <div className="lead-modal-overlay">
          <div className="lead-modal">
            <div className="lead-modal-header">
              <div>
                <h2>{editId ? "Edit Lead" : "Add New Lead"}</h2>
                <p>Enter the lead information below.</p>
              </div>

              <button className="lead-close" onClick={closeForm}>
                <X size={20} />
              </button>
            </div>

            <form onSubmit={handleSubmit}>
              <div className="lead-form-grid">
                <div className="lead-form-group">
                  <label>Full Name</label>
                  <input
                    type="text"
                    name="name"
                    placeholder="Enter full name"
                    value={formData.name}
                    onChange={handleChange}
                    required
                  />
                </div>

                <div className="lead-form-group">
                  <label>Email Address</label>
                  <input
                    type="email"
                    name="email"
                    placeholder="Enter email"
                    value={formData.email}
                    onChange={handleChange}
                    required
                  />
                </div>

                <div className="lead-form-group">
                  <label>Phone Number</label>
                  <input
                    type="tel"
                    name="phone"
                    placeholder="Enter phone number"
                    value={formData.phone}
                    onChange={handleChange}
                    required
                  />
                </div>

                <div className="lead-form-group">
                  <label>Company</label>
                  <input
                    type="text"
                    name="company"
                    placeholder="Enter company name"
                    value={formData.company}
                    onChange={handleChange}
                    required
                  />
                </div>

                <div className="lead-form-group">
                  <label>Lead Source</label>
                  <select
                    name="source"
                    value={formData.source}
                    onChange={handleChange}
                  >
                    <option>Website</option>
                    <option>Referral</option>
                    <option>Social Media</option>
                    <option>Advertisement</option>
                    <option>Other</option>
                  </select>
                </div>

                <div className="lead-form-group">
                  <label>Status</label>
                  <select
                    name="status"
                    value={formData.status}
                    onChange={handleChange}
                  >
                    <option>New</option>
                    <option>Contacted</option>
                    <option>Converted</option>
                    <option>Lost</option>
                  </select>
                </div>
              </div>

              <div className="lead-form-buttons">
                <button
                  type="button"
                  className="lead-cancel-btn"
                  onClick={closeForm}
                >
                  Cancel
                </button>

                <button type="submit" className="lead-save-btn">
                  {editId ? "Update Lead" : "Save Lead"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

export default Leads;
