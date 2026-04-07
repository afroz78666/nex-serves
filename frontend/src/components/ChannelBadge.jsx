import React from 'react';

const CHANNEL_CONFIG = {
  phone:    { label: 'Phone',     icon: '📞', cls: 'phone' },
  whatsapp: { label: 'WhatsApp',  icon: '💬', cls: 'whatsapp' },
  email:    { label: 'Email',     icon: '📧', cls: 'email' },
  web:      { label: 'Web',       icon: '🌐', cls: 'web' },
};

export default function ChannelBadge({ channel }) {
  const cfg = CHANNEL_CONFIG[channel] || { label: channel, icon: '📌', cls: 'web' };
  return (
    <span className={`badge badge-${cfg.cls}`}>
      {cfg.icon} {cfg.label}
    </span>
  );
}

export function ChannelIcon({ channel, size = 16 }) {
  const cfg = CHANNEL_CONFIG[channel] || { icon: '📌' };
  return <span style={{ fontSize: size }}>{cfg.icon}</span>;
}
