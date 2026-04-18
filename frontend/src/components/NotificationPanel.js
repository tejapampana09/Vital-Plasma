import React from 'react';

const NotificationPanel = ({ notifications = [] }) => {
  return (
    <div className="notification-panel">
      <h3>Notifications</h3>
      {notifications.length === 0 ? (
        <p>No notifications</p>
      ) : (
        <div className="notifications-list">
          {notifications.map((notif, idx) => (
            <div key={idx} className="notification-item">
              <p>{notif.message}</p>
              <small>{new Date(notif.timestamp).toLocaleString()}</small>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default NotificationPanel;
