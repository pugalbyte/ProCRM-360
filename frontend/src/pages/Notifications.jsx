
import { useState } from "react";
import {
  Bell,
  UserPlus,
  Target,
  ShoppingCart,
  CheckCheck,
  X,
  Clock,
} from "lucide-react";

function Notifications({
  notifications = [],
  onClose,
  onMarkRead,
  onNavigate,
}) {
  const [showAll, setShowAll] = useState(false);

  const unreadCount = notifications.filter(
    (item) => !item.read
  ).length;

  const displayedNotifications = showAll
    ? notifications
    : notifications.slice(0, 5);

  function getIcon(type) {
    if (type === "customer") return UserPlus;
    if (type === "lead") return Target;
    return ShoppingCart;
  }

  function handleNotificationClick(item) {
    onMarkRead(item.id);

    if (onNavigate) {
      onNavigate(item.type);
    }

    onClose();
  }

  return (
    <div className="notification-panel">
      <div className="notification-header">
        <div>
          <h3>
            <Bell size={19} /> Notifications
          </h3>
          <small>{unreadCount} unread notifications</small>
        </div>

        <button onClick={onClose} className="notification-close">
          <X size={19} />
        </button>
      </div>

      <div className="notification-actions">
        <button onClick={() => onMarkRead()}>
          <CheckCheck size={15} />
          Mark all as read
        </button>
      </div>

      <div className="notification-list">
        {displayedNotifications.length === 0 ? (
          <div className="notification-empty">
            <Bell size={30} />
            <p>No notifications yet</p>
          </div>
        ) : (
          displayedNotifications.map((item) => {
            const Icon = getIcon(item.type);

            return (
              <div
                key={item.id}
                className={`notification-item ${
                  item.read ? "read" : "unread"
                }`}
                onClick={() => handleNotificationClick(item)}
              >
                <div className="notification-icon">
                  <Icon size={19} />
                </div>

                <div className="notification-content">
                  <strong>{item.title}</strong>
                  <p>{item.message}</p>
                  <small>
                    <Clock size={12} />
                    {item.time}
                  </small>
                </div>

                {!item.read && (
                  <span className="notification-unread-dot" />
                )}
              </div>
            );
          })
        )}
      </div>

      {notifications.length > 5 && (
        <button
          className="notification-view-all"
          onClick={() => setShowAll(!showAll)}
        >
          {showAll ? "Show less" : "View all notifications"}
        </button>
      )}
    </div>
  );
}

export default Notifications;
