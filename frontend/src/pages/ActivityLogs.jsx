
import { useEffect, useMemo, useState } from "react";
import {
  Activity,
  UserPlus,
  Pencil,
  Trash2,
  RefreshCw,
  Clock,
  Search,
  CheckCircle2,
  TrendingUp,
  Filter,
  CalendarDays,
  User,
  Layers,
  AlertCircle,
  ShieldCheck,
} from "lucide-react";

import API from "../api";

function ActivityLogs() {
  const [activities, setActivities] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState("All");

  const fetchActivities = async () => {
    try {
      setLoading(true);
      setError("");

      const token = localStorage.getItem("procrm-token");

      const response = await fetch(`${API}/activities`, {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      if (!response.ok) {
        if (response.status === 401) {
          throw new Error("Session expired. Please login again.");
        }

        if (response.status === 403) {
          throw new Error("You do not have permission to view activity logs.");
        }

        throw new Error("Unable to load activities.");
      }

      const data = await response.json();

      setActivities(
        Array.isArray(data)
          ? data
          : Array.isArray(data.activities)
          ? data.activities
          : []
      );
    } catch (err) {
      setError(err.message || "Something went wrong.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchActivities();
  }, []);

  const createdCount = activities.filter(
    (item) => item.action?.toLowerCase() === "created"
  ).length;

  const updatedCount = activities.filter(
    (item) => item.action?.toLowerCase() === "updated"
  ).length;

  const deletedCount = activities.filter(
    (item) => item.action?.toLowerCase() === "deleted"
  ).length;

  const filteredActivities = useMemo(() => {
    return activities.filter((item) => {
      const matchesFilter =
        filter === "All" ||
        item.action?.toLowerCase() === filter.toLowerCase();

      const searchText = [
        item.action,
        item.module,
        item.description,
        item.user?.name,
        item.user?.email,
      ]
        .filter(Boolean)
        .join(" ")
        .toLowerCase();

      return (
        matchesFilter &&
        searchText.includes(search.trim().toLowerCase())
      );
    });
  }, [activities, filter, search]);

  const getIcon = (action) => {
    switch (action?.toLowerCase()) {
      case "created":
        return UserPlus;
      case "updated":
        return Pencil;
      case "deleted":
        return Trash2;
      default:
        return Activity;
    }
  };

  const getActionClass = (action) => {
    switch (action?.toLowerCase()) {
      case "created":
        return "created";
      case "updated":
        return "updated";
      case "deleted":
        return "deleted";
      default:
        return "other";
    }
  };

  const formatDate = (date) => {
    if (!date) return "Date unavailable";

    const parsed = new Date(date);

    if (Number.isNaN(parsed.getTime())) {
      return "Date unavailable";
    }

    return parsed.toLocaleString("en-IN", {
      day: "2-digit",
      month: "short",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    });
  };

  const getModuleLabel = (module) => {
    if (!module) return "General";

    return (
      String(module).charAt(0).toUpperCase() +
      String(module).slice(1)
    );
  };

  return (
    <div className="activity-page">
      <div className="activity-container">

        <div className="activity-header">
          <div className="activity-heading">
            <div className="activity-eyebrow">
              <ShieldCheck size={17} />
              SECURITY & AUDIT CENTER
            </div>

            <h1>Activity Logs</h1>

            <p>
              Track user actions and monitor important CRM operations.
            </p>
          </div>

          <button
            onClick={fetchActivities}
            disabled={loading}
            className="activity-refresh"
          >
            <RefreshCw
              size={17}
              className={loading ? "activity-spin" : ""}
            />
            Refresh
          </button>
        </div>

        <div className="activity-stats">

          <div className="activity-stat">
            <div className="activity-stat-top">
              <div className="activity-stat-icon total">
                <Layers size={23} />
              </div>
              <span className="activity-stat-label">ALL TIME</span>
            </div>
            <p>Total Activities</p>
            <h2>{activities.length}</h2>
            <span>Total recorded actions</span>
          </div>

          <div className="activity-stat">
            <div className="activity-stat-top">
              <div className="activity-stat-icon created">
                <UserPlus size={23} />
              </div>
              <TrendingUp size={19} className="activity-trend created" />
            </div>
            <p>Created</p>
            <h2>{createdCount}</h2>
            <span>New records added</span>
          </div>

          <div className="activity-stat">
            <div className="activity-stat-top">
              <div className="activity-stat-icon updated">
                <Pencil size={23} />
              </div>
              <TrendingUp size={19} className="activity-trend updated" />
            </div>
            <p>Updated</p>
            <h2>{updatedCount}</h2>
            <span>Records modified</span>
          </div>

          <div className="activity-stat">
            <div className="activity-stat-top">
              <div className="activity-stat-icon deleted">
                <Trash2 size={23} />
              </div>
              <AlertCircle size={19} className="activity-trend deleted" />
            </div>
            <p>Deleted</p>
            <h2>{deletedCount}</h2>
            <span>Records removed</span>
          </div>

        </div>

        <div className="activity-main-card">

          <div className="activity-main-header">
            <div>
              <h2>Audit Trail</h2>
              <p>Recent user activity across your CRM workspace.</p>
            </div>

            <div className="activity-tracking">
              <CheckCircle2 size={18} />
              Tracking active
            </div>
          </div>

          <div className="activity-search-filter">

            <div className="activity-search">
              <Search size={18} />
              <input
                type="text"
                placeholder="Search user, action or module..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
              />
            </div>

            <div className="activity-filter">
              <Filter size={17} />
              <select
                value={filter}
                onChange={(e) => setFilter(e.target.value)}
              >
                <option value="All">All Activities</option>
                <option value="Created">Created</option>
                <option value="Updated">Updated</option>
                <option value="Deleted">Deleted</option>
              </select>
            </div>

          </div>

          <div className="activity-content">

            {loading ? (
              <div className="activity-loading">
                <RefreshCw size={30} className="activity-spin" />
                <p>Loading audit records...</p>
              </div>
            ) : error ? (
              <div className="activity-error">
                <AlertCircle size={35} />
                <p>{error}</p>
                <button onClick={fetchActivities}>Try Again</button>
              </div>
            ) : filteredActivities.length === 0 ? (
              <div className="activity-empty">
                <div className="activity-empty-icon">
                  <Activity size={30} />
                </div>
                <h3>No activities found</h3>
                <p>
                  Activities will appear here when CRM records are created,
                  updated or deleted.
                </p>
              </div>
            ) : (
              <div className="activity-log-list">
                {filteredActivities.map((item, index) => {
                  const Icon = getIcon(item.action);
                  const actionClass = getActionClass(item.action);

                  return (
                    <div
                      key={item._id || index}
                      className="activity-item"
                    >
                      <div className={`activity-item-icon ${actionClass}`}>
                        <Icon size={21} />
                      </div>

                      <div className="activity-item-content">

                        <div className="activity-item-top">
                          <div className="activity-item-title">
                            <h3>
                              {getModuleLabel(item.module)}{" "}
                              {item.action || "Activity"}
                            </h3>

                            <span className={`activity-badge ${actionClass}`}>
                              {item.action || "Activity"}
                            </span>
                          </div>

                          <span className="activity-date">
                            <Clock size={14} />
                            {formatDate(item.createdAt)}
                          </span>
                        </div>

                        <p className="activity-description">
                          {item.description || "Activity recorded"}
                        </p>

                        <div className="activity-item-meta">
                          <span>
                            <Layers size={14} />
                            {getModuleLabel(item.module)}
                          </span>

                          <span>
                            <User size={14} />
                            {item.user?.name || "CRM User"}
                          </span>

                          <span>
                            <CalendarDays size={14} />
                            {item.createdAt
                              ? new Date(item.createdAt).toLocaleDateString("en-IN")
                              : "Date unavailable"}
                          </span>
                        </div>

                      </div>
                    </div>
                  );
                })}
              </div>
            )}

          </div>

          {!loading && !error && (
            <div className="activity-footer">
              Showing {filteredActivities.length} of {activities.length} records
            </div>
          )}

        </div>
      </div>
    </div>
  );
}

export default ActivityLogs;
