import React, { useState } from 'react';
import { FaDownload, FaPrint, FaFileAlt } from 'react-icons/fa';
import { getFromStorage, STORAGE_KEYS, exportToCSV } from '../utils/storage';
import { useLanguage } from '../context/LanguageContext';

const Reports = () => {
  const { t } = useLanguage();
  const [reportType, setReportType] = useState('summary');
  const [mandalFilter, setMandalFilter] = useState('All');

  const beneficiaries = getFromStorage(STORAGE_KEYS.BENEFICIARIES) || [];
  const relocations = getFromStorage(STORAGE_KEYS.RELOCATIONS) || [];
  const bwhs = getFromStorage(STORAGE_KEYS.BWH) || [];
  const surveys = getFromStorage(STORAGE_KEYS.SURVEYS) || [];

  const mandals = ['All', ...new Set(beneficiaries.map((b) => b.mandal))];

  const filteredBeneficiaries = beneficiaries.filter((b) => mandalFilter === 'All' || b.mandal === mandalFilter);

  const handleExport = () => {
    if (reportType === 'beneficiary') exportToCSV(filteredBeneficiaries, 'beneficiary_report');
    else if (reportType === 'relocation') exportToCSV(relocations, 'relocation_report');
    else if (reportType === 'bwh') exportToCSV(bwhs, 'bwh_report');
    else if (reportType === 'survey') exportToCSV(surveys, 'survey_report');
    else {
      exportToCSV(
        [{
          TotalBeneficiaries: beneficiaries.length,
          Relocated: beneficiaries.filter((b) => ['Relocated', 'Delivered', 'Completed'].includes(b.relocationStatus)).length,
          TotalBWHs: bwhs.length,
          SurveysCompleted: surveys.length
        }],
        'summary_report'
      );
    }
  };

  return (
    <div className="animate-fade-in">
      <div className="d-flex flex-wrap justify-content-between align-items-center gap-2 mb-4 no-print">
        <h4 className="fw-bold mb-0 gradient-text d-flex align-items-center gap-2">
          <FaFileAlt className="text-primary" /> {t('reports')}
        </h4>
        <div className="d-flex gap-2">
          <button className="btn btn-sm btn-outline-success d-flex align-items-center gap-1" onClick={handleExport}>
            <FaDownload /> {t('downloadCSV')}
          </button>
          <button className="btn btn-sm btn-primary d-flex align-items-center gap-1" onClick={() => window.print()}>
            <FaPrint /> {t('printReport')}
          </button>
        </div>
      </div>

      {/* Controls */}
      <div className="glass-card p-3 mb-4 no-print">
        <div className="row g-2 align-items-center">
          <div className="col-md-8 d-flex flex-wrap gap-2">
            {[
              { id: 'summary', label: t('summaryReport') },
              { id: 'beneficiary', label: t('beneficiaryReport') },
              { id: 'relocation', label: t('relocationReport') },
              { id: 'bwh', label: t('bwhReport') },
              { id: 'survey', label: t('surveyReport') }
            ].map((tab) => (
              <button
                key={tab.id}
                className={`btn btn-sm ${reportType === tab.id ? 'btn-primary' : 'btn-outline-primary'}`}
                onClick={() => setReportType(tab.id)}
              >
                {tab.label}
              </button>
            ))}
          </div>
          <div className="col-md-4">
            <select className="form-select form-select-sm" value={mandalFilter} onChange={(e) => setMandalFilter(e.target.value)}>
              {mandals.map((m) => <option key={m} value={m}>{m === 'All' ? t('allMandals') : m}</option>)}
            </select>
          </div>
        </div>
      </div>

      {/* Report Preview */}
      <div className="glass-card p-4">
        <div className="border-bottom pb-3 mb-3 d-flex justify-content-between align-items-end">
          <div>
            <h5 className="fw-bold mb-1">{t('systemTitle')}</h5>
            <small className="text-muted">{t('systemSubtitle')}</small>
          </div>
          <small className="text-muted">Generated on: {new Date().toLocaleDateString()}</small>
        </div>

        {reportType === 'summary' && (
          <table className="table table-bordered">
            <tbody>
              <tr><th>{t('totalRegistered')}</th><td>{beneficiaries.length}</td></tr>
              <tr><th>{t('womenRelocated')}</th><td>{beneficiaries.filter((b) => ['Relocated', 'Delivered', 'Completed'].includes(b.relocationStatus)).length}</td></tr>
              <tr><th>Total BWH Facilities</th><td>{bwhs.length}</td></tr>
              <tr><th>{t('completedSurveys')}</th><td>{surveys.length}</td></tr>
            </tbody>
          </table>
        )}

        {reportType === 'beneficiary' && (
          <div className="table-responsive">
            <table className="table table-sm table-striped">
              <thead><tr><th>ID</th><th>Name</th><th>Age</th><th>Village</th><th>Mandal</th><th>EDD</th><th>Status</th></tr></thead>
              <tbody>
                {filteredBeneficiaries.map((b) => (
                  <tr key={b.id}><td>{b.beneficiaryId}</td><td>{b.name}</td><td>{b.age}</td><td>{b.village}</td><td>{b.mandal}</td><td>{b.edd}</td><td>{b.relocationStatus}</td></tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {reportType === 'relocation' && (
          <div className="table-responsive">
            <table className="table table-sm table-striped">
              <thead><tr><th>ID</th><th>Village</th><th>BWH</th><th>Transport</th><th>Relocation</th><th>Delivery</th><th>Follow-up</th></tr></thead>
              <tbody>
                {relocations.map((r) => (
                  <tr key={r.id}><td>{r.beneficiaryId}</td><td>{r.village}</td><td>{r.bwhAssigned || '—'}</td><td>{r.transportStatus}</td><td>{r.relocationStatus}</td><td>{r.deliveryStatus}</td><td>{r.followUpStatus}</td></tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {reportType === 'bwh' && (
          <div className="table-responsive">
            <table className="table table-sm table-striped">
              <thead><tr><th>BWH</th><th>Location</th><th>Total Beds</th><th>Occupied</th><th>Food</th><th>Sanitation</th></tr></thead>
              <tbody>
                {bwhs.map((b) => (
                  <tr key={b.id}><td>{b.name}</td><td>{b.location}</td><td>{b.totalBeds}</td><td>{b.occupiedBeds}</td><td>{b.food}</td><td>{b.sanitation}</td></tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {reportType === 'survey' && (
          <div className="table-responsive">
            <table className="table table-sm table-striped">
              <thead><tr><th>ID</th><th>Age</th><th>Village</th><th>Mandal</th><th>Distance</th><th>Relocated</th><th>Date</th></tr></thead>
              <tbody>
                {surveys.map((s) => (
                  <tr key={s.id}><td>{s.respondentId}</td><td>{s.age}</td><td>{s.village}</td><td>{s.mandal}</td><td>{s.distanceToHospital}</td><td>{s.relocated}</td><td>{s.surveyDate}</td></tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        <div className="mt-3 small text-muted fst-italic">
          * {t('sampleDataNotice')}
        </div>
      </div>
    </div>
  );
};

export default Reports;
