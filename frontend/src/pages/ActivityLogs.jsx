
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
  ArrowUpRight,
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
        throw new Error("Unable to load activities. Please try again.");
      }

      const data = await response.json();
      setActivities(Array.isArray(data) ? data : []);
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
    (item) => item.action === "Created"
  ).length;

  const updatedCount = activities.filter(
    (item) => item.action === "Updated"
  ).length;

  const deletedCount = activities.filter(
    (item) => item.action === "Deleted"
  ).length;

  const filteredActivities = useMemo(() => {
    return activities.filter((item) => {
      const matchesFilter =
        filter === "All" || item.action === filter;

      const searchText = [
        item.action,
        item.module,
        item.description,
        item.user?.name,
        item.user?.email,
      ]
        .join(" ")
        .toLowerCase();

      const matchesSearch = searchText.includes(
        search.trim().toLowerCase()
      );

      return matchesFilter && matchesSearch;
    });
  }, [activities, filter, search]);

  const getIcon = (action) => {
    if (action === "Created") return UserPlus;
    if (action === "Updated") return Pencil;
    if (action === "Deleted") return Trash2;
    return Activity;
  };

  const getStyle = (action) => {
    if (action === "Created") {
      return {
        icon: "bg-emerald-100 text-emerald-700",
        badge: "bg-emerald-50 text-emerald-700 border-emerald-200",
        dot: "bg-emerald-500",
      };
    }

    if (action === "Updated") {
      return {
        icon: "bg-blue-100 text-blue-700",
        badge: "bg-blue-50 text-blue-700 border-blue-200",
        dot: "bg-blue-500",
      };
    }

    if (action === "Deleted") {
      return {
        icon: "bg-red-100 text-red-700",
        badge: "bg-red-50 text-red-700 border-red-200",
        dot: "bg-red-500",
      };
    }

    return {
      icon: "bg-gray-100 text-gray-700",
      badge: "bg-gray-50 text-gray-700 border-gray-200",
      dot: "bg-gray-500",
    };
  };

  const formatDate = (date) => {
    if (!date) return "Date unavailable";

    const parsedDate = new Date(date);

    if (Number.isNaN(parsedDate.getTime())) {
      return "Date unavailable";
    }

    return parsedDate.toLocaleString("en-IN", {
      day: "numeric",
      month: "short",
      year: "numeric",
      hour: "numeric",
      minute: "2-digit",
    });
  };

  const getModuleLabel = (module) => {
    if (!module) return "General";
    return module.charAt(0).toUpperCase() + module.slice(1);
  };

  return (
    <div className="min-h-screen space-y-6 bg-slate-50 p-4 md:p-7">

      {/* PAGE HEADER */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <div className="mb-2 flex items-center gap-2 text-sm font-medium text-blue-600">
            <Activity size={16} />
            CRM MANAGEMENT
          </div>

          <h1 className="text-2xl font-bold tracking-tight text-slate-800 md:text-3xl">
            Activity Logs
          </h1>

          <p className="mt-2 text-sm text-slate-500">
            Monitor and track every important action inside your CRM.
          </p>
        </div>

        <button
          onClick={fetchActivities}
          disabled={loading}
          className="flex items-center gap-2 rounded-xl bg-blue-600 px-5 py-3 text-sm font-semibold text-white shadow-md shadow-blue-200 transition hover:bg-blue-700 disabled:opacity-60"
        >
          <RefreshCw
            size={17}
            className={loading ? "animate-spin" : ""}
          />
          Refresh Activities
        </button>
      </div>

      {/* SUMMARY CARDS */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">

        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
          <div className="flex items-center justify-between">
            <div className="rounded-xl bg-blue-100 p-3 text-blue-700">
              <Layers size={23} />
            </div>
            <span className="text-xs font-semibold text-blue-600">
              ALL TIME
            </span>
          </div>

          <p className="mt-5 text-sm font-medium text-slate-500">
            Total Activities
          </p>

          <h2 className="mt-1 text-3xl font-bold text-slate-800">
            {activities.length}
          </h2>

          <p className="mt-2 text-xs text-slate-400">
            Recorded CRM activities
          </p>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
          <div className="flex items-center justify-between">
            <div className="rounded-xl bg-emerald-100 p-3 text-emerald-700">
              <UserPlus size={23} />
            </div>
            <ArrowUpRight size={18} className="text-emerald-600" />
          </div>

          <p className="mt-5 text-sm font-medium text-slate-500">
            Created
          </p>

          <h2 className="mt-1 text-3xl font-bold text-slate-800">
            {createdCount}
          </h2>

          <p className="mt-2 text-xs text-slate-400">
            New records added
          </p>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
          <div className="flex items-center justify-between">
            <div className="rounded-xl bg-blue-100 p-3 text-blue-700">
              <Pencil size={23} />
            </div>
            <TrendingUp size={18} className="text-blue-600" />
          </div>

          <p className="mt-5 text-sm font-medium text-slate-500">
            Updated
          </p>

          <h2 className="mt-1 text-3xl font-bold text-slate-800">
            {updatedCount}
          </h2>

          <p className="mt-2 text-xs text-slate-400">
            Records modified
          </p>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
          <div className="flex items-center justify-between">
            <div className="rounded-xl bg-red-100 p-3 text-red-700">
              <Trash2 size={23} />
            </div>
            <AlertCircle size={18} className="text-red-500" />
          </div>

          <p className="mt-5 text-sm font-medium text-slate-500">
            Deleted
          </p>

          <h2 className="mt-1 text-3xl font-bold text-slate-800">
            {deletedCount}
          </h2>

          <p className="mt-2 text-xs text-slate-400">
            Records removed
          </p>
        </div>
      </div>

      {/* ACTIVITY LIST */}
      <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">

        <div className="border-b border-slate-100 p-5 md:p-6">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 className="text-lg font-bold text-slate-800">
                Recent Activities
              </h2>
              <p className="mt-1 text-sm text-slate-500">
                View and manage your CRM activity history.
              </p>
            </div>

            <div className="flex items-center gap-2 text-sm text-slate-500">
              <CheckCircle2 size={17} className="text-emerald-600" />
              Activity tracking
            </div>
          </div>

          {/* SEARCH AND FILTER */}
          <div className="mt-5 flex flex-col gap-3 md:flex-row">

            <div className="relative flex-1">
              <Search
                size={18}
                className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
              />

              <input
                type="text"
                placeholder="Search activity, module or user..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="w-full rounded-xl border border-slate-200 bg-slate-50 py-3 pl-10 pr-4 text-sm outline-none transition focus:border-blue-500 focus:bg-white"
              />
            </div>

            <div className="relative md:w-48">
              <Filter
                size={17}
                className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
              />

              <select
                value={filter}
                onChange={(e) => setFilter(e.target.value)}
                className="w-full appearance-none rounded-xl border border-slate-200 bg-slate-50 py-3 pl-10 pr-4 text-sm outline-none focus:border-blue-500"
              >
                <option value="All">All Activities</option>
                <option value="Created">Created</option>
                <option value="Updated">Updated</option>
                <option value="Deleted">Deleted</option>
              </select>
            </div>
          </div>
        </div>

        {/* ACTIVITY TIMELINE */}
        <div className="p-5 md:p-6">

          {loading ? (
            <div className="py-16 text-center">
              <RefreshCw
                size={30}
                className="mx-auto animate-spin text-blue-600"
              />
              <p className="mt-4 text-sm text-slate-500">
                Loading activities...
              </p>
            </div>
          ) : error ? (
            <div className="py-12 text-center">
              <AlertCircle
                size={35}
                className="mx-auto text-red-500"
              />
              <p className="mt-3 font-semibold text-red-600">
                {error}
              </p>
              <button
                onClick={fetchActivities}
                className="mt-4 rounded-lg bg-blue-600 px-4 py-2 text-sm text-white hover:bg-blue-700"
              >
                Try Again
              </button>
            </div>
          ) : filteredActivities.length === 0 ? (
            <div className="py-16 text-center">
              <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-slate-100 text-slate-400">
                <Activity size={30} />
              </div>

              <h3 className="mt-4 font-semibold text-slate-700">
                No activities found
              </h3>

              <p className="mt-2 text-sm text-slate-400">
                Try changing your search or filter.
              </p>
            </div>
          ) : (
            <div className="space-y-4">

              {filteredActivities.map((item) => {
                const Icon = getIcon(item.action);
                const style = getStyle(item.action);

                return (
                  <div
                    key={item._id}
                    className="group flex gap-4 rounded-xl border border-slate-100 bg-white p-4 transition hover:border-blue-200 hover:bg-slate-50 md:p-5"
                  >
                    <div className="relative">
                      <div
                        className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-xl ${style.icon}`}
                      >
                        <Icon size={21} />
                      </div>
                    </div>

                    <div className="min-w-0 flex-1">

                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <div className="flex flex-wrap items-center gap-2">
                          <h3 className="font-bold text-slate-800">
                            {getModuleLabel(item.module)} {item.action}
                          </h3>

                          <span
                            className={`rounded-full border px-3 py-1 text-xs font-semibold ${style.badge}`}
                          >
                            {item.action}
                          </span>
                        </div>

                        <span className="flex items-center gap-1 text-xs text-slate-400">
                          <Clock size={14} />
                          {formatDate(item.createdAt)}
                        </span>
                      </div>

                      <p className="mt-2 text-sm leading-6 text-slate-600">
                        {item.description}
                      </p>

                      <div className="mt-4 flex flex-wrap items-center gap-4 text-xs text-slate-400">
                        <span className="flex items-center gap-1.5">
                          <Layers size={14} />
                          {getModuleLabel(item.module)}
                        </span>

                        <span className="flex items-center gap-1.5">
                          <User size={14} />
                          {item.user?.name || "CRM User"}
                        </span>

                        <span className="flex items-center gap-1.5">
                          <CalendarDays size={14} />
                          {new Date(item.createdAt).toLocaleDateString("en-IN")}
                        </span>
                      </div>
                    </div>
                  </div>
                );
              })}

            </div>
          )}
        </div>

        {/* FOOTER */}
        {!loading && !error && (
          <div className="border-t border-slate-100 bg-slate-50 px-5 py-4">
            <p className="text-xs text-slate-500">
              Showing {filteredActivities.length} of {activities.length} activities
            </p>
          </div>
        )}
      </div>
    </div>
  );
}

export default ActivityLogs;
