import React, { useEffect, useMemo, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  BarElement,
  Title,
  Tooltip,
  Legend,
  ArcElement,
  PointElement,
  LineElement,
  Filler
} from 'chart.js';
import { Bar, Doughnut, Line } from 'react-chartjs-2';
import {
  FaUsers,
  FaRoute,
  FaClock,
  FaBed,
  FaBaby,
  FaExclamationTriangle,
  FaClipboardCheck,
  FaUserPlus,
  FaChartBar
} from 'react-icons/fa';
import StatsCard from './StatsCard';
import DashboardHero3D from './DashboardHero3D';
import { getFromStorage, STORAGE_KEYS } from '../utils/storage';
import { useLanguage } from '../context/LanguageContext';
import { useTheme } from '../context/ThemeContext';

gsap.registerPlugin(ScrollTrigger);

ChartJS.register(
  CategoryScale,
  LinearScale,
  BarElement,
  Title,
  Tooltip,
  Legend,
  ArcElement,
  PointElement,
  LineElement,
  Filler
);

const Dashboard = () => {
  const { t } = useLanguage();
  const { darkMode } = useTheme();
  const navigate = useNavigate();

  const rootRef = useRef(null);
  const heroRef = useRef(null);
  const orb1Ref = useRef(null);
  const orb2Ref = useRef(null);
  const heroPointerRef = useRef({ x: 0, y: 0 });
  const orbQuickRef = useRef({ x1: null, y1: null, x2: null, y2: null });

  const [reducedMotion, setReducedMotion] = useState(() =>
    typeof window !== 'undefined' && window.matchMedia
      ? window.matchMedia('(prefers-reduced-motion: reduce)').matches
      : false
  );

  useEffect(() => {
    if (typeof window === 'undefined' || !window.matchMedia) return undefined;
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    const onChange = (e) => setReducedMotion(e.matches);
    mq.addEventListener('change', onChange);
    return () => mq.removeEventListener('change', onChange);
  }, []);

  const beneficiaries = getFromStorage(STORAGE_KEYS.BENEFICIARIES) || [];
  const relocations = getFromStorage(STORAGE_KEYS.RELOCATIONS) || [];
  const bwhs = getFromStorage(STORAGE_KEYS.BWH) || [];
  const surveys = getFromStorage(STORAGE_KEYS.SURVEYS) || [];

  const stats = useMemo(() => {
    const totalRegistered = beneficiaries.length;
    const womenRelocated = beneficiaries.filter((b) =>
      ['Relocated', 'Delivered', 'Completed'].includes(b.relocationStatus)
    ).length;
    const awaitingRelocation = beneficiaries.filter((b) =>
      ['Registered', 'Pending', 'Planned'].includes(b.relocationStatus)
    ).length;
    const totalBeds = bwhs.reduce((sum, b) => sum + Number(b.totalBeds || 0), 0);
    const occupiedBeds = bwhs.reduce((sum, b) => sum + Number(b.occupiedBeds || 0), 0);
    const bwhOccupancy = totalBeds > 0 ? Math.round((occupiedBeds / totalBeds) * 100) : 0;
    const institutionalDeliveries = relocations.filter(
      (r) =>
        r.deliveryStatus === 'Institutional' ||
        r.relocationStatus === 'Delivered' ||
        r.relocationStatus === 'Completed'
    ).length;
    const pendingFollowUps = relocations.filter(
      (r) => r.followUpStatus === 'Pending' || r.followUpStatus === 'Overdue'
    ).length;
    const completedSurveys = surveys.length;

    return {
      totalRegistered,
      womenRelocated,
      awaitingRelocation,
      bwhOccupancy,
      institutionalDeliveries,
      pendingFollowUps,
      completedSurveys
    };
  }, [beneficiaries, relocations, bwhs, surveys]);

  const textColor = darkMode ? '#e2e8f0' : '#334155';
  const gridColor = darkMode ? 'rgba(255,255,255,0.08)' : 'rgba(15,23,42,0.06)';

  const mandalChartData = useMemo(() => {
    const counts = {};
    beneficiaries.forEach((b) => {
      counts[b.mandal] = (counts[b.mandal] || 0) + 1;
    });
    return {
      labels: Object.keys(counts),
      datasets: [
        {
          label: t('totalRegistered'),
          data: Object.values(counts),
          backgroundColor: 'rgba(14, 165, 233, 0.82)',
          borderColor: '#0ea5e9',
          borderWidth: 1,
          borderRadius: 6
        }
      ]
    };
  }, [beneficiaries, t]);

  const statusChartData = useMemo(() => {
    const counts = {};
    beneficiaries.forEach((b) => {
      counts[b.relocationStatus] = (counts[b.relocationStatus] || 0) + 1;
    });
    return {
      labels: Object.keys(counts),
      datasets: [
        {
          data: Object.values(counts),
          backgroundColor: ['#3b82f6', '#f59e0b', '#8b5cf6', '#14b8a6', '#22c55e', '#059669'],
          borderWidth: 2,
          borderColor: darkMode ? '#1e293b' : '#ffffff'
        }
      ]
    };
  }, [beneficiaries, darkMode]);

  const monthlyTrendData = useMemo(() => {
    const months = {};
    beneficiaries.forEach((b) => {
      const m = (b.registrationDate || '2024-08').slice(0, 7);
      months[m] = (months[m] || 0) + 1;
    });
    const sorted = Object.keys(months).sort();
    return {
      labels: sorted,
      datasets: [
        {
          label: t('maternalRegistration'),
          data: sorted.map((m) => months[m]),
          borderColor: '#14b8a6',
          backgroundColor: 'rgba(20, 184, 166, 0.2)',
          fill: true,
          tension: 0.35
        }
      ]
    };
  }, [beneficiaries, t]);

  const chartOptions = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: { legend: { labels: { color: textColor } } },
    scales: {
      x: { ticks: { color: textColor }, grid: { color: gridColor } },
      y: { ticks: { color: textColor }, grid: { color: gridColor } }
    }
  };

  const getStatusClass = (status) => {
    const map = {
      Registered: 'badge-registered',
      Pending: 'badge-pending',
      Planned: 'badge-planned',
      Relocated: 'badge-relocated',
      Delivered: 'badge-delivered',
      Completed: 'badge-completed'
    };
    return map[status] || 'badge-registered';
  };

  // Master GSAP + ScrollTrigger animations inside gsap.context()
  useEffect(() => {
    if (reducedMotion || !rootRef.current) return undefined;

    const ctx = gsap.context(() => {
      // Hero CSS 3D parallax orbs quickTo
      if (orb1Ref.current && orb2Ref.current) {
        orbQuickRef.current.x1 = gsap.quickTo(orb1Ref.current, 'x', { duration: 0.65, ease: 'power3.out' });
        orbQuickRef.current.y1 = gsap.quickTo(orb1Ref.current, 'y', { duration: 0.65, ease: 'power3.out' });
        orbQuickRef.current.x2 = gsap.quickTo(orb2Ref.current, 'x', { duration: 0.8, ease: 'power3.out' });
        orbQuickRef.current.y2 = gsap.quickTo(orb2Ref.current, 'y', { duration: 0.8, ease: 'power3.out' });
      }

      // Staggered Hero Welcome entrance
      gsap.from('.hero-anim-item', {
        y: 22,
        opacity: 0,
        rotationX: 8,
        duration: 0.72,
        stagger: 0.09,
        ease: 'power3.out',
        transformPerspective: 1000,
        clearProps: 'transform,opacity'
      });

      // Staggered 3D KPI cards entrance (leaves rotateX/rotateY untouched for StatsCard quickTo)
      gsap.from('.stats-grid .stat-card-3d', {
        y: 28,
        opacity: 0,
        duration: 0.68,
        stagger: 0.06,
        ease: 'power3.out',
        clearProps: 'y,opacity'
      });

      // Staggered 3D Chart Panels reveal on scroll
      gsap.from('.dashboard-charts-section .chart-card-3d', {
        y: 38,
        rotationX: 8,
        scale: 0.96,
        opacity: 0,
        duration: 0.78,
        stagger: 0.12,
        ease: 'power3.out',
        transformPerspective: 1100,
        clearProps: 'transform,opacity',
        scrollTrigger: {
          trigger: '.dashboard-charts-section',
          start: 'top 86%',
          once: true
        }
      });

      // Recent Registrations card & table rows staggered reveal on scroll
      gsap.from('.recent-registrations-card', {
        y: 34,
        rotationX: 6,
        opacity: 0,
        duration: 0.75,
        ease: 'power3.out',
        transformPerspective: 1100,
        clearProps: 'transform,opacity',
        scrollTrigger: {
          trigger: '.recent-registrations-card',
          start: 'top 88%',
          once: true
        }
      });

      gsap.from('.recent-table tbody tr', {
        y: 16,
        opacity: 0,
        duration: 0.5,
        stagger: 0.07,
        ease: 'power2.out',
        clearProps: 'transform,opacity',
        scrollTrigger: {
          trigger: '.recent-table',
          start: 'top 90%',
          once: true
        }
      });
    }, rootRef);

    return () => {
      ctx.revert();
      orbQuickRef.current = { x1: null, y1: null, x2: null, y2: null };
    };
  }, [reducedMotion]);

  const handleHeroPointerMove = (e) => {
    if (!heroRef.current) return;
    const rect = heroRef.current.getBoundingClientRect();
    const nx = ((e.clientX - rect.left) / Math.max(rect.width, 1)) * 2 - 1;
    const ny = -(((e.clientY - rect.top) / Math.max(rect.height, 1)) * 2 - 1);

    heroPointerRef.current = { x: nx, y: ny };

    if (!reducedMotion) {
      if (orbQuickRef.current.x1) orbQuickRef.current.x1(nx * 24);
      if (orbQuickRef.current.y1) orbQuickRef.current.y1(-ny * 18);
      if (orbQuickRef.current.x2) orbQuickRef.current.x2(-nx * 30);
      if (orbQuickRef.current.y2) orbQuickRef.current.y2(ny * 22);
    }
  };

  const handleHeroPointerLeave = () => {
    heroPointerRef.current = { x: 0, y: 0 };
    if (!reducedMotion) {
      if (orbQuickRef.current.x1) orbQuickRef.current.x1(0);
      if (orbQuickRef.current.y1) orbQuickRef.current.y1(0);
      if (orbQuickRef.current.x2) orbQuickRef.current.x2(0);
      if (orbQuickRef.current.y2) orbQuickRef.current.y2(0);
    }
  };

  const handleMagneticMove = (e) => {
    if (reducedMotion) return;
    const btn = e.currentTarget;
    const rect = btn.getBoundingClientRect();
    const dx = ((e.clientX - rect.left) / Math.max(rect.width, 1) - 0.5) * 10;
    const dy = ((e.clientY - rect.top) / Math.max(rect.height, 1) - 0.5) * 8;
    gsap.to(btn, { x: dx, y: dy, scale: 1.04, duration: 0.28, ease: 'power2.out' });
  };

  const handleMagneticLeave = (e) => {
    if (reducedMotion) return;
    gsap.to(e.currentTarget, { x: 0, y: 0, scale: 1, duration: 0.35, ease: 'power2.out' });
  };

  const recentBeneficiaries = beneficiaries.slice(0, 5);

  const kpiCards = [
    {
      title: t('totalRegistered'),
      value: stats.totalRegistered,
      icon: <FaUsers size={22} />,
      color: '#0d6efd',
      onClick: () => navigate('/beneficiaries')
    },
    {
      title: t('womenRelocated'),
      value: stats.womenRelocated,
      icon: <FaRoute size={22} />,
      color: '#14b8a6',
      onClick: () => navigate('/tracking')
    },
    {
      title: t('awaitingRelocation'),
      value: stats.awaitingRelocation,
      icon: <FaClock size={22} />,
      color: '#f59e0b',
      onClick: () => navigate('/tracking')
    },
    {
      title: t('bwhOccupancy'),
      value: stats.bwhOccupancy,
      suffix: '%',
      icon: <FaBed size={22} />,
      color: '#8b5cf6',
      onClick: () => navigate('/bwh')
    },
    {
      title: t('institutionalDeliveries'),
      value: stats.institutionalDeliveries,
      icon: <FaBaby size={22} />,
      color: '#ec4899',
      onClick: () => navigate('/tracking')
    },
    {
      title: t('pendingFollowUps'),
      value: stats.pendingFollowUps,
      icon: <FaExclamationTriangle size={22} />,
      color: '#ef4444',
      onClick: () => navigate('/tracking')
    },
    {
      title: t('completedSurveys'),
      value: stats.completedSurveys,
      icon: <FaClipboardCheck size={22} />,
      color: '#22c55e',
      onClick: () => navigate('/survey')
    }
  ];

  return (
    <div ref={rootRef} className="dashboard-3d-stage">
      {/* Sample Data Banner */}
      <div className="alert alert-info d-flex align-items-center gap-2 border-0 shadow-sm mb-3">
        <FaExclamationTriangle className="text-info flex-shrink-0" />
        <small className="fw-medium">{t('sampleDataNotice')}</small>
      </div>

      {/* Hero Welcome Banner with Layered 3D Backdrop */}
      <section className="dashboard-3d-section mb-4">
        <div
          ref={heroRef}
          className="welcome-banner welcome-banner-3d d-flex flex-column flex-md-row justify-content-between align-items-md-center gap-3"
          onPointerMove={handleHeroPointerMove}
          onPointerLeave={handleHeroPointerLeave}
        >
          <DashboardHero3D
            pointerRef={heroPointerRef}
            reducedMotion={reducedMotion}
            darkMode={darkMode}
          />
          <div ref={orb1Ref} className="hero-orb hero-orb-one" aria-hidden="true" />
          <div ref={orb2Ref} className="hero-orb hero-orb-two" aria-hidden="true" />

          <div className="position-relative" style={{ zIndex: 2 }}>
            <h4 className="fw-bold mb-1 hero-anim-item">{t('systemTitle')}</h4>
            <p className="mb-0 opacity-90 hero-anim-item">{t('systemSubtitle')}</p>
          </div>
          <div className="d-flex flex-wrap gap-2 position-relative" style={{ zIndex: 2 }}>
            <button
              className="btn btn-light btn-sm fw-semibold text-primary d-flex align-items-center gap-2 rounded-pill px-3 hero-anim-item hero-magnetic-btn"
              onClick={() => navigate('/registration')}
              onMouseMove={handleMagneticMove}
              onMouseLeave={handleMagneticLeave}
            >
              <FaUserPlus /> {t('newRegistration')}
            </button>
            <button
              className="btn btn-outline-light btn-sm fw-semibold d-flex align-items-center gap-2 rounded-pill px-3 hero-anim-item hero-magnetic-btn"
              onClick={() => navigate('/analytics')}
              onMouseMove={handleMagneticMove}
              onMouseLeave={handleMagneticLeave}
            >
              <FaChartBar /> {t('researchAnalytics')}
            </button>
          </div>
        </div>
      </section>

      {/* 3D KPI Stats Cards */}
      <section className="dashboard-3d-section mb-4">
        <div className="stats-grid">
          {kpiCards.map((card, idx) => (
            <StatsCard
              key={card.title}
              index={idx}
              reducedMotion={reducedMotion}
              title={card.title}
              value={card.value}
              suffix={card.suffix}
              icon={card.icon}
              color={card.color}
              onClick={card.onClick}
            />
          ))}
        </div>
      </section>

      {/* 3D Chart Panels */}
      <section className="dashboard-3d-section dashboard-charts-section mb-4">
        <div className="row g-3">
          <div className="col-lg-5">
            <div className="glass-card chart-card chart-card-3d">
              <div className="chart-card-header d-flex justify-content-between align-items-center mb-3">
                <h6 className="fw-bold mb-0">{t('mandalWiseDistribution')}</h6>
                <span className="chart-metric-badge badge-info-soft">
                  {mandalChartData.labels.length} {t('mandal')}
                </span>
              </div>
              <div className="chart-canvas-wrap" style={{ height: '270px' }}>
                <Bar data={mandalChartData} options={chartOptions} />
              </div>
            </div>
          </div>

          <div className="col-lg-3">
            <div className="glass-card chart-card chart-card-3d">
              <div className="chart-card-header d-flex justify-content-between align-items-center mb-3">
                <h6 className="fw-bold mb-0">{t('relocationOverview')}</h6>
                <span className="chart-metric-badge badge-teal-soft">
                  {statusChartData.labels.length} {t('status')}
                </span>
              </div>
              <div className="chart-canvas-wrap" style={{ height: '270px' }}>
                <Doughnut
                  data={statusChartData}
                  options={{
                    responsive: true,
                    maintainAspectRatio: false,
                    plugins: { legend: { position: 'bottom', labels: { color: textColor } } }
                  }}
                />
              </div>
            </div>
          </div>

          <div className="col-lg-4">
            <div className="glass-card chart-card chart-card-3d">
              <div className="chart-card-header d-flex justify-content-between align-items-center mb-3">
                <h6 className="fw-bold mb-0">Monthly Registrations (Sample)</h6>
                <span className="chart-metric-badge badge-emerald-soft">
                  {monthlyTrendData.labels.length} Months
                </span>
              </div>
              <div className="chart-canvas-wrap" style={{ height: '270px' }}>
                <Line data={monthlyTrendData} options={chartOptions} />
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Recent Registrations */}
      <section className="dashboard-3d-section">
        <div className="glass-card recent-registrations-card p-3">
          <div className="d-flex justify-content-between align-items-center mb-3">
            <h6 className="fw-bold mb-0">{t('recentRegistrations')}</h6>
            <button
              className="btn btn-sm btn-outline-primary rounded-pill px-3"
              onClick={() => navigate('/beneficiaries')}
            >
              View All
            </button>
          </div>
          <div className="table-responsive">
            <table className="table table-hover align-middle mb-0 recent-table">
              <thead>
                <tr>
                  <th>{t('beneficiaryId')}</th>
                  <th>{t('motherName')}</th>
                  <th>{t('village')}</th>
                  <th>{t('mandal')}</th>
                  <th>{t('expectedDeliveryDate')}</th>
                  <th>{t('status')}</th>
                </tr>
              </thead>
              <tbody>
                {recentBeneficiaries.map((b) => (
                  <tr key={b.id}>
                    <td className="fw-semibold text-primary">{b.beneficiaryId}</td>
                    <td>{b.name}</td>
                    <td>{b.village}</td>
                    <td>{b.mandal}</td>
                    <td>{b.edd}</td>
                    <td>
                      <span className={`status-pill ${getStatusClass(b.relocationStatus)}`}>
                        {b.relocationStatus}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </section>
    </div>
  );
};

export default Dashboard;
