
import { useState, useEffect } from "react";
import {
  ShoppingCart,
  IndianRupee,
  TrendingUp,
  Receipt,
  Plus,
  Search,
  X,
  Pencil,
  Trash2,
} from "lucide-react";

import API from "../api";

const API_URL = `${API}/sales`;

const getAuthHeaders = () => ({
  Authorization: `Bearer ${localStorage.getItem("procrm-token")}`,
});

const emptyForm = {
  customer: "",
  product: "",
  amount: "",
  date: new Date().toISOString().slice(0, 10),
  status: "Pending",
};

function Sales() {
  const [sales, setSales] = useState([]);
  const [search, setSearch] = useState("");
  const [showForm, setShowForm] = useState(false);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [form, setForm] = useState(emptyForm);

  async function fetchSales() {
    try {
      setLoading(true);

      const response = await fetch(API_URL, {
        headers: getAuthHeaders(),
      });

      if (!response.ok) {
        throw new Error(
          response.status === 401
            ? "Session expired. Please login again."
            : "Failed to load sales"
        );
      }

      const data = await response.json();
      setSales(data);
    } catch (error) {
      console.error(error);
      alert(error.message || "Unable to load sales.");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    fetchSales();
  }, []);

  const totalRevenue = sales
    .filter((sale) => sale.status === "Completed")
    .reduce((total, sale) => total + Number(sale.amount), 0);

  const completed = sales.filter(
    (sale) => sale.status === "Completed"
  ).length;

  const pending = sales.filter(
    (sale) => sale.status === "Pending"
  ).length;

  const average = completed ? totalRevenue / completed : 0;

  const filteredSales = sales.filter((sale) =>
    `${sale.customer} ${sale.product} ${sale._id}`
      .toLowerCase()
      .includes(search.toLowerCase())
  );

  function openAddForm() {
    setEditingId(null);
    setForm({
      ...emptyForm,
      date: new Date().toISOString().slice(0, 10),
    });
    setShowForm(true);
  }

  function openEditForm(sale) {
    setEditingId(sale._id);

    setForm({
      customer: sale.customer || "",
      product: sale.product || "",
      amount: sale.amount || "",
      date: sale.date || "",
      status: sale.status || "Pending",
    });

    setShowForm(true);
  }

  async function saveSale(e) {
    e.preventDefault();

    if (
      !form.customer.trim() ||
      !form.product.trim() ||
      Number(form.amount) <= 0
    ) {
      alert("Please enter valid sale details.");
      return;
    }

    setSaving(true);

    try {
      const isEditing = Boolean(editingId);

      const response = await fetch(
        isEditing ? `${API_URL}/${editingId}` : API_URL,
        {
          method: isEditing ? "PUT" : "POST",
          headers: {
            "Content-Type": "application/json",
            ...getAuthHeaders(),
          },
          body: JSON.stringify({
            ...form,
            amount: Number(form.amount),
          }),
        }
      );

      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.message || "Failed to save sale");
      }

      await fetchSales();

      setShowForm(false);
      setEditingId(null);
      setForm(emptyForm);

      alert(
        isEditing
          ? "Sale updated successfully!"
          : "Sale added successfully!"
      );
    } catch (error) {
      console.error(error);
      alert(error.message || "Unable to save sale.");
    } finally {
      setSaving(false);
    }
  }

  async function updateStatus(id, newStatus) {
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
        throw new Error("Failed to update status");
      }

      await fetchSales();
    } catch (error) {
      console.error(error);
      alert(error.message || "Unable to update sale status.");
    }
  }

  async function deleteSale(id) {
    const confirmDelete = window.confirm(
      "Are you sure you want to delete this sale?"
    );

    if (!confirmDelete) return;

    try {
      const response = await fetch(`${API_URL}/${id}`, {
        method: "DELETE",
        headers: getAuthHeaders(),
      });

      if (!response.ok) {
        throw new Error("Failed to delete sale");
      }

      await fetchSales();
      alert("Sale deleted successfully!");
    } catch (error) {
      console.error(error);
      alert(error.message || "Unable to delete sale.");
    }
  }

  return (
    <div className="module-page">
      <div className="leads-heading">
        <div>
          <h1>Sales Management</h1>
          <p>Track revenue, orders and customer transactions.</p>
        </div>

        <button className="lead-add-btn" onClick={openAddForm}>
          <Plus size={18} /> Add New Sale
        </button>
      </div>

      <div className="lead-stats">
        <div className="lead-stat-card">
          <div className="lead-stat-icon green">
            <IndianRupee />
          </div>
          <div>
            <p>Total Revenue</p>
            <h2>₹{totalRevenue.toLocaleString("en-IN")}</h2>
          </div>
        </div>

        <div className="lead-stat-card">
          <div className="lead-stat-icon blue">
            <ShoppingCart />
          </div>
          <div>
            <p>Total Orders</p>
            <h2>{sales.length}</h2>
          </div>
        </div>

        <div className="lead-stat-card">
          <div className="lead-stat-icon orange">
            <Receipt />
          </div>
          <div>
            <p>Pending Orders</p>
            <h2>{pending}</h2>
          </div>
        </div>

        <div className="lead-stat-card">
          <div className="lead-stat-icon blue">
            <TrendingUp />
          </div>
          <div>
            <p>Average Sale</p>
            <h2>₹{Math.round(average).toLocaleString("en-IN")}</h2>
          </div>
        </div>
      </div>

      <div className="leads-table-card">
        <div className="leads-table-header">
          <div>
            <h3>All Sales</h3>
            <p>View and manage your sales transactions.</p>
          </div>

          <div className="lead-search">
            <Search size={17} />
            <input
              placeholder="Search sales..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>
        </div>

        <div className="leads-table-wrapper">
          <table className="leads-table">
            <thead>
              <tr>
                <th>ORDER ID</th>
                <th>CUSTOMER</th>
                <th>PRODUCT / SERVICE</th>
                <th>AMOUNT</th>
                <th>DATE</th>
                <th>STATUS</th>
                <th>ACTIONS</th>
              </tr>
            </thead>

            <tbody>
              {loading ? (
                <tr>
                  <td colSpan="7" className="lead-empty">
                    Loading sales...
                  </td>
                </tr>
              ) : (
                <>
                  {filteredSales.map((sale) => (
                    <tr key={sale._id}>
                      <td>
                        <strong>#{String(sale._id).slice(-4)}</strong>
                      </td>

                      <td>
                        <strong>{sale.customer}</strong>
                      </td>

                      <td>{sale.product}</td>

                      <td>
                        <strong>
                          ₹{Number(sale.amount).toLocaleString("en-IN")}
                        </strong>
                      </td>

                      <td>{sale.date}</td>

                      <td>
                        <select
                          className={`lead-status ${(sale.status || "pending").toLowerCase()}`}
                          value={sale.status || "Pending"}
                          onChange={(e) =>
                            updateStatus(sale._id, e.target.value)
                          }
                        >
                          <option>Pending</option>
                          <option>Completed</option>
                          <option>Cancelled</option>
                        </select>
                      </td>

                      <td>
                        <div style={{ display: "flex", gap: "8px" }}>
                          <button
                            type="button"
                            title="Edit Sale"
                            onClick={() => openEditForm(sale)}
                            style={{
                              border: "none",
                              background: "#eaf2ff",
                              color: "#2563eb",
                              padding: "8px",
                              borderRadius: "7px",
                              cursor: "pointer",
                            }}
                          >
                            <Pencil size={16} />
                          </button>

                          <button
                            type="button"
                            title="Delete Sale"
                            onClick={() => deleteSale(sale._id)}
                            style={{
                              border: "none",
                              background: "#fff0f0",
                              color: "#dc2626",
                              padding: "8px",
                              borderRadius: "7px",
                              cursor: "pointer",
                            }}
                          >
                            <Trash2 size={16} />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}

                  {filteredSales.length === 0 && (
                    <tr>
                      <td colSpan="7" className="lead-empty">
                        No sales found.
                      </td>
                    </tr>
                  )}
                </>
              )}
            </tbody>
          </table>
        </div>

        <div className="leads-table-footer">
          Showing {filteredSales.length} of {sales.length} sales
        </div>
      </div>

      {showForm && (
        <div className="lead-modal-overlay">
          <div className="lead-modal">
            <div className="lead-modal-header">
              <div>
                <h2>{editingId ? "Edit Sale" : "Add New Sale"}</h2>
                <p>
                  {editingId
                    ? "Update the transaction details below."
                    : "Enter the transaction details below."}
                </p>
              </div>

              <button
                className="lead-close"
                onClick={() => {
                  setShowForm(false);
                  setEditingId(null);
                }}
              >
                <X size={19} />
              </button>
            </div>

            <form onSubmit={saveSale}>
              <div className="lead-form-grid">
                <div className="lead-form-group">
                  <label>Customer Name</label>
                  <input
                    required
                    value={form.customer}
                    onChange={(e) =>
                      setForm({ ...form, customer: e.target.value })
                    }
                    placeholder="Enter customer name"
                  />
                </div>

                <div className="lead-form-group">
                  <label>Product / Service</label>
                  <input
                    required
                    value={form.product}
                    onChange={(e) =>
                      setForm({ ...form, product: e.target.value })
                    }
                    placeholder="Enter product"
                  />
                </div>

                <div className="lead-form-group">
                  <label>Amount (₹)</label>
                  <input
                    required
                    type="number"
                    min="1"
                    value={form.amount}
                    onChange={(e) =>
                      setForm({ ...form, amount: e.target.value })
                    }
                    placeholder="Enter amount"
                  />
                </div>

                <div className="lead-form-group">
                  <label>Sale Date</label>
                  <input
                    required
                    type="date"
                    value={form.date}
                    onChange={(e) =>
                      setForm({ ...form, date: e.target.value })
                    }
                  />
                </div>

                <div className="lead-form-group">
                  <label>Status</label>
                  <select
                    value={form.status}
                    onChange={(e) =>
                      setForm({ ...form, status: e.target.value })
                    }
                  >
                    <option>Pending</option>
                    <option>Completed</option>
                    <option>Cancelled</option>
                  </select>
                </div>
              </div>

              <div className="lead-form-buttons">
                <button
                  type="button"
                  className="lead-cancel-btn"
                  onClick={() => {
                    setShowForm(false);
                    setEditingId(null);
                  }}
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  className="lead-save-btn"
                  disabled={saving}
                >
                  {saving
                    ? "Saving..."
                    : editingId
                    ? "Update Sale"
                    : "Save Sale"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

export default Sales;
