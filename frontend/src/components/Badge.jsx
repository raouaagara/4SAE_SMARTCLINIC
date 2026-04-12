import React from 'react';

const Badge = ({ type, text }) => {
  let color = 'var(--text-light)';
  let bg = 'var(--background-gray)';
  let extraClass = '';
  
  if (type === 'Critical' || type === 'WAITING' || type === 'red') {
    color = 'var(--danger-color)';
    bg = 'var(--danger-bg)';
    if (type === 'Critical') extraClass = 'blink';
  } else if (type === 'Medium' || type === 'IN_PROGRESS' || type === 'orange' || type === 'High') {
    color = 'var(--warning-color)';
    bg = 'var(--warning-bg)';
    // Note: I grouped High into orange/warning map for now as per common UI.
  } else if (type === 'Low' || type === 'TREATED' || type === 'green') {
    color = 'var(--success-color)';
    bg = 'var(--success-bg)';
  } else if (type === 'ARCHIVED') {
    color = 'var(--text-light)';
    bg = '#e2e8f0';
  }

  return (
    <span className={`status-badge ${extraClass}`} style={{ color: color, backgroundColor: bg }}>
      {text || type}
    </span>
  );
};

export default Badge;
