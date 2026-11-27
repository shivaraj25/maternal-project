import React, { useState, useEffect, useMemo } from 'react';
import {
  FaTint,
  FaPhoneAlt,
  FaPlus,
  FaEdit,
  FaDownload,
  FaExclamationTriangle,
  FaSearch
} from 'react-icons/fa';
import { Bar } from 'react-chartjs-2';
import { getFromStorage, saveToStorage, STORAGE_KEYS, exportToCSV } from '../utils/storage';
import { useLanguage } from '../context/LanguageContext';
import { useTheme } from '../context/ThemeContext';

const BLOOD_GROUPS = ['A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-'];

const emptyStock = { 'A+': 0, 'A-': 0, 'B+': 0, 'B-': 0, 'AB+': 0, 'AB-': 0, 'O+': 0, 'O-': 0 };

const BloodBank = () => {
  const { t } = useLanguage();
  const { darkMode } = useTheme();
  const [bloodBanks, setBloodBanks] = useState([]);
  const [requests, setRequests] = useState([]);
  const [search, setSearch] = useState('');
  const [groupFilter, setGroupFilter] = useState('All');
  const [editingBank, setEditingBank] = useState(null);
  const [showRequestModal, setShowRequestModal] = useState(false);
  const [toast, setToast] = useState(null);

  const [newRequest, setNewRequest] = useState({
    beneficiaryId: '',
    bloodGroup: 'O+',
    units: 1,
    urgency: 'Emergency',
    bloodBankName: '',
    status: 'Pending'
  });

  useEffect(() => {
    const banks = getFromStorage(STORAGE_KEYS.BLOOD_BANK) || [];
    const reqs = getFromStorage(STORAGE_KEYS.BLOOD_REQUESTS) || [];
    setBloodBanks(banks);
    setRequests(reqs);
    if (banks.length > 0) {
      setNewRequest((prev) => ({ ...prev, bloodBankName: banks[0].name }));
    }
  }, []);

  const showToastMsg = (message, type = 'success') => {
    setToast({ message, type });
    setTimeout(() => setToast(null), 3000);
  };

  const totals = useMemo(() => {
    let totalUnits = 0;
    let criticalSlots = 0;
    const byGroup = { ...emptyStock };

    bloodBanks.forEach((bank) => {
      BLOOD_GROUPS.forEach((grp) => {
        const count = Number((bank.stock && bank.stock[grp]) || 0);
        totalUnits += count;
        byGroup[grp] += count;
        if (count <= 2) criticalSlots += 1;
      });
    });

    const emergencyCount = bloodBanks.filter((b) => b.emergency24x7).length;
    const pendingRequests = requests.filter((r) => r.status === 'Pending').length;

    return { totalUnits, criticalSlots, emergencyCount, pendingRequests, byGroup };
  }, [bloodBanks, requests]);

  const filteredBanks = bloodBanks.filter((b) => {
    const q = search.toLowerCase();
    const matchText = b.name.toLowerCase().includes(q) || b.location.toLowerCase().includes(q);
    const matchGroup = groupFilter === 'All' || Number((b.stock && b.stock[groupFilter]) || 0) > 0;
    return matchText && matchGroup;
  });

  const getStockBadgeClass = (units) => {
    if (units <= 2) return 'bg-danger bg-opacity-10 text-danger border-danger';
    if (units <= 5) return 'bg-warning bg-opacity-10 text-warning border-warning';
    return 'bg-success bg-opacity-10 text-success border-success';
  };

  const handleSaveBank = (e) => {
    e.preventDefault();
    const bankToSave = {
      ...editingBank,
      lastUpdated: new Date().toISOString().split('T')[0]
    };
    let updated;
    if (bloodBanks.some((b) => b.id === bankToSave.id)) {
      updated = bloodBanks.map((b) => (b.id === bankToSave.id ? bankToSave : b));
      showToastMsg('Blood bank inventory updated!');
    } else {
      updated = [...bloodBanks, { ...bankToSave, id: Date.now() }];
      showToastMsg('New blood bank added!');
    }
    setBloodBanks(updated);
    saveToStorage(STORAGE_KEYS.BLOOD_BANK, updated);
    setEditingBank(null);
  };

  const handleCreateRequest = (e) => {
    e.preventDefault();
    if (!newRequest.beneficiaryId.trim()) return;
    const req = {
      ...newRequest,
      id: Date.now(),
      units: Number(newRequest.units) || 1,
      requestDate: new Date().toISOString().split('T')[0]
    };
    const updated = [req, ...requests];
    setRequests(updated);
    saveToStorage(STORAGE_KEYS.BLOOD_REQUESTS, updated);
    setShowRequestModal(false);
    setNewRequest({
      beneficiaryId: '',
      bloodGroup: 'O+',
      units: 1,
      urgency: 'Emergency',
      bloodBankName: bloodBanks[0]?.name || '',
      status: 'Pending'
    });
    showToastMsg('Emergency blood request logged!');
  };

  const handleRequestStatusChange = (id, status) => {
    const updated = requests.map((r) => (r.id === id ? { ...r, status } : r));
    setRequests(updated);
    saveToStorage(STORAGE_KEYS.BLOOD_REQUESTS, updated);
  };

  const handleExport = () => {
    const flat = bloodBanks.map((b) => ({
      Name: b.name,
      Location: b.location,
      Phone: b.contactPhone,
      Emergency24x7: b.emergency24x7 ? 'Yes' : 'No',
      Components: b.components,
      ...b.stock,
      LastUpdated: b.lastUpdated
    }));
    exportToCSV(flat, 'blood_bank_inventory');
  };

  const textColor = darkMode ? '#e2e8f0' : '#334155';
  const gridColor = darkMode ? 'rgba(255,255,255,0.08)' : 'rgba(15,23,42,0.06)';

  const chartData = {
    labels: BLOOD_GROUPS,
    datasets: [
      {
        label: 'Available Units',
        data: BLOOD_GROUPS.map((g) => totals.byGroup[g]),
        backgroundColor: BLOOD_GROUPS.map((g) => (totals.byGroup[g] <= 6 ? '#ef4444' : '#0ea5e9')),
        borderRadius: 6
      }
    ]
  };

  return (
    <div className="animate-fade-in">
      {toast && (
        <div className={`alert alert-${toast.type} toast-floating shadow-lg`}>
          {toast.message}
        </div>
      )}

      <div className="d-flex flex-wrap justify-content-between align-items-center gap-2 mb-4">
        <div>
          <h4 className="fw-bold mb-0 gradient-text d-flex align-items-center gap-2">
            <FaTint className="text-danger" /> {t('bloodBank')}
          </h4>
          <small className="text-muted">{t('bloodBankSubtitle')}</small>
        </div>
        <div className="d-flex flex-wrap gap-2">
          <button
            className="btn btn-sm btn-outline-success d-flex align-items-center gap-1"
            onClick={handleExport}
          >
            <FaDownload /> {t('export')}
          </button>
          <button
            className="btn btn-sm btn-danger d-flex align-items-center gap-1"
            onClick={() => setShowRequestModal(true)}
          >
            <FaTint /> {t('requestBlood')}
          </button>
          <button
            className="btn btn-sm btn-primary d-flex align-items-center gap-1"
            onClick={() =>
              setEditingBank({
                id: null,
                name: '',
                location: '',
                contactPhone: '',
                emergency24x7: true,
                components: 'Whole Blood, PRBC',
                stock: { ...emptyStock }
              })
            }
          >
            <FaPlus /> {t('addBloodBank')}
          </button>
        </div>
      </div>

      {/* KPI Strip */}
      <div className="row g-3 mb-4">
        <div className="col-6 col-md-3">
          <div className="glass-card p-3 text-center">
            <div className="small text-muted">{t('totalBloodUnits')}</div>
            <div className="fs-4 fw-bold text-danger">{totals.totalUnits}</div>
          </div>
        </div>
        <div className="col-6 col-md-3">
          <div className="glass-card p-3 text-center">
            <div className="small text-muted">{t('emergencyUnits24x7')}</div>
            <div className="fs-4 fw-bold text-primary">{totals.emergencyCount} / {bloodBanks.length}</div>
          </div>
        </div>
        <div className="col-6 col-md-3">
          <div className="glass-card p-3 text-center">
            <div className="small text-muted">{t('criticalStockAlerts')}</div>
            <div className="fs-4 fw-bold text-warning">{totals.criticalSlots}</div>
          </div>
        </div>
        <div className="col-6 col-md-3">
          <div className="glass-card p-3 text-center">
            <div className="small text-muted">{t('pendingBloodRequests')}</div>
            <div className="fs-4 fw-bold text-info">{totals.pendingRequests}</div>
          </div>
        </div>
      </div>

      {/* Filter Bar */}
      <div className="glass-card p-3 mb-4">
        <div className="row g-2 align-items-center">
          <div className="col-md-5">
            <div className="input-group input-group-sm">
              <span className="input-group-text"><FaSearch /></span>
              <input
                type="text"
                className="form-control"
                placeholder="Search blood bank or location..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
              />
            </div>
          </div>
          <div className="col-md-7 d-flex flex-wrap gap-1">
            <button
              className={`btn btn-sm ${groupFilter === 'All' ? 'btn-danger' : 'btn-outline-danger'}`}
              onClick={() => setGroupFilter('All')}
            >
              All Groups
            </button>
            {BLOOD_GROUPS.map((grp) => (
              <button
                key={grp}
                className={`btn btn-sm ${groupFilter === grp ? 'btn-danger' : 'btn-outline-danger'}`}
                onClick={() => setGroupFilter(grp)}
              >
                {grp}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Blood Bank Cards */}
      <div className="row g-3 mb-4">
        {filteredBanks.map((bank) => (
          <div className="col-lg-6" key={bank.id}>
            <div className="glass-card card-hover p-4 h-100">
              <div className="d-flex justify-content-between align-items-start mb-2">
                <div>
                  <h5 className="fw-bold mb-1 d-flex align-items-center gap-2">
                    <FaTint className="text-danger" /> {bank.name}
                  </h5>
                  <div className="small text-muted">{bank.location}</div>
                </div>
                <div className="d-flex align-items-center gap-2">
                  {bank.emergency24x7 && (
                    <span className="badge bg-success bg-opacity-10 text-success border border-success border-opacity-25">
                      24/7 Emergency
                    </span>
                  )}
                  <button
                    className="btn btn-sm btn-outline-primary"
                    onClick={() => setEditingBank({ ...bank, stock: { ...bank.stock } })}
                    title={t('updateStock')}
                  >
                    <FaEdit />
                  </button>
                </div>
              </div>

              <div className="d-flex flex-wrap gap-3 small text-muted mb-3">
                <span className="d-flex align-items-center gap-1">
                  <FaPhoneAlt className="text-primary" /> {bank.contactPhone}
                </span>
                <span><strong>Components:</strong> {bank.components}</span>
              </div>

              <div className="row g-2">
                {BLOOD_GROUPS.map((grp) => {
                  const units = Number((bank.stock && bank.stock[grp]) || 0);
                  return (
                    <div className="col-3" key={grp}>
                      <div className={`p-2 rounded border text-center ${getStockBadgeClass(units)}`}>
                        <div className="fw-bold small">{grp}</div>
                        <div className="fs-6 fw-bold">{units} u</div>
                      </div>
                    </div>
                  );
                })}
              </div>

              <div className="mt-3 d-flex justify-content-between align-items-center small text-muted">
                <span>Updated: {bank.lastUpdated}</span>
                <button
                  className="btn btn-sm btn-outline-danger rounded-pill"
                  onClick={() => {
                    setNewRequest((prev) => ({ ...prev, bloodBankName: bank.name }));
                    setShowRequestModal(true);
                  }}
                >
                  {t('requestBlood')}
                </button>
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Chart + Emergency Blood Requests */}
      <div className="row g-3">
        <div className="col-lg-5">
          <div className="glass-card p-4 h-100">
            <h6 className="fw-bold mb-3">District Blood Stock by Group</h6>
            <div style={{ height: '250px' }}>
              <Bar
                data={chartData}
                options={{
                  responsive: true,
                  maintainAspectRatio: false,
                  plugins: { legend: { display: false } },
                  scales: {
                    x: { ticks: { color: textColor }, grid: { color: gridColor } },
                    y: { ticks: { color: textColor }, grid: { color: gridColor } }
                  }
                }}
              />
            </div>
          </div>
        </div>

        <div className="col-lg-7">
          <div className="glass-card p-4 h-100">
            <h6 className="fw-bold mb-3">Maternal Blood Requests Log</h6>
            <div className="table-responsive">
              <table className="table table-hover table-sm align-middle mb-0">
                <thead>
                  <tr>
                    <th>{t('beneficiaryId')}</th>
                    <th>Group</th>
                    <th>Units</th>
                    <th>Urgency</th>
                    <th>Blood Bank</th>
                    <th>{t('status')}</th>
                  </tr>
                </thead>
                <tbody>
                  {requests.map((r) => (
                    <tr key={r.id}>
                      <td className="fw-semibold text-primary">{r.beneficiaryId}</td>
                      <td><span className="badge bg-danger">{r.bloodGroup}</span></td>
                      <td>{r.units}</td>
                      <td>
                        <span className={`badge ${r.urgency === 'Emergency' ? 'bg-danger-subtle text-danger' : 'bg-info-subtle text-info'}`}>
                          {r.urgency}
                        </span>
                      </td>
                      <td className="small">{r.bloodBankName}</td>
                      <td>
                        <select
                          className="form-select form-select-sm"
                          value={r.status}
                          onChange={(e) => handleRequestStatusChange(r.id, e.target.value)}
                        >
                          <option value="Pending">Pending</option>
                          <option value="Dispatched">Dispatched</option>
                          <option value="Fulfilled">Fulfilled</option>
                        </select>
                      </td>
                    </tr>
                  ))}
                  {requests.length === 0 && (
                    <tr><td colSpan="6" className="text-center text-muted py-3">No blood requests logged.</td></tr>
                  )}
                </tbody>
              </table>
            </div>
            <div className="mt-3 small text-muted d-flex align-items-center gap-2">
              <FaExclamationTriangle className="text-warning" />
              <span>Red stock badges indicate ≤ 2 units remaining.</span>
            </div>
          </div>
        </div>
      </div>

      {/* Edit / Add Blood Bank Modal */}
      {editingBank && (
        <div className="modal show d-block" style={{ backgroundColor: 'rgba(15,23,42,0.55)' }}>
          <div className="modal-dialog modal-dialog-centered modal-lg">
            <div className="modal-content border-0 shadow-lg">
              <div className="modal-header">
                <h5 className="modal-title fw-bold">{editingBank.id ? t('updateStock') : t('addBloodBank')}</h5>
                <button type="button" className="btn-close" onClick={() => setEditingBank(null)} />
              </div>
              <form onSubmit={handleSaveBank}>
                <div className="modal-body row g-3">
                  <div className="col-md-6">
                    <label className="form-label small fw-semibold">Blood Bank Name *</label>
                    <input
                      type="text"
                      className="form-control"
                      required
                      value={editingBank.name}
                      onChange={(e) => setEditingBank({ ...editingBank, name: e.target.value })}
                    />
                  </div>
                  <div className="col-md-6">
                    <label className="form-label small fw-semibold">{t('location')} *</label>
                    <input
                      type="text"
                      className="form-control"
                      required
                      value={editingBank.location}
                      onChange={(e) => setEditingBank({ ...editingBank, location: e.target.value })}
                    />
                  </div>
                  <div className="col-md-4">
                    <label className="form-label small fw-semibold">Contact Phone</label>
                    <input
                      type="text"
                      className="form-control"
                      value={editingBank.contactPhone}
                      onChange={(e) => setEditingBank({ ...editingBank, contactPhone: e.target.value })}
                    />
                  </div>
                  <div className="col-md-4">
                    <label className="form-label small fw-semibold">Components</label>
                    <input
                      type="text"
                      className="form-control"
                      value={editingBank.components}
                      onChange={(e) => setEditingBank({ ...editingBank, components: e.target.value })}
                    />
                  </div>
                  <div className="col-md-4 d-flex align-items-end">
                    <div className="form-check mb-2">
                      <input
                        type="checkbox"
                        id="emergencyCheck"
                        className="form-check-input"
                        checked={editingBank.emergency24x7}
                        onChange={(e) => setEditingBank({ ...editingBank, emergency24x7: e.target.checked })}
                      />
                      <label htmlFor="emergencyCheck" className="form-check-label small fw-semibold">
                        24/7 Emergency Support
                      </label>
                    </div>
                  </div>

                  <div className="col-12 mt-3">
                    <label className="form-label small fw-bold">Unit Inventory by Blood Group</label>
                    <div className="row g-2">
                      {BLOOD_GROUPS.map((grp) => (
                        <div className="col-3" key={grp}>
                          <label className="form-label small fw-semibold mb-1">{grp}</label>
                          <input
                            type="number"
                            min="0"
                            className="form-control form-control-sm"
                            value={editingBank.stock[grp] ?? 0}
                            onChange={(e) =>
                              setEditingBank({
                                ...editingBank,
                                stock: { ...editingBank.stock, [grp]: Number(e.target.value) }
                              })
                            }
                          />
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
                <div className="modal-footer">
                  <button type="button" className="btn btn-light btn-sm" onClick={() => setEditingBank(null)}>{t('cancel')}</button>
                  <button type="submit" className="btn btn-primary btn-sm">{t('save')}</button>
                </div>
              </form>
            </div>
          </div>
        </div>
      )}

      {/* Request Blood Modal */}
      {showRequestModal && (
        <div className="modal show d-block" style={{ backgroundColor: 'rgba(15,23,42,0.55)' }}>
          <div className="modal-dialog modal-dialog-centered">
            <div className="modal-content border-0 shadow-lg">
              <div className="modal-header">
                <h5 className="modal-title fw-bold d-flex align-items-center gap-2">
                  <FaTint className="text-danger" /> {t('requestBlood')}
                </h5>
                <button type="button" className="btn-close" onClick={() => setShowRequestModal(false)} />
              </div>
              <form onSubmit={handleCreateRequest}>
                <div className="modal-body row g-3">
                  <div className="col-6">
                    <label className="form-label small fw-semibold">{t('beneficiaryId')} *</label>
                    <input
                      type="text"
                      placeholder="e.g., ASR-2024-001"
                      className="form-control"
                      required
                      value={newRequest.beneficiaryId}
                      onChange={(e) => setNewRequest({ ...newRequest, beneficiaryId: e.target.value })}
                    />
                  </div>
                  <div className="col-6">
                    <label className="form-label small fw-semibold">Blood Group</label>
                    <select
                      className="form-select"
                      value={newRequest.bloodGroup}
                      onChange={(e) => setNewRequest({ ...newRequest, bloodGroup: e.target.value })}
                    >
                      {BLOOD_GROUPS.map((g) => <option key={g} value={g}>{g}</option>)}
                    </select>
                  </div>
                  <div className="col-6">
                    <label className="form-label small fw-semibold">Units Required</label>
                    <input
                      type="number"
                      min="1"
                      max="10"
                      className="form-control"
                      value={newRequest.units}
                      onChange={(e) => setNewRequest({ ...newRequest, units: e.target.value })}
                    />
                  </div>
                  <div className="col-6">
                    <label className="form-label small fw-semibold">Urgency</label>
                    <select
                      className="form-select"
                      value={newRequest.urgency}
                      onChange={(e) => setNewRequest({ ...newRequest, urgency: e.target.value })}
                    >
                      <option value="Emergency">Emergency</option>
                      <option value="Planned">Planned</option>
                    </select>
                  </div>
                  <div className="col-12">
                    <label className="form-label small fw-semibold">Blood Bank</label>
                    <select
                      className="form-select"
                      value={newRequest.bloodBankName}
                      onChange={(e) => setNewRequest({ ...newRequest, bloodBankName: e.target.value })}
                    >
                      {bloodBanks.map((b) => <option key={b.id} value={b.name}>{b.name}</option>)}
                    </select>
                  </div>
                </div>
                <div className="modal-footer">
                  <button type="button" className="btn btn-light btn-sm" onClick={() => setShowRequestModal(false)}>{t('cancel')}</button>
                  <button type="submit" className="btn btn-danger btn-sm">{t('submit')}</button>
                </div>
              </form>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default BloodBank;
