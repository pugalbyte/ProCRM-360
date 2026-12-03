
import jsPDF from "jspdf";
import autoTable from "jspdf-autotable";
import * as XLSX from "xlsx";
import { useState, useEffect } from "react";

import {
  LayoutDashboard,
  Users,
  Target,
  ShoppingCart,
  ChartNoAxesCombined,
  Settings,
  Search,
  Bell,
  TrendingUp,
  IndianRupee,
  UserPlus,
  ArrowUpRight,
  Menu,
  X,
  Activity,
  Clock,
  Globe,
  MapPin,
  Building2,
  Download,
  FileText,
} from "lucide-react";

import Customers from "./pages/Customers";
import Leads from "./pages/Leads";
import Sales from "./pages/Sales";
import Analytics from "./pages/Analytics";
import SettingsPage from "./pages/Settings";
import Notifications from "./pages/Notifications";
import Login from "./pages/Login";

import "./App.css";

function App() {
  // AUTHENTICATION

  const [token, setToken] = useState(
    () => localStorage.getItem("procrm-token") || ""
  );

  const [loggedInUser, setLoggedInUser] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem("procrm-user") || "null");
    } catch {
      return null;
    }
  });

  const [activePage, setActivePage] = useState("Dashboard");

  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [notificationsOpen, setNotificationsOpen] = useState(false);
  const [notifications, setNotifications] = useState([]);

  const [searchQuery, setSearchQuery] = useState("");
  const [searchResults, setSearchResults] = useState([]);
  const [searchOpen, setSearchOpen] = useState(false);
  const [searchLoading, setSearchLoading] = useState(false);

  const [exportLoading, setExportLoading] = useState(false);
  const [pdfLoading, setPdfLoading] = useState(false);

  // COMPANY AND ADMIN SETTINGS

  const [companySettings, setCompanySettings] = useState(() => {
    const defaultSettings = {
      adminName: "Admin",
      email: "admin@procrm360.com",
      company: "Nexora Technologies",
      website: "",
      address: "Coimbatore, Tamil Nadu, India",
    };

    try {
      const savedSettings = localStorage.getItem("procrm-settings");

      return savedSettings
        ? { ...defaultSettings, ...JSON.parse(savedSettings) }
        : defaultSettings;
    } catch {
      return defaultSettings;
    }
  });

  const [dashboardData, setDashboardData] = useState({
    customers: 0,
    leads: 0,
    sales: 0,
    growth: 0,
  });

  const [dashboardLoading, setDashboardLoading] = useState(true);
  const [recentActivities, setRecentActivities] = useState([]);

  const unreadCount = notifications.filter(
    (item) => !item.read
  ).length;

  // LOGIN

  function handleLogin(data) {
    if (!data?.token) {
      alert("Login failed. Please try again.");
      return;
    }

    localStorage.setItem("procrm-token", data.token);
    localStorage.setItem("procrm-user", JSON.stringify(data.user || {}));

    setToken(data.token);
    setLoggedInUser(data.user || null);
    setActivePage("Dashboard");
  }

  // LOGOUT

  function handleLogout() {
    localStorage.removeItem("procrm-token");
    localStorage.removeItem("procrm-user");

    setToken("");
    setLoggedInUser(null);
    setActivePage("Dashboard");

    setNotifications([]);
    setSearchQuery("");
    setSearchResults([]);
    setSearchOpen(false);
  }

  // AUTHORIZATION HEADERS

  function getAuthHeaders() {
    return {
      Authorization: `Bearer ${token}`,
    };
  }

  // LOAD SETTINGS

  useEffect(() => {
    function loadSettings() {
      try {
        const savedSettings = localStorage.getItem("procrm-settings");

        if (savedSettings) {
          setCompanySettings((previous) => ({
            ...previous,
            ...JSON.parse(savedSettings),
          }));
        }
      } catch (error) {
        console.error("Unable to load company settings:", error);
      }
    }

    loadSettings();

    window.addEventListener("focus", loadSettings);

    return () => {
      window.removeEventListener("focus", loadSettings);
    };
  }, [activePage]);

  // TIME LABEL

  function getTimeLabel(dateValue) {
    if (!dateValue) return "Recently";

    const date = new Date(dateValue);

    if (Number.isNaN(date.getTime())) return "Recently";

    const now = new Date();

    const today = new Date(
      now.getFullYear(),
      now.getMonth(),
      now.getDate()
    );

    const activityDate = new Date(
      date.getFullYear(),
      date.getMonth(),
      date.getDate()
    );

    const difference = Math.floor(
      (today - activityDate) / (1000 * 60 * 60 * 24)
    );

    if (difference === 0) return "Today";
    if (difference === 1) return "Yesterday";

    return date.toLocaleDateString("en-IN", {
      day: "numeric",
      month: "short",
      year: "numeric",
    });
  }

  // MARK NOTIFICATIONS AS READ

  function markNotificationRead(id) {
    setNotifications((previous) => {
      const updated = previous.map((item) => {
        if (!id || item.id === id) {
          return { ...item, read: true };
        }

        return item;
      });

      const readIds = updated
        .filter((item) => item.read)
        .map((item) => item.id);

      localStorage.setItem(
        "procrm-read-notifications",
        JSON.stringify(readIds)
      );

      return updated;
    });
  }

  // NOTIFICATION NAVIGATION

  function handleNotificationNavigate(type) {
    const pages = {
      customer: "Customers",
      lead: "Leads",
      sale: "Sales",
    };

    setActivePage(pages[type] || "Dashboard");
    setSidebarOpen(false);
    setNotificationsOpen(false);
  }

  // SEARCH NAVIGATION

  function handleSearchNavigate(page) {
    setActivePage(page);
    setSearchQuery("");
    setSearchResults([]);
    setSearchOpen(false);
    setSidebarOpen(false);
  }

  // GET CRM DATA

  async function getCRMData() {
    const headers = getAuthHeaders();

    const [customerRes, leadRes, salesRes] = await Promise.all([
      fetch("http://localhost:5000/api/customers", { headers }),
      fetch("http://localhost:5000/api/leads", { headers }),
      fetch("http://localhost:5000/api/sales", { headers }),
    ]);

    if (!customerRes.ok || !leadRes.ok || !salesRes.ok) {
      throw new Error("Unable to fetch CRM data. Please login again.");
    }

    return Promise.all([
      customerRes.json(),
      leadRes.json(),
      salesRes.json(),
    ]);
  }

  // EXCEL EXPORT

  async function exportCRMReport() {
    try {
      setExportLoading(true);

      const [customers, leads, sales] = await getCRMData();

      const workbook = XLSX.utils.book_new();

      const customerData = customers.map(
        ({ _id, __v, ...item }) => item
      );

      const leadData = leads.map(
        ({ _id, __v, ...item }) => item
      );

      const salesData = sales.map(
        ({ _id, __v, ...item }) => item
      );

      const customerSheet = XLSX.utils.json_to_sheet(customerData);
      const leadSheet = XLSX.utils.json_to_sheet(leadData);
      const salesSheet = XLSX.utils.json_to_sheet(salesData);

      function autoFitColumns(sheet, data) {
        const columns = Object.keys(data[0] || {});

        sheet["!cols"] = columns.map((key) => {
          const maxLength = Math.max(
            key.length,
            ...data.map((row) => String(row[key] ?? "").length)
          );

          return {
            wch: Math.min(maxLength + 3, 40),
          };
        });
      }

      autoFitColumns(customerSheet, customerData);
      autoFitColumns(leadSheet, leadData);
      autoFitColumns(salesSheet, salesData);

      XLSX.utils.book_append_sheet(workbook, customerSheet, "Customers");
      XLSX.utils.book_append_sheet(workbook, leadSheet, "Leads");
      XLSX.utils.book_append_sheet(workbook, salesSheet, "Sales");

      XLSX.writeFile(workbook, "ProCRM-360-Report.xlsx");

      alert("Excel report downloaded successfully!");
    } catch (error) {
      console.error("Excel Export Error:", error);
      alert("Unable to export Excel report. Please try again.");
    } finally {
      setExportLoading(false);
    }
  }

  // PDF EXPORT

  async function exportPDFReport() {
    try {
      setPdfLoading(true);

      const [customers, leads, sales] = await getCRMData();

      const doc = new jsPDF();

      const companyName =
        companySettings.company || "Nexora Technologies";

      const completedSales = sales.filter(
        (sale) => sale.status === "Completed"
      );

      const totalRevenue = completedSales.reduce(
        (total, sale) => total + Number(sale.amount || 0),
        0
      );

      doc.setFillColor(30, 64, 175);
      doc.rect(0, 0, 210, 42, "F");

      doc.setTextColor(255, 255, 255);
      doc.setFontSize(21);
      doc.text("ProCRM 360", 14, 18);

      doc.setFontSize(11);
      doc.text("Business Management Report", 14, 27);
      doc.text(companyName, 14, 35);

      doc.setTextColor(40, 40, 40);
      doc.setFontSize(10);

      doc.text(
        `Generated: ${new Date().toLocaleDateString("en-IN")}`,
        14,
        52
      );

      doc.setFontSize(14);
      doc.text("Business Summary", 14, 65);

      doc.setFontSize(11);

      doc.text(`Total Customers: ${customers.length}`, 14, 76);
      doc.text(`Total Leads: ${leads.length}`, 14, 85);
      doc.text(`Total Sales: ${sales.length}`, 14, 94);

      doc.text(
        `Completed Revenue: Rs. ${totalRevenue.toLocaleString("en-IN")}`,
        14,
        103
      );

      autoTable(doc, {
        startY: 115,
        head: [["Name", "Email", "Phone", "Company", "Status"]],
        body: customers.map((customer) => [
          customer.name || "",
          customer.email || "",
          customer.phone || "",
          customer.company || "",
          customer.status || "",
        ]),
        headStyles: {
          fillColor: [37, 99, 235],
        },
        styles: {
          fontSize: 8,
        },
      });

      autoTable(doc, {
        head: [["Name", "Email", "Company", "Source", "Status"]],
        body: leads.map((lead) => [
          lead.name || "",
          lead.email || "",
          lead.company || "",
          lead.source || "",
          lead.status || "",
        ]),
        headStyles: {
          fillColor: [16, 140, 100],
        },
        styles: {
          fontSize: 8,
        },
      });

      autoTable(doc, {
        head: [["Customer", "Product", "Amount", "Date", "Status"]],
        body: sales.map((sale) => [
          sale.customer || "",
          sale.product || "",
          `Rs. ${Number(sale.amount || 0).toLocaleString("en-IN")}`,
          sale.date || "",
          sale.status || "",
        ]),
        headStyles: {
          fillColor: [124, 58, 237],
        },
        styles: {
          fontSize: 8,
        },
      });

      const pageCount = doc.internal.getNumberOfPages();

      for (let i = 1; i <= pageCount; i++) {
        doc.setPage(i);
        doc.setFontSize(9);
        doc.setTextColor(120, 120, 120);

        doc.text(
          `ProCRM 360 | Page ${i} of ${pageCount}`,
          105,
          290,
          { align: "center" }
        );
      }

      doc.save("ProCRM-360-Report.pdf");

      alert("PDF report downloaded successfully!");
    } catch (error) {
      console.error("PDF Export Error:", error);
      alert("Unable to export PDF report. Please try again.");
    } finally {
      setPdfLoading(false);
    }
  }

  // DASHBOARD DATA

  useEffect(() => {
    async function fetchDashboardData() {
      if (!token) {
        setDashboardLoading(false);
        return;
      }

      try {
        setDashboardLoading(true);

        const [customers, leads, sales] = await getCRMData();

        const completedSales = sales.filter(
          (sale) => sale.status === "Completed"
        );

        const totalRevenue = completedSales.reduce(
          (total, sale) => total + Number(sale.amount || 0),
          0
        );

        const now = new Date();

        const currentMonthSales = completedSales
          .filter((sale) => {
            const date = new Date(`${sale.date}T00:00:00`);

            return (
              date.getMonth() === now.getMonth() &&
              date.getFullYear() === now.getFullYear()
            );
          })
          .reduce(
            (total, sale) => total + Number(sale.amount || 0),
            0
          );

        const previousMonthDate = new Date(
          now.getFullYear(),
          now.getMonth() - 1,
          1
        );

        const previousMonthSales = completedSales
          .filter((sale) => {
            const date = new Date(`${sale.date}T00:00:00`);

            return (
              date.getMonth() === previousMonthDate.getMonth() &&
              date.getFullYear() === previousMonthDate.getFullYear()
            );
          })
          .reduce(
            (total, sale) => total + Number(sale.amount || 0),
            0
          );

        const growth =
          previousMonthSales > 0
            ? ((currentMonthSales - previousMonthSales) /
                previousMonthSales) *
              100
            : currentMonthSales > 0
              ? 100
              : 0;

        setDashboardData({
          customers: customers.length,
          leads: leads.length,
          sales: totalRevenue,
          growth,
        });

        // RECENT ACTIVITIES

        const customerActivities = customers.map((customer) => ({
          id: `customer-${customer._id}`,
          title: "New customer added",
          description: `${customer.name} was added as a customer.`,
          date: customer.createdAt,
          color: "blue-dot",
        }));

        const leadActivities = leads.map((lead) => ({
          id: `lead-${lead._id}`,
          title:
            lead.status === "Converted"
              ? "Lead converted"
              : "New lead created",
          description: `${lead.name} - ${lead.status || "New"}`,
          date: lead.createdAt,
          color: "green-dot",
        }));

        const salesActivities = sales.map((sale) => ({
          id: `sale-${sale._id}`,
          title: "New sales transaction",
          description: `${sale.product} - ₹${Number(
            sale.amount || 0
          ).toLocaleString("en-IN")} (${sale.status})`,
          date: sale.createdAt || sale.date,
          color: "purple-dot",
        }));

        const allActivities = [
          ...customerActivities,
          ...leadActivities,
          ...salesActivities,
        ];

        allActivities.sort((a, b) => {
          return new Date(b.date || 0) - new Date(a.date || 0);
        });

        setRecentActivities(allActivities.slice(0, 5));

        // NOTIFICATIONS

        const savedReadIds = JSON.parse(
          localStorage.getItem("procrm-read-notifications") || "[]"
        );

        const customerNotifications = customers.map((customer) => ({
          id: `customer-${customer._id}`,
          type: "customer",
          title: "New customer added",
          message: `${customer.name} was added as a customer.`,
          time: getTimeLabel(customer.createdAt),
          date: customer.createdAt,
        }));

        const leadNotifications = leads.map((lead) => ({
          id: `lead-${lead._id}`,
          type: "lead",
          title:
            lead.status === "Converted"
              ? "Lead converted"
              : "New lead created",
          message: `${lead.name} - ${lead.status || "New"}`,
          time: getTimeLabel(lead.createdAt),
          date: lead.createdAt,
        }));

        const salesNotifications = sales.map((sale) => ({
          id: `sale-${sale._id}`,
          type: "sale",
          title: "New sales transaction",
          message: `${sale.product} - ₹${Number(
            sale.amount || 0
          ).toLocaleString("en-IN")} (${sale.status})`,
          time: getTimeLabel(sale.createdAt || sale.date),
          date: sale.createdAt || sale.date,
        }));

        const allNotifications = [
          ...customerNotifications,
          ...leadNotifications,
          ...salesNotifications,
        ];

        allNotifications.sort((a, b) => {
          return new Date(b.date || 0) - new Date(a.date || 0);
        });

        setNotifications(
          allNotifications.map((item) => ({
            ...item,
            read: savedReadIds.includes(item.id),
          }))
        );
      } catch (error) {
        console.error("Dashboard data error:", error);
      } finally {
        setDashboardLoading(false);
      }
    }

    fetchDashboardData();
  }, [token]);

  // GLOBAL SEARCH

  useEffect(() => {
    let cancelled = false;

    async function searchCRM() {
      const query = searchQuery.trim().toLowerCase();

      if (!token || query.length < 2) {
        setSearchResults([]);
        setSearchOpen(false);
        setSearchLoading(false);
        return;
      }

      try {
        setSearchLoading(true);

        const headers = getAuthHeaders();

        const [customerRes, leadRes, salesRes] = await Promise.all([
          fetch("http://localhost:5000/api/customers", { headers }),
          fetch("http://localhost:5000/api/leads", { headers }),
          fetch("http://localhost:5000/api/sales", { headers }),
        ]);

        if (!customerRes.ok || !leadRes.ok || !salesRes.ok) {
          throw new Error("Unable to search CRM records");
        }

        const [customers, leads, sales] = await Promise.all([
          customerRes.json(),
          leadRes.json(),
          salesRes.json(),
        ]);

        if (cancelled) return;

        const customerResults = customers
          .filter((item) =>
            [item.name, item.email, item.company, item.phone].some(
              (value) =>
                String(value || "").toLowerCase().includes(query)
            )
          )
          .map((item) => ({
            id: item._id,
            title: item.name,
            detail: item.company || item.email || "Customer",
            type: "Customer",
            page: "Customers",
          }));

        const leadResults = leads
          .filter((item) =>
            [item.name, item.email, item.company, item.phone].some(
              (value) =>
                String(value || "").toLowerCase().includes(query)
            )
          )
          .map((item) => ({
            id: item._id,
            title: item.name,
            detail: item.company || item.email || "Lead",
            type: "Lead",
            page: "Leads",
          }));

        const salesResults = sales
          .filter((item) =>
            [
              item.product,
              item.customer,
              item.status,
              item.amount,
            ].some((value) =>
              String(value || "").toLowerCase().includes(query)
            )
          )
          .map((item) => ({
            id: item._id,
            title: item.product,
            detail: `₹${Number(item.amount || 0).toLocaleString(
              "en-IN"
            )} • ${item.status}`,
            type: "Sale",
            page: "Sales",
          }));

        if (!cancelled) {
          setSearchResults([
            ...customerResults,
            ...leadResults,
            ...salesResults,
          ]);

          setSearchOpen(true);
        }
      } catch (error) {
        if (!cancelled) {
          console.error("Global search error:", error);
          setSearchResults([]);
          setSearchOpen(true);
        }
      } finally {
        if (!cancelled) {
          setSearchLoading(false);
        }
      }
    }

    searchCRM();

    return () => {
      cancelled = true;
    };
  }, [searchQuery, token]);

  // SIDEBAR MENU

  const menuItems = [
    { name: "Dashboard", icon: LayoutDashboard },
    { name: "Customers", icon: Users },
    { name: "Leads", icon: Target },
    { name: "Sales", icon: ShoppingCart },
    { name: "Analytics", icon: ChartNoAxesCombined },
    { name: "Settings", icon: Settings },
  ];

  // DASHBOARD STATS

  const stats = [
    {
      title: "Total Customers",
      value: dashboardLoading
        ? "Loading..."
        : dashboardData.customers.toLocaleString("en-IN"),
      description: "Actual customer records",
      icon: Users,
      color: "blue",
    },
    {
      title: "Total Leads",
      value: dashboardLoading
        ? "Loading..."
        : dashboardData.leads.toLocaleString("en-IN"),
      description: "Actual lead records",
      icon: Target,
      color: "purple",
    },
    {
      title: "Total Sales",
      value: dashboardLoading
        ? "Loading..."
        : `₹${dashboardData.sales.toLocaleString("en-IN")}`,
      description: "Completed sales revenue",
      icon: ShoppingCart,
      color: "green",
    },
    {
      title: "Growth",
      value: dashboardLoading
        ? "Loading..."
        : `${dashboardData.growth >= 0 ? "+" : ""}${dashboardData.growth.toFixed(1)}%`,
      description: "Compared with previous month",
      icon: TrendingUp,
      color: "orange",
    },
  ];

  // PAGE RENDER

  function renderPage() {
    switch (activePage) {
      case "Customers":
        return <Customers />;

      case "Leads":
        return <Leads />;

      case "Sales":
        return <Sales />;

      case "Analytics":
        return <Analytics />;

      case "Settings":
        return (
          <SettingsPage
            onSettingsChange={setCompanySettings}
          />
        );

      default:
        return (
          <div className="page-content">
            <div className="welcome-section">
              <h1>
                Welcome to {companySettings.company || "ProCRM 360"} 👋
              </h1>

              <p>
                Manage your customers, leads and business growth
                from one powerful platform.
              </p>
            </div>

            <div
              className="dashboard-card"
              style={{ marginBottom: 24, padding: 22 }}
            >
              <h3 style={{ marginTop: 0, marginBottom: 18 }}>
                <Building2
                  size={19}
                  style={{
                    verticalAlign: "middle",
                    marginRight: 8,
                  }}
                />
                Company Information
              </h3>

              <div style={{ display: "grid", gap: 14 }}>
                <div>
                  <strong>
                    {companySettings.company || "Company Name"}
                  </strong>
                </div>

                {companySettings.website && (
                  <div
                    style={{
                      display: "flex",
                      alignItems: "center",
                      gap: 9,
                    }}
                  >
                    <Globe size={17} />

                    <a
                      href={
                        companySettings.website.startsWith("http")
                          ? companySettings.website
                          : `https://${companySettings.website}`
                      }
                      target="_blank"
                      rel="noreferrer"
                    >
                      {companySettings.website}
                    </a>
                  </div>
                )}

                {companySettings.address && (
                  <div
                    style={{
                      display: "flex",
                      alignItems: "center",
                      gap: 9,
                    }}
                  >
                    <MapPin size={17} />
                    <span>{companySettings.address}</span>
                  </div>
                )}
              </div>
            </div>

            <div className="stats-grid">
              {stats.map((stat) => {
                const Icon = stat.icon;

                return (
                  <div className="stat-card" key={stat.title}>
                    <div className={`stat-icon ${stat.color}`}>
                      <Icon size={23} />
                    </div>

                    <p>{stat.title}</p>
                    <h2>{stat.value}</h2>
                    <small>{stat.description}</small>
                  </div>
                );
              })}
            </div>

            <div className="dashboard-bottom">
              <div className="dashboard-card">
                <h3>
                  <Activity
                    size={18}
                    style={{
                      verticalAlign: "middle",
                      marginRight: 8,
                    }}
                  />
                  Recent Activity
                </h3>

                {dashboardLoading ? (
                  <p>Loading activities...</p>
                ) : recentActivities.length === 0 ? (
                  <p>No activities available yet.</p>
                ) : (
                  recentActivities.map((activity) => (
                    <div className="activity-item" key={activity.id}>
                      <span
                        className={`activity-dot ${activity.color}`}
                      />

                      <div>
                        <strong>{activity.title}</strong>
                        <p>{activity.description}</p>

                        <p>
                          <Clock
                            size={11}
                            style={{
                              verticalAlign: "middle",
                              marginRight: 4,
                            }}
                          />
                          {getTimeLabel(activity.date)}
                        </p>
                      </div>
                    </div>
                  ))
                )}
              </div>

              <div className="dashboard-card">
                <h3>Quick Actions</h3>

                <div className="quick-actions">
                  <button onClick={() => setActivePage("Customers")}>
                    <UserPlus size={17} />
                    Manage Customers
                    <ArrowUpRight size={15} />
                  </button>

                  <button onClick={() => setActivePage("Leads")}>
                    <Target size={17} />
                    Manage Leads
                    <ArrowUpRight size={15} />
                  </button>

                  <button onClick={() => setActivePage("Sales")}>
                    <IndianRupee size={17} />
                    View Sales
                    <ArrowUpRight size={15} />
                  </button>

                  <button onClick={() => setActivePage("Analytics")}>
                    <ChartNoAxesCombined size={17} />
                    Business Analytics
                    <ArrowUpRight size={15} />
                  </button>
                </div>
              </div>
            </div>
          </div>
        );
    }
  }

  // LOGIN SCREEN

  if (!token) {
    return <Login onLogin={handleLogin} />;
  }

  // PROFILE DISPLAY VALUES
  // Settings name and email take priority over login details.

  const profileName =
    companySettings.adminName?.trim() ||
    loggedInUser?.name ||
    "Admin";

  const profileEmail =
    companySettings.email?.trim() ||
    loggedInUser?.email ||
    "Administrator";

  const profileInitial = profileName.charAt(0).toUpperCase();

  // MAIN APP

  return (
    <div className="app-container">
      {sidebarOpen && (
        <div
          className="sidebar-overlay"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      <aside className={`sidebar ${sidebarOpen ? "sidebar-open" : ""}`}>
        <div className="logo">
          <h2>
            ProCRM <span>360</span>
          </h2>
        </div>

        <p className="menu-title">MAIN MENU</p>

        <nav>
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
              </button>
            );
          })}
        </nav>

        <div className="sidebar-bottom">
          <p>ProCRM 360</p>
          <small>Enterprise CRM Platform</small>
        </div>
      </aside>

      <main className="main-content">
        <header className="topbar">
          <div
            style={{
              display: "flex",
              alignItems: "center",
              gap: 12,
            }}
          >
            <button
              className="icon-button mobile-menu"
              onClick={() => setSidebarOpen(!sidebarOpen)}
              aria-label="Toggle menu"
            >
              {sidebarOpen ? <X size={20} /> : <Menu size={20} />}
            </button>

            <div>
              <h2>{activePage}</h2>
              <p>Welcome back! Here's your business overview.</p>
            </div>
          </div>

          <div className="topbar-right">
            {/* EXCEL EXPORT */}

            <button
              className="export-button"
              onClick={exportCRMReport}
              disabled={exportLoading || pdfLoading}
              title="Download Excel Report"
            >
              <Download size={17} />
              {exportLoading ? "Exporting..." : "Excel"}
            </button>

            {/* PDF EXPORT */}

            <button
              className="export-button"
              onClick={exportPDFReport}
              disabled={pdfLoading || exportLoading}
              title="Download PDF Report"
            >
              <FileText size={17} />
              {pdfLoading ? "Generating..." : "PDF"}
            </button>

            {/* GLOBAL SEARCH */}

            <div className="global-search">
              <Search size={18} />

              <input
                type="text"
                placeholder="Search customers, leads, sales..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                onFocus={() => {
                  if (searchQuery.trim().length >= 2) {
                    setSearchOpen(true);
                  }
                }}
              />

              {searchQuery && (
                <button
                  className="search-clear"
                  onClick={() => {
                    setSearchQuery("");
                    setSearchResults([]);
                    setSearchOpen(false);
                  }}
                  aria-label="Clear search"
                >
                  <X size={16} />
                </button>
              )}

              {searchOpen && searchQuery.trim().length >= 2 && (
                <div className="global-search-results">
                  {searchLoading ? (
                    <p className="search-message">Searching...</p>
                  ) : searchResults.length === 0 ? (
                    <p className="search-message">
                      No results found
                    </p>
                  ) : (
                    searchResults.map((item) => (
                      <button
                        key={`${item.type}-${item.id}`}
                        onClick={() =>
                          handleSearchNavigate(item.page)
                        }
                      >
                        <div>
                          <strong>{item.title}</strong>
                          <small>{item.detail}</small>
                        </div>

                        <span>{item.type}</span>
                      </button>
                    ))
                  )}
                </div>
              )}
            </div>

            {/* NOTIFICATIONS */}

            <div className="notification-wrapper">
              <button
                className="icon-button notification-bell"
                onClick={() =>
                  setNotificationsOpen(!notificationsOpen)
                }
                title="Notifications"
              >
                <Bell size={19} />

                {unreadCount > 0 && (
                  <span className="notification-count">
                    {unreadCount > 99 ? "99+" : unreadCount}
                  </span>
                )}
              </button>

              {notificationsOpen && (
                <Notifications
                  notifications={notifications}
                  onClose={() => setNotificationsOpen(false)}
                  onMarkRead={markNotificationRead}
                  onNavigate={handleNotificationNavigate}
                />
              )}
            </div>

            {/* UPDATED PROFILE */}

            <div className="profile">
              <div className="profile-avatar">
                {profileInitial}
              </div>

              <div>
                <strong>{profileName}</strong>
                <small>{profileEmail}</small>
              </div>
            </div>

            {/* LOGOUT */}

            <button
              className="export-button"
              onClick={handleLogout}
              title="Logout from ProCRM 360"
            >
              Logout
            </button>
          </div>
        </header>

        {renderPage()}
      </main>
    </div>
  );
}

export default App;
