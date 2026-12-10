import React, { useMemo, useState } from 'react';
import { FaArrowRight } from 'react-icons/fa';
import Ribbons from './Ribbons';

const EMERALD_RIBBON_COLORS = ['#00D084', '#10B981', '#FF7A1A'];
const TANGERINE_RIBBON_COLORS = ['#FF6B00', '#FB923C', '#00D084'];

const ModuleRibbonCard = ({
  index,
  title,
  desc,
  icon,
  openLabel,
  onClick,
  reducedMotion = false
}) => {
  const isEmerald = index % 2 === 0;
  const [isHovered, setIsHovered] = useState(false);
  const [entryMouse, setEntryMouse] = useState(null);

  const ribbonColors = useMemo(
    () => (isEmerald ? EMERALD_RIBBON_COLORS : TANGERINE_RIBBON_COLORS),
    [isEmerald]
  );

  const handleMouseEnter = (e) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const x = ((e.clientX - rect.left) / Math.max(rect.width, 1)) * 2 - 1;
    const y = ((e.clientY - rect.top) / Math.max(rect.height, 1)) * -2 + 1;
    setEntryMouse({ x, y });
    setIsHovered(true);
  };

  const handleMouseLeave = () => {
    setIsHovered(false);
  };

  const handleTouchStart = (e) => {
    if (e.touches && e.touches.length) {
      const rect = e.currentTarget.getBoundingClientRect();
      const x = ((e.touches[0].clientX - rect.left) / Math.max(rect.width, 1)) * 2 - 1;
      const y = ((e.touches[0].clientY - rect.top) / Math.max(rect.height, 1)) * -2 + 1;
      setEntryMouse({ x, y });
    }
    setIsHovered(true);
  };

  return (
    <div
      className={`glass-card landing-module-card module-ribbon-box ${
        isEmerald ? 'module-card-emerald' : 'module-card-tangerine'
      } ${isHovered ? 'is-hovered' : ''} d-flex flex-column justify-content-between`}
      onClick={onClick}
      onMouseEnter={handleMouseEnter}
      onMouseLeave={handleMouseLeave}
      onTouchStart={handleTouchStart}
      role="button"
      tabIndex={0}
      onKeyDown={(e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          onClick();
        }
      }}
    >
      {/* Brighter Resting Curved Ribbon Motif */}
      <svg
        className="module-resting-ribbon"
        viewBox="0 0 400 200"
        preserveAspectRatio="none"
        aria-hidden="true"
      >
        <path
          d="M-20,155 C75,85 155,175 255,100 C320,50 370,80 420,40"
          fill="none"
          stroke={isEmerald ? '#10B981' : '#F97316'}
          strokeWidth="34"
          strokeLinecap="round"
          opacity="0.2"
        />
        <path
          d="M-20,175 C95,115 170,190 275,118 C340,72 385,98 425,62"
          fill="none"
          stroke={isEmerald ? '#FF7A1A' : '#10B981'}
          strokeWidth="20"
          strokeLinecap="round"
          opacity="0.18"
        />
      </svg>

      {/* Active OGL WebGL Ribbons Layer (mounted on hover/touch for clean WebGL context reuse) */}
      {isHovered && !reducedMotion && (
        <div className="module-ribbon-webgl-layer">
          <Ribbons
            colors={ribbonColors}
            baseThickness={46 + (index % 3) * 4}
            baseSpring={0.045}
            baseFriction={0.86}
            offsetFactor={0.075}
            speedMultiplier={0.5}
            maxAge={660}
            pointCount={52}
            enableFade
            enableShaderEffect
            effectAmplitude={1.85}
            initialMouse={entryMouse}
          />
        </div>
      )}

      {/* Foreground Module Content */}
      <div className="module-ribbon-content">
        <div className="d-flex align-items-center justify-content-between gap-2 mb-3">
          <div className="d-flex align-items-center gap-3">
            <div
              className={`landing-icon-box mb-0 ${
                isEmerald ? 'module-icon-emerald' : 'module-icon-tangerine'
              }`}
              style={{ width: '44px', height: '44px', fontSize: '1.15rem' }}
            >
              {icon}
            </div>
            <h6 className="fw-bold mb-0">{title}</h6>
          </div>
          <span
            className={`module-index-pill ${
              isEmerald ? 'module-pill-emerald' : 'module-pill-tangerine'
            }`}
          >
            0{index + 1}
          </span>
        </div>

        <p className="text-muted small mb-3" style={{ lineHeight: 1.55 }}>
          {desc}
        </p>
      </div>

      {/* Floating Minimalist Action Pill */}
      <div className="module-ribbon-footer d-flex align-items-center justify-content-between">
        <span
          className={`module-open-pill small fw-semibold d-inline-flex align-items-center gap-2 ${
            isEmerald ? 'module-link-emerald' : 'module-link-tangerine'
          }`}
        >
          <span>{openLabel}</span>
          <FaArrowRight size={11} className="module-arrow-icon" />
        </span>
      </div>

      {/* Interactive Bottom Accent Highlight Bar (scaleX 0 -> 1 on hover) */}
      <span
        className={`module-ribbon-accent-bar ${
          isEmerald ? 'accent-emerald' : 'accent-tangerine'
        }`}
        aria-hidden="true"
      />
    </div>
  );
};

export default ModuleRibbonCard;
