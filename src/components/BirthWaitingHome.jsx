import React, { useState, useEffect } from 'react';
import {
  FaHospital,
  FaUtensils,
  FaTint,
  FaToilet,
  FaBed,
  FaStethoscope,
  FaAmbulance,
  FaEdit,
  FaPlus
} from 'react-icons/fa';
import { Bar } from 'react-chartjs-2';
import { getFromStorage, saveToStorage, STORAGE_KEYS } from '../utils/storage';
import { useLanguage } from '../context/LanguageContext';
import { useTheme } from '../context/ThemeContext';

const BirthWaitingHome = () => {
  const { t } = useLanguage();
  const { darkMode } = useTheme();
  const [bwhs, setBwhs] = useState([]);
  const [editing, setEditing] = useState(null);

  useEffect(() => {
    setBwhs(getFromStorage(STORAGE_KEYS.BWH) || []);
  }, []);

  const totalBeds = bwhs.reduce((s, b) => s + Number(b.totalBeds || 0), 0);
  const occupiedBeds = bwhs.reduce((s, b) => s + Number(b.occupiedBeds || 0), 0);
  const vacantBeds = Math.max(0, totalBeds - occupiedBeds);

  const handleSaveBWH = (e) => {
    e.preventDefault();
    let updated;
    if (bwhs.some((b) => b.id === editing.id)) {
      updated = bwhs.map((b) => (b.id === editing.id ? editing : b));
    } else {
      updated = [...bwhs, { ...editing, id: Date.now() }];
    }
    setBwhs(updated);
    saveToStorage(STORAGE_KEYS.BWH, updated);
    setEditing(null);
  };

  const chartData = {
    labels: bwhs.map((b) => b.name),
    datasets: [
      {
        label: t('occupancyRate') + ' (%)',
        data: bwhs.map((b) => Math.round((b.occupiedBeds / (b.totalBeds || 1)) * 100)),
        backgroundColor: bwhs.map((b) => {
          const pct = (b.occupiedBeds / (b.totalBeds || 1)) * 100;
          return pct > 80 ? '#ef4444' : pct >= 60 ? '#f59e0b' : '#22c55e';
        }),
        borderRadius: 6
      }
    ]
  };

  return (
    <div className="animate-fade-in">
      <div className="d-flex flex-wrap justify-content-between align-items-center gap-2 mb-4">
        <h4 className="fw-bold mb-0 gradient-text">{t('birthWaitingHome')}</h4>
        <button
          className="btn btn-sm btn-primary d-flex align-items-center gap-1"
          onClick={() =>
            setEditing({
              id: null,
              name: '',
              location: '',
              totalBeds: 10,
              occupiedBeds: 0,
              food: 'Available',
              water: 'RO Purified',
              sanitation: 'Good',
              accommodation: 'Good',
              healthcareSupport: '24/7 ANM',
              emergencyTransport: '108 Ambulance'
            })
          }
        >
          <FaPlus /> Add BWH
        </button>
      </div>

      {/* Summary Cards */}
      <div className="row g-3 mb-4">
        <div className="col-6 col-md-3">
          <div className="glass-card p-3 text-center">
            <div className="small text-muted">Total BWHs</div>
            <div className="fs-4 fw-bold text-primary">{bwhs.length}</div>
          </div>
        </div>
        <div className="col-6 col-md-3">
          <div className="glass-card p-3 text-center">
            <div className="small text-muted">{t('totalBeds')}</div>
            <div className="fs-4 fw-bold text-info">{totalBeds}</div>
          </div>
        </div>
        <div className="col-6 col-md-3">
          <div className="glass-card p-3 text-center">
            <div className="small text-muted">{t('occupiedBeds')}</div>
            <div className="fs-4 fw-bold text-warning">{occupiedBeds}</div>
          </div>
        </div>
        <div className="col-6 col-md-3">
          <div className="glass-card p-3 text-center">
            <div className="small text-muted">{t('vacantBeds')}</div>
            <div className="fs-4 fw-bold text-success">{vacantBeds}</div>
          </div>
        </div>
      </div>

      {/* BWH Cards */}
      <div className="row g-3 mb-4">
        {bwhs.map((b) => {
          const vacant = Math.max(0, b.totalBeds - b.occupiedBeds);
          const pct = Math.round((b.occupiedBeds / (b.totalBeds || 1)) * 100);
          const barColor = pct > 80 ? 'bg-danger' : pct >= 60 ? 'bg-warning' : 'bg-success';

          return (
            <div className="col-lg-6" key={b.id}>
              <div className="glass-card card-hover p-4 h-100">
                <div className="d-flex justify-content-between align-items-start mb-2">
                  <div>
                    <h5 className="fw-bold mb-1 d-flex align-items-center gap-2">
                      <FaHospital className="text-primary" /> {b.name}
                    </h5>
                    <small className="text-muted">{b.location}</small>
                  </div>
                  <button
                    className="btn btn-sm btn-outline-primary"
                    onClick={() => setEditing({ ...b })}
                    title={t('edit')}
                  >
                    <FaEdit />
                  </button>
                </div>

                <div className="my-3">
                  <div className="d-flex justify-content-between small fw-semibold mb-1">
                    <span>{t('occupiedBeds')}: {b.occupiedBeds} / {b.totalBeds}</span>
                    <span>{t('vacantBeds')}: {vacant} ({pct}%)</span>
                  </div>
                  <div className="progress" style={{ height: '10px' }}>
                    <div className={`progress-bar ${barColor}`} style={{ width: `${pct}%` }} />
                  </div>
                </div>

                <div className="row g-2 small mt-2">
                  <div className="col-6 d-flex align-items-center gap-2">
                    <FaUtensils className="text-teal text-info" />
                    <span><strong>Food:</strong> {b.food}</span>
                  </div>
                  <div className="col-6 d-flex align-items-center gap-2">
                    <FaTint className="text-primary" />
                    <span><strong>Water:</strong> {b.water}</span>
                  </div>
                  <div className="col-6 d-flex align-items-center gap-2">
                    <FaToilet className="text-warning" />
                    <span><strong>Sanitation:</strong> {b.sanitation}</span>
                  </div>
                  <div className="col-6 d-flex align-items-center gap-2">
                    <FaBed className="text-success" />
                    <span><strong>Stay:</strong> {b.accommodation}</span>
                  </div>
                  <div className="col-6 d-flex align-items-center gap-2">
                    <FaStethoscope className="text-danger" />
                    <span>{b.healthcareSupport}</span>
                  </div>
                  <div className="col-6 d-flex align-items-center gap-2">
                    <FaAmbulance className="text-info" />
                    <span>{b.emergencyTransport}</span>
                  </div>
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* Occupancy Chart */}
      <div className="glass-card p-4">
        <h6 className="fw-bold mb-3">{t('bwhUtilization')}</h6>
        <div style={{ height: '260px' }}>
          <Bar
            data={chartData}
            options={{
              indexAxis: 'y',
              responsive: true,
              maintainAspectRatio: false,
              scales: {
                x: { max: 100, ticks: { color: darkMode ? '#e2e8f0' : '#334155' } },
                y: { ticks: { color: darkMode ? '#e2e8f0' : '#334155' } }
              },
              plugins: { legend: { display: false } }
            }}
          />
        </div>
      </div>

      {/* Edit/Add Modal */}
      {editing && (
        <div className="modal show d-block" style={{ backgroundColor: 'rgba(15,23,42,0.55)' }}>
          <div className="modal-dialog modal-dialog-centered">
            <div className="modal-content border-0 shadow-lg">
              <div className="modal-header">
                <h5 className="modal-title fw-bold">{editing.id ? 'Edit BWH' : 'Add BWH'}</h5>
                <button type="button" className="btn-close" onClick={() => setEditing(null)} />
              </div>
              <form onSubmit={handleSaveBWH}>
                <div className="modal-body row g-3">
                  <div className="col-6">
                    <label className="form-label small fw-semibold">{t('bwhName')}</label>
                    <input
                      type="text"
                      className="form-control"
                      required
                      value={editing.name}
                      onChange={(e) => setEditing({ ...editing, name: e.target.value })}
                    />
                  </div>
                  <div className="col-6">
                    <label className="form-label small fw-semibold">{t('location')}</label>
                    <input
                      type="text"
                      className="form-control"
                      required
                      value={editing.location}
                      onChange={(e) => setEditing({ ...editing, location: e.target.value })}
                    />
                  </div>
                  <div className="col-6">
                    <label className="form-label small fw-semibold">{t('totalBeds')}</label>
                    <input
                      type="number"
                      className="form-control"
                      min="1"
                      value={editing.totalBeds}
                      onChange={(e) => setEditing({ ...editing, totalBeds: Number(e.target.value) })}
                    />
                  </div>
                  <div className="col-6">
                    <label className="form-label small fw-semibold">{t('occupiedBeds')}</label>
                    <input
                      type="number"
                      className="form-control"
                      min="0"
                      max={editing.totalBeds}
                      value={editing.occupiedBeds}
                      onChange={(e) => setEditing({ ...editing, occupiedBeds: Number(e.target.value) })}
                    />
                  </div>
                  <div className="col-6">
                    <label className="form-label small fw-semibold">{t('foodAvailability')}</label>
                    <select
                      className="form-select"
                      value={editing.food}
                      onChange={(e) => setEditing({ ...editing, food: e.target.value })}
                    >
                      <option value="Available">Available</option>
                      <option value="Limited">Limited</option>
                    </select>
                  </div>
                  <div className="col-6">
                    <label className="form-label small fw-semibold">{t('sanitation')}</label>
                    <select
                      className="form-select"
                      value={editing.sanitation}
                      onChange={(e) => setEditing({ ...editing, sanitation: e.target.value })}
                    >
                      <option value="Good">Good</option>
                      <option value="Adequate">Adequate</option>
                      <option value="Needs Improvement">Needs Improvement</option>
                    </select>
                  </div>
                </div>
                <div className="modal-footer">
                  <button type="button" className="btn btn-light btn-sm" onClick={() => setEditing(null)}>{t('cancel')}</button>
                  <button type="submit" className="btn btn-primary btn-sm">{t('save')}</button>
                </div>
              </form>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default BirthWaitingHome;
