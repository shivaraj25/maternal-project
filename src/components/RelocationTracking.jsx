import React, { useState, useEffect } from 'react';
import { FaPlus, FaDownload, FaSearch, FaCheckCircle } from 'react-icons/fa';
import { getFromStorage, saveToStorage, STORAGE_KEYS, exportToCSV } from '../utils/storage';
import { useLanguage } from '../context/LanguageContext';

const STATUS_OPTIONS = [
  'Registered',
  'Pending',
  'Planned',
  'Relocated',
  'Delivered',
  'Follow-up Required',
  'Completed'
];

const RelocationTracking = () => {
  const { t } = useLanguage();
  const [relocations, setRelocations] = useState([]);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('All');
  const [bwhFilter, setBwhFilter] = useState('All');
  const [showModal, setShowModal] = useState(false);
  const [newRec, setNewRec] = useState({
    beneficiaryId: '',
    village: '',
    edd: '',
    relocationDate: '',
    bwhAssigned: 'Paderu BWH',
    transportStatus: 'Arranged',
    relocationStatus: 'Planned',
    deliveryStatus: 'Awaiting',
    followUpStatus: 'Pending'
  });

  useEffect(() => {
    setRelocations(getFromStorage(STORAGE_KEYS.RELOCATIONS) || []);
  }, []);

  const updateStatus = (id, field, value) => {
    const updated = relocations.map((r) => (r.id === id ? { ...r, [field]: value } : r));
    setRelocations(updated);
    saveToStorage(STORAGE_KEYS.RELOCATIONS, updated);
  };

  const handleAdd = (e) => {
    e.preventDefault();
    if (!newRec.beneficiaryId || !newRec.village) return;
    const updated = [{ ...newRec, id: Date.now() }, ...relocations];
    setRelocations(updated);
    saveToStorage(STORAGE_KEYS.RELOCATIONS, updated);
    setShowModal(false);
    setNewRec({
      beneficiaryId: '',
      village: '',
      edd: '',
      relocationDate: '',
      bwhAssigned: 'Paderu BWH',
      transportStatus: 'Arranged',
      relocationStatus: 'Planned',
      deliveryStatus: 'Awaiting',
      followUpStatus: 'Pending'
    });
  };

  const getBadgeClass = (s) => {
    const map = {
      Registered: 'badge-registered',
      Pending: 'badge-pending',
      Planned: 'badge-planned',
      Relocated: 'badge-relocated',
      Delivered: 'badge-delivered',
      'Follow-up Required': 'badge-followup',
      Completed: 'badge-completed'
    };
    return map[s] || 'badge-registered';
  };

  const bwhList = ['All', ...new Set(relocations.map((r) => r.bwhAssigned).filter(Boolean))];

  const filtered = relocations.filter((r) => {
    const q = search.toLowerCase();
    const matchSearch = r.beneficiaryId.toLowerCase().includes(q) || r.village.toLowerCase().includes(q);
    const matchStatus = statusFilter === 'All' || r.relocationStatus === statusFilter;
    const matchBwh = bwhFilter === 'All' || r.bwhAssigned === bwhFilter;
    return matchSearch && matchStatus && matchBwh;
  });

  const counts = {
    total: relocations.length,
    relocated: relocations.filter((r) => r.relocationStatus === 'Relocated').length,
    pending: relocations.filter((r) => ['Pending', 'Planned', 'Registered'].includes(r.relocationStatus)).length,
    completed: relocations.filter((r) => ['Delivered', 'Completed'].includes(r.relocationStatus)).length
  };

  return (
    <div className="animate-fade-in">
      <div className="d-flex flex-wrap justify-content-between align-items-center gap-2 mb-4">
        <h4 className="fw-bold mb-0 gradient-text">{t('relocationTracking')}</h4>
        <div className="d-flex gap-2">
          <button
            className="btn btn-sm btn-outline-success d-flex align-items-center gap-1"
            onClick={() => exportToCSV(filtered, 'relocation_tracking')}
          >
            <FaDownload /> {t('export')}
          </button>
          <button
            className="btn btn-sm btn-primary d-flex align-items-center gap-1"
            onClick={() => setShowModal(true)}
          >
            <FaPlus /> Add Tracking
          </button>
        </div>
      </div>

      {/* Summary Strip */}
      <div className="row g-3 mb-4">
        <div className="col-6 col-md-3">
          <div className="glass-card p-3 text-center">
            <div className="small text-muted">Total Tracked</div>
            <div className="fs-4 fw-bold text-primary">{counts.total}</div>
          </div>
        </div>
        <div className="col-6 col-md-3">
          <div className="glass-card p-3 text-center">
            <div className="small text-muted">{t('relocated')}</div>
            <div className="fs-4 fw-bold text-info">{counts.relocated}</div>
          </div>
        </div>
        <div className="col-6 col-md-3">
          <div className="glass-card p-3 text-center">
            <div className="small text-muted">{t('pending')} / {t('planned')}</div>
            <div className="fs-4 fw-bold text-warning">{counts.pending}</div>
          </div>
        </div>
        <div className="col-6 col-md-3">
          <div className="glass-card p-3 text-center">
            <div className="small text-muted">{t('delivered')} / {t('completed')}</div>
            <div className="fs-4 fw-bold text-success">{counts.completed}</div>
          </div>
        </div>
      </div>

      {/* Filters */}
      <div className="glass-card p-3 mb-4">
        <div className="row g-2">
          <div className="col-md-4">
            <div className="input-group input-group-sm">
              <span className="input-group-text"><FaSearch /></span>
              <input
                type="text"
                className="form-control"
                placeholder={t('searchPlaceholder')}
                value={search}
                onChange={(e) => setSearch(e.target.value)}
              />
            </div>
          </div>
          <div className="col-md-4">
            <select className="form-select form-select-sm" value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)}>
              <option value="All">{t('allStatuses')}</option>
              {STATUS_OPTIONS.map((s) => <option key={s} value={s}>{s}</option>)}
            </select>
          </div>
          <div className="col-md-4">
            <select className="form-select form-select-sm" value={bwhFilter} onChange={(e) => setBwhFilter(e.target.value)}>
              {bwhList.map((b) => <option key={b} value={b}>{b === 'All' ? 'All BWHs' : b}</option>)}
            </select>
          </div>
        </div>
      </div>

      {/* Table */}
      <div className="glass-card p-3">
        <div className="table-responsive">
          <table className="table table-hover align-middle">
            <thead>
              <tr>
                <th>{t('beneficiaryId')}</th>
                <th>{t('village')}</th>
                <th>{t('expectedDeliveryDate')}</th>
                <th>{t('relocationDate')}</th>
                <th>{t('assignedBWH')}</th>
                <th>{t('transportStatus')}</th>
                <th>{t('relocationStatus')}</th>
                <th>{t('deliveryStatus')}</th>
                <th>{t('followUpStatus')}</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map((r) => (
                <tr key={r.id}>
                  <td className="fw-semibold text-primary">{r.beneficiaryId}</td>
                  <td>{r.village}</td>
                  <td>{r.edd}</td>
                  <td>{r.relocationDate || '—'}</td>
                  <td>{r.bwhAssigned || '—'}</td>
                  <td>
                    <select
                      className="form-select form-select-sm"
                      value={r.transportStatus}
                      onChange={(e) => updateStatus(r.id, 'transportStatus', e.target.value)}
                    >
                      {['Arranged', 'Pending', 'Completed', 'Not Required'].map((opt) => (
                        <option key={opt} value={opt}>{opt}</option>
                      ))}
                    </select>
                  </td>
                  <td>
                    <select
                      className={`form-select form-select-sm status-pill ${getBadgeClass(r.relocationStatus)}`}
                      value={r.relocationStatus}
                      onChange={(e) => updateStatus(r.id, 'relocationStatus', e.target.value)}
                    >
                      {STATUS_OPTIONS.map((opt) => (
                        <option key={opt} value={opt}>{opt}</option>
                      ))}
                    </select>
                  </td>
                  <td>
                    <select
                      className="form-select form-select-sm"
                      value={r.deliveryStatus}
                      onChange={(e) => updateStatus(r.id, 'deliveryStatus', e.target.value)}
                    >
                      {['Awaiting', 'Institutional', 'Home', 'Completed'].map((opt) => (
                        <option key={opt} value={opt}>{opt}</option>
                      ))}
                    </select>
                  </td>
                  <td>
                    <select
                      className="form-select form-select-sm"
                      value={r.followUpStatus}
                      onChange={(e) => updateStatus(r.id, 'followUpStatus', e.target.value)}
                    >
                      {['Pending', 'Scheduled', 'Completed', 'Overdue'].map((opt) => (
                        <option key={opt} value={opt}>{opt}</option>
                      ))}
                    </select>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <div className="mt-3 small text-muted d-flex align-items-center gap-2">
          <FaCheckCircle className="text-success" />
          <span>Tip: Change any status dropdown directly in the table to update localStorage in real time.</span>
        </div>
      </div>

      {/* Add Modal */}
      {showModal && (
        <div className="modal show d-block" style={{ backgroundColor: 'rgba(15,23,42,0.55)' }}>
          <div className="modal-dialog modal-dialog-centered">
            <div className="modal-content border-0 shadow-lg">
              <div className="modal-header">
                <h5 className="modal-title fw-bold">Add Relocation Record</h5>
                <button type="button" className="btn-close" onClick={() => setShowModal(false)} />
              </div>
              <form onSubmit={handleAdd}>
                <div className="modal-body row g-3">
                  <div className="col-6">
                    <label className="form-label small fw-semibold">{t('beneficiaryId')} *</label>
                    <input
                      type="text"
                      className="form-control"
                      required
                      value={newRec.beneficiaryId}
                      onChange={(e) => setNewRec({ ...newRec, beneficiaryId: e.target.value })}
                    />
                  </div>
                  <div className="col-6">
                    <label className="form-label small fw-semibold">{t('village')} *</label>
                    <input
                      type="text"
                      className="form-control"
                      required
                      value={newRec.village}
                      onChange={(e) => setNewRec({ ...newRec, village: e.target.value })}
                    />
                  </div>
                  <div className="col-6">
                    <label className="form-label small fw-semibold">{t('expectedDeliveryDate')}</label>
                    <input
                      type="date"
                      className="form-control"
                      value={newRec.edd}
                      onChange={(e) => setNewRec({ ...newRec, edd: e.target.value })}
                    />
                  </div>
                  <div className="col-6">
                    <label className="form-label small fw-semibold">{t('relocationDate')}</label>
                    <input
                      type="date"
                      className="form-control"
                      value={newRec.relocationDate}
                      onChange={(e) => setNewRec({ ...newRec, relocationDate: e.target.value })}
                    />
                  </div>
                  <div className="col-12">
                    <label className="form-label small fw-semibold">{t('assignedBWH')}</label>
                    <input
                      type="text"
                      className="form-control"
                      value={newRec.bwhAssigned}
                      onChange={(e) => setNewRec({ ...newRec, bwhAssigned: e.target.value })}
                    />
                  </div>
                </div>
                <div className="modal-footer">
                  <button type="button" className="btn btn-light btn-sm" onClick={() => setShowModal(false)}>{t('cancel')}</button>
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

export default RelocationTracking;
