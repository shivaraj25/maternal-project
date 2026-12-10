import React, { useEffect, useRef, useState } from 'react';
import gsap from 'gsap';

const StatsCard = ({
  title,
  value,
  icon,
  color = '#0d6efd',
  suffix = '',
  onClick,
  index = 0,
  reducedMotion = false
}) => {
  const cardRef = useRef(null);
  const glareRef = useRef(null);
  const quickRef = useRef({
    rotX: null,
    rotY: null,
    scale: null,
    glareX: null,
    glareY: null,
    glareOpacity: null
  });

  const [displayValue, setDisplayValue] = useState(0);

  // GSAP-driven numeric tween & 3D quickTo tilt setup
  useEffect(() => {
    const card = cardRef.current;
    const glare = glareRef.current;
    const target = Number(value) || 0;

    if (reducedMotion) {
      setDisplayValue(target);
      return undefined;
    }

    const ctx = gsap.context(() => {
      const counter = { val: 0 };
      gsap.to(counter, {
        val: target,
        duration: 1.05,
        delay: 0.12 + index * 0.06,
        ease: 'power3.out',
        onUpdate: () => setDisplayValue(Math.round(counter.val))
      });

      if (card) {
        gsap.set(card, {
          transformPerspective: 1000,
          transformStyle: 'preserve-3d'
        });
        quickRef.current.rotX = gsap.quickTo(card, 'rotateX', {
          duration: 0.35,
          ease: 'power2.out'
        });
        quickRef.current.rotY = gsap.quickTo(card, 'rotateY', {
          duration: 0.35,
          ease: 'power2.out'
        });
        quickRef.current.scale = gsap.quickTo(card, 'scale', {
          duration: 0.35,
          ease: 'power2.out'
        });
      }

      if (glare) {
        quickRef.current.glareX = gsap.quickTo(glare, 'x', {
          duration: 0.28,
          ease: 'power2.out'
        });
        quickRef.current.glareY = gsap.quickTo(glare, 'y', {
          duration: 0.28,
          ease: 'power2.out'
        });
        quickRef.current.glareOpacity = gsap.quickTo(glare, 'opacity', {
          duration: 0.3,
          ease: 'power2.out'
        });
      }
    }, cardRef);

    return () => {
      ctx.revert();
      quickRef.current = {
        rotX: null,
        rotY: null,
        scale: null,
        glareX: null,
        glareY: null,
        glareOpacity: null
      };
    };
  }, [value, index, reducedMotion]);

  const handleMouseMove = (e) => {
    if (reducedMotion || !cardRef.current) return;
    const rect = cardRef.current.getBoundingClientRect();
    const px = (e.clientX - rect.left) / Math.max(rect.width, 1);
    const py = (e.clientY - rect.top) / Math.max(rect.height, 1);

    const rotY = (px - 0.5) * 14; // -7deg .. +7deg
    const rotX = (0.5 - py) * 12; // -6deg .. +6deg

    if (quickRef.current.rotX) quickRef.current.rotX(rotX);
    if (quickRef.current.rotY) quickRef.current.rotY(rotY);
    if (quickRef.current.scale) quickRef.current.scale(1.02);

    if (quickRef.current.glareX && quickRef.current.glareY && quickRef.current.glareOpacity) {
      quickRef.current.glareX(e.clientX - rect.left - 110);
      quickRef.current.glareY(e.clientY - rect.top - 110);
      quickRef.current.glareOpacity(0.85);
    }
  };

  const handleMouseLeave = () => {
    if (reducedMotion) return;
    if (quickRef.current.rotX) quickRef.current.rotX(0);
    if (quickRef.current.rotY) quickRef.current.rotY(0);
    if (quickRef.current.scale) quickRef.current.scale(1);
    if (quickRef.current.glareOpacity) quickRef.current.glareOpacity(0);
  };

  return (
    <div
      ref={cardRef}
      className="glass-card stat-card stat-card-3d d-flex align-items-center justify-content-between"
      style={{
        '--card-accent': color,
        '--card-accent-soft': `${color}24`,
        '--card-accent-glow': `${color}38`
      }}
      onClick={onClick}
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
      role="button"
      tabIndex={0}
      onKeyDown={(e) => {
        if ((e.key === 'Enter' || e.key === ' ') && onClick) {
          e.preventDefault();
          onClick();
        }
      }}
    >
      {/* GPU-composited specular cursor spotlight */}
      <div ref={glareRef} className="stat-card-glare" aria-hidden="true" />
      <span className="stat-card-accent-bar" aria-hidden="true" />

      <div className="stat-card-content">
        <div className="text-muted small fw-semibold mb-1">{title}</div>
        <div className="fs-3 fw-bold stat-card-value" style={{ color }}>
          {displayValue}
          {suffix}
        </div>
      </div>

      <div
        className="stat-card-icon-3d d-flex align-items-center justify-content-center rounded-circle"
        style={{
          backgroundColor: `${color}20`,
          color,
          boxShadow: `0 10px 24px ${color}33, inset 0 1px 1px rgba(255,255,255,0.45)`
        }}
      >
        {icon}
      </div>
    </div>
  );
};

export default StatsCard;
