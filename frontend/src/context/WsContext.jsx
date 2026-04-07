import React, { createContext, useContext, useEffect, useRef, useState, useCallback } from 'react';

const WsContext = createContext(null);

export function WsProvider({ children }) {
  const ws = useRef(null);
  const [connected, setConnected] = useState(false);
  const [notifications, setNotifications] = useState([]);
  const listeners = useRef([]);

  const addListener = useCallback((fn) => {
    listeners.current.push(fn);
    return () => { listeners.current = listeners.current.filter(l => l !== fn); };
  }, []);

  useEffect(() => {
    function connect() {
      const socket = new WebSocket('ws://localhost:4000');
      ws.current = socket;

      socket.onopen = () => { setConnected(true); console.log('WS connected'); };
      socket.onclose = () => {
        setConnected(false);
        setTimeout(connect, 3000);
      };
      socket.onerror = () => socket.close();
      socket.onmessage = (e) => {
        try {
          const data = JSON.parse(e.data);
          if (data.type !== 'CONNECTED') {
            const notif = {
              id: Date.now(),
              ...data,
              time: new Date().toLocaleTimeString(),
            };
            setNotifications(prev => [notif, ...prev].slice(0, 50));
            listeners.current.forEach(fn => fn(data));
          }
        } catch {}
      };
    }
    connect();
    return () => { if (ws.current) ws.current.close(); };
  }, []);

  const clearNotification = (id) => setNotifications(prev => prev.filter(n => n.id !== id));
  const clearAll = () => setNotifications([]);

  return (
    <WsContext.Provider value={{ connected, notifications, addListener, clearNotification, clearAll }}>
      {children}
    </WsContext.Provider>
  );
}

export function useWs() {
  return useContext(WsContext);
}
