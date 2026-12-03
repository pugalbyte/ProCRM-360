
import { useEffect, useState } from "react";
import {
  Activity,
  UserPlus,
  Pencil,
  Trash2,
  RefreshCw,
  Clock,
  AlertCircle,
} from "lucide-react";
import API from "../api";

function ActivityLogs() {
  const [activities, setActivities] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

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
        throw new Error("Unable to load activities");
      }

      const data = await response.json();
      setActivities(data);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchActivities();
  }, []);

  const getIcon = (action) => {
    if (action === "Created") return <UserPlus size={18} />;
    if (action === "Updated") return <Pencil size={18} />;
    if (action === "Deleted") return <Trash2 size={18} />;
    return <Activity size={18} />;
  };

  const getColor = (action) => {
    if (action === "Created") return "bg-green-100 text-green-700";
    if (action === "Updated") return "bg-blue-100 text-blue-700";
    if (action === "Deleted") return "bg-red-100 text-red-700";
    return "bg-gray-100 text-gray-700";
  };

  const formatDate = (date) => {
    return new Date(date).toLocaleString("en-IN", {
      dateStyle: "medium",
      timeStyle: "short",
    });
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-gray-800">
            Activity Logs
          </h1>
          <p className="mt-1 text-gray-500">
            Track all your CRM activities in one place.
          </p>
        </div>

        <button
          onClick={fetchActivities}
          className="flex items-center gap-2 rounded-lg bg-blue-600 px-4 py-2 text-white hover:bg-blue-700"
        >
          <RefreshCw size={17} />
          Refresh
        </button>
      </div>

      <div className="rounded-xl border bg-white p-5 shadow-sm">
        <div className="flex items-center gap-3">
          <div className="rounded-lg bg-blue-100 p-3 text-blue-700">
            <Activity size={24} />
          </div>
          <div>
            <p className="text-sm text-gray-500">Total Activities</p>
            <h2 className="text-2xl font-bold text-gray-800">
              {activities.length}
            </h2>
          </div>
        </div>
      </div>

      <div className="rounded-xl border bg-white p-5 shadow-sm">
        <h2 className="mb-5 text-lg font-semibold text-gray-800">
          Recent Activities
        </h2>

        {loading ? (
          <p className="py-8 text-center text-gray-500">
            Loading activities...
          </p>
        ) : error ? (
          <div className="flex items-center gap-2 py-8 text-center text-red-600">
            <AlertCircle size={18} />
            {error}
          </div>
        ) : activities.length === 0 ? (
          <p className="py-8 text-center text-gray-500">
            No activities found.
          </p>
        ) : (
          <div className="space-y-4">
            {activities.map((item) => (
              <div
                key={item._id}
                className="flex gap-4 rounded-lg border p-4"
              >
                <div
                  className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-full ${getColor(item.action)}`}
                >
                  {getIcon(item.action)}
                </div>

                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <h3 className="font-semibold text-gray-800">
                      {item.module} {item.action}
                    </h3>
                    <span className="text-xs text-gray-500">
                      {item.action}
                    </span>
                  </div>

                  <p className="mt-1 text-sm text-gray-600">
                    {item.description}
                  </p>

                  <div className="mt-2 flex items-center gap-2 text-xs text-gray-400">
                    <Clock size={14} />
                    {formatDate(item.createdAt)}
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

export default ActivityLogs;
