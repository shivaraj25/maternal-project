import React from 'react';
import { useNavigate } from 'react-router-dom';
import { FaArrowRight, FaUserPlus, FaHouseUser, FaHeart, FaShieldAlt, FaUsers } from 'react-icons/fa';
import { getFromStorage, STORAGE_KEYS } from '../utils/storage';
import { useLanguage } from '../context/LanguageContext';

const Home = () => {
  const navigate = useNavigate();
  const { t } = useLanguage();

  const beneficiaries = getFromStorage(STORAGE_KEYS.BENEFICIARIES) || [];
  const bwhs = getFromStorage(STORAGE_KEYS.BWH) || [];
  const surveys = getFromStorage(STORAGE_KEYS.SURVEYS) || [];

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

    </div>
  );
};

export default Home;
