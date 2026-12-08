
import {
  LayoutDashboard,
  Users,
  Target,
  ShoppingCart,
  TrendingUp,
  Building2,
  Globe,
  MapPin,
  Activity,
  Clock,
  UserPlus,
  ArrowUpRight,
  IndianRupee,
  ChartNoAxesCombined,
} from "lucide-react";

import "./Dashboard.css";

function Dashboard({
  companySettings,
  setActivePage,
  dashboardLoading,
  stats,
  recentActivities,
  getTimeLabel,
}) {
  const formatDate = new Date().toLocaleDateString("en-IN", {
    weekday: "long",
    day: "numeric",
    month: "long",
    year: "numeric",
  });

  const quickActions = [
    {
      title: "Manage Customers",
      description: "View and manage customer records",
      icon: UserPlus,
      color: "blue",
      page: "Customers",
    },
    {
      title: "Manage Leads",
      description: "Track and convert potential leads",
      icon: Target,
      color: "purple",
      page: "Leads",
    },
    {
      title: "View Sales",
      description: "Monitor business transactions",
      icon: IndianRupee,
      color: "green",
      page: "Sales",
    },
    {
      title: "Business Analytics",
      description: "Explore business performance",
      icon: ChartNoAxesCombined,
      color: "orange",
      page: "Analytics",
    },
  ];

  const statIcons = {
    "Total Customers": Users,
    "Total Leads": Target,
    "Total Sales": ShoppingCart,
    Growth: TrendingUp,
  };

  return (
    <div className="dashboard-page">
      <div className="dashboard-container">

        {/* PAGE INTRO */}
        <div className="dashboard-intro">
          <div>
            <span className="dashboard-eyebrow">
              BUSINESS INTELLIGENCE
            </span>
            <h1>Dashboard Overview</h1>
            <p>Monitor your business performance from one place.</p>
          </div>

          <div className="dashboard-date">
            <Clock size={16} />
            {formatDate}
          </div>
        </div>

        {/* HERO */}
        <section className="dashboard-hero">
          <div className="hero-content">
            <span className="hero-label">WELCOME BACK</span>

            <h2>
              Welcome to {companySettings.company || "ProCRM 360"}
            </h2>

            <p>
              Manage customers, track leads and monitor sales
              with your centralized CRM workspace.
            </p>

            <button
              className="hero-button"
              onClick={() => setActivePage("Analytics")}
            >
              Explore Analytics
              <ArrowUpRight size={17} />
            </button>
          </div>

          <div className="hero-graphic">
            <div className="hero-circle hero-circle-one" />
            <div className="hero-circle hero-circle-two" />
            <div className="hero-icon">
              <LayoutDashboard size={54} />
            </div>
            <span>PROCRM 360</span>
            <small>ENTERPRISE CRM PLATFORM</small>
          </div>
        </section>

        {/* KPI SECTION */}
        <section className="dashboard-section">
          <div className="section-heading">
            <div>
              <span className="section-eyebrow">PERFORMANCE</span>
              <h2>Business Overview</h2>
              <p>Your important business metrics at a glance.</p>
            </div>

            <span className="live-indicator">
              <span />
              Live CRM Data
            </span>
          </div>

          <div className="dashboard-stats">
            {stats.map((stat) => {
              const Icon = statIcons[stat.title] || Activity;

              return (
                <article
                  className={`dashboard-stat-card ${stat.color}`}
                  key={stat.title}
                >
                  <div className="stat-top">
                    <span className="stat-label">{stat.title}</span>
                    <div className="stat-icon">
                      <Icon size={22} />
                    </div>
                  </div>

                  <h3>{stat.value}</h3>
                  <p>{stat.description}</p>

                  <div className="stat-bottom-line" />
                </article>
              );
            })}
          </div>
        </section>

        {/* COMPANY INFORMATION */}
        <section className="company-card">
          <div className="section-heading company-heading">
            <div className="company-title">
              <div className="company-main-icon">
                <Building2 size={23} />
              </div>

              <div>
                <h2>Company Information</h2>
                <p>Your registered business details.</p>
              </div>
            </div>

            <button
              className="outline-button"
              onClick={() => setActivePage("Settings")}
            >
              Edit Details
              <ArrowUpRight size={15} />
            </button>
          </div>

          <div className="company-details">
            <div className="company-detail">
              <span><Building2 size={17} /> COMPANY</span>
              <strong>
                {companySettings.company || "Company Name"}
              </strong>
            </div>

            <div className="company-detail">
              <span><Globe size={17} /> WEBSITE</span>

              {companySettings.website ? (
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
              ) : (
                <strong className="muted-value">Not added yet</strong>
              )}
            </div>

            <div className="company-detail">
              <span><MapPin size={17} /> LOCATION</span>
              <strong>
                {companySettings.address || "Address not added"}
              </strong>
            </div>
          </div>
        </section>

        {/* LOWER CONTENT */}
        <section className="dashboard-lower-grid">

          {/* RECENT ACTIVITIES */}
          <div className="dashboard-panel activity-panel">
            <div className="panel-heading">
              <div>
                <span className="section-eyebrow">LATEST UPDATES</span>
                <h2>Recent Activity</h2>
                <p>Latest actions in your CRM workspace.</p>
              </div>

              <button
                className="text-button"
                onClick={() => setActivePage("Activity Logs")}
              >
                View All <ArrowUpRight size={16} />
              </button>
            </div>

            {dashboardLoading ? (
              <div className="dashboard-empty">Loading activities...</div>
            ) : recentActivities.length === 0 ? (
              <div className="dashboard-empty">
                No recent activities available.
              </div>
            ) : (
              <div className="activity-timeline">
                {recentActivities.map((activity) => (
                  <div className="timeline-item" key={activity.id}>
                    <div className={`timeline-dot ${activity.color}`} />
                    <div className="timeline-content">
                      <strong>{activity.title}</strong>
                      <p>{activity.description}</p>
                      <span>
                        <Clock size={13} />
                        {getTimeLabel(activity.date)}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* QUICK ACTIONS */}
          <div className="dashboard-panel quick-panel">
            <div className="panel-heading">
              <div>
                <span className="section-eyebrow">WORKSPACE</span>
                <h2>Quick Actions</h2>
                <p>Access your CRM modules quickly.</p>
              </div>
            </div>

            <div className="quick-action-list">
              {quickActions.map((action) => {
                const Icon = action.icon;

                return (
                  <button
                    className={`quick-action ${action.color}`}
                    key={action.title}
                    onClick={() => setActivePage(action.page)}
                  >
                    <span className="quick-icon">
                      <Icon size={20} />
                    </span>

                    <span className="quick-text">
                      <strong>{action.title}</strong>
                      <small>{action.description}</small>
                    </span>

                    <ArrowUpRight size={17} className="quick-arrow" />
                  </button>
                );
              })}
            </div>
          </div>
        </section>

        {/* FOOTER */}
        <footer className="dashboard-footer">
          <span>© {new Date().getFullYear()} ProCRM 360</span>
          <span>Enterprise CRM Management Platform</span>
        </footer>
      </div>
    </div>
  );
}

export default Dashboard;
