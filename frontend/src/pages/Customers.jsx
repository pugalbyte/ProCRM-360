
import { useEffect, useState } from "react";
import {
  Plus,
  Search,
  Pencil,
  Trash2,
  X,
  Users,
  UserCheck,
  UserPlus,
} from "lucide-react";

const API_URL = "http://localhost:5000/api/customers";

const getAuthHeaders = () => ({
  Authorization: `Bearer ${localStorage.getItem("procrm-token")}`,
});

function Customers() {
  const [customers, setCustomers] = useState([]);
  const [search, setSearch] = useState("");
  const [showForm, setShowForm] = useState(false);
  const [editId, setEditId] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [formData, setFormData] = useState({
    name: "",
    email: "",
    phone: "",
    company: "",
    status: "Active",
  });

  // Get customers from MongoDB
  const fetchCustomers = async () => {
    try {
      setLoading(true);

      const response = await fetch(API_URL, {
        headers: getAuthHeaders(),
      });

      if (!response.ok) {
        throw new Error(
          response.status === 401
            ? "Session expired. Please login again."
            : "Unable to load customers"
        );
      }

      const data = await response.json();
      setCustomers(data);
      setError("");
    } catch (err) {
      setError(err.message || "Cannot connect to backend.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchCustomers();
  }, []);

  // Customer statistics
  const activeCustomers = customers.filter(
    (customer) => customer.status === "Active"
  ).length;

  const filteredCustomers = customers.filter((customer) =>
    `${customer.name} ${customer.email} ${customer.company}`
      .toLowerCase()
      .includes(search.toLowerCase())
  );

  // Form input change
  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    });
  };

  // Open add form
  const openAddForm = () => {
    setEditId(null);

    setFormData({
      name: "",
      email: "",
      phone: "",
      company: "",
      status: "Active",
    });

    setShowForm(true);
  };

  // Open edit form
  const openEditForm = (customer) => {
    setEditId(customer._id);

    setFormData({
      name: customer.name || "",
      email: customer.email || "",
      phone: customer.phone || "",
      company: customer.company || "",
      status: customer.status || "Active",
    });

    setShowForm(true);
  };

  // Close form
  const closeForm = () => {
    setShowForm(false);
    setEditId(null);
  };

  // Add or update customer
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
        throw new Error(result.message || "Unable to save customer");
      }

      await fetchCustomers();
      closeForm();

      alert(
        editId
          ? "Customer updated successfully!"
          : "Customer added successfully!"
      );
    } catch (err) {
      alert(err.message);
    }
  };

  // Change status
  const handleStatusChange = async (id, newStatus) => {
    try {
      const response = await fetch(`${API_URL}/${id}`, {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
          ...getAuthHeaders(),
        },
        body: JSON.stringify({ status: newStatus }),
      });

      if (!response.ok) {
        throw new Error("Unable to update customer status");
      }

      await fetchCustomers();
    } catch (err) {
      alert(err.message);
      await fetchCustomers();
    }
  };

  // Delete customer
  const deleteCustomer = async (id) => {
    if (!window.confirm("Are you sure you want to delete this customer?")) {
      return;
    }

    try {
      const response = await fetch(`${API_URL}/${id}`, {
        method: "DELETE",
        headers: getAuthHeaders(),
      });

      if (!response.ok) {
        throw new Error("Unable to delete customer");
      }

      await fetchCustomers();
      alert("Customer deleted successfully!");
    } catch (err) {
      alert(err.message);
    }
  };

  return (
    <div className="customers-page">
      <div className="leads-heading">
        <div>
          <h1>Customer Management</h1>
          <p>Manage and organize all your customer information.</p>
        </div>

        <button className="lead-add-btn" onClick={openAddForm}>
          <Plus size={18} />
          Add New Customer
        </button>
      </div>

      <div className="lead-stats">
        <div className="lead-stat-card">
          <div className="lead-stat-icon blue">
            <Users size={22} />
          </div>
          <div>
            <p>Total Customers</p>
            <h2>{customers.length}</h2>
          </div>
        </div>

        <div className="lead-stat-card">
          <div className="lead-stat-icon green">
            <UserCheck size={22} />
          </div>
          <div>
            <p>Active Customers</p>
            <h2>{activeCustomers}</h2>
          </div>
        </div>

        <div className="lead-stat-card">
          <div className="lead-stat-icon orange">
            <UserPlus size={22} />
          </div>
          <div>
            <p>Inactive Customers</p>
            <h2>{customers.length - activeCustomers}</h2>
          </div>
        </div>
      </div>

      <div className="leads-table-card">
        <div className="leads-table-header">
          <div>
            <h3>All Customers</h3>
            <p>View and manage your customer details.</p>
          </div>

          <div className="lead-search">
            <Search size={18} />
            <input
              type="text"
              placeholder="Search customers..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>
        </div>

        <div className="leads-table-wrapper">
          <table className="leads-table">
            <thead>
              <tr>
                <th>CUSTOMER NAME</th>
                <th>COMPANY</th>
                <th>EMAIL</th>
                <th>PHONE</th>
                <th>STATUS</th>
                <th>ACTIONS</th>
              </tr>
            </thead>

            <tbody>
              {loading ? (
                <tr>
                  <td colSpan="6" className="lead-empty">
                    Loading customers...
                  </td>
                </tr>
              ) : error ? (
                <tr>
                  <td colSpan="6" className="lead-empty">
                    {error}
                  </td>
                </tr>
              ) : (
                <>
                  {filteredCustomers.map((customer) => (
                    <tr key={customer._id}>
                      <td>
                        <strong>{customer.name}</strong>
                      </td>

                      <td>{customer.company || "-"}</td>
                      <td>{customer.email}</td>
                      <td>{customer.phone || "-"}</td>

                      <td>
                        <select
                          className={`customer-status ${(
                            customer.status || "Active"
                          ).toLowerCase()}`}
                          value={customer.status || "Active"}
                          onChange={(e) =>
                            handleStatusChange(
                              customer._id,
                              e.target.value
                            )
                          }
                        >
                          <option value="Active">Active</option>
                          <option value="Inactive">Inactive</option>
                        </select>
                      </td>

                      <td>
                        <div className="lead-actions">
                          <button
                            className="lead-edit"
                            onClick={() => openEditForm(customer)}
                            title="Edit Customer"
                          >
                            <Pencil size={16} />
                          </button>

                          <button
                            className="lead-delete"
                            onClick={() => deleteCustomer(customer._id)}
                            title="Delete Customer"
                          >
                            <Trash2 size={16} />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}

                  {filteredCustomers.length === 0 && (
                    <tr>
                      <td colSpan="6" className="lead-empty">
                        No customers found.
                      </td>
                    </tr>
                  )}
                </>
              )}
            </tbody>
          </table>
        </div>

        <div className="leads-table-footer">
          Showing {filteredCustomers.length} of {customers.length} customers
        </div>
      </div>

      {showForm && (
        <div className="lead-modal-overlay">
          <div className="lead-modal">
            <div className="lead-modal-header">
              <div>
                <h2>
                  {editId ? "Edit Customer" : "Add New Customer"}
                </h2>
                <p>Enter the customer information below.</p>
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
                  <label>Status</label>
                  <select
                    name="status"
                    value={formData.status}
                    onChange={handleChange}
                  >
                    <option value="Active">Active</option>
                    <option value="Inactive">Inactive</option>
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
                  {editId ? "Update Customer" : "Save Customer"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

export default Customers;
