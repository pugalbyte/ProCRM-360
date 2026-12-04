
import { useEffect, useMemo, useState } from "react";
import jsPDF from "jspdf";
import autoTable from "jspdf-autotable";
import * as XLSX from "xlsx";

import {
  LayoutDashboard,
  Users,
  Target,
  ShoppingCart,
  ChartNoAxesCombined,
  Settings,
  Search,
  Bell,
  Activity,
  Clock,
  Building2,
  Download,
  FileText,
  Menu,
  X,
  LogOut,
  ChevronRight,
  TrendingUp,
  IndianRupee,
  UserPlus,
  ArrowUpRight,
} from "lucide-react";

import Customers from "./pages/Customers";
import Leads from "./pages/Leads";
import Sales from "./pages/Sales";
import Analytics from "./pages/Analytics";
import ActivityLogs from "./pages/ActivityLogs";
import SettingsPage from "./pages/Settings";
import Notifications from "./pages/Notifications";
import Login from "./pages/Login";
import API from "./api";
import "./App.css";

const menuItems = [
  { name: "Dashboard", icon: LayoutDashboard },
  { name: "Customers", icon: Users },
  { name: "Leads", icon: Target },
  { name: "Sales", icon: ShoppingCart },
  { name: "Analytics", icon: ChartNoAxesCombined },
  { name: "Activity Logs", icon: Activity },
  { name: "Settings", icon: Settings },
];

const getAuthHeaders = () => ({
  Authorization: `Bearer ${localStorage.getItem("procrm-token")}`,
});

const getArray = (data) => {
  if (Array.isArray(data)) return data;
  if (Array.isArray(data?.data)) return data.data;
  if (Array.isArray(data?.customers)) return data.customers;
  if (Array.isArray(data?.leads)) return data.leads;
  if (Array.isArray(data?.sales)) return data.sales;
  return [];
};

function App() {
  const [token, setToken] = useState(
    localStorage.getItem("procrm-token")
  );

  const [user, setUser] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem("procrm-user")) || {};
    } catch {
      return {};
    }
  });

  const [activePage, setActivePage] = useState("Dashboard");
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [search, setSearch] = useState("");
  const [searchResults, setSearchResults] = useState([]);
  const [searchOpen, setSearchOpen] = useState(false);
  const [notificationsOpen, setNotificationsOpen] = useState(false);

  const [customers, setCustomers] = useState([]);
  const [leads, setLeads] = useState([]);
  const [sales, setSales] = useState([]);
  const [loading, setLoading] = useState(true);
  const [exporting, setExporting] = useState("");

  // SETTINGS
  const [companySettings, setCompanySettings] = useState(() => {
    try {
      const saved =
        JSON.parse(localStorage.getItem("procrm-settings")) || {};

      const savedUser =
        JSON.parse(localStorage.getItem("procrm-user")) || {};

      return {
        adminName:
          saved.adminName ||
          savedUser.name ||
          savedUser.username ||
          savedUser.email?.split("@")[0] ||
          "Admin",

        email: saved.email || savedUser.email || "",
        phone: saved.phone || "",
        company:
          saved.company ||
          saved.companyName ||
          "ProCRM 360",
        website: saved.website || "",
        address: saved.address || saved.location || "",

        emailNotifications: saved.emailNotifications ?? true,
        salesNotifications: saved.salesNotifications ?? true,
        leadNotifications: saved.leadNotifications ?? true,
        customerNotifications: saved.customerNotifications ?? false,
      };
    } catch {
      return {
        adminName: "Admin",
        email: "",
        phone: "",
        company: "ProCRM 360",
        website: "",
        address: "",
        emailNotifications: true,
        salesNotifications: true,
        leadNotifications: true,
        customerNotifications: false,
      };
    }
  });

  const [notifications, setNotifications] = useState(() => {
    try {
      return (
        JSON.parse(localStorage.getItem("procrm-notifications")) || []
      );
    } catch {
      return [];
    }
  });

  // DISPLAY NAME
  const displayName =
    companySettings.adminName ||
    user?.name ||
    user?.username ||
    user?.email?.split("@")[0] ||
    "User";

  const firstName = displayName.split(" ")[0];

  const companyName =
    companySettings.company ||
    companySettings.companyName ||
    "ProCRM 360";

  const companyLocation =
    companySettings.address ||
    companySettings.location ||
    "Your Workspace";

  const unreadCount = notifications.filter(
    (item) => !item.read
  ).length;

  const formatCurrency = (amount) =>
    new Intl.NumberFormat("en-IN", {
      style: "currency",
      currency: "INR",
      maximumFractionDigits: 0,
    }).format(Number(amount) || 0);

  // FETCH CRM DATA
  const fetchCRMData = async () => {
    setLoading(true);

    try {
      const headers = getAuthHeaders();

      const [customerRes, leadRes, salesRes] = await Promise.all([
        fetch(`${API}/customers`, { headers }),
        fetch(`${API}/leads`, { headers }),
        fetch(`${API}/sales`, { headers }),
      ]);

      const [customerData, leadData, salesData] = await Promise.all([
        customerRes.json(),
        leadRes.json(),
        salesRes.json(),
      ]);

      if (customerRes.ok) {
        setCustomers(getArray(customerData));
      }

      if (leadRes.ok) {
        setLeads(getArray(leadData));
      }

      if (salesRes.ok) {
        setSales(getArray(salesData));
      }
    } catch (error) {
      console.error("Unable to load CRM data:", error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (token) {
      fetchCRMData();
    }
  }, [token]);

  // SAVE SETTINGS
  useEffect(() => {
    localStorage.setItem(
      "procrm-settings",
      JSON.stringify(companySettings)
    );
  }, [companySettings]);

  // SAVE NOTIFICATIONS
  useEffect(() => {
    localStorage.setItem(
      "procrm-notifications",
      JSON.stringify(notifications)
    );
  }, [notifications]);

  // DASHBOARD CALCULATIONS
  const totalRevenue = useMemo(
    () =>
      sales.reduce(
        (total, sale) =>
          total +
          Number(sale.amount || sale.price || sale.total || 0),
        0
      ),
    [sales]
  );

  const convertedLeads = leads.filter((lead) =>
    String(lead.status || "")
      .toLowerCase()
      .includes("convert")
  ).length;

  const recentActivities = useMemo(() => {
    const items = [
      ...customers.map((item) => ({
        title: `Customer: ${
          item.name || item.customerName || "New customer"
        }`,
        type: "Customer",
        date: item.createdAt || item.updatedAt,
      })),

      ...leads.map((item) => ({
        title: `Lead: ${
          item.name || item.leadName || "New lead"
        }`,
        type: "Lead",
        date: item.createdAt || item.updatedAt,
      })),

      ...sales.map((item) => ({
        title: `Sale: ${
          item.name || item.product || item.item || "New sale"
        }`,
        type: "Sale",
        date: item.createdAt || item.updatedAt,
      })),
    ];

    return items
      .sort(
        (a, b) =>
          new Date(b.date || 0) - new Date(a.date || 0)
      )
      .slice(0, 6);
  }, [customers, leads, sales]);

  // LOGIN
  const handleLogin = (loginData) => {
    const savedToken =
      loginData?.token ||
      loginData?.accessToken;

    const savedUser =
      loginData?.user ||
      loginData?.data?.user ||
      {};

    if (savedToken) {
      localStorage.setItem("procrm-token", savedToken);
      localStorage.setItem(
        "procrm-user",
        JSON.stringify(savedUser)
      );

      setToken(savedToken);
      setUser(savedUser);

      setCompanySettings((old) => ({
        ...old,
        adminName:
          old.adminName && old.adminName !== "Admin"
            ? old.adminName
            : savedUser.name ||
              savedUser.username ||
              savedUser.email?.split("@")[0] ||
              "Admin",
        email: old.email || savedUser.email || "",
      }));
    }
  };

  // LOGOUT
  const handleLogout = () => {
    localStorage.removeItem("procrm-token");
    localStorage.removeItem("procrm-user");

    setToken(null);
    setUser({});
    setActivePage("Dashboard");
    setSearch("");
    setSearchResults([]);
    setNotificationsOpen(false);
  };

  // SETTINGS UPDATE
  const handleSettingsChange = (updatedSettings) => {
    setCompanySettings(updatedSettings);

    const updatedUser = {
      ...user,
      name: updatedSettings.adminName,
      email: updatedSettings.email || user.email,
    };

    setUser(updatedUser);

    localStorage.setItem(
      "procrm-user",
      JSON.stringify(updatedUser)
    );

    localStorage.setItem(
      "procrm-settings",
      JSON.stringify(updatedSettings)
    );
  };

  // EXCEL EXPORT - PROFESSIONAL REPORT
  const exportExcel = async () => {
    setExporting("excel");

    try {
      const workbook = XLSX.utils.book_new();

      const reportDate = new Date().toLocaleDateString("en-IN");

      const formatDate = (date) => {
        if (!date) return "-";

        const parsedDate = new Date(date);

        return Number.isNaN(parsedDate.getTime())
          ? "-"
          : parsedDate.toLocaleDateString("en-IN");
      };

      const createReportSheet = (
        title,
        headers,
        rows,
        sheetName
      ) => {
        const data = [
          [title],
          [`Company: ${companyName}`],
          [`Generated on: ${reportDate}`],
          [],
          headers,
          ...rows,
        ];

        const worksheet = XLSX.utils.aoa_to_sheet(data);

        worksheet["!merges"] = [
          {
            s: { r: 0, c: 0 },
            e: { r: 0, c: headers.length - 1 },
          },
          {
            s: { r: 1, c: 0 },
            e: { r: 1, c: headers.length - 1 },
          },
          {
            s: { r: 2, c: 0 },
            e: { r: 2, c: headers.length - 1 },
          },
        ];

        worksheet["!cols"] = headers.map((header, index) => {
          const values = rows.map((row) =>
            String(row[index] ?? "")
          );

          const maxLength = Math.max(
            header.length,
            ...values.map((value) => value.length)
          );

          return {
            wch: Math.min(Math.max(maxLength + 4, 15), 35),
          };
        });

        if (rows.length > 0) {
          worksheet["!autofilter"] = {
            ref: `A5:${XLSX.utils.encode_col(headers.length - 1)}${5 + rows.length}`,
          };
        }

        XLSX.utils.book_append_sheet(
          workbook,
          worksheet,
          sheetName
        );
      };

      // CUSTOMERS REPORT
      createReportSheet(
        "ProCRM 360 - Customers Report",
        [
          "Customer Name",
          "Email Address",
          "Phone Number",
          "Company",
          "Status",
          "Created Date",
        ],
        customers.map((item) => [
          item.name || item.customerName || "-",
          item.email || "-",
          item.phone || item.mobile || "-",
          item.company || "-",
          item.status || "-",
          formatDate(item.createdAt),
        ]),
        "Customers Report"
      );

      // LEADS REPORT
      createReportSheet(
        "ProCRM 360 - Leads Report",
        [
          "Lead Name",
          "Email Address",
          "Phone Number",
          "Company",
          "Source",
          "Status",
          "Created Date",
        ],
        leads.map((item) => [
          item.name || item.leadName || "-",
          item.email || "-",
          item.phone || item.mobile || "-",
          item.company || "-",
          item.source || "-",
          item.status || "-",
          formatDate(item.createdAt),
        ]),
        "Leads Report"
      );

      // SALES REPORT
      createReportSheet(
        "ProCRM 360 - Sales Report",
        [
          "Product / Service",
          "Customer",
          "Amount (INR)",
          "Status",
          "Sale Date",
        ],
        sales.map((item) => [
          item.name || item.product || item.item || "-",
          item.customerName || item.customer || "-",
          Number(item.amount || item.price || item.total || 0),
          item.status || item.paymentStatus || "-",
          formatDate(item.date || item.createdAt),
        ]),
        "Sales Report"
      );

      XLSX.writeFile(
        workbook,
        "ProCRM-360-Professional-Report.xlsx"
      );

    } catch (error) {
      console.error("Excel export failed:", error);
      alert("Excel export failed. Please try again.");
    } finally {
      setExporting("");
    }
  };

  // PDF EXPORT
  const exportPDF = () => {
    setExporting("pdf");

    try {
      const doc = new jsPDF();

      doc.setFontSize(20);
      doc.text("ProCRM-360 Business Report", 14, 20);

      doc.setFontSize(10);
      doc.text(
        `${companyName} | ${new Date().toLocaleDateString()}`,
        14,
        28
      );

      doc.setFontSize(11);
      doc.text(
        `Total Customers: ${customers.length}`,
        14,
        40
      );
      doc.text(`Total Leads: ${leads.length}`, 14, 47);
      doc.text(`Total Sales: ${sales.length}`, 14, 54);
      doc.text(
        `Total Revenue: ${formatCurrency(totalRevenue)}`,
        14,
        61
      );

      autoTable(doc, {
        startY: 70,
        head: [["Customer Name", "Email", "Phone"]],
        body: customers.map((item) => [
          item.name || item.customerName || "-",
          item.email || "-",
          item.phone || item.mobile || "-",
        ]),
      });

      autoTable(doc, {
        head: [["Lead Name", "Email", "Status"]],
        body: leads.map((item) => [
          item.name || item.leadName || "-",
          item.email || "-",
          item.status || "-",
        ]),
      });

      autoTable(doc, {
        head: [["Product", "Amount", "Date"]],
        body: sales.map((item) => [
          item.name || item.product || item.item || "-",
          item.amount || item.price || item.total || 0,
          item.date
            ? new Date(item.date).toLocaleDateString()
            : "-",
        ]),
      });

      doc.save("ProCRM-360-Report.pdf");

    } catch (error) {
      console.error("PDF export failed:", error);
      alert("PDF export failed. Please try again.");
    } finally {
      setExporting("");
    }
  };

  // GLOBAL SEARCH
  useEffect(() => {
    if (!search.trim() || !token) {
      setSearchResults([]);
      return;
    }

    const query = search.toLowerCase();

    const results = [
      ...customers.map((item) => ({
        name: item.name || item.customerName || "Customer",
        type: "Customers",
      })),

      ...leads.map((item) => ({
        name: item.name || item.leadName || "Lead",
        type: "Leads",
      })),

      ...sales.map((item) => ({
        name:
          item.name ||
          item.product ||
          item.item ||
          "Sale",
        type: "Sales",
      })),
    ].filter((item) =>
      item.name.toLowerCase().includes(query)
    );

    setSearchResults(results.slice(0, 7));
  }, [search, customers, leads, sales, token]);

  const openSearchResult = (page) => {
    setActivePage(page);
    setSearch("");
    setSearchOpen(false);
    setSidebarOpen(false);
  };

  // PAGE ROUTING
  const renderPage = () => {
    switch (activePage) {
      case "Customers":
        return <Customers />;

      case "Leads":
        return <Leads />;

      case "Sales":
        return <Sales />;

      case "Analytics":
        return <Analytics />;

      case "Activity Logs":
        return <ActivityLogs />;

      case "Settings":
        return (
          <SettingsPage
            onSettingsChange={handleSettingsChange}
          />
        );

      case "Notifications":
        return <Notifications />;

      default:
        return (
          <div className="dashboard-page">

            <div className="dashboard-welcome">
              <div>
                <span className="welcome-label">
                  BUSINESS OVERVIEW
                </span>

                <h1>Welcome back, {firstName} 👋</h1>

                <p>
                  Here's what's happening with your business today.
                </p>
              </div>

              <div className="welcome-company">
                <Building2 size={20} />

                <div>
                  <strong>{companyName}</strong>
                  <span>{companyLocation}</span>
                </div>
              </div>
            </div>

            <div className="dashboard-section-heading">
              <div>
                <h2>Business Overview</h2>
                <p>Monitor your business performance</p>
              </div>

              <span className="live-status">
                <span></span> Live overview
              </span>
            </div>

            <div className="dashboard-stats">

              <div className="dashboard-stat-card">
                <div className="stat-top">
                  <span className="stat-icon purple">
                    <Users size={21} />
                  </span>

                  <span className="stat-trend">
                    <ArrowUpRight size={15} /> Customers
                  </span>
                </div>

                <p>Total Customers</p>
                <h2>{loading ? "..." : customers.length}</h2>

                <span className="stat-description">
                  Customers in your CRM
                </span>
              </div>

              <div className="dashboard-stat-card">
                <div className="stat-top">
                  <span className="stat-icon orange">
                    <Target size={21} />
                  </span>

                  <span className="stat-trend">
                    <ArrowUpRight size={15} /> Leads
                  </span>
                </div>

                <p>Total Leads</p>
                <h2>{loading ? "..." : leads.length}</h2>

                <span className="stat-description">
                  Potential business opportunities
                </span>
              </div>

              <div className="dashboard-stat-card">
                <div className="stat-top">
                  <span className="stat-icon green">
                    <ShoppingCart size={21} />
                  </span>

                  <span className="stat-trend">
                    <ArrowUpRight size={15} /> Sales
                  </span>
                </div>

                <p>Total Sales</p>
                <h2>{loading ? "..." : sales.length}</h2>

                <span className="stat-description">
                  Recorded transactions
                </span>
              </div>

              <div className="dashboard-stat-card">
                <div className="stat-top">
                  <span className="stat-icon blue">
                    <IndianRupee size={21} />
                  </span>

                  <span className="stat-trend">
                    <TrendingUp size={15} /> Revenue
                  </span>
                </div>

                <p>Total Revenue</p>

                <h2 className="revenue-value">
                  {loading ? "..." : formatCurrency(totalRevenue)}
                </h2>

                <span className="stat-description">
                  Revenue from recorded sales
                </span>
              </div>

            </div>

            <div className="dashboard-content-grid">

              <div className="dashboard-panel activity-panel">
                <div className="panel-heading">
                  <div>
                    <h3>Recent Activity</h3>
                    <p>Your latest CRM updates</p>
                  </div>

                  <button
                    className="text-action"
                    onClick={() => setActivePage("Activity Logs")}
                  >
                    View all <ChevronRight size={16} />
                  </button>
                </div>

                {loading ? (
                  <p className="empty-message">
                    Loading activities...
                  </p>
                ) : recentActivities.length === 0 ? (
                  <div className="empty-state">
                    <Activity size={28} />
                    <strong>No activity yet</strong>
                    <p>Your recent updates will appear here.</p>
                  </div>
                ) : (
                  <div className="activity-list">
                    {recentActivities.map((item, index) => (
                      <div className="activity-row" key={index}>
                        <span className="activity-icon">
                          {item.type === "Customer" ? (
                            <Users size={17} />
                          ) : item.type === "Lead" ? (
                            <Target size={17} />
                          ) : (
                            <ShoppingCart size={17} />
                          )}
                        </span>

                        <div className="activity-details">
                          <strong>{item.title}</strong>
                          <span>{item.type}</span>
                        </div>

                        <span className="activity-date">
                          <Clock size={13} />

                          {item.date
                            ? new Date(item.date).toLocaleDateString()
                            : "Recently"}
                        </span>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              <div className="dashboard-panel quick-panel">
                <div className="panel-heading">
                  <div>
                    <h3>Quick Actions</h3>
                    <p>Manage your workspace</p>
                  </div>
                </div>

                <button
                  className="quick-action"
                  onClick={() => setActivePage("Customers")}
                >
                  <span className="quick-icon purple">
                    <UserPlus size={19} />
                  </span>

                  <span>
                    <strong>Manage Customers</strong>
                    <small>View and manage customers</small>
                  </span>

                  <ChevronRight size={17} />
                </button>

                <button
                  className="quick-action"
                  onClick={() => setActivePage("Leads")}
                >
                  <span className="quick-icon orange">
                    <Target size={19} />
                  </span>

                  <span>
                    <strong>Manage Leads</strong>
                    <small>Track your opportunities</small>
                  </span>

                  <ChevronRight size={17} />
                </button>

                <button
                  className="quick-action"
                  onClick={() => setActivePage("Sales")}
                >
                  <span className="quick-icon green">
                    <ShoppingCart size={19} />
                  </span>

                  <span>
                    <strong>Manage Sales</strong>
                    <small>Review sales records</small>
                  </span>

                  <ChevronRight size={17} />
                </button>

                <button
                  className="quick-action"
                  onClick={() => setActivePage("Analytics")}
                >
                  <span className="quick-icon blue">
                    <ChartNoAxesCombined size={19} />
                  </span>

                  <span>
                    <strong>View Analytics</strong>
                    <small>Explore business insights</small>
                  </span>

                  <ChevronRight size={17} />
                </button>
              </div>

            </div>

            <div className="dashboard-footer">
              <span>© 2026 ProCRM-360</span>
              <span>Smart business management workspace</span>
            </div>

          </div>
        );
    }
  };

  if (!token) {
    return <Login onLogin={handleLogin} />;
  }

  return (
    <div className="app-container">

      {sidebarOpen && (
        <div
          className="sidebar-overlay"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      {/* SIDEBAR */}
      <aside className={`sidebar ${sidebarOpen ? "sidebar-open" : ""}`}>

        <div className="sidebar-brand">
          <div className="brand-logo">
            <ChartNoAxesCombined size={24} />
          </div>

          <div className="brand-text">
            <strong>ProCRM<span>-360</span></strong>
            <small>BUSINESS MANAGEMENT</small>
          </div>

          <button
            className="sidebar-close"
            onClick={() => setSidebarOpen(false)}
          >
            <X size={20} />
          </button>
        </div>

        <div className="sidebar-workspace">
          <div className="workspace-icon">
            <Building2 size={19} />
          </div>

          <div>
            <strong>{companyName}</strong>
            <span>Workspace</span>
          </div>
        </div>

        <div className="sidebar-menu-label">
          WORKSPACE
        </div>

        <nav className="sidebar-nav">
          {menuItems.map((item) => {
            const Icon = item.icon;

            return (
              <button
                key={item.name}
                className={`nav-item ${
                  activePage === item.name ? "active" : ""
                }`}
                onClick={() => {
                  setActivePage(item.name);
                  setSidebarOpen(false);
                }}
              >
                <Icon size={19} />
                <span>{item.name}</span>

                {activePage === item.name && (
                  <ChevronRight
                    size={16}
                    className="nav-arrow"
                  />
                )}
              </button>
            );
          })}
        </nav>

        {/* SIDEBAR USER */}
        <div className="sidebar-bottom">
          <div className="sidebar-user">
            <div className="user-avatar">
              {displayName.charAt(0).toUpperCase()}
            </div>

            <div className="user-info">
              <strong>{displayName}</strong>
              <span>{user?.role || "CRM User"}</span>
            </div>
          </div>

          <button
            className="logout-button"
            onClick={handleLogout}
          >
            <LogOut size={18} />
            <span>Sign out</span>
          </button>
        </div>

      </aside>

      {/* MAIN CONTENT */}
      <main className="main-content">

        {/* TOPBAR */}
        <header className="topbar">

          <div className="topbar-left">
            <button
              className="mobile-menu-button"
              onClick={() => setSidebarOpen(true)}
            >
              <Menu size={22} />
            </button>

            <div className="breadcrumb">
              <span>Workspace</span>
              <ChevronRight size={15} />
              <strong>{activePage}</strong>
            </div>
          </div>

          <div className="topbar-right">

            {/* GLOBAL SEARCH */}
            <div className="global-search">
              <Search size={18} />

              <input
                type="text"
                placeholder="Search customers, leads, sales..."
                value={search}
                onFocus={() => setSearchOpen(true)}
                onChange={(event) => {
                  setSearch(event.target.value);
                  setSearchOpen(true);
                }}
              />

              {search && (
                <button
                  className="search-clear"
                  onClick={() => setSearch("")}
                >
                  <X size={15} />
                </button>
              )}

              {searchOpen && search.trim() && (
                <div className="search-dropdown">
                  {searchResults.length === 0 ? (
                    <p>No matching records found</p>
                  ) : (
                    searchResults.map((result, index) => (
                      <button
                        key={`${result.type}-${index}`}
                        onClick={() =>
                          openSearchResult(result.type)
                        }
                      >
                        <Search size={15} />
                        <span>{result.name}</span>
                        <small>{result.type}</small>
                      </button>
                    ))
                  )}
                </div>
              )}
            </div>

            {/* NOTIFICATIONS */}
            <button
              className="topbar-icon-button notification-button"
              onClick={() => {
                setNotificationsOpen(!notificationsOpen);
                setSearchOpen(false);
              }}
              title="Notifications"
            >
              <Bell size={20} />

              {unreadCount > 0 && (
                <span className="notification-dot">
                  {unreadCount}
                </span>
              )}
            </button>

            {/* PROFILE */}
            <div className="topbar-profile">
              <div className="profile-avatar">
                {displayName.charAt(0).toUpperCase()}
              </div>

              <div className="profile-details">
                <strong>{displayName}</strong>
                <span>{user?.role || "CRM User"}</span>
              </div>
            </div>

            {/* EXPORT BUTTONS */}
            <button
              className="export-button excel-button"
              onClick={exportExcel}
              disabled={!!exporting}
            >
              <Download size={16} />
              {exporting === "excel" ? "Exporting..." : "Excel"}
            </button>

            <button
              className="export-button pdf-button"
              onClick={exportPDF}
              disabled={!!exporting}
            >
              <FileText size={16} />
              {exporting === "pdf" ? "Exporting..." : "PDF"}
            </button>

          </div>

          {/* NOTIFICATION DROPDOWN */}
          {notificationsOpen && (
            <div className="notification-dropdown">

              <div className="notification-heading">
                <strong>Notifications</strong>

                <button
                  onClick={() => setNotificationsOpen(false)}
                >
                  <X size={17} />
                </button>
              </div>

              {notifications.length === 0 ? (
                <p className="notification-empty">
                  You're all caught up!
                </p>
              ) : (
                notifications.map((item, index) => (
                  <button
                    className="notification-item"
                    key={item.id || index}
                    onClick={() => {
                      setNotifications((old) =>
                        old.map((notification, i) =>
                          i === index
                            ? { ...notification, read: true }
                            : notification
                        )
                      );
                    }}
                  >
                    <span>
                      {item.message ||
                        item.title ||
                        "New notification"}
                    </span>

                    {!item.read && <i />}
                  </button>
                ))
              )}

            </div>
          )}

        </header>

        {/* PAGE CONTENT */}
        <div
          className="page-content"
          onClick={() => {
            if (searchOpen) {
              setSearchOpen(false);
            }
          }}
        >
          {renderPage()}
        </div>

      </main>
    </div>
  );
}

export default App;
