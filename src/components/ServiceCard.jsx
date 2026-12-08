import React from 'react';

export default function ServiceCard({ id, title, subtitle, icon: Icon, onClick }) {
  return (
    <button
      type="button"
      className="service-card"
      onClick={() => onClick({ id, title })}
      aria-label={`${title}${subtitle ? ` - ${subtitle}` : ''}`}
    >
      <div className="card-icon-wrapper" aria-hidden="true">
        <Icon className="service-icon" size={32} strokeWidth={2.2} />
      </div>
      <div className="card-text-group">
        <h3 className="card-title">{title}</h3>
        {subtitle && <p className="card-subtitle">{subtitle}</p>}
      </div>
    </button>
  );
}
