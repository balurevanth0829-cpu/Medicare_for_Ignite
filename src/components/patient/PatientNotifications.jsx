import React from 'react';
import { useMediLink } from '../../context/MediLinkContext';
import { Bell, Check, Trash2, Pill, FileText, Calendar, Info } from 'lucide-react';

const PatientNotifications = () => {
  const { notifications, markNotificationRead, deleteNotification } = useMediLink();

  const getIcon = (type) => {
    switch (type) {
      case 'medicine':
        return <Pill size={20} className="text-blue-500" />;
      case 'report':
        return <FileText size={20} className="text-emerald-500" />;
      case 'appointment':
        return <Calendar size={20} className="text-purple-500" />;
      default:
        return <Info size={20} className="text-gray-500" />;
    }
  };

  return (
    <div className="animate-fade-in" style={{ padding: '24px' }}>
      <div className="flex-between mb-24">
        <div>
          <h2 className="section-title m-0">Notifications</h2>
          <p className="text-sm text-secondary m-0">Stay updated on your health reminders and schedule</p>
        </div>
        <div className="flex gap-8 align-center">
          <span className="badge badge-primary flex align-center gap-4">
            <Bell size={14} />
            {notifications.filter(n => !n.read).length} Unread
          </span>
        </div>
      </div>

      <div className="flex-col gap-12">
        {notifications.length === 0 ? (
          <div className="glass-card text-center p-32">
            <Bell size={48} className="text-secondary mb-12" />
            <h3>No Notifications</h3>
            <p className="text-secondary">You are all caught up!</p>
          </div>
        ) : (
          notifications.map(notification => (
            <div 
              key={notification.id} 
              className={`glass-card p-16 flex-between align-center transition-all ${!notification.read ? 'border-left-primary' : 'opacity-80'}`}
              style={{
                borderLeft: !notification.read ? '4px solid var(--primary-color)' : '1px solid var(--border-color)',
                backgroundColor: !notification.read ? 'var(--bg-highlight, rgba(37, 99, 235, 0.03))' : undefined
              }}
            >
              <div className="flex gap-16 align-center">
                <div className="p-12 rounded-full bg-slate-100 flex align-center justify-center">
                  {getIcon(notification.type)}
                </div>
                <div>
                  <div className="flex align-center gap-8 mb-4">
                    <h4 className="m-0 text-base font-semibold">{notification.title}</h4>
                    {!notification.read && (
                      <span className="badge badge-primary text-xs" style={{ padding: '2px 6px' }}>New</span>
                    )}
                  </div>
                  <p className="m-0 text-sm text-secondary mb-4">{notification.message}</p>
                  <span className="text-xs text-tertiary">{notification.time}</span>
                </div>
              </div>

              <div className="flex gap-8 align-center">
                {!notification.read && (
                  <button 
                    onClick={() => markNotificationRead(notification.id)}
                    className="btn btn-outline p-8"
                    title="Mark as read"
                  >
                    <Check size={16} />
                  </button>
                )}
                <button 
                  onClick={() => deleteNotification(notification.id)}
                  className="btn btn-outline p-8 text-red hover-bg-red"
                  title="Delete notification"
                >
                  <Trash2 size={16} />
                </button>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
};

export default PatientNotifications;
