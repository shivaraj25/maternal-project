import React, { useState, useMemo } from 'react';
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
  RadialLinearScale,
  Filler
} from 'chart.js';
import { Bar, Doughnut, Pie, Radar } from 'react-chartjs-2';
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
  RadialLinearScale,
  Filler
);

const Analytics = () => {
  const { t } = useLanguage();
  const { darkMode } = useTheme();
  const [mandalFilter, setMandalFilter] = useState('All');
  const [statusFilter, setStatusFilter] = useState('All');

  const beneficiaries = getFromStorage(STORAGE_KEYS.BENEFICIARIES) || [];
  const relocations = getFromStorage(STORAGE_KEYS.RELOCATIONS) || [];
  const bwhs = getFromStorage(STORAGE_KEYS.BWH) || [];
  const surveys = getFromStorage(STORAGE_KEYS.SURVEYS) || [];

  const mandals = ['All', ...new Set(beneficiaries.map((b) => b.mandal))];
  const statuses = ['All', 'Registered', 'Pending', 'Planned', 'Relocated', 'Delivered', 'Completed'];

  const filteredBeneficiaries = useMemo(() => {
    return beneficiaries.filter((b) => {
      const m = mandalFilter === 'All' || b.mandal === mandalFilter;
      const s = statusFilter === 'All' || b.relocationStatus === statusFilter;
      return m && s;
    });
  }, [beneficiaries, mandalFilter, statusFilter]);

  const filteredSurveys = useMemo(() => {
    return surveys.filter((s) => mandalFilter === 'All' || s.mandal === mandalFilter);
  }, [surveys, mandalFilter]);

  const textColor = darkMode ? '#e2e8f0' : '#334155';
  const gridColor = darkMode ? 'rgba(255,255,255,0.08)' : 'rgba(15,23,42,0.06)';

  const avgAge = filteredBeneficiaries.length
    ? (filteredBeneficiaries.reduce((s, b) => s + Number(b.age || 0), 0) / filteredBeneficiaries.length).toFixed(1)
    : 0;

  const relocatedCount = filteredBeneficiaries.filter((b) =>
    ['Relocated', 'Delivered', 'Completed'].includes(b.relocationStatus)
  ).length;
  const relocationRate = filteredBeneficiaries.length
    ? Math.round((relocatedCount / filteredBeneficiaries.length) * 100)
    : 0;

  // 1. Village-wise relocation
  const villageData = useMemo(() => {
    const map = {};
    filteredBeneficiaries.forEach((b) => {
      if (['Relocated', 'Delivered', 'Completed'].includes(b.relocationStatus)) {
        map[b.village] = (map[b.village] || 0) + 1;
      }
    });
    return {
      labels: Object.keys(map),
      datasets: [{ label: t('womenRelocated'), data: Object.values(map), backgroundColor: '#14b8a6', borderRadius: 6 }]
    };
  }, [filteredBeneficiaries, t]);

  // 2. Mandal-wise distribution
  const mandalData = useMemo(() => {
    const map = {};
    filteredBeneficiaries.forEach((b) => {
      map[b.mandal] = (map[b.mandal] || 0) + 1;
    });
    return {
      labels: Object.keys(map),
      datasets: [{
        data: Object.values(map),
        backgroundColor: ['#0d6efd', '#0ea5e9', '#14b8a6', '#8b5cf6', '#f59e0b', '#ec4899', '#22c55e', '#ef4444']
      }]
    };
  }, [filteredBeneficiaries]);

  // 3. BWH Utilization
  const bwhData = {
    labels: bwhs.map((b) => b.name),
    datasets: [{
      label: '% Occupied',
      data: bwhs.map((b) => Math.round((b.occupiedBeds / (b.totalBeds || 1)) * 100)),
      backgroundColor: '#0ea5e9',
      borderRadius: 6
    }]
  };

  // 4. Institutional delivery stats
  const deliveryData = useMemo(() => {
    const counts = { Institutional: 0, Home: 0, Awaiting: 0 };
    relocations.forEach((r) => {
      if (counts[r.deliveryStatus] !== undefined) counts[r.deliveryStatus]++;
      else counts.Institutional++;
    });
    return {
      labels: Object.keys(counts),
      datasets: [{ data: Object.values(counts), backgroundColor: ['#22c55e', '#f97316', '#f59e0b'] }]
    };
  }, [relocations]);

  // 5. Accessibility Radar
  const radarData = useMemo(() => {
    const total = filteredSurveys.length || 1;
    const pavedRoads = filteredSurveys.filter((s) => s.roadCondition === 'Good/Paved' || s.roadCondition === 'Fair/Gravel').length;
    const aware = filteredSurveys.filter((s) => s.awareOfBWH).length;
    const hasTransport = filteredSurveys.filter((s) => s.transportAvailable !== 'Walking Only').length;
    const shortDist = filteredSurveys.filter((s) => s.distanceToHospital === '<5 km' || s.distanceToHospital === '5-10 km').length;
    const lowCost = filteredSurveys.filter((s) => Number(s.transportExpense) <= 300).length;

    return {
      labels: ['Road Quality', 'BWH Awareness', 'Transport Access', 'Short Distance', 'Affordable Cost'],
      datasets: [{
        label: 'Accessibility Score (%)',
        data: [
          Math.round((pavedRoads / total) * 100),
          Math.round((aware / total) * 100),
          Math.round((hasTransport / total) * 100),
          Math.round((shortDist / total) * 100),
          Math.round((lowCost / total) * 100)
        ],
        backgroundColor: 'rgba(14, 165, 233, 0.25)',
        borderColor: '#0ea5e9'
      }]
    };
  }, [filteredSurveys]);

  // 6. Reasons for non-utilization
  const reasonsData = useMemo(() => {
    const buckets = { 'Lack of Awareness': 0, 'Family Constraints': 0, 'Transport / Distance': 0, 'Nearby Facility': 0 };
    filteredSurveys.filter((s) => s.relocated === 'No').forEach((s) => {
      const txt = (s.reasonForDecision || '').toLowerCase();
      if (txt.includes('aware') || txt.includes('information')) buckets['Lack of Awareness']++;
      else if (txt.includes('family')) buckets['Family Constraints']++;
      else if (txt.includes('nearby') || txt.includes('close')) buckets['Nearby Facility']++;
      else buckets['Transport / Distance']++;
    });
    return {
      labels: Object.keys(buckets),
      datasets: [{ label: 'Respondents', data: Object.values(buckets), backgroundColor: '#f59e0b', borderRadius: 6 }]
    };
  }, [filteredSurveys]);

  // 7. Satisfaction levels
  const satisfactionData = useMemo(() => {
    const rated = filteredSurveys.filter((s) => s.relocated === 'Yes' && s.satisfactionFood > 0);
    const avg = (key) => rated.length ? (rated.reduce((sum, s) => sum + Number(s[key] || 0), 0) / rated.length).toFixed(2) : 0;
    return {
      labels: [t('food'), t('accommodation'), t('sanitation'), t('safety'), t('medicalSupport')],
      datasets: [{
        label: 'Average Rating (1-5)',
        data: [
          avg('satisfactionFood'),
          avg('satisfactionAccommodation'),
          avg('satisfactionSanitation'),
          avg('satisfactionSafety'),
          avg('satisfactionMedical')
        ],
        backgroundColor: '#8b5cf6',
        borderRadius: 6
      }]
    };
  }, [filteredSurveys, t]);

  const commonOpts = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: { legend: { labels: { color: textColor } } },
    scales: {
      x: { ticks: { color: textColor }, grid: { color: gridColor } },
      y: { ticks: { color: textColor }, grid: { color: gridColor } }
    }
  };

  return (
    <div className="animate-fade-in">
      <div className="d-flex flex-wrap justify-content-between align-items-center gap-2 mb-4">
        <div>
          <h4 className="fw-bold mb-0 gradient-text">{t('researchAnalytics')}</h4>
          <small className="text-muted">Dynamic calculations from demonstration localStorage records</small>
        </div>
        <div className="d-flex gap-2">
          <select className="form-select form-select-sm" value={mandalFilter} onChange={(e) => setMandalFilter(e.target.value)}>
            {mandals.map((m) => <option key={m} value={m}>{m === 'All' ? t('allMandals') : m}</option>)}
          </select>
          <select className="form-select form-select-sm" value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)}>
            {statuses.map((s) => <option key={s} value={s}>{s === 'All' ? t('allStatuses') : s}</option>)}
          </select>
        </div>
      </div>

      {/* Summary Strip */}
      <div className="row g-3 mb-4">
        <div className="col-6 col-md-3">
          <div className="glass-card p-3 text-center">
            <div className="small text-muted">{t('totalRecords')}</div>
            <div className="fs-4 fw-bold text-primary">{filteredBeneficiaries.length}</div>
          </div>
        </div>
        <div className="col-6 col-md-3">
          <div className="glass-card p-3 text-center">
            <div className="small text-muted">{t('averageAge')}</div>
            <div className="fs-4 fw-bold text-info">{avgAge} yrs</div>
          </div>
        </div>
        <div className="col-6 col-md-3">
          <div className="glass-card p-3 text-center">
            <div className="small text-muted">{t('averageDistance')}</div>
            <div className="fs-4 fw-bold text-success">{relocationRate}%</div>
          </div>
        </div>
        <div className="col-6 col-md-3">
          <div className="glass-card p-3 text-center">
            <div className="small text-muted">{t('completedSurveys')}</div>
            <div className="fs-4 fw-bold text-warning">{filteredSurveys.length}</div>
          </div>
        </div>
      </div>

      {/* Charts Grid */}
      <div className="row g-3">
        <div className="col-lg-6">
          <div className="glass-card chart-card">
            <h6 className="fw-bold mb-3">{t('villageWiseRelocation')}</h6>
            <div style={{ height: '270px' }}><Bar data={villageData} options={commonOpts} /></div>
          </div>
        </div>
        <div className="col-lg-6">
          <div className="glass-card chart-card">
            <h6 className="fw-bold mb-3">{t('mandalWiseDistribution')}</h6>
            <div style={{ height: '270px' }}>
              <Doughnut data={mandalData} options={{ responsive: true, maintainAspectRatio: false, plugins: { legend: { labels: { color: textColor } } } }} />
            </div>
          </div>
        </div>
        <div className="col-lg-6">
          <div className="glass-card chart-card">
            <h6 className="fw-bold mb-3">{t('bwhUtilization')}</h6>
            <div style={{ height: '270px' }}><Bar data={bwhData} options={{ ...commonOpts, indexAxis: 'y' }} /></div>
          </div>
        </div>
        <div className="col-lg-6">
          <div className="glass-card chart-card">
            <h6 className="fw-bold mb-3">{t('institutionalDeliveryStats')}</h6>
            <div style={{ height: '270px' }}>
              <Pie data={deliveryData} options={{ responsive: true, maintainAspectRatio: false, plugins: { legend: { labels: { color: textColor } } } }} />
            </div>
          </div>
        </div>
        <div className="col-lg-6">
          <div className="glass-card chart-card">
            <h6 className="fw-bold mb-3">{t('healthcareAccessibility')}</h6>
            <div style={{ height: '270px' }}>
              <Radar
                data={radarData}
                options={{
                  responsive: true,
                  maintainAspectRatio: false,
                  scales: { r: { max: 100, ticks: { color: textColor }, pointLabels: { color: textColor }, grid: { color: gridColor } } },
                  plugins: { legend: { labels: { color: textColor } } }
                }}
              />
            </div>
          </div>
        </div>
        <div className="col-lg-6">
          <div className="glass-card chart-card">
            <h6 className="fw-bold mb-3">{t('reasonsForNonUtilization')}</h6>
            <div style={{ height: '270px' }}><Bar data={reasonsData} options={{ ...commonOpts, indexAxis: 'y' }} /></div>
          </div>
        </div>
        <div className="col-12">
          <div className="glass-card chart-card">
            <h6 className="fw-bold mb-3">{t('satisfactionLevels')}</h6>
            <div style={{ height: '270px' }}><Bar data={satisfactionData} options={{ ...commonOpts, scales: { ...commonOpts.scales, y: { max: 5, ticks: { color: textColor } } } }} /></div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Analytics;
