import React from 'react';
import { Link } from 'react-router-dom';
import { FaHeart, FaHospital, FaPhoneAlt, FaShieldAlt } from 'react-icons/fa';
import { useLanguage } from '../context/LanguageContext';

const Footer = () => {
  const { t } = useLanguage();

  const quickLinks = [
    { to: '/', label: t('home') },
    { to: '/dashboard', label: t('dashboard') },
    { to: '/registration', label: t('maternalRegistration') },
    { to: '/bwh', label: t('birthWaitingHome') },
    { to: '/blood-bank', label: t('bloodBank') },
    { to: '/map', label: t('districtMap') },
    { to: '/reports', label: t('reports') }
  ];

  return (
    <footer className="portal-footer no-print mt-auto">
      <div className="content-wrapper py-0">
        <div className="glass-card portal-footer-card p-3 p-md-4">
          <div className="row g-3 align-items-center">
            {/* Brand & District Mission */}
            <div className="col-lg-4">
              <div className="d-flex align-items-center gap-2 mb-1">
                <span className="portal-footer-brand-icon">
                  <FaHospital size={16} />
                </span>
                <div>
                  <div className="fw-bold small">{t('systemTitle')}</div>
                  <div className="text-muted" style={{ fontSize: '0.74rem' }}>
                    {t('systemSubtitle')}
                  </div>
                </div>
              </div>
              <p className="text-muted mb-0 mt-2" style={{ fontSize: '0.76rem', lineHeight: 1.5 }}>
                {t('landingFooterNote')}
              </p>
            </div>

            {/* Quick Navigation Links */}
            <div className="col-lg-5">
              <div className="d-flex flex-wrap gap-2 justify-content-lg-center">
                {quickLinks.map((item) => (
                  <Link key={item.to} to={item.to} className="portal-footer-link">
                    {item.label}
                  </Link>
                ))}
              </div>
            </div>

            {/* Helpline & Demo Status */}
            <div className="col-lg-3 text-lg-end">
              <div className="d-inline-flex align-items-center gap-2 px-3 py-1 rounded-pill portal-footer-helpline mb-2">
                <FaPhoneAlt size={11} className="text-danger" />
                <span className="small fw-semibold">108 / 104 Emergency Care</span>
              </div>
              <div className="d-flex align-items-center justify-content-lg-end gap-2 text-muted" style={{ fontSize: '0.74rem' }}>
                <FaShieldAlt className="text-success" />
                <span>{t('sampleData')} · v1.0.0</span>
                <FaHeart className="text-danger" size={11} />
              </div>
            </div>
          </div>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
