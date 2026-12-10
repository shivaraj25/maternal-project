import React, { useEffect, useMemo, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  FaArrowDown,
  FaArrowRight,
  FaArrowUp,
  FaChartBar,
  FaChevronLeft,
  FaChevronRight,
  FaClipboardList,
  FaFileAlt,
  FaGlobe,
  FaHandsHelping,
  FaHeart,
  FaHospital,
  FaHouseUser,
  FaMapMarkedAlt,
  FaMoon,
  FaPhoneAlt,
  FaRedo,
  FaRoute,
  FaShieldAlt,
  FaSun,
  FaTimes,
  FaTint,
  FaUserPlus,
  FaUsers
} from 'react-icons/fa';
import { MdDashboard } from 'react-icons/md';
import { getFromStorage, STORAGE_KEYS } from '../utils/storage';
import { useLanguage } from '../context/LanguageContext';
import { useTheme } from '../context/ThemeContext';
import MaternalJourney3D from './MaternalJourney3D';
import ModuleRibbonCard from './ModuleRibbonCard';
import './LandingPage.css';

const STAGE_SCROLL_TARGETS = [0.02, 0.21, 0.35, 0.5, 0.64, 0.78, 0.94];

const getStageFromProgress = (p) => {
  if (p < 0.14) return 0;
  if (p < 0.28) return 1;
  if (p < 0.43) return 2;
  if (p < 0.57) return 3;
  if (p < 0.71) return 4;
  if (p < 0.85) return 5;
  return 6;
};

const LandingPage = () => {
  const navigate = useNavigate();
  const { language, setLanguage, t } = useLanguage();
  const { darkMode, toggleDarkMode } = useTheme();

  const trackRef = useRef(null);
  const progressRef = useRef(0);
  const progressBarRef = useRef(null);

  const [activeStage, setActiveStage] = useState(0);
  const [selectedHotspot, setSelectedHotspot] = useState(null);
  const [reducedMotion, setReducedMotion] = useState(() =>
    typeof window !== 'undefined' && window.matchMedia
      ? window.matchMedia('(prefers-reduced-motion: reduce)').matches
      : false
  );

  const beneficiaries = getFromStorage(STORAGE_KEYS.BENEFICIARIES) || [];
  const bwhs = getFromStorage(STORAGE_KEYS.BWH) || [];
  const surveys = getFromStorage(STORAGE_KEYS.SURVEYS) || [];
  const bloodBanks = getFromStorage(STORAGE_KEYS.BLOOD_BANK) || [];

  const bloodSummary = useMemo(() => {
    const groups = ['O+', 'A+', 'B+', 'AB+', 'O-', 'A-', 'B-', 'AB-'];
    const totals = {};
    let totalUnits = 0;
    groups.forEach((g) => {
      totals[g] = 0;
    });
    bloodBanks.forEach((bank) => {
      groups.forEach((g) => {
        const val = Number((bank.stock && bank.stock[g]) || 0);
        totals[g] += val;
        totalUnits += val;
      });
    });
    return {
      totalUnits,
      banksCount: bloodBanks.length,
      topGroups: ['O+', 'A+', 'B+', 'AB+'].map((g) => ({ group: g, units: totals[g] }))
    };
  }, [bloodBanks]);

  useEffect(() => {
    if (typeof window === 'undefined' || !window.matchMedia) return undefined;
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    const onChange = (e) => setReducedMotion(e.matches);
    mq.addEventListener('change', onChange);
    return () => mq.removeEventListener('change', onChange);
  }, []);

  useEffect(() => {
    const onScroll = () => {
      const track = trackRef.current;
      if (!track) return;
      const rect = track.getBoundingClientRect();
      const scrollable = Math.max(rect.height - window.innerHeight, 1);
      const raw = -rect.top / scrollable;
      const clamped = Math.max(0, Math.min(1, raw));

      progressRef.current = clamped;
      if (progressBarRef.current) {
        progressBarRef.current.style.transform = `scaleX(${clamped})`;
      }

      const nextStage = getStageFromProgress(clamped);
      setActiveStage((prev) => {
        if (prev !== nextStage) {
          setSelectedHotspot(null);
          return nextStage;
        }
        return prev;
      });
    };

    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll, { passive: true });
    return () => {
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onScroll);
    };
  }, []);

  const jumpToStage = (stageIndex) => {
    const track = trackRef.current;
    if (!track) return;
    const idx = Math.max(0, Math.min(STAGE_SCROLL_TARGETS.length - 1, stageIndex));
    const rect = track.getBoundingClientRect();
    const trackTop = window.scrollY + rect.top;
    const scrollable = Math.max(rect.height - window.innerHeight, 1);
    const targetY = trackTop + STAGE_SCROLL_TARGETS[idx] * scrollable;

    setSelectedHotspot(null);
    window.scrollTo({
      top: targetY,
      behavior: reducedMotion ? 'auto' : 'smooth'
    });
  };

  const scrollToClosing = () => {
    const el = document.getElementById('impact');
    if (el) {
      el.scrollIntoView({ behavior: reducedMotion ? 'auto' : 'smooth' });
    }
  };

  const stages = useMemo(
    () => [
      {
        id: 0,
        navLabel: t('tribeStep0Label'),
        tag: t('tribeStep0Tag'),
        title: t('tribeHeroTitle'),
        copy: t('tribeHeroDesc'),
        icon: <FaHeart />,
        badgeBg: '#FEE2E2',
        badgeColor: '#C86D51',
        isHero: true
      },
      {
        id: 1,
        navLabel: t('tribeStep1Label'),
        tag: t('tribeStep1Tag'),
        title: t('landingStep1Title'),
        copy: t('landingStep1Desc'),
        icon: <FaUserPlus />,
        badgeBg: '#DBEAFE',
        badgeColor: '#2563EB'
      },
      {
        id: 2,
        navLabel: t('tribeStep2Label'),
        tag: t('tribeStep2Tag'),
        title: t('landingStep2Title'),
        copy: t('landingStep2Desc'),
        icon: <FaRoute />,
        badgeBg: '#CCFBF1',
        badgeColor: '#0D9488'
      },
      {
        id: 3,
        navLabel: t('tribeStep3Label'),
        tag: t('tribeStep3Tag'),
        title: t('landingStep3Title'),
        copy: t('landingStep3Desc'),
        icon: <FaHouseUser />,
        badgeBg: '#DCFCE7',
        badgeColor: '#15803D'
      },
      {
        id: 4,
        navLabel: t('tribeStep4Label'),
        tag: t('tribeStep4Tag'),
        title: t('landingStep4Title'),
        copy: t('landingStep4Desc'),
        icon: <FaHandsHelping />,
        badgeBg: '#FEF3C7',
        badgeColor: '#D97706'
      },
      {
        id: 5,
        navLabel: '05',
        tag: t('tribeStep5Tag'),
        title: t('landingStep5Title'),
        copy: t('landingStep5Desc'),
        icon: <FaTint />,
        badgeBg: '#FEE2E2',
        badgeColor: '#DC2626',
        isBloodBank: true
      },
      {
        id: 6,
        navLabel: '06',
        tag: t('tribeStep6Tag'),
        title: t('landingStep6Title'),
        copy: t('landingStep6Desc'),
        icon: <FaHospital />,
        badgeBg: '#E0F2FE',
        badgeColor: '#0284C7',
        isFinal: true
      }
    ],
    [t]
  );

  const hotspots = useMemo(
    () => [
      {
        id: 'rural-home',
        stage: 0,
        screenPos: { left: '72%', top: '36%' },
        color: '#C86D51',
        shortLabel: 'Rural Home',
        stat: '18–35 km to Hospital',
        detail: 'Tribal hamlets sit across hilly terrain where timely transit before labor is vital.'
      },
      {
        id: 'expectant-mother',
        stage: 0,
        screenPos: { left: '50%', top: '44%' },
        color: '#F59E0B',
        shortLabel: 'Expectant Mother',
        stat: 'Early Care Outreach',
        detail: 'Identifying expectant mothers early connects families with local ASHA support.'
      },
      {
        id: 'asha-tablet',
        stage: 1,
        screenPos: { left: '46%', top: '62%' },
        color: '#2563EB',
        shortLabel: 'ASHA Digital Tablet',
        stat: 'ANC & Risk Log',
        detail: 'Digital registration records EDD, ANC visits, distance, and high-risk flags.'
      },
      {
        id: 'mother-outreach',
        stage: 1,
        screenPos: { left: '66%', top: '40%' },
        color: '#3B82F6',
        shortLabel: 'Risk & Distance Check',
        stat: '>10 km Priority',
        detail: 'Automated distance tracking schedules proactive relocation before due dates.'
      },
      {
        id: 'transport-van',
        stage: 2,
        screenPos: { left: '54%', top: '52%' },
        color: '#0D9488',
        shortLabel: '108 Emergency Ambulance',
        stat: 'Scheduled Pickup',
        detail: 'Dedicated rural vehicles transport mothers safely before emergency onset.'
      },
      {
        id: 'hill-road',
        stage: 2,
        screenPos: { left: '26%', top: '58%' },
        color: '#14B8A6',
        shortLabel: 'EDD Window Transit',
        stat: '10–14 Days Prior',
        detail: 'Coordinated dispatch assigns the closest Birth Waiting Home ahead of EDD.'
      },
      {
        id: 'bwh-cottage',
        stage: 3,
        screenPos: { left: '43%', top: '56%' },
        color: '#15803D',
        shortLabel: 'BWH Care & Welcome',
        stat: `${bwhs.length} Active Homes`,
        detail: 'Safe shelter, 3 hot nutritious meals a day, and calm pre-delivery checkups.'
      },
      {
        id: 'bwh-water-care',
        stage: 3,
        screenPos: { left: '78%', top: '58%' },
        color: '#0EA5E9',
        shortLabel: 'Clean Water & Hygiene',
        stat: '24/7 Sanitation & ANC',
        detail: 'Purified drinking water, sanitation access, and daily vitals monitoring.'
      },
      {
        id: 'chc-hospital',
        stage: 4,
        screenPos: { left: '55%', top: '34%' },
        color: '#D97706',
        shortLabel: 'CHC / Area Hospital',
        stat: 'Institutional Delivery',
        detail: '24/7 skilled birth attendance, emergency obstetrics, and blood bank backup.'
      },
      {
        id: 'hospital-ambulance',
        stage: 4,
        screenPos: { left: '72%', top: '62%' },
        color: '#F59E0B',
        shortLabel: 'Safe Arrival & Follow-up',
        stat: '42-Day Continuity',
        detail: 'Seamless handover and postnatal visits safeguard mother and newborn.'
      },
      {
        id: 'bloodbank-storage',
        stage: 5,
        screenPos: { left: '43%', top: '56%' },
        color: '#DC2626',
        shortLabel: 'O+ & B+ Red Blood Cells',
        stat: `${bloodSummary.totalUnits} Units Ready`,
        detail: `Monitored across ${bloodSummary.banksCount} ASR district blood banks for zero-delay care.`
      },
      {
        id: 'bloodbank-drop',
        stage: 5,
        screenPos: { left: '84%', top: '48%' },
        color: '#EF4444',
        shortLabel: 'Cold-Chain Blood Vault',
        stat: '24/7 Rapid Dispatch',
        detail: 'Immediate blood group matching protects mothers with severe anemia or hemorrhage.'
      },
      {
        id: 'ward-mother-baby',
        stage: 6,
        screenPos: { left: '61%', top: '42%' },
        color: '#0284C7',
        shortLabel: 'Mother & Newborn Care',
        stat: 'Postnatal Ward',
        detail: 'Warm skin-to-skin bonding, breastfeeding support, and pediatric checkups.'
      },
      {
        id: 'ward-hygiene',
        stage: 6,
        screenPos: { left: '25%', top: '55%' },
        color: '#14B8A6',
        shortLabel: 'Clean Maternity Ward',
        stat: '24/7 Nursing Support',
        detail: 'Clean sunlit recovery beds with continuous vitals monitoring.'
      }
    ],
    [bwhs.length, bloodSummary.totalUnits, bloodSummary.banksCount]
  );

  const currentStage = stages[activeStage];

  const modules = [
    {
      path: '/dashboard',
      title: t('dashboard'),
      desc: t('homeCardDashboardDesc'),
      icon: <MdDashboard />,
      color: 'text-primary bg-primary bg-opacity-10'
    },
    {
      path: '/registration',
      title: t('maternalRegistration'),
      desc: t('homeCardRegDesc'),
      icon: <FaUserPlus />,
      color: 'text-info bg-info bg-opacity-10'
    },
    {
      path: '/tracking',
      title: t('relocationTracking'),
      desc: t('homeCardTrackDesc'),
      icon: <FaRoute />,
      color: 'text-success bg-success bg-opacity-10'
    },
    {
      path: '/bwh',
      title: t('birthWaitingHome'),
      desc: t('homeCardBwhDesc'),
      icon: <FaHouseUser />,
      color: 'text-warning bg-warning bg-opacity-10'
    },
    {
      path: '/survey',
      title: t('fieldSurvey'),
      desc: t('homeCardSurveyDesc'),
      icon: <FaClipboardList />,
      color: 'text-primary bg-primary bg-opacity-10'
    },
    {
      path: '/analytics',
      title: t('researchAnalytics'),
      desc: t('homeCardAnalyticsDesc'),
      icon: <FaChartBar />,
      color: 'text-info bg-info bg-opacity-10'
    },
    {
      path: '/map',
      title: t('districtMap'),
      desc: t('homeCardMapDesc'),
      icon: <FaMapMarkedAlt />,
      color: 'text-success bg-success bg-opacity-10'
    },
    {
      path: '/blood-bank',
      title: t('bloodBank'),
      desc: t('homeCardBloodBankDesc'),
      icon: <FaTint />,
      color: 'text-danger bg-danger bg-opacity-10'
    },
    {
      path: '/reports',
      title: t('reports'),
      desc: t('homeCardReportsDesc'),
      icon: <FaFileAlt />,
      color: 'text-secondary bg-secondary bg-opacity-10'
    }
  ];

  return (
    <div className="landing-page">
      {/* Fixed Warm Glass Header */}
      <header className="landing-header py-2 py-md-3">
        <div className="container d-flex align-items-center justify-content-between gap-2">
          <div
            className="d-flex align-items-center gap-2"
            style={{ cursor: 'pointer' }}
            onClick={() => jumpToStage(0)}
          >
            <div className="tribe-brand-icon shadow-sm">
              <FaHospital size={18} />
            </div>
            <div className="lh-1">
              <div className="fw-bold fs-6 tribe-brand-name">{t('tribeBrandTitle')}</div>
              <small className="tribe-brand-sub">{t('tribeBrandSub')}</small>
            </div>
          </div>

          <nav className="d-none d-lg-flex align-items-center gap-4">
            <a href="#journey" className="landing-nav-link">
              {t('tribeNavJourney')}
            </a>
            <a href="#impact" className="landing-nav-link">
              {t('tribeNavImpact')}
            </a>
            <a href="#modules" className="landing-nav-link">
              {t('tribeNavModules')}
            </a>
          </nav>

          <div className="d-flex align-items-center gap-2">
            <button
              type="button"
              className="btn btn-sm tribe-header-btn rounded-pill px-3 d-inline-flex align-items-center gap-1"
              onClick={() => setLanguage(language === 'en' ? 'te' : 'en')}
              title="Switch Language"
            >
              <FaGlobe />
              <span className="fw-semibold">{language === 'en' ? 'తెలుగు' : 'EN'}</span>
            </button>

            <button
              type="button"
              className="btn btn-sm tribe-header-btn rounded-circle d-inline-flex align-items-center justify-content-center"
              style={{ width: '34px', height: '34px' }}
              onClick={toggleDarkMode}
              aria-label="Toggle Dark Mode"
              title={darkMode ? 'Switch to Light Mode' : 'Switch to Dark Mode'}
            >
              {darkMode ? <FaSun className="text-warning" /> : <FaMoon />}
            </button>

            <button
              type="button"
              className="btn btn-primary btn-sm rounded-pill px-3 py-2 fw-semibold d-inline-flex align-items-center gap-2 shadow-sm"
              onClick={() => navigate('/dashboard')}
            >
              <span>{t('landingOpenPortal')}</span>
              <FaArrowRight size={12} />
            </button>
          </div>
        </div>

        <div className="journey-progress-track">
          <div ref={progressBarRef} className="journey-progress-fill" />
        </div>
      </header>

      {/* Scroll-Driven 3D Diorama Journey */}
      <section id="journey" ref={trackRef} className="journey-scroll-track" aria-label="3D Maternal Journey">
        <div className="journey-sticky-viewport">
          <MaternalJourney3D
            progressRef={progressRef}
            activeStage={activeStage}
            selectedHotspot={selectedHotspot}
            onSelectHotspot={setSelectedHotspot}
            reducedMotion={reducedMotion}
            hotspots={hotspots}
            loadingText={t('tribeLoading')}
          />

          {/* Top Skip / Hotspot Hint */}
          <div className="journey-top-actions">
            <span className="journey-hint-pill d-none d-md-inline-flex">
              {t('tribeHotspotHint')}
            </span>
            <button
              type="button"
              className="journey-skip-btn"
              onClick={scrollToClosing}
            >
              <span>{t('tribeSkipPortal')}</span>
              <FaArrowDown size={11} />
            </button>
          </div>

          {/* Interactive Hotspot Inspector Card */}
          {selectedHotspot && (
            <div className="hotspot-popover-card animate-fade-in" role="dialog" aria-label={selectedHotspot.shortLabel}>
              <div className="d-flex align-items-center justify-content-between gap-2 mb-1">
                <span
                  className="badge rounded-pill px-2 py-1"
                  style={{ backgroundColor: `${selectedHotspot.color}20`, color: selectedHotspot.color }}
                >
                  {selectedHotspot.stat}
                </span>
                <button
                  type="button"
                  className="btn-close-sm"
                  onClick={() => setSelectedHotspot(null)}
                  aria-label="Close hotspot details"
                >
                  <FaTimes size={11} />
                </button>
              </div>
              <div className="fw-bold small mb-1">{selectedHotspot.shortLabel}</div>
              <p className="mb-0 text-muted" style={{ fontSize: '0.8rem', lineHeight: 1.45 }}>
                {selectedHotspot.detail}
              </p>
            </div>
          )}

          {/* Floating Stage Overlay Card */}
          <div className="container journey-overlay-container">
            <div
              key={activeStage}
              className={`journey-step-card ${reducedMotion ? '' : 'journey-card-animate'}`}
              role="region"
              aria-live="polite"
            >
              <div className="d-flex align-items-center justify-content-between gap-2 mb-2">
                <div className="d-flex align-items-center gap-2">
                  <span
                    className="journey-step-badge"
                    style={{
                      backgroundColor: currentStage.badgeBg,
                      color: currentStage.badgeColor
                    }}
                  >
                    {currentStage.icon}
                  </span>
                  <span
                    className="journey-step-tag"
                    style={{ color: currentStage.badgeColor }}
                  >
                    {currentStage.tag}
                  </span>
                </div>

                <div className="d-flex align-items-center gap-1">
                  <button
                    type="button"
                    className="journey-arrow-btn"
                    onClick={() => jumpToStage(activeStage - 1)}
                    disabled={activeStage === 0}
                    aria-label="Previous stage"
                  >
                    <FaChevronLeft size={11} />
                  </button>
                  <button
                    type="button"
                    className="journey-arrow-btn"
                    onClick={() => jumpToStage(activeStage + 1)}
                    disabled={activeStage === stages.length - 1}
                    aria-label="Next stage"
                  >
                    <FaChevronRight size={11} />
                  </button>
                </div>
              </div>

              {currentStage.isHero ? (
                <>
                  <h1 className="journey-card-title mb-2">{currentStage.title}</h1>
                  <p className="journey-card-copy mb-3">{currentStage.copy}</p>

                  <div className="d-flex flex-wrap gap-2 mb-3">
                    <span className="journey-stat-chip">
                      <FaUsers className="text-primary" /> {beneficiaries.length} {t('homeMothersLabel')}
                    </span>
                    <span className="journey-stat-chip">
                      <FaHouseUser className="text-success" /> {bwhs.length} {t('homeBwhLabel')}
                    </span>
                  </div>

                  <div className="d-flex flex-wrap align-items-center justify-content-between gap-2">
                    <div className="journey-scroll-cue">
                      <span className={`journey-scroll-icon ${reducedMotion ? '' : 'bouncing'}`}>
                        <FaArrowDown size={10} />
                      </span>
                      <span>{t('tribeScrollCue')}</span>
                    </div>
                    <button
                      type="button"
                      className="btn btn-sm btn-primary rounded-pill px-3 fw-semibold"
                      onClick={() => jumpToStage(1)}
                    >
                      {t('landingStep1Title')}
                    </button>
                  </div>
                </>
              ) : (
                <>
                  <h2 className="journey-card-title mb-2">{currentStage.title}</h2>
                  <p className="journey-card-copy mb-0">{currentStage.copy}</p>

                  {currentStage.isBloodBank && (
                    <div className="mt-3">
                      <div className="bloodbank-live-grid mb-2">
                        {bloodSummary.topGroups.map((item) => (
                          <div key={item.group} className="bloodbank-unit-pill">
                            <span className="fw-bold text-danger">{item.group}</span>
                            <span>{item.units}u</span>
                          </div>
                        ))}
                      </div>
                      <button
                        type="button"
                        className="btn btn-sm btn-danger rounded-pill px-3 fw-semibold d-inline-flex align-items-center gap-2 shadow-sm"
                        onClick={() => navigate('/blood-bank')}
                      >
                        <FaTint size={11} />
                        <span>{t('bloodBank')}</span>
                      </button>
                    </div>
                  )}

                  {currentStage.isFinal && (
                    <div className="d-flex flex-wrap gap-2 mt-3 pt-1">
                      <button
                        type="button"
                        className="btn btn-primary rounded-pill px-4 fw-semibold d-inline-flex align-items-center gap-2 shadow-sm"
                        onClick={() => navigate('/dashboard')}
                      >
                        <span>{t('tribeCtaLearn')}</span>
                        <FaArrowRight size={12} />
                      </button>
                      <button
                        type="button"
                        className="btn btn-outline-light rounded-pill px-3 fw-semibold d-inline-flex align-items-center gap-2"
                        onClick={() => navigate('/registration')}
                      >
                        <FaUserPlus size={12} />
                        <span>{t('tribeCtaRegister')}</span>
                      </button>
                      <button
                        type="button"
                        className="btn btn-link text-white text-decoration-none btn-sm d-inline-flex align-items-center gap-1"
                        onClick={() => jumpToStage(0)}
                      >
                        <FaRedo size={11} />
                        <span>{t('tribeReplay')}</span>
                      </button>
                    </div>
                  )}
                </>
              )}
            </div>
          </div>
        </div>
      </section>

      {/* Closing Impact Metrics & Portal Modules */}
      <main className="tribe-closing-section">
        <section id="impact" className="py-5">
          <div className="container">
            <div className="glass-card p-4 p-lg-5 mb-5">
              <div className="row align-items-center g-4">
                <div className="col-lg-6">
                  <span
                    className="badge rounded-pill px-3 py-2 mb-3 d-inline-flex align-items-center gap-2"
                    style={{ backgroundColor: '#FEF3C7', color: '#D97706' }}
                  >
                    <FaHeart /> {t('tribeHeroBadge')}
                  </span>
                  <h2 className="fw-bold mb-3">{t('tribeClosingTitle')}</h2>
                  <p className="text-muted mb-4" style={{ lineHeight: 1.7 }}>
                    {t('tribeClosingDesc')}
                  </p>

                  <div className="row g-3 mb-4">
                    <div className="col-4">
                      <div className="tribe-metric-box">
                        <div className="fs-4 fw-bold text-primary">{beneficiaries.length}</div>
                        <small className="text-muted">{t('homeMothersLabel')}</small>
                      </div>
                    </div>
                    <div className="col-4">
                      <div className="tribe-metric-box">
                        <div className="fs-4 fw-bold text-success">{bwhs.length}</div>
                        <small className="text-muted">{t('homeBwhLabel')}</small>
                      </div>
                    </div>
                    <div className="col-4">
                      <div className="tribe-metric-box">
                        <div className="fs-4 fw-bold text-info">{surveys.length}</div>
                        <small className="text-muted">{t('homeSurveysLabel')}</small>
                      </div>
                    </div>
                  </div>

                  <div className="d-flex flex-wrap gap-3">
                    <button
                      type="button"
                      className="btn btn-primary btn-lg rounded-pill px-4 d-inline-flex align-items-center gap-2 shadow"
                      onClick={() => navigate('/dashboard')}
                    >
                      <span>{t('tribeCtaLearn')}</span>
                      <FaArrowRight />
                    </button>
                    <button
                      type="button"
                      className="btn btn-outline-primary btn-lg rounded-pill px-4 d-inline-flex align-items-center gap-2"
                      onClick={() => navigate('/map')}
                    >
                      <FaMapMarkedAlt />
                      <span>{t('tribeCtaSupport')}</span>
                    </button>
                  </div>
                </div>

                <div className="col-lg-6">
                  <div className="position-relative">
                    <div className="landing-hero-img-wrap" style={{ backgroundColor: '#fef3c7' }}>
                      <img
                        src="/images/mother-baby-real.jpg"
                        alt="Mother gently holding and feeding her newborn baby at a Birth Waiting Home"
                        className="img-fluid w-100 d-block"
                        style={{ objectFit: 'cover', maxHeight: '390px' }}
                        loading="lazy"
                      />
                    </div>
                    <div className="glass-card px-3 py-2 position-absolute bottom-0 start-0 m-3 shadow">
                      <div className="small fw-bold text-primary d-flex align-items-center gap-2">
                        <FaShieldAlt className="text-success" />
                        <span>{t('homeImageCaption')}</span>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* System Modules Grid */}
        <section id="modules" className="modules-emerald-tangerine-section py-5">
          <div className="container">
            <div className="text-center mx-auto mb-5" style={{ maxWidth: '720px' }}>
              <h2 className="fw-bold mb-2 modules-mix-title">{t('homeModulesTitle')}</h2>
              <p className="text-muted mb-0">{t('landingModulesSubtitle')}</p>
            </div>

            <div className="row g-4">
              {modules.map((mod, idx) => (
                <div key={mod.path} className="col-md-6 col-lg-4">
                  <ModuleRibbonCard
                    index={idx}
                    title={mod.title}
                    desc={mod.desc}
                    icon={mod.icon}
                    openLabel={t('openModule')}
                    onClick={() => navigate(mod.path)}
                    reducedMotion={reducedMotion}
                  />
                </div>
              ))}
            </div>
          </div>
        </section>
      </main>

      <footer className="landing-footer landing-big-footer">
        <div className="container">
          {/* Top Pre-Footer Action Banner */}
          <div className="big-footer-cta p-4 p-lg-5 mb-5 d-flex flex-column flex-lg-row align-items-lg-center justify-content-between gap-4">
            <div>
              <span className="badge rounded-pill px-3 py-2 mb-2 bg-white bg-opacity-25 text-white d-inline-flex align-items-center gap-2">
                <FaHeart /> {t('tribeHeroBadge')}
              </span>
              <h3 className="fw-bold text-white mb-1">{t('landingCtaTitle')}</h3>
              <p className="text-white text-opacity-75 mb-0" style={{ maxWidth: '600px' }}>
                {t('landingCtaDesc')}
              </p>
            </div>
            <div className="d-flex flex-wrap gap-2 flex-shrink-0">
              <button
                type="button"
                className="btn btn-light rounded-pill px-4 py-2 fw-semibold text-success d-inline-flex align-items-center gap-2 shadow"
                onClick={() => navigate('/dashboard')}
              >
                <span>{t('enterDashboard')}</span>
                <FaArrowRight size={12} />
              </button>
              <button
                type="button"
                className="btn btn-outline-light rounded-pill px-4 py-2 fw-semibold d-inline-flex align-items-center gap-2"
                onClick={() => navigate('/registration')}
              >
                <FaUserPlus size={12} />
                <span>{t('newRegistration')}</span>
              </button>
            </div>
          </div>

          {/* 4-Column Big Footer Grid */}
          <div className="row g-4 pb-4">
            {/* Col 1: Brand, Mission & Live Counts */}
            <div className="col-lg-4">
              <div className="d-flex align-items-center gap-2 mb-3">
                <div className="tribe-brand-icon shadow-sm">
                  <FaHospital size={18} />
                </div>
                <div className="lh-1">
                  <div className="fw-bold fs-6">{t('tribeBrandTitle')}</div>
                  <small className="text-muted">{t('systemSubtitle')}</small>
                </div>
              </div>
              <p className="text-muted small mb-3" style={{ lineHeight: 1.65 }}>
                {t('homeHeroDesc')}
              </p>
              <div className="d-flex flex-wrap gap-2">
                <span className="big-footer-stat-pill">
                  <FaUsers className="text-success" /> {beneficiaries.length} {t('homeMothersLabel')}
                </span>
                <span className="big-footer-stat-pill">
                  <FaHouseUser className="text-warning" /> {bwhs.length} {t('homeBwhLabel')}
                </span>
                <span className="big-footer-stat-pill">
                  <FaTint className="text-danger" /> {bloodSummary.totalUnits} Blood Units
                </span>
              </div>
            </div>

            {/* Col 2: Care Journey Steps */}
            <div className="col-6 col-lg-2">
              <h6 className="fw-bold mb-3 big-footer-heading">{t('tribeNavJourney')}</h6>
              <ul className="list-unstyled d-flex flex-column gap-2 mb-0">
                {stages.map((st) => (
                  <li key={st.id}>
                    <button
                      type="button"
                      className="big-footer-link-btn"
                      onClick={() => jumpToStage(st.id)}
                    >
                      {st.navLabel} · {st.id === 0 ? t('home') : st.title.replace(/^\d+\.\s*/, '')}
                    </button>
                  </li>
                ))}
              </ul>
            </div>

            {/* Col 3: Portal Modules */}
            <div className="col-6 col-lg-3">
              <h6 className="fw-bold mb-3 big-footer-heading">{t('homeModulesTitle')}</h6>
              <div className="row g-2">
                {modules.map((mod) => (
                  <div key={mod.path} className="col-12 col-sm-6">
                    <button
                      type="button"
                      className="big-footer-link-btn"
                      onClick={() => navigate(mod.path)}
                    >
                      {mod.title}
                    </button>
                  </div>
                ))}
              </div>
            </div>

            {/* Col 4: Emergency & District Coverage */}
            <div className="col-lg-3">
              <h6 className="fw-bold mb-3 big-footer-heading">ASR District Support</h6>
              <div className="big-footer-support-box p-3 mb-3">
                <div className="d-flex align-items-center gap-2 fw-bold text-danger small mb-1">
                  <FaPhoneAlt size={12} />
                  <span>108 / 104 Maternal Helpline</span>
                </div>
                <p className="text-muted mb-2" style={{ fontSize: '0.78rem', lineHeight: 1.5 }}>
                  24/7 emergency ambulance dispatch, Birth Waiting Home coordination & blood bank cross-matching.
                </p>
                <div className="text-muted" style={{ fontSize: '0.74rem' }}>
                  <strong>Mandals:</strong> Paderu · Araku · Chintapalli · Rampachodavaram · Chintoor
                </div>
              </div>

              <div className="d-flex align-items-center justify-content-between gap-2">
                <button
                  type="button"
                  className="btn btn-sm btn-outline-secondary rounded-pill px-3 d-inline-flex align-items-center gap-1"
                  onClick={() => setLanguage(language === 'en' ? 'te' : 'en')}
                >
                  <FaGlobe size={12} />
                  <span>{language === 'en' ? 'తెలుగు (TE)' : 'English (EN)'}</span>
                </button>
                <button
                  type="button"
                  className="btn btn-sm btn-outline-success rounded-pill px-3 d-inline-flex align-items-center gap-1"
                  onClick={() => window.scrollTo({ top: 0, behavior: reducedMotion ? 'auto' : 'smooth' })}
                >
                  <FaArrowUp size={11} />
                  <span>Top</span>
                </button>
              </div>
            </div>
          </div>

          {/* Bottom Legal & Research Bar */}
          <div className="big-footer-bottom pt-4 mt-2 d-flex flex-column flex-md-row align-items-center justify-content-between gap-2 text-center text-md-start">
            <small className="text-muted">{t('landingFooterNote')}</small>
            <small className="text-muted">{t('sampleDataNotice')}</small>
          </div>
        </div>
      </footer>
    </div>
  );
};

export default LandingPage;
