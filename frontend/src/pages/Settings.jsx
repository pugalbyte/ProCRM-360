
import { useEffect, useState } from "react";
import {
  User,
  Building2,
  Bell,
  Save,
  RotateCcw,
  ShieldCheck,
} from "lucide-react";

const defaultSettings = {
  adminName: "Admin",
  email: "admin@procrm360.com",
  phone: "",
  company: "ProCRM 360",
  website: "",
  address: "",
  emailNotifications: true,
  salesNotifications: true,
  leadNotifications: true,
  customerNotifications: false,
};

function Settings({ onSettingsChange }) {
  const [settings, setSettings] = useState(defaultSettings);
  const [message, setMessage] = useState("");

  useEffect(() => {
    const saved = localStorage.getItem("procrm-settings");

    if (saved) {
      try {
        setSettings({
          ...defaultSettings,
          ...JSON.parse(saved),
        });
      } catch {
        localStorage.removeItem("procrm-settings");
      }
    }
  }, []);

  function handleChange(e) {
    const { name, value, type, checked } = e.target;

    setSettings((old) => ({
      ...old,
      [name]: type === "checkbox" ? checked : value,
    }));

    setMessage("");
  }

  function saveSettings(e) {
    e.preventDefault();

    localStorage.setItem(
      "procrm-settings",
      JSON.stringify(settings)
    );

    onSettingsChange?.(settings);
    setMessage("Settings saved successfully!");
  }

  function resetSettings() {
    const confirmReset = window.confirm(
      "Are you sure you want to reset all settings?"
    );

    if (!confirmReset) return;

    setSettings(defaultSettings);
    localStorage.removeItem("procrm-settings");

    onSettingsChange?.(defaultSettings);
    setMessage("Settings reset successfully!");
  }

  return (
    <div className="module-page settings-page">
      <div className="leads-heading">
        <div>
          <h1>Settings</h1>
          <p>Manage your account and application preferences.</p>
        </div>
      </div>

      {message && (
        <div style={{
          background: "#dcfce7",
          color: "#166534",
          padding: "13px 16px",
          borderRadius: "9px",
          marginBottom: "20px",
          fontWeight: 600,
        }}>
          {message}
        </div>
      )}

      <form onSubmit={saveSettings}>
        <div className="dashboard-card" style={cardStyle}>
          <div style={headingStyle}>
            <div style={iconStyle("#eaf2ff", "#2563eb")}>
              <User size={22} />
            </div>
            <div>
              <h3 style={titleStyle}>Admin Profile</h3>
              <p style={descriptionStyle}>
                Manage your administrator information.
              </p>
            </div>
          </div>

          <div style={gridStyle}>
            <div style={fieldStyle}>
              <label style={labelStyle}>Admin Name</label>
              <input
                style={inputStyle}
                name="adminName"
                value={settings.adminName}
                onChange={handleChange}
                placeholder="Enter your name"
                required
              />
            </div>

            <div style={fieldStyle}>
              <label style={labelStyle}>Email Address</label>
              <input
                style={inputStyle}
                type="email"
                name="email"
                value={settings.email}
                onChange={handleChange}
                placeholder="Enter email"
                required
              />
            </div>

            <div style={fieldStyle}>
              <label style={labelStyle}>Phone Number</label>
              <input
                style={inputStyle}
                type="tel"
                name="phone"
                value={settings.phone}
                onChange={handleChange}
                placeholder="Enter phone number"
              />
            </div>
          </div>
        </div>

        <div className="dashboard-card" style={cardStyle}>
          <div style={headingStyle}>
            <div style={iconStyle("#dcfce7", "#16a34a")}>
              <Building2 size={22} />
            </div>
            <div>
              <h3 style={titleStyle}>Company Information</h3>
              <p style={descriptionStyle}>
                Update your business details.
              </p>
            </div>
          </div>

          <div style={gridStyle}>
            <div style={fieldStyle}>
              <label style={labelStyle}>Company Name</label>
              <input
                style={inputStyle}
                name="company"
                value={settings.company}
                onChange={handleChange}
                placeholder="Enter company name"
                required
              />
            </div>

            <div style={fieldStyle}>
              <label style={labelStyle}>Website</label>
              <input
                style={inputStyle}
                name="website"
                value={settings.website}
                onChange={handleChange}
                placeholder="www.example.com"
              />
            </div>

            <div style={{ ...fieldStyle, gridColumn: "1 / -1" }}>
              <label style={labelStyle}>Company Address</label>
              <textarea
                style={{ ...inputStyle, minHeight: "85px", resize: "vertical" }}
                name="address"
                value={settings.address}
                onChange={handleChange}
                placeholder="Enter company address"
              />
            </div>
          </div>
        </div>

        <div className="dashboard-card" style={cardStyle}>
          <div style={headingStyle}>
            <div style={iconStyle("#fff7ed", "#ea580c")}>
              <Bell size={22} />
            </div>
            <div>
              <h3 style={titleStyle}>Notification Settings</h3>
              <p style={descriptionStyle}>
                Choose which notifications you want to enable.
              </p>
            </div>
          </div>

          {[
            {
              name: "emailNotifications",
              title: "Email Notifications",
              description: "General email notification preference",
            },
            {
              name: "salesNotifications",
              title: "Sales Notifications",
              description: "Receive updates about sales and orders",
            },
            {
              name: "leadNotifications",
              title: "Lead Notifications",
              description: "Receive updates about new leads",
            },
            {
              name: "customerNotifications",
              title: "Customer Notifications",
              description: "Receive updates about customer activity",
            },
          ].map((item) => (
            <div key={item.name} style={notificationRow}>
              <div>
                <strong style={{ color: "#1e293b" }}>
                  {item.title}
                </strong>
                <p style={descriptionStyle}>{item.description}</p>
              </div>

              <label style={toggleLabel}>
                <input
                  type="checkbox"
                  name={item.name}
                  checked={settings[item.name]}
                  onChange={handleChange}
                  style={{ width: "18px", height: "18px" }}
                />
              </label>
            </div>
          ))}
        </div>

        <div className="dashboard-card" style={cardStyle}>
          <div style={headingStyle}>
            <div style={iconStyle("#f3e8ff", "#9333ea")}>
              <ShieldCheck size={22} />
            </div>
            <div>
              <h3 style={titleStyle}>Account Security</h3>
              <p style={descriptionStyle}>
                Keep your administrator account secure.
              </p>
            </div>
          </div>

          <p style={{ color: "#64748b", fontSize: "13px" }}>
            Your account is protected with secure authentication.
          </p>
        </div>

        <div style={{
          display: "flex",
          justifyContent: "flex-end",
          gap: "12px",
          flexWrap: "wrap",
          marginBottom: "25px",
        }}>
          <button
            type="button"
            onClick={resetSettings}
            style={resetButton}
          >
            <RotateCcw size={17} />
            Reset Settings
          </button>

          <button type="submit" style={saveButton}>
            <Save size={17} />
            Save Changes
          </button>
        </div>
      </form>
    </div>
  );
}

const cardStyle = {
  padding: "24px",
  marginBottom: "20px",
  borderRadius: "12px",
};

const headingStyle = {
  display: "flex",
  alignItems: "center",
  gap: "13px",
  marginBottom: "24px",
};

const titleStyle = {
  margin: 0,
  fontSize: "17px",
  color: "#172033",
};

const descriptionStyle = {
  margin: "5px 0 0",
  fontSize: "12px",
  color: "#64748b",
};

const iconStyle = (background, color) => ({
  width: "43px",
  height: "43px",
  borderRadius: "10px",
  background,
  color,
  display: "flex",
  alignItems: "center",
  justifyContent: "center",
});

const gridStyle = {
  display: "grid",
  gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))",
  gap: "20px",
};

const fieldStyle = {
  display: "flex",
  flexDirection: "column",
  gap: "8px",
};

const labelStyle = {
  fontSize: "13px",
  fontWeight: 600,
  color: "#334155",
};

const inputStyle = {
  width: "100%",
  boxSizing: "border-box",
  padding: "12px",
  border: "1px solid #dbe2ea",
  borderRadius: "8px",
  outline: "none",
  fontSize: "13px",
  color: "#1e293b",
};

const notificationRow = {
  display: "flex",
  alignItems: "center",
  justifyContent: "space-between",
  gap: "15px",
  padding: "15px 0",
  borderTop: "1px solid #edf0f4",
};

const toggleLabel = {
  display: "flex",
  alignItems: "center",
  cursor: "pointer",
};

const saveButton = {
  display: "flex",
  alignItems: "center",
  gap: "8px",
  padding: "12px 20px",
  background: "#2563eb",
  color: "white",
  border: "none",
  borderRadius: "8px",
  fontWeight: 600,
  cursor: "pointer",
};

const resetButton = {
  display: "flex",
  alignItems: "center",
  gap: "8px",
  padding: "12px 20px",
  background: "white",
  color: "#475569",
  border: "1px solid #dbe2ea",
  borderRadius: "8px",
  fontWeight: 600,
  cursor: "pointer",
};

export default Settings;
