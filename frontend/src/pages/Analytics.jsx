
import { useEffect, useState } from "react";
import {
  TrendingUp,
  Users,
  Target,
  IndianRupee,
  BarChart3,
  PieChart,
} from "lucide-react";

const API = "http://localhost:5000/api";

const getAuthHeaders = () => ({
  Authorization: `Bearer ${localStorage.getItem("procrm-token")}`,
});

function Analytics() {
  const [customers, setCustomers] = useState([]);
  const [leads, setLeads] = useState([]);
  const [sales, setSales] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    async function loadAnalytics() {
      try {
        const headers = getAuthHeaders();

        const [customerRes, leadRes, salesRes] = await Promise.all([
          fetch(`${API}/customers`, { headers }),
          fetch(`${API}/leads`, { headers }),
          fetch(`${API}/sales`, { headers }),
        ]);

        if (!customerRes.ok || !leadRes.ok || !salesRes.ok) {
          throw new Error(
            customerRes.status === 401 ||
            leadRes.status === 401 ||
            salesRes.status === 401
              ? "Session expired. Please login again."
              : "Unable to fetch analytics data"
          );
        }

        const [customerData, leadData, salesData] = await Promise.all([
          customerRes.json(),
          leadRes.json(),
          salesRes.json(),
        ]);

        setCustomers(customerData);
        setLeads(leadData);
        setSales(salesData);
        setError("");
      } catch (err) {
        console.error("Analytics error:", err);
        setError(err.message || "Unable to load analytics data.");
      } finally {
        setLoading(false);
      }
    }

    loadAnalytics();
  }, []);

  // Revenue calculations
  const completedSales = sales.filter(
    (sale) => sale.status === "Completed"
  );

  const totalRevenue = completedSales.reduce(
    (total, sale) => total + Number(sale.amount || 0),
    0
  );

  const convertedLeads = leads.filter(
    (lead) => lead.status === "Converted"
  ).length;

  const conversionRate = leads.length
    ? Math.round((convertedLeads / leads.length) * 100)
    : 0;

  // Last 6 months
  const now = new Date();

  const monthlyRevenue = Array.from({ length: 6 }, (_, index) => {
    const date = new Date(
      now.getFullYear(),
      now.getMonth() - (5 - index),
      1
    );

    const year = date.getFullYear();
    const month = date.getMonth();

    const monthSales = completedSales.filter((sale) => {
      const saleDate = new Date(`${sale.date}T00:00:00`);

      return (
        saleDate.getFullYear() === year &&
        saleDate.getMonth() === month
      );
    });

    const value = monthSales.reduce(
      (total, sale) => total + Number(sale.amount || 0),
      0
    );

    return {
      month: date.toLocaleString("en-IN", { month: "short" }),
      value,
    };
  });

  const maxRevenue = Math.max(
    ...monthlyRevenue.map((item) => item.value),
    1
  );

  // Sales growth
  const currentRevenue = monthlyRevenue[5].value;
  const previousRevenue = monthlyRevenue[4].value;

  const salesGrowth =
    previousRevenue > 0
      ? Math.round(
          ((currentRevenue - previousRevenue) / previousRevenue) * 100
        )
      : currentRevenue > 0
      ? 100
      : 0;

  // Lead sources
  const sourceCounts = leads.reduce((result, lead) => {
    const source = lead.source || "Other";
    result[source] = (result[source] || 0) + 1;
    return result;
  }, {});

  const sourceColors = [
    "#2563eb",
    "#16a34a",
    "#f59e0b",
    "#7c3aed",
    "#ec4899",
    "#0891b2",
  ];

  const sources = Object.entries(sourceCounts)
    .map(([name, count], index) => ({
      name,
      count,
      percentage: leads.length
        ? Math.round((count / leads.length) * 100)
        : 0,
      color: sourceColors[index % sourceColors.length],
    }))
    .sort((a, b) => b.count - a.count);

  const formatMoney = (amount) =>
    `₹${Number(amount).toLocaleString("en-IN")}`;

  if (loading) {
    return (
      <div className="module-page">
        <h2>Loading Analytics...</h2>
      </div>
    );
  }

  if (error) {
    return (
      <div className="module-page">
        <h2>Business Analytics</h2>
        <p>{error}</p>
      </div>
    );
  }

  return (
    <div className="module-page">
      <div className="leads-heading">
        <div>
          <h1>Business Analytics</h1>
          <p>Understand your business performance and growth.</p>
        </div>
        <span className="analytics-period">Last 6 Months</span>
      </div>

      {/* Statistics */}
      <div className="lead-stats">
        <div className="lead-stat-card">
          <div className="lead-stat-icon green">
            <IndianRupee />
          </div>
          <div>
            <p>Total Revenue</p>
            <h2>{formatMoney(totalRevenue)}</h2>
            <small className="analytics-positive">
              From completed sales
            </small>
          </div>
        </div>

        <div className="lead-stat-card">
          <div className="lead-stat-icon blue">
            <Users />
          </div>
          <div>
            <p>Total Customers</p>
            <h2>{customers.length}</h2>
            <small className="analytics-positive">
              Registered customers
            </small>
          </div>
        </div>

        <div className="lead-stat-card">
          <div className="lead-stat-icon orange">
            <Target />
          </div>
          <div>
            <p>Lead Conversion</p>
            <h2>{conversionRate}%</h2>
            <small className="analytics-positive">
              {convertedLeads} converted out of {leads.length} leads
            </small>
          </div>
        </div>

        <div className="lead-stat-card">
          <div className="lead-stat-icon blue">
            <TrendingUp />
          </div>
          <div>
            <p>Sales Growth</p>
            <h2>
              {salesGrowth > 0 ? "+" : ""}
              {salesGrowth}%
            </h2>
            <small className="analytics-positive">
              Compared with previous month
            </small>
          </div>
        </div>
      </div>

      {/* Charts */}
      <div className="analytics-grid">
        <div className="dashboard-card analytics-chart-card">
          <div className="analytics-card-heading">
            <div>
              <h3>Revenue Performance</h3>
              <p>Monthly completed sales revenue</p>
            </div>
            <BarChart3 size={22} color="#2563eb" />
          </div>

          <div className="revenue-chart">
            {monthlyRevenue.map((item) => (
              <div className="revenue-column" key={item.month}>
                <span className="revenue-value">
                  {item.value >= 100000
                    ? `${(item.value / 100000).toFixed(1)}L`
                    : item.value >= 1000
                    ? `${(item.value / 1000).toFixed(1)}k`
                    : item.value}
                </span>

                <div className="revenue-bar-area">
                  <div
                    className="revenue-bar"
                    style={{
                      height: `${(item.value / maxRevenue) * 100}%`,
                      minHeight: item.value > 0 ? "5px" : "0",
                    }}
                    title={formatMoney(item.value)}
                  />
                </div>

                <span className="revenue-month">{item.month}</span>
              </div>
            ))}
          </div>
        </div>

        <div className="dashboard-card analytics-chart-card">
          <div className="analytics-card-heading">
            <div>
              <h3>Lead Sources</h3>
              <p>Actual lead source distribution</p>
            </div>
            <PieChart size={22} color="#7c3aed" />
          </div>

          <div className="source-list">
            {sources.length > 0 ? (
              sources.map((source) => (
                <div className="source-item" key={source.name}>
                  <div className="source-label">
                    <span>
                      <i style={{ background: source.color }} />
                      {source.name}
                    </span>
                    <strong>{source.percentage}%</strong>
                  </div>

                  <div className="source-track">
                    <div
                      className="source-fill"
                      style={{
                        width: `${source.percentage}%`,
                        background: source.color,
                      }}
                    />
                  </div>
                  <small>{source.count} leads</small>
                </div>
              ))
            ) : (
              <p>No lead source data available.</p>
            )}
          </div>
        </div>
      </div>

      {/* Business Insights */}
      <div className="dashboard-card analytics-insights">
        <h3>Business Insights</h3>

        <div className="insight-item">
          <div className="insight-icon green">
            <TrendingUp size={20} />
          </div>
          <div>
            <strong>Revenue Overview</strong>
            <p>
              Your completed sales generated {formatMoney(totalRevenue)}
              in total revenue.
            </p>
          </div>
        </div>

        <div className="insight-item">
          <div className="insight-icon blue">
            <Users size={20} />
          </div>
          <div>
            <strong>Customer Overview</strong>
            <p>
              You currently have {customers.length} registered customers.
            </p>
          </div>
        </div>

        <div className="insight-item">
          <div className="insight-icon orange">
            <Target size={20} />
          </div>
          <div>
            <strong>Lead Conversion</strong>
            <p>
              {convertedLeads} leads have been converted.
              Follow up with pending leads to improve conversion.
            </p>
          </div>
        </div>
      </div>

      <p className="analytics-disclaimer">
        * Analytics are calculated using your actual CRM database records.
      </p>
    </div>
  );
}

export default Analytics;
