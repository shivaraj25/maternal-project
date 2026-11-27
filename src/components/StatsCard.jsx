import React, { useEffect, useState } from 'react';

const StatsCard = ({ title, value, icon, color, suffix = '', onClick }) => {
  const [displayValue, setDisplayValue] = useState(0);

  useEffect(() => {
    const target = Number(value) || 0;
    const duration = 1000;
    const startTime = performance.now();
    let frameId;

    const animate = (now) => {
      const elapsed = now - startTime;
      const progress = Math.min(elapsed / duration, 1);
      const eased = 1 - Math.pow(1 - progress, 3);
      setDisplayValue(Math.round(target * eased));
      if (progress < 1) {
        frameId = requestAnimationFrame(animate);
      }
    };

    frameId = requestAnimationFrame(animate);
    return () => cancelAnimationFrame(frameId);
  }, [value]);

  return (
    <div
      className="glass-card card-hover stat-card d-flex align-items-center justify-content-between"
      style={{ borderLeft: `4px solid ${color}` }}
      onClick={onClick}
    >
      <div>
        <div className="text-muted small fw-semibold mb-1">{title}</div>
        <div className="fs-3 fw-bold" style={{ color }}>
          {displayValue}
          {suffix}
        </div>
      </div>
      <div
        className="d-flex align-items-center justify-content-center rounded-circle"
        style={{
          width: '52px',
          height: '52px',
          backgroundColor: `${color}22`,
          color
        }}
      >
        {icon}
      </div>
    </div>
  );
};

export default StatsCard;
