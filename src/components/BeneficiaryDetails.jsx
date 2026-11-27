import React, { useState, useEffect } from 'react';
import { FaTable, FaTh, FaDownload, FaPrint, FaEye, FaSearch } from 'react-icons/fa';
import { getFromStorage, STORAGE_KEYS, exportToCSV } from '../utils/storage';
import { useLanguage } from '../context/LanguageContext';

const BeneficiaryDetails = ({ globalSearch = '' }) => {
  const { t } = useLanguage();
  const [beneficiaries, setBeneficiaries] = useState([]);
  const [viewMode, setViewMode] = useState('table');
  const [search, setSearch] = useState(globalSearch);
  const [mandalFilter, setMandalFilter] = useState('All');
  const [statusFilter, setStatusFilter] = useState('All');
  const [ancFilter, setAncFilter] = useState('All');
  const [selected, setSelected] = useState(null);
  const [page, setPage] = useState(1);
  const perPage = 10;

  useEffect(() => {
    setBeneficiaries(getFromStorage(STORAGE_KEYS.BENEFICIARIES) || []);
  }, []);

  useEffect(() => {
    setSearch(globalSearch);
  }, [globalSearch]);

  const mandals = ['All', ...new Set(beneficiaries.map((b) => b.mandal))];
  const statuses = ['All', 'Registered', 'Pending', 'Planned', 'Relocated', 'Delivered', 'Completed'];
  const ancStatuses = ['All', 'Complete', 'Partial', 'Pending'];

  const filtered = beneficiaries.filter((b) => {
    const q = search.toLowerCase();
    const matchSearch =
      b.name.toLowerCase().includes(q) ||
      b.beneficiaryId.toLowerCase().includes(q) ||
      b.village.toLowerCase().includes(q);
    const matchMandal = mandalFilter === 'All' || b.mandal === mandalFilter;
    const matchStatus = statusFilter === 'All' || b.relocationStatus === statusFilter;
    const matchAnc = ancFilter === 'All' || b.ancStatus === ancFilter;
    return matchSearch && matchMandal && matchStatus && matchAnc;
  });

  const totalPages = Math.max(1, Math.ceil(filtered.length / perPage));
  const paginated = filtered.slice((page - 1) * perPage, page * perPage);

  const badgeClass = (s) => {
    const map = {
      Registered: 'badge-registered',
      Pending: 'badge-pending',
      Planned: 'badge-planned',
      Relocated: 'badge-relocated',
      Delivered: 'badge-delivered',
      Completed: 'badge-completed'
    };
    return map[s] || 'badge-registered';
  };

  return (
    <div className="animate-fade-in">
      <div className="d-flex flex-wrap justify-content-between align-items-center gap-2 mb-4">
        <div className="d-flex align-items-center gap-2">
          <h4 className="fw-bold mb-0 gradient-text">{t('beneficiaryDetails')}</h4>
          <span className="badge bg-primary rounded-pill">{filtered.length}</span>
        </div>
        <div className="d-flex gap-2 no-print">
          <div className="btn-group btn-group-sm">
            <button
              className={`btn ${viewMode === 'table' ? 'btn-primary' : 'btn-outline-primary'}`}
              onClick={() => setViewMode('table')}
              title="Table View"
            >
              <FaTable />
            </button>
            <button
              className={`btn ${viewMode === 'card' ? 'btn-primary' : 'btn-outline-primary'}`}
              onClick={() => setViewMode('card')}
              title="Card View"
            >
              <FaTh />
            </button>
          </div>
          <button
            className="btn btn-sm btn-outline-success d-flex align-items-center gap-1"
            onClick={() => exportToCSV(filtered, 'beneficiary_details')}
          >
            <FaDownload /> {t('export')}
          </button>
          <button
            className="btn btn-sm btn-outline-secondary d-flex align-items-center gap-1"
            onClick={() => window.print()}
          >
            <FaPrint /> {t('print')}
          </button>
        </div>
      </div>

      {/* Filters */}
      <div className="glass-card p-3 mb-4 no-print">
        <div className="row g-2 align-items-center">
          <div className="col-md-4">
            <div className="input-group input-group-sm">
              <span className="input-group-text"><FaSearch /></span>
              <input
                type="text"
                className="form-control"
                placeholder={t('searchPlaceholder')}
                value={search}
                onChange={(e) => { setSearch(e.target.value); setPage(1); }}
              />
            </div>
          </div>
          <div className="col-md-2">
            <select
              className="form-select form-select-sm"
              value={mandalFilter}
              onChange={(e) => { setMandalFilter(e.target.value); setPage(1); }}
            >
              {mandals.map((m) => <option key={m} value={m}>{m === 'All' ? t('allMandals') : m}</option>)}
            </select>
          </div>
          <div className="col-md-2">
            <select
              className="form-select form-select-sm"
              value={statusFilter}
              onChange={(e) => { setStatusFilter(e.target.value); setPage(1); }}
            >
              {statuses.map((s) => <option key={s} value={s}>{s === 'All' ? t('allStatuses') : s}</option>)}
            </select>
          </div>
          <div className="col-md-2">
            <select
              className="form-select form-select-sm"
              value={ancFilter}
              onChange={(e) => { setAncFilter(e.target.value); setPage(1); }}
            >
              {ancStatuses.map((a) => <option key={a} value={a}>{a === 'All' ? 'ANC: All' : `ANC: ${a}`}</option>)}
            </select>
          </div>
          <div className="col-md-2">
            <button
              className="btn btn-sm btn-outline-secondary w-100"
              onClick={() => {
                setSearch('');
                setMandalFilter('All');
                setStatusFilter('All');
                setAncFilter('All');
                setPage(1);
              }}
            >
              {t('clearFilters')}
            </button>
          </div>
        </div>
      </div>

      {viewMode === 'table' ? (
        <div className="glass-card p-3">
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
                  <th>{t('distanceToFacility')}</th>
                  <th>{t('ashaWorkerName')}</th>
                  <th>{t('status')}</th>
                  <th className="no-print">{t('actions')}</th>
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
                    <td>{b.distanceToFacility}</td>
                    <td>{b.ashaWorker}</td>
                    <td>
                      <span className={`status-pill ${badgeClass(b.relocationStatus)}`}>
                        {b.relocationStatus}
                      </span>
                    </td>
                    <td className="no-print">
                      <button className="btn btn-sm btn-outline-info" onClick={() => setSelected(b)}>
                        <FaEye />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      ) : (
        <div className="row g-3">
          {paginated.map((b) => (
            <div className="col-md-6 col-lg-4" key={b.id}>
              <div className="glass-card card-hover p-3 h-100 d-flex flex-column justify-content-between">
                <div>
                  <div className="d-flex justify-content-between align-items-center mb-2">
                    <span className="badge bg-primary">{b.beneficiaryId}</span>
                    <span className={`status-pill ${badgeClass(b.relocationStatus)}`}>
                      {b.relocationStatus}
                    </span>
                  </div>
                  <h6 className="fw-bold mb-1">{b.name} ({b.age} yrs)</h6>
                  <p className="text-muted small mb-2">{b.village}, {b.mandal}</p>
                  <div className="small">
                    <div><strong>EDD:</strong> {b.edd} | <strong>Gravida:</strong> {b.gravida}</div>
                    <div><strong>ANC:</strong> {b.ancStatus} | <strong>Distance:</strong> {b.distanceToFacility}</div>
                    <div><strong>ASHA:</strong> {b.ashaWorker}</div>
                  </div>
                </div>
                <button
                  className="btn btn-sm btn-outline-primary mt-3 w-100"
                  onClick={() => setSelected(b)}
                >
                  <FaEye className="me-1" /> View Details
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Pagination */}
      <div className="d-flex justify-content-between align-items-center mt-3 no-print">
        <small className="text-muted">Page {page} of {totalPages}</small>
        <div className="btn-group btn-group-sm">
          <button className="btn btn-outline-primary" disabled={page === 1} onClick={() => setPage((p) => p - 1)}>Prev</button>
          <button className="btn btn-outline-primary" disabled={page === totalPages} onClick={() => setPage((p) => p + 1)}>Next</button>
        </div>
      </div>

      {/* Detail Modal */}
      {selected && (
        <div className="modal show d-block" style={{ backgroundColor: 'rgba(15,23,42,0.55)' }}>
          <div className="modal-dialog modal-dialog-centered">
            <div className="modal-content border-0 shadow-lg">
              <div className="modal-header">
                <h5 className="modal-title fw-bold">{selected.beneficiaryId} - {selected.name}</h5>
                <button type="button" className="btn-close" onClick={() => setSelected(null)} />
              </div>
              <div className="modal-body">
                <div className="row g-2 small">
                  <div className="col-6"><strong>{t('age')}:</strong> {selected.age}</div>
                  <div className="col-6"><strong>{t('previousPregnancies')}:</strong> {selected.gravida}</div>
                  <div className="col-6"><strong>{t('village')}:</strong> {selected.village}</div>
                  <div className="col-6"><strong>{t('mandal')}:</strong> {selected.mandal}</div>
                  <div className="col-6"><strong>{t('expectedDeliveryDate')}:</strong> {selected.edd}</div>
                  <div className="col-6"><strong>{t('ancVisitStatus')}:</strong> {selected.ancStatus}</div>
                  <div className="col-6"><strong>{t('distanceToFacility')}:</strong> {selected.distanceToFacility}</div>
                  <div className="col-6"><strong>{t('transportAvailable')}:</strong> {selected.transportAvailable ? t('yes') : t('no')}</div>
                  <div className="col-6"><strong>{t('ashaWorkerName')}:</strong> {selected.ashaWorker}</div>
                  <div className="col-6"><strong>{t('ashaWorkerPhone')}:</strong> {selected.ashaPhone}</div>
                  <div className="col-12 mt-2">
                    <strong>{t('relocationStatus')}:</strong>{' '}
                    <span className={`status-pill ${badgeClass(selected.relocationStatus)}`}>
                      {selected.relocationStatus}
                    </span>
                  </div>
                </div>
              </div>
              <div className="modal-footer">
                <button className="btn btn-secondary btn-sm" onClick={() => setSelected(null)}>{t('close')}</button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default BeneficiaryDetails;
