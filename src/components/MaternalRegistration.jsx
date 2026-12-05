import React, { useState, useEffect } from 'react';
import { FaUserPlus, FaEdit, FaTrash, FaDownload, FaSearch, FaUndo } from 'react-icons/fa';
import { getFromStorage, saveToStorage, STORAGE_KEYS, exportToCSV, logAudit } from '../utils/storage';
import { useLanguage } from '../context/LanguageContext';

const VILLAGES = [
  'Lambasingi', 'Minumuluru', 'Dumbriguda', 'Araku', 'Chaparai',
  'Hukumpeta', 'Lothugedda', 'Sapparla', 'Devarapalle', 'Koyyuru',
  'Ananthagiri', 'Peddabayalu', 'Munchingiput', 'Chintapalle', 'Paderu'
];

const MANDALS = [
  'Paderu', 'Araku Valley', 'Chintapalle', 'Hukumpeta', 'Pedabayalu',
  'Munchingiput', 'Dumbriguda', 'Ananthagiri', 'G.K. Veedhi', 'Koyyuru', 'G. Madugula'
];

const emptyForm = (nextNumber) => ({
  beneficiaryId: `ASR-2024-${String(nextNumber).padStart(3, '0')}`,
  name: '',
  age: '',
  village: VILLAGES[0],
  mandal: MANDALS[0],
  edd: '',
  gravida: 1,
  ancStatus: 'Complete',
  distanceToFacility: '',
  transportAvailable: true,
  ashaWorker: '',
  ashaPhone: '',
  relocationStatus: 'Registered',
  registrationDate: new Date().toISOString().split('T')[0]
});

const MaternalRegistration = ({ globalSearch = '' }) => {
  const { t } = useLanguage();
  const [beneficiaries, setBeneficiaries] = useState([]);
  const [searchTerm, setSearchTerm] = useState(globalSearch);
  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [formData, setFormData] = useState(emptyForm(1));
  const [errors, setErrors] = useState({});
  const [toast, setToast] = useState(null);
  const [currentPage, setCurrentPage] = useState(1);
  const perPage = 10;

  useEffect(() => {
    const data = getFromStorage(STORAGE_KEYS.BENEFICIARIES) || [];
    setBeneficiaries(data);
    setFormData(emptyForm(data.length + 1));
  }, []);

  useEffect(() => {
    setSearchTerm(globalSearch);
  }, [globalSearch]);

  const showToastMsg = (message, type = 'success') => {
    setToast({ message, type });
    setTimeout(() => setToast(null), 3000);
  };

  const validate = () => {
    const newErrors = {};
    if (!formData.beneficiaryId.trim()) newErrors.beneficiaryId = 'Required';
    if (!formData.name.trim()) newErrors.name = 'Required';
    const ageNum = Number(formData.age);
    if (!ageNum || ageNum < 15 || ageNum > 50) newErrors.age = 'Age must be 15-50';
    if (!formData.edd) newErrors.edd = 'Required';
    if (!formData.distanceToFacility.trim()) newErrors.distanceToFacility = 'Required';
    if (!formData.ashaWorker.trim()) newErrors.ashaWorker = 'Required';
    if (formData.ashaPhone && !/^\d{10}$/.test(formData.ashaPhone)) {
      newErrors.ashaPhone = 'Enter 10-digit phone';
    }
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!validate()) return;

    let updated;
    if (editingId !== null) {
      updated = beneficiaries.map((item) =>
        item.id === editingId ? { ...formData, id: editingId, age: Number(formData.age), gravida: Number(formData.gravida) } : item
      );
      showToastMsg('Beneficiary record updated!');
    } else {
      const newRecord = {
        ...formData,
        id: Date.now(),
        age: Number(formData.age),
        gravida: Number(formData.gravida)
      };
      updated = [newRecord, ...beneficiaries];
      showToastMsg('New beneficiary registered!');
    }

    setBeneficiaries(updated);
    saveToStorage(STORAGE_KEYS.BENEFICIARIES, updated);
    logAudit(editingId !== null ? 'Updated beneficiary' : 'Registered beneficiary', formData.beneficiaryId);
    setShowForm(false);
    setEditingId(null);
    setFormData(emptyForm(updated.length + 1));
    setErrors({});
  };

  const handleEdit = (record) => {
    setFormData({ ...record });
    setEditingId(record.id);
    setShowForm(true);
    setErrors({});
  };

  const handleDelete = (id) => {
    if (!window.confirm('Are you sure you want to delete this sample record?')) return;
    const updated = beneficiaries.filter((b) => b.id !== id);
    setBeneficiaries(updated);
    saveToStorage(STORAGE_KEYS.BENEFICIARIES, updated);
    logAudit('Deleted beneficiary', String(id));
    showToastMsg('Record deleted', 'warning');
  };

  const handleReset = () => {
    setFormData(emptyForm(beneficiaries.length + 1));
    setEditingId(null);
    setErrors({});
  };

  const filtered = beneficiaries.filter((b) => {
    const q = searchTerm.toLowerCase();
    return (
      b.beneficiaryId.toLowerCase().includes(q) ||
      b.name.toLowerCase().includes(q) ||
      b.village.toLowerCase().includes(q) ||
      b.mandal.toLowerCase().includes(q)
    );
  });

  const totalPages = Math.max(1, Math.ceil(filtered.length / perPage));
  const paginated = filtered.slice((currentPage - 1) * perPage, currentPage * perPage);

  return (
    <div className="animate-fade-in">
      {toast && (
        <div className={`alert alert-${toast.type} toast-floating shadow-lg`}>
          {toast.message}
        </div>
      )}

      <div className="d-flex flex-wrap justify-content-between align-items-center gap-2 mb-4">
        <div>
          <h4 className="fw-bold mb-0 gradient-text">{t('maternalRegistration')}</h4>
          <small className="text-muted">{t('sampleDataNotice')}</small>
        </div>
        <div className="d-flex gap-2">
          <button
            className="btn btn-outline-success btn-sm d-flex align-items-center gap-1"
            onClick={() => exportToCSV(filtered, 'maternal_registrations')}
          >
            <FaDownload /> {t('export')}
          </button>
          <button
            className="btn btn-primary btn-sm d-flex align-items-center gap-1"
            onClick={() => {
              handleReset();
              setShowForm((prev) => !prev);
            }}
          >
            <FaUserPlus /> {showForm ? t('close') : t('newRegistration')}
          </button>
        </div>
      </div>

      {showForm && (
        <div className="glass-card p-4 mb-4 animate-slide-up">
          <h6 className="fw-bold mb-3">{editingId ? t('edit') : t('newRegistration')}</h6>
          <form onSubmit={handleSubmit}>
            <div className="row g-3">
              <div className="col-md-4">
                <label className="form-label small fw-semibold">{t('beneficiaryId')} *</label>
                <input
                  type="text"
                  className={`form-control ${errors.beneficiaryId ? 'is-invalid' : ''}`}
                  value={formData.beneficiaryId}
                  onChange={(e) => setFormData({ ...formData, beneficiaryId: e.target.value })}
                />
                <div className="invalid-feedback">{errors.beneficiaryId}</div>
              </div>
              <div className="col-md-4">
                <label className="form-label small fw-semibold">{t('motherName')} *</label>
                <input
                  type="text"
                  className={`form-control ${errors.name ? 'is-invalid' : ''}`}
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                />
                <div className="invalid-feedback">{errors.name}</div>
              </div>
              <div className="col-md-4">
                <label className="form-label small fw-semibold">{t('age')} *</label>
                <input
                  type="number"
                  className={`form-control ${errors.age ? 'is-invalid' : ''}`}
                  value={formData.age}
                  onChange={(e) => setFormData({ ...formData, age: e.target.value })}
                />
                <div className="invalid-feedback">{errors.age}</div>
              </div>
              <div className="col-md-4">
                <label className="form-label small fw-semibold">{t('village')}</label>
                <select
                  className="form-select"
                  value={formData.village}
                  onChange={(e) => setFormData({ ...formData, village: e.target.value })}
                >
                  {VILLAGES.map((v) => <option key={v} value={v}>{v}</option>)}
                </select>
              </div>
              <div className="col-md-4">
                <label className="form-label small fw-semibold">{t('mandal')}</label>
                <select
                  className="form-select"
                  value={formData.mandal}
                  onChange={(e) => setFormData({ ...formData, mandal: e.target.value })}
                >
                  {MANDALS.map((m) => <option key={m} value={m}>{m}</option>)}
                </select>
              </div>
              <div className="col-md-4">
                <label className="form-label small fw-semibold">{t('expectedDeliveryDate')} *</label>
                <input
                  type="date"
                  className={`form-control ${errors.edd ? 'is-invalid' : ''}`}
                  value={formData.edd}
                  onChange={(e) => setFormData({ ...formData, edd: e.target.value })}
                />
                <div className="invalid-feedback">{errors.edd}</div>
              </div>
              <div className="col-md-3">
                <label className="form-label small fw-semibold">{t('previousPregnancies')}</label>
                <input
                  type="number"
                  min="0"
                  max="10"
                  className="form-control"
                  value={formData.gravida}
                  onChange={(e) => setFormData({ ...formData, gravida: e.target.value })}
                />
              </div>
              <div className="col-md-3">
                <label className="form-label small fw-semibold">{t('ancVisitStatus')}</label>
                <select
                  className="form-select"
                  value={formData.ancStatus}
                  onChange={(e) => setFormData({ ...formData, ancStatus: e.target.value })}
                >
                  <option value="Complete">Complete</option>
                  <option value="Partial">Partial</option>
                  <option value="Pending">Pending</option>
                </select>
              </div>
              <div className="col-md-3">
                <label className="form-label small fw-semibold">{t('distanceToFacility')} *</label>
                <input
                  type="text"
                  placeholder="e.g., 18 km"
                  className={`form-control ${errors.distanceToFacility ? 'is-invalid' : ''}`}
                  value={formData.distanceToFacility}
                  onChange={(e) => setFormData({ ...formData, distanceToFacility: e.target.value })}
                />
                <div className="invalid-feedback">{errors.distanceToFacility}</div>
              </div>
              <div className="col-md-3">
                <label className="form-label small fw-semibold">{t('transportAvailable')}</label>
                <div className="d-flex gap-3 pt-2">
                  <div className="form-check">
                    <input
                      className="form-check-input"
                      type="radio"
                      checked={formData.transportAvailable === true}
                      onChange={() => setFormData({ ...formData, transportAvailable: true })}
                    />
                    <label className="form-check-label">{t('yes')}</label>
                  </div>
                  <div className="form-check">
                    <input
                      className="form-check-input"
                      type="radio"
                      checked={formData.transportAvailable === false}
                      onChange={() => setFormData({ ...formData, transportAvailable: false })}
                    />
                    <label className="form-check-label">{t('no')}</label>
                  </div>
                </div>
              </div>
              <div className="col-md-4">
                <label className="form-label small fw-semibold">{t('ashaWorkerName')} *</label>
                <input
                  type="text"
                  className={`form-control ${errors.ashaWorker ? 'is-invalid' : ''}`}
                  value={formData.ashaWorker}
                  onChange={(e) => setFormData({ ...formData, ashaWorker: e.target.value })}
                />
                <div className="invalid-feedback">{errors.ashaWorker}</div>
              </div>
              <div className="col-md-4">
                <label className="form-label small fw-semibold">{t('ashaWorkerPhone')}</label>
                <input
                  type="text"
                  className={`form-control ${errors.ashaPhone ? 'is-invalid' : ''}`}
                  value={formData.ashaPhone}
                  onChange={(e) => setFormData({ ...formData, ashaPhone: e.target.value })}
                />
                <div className="invalid-feedback">{errors.ashaPhone}</div>
              </div>
              <div className="col-md-4">
                <label className="form-label small fw-semibold">{t('relocationStatus')}</label>
                <select
                  className="form-select"
                  value={formData.relocationStatus}
                  onChange={(e) => setFormData({ ...formData, relocationStatus: e.target.value })}
                >
                  {['Registered', 'Pending', 'Planned', 'Relocated', 'Delivered', 'Completed'].map((s) => (
                    <option key={s} value={s}>{s}</option>
                  ))}
                </select>
              </div>
            </div>
            <div className="d-flex gap-2 mt-4">
              <button type="submit" className="btn btn-primary">{t('save')}</button>
              <button type="button" className="btn btn-outline-secondary d-flex align-items-center gap-1" onClick={handleReset}>
                <FaUndo /> {t('reset')}
              </button>
              <button type="button" className="btn btn-light" onClick={() => setShowForm(false)}>{t('cancel')}</button>
            </div>
          </form>
        </div>
      )}

      {/* Search & Table */}
      <div className="glass-card p-3">
        <div className="input-group mb-3" style={{ maxWidth: '380px' }}>
          <span className="input-group-text"><FaSearch /></span>
          <input
            type="text"
            className="form-control"
            placeholder={t('searchPlaceholder')}
            value={searchTerm}
            onChange={(e) => {
              setSearchTerm(e.target.value);
              setCurrentPage(1);
            }}
          />
        </div>

        <div className="table-responsive">
          <table className="table table-hover align-middle">
            <thead>
              <tr>
                <th>{t('beneficiaryId')}</th>
                <th>{t('motherName')}</th>
                <th>{t('age')}</th>
                <th>{t('village')}</th>
                <th>{t('mandal')}</th>
                <th>{t('expectedDeliveryDate')}</th>
                <th>{t('ancVisitStatus')}</th>
                <th>{t('relocationStatus')}</th>
                <th>{t('actions')}</th>
              </tr>
            </thead>
            <tbody>
              {paginated.map((b) => (
                <tr key={b.id}>
                  <td className="fw-semibold text-primary">{b.beneficiaryId}</td>
                  <td>{b.name}</td>
                  <td>{b.age}</td>
                  <td>{b.village}</td>
                  <td>{b.mandal}</td>
                  <td>{b.edd}</td>
                  <td>{b.ancStatus}</td>
                  <td><span className="status-pill badge-relocated">{b.relocationStatus}</span></td>
                  <td>
                    <div className="d-flex gap-1">
                      <button className="btn btn-sm btn-outline-primary" onClick={() => handleEdit(b)} title={t('edit')}>
                        <FaEdit />
                      </button>
                      <button className="btn btn-sm btn-outline-danger" onClick={() => handleDelete(b.id)} title={t('delete')}>
                        <FaTrash />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
              {paginated.length === 0 && (
                <tr>
                  <td colSpan="9" className="text-center text-muted py-4">No records found.</td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

        {/* Pagination */}
        <div className="d-flex justify-content-between align-items-center mt-2">
          <small className="text-muted">Showing {paginated.length} of {filtered.length} records</small>
          <div className="btn-group btn-group-sm">
            <button
              className="btn btn-outline-primary"
              disabled={currentPage === 1}
              onClick={() => setCurrentPage((p) => p - 1)}
            >
              Prev
            </button>
            <span className="btn btn-outline-primary disabled">{currentPage} / {totalPages}</span>
            <button
              className="btn btn-outline-primary"
              disabled={currentPage === totalPages}
              onClick={() => setCurrentPage((p) => p + 1)}
            >
              Next
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default MaternalRegistration;
