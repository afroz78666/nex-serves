import React, { useState, useEffect, useRef } from 'react';
import { useWs } from '../context/WsContext';

export default function NotificationToast() {
  const { notifications, clearNotification } = useWs();
  const [visible, setVisible] = useState([]);
  const timers = useRef({});

  useEffect(() => {
    if (notifications.length === 0) return;
    const latest = notifications[0];
    if (visible.find(n => n.id === latest.id)) return;
    setVisible(prev => [latest, ...prev].slice(0, 5));
    timers.current[latest.id] = setTimeout(() => {
      setVisible(prev => prev.filter(n => n.id !== latest.id));
      clearNotification(latest.id);
    }, 5000);
    return () => clearTimeout(timers.current[latest.id]);
  }, [notifications]);

  const dismiss = (id) => {
    clearTimeout(timers.current[id]);
    setVisible(prev => prev.filter(n => n.id !== id));
    clearNotification(id);
  };

  const getToastStyle = (type) => {
    switch (type) {
      case 'ORDER_CREATED': return { cls: 'success', icon: '🛒', title: 'New Order' };
      case 'ORDER_STATUS_CHANGED': return { cls: 'info', icon: '🔄', title: 'Status Updated' };
      case 'ORDER_UPDATED': return { cls: 'info', icon: '✏️', title: 'Order Updated' };
      case 'ORDER_DELETED': return { cls: 'warning', icon: '🗑️', title: 'Order Deleted' };
      case 'ALERT': return { cls: 'error', icon: '⚠️', title: 'Alert' };
      default: return { cls: 'info', icon: '📢', title: 'Notification' };
    }
  };

  const getMessage = (n) => {
    if (n.type === 'ORDER_CREATED') return `${n.order?.customerName} — ${n.order?.orderNumber}`;
    if (n.type === 'ORDER_STATUS_CHANGED') return `${n.order?.orderNumber} → ${n.order?.status?.toUpperCase()}`;
    if (n.type === 'ORDER_UPDATED') return `${n.order?.orderNumber} was updated`;
    if (n.type === 'ORDER_DELETED') return `Order removed from system`;
    if (n.type === 'ALERT') return n.message;
    return JSON.stringify(n).slice(0, 80);
  };

  if (visible.length === 0) return null;

  return (
    <div className="toast-container">
      {visible.map(n => {
        const { cls, icon, title } = getToastStyle(n.type);
        return (
          <div key={n.id} className={`toast ${cls}`} style={{ cursor: 'pointer' }} onClick={() => dismiss(n.id)}>
            <div className="toast-icon">{icon}</div>
            <div className="toast-content">
              <div className="toast-title">{title}</div>
              <div className="toast-message">{getMessage(n)}</div>
              <div style={{ fontSize: 11, color: 'var(--text-muted)', marginTop: 2 }}>{n.time} — click to dismiss</div>
            </div>
          </div>
        );
      })}
    </div>
  );
}
