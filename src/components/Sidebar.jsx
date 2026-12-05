import React from 'react';
import { NavLink } from 'react-router-dom';
import { MdDashboard } from 'react-icons/md';
import {
  FaHome,
  FaUserPlus,
  FaUsers,
  FaRoute,
  FaHouseUser,
  FaClipboardList,
  FaChartBar,
  FaMapMarkedAlt,
  FaTint,
  FaFileAlt,
  FaTasks
} from 'react-icons/fa';
import { useLanguage } from '../context/LanguageContext';

const Sidebar = ({ isOpen, onClose }) => {
  const { t } = useLanguage();

  const navItems = [
    { path: '/', label: t('home'), icon: <FaHome size={18} /> },
    { path: '/dashboard', label: t('dashboard'), icon: <MdDashboard size={19} /> },
    { path: '/registration', label: t('maternalRegistration'), icon: <FaUserPlus size={18} /> },
    { path: '/beneficiaries', label: t('beneficiaryDetails'), icon: <FaUsers size={18} /> },
    { path: '/tracking', label: t('relocationTracking'), icon: <FaRoute size={18} /> },
    { path: '/bwh', label: t('birthWaitingHome'), icon: <FaHouseUser size={18} /> },
    { path: '/survey', label: t('fieldSurvey'), icon: <FaClipboardList size={18} /> },
    { path: '/analytics', label: t('researchAnalytics'), icon: <FaChartBar size={18} /> },
    { path: '/map', label: t('districtMap'), icon: <FaMapMarkedAlt size={18} /> },
    { path: '/blood-bank', label: t('bloodBank'), icon: <FaTint size={18} /> },
    { path: '/reports', label: t('reports'), icon: <FaFileAlt size={18} /> },
    { path: '/operations', label: 'Operations & Data Tools', icon: <FaTasks size={18} /> }
  ];

  return (
    <aside className={`sidebar ${isOpen ? '' : 'closed'}`}>
      <div className="pt-3 pb-2 px-3 border-bottom border-secondary border-opacity-25">
        <small className="text-uppercase text-info fw-semibold" style={{ fontSize: '0.7rem', letterSpacing: '0.08em' }}>
          ASR District Portal
        </small>
      </div>

      <nav className="flex-grow-1 py-2">
        {navItems.map((item) => (
          <NavLink
            key={item.path}
            to={item.path}
            end={item.path === '/'}
            onClick={onClose}
            className={({ isActive }) => `sidebar-nav-item ${isActive ? 'active' : ''}`}
          >
            <span className="d-flex align-items-center">{item.icon}</span>
            <span>{item.label}</span>
          </NavLink>
        ))}
      </nav>

      <div className="p-3 border-top border-secondary border-opacity-25 d-flex align-items-center justify-content-between">
        <span className="badge bg-info bg-opacity-25 text-info">{t('sampleData')}</span>
        <small className="text-secondary">v1.0.0</small>
      </div>
    </aside>
  );
};

export default Sidebar;
