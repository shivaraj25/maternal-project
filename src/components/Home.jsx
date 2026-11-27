import React from 'react';
import { useNavigate } from 'react-router-dom';
import {
  FaArrowRight,
  FaUserPlus,
  FaRoute,
  FaHouseUser,
  FaClipboardList,
  FaChartBar,
  FaMapMarkedAlt,
  FaTint,
  FaFileAlt,
  FaHeart,
  FaShieldAlt,
  FaUsers
} from 'react-icons/fa';
import { MdDashboard } from 'react-icons/md';
import { getFromStorage, STORAGE_KEYS } from '../utils/storage';
import { useLanguage } from '../context/LanguageContext';

const Home = () => {
  const navigate = useNavigate();
  const { t } = useLanguage();

  const beneficiaries = getFromStorage(STORAGE_KEYS.BENEFICIARIES) || [];
  const bwhs = getFromStorage(STORAGE_KEYS.BWH) || [];
  const surveys = getFromStorage(STORAGE_KEYS.SURVEYS) || [];

  const quickLinks = [
    { path: '/dashboard', title: t('dashboard'), desc: t('homeCardDashboardDesc'), icon: <MdDashboard size={22} />, color: '#0d6efd' },
    { path: '/registration', title: t('maternalRegistration'), desc: t('homeCardRegDesc'), icon: <FaUserPlus size={20} />, color: '#0ea5e9' },
    { path: '/tracking', title: t('relocationTracking'), desc: t('homeCardTrackDesc'), icon: <FaRoute size={20} />, color: '#14b8a6' },
    { path: '/bwh', title: t('birthWaitingHome'), desc: t('homeCardBwhDesc'), icon: <FaHouseUser size={20} />, color: '#8b5cf6' },
    { path: '/survey', title: t('fieldSurvey'), desc: t('homeCardSurveyDesc'), icon: <FaClipboardList size={20} />, color: '#22c55e' },
    { path: '/analytics', title: t('researchAnalytics'), desc: t('homeCardAnalyticsDesc'), icon: <FaChartBar size={20} />, color: '#ec4899' },
    { path: '/map', title: t('districtMap'), desc: t('homeCardMapDesc'), icon: <FaMapMarkedAlt size={20} />, color: '#f59e0b' },
    { path: '/blood-bank', title: t('bloodBank'), desc: t('homeCardBloodBankDesc'), icon: <FaTint size={20} />, color: '#ef4444' },
    { path: '/reports', title: t('reports'), desc: t('homeCardReportsDesc'), icon: <FaFileAlt size={20} />, color: '#6366f1' }
  ];

  return (
    <div className="animate-fade-in">
      {/* Hero Section */}
      <div className="glass-card p-4 p-lg-5 mb-4 overflow-hidden">
        <div className="row align-items-center g-4">
          <div className="col-lg-6">
            <span className="badge rounded-pill px-3 py-2 mb-3 bg-info bg-opacity-10 text-info border border-info border-opacity-25 d-inline-flex align-items-center gap-2">
              <FaHeart /> {t('homeBadge')}
            </span>
            <h1 className="fw-bold display-6 mb-2 gradient-text">
              {t('systemTitle')}
            </h1>
            <h6 className="text-muted fw-semibold mb-3">
              {t('systemSubtitle')}
            </h6>
            <p className="text-muted mb-4" style={{ lineHeight: 1.65 }}>
              {t('homeHeroDesc')}
            </p>

            {/* Quick Live Snapshot */}
            <div className="d-flex flex-wrap gap-3 mb-4">
              <div className="d-flex align-items-center gap-2 px-3 py-2 rounded-3 bg-primary bg-opacity-10">
                <FaUsers className="text-primary" />
                <span className="small fw-semibold">{beneficiaries.length} {t('homeMothersLabel')}</span>
              </div>
              <div className="d-flex align-items-center gap-2 px-3 py-2 rounded-3 bg-success bg-opacity-10">
                <FaHouseUser className="text-success" />
                <span className="small fw-semibold">{bwhs.length} {t('homeBwhLabel')}</span>
              </div>
              <div className="d-flex align-items-center gap-2 px-3 py-2 rounded-3 bg-info bg-opacity-10">
                <FaShieldAlt className="text-info" />
                <span className="small fw-semibold">{surveys.length} {t('homeSurveysLabel')}</span>
              </div>
            </div>

            {/* Primary CTA Buttons */}
            <div className="d-flex flex-wrap gap-3">
              <button
                className="btn btn-primary btn-lg rounded-pill px-4 d-inline-flex align-items-center gap-2 shadow"
                onClick={() => navigate('/dashboard')}
              >
                <span>{t('enterDashboard')}</span>
                <FaArrowRight />
              </button>
              <button
                className="btn btn-outline-primary btn-lg rounded-pill px-4 d-inline-flex align-items-center gap-2"
                onClick={() => navigate('/registration')}
              >
                <FaUserPlus />
                <span>{t('newRegistration')}</span>
              </button>
            </div>
          </div>

          <div className="col-lg-6">
            <div className="position-relative">
              <div
                className="rounded-4 overflow-hidden shadow-lg border border-white border-opacity-50"
                style={{ backgroundColor: '#e0f2fe' }}
              >
                <img
                  src="/images/mother-baby-real.jpg"
                  alt="Mother gently holding and feeding her newborn baby at a Birth Waiting Home"
                  className="img-fluid w-100 d-block"
                  style={{ objectFit: 'cover', maxHeight: '390px' }}
                />
              </div>
              <div
                className="glass-card px-3 py-2 position-absolute bottom-0 start-0 m-3 shadow"
                style={{ backdropFilter: 'blur(12px)' }}
              >
                <div className="small fw-bold text-primary d-flex align-items-center gap-2">
                  <FaHeart className="text-danger" />
                  <span>{t('homeImageCaption')}</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Quick Module Directory */}
      <div className="mb-3 d-flex justify-content-between align-items-center">
        <h5 className="fw-bold mb-0">{t('homeModulesTitle')}</h5>
        <span className="badge bg-info bg-opacity-10 text-info">{t('sampleData')}</span>
      </div>

      <div className="row g-3 mb-4">
        {quickLinks.map((item) => (
          <div className="col-sm-6 col-lg-3" key={item.path}>
            <div
              className="glass-card card-hover p-3 h-100 d-flex flex-column justify-content-between"
              style={{ cursor: 'pointer', borderTop: `3px solid ${item.color}` }}
              onClick={() => navigate(item.path)}
            >
              <div>
                <div
                  className="d-inline-flex align-items-center justify-content-center rounded-circle mb-3"
                  style={{ width: '44px', height: '44px', backgroundColor: `${item.color}1f`, color: item.color }}
                >
                  {item.icon}
                </div>
                <h6 className="fw-bold mb-1">{item.title}</h6>
                <p className="text-muted small mb-0">{item.desc}</p>
              </div>
              <div className="mt-3 small fw-semibold d-flex align-items-center gap-1" style={{ color: item.color }}>
                <span>{t('openModule')}</span>
                <FaArrowRight size={12} />
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Academic Notice */}
      <div className="alert alert-info border-0 shadow-sm small mb-0">
        {t('sampleDataNotice')}
      </div>
    </div>
  );
};

export default Home;
