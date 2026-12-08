
import { useEffect, useState } from "react";
import { UserPlus, Users, RefreshCw } from "lucide-react";
import API from "../api";

function UsersPage() {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [message, setMessage] = useState("");
  const [form, setForm] = useState({
    name: "",
    email: "",
    password: "",
    role: "Employee",
  });

  const getHeaders = () => ({
    "Content-Type": "application/json",
    Authorization: `Bearer ${localStorage.getItem("procrm-token")}`,
  });

  const fetchUsers = async () => {
    setLoading(true);
    try {
      const response = await fetch(`${API}/users`, {
        headers: getHeaders(),
      });
      const data = await response.json();

      if (!response.ok) throw new Error(data.message);

      setUsers(Array.isArray(data) ? data : []);
    } catch (error) {
      setMessage(error.message || "Unable to load users");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchUsers();
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setMessage("");

    try {
      const response = await fetch(`${API}/users`, {
        method: "POST",
        headers: getHeaders(),
        body: JSON.stringify(form),
      });

      const data = await response.json();

      if (!response.ok) throw new Error(data.message);

      setMessage("User created successfully!");

      setForm({
        name: "",
        email: "",
        password: "",
        role: "Employee",
      });

      fetchUsers();
    } catch (error) {
      setMessage(error.message || "Unable to create user");
    }
  };

  return (
    <div className="users-page">
      <div className="users-header">
        <div>
          <h2>User Management</h2>
          <p>Create and manage your team members</p>
        </div>

        <div className="users-count">
          {users.length} Team Members
        </div>
      </div>

      <div className="users-card">
        <h3>
          <UserPlus size={19} /> Add Team Member
        </h3>

        <form className="users-form" onSubmit={handleSubmit}>
          <input
            type="text"
            placeholder="Full name"
            value={form.name}
            required
            onChange={(e) =>
              setForm({ ...form, name: e.target.value })
            }
          />

          <input
            type="email"
            placeholder="Email address"
            value={form.email}
            required
            onChange={(e) =>
              setForm({ ...form, email: e.target.value })
            }
          />

          <input
            type="password"
            placeholder="Password (minimum 8 characters)"
            value={form.password}
            minLength={8}
            required
            onChange={(e) =>
              setForm({ ...form, password: e.target.value })
            }
          />

          <select
            value={form.role}
            onChange={(e) =>
              setForm({ ...form, role: e.target.value })
            }
          >
            <option value="Employee">Employee</option>
            <option value="Manager">Manager</option>
          </select>

          <button className="users-submit" type="submit">
            <UserPlus size={16} /> Create User
          </button>
        </form>

        {message && <p className="users-message">{message}</p>}
      </div>

      <div className="users-card">
        <div className="users-table-header">
          <h3>
            <Users size={19} /> Team Members ({users.length})
          </h3>

          <button
            className="users-refresh"
            type="button"
            onClick={fetchUsers}
          >
            <RefreshCw size={15} /> Refresh
          </button>
        </div>

        {loading ? (
          <p className="users-empty">Loading team members...</p>
        ) : users.length === 0 ? (
          <p className="users-empty">No team members found.</p>
        ) : (
          <div style={{ overflowX: "auto" }}>
            <table className="users-table">
              <thead>
                <tr>
                  <th>Name</th>
                  <th>Email</th>
                  <th>Role</th>
                </tr>
              </thead>

              <tbody>
                {users.map((item) => (
                  <tr key={item._id || item.id}>
                    <td className="users-name">{item.name}</td>
                    <td>{item.email}</td>
                    <td>
                      <span className="users-role">
                        {item.role}
                      </span>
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

export default UsersPage;
