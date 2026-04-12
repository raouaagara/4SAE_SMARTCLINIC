import React from 'react';

const StatsCard = ({ title, value, icon, color }) => {
  return (
    <div className="card" style={{ display: 'flex', alignItems: 'center', gap: '20px' }}>
      <div style={{ 
        width: '64px', height: '64px', borderRadius: '16px', 
        backgroundColor: `${color}15`, color: color,
        display: 'flex', alignItems: 'center', justifyContent: 'center',
        fontSize: '1.8rem',
        boxShadow: `0 4px 10px ${color}10`
      }}>
        {icon}
      </div>
      <div>
        <p style={{ color: 'var(--text-light)', fontSize: '0.9rem', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.05em', marginBottom: '4px' }}>
          {title}
        </p>
        <h3 style={{ fontSize: '2rem', fontWeight: 800, margin: 0, lineHeight: 1 }}>
          {value}
        </h3>
      </div>
    </div>
  );
};

export default StatsCard;
