import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  FaBars,
  FaHospital,
  FaSearch,
  FaBell,
  FaSun,
  FaMoon,
  FaGlobe
} from 'react-icons/fa';
import { useLanguage } from '../context/LanguageContext';
import { useTheme } from '../context/ThemeContext';

const Navbar = ({ toggleSidebar, globalSearch, setGlobalSearch }) => {
  const { language, setLanguage, t } = useLanguage();
  const { darkMode, toggleDarkMode } = useTheme();
  const [showNotifications, setShowNotifications] = useState(false);
  const [showLangMenu, setShowLangMenu] = useState(false);
  const navigate = useNavigate();

  const notifications = [
    { id: 1, text: 'ASR-2024-016 follow-up overdue (Sample)', time: '15m ago', type: 'warning' },
    { id: 2, text: 'Paderu BWH bed occupancy at 70% (Sample)', time: '1h ago', type: 'info' },
    { id: 3, text: 'New field survey SRV-015 recorded (Sample)', time: '3h ago', type: 'success' }
  ];

  const handleSearchKeyDown = (e) => {
    if (e.key === 'Enter' && globalSearch.trim()) {
      navigate('/beneficiaries');
    }
  };

  return (
    <nav className="top-navbar d-flex align-items-center justify-content-between">
      <div className="d-flex align-items-center gap-3">
        <button
          className="nav-icon-btn"
          onClick={toggleSidebar}
          aria-label="Toggle Sidebar"
          title="Toggle Sidebar"
        >
          <FaBars />
        </button>
        <div
          className="d-flex align-items-center gap-2 text-white"
          style={{ cursor: 'pointer' }}
          onClick={() => navigate('/')}
        >
          <FaHospital size={22} />
          <div className="d-flex flex-column lh-1">
            <span className="fw-bold fs-6">MRMS</span>
            <small className="d-none d-sm-inline opacity-75" style={{ fontSize: '0.7rem' }}>
              ASR Tribal District (Demo)
            </small>
          </div>
        </div>
      </div>

      <div className="d-none d-md-flex position-relative align-items-center">
        <FaSearch
          className="position-absolute text-white opacity-75"
          style={{ left: '13px', fontSize: '0.85rem' }}
        />
        <input
          type="text"
          className="navbar-search"
          placeholder={t('searchPlaceholder')}
          value={globalSearch}
          onChange={(e) => setGlobalSearch(e.target.value)}
          onKeyDown={handleSearchKeyDown}
        />
      </div>

      <div className="d-flex align-items-center gap-2 position-relative">
        {/* Language Switcher */}
        <div className="position-relative">
          <button
            className="btn btn-sm text-white d-flex align-items-center gap-1 rounded-pill px-3"
            style={{ background: 'rgba(255,255,255,0.16)', border: '1px solid rgba(255,255,255,0.25)' }}
            onClick={() => {
              setShowLangMenu((prev) => !prev);
              setShowNotifications(false);
            }}
          >
            <FaGlobe />
            <span className="fw-semibold">{language === 'en' ? 'EN' : 'తెలుగు'}</span>
          </button>
          {showLangMenu && (
            <div
              className="dropdown-menu dropdown-menu-end show shadow-lg border-0 mt-2"
              style={{ position: 'absolute', right: 0, minWidth: '140px' }}
            >
              <button
                className={`dropdown-item ${language === 'en' ? 'active' : ''}`}
                onClick={() => {
                  setLanguage('en');
                  setShowLangMenu(false);
                }}
              >
                English (EN)
              </button>
              <button
                className={`dropdown-item ${language === 'te' ? 'active' : ''}`}
                onClick={() => {
                  setLanguage('te');
                  setShowLangMenu(false);
                }}
              >
                తెలుగు (TE)
              </button>
            </div>
          )}
        </div>

        {/* Dark/Light Mode */}
        <button
          className="nav-icon-btn"
          onClick={toggleDarkMode}
          aria-label="Toggle Dark Mode"
          title={darkMode ? 'Switch to Light Mode' : 'Switch to Dark Mode'}
        >
          {darkMode ? <FaSun className="text-warning" /> : <FaMoon />}
        </button>

        {/* Notifications */}
        <div className="position-relative">
          <button
            className="nav-icon-btn position-relative"
            onClick={() => {
              setShowNotifications((prev) => !prev);
              setShowLangMenu(false);
            }}
            aria-label="Notifications"
          >
            <FaBell />
            <span
              className="position-absolute top-0 start-100 translate-middle badge rounded-pill bg-danger"
              style={{ fontSize: '0.65rem' }}
            >
              {notifications.length}
            </span>
          </button>

          {showNotifications && (
            <div
              className="card shadow-lg border-0 mt-2 p-2"
              style={{ position: 'absolute', right: 0, width: '300px', zIndex: 1050 }}
            >
              <div className="d-flex justify-content-between align-items-center px-2 py-1 border-bottom">
                <span className="fw-bold small">{t('notifications')}</span>
                <span className="badge bg-primary-subtle text-primary">{t('sampleData')}</span>
              </div>
              <div className="list-group list-group-flush">
                {notifications.map((n) => (
                  <div key={n.id} className="list-group-item border-0 px-2 py-2 bg-transparent">
                    <div className="small fw-medium">{n.text}</div>
                    <small className="text-muted" style={{ fontSize: '0.72rem' }}>{n.time}</small>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </nav>
  );
};

export default Navbar;
