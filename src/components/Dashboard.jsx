import React, { useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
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
import { getFromStorage, STORAGE_KEYS } from '../utils/storage';
import { useLanguage } from '../context/LanguageContext';
import { useTheme } from '../context/ThemeContext';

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
      (r) => r.deliveryStatus === 'Institutional' || r.relocationStatus === 'Delivered' || r.relocationStatus === 'Completed'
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
          backgroundColor: 'rgba(14, 165, 233, 0.8)',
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

  return (
    <div className="animate-fade-in">
      {/* Sample Data Banner */}
      <div className="alert alert-info d-flex align-items-center gap-2 border-0 shadow-sm mb-3">
        <FaExclamationTriangle className="text-info flex-shrink-0" />
        <small className="fw-medium">{t('sampleDataNotice')}</small>
      </div>

      {/* Welcome Banner */}
      <div className="welcome-banner mb-4 d-flex flex-column flex-md-row justify-content-between align-items-md-center gap-3">
        <div>
          <h4 className="fw-bold mb-1">{t('systemTitle')}</h4>
          <p className="mb-0 opacity-90">{t('systemSubtitle')}</p>
        </div>
        <div className="d-flex flex-wrap gap-2">
          <button
            className="btn btn-light btn-sm fw-semibold text-primary d-flex align-items-center gap-2 rounded-pill px-3"
            onClick={() => navigate('/registration')}
          >
            <FaUserPlus /> {t('newRegistration')}
          </button>
          <button
            className="btn btn-outline-light btn-sm fw-semibold d-flex align-items-center gap-2 rounded-pill px-3"
            onClick={() => navigate('/analytics')}
          >
            <FaChartBar /> {t('researchAnalytics')}
          </button>
        </div>
      </div>

      {/* Stats Cards */}
      <div className="stats-grid mb-4">
        <StatsCard
          title={t('totalRegistered')}
          value={stats.totalRegistered}
          icon={<FaUsers size={22} />}
          color="#0d6efd"
          onClick={() => navigate('/beneficiaries')}
        />
        <StatsCard
          title={t('womenRelocated')}
          value={stats.womenRelocated}
          icon={<FaRoute size={22} />}
          color="#14b8a6"
          onClick={() => navigate('/tracking')}
        />
        <StatsCard
          title={t('awaitingRelocation')}
          value={stats.awaitingRelocation}
          icon={<FaClock size={22} />}
          color="#f59e0b"
          onClick={() => navigate('/tracking')}
        />
        <StatsCard
          title={t('bwhOccupancy')}
          value={stats.bwhOccupancy}
          suffix="%"
          icon={<FaBed size={22} />}
          color="#8b5cf6"
          onClick={() => navigate('/bwh')}
        />
        <StatsCard
          title={t('institutionalDeliveries')}
          value={stats.institutionalDeliveries}
          icon={<FaBaby size={22} />}
          color="#ec4899"
          onClick={() => navigate('/tracking')}
        />
        <StatsCard
          title={t('pendingFollowUps')}
          value={stats.pendingFollowUps}
          icon={<FaExclamationTriangle size={22} />}
          color="#ef4444"
          onClick={() => navigate('/tracking')}
        />
        <StatsCard
          title={t('completedSurveys')}
          value={stats.completedSurveys}
          icon={<FaClipboardCheck size={22} />}
          color="#22c55e"
          onClick={() => navigate('/survey')}
        />
      </div>

      {/* Charts */}
      <div className="row g-3 mb-4">
        <div className="col-lg-5">
          <div className="glass-card chart-card">
            <h6 className="fw-bold mb-3">{t('mandalWiseDistribution')}</h6>
            <div style={{ height: '270px' }}>
              <Bar data={mandalChartData} options={chartOptions} />
            </div>
          </div>
        </div>
        <div className="col-lg-3">
          <div className="glass-card chart-card">
            <h6 className="fw-bold mb-3">{t('relocationOverview')}</h6>
            <div style={{ height: '270px' }}>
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
          <div className="glass-card chart-card">
            <h6 className="fw-bold mb-3">Monthly Registrations (Sample)</h6>
            <div style={{ height: '270px' }}>
              <Line data={monthlyTrendData} options={chartOptions} />
            </div>
          </div>
        </div>
      </div>

      {/* Recent Registrations */}
      <div className="glass-card p-3">
        <div className="d-flex justify-content-between align-items-center mb-3">
          <h6 className="fw-bold mb-0">{t('recentRegistrations')}</h6>
          <button className="btn btn-sm btn-outline-primary rounded-pill" onClick={() => navigate('/beneficiaries')}>
            View All
          </button>
        </div>
        <div className="table-responsive">
          <table className="table table-hover align-middle mb-0">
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
              {beneficiaries.slice(0, 5).map((b) => (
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
    </div>
  );
};

export default Dashboard;
