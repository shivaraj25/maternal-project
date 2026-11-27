import React, { useState, useEffect } from 'react';
import { FaStar, FaRegStar, FaCheckCircle } from 'react-icons/fa';
import { getFromStorage, saveToStorage, STORAGE_KEYS } from '../utils/storage';
import { useLanguage } from '../context/LanguageContext';

const MANDALS = [
  'Paderu', 'Araku Valley', 'Chintapalle', 'Hukumpeta', 'Pedabayalu',
  'Munchingiput', 'Dumbriguda', 'Ananthagiri', 'G.K. Veedhi', 'Koyyuru'
];

const StarRating = ({ label, value, onChange }) => (
  <div className="d-flex justify-content-between align-items-center py-2 border-bottom">
    <span className="fw-medium">{label}</span>
    <div className="d-flex gap-1">
      {[1, 2, 3, 4, 5].map((star) => (
        <span
          key={star}
          style={{ cursor: 'pointer', fontSize: '1.35rem', color: '#f59e0b' }}
          onClick={() => onChange(star)}
        >
          {star <= value ? <FaStar /> : <FaRegStar />}
        </span>
      ))}
    </div>
  </div>
);

const FieldSurvey = () => {
  const { t } = useLanguage();
  const [surveys, setSurveys] = useState([]);
  const [step, setStep] = useState(1);
  const [submittedMsg, setSubmittedMsg] = useState('');
  const [error, setError] = useState('');

  const initialForm = (count) => ({
    respondentId: `SRV-${String(count + 1).padStart(3, '0')}`,
    age: '',
    education: 'Primary School',
    village: '',
    mandal: MANDALS[0],
    gravida: 1,
    ancVisits: 2,
    edd: '',
    distanceToHospital: '10-20 km',
    travelTime: '1-2 hours',
    roadCondition: 'Fair/Gravel',
    transportAvailable: 'Auto/Shared',
    transportExpense: 200,
    awareOfBWH: true,
    relocationRecommended: true,
    relocated: 'Yes',
    stayDuration: '1-2 weeks',
    reasonForDecision: '',
    satisfactionFood: 4,
    satisfactionAccommodation: 4,
    satisfactionSanitation: 4,
    satisfactionSafety: 4,
    satisfactionMedical: 4,
    consentGiven: false,
    surveyDate: new Date().toISOString().split('T')[0]
  });

  const [form, setForm] = useState(initialForm(0));

  useEffect(() => {
    const existing = getFromStorage(STORAGE_KEYS.SURVEYS) || [];
    setSurveys(existing);
    setForm(initialForm(existing.length));
  }, []);

  const validateStep = () => {
    setError('');
    if (step === 1) {
      if (!form.age || Number(form.age) < 15 || Number(form.age) > 50) {
        setError('Please enter a valid age (15-50).');
        return false;
      }
      if (!form.village.trim()) {
        setError('Please enter village name.');
        return false;
      }
    }
    if (step === 2 && !form.edd) {
      setError('Please select Expected Delivery Date.');
      return false;
    }
    return true;
  };

  const handleNext = () => {
    if (!validateStep()) return;
    if (step === 4 && form.relocated !== 'Yes') {
      setStep(6);
    } else {
      setStep((s) => Math.min(6, s + 1));
    }
  };

  const handlePrev = () => {
    if (step === 6 && form.relocated !== 'Yes') {
      setStep(4);
    } else {
      setStep((s) => Math.max(1, s - 1));
    }
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!form.consentGiven) {
      setError('Consent confirmation is required.');
      return;
    }
    const newEntry = { ...form, id: Date.now(), age: Number(form.age) };
    const updated = [newEntry, ...surveys];
    setSurveys(updated);
    saveToStorage(STORAGE_KEYS.SURVEYS, updated);
    setSubmittedMsg(t('surveyCompleted'));
    setStep(1);
    setForm(initialForm(updated.length));
    setTimeout(() => setSubmittedMsg(''), 4000);
  };

  const stepsList = [
    t('personalInformation'),
    t('pregnancyInformation'),
    t('healthcareAccessibility'),
    t('maternalRelocation'),
    t('satisfactionRating'),
    t('consentConfirmation')
  ];

  return (
    <div className="animate-fade-in">
      <h4 className="fw-bold mb-3 gradient-text">{t('fieldSurvey')}</h4>

      {submittedMsg && (
        <div className="alert alert-success d-flex align-items-center gap-2">
          <FaCheckCircle /> {submittedMsg}
        </div>
      )}

      <div className="glass-card p-4 mb-4">
        {/* Stepper */}
        <div className="stepper">
          {stepsList.map((label, idx) => {
            const num = idx + 1;
            const cls = step === num ? 'active' : step > num ? 'completed' : '';
            return (
              <div className={`stepper-step ${cls}`} key={num}>
                <div className="stepper-circle">{num}</div>
                <small className="text-center fw-medium" style={{ fontSize: '0.75rem' }}>{label}</small>
              </div>
            );
          })}
        </div>

        {error && <div className="alert alert-danger py-2 small">{error}</div>}

        <form onSubmit={handleSubmit}>
          {step === 1 && (
            <div className="row g-3">
              <div className="col-md-4">
                <label className="form-label small fw-semibold">Respondent ID</label>
                <input type="text" className="form-control" value={form.respondentId} readOnly />
              </div>
              <div className="col-md-4">
                <label className="form-label small fw-semibold">{t('age')} *</label>
                <input
                  type="number"
                  className="form-control"
                  value={form.age}
                  onChange={(e) => setForm({ ...form, age: e.target.value })}
                />
              </div>
              <div className="col-md-4">
                <label className="form-label small fw-semibold">{t('education')}</label>
                <select
                  className="form-select"
                  value={form.education}
                  onChange={(e) => setForm({ ...form, education: e.target.value })}
                >
                  {['No Formal Education', 'Primary School', 'Middle School', 'High School', 'Graduate', 'Post Graduate'].map((e) => (
                    <option key={e} value={e}>{e}</option>
                  ))}
                </select>
              </div>
              <div className="col-md-6">
                <label className="form-label small fw-semibold">{t('village')} *</label>
                <input
                  type="text"
                  className="form-control"
                  value={form.village}
                  onChange={(e) => setForm({ ...form, village: e.target.value })}
                />
              </div>
              <div className="col-md-6">
                <label className="form-label small fw-semibold">{t('mandal')}</label>
                <select
                  className="form-select"
                  value={form.mandal}
                  onChange={(e) => setForm({ ...form, mandal: e.target.value })}
                >
                  {MANDALS.map((m) => <option key={m} value={m}>{m}</option>)}
                </select>
              </div>
            </div>
          )}

          {step === 2 && (
            <div className="row g-3">
              <div className="col-md-4">
                <label className="form-label small fw-semibold">{t('previousPregnancies')}</label>
                <input
                  type="number"
                  min="0"
                  max="10"
                  className="form-control"
                  value={form.gravida}
                  onChange={(e) => setForm({ ...form, gravida: Number(e.target.value) })}
                />
              </div>
              <div className="col-md-4">
                <label className="form-label small fw-semibold">ANC Visits Completed</label>
                <input
                  type="number"
                  min="0"
                  max="10"
                  className="form-control"
                  value={form.ancVisits}
                  onChange={(e) => setForm({ ...form, ancVisits: Number(e.target.value) })}
                />
              </div>
              <div className="col-md-4">
                <label className="form-label small fw-semibold">{t('expectedDeliveryDate')} *</label>
                <input
                  type="date"
                  className="form-control"
                  value={form.edd}
                  onChange={(e) => setForm({ ...form, edd: e.target.value })}
                />
              </div>
            </div>
          )}

          {step === 3 && (
            <div className="row g-3">
              <div className="col-md-4">
                <label className="form-label small fw-semibold">{t('distanceToFacility')}</label>
                <select
                  className="form-select"
                  value={form.distanceToHospital}
                  onChange={(e) => setForm({ ...form, distanceToHospital: e.target.value })}
                >
                  {['<5 km', '5-10 km', '10-20 km', '20-30 km', '>30 km'].map((d) => <option key={d} value={d}>{d}</option>)}
                </select>
              </div>
              <div className="col-md-4">
                <label className="form-label small fw-semibold">{t('travelTime')}</label>
                <select
                  className="form-select"
                  value={form.travelTime}
                  onChange={(e) => setForm({ ...form, travelTime: e.target.value })}
                >
                  {['<30 min', '30-60 min', '1-2 hours', '2-3 hours', '>3 hours'].map((d) => <option key={d} value={d}>{d}</option>)}
                </select>
              </div>
              <div className="col-md-4">
                <label className="form-label small fw-semibold">{t('roadConditions')}</label>
                <select
                  className="form-select"
                  value={form.roadCondition}
                  onChange={(e) => setForm({ ...form, roadCondition: e.target.value })}
                >
                  {['Good/Paved', 'Fair/Gravel', 'Poor/Kutcha', 'Very Poor/No Road'].map((d) => <option key={d} value={d}>{d}</option>)}
                </select>
              </div>
              <div className="col-md-6">
                <label className="form-label small fw-semibold">{t('transportAvailable')}</label>
                <select
                  className="form-select"
                  value={form.transportAvailable}
                  onChange={(e) => setForm({ ...form, transportAvailable: e.target.value })}
                >
                  {['Own Vehicle', 'Public Bus', 'Auto/Shared', '108 Ambulance', 'Walking Only'].map((d) => <option key={d} value={d}>{d}</option>)}
                </select>
              </div>
              <div className="col-md-6">
                <label className="form-label small fw-semibold">{t('transportExpenses')}</label>
                <input
                  type="number"
                  className="form-control"
                  value={form.transportExpense}
                  onChange={(e) => setForm({ ...form, transportExpense: Number(e.target.value) })}
                />
              </div>
            </div>
          )}

          {step === 4 && (
            <div className="row g-3">
              <div className="col-md-4">
                <label className="form-label small fw-semibold">{t('awarenessOfBWH')}</label>
                <select
                  className="form-select"
                  value={form.awareOfBWH ? 'Yes' : 'No'}
                  onChange={(e) => setForm({ ...form, awareOfBWH: e.target.value === 'Yes' })}
                >
                  <option value="Yes">{t('yes')}</option>
                  <option value="No">{t('no')}</option>
                </select>
              </div>
              <div className="col-md-4">
                <label className="form-label small fw-semibold">{t('relocationRecommended')}</label>
                <select
                  className="form-select"
                  value={form.relocationRecommended ? 'Yes' : 'No'}
                  onChange={(e) => setForm({ ...form, relocationRecommended: e.target.value === 'Yes' })}
                >
                  <option value="Yes">{t('yes')}</option>
                  <option value="No">{t('no')}</option>
                </select>
              </div>
              <div className="col-md-4">
                <label className="form-label small fw-semibold">Did Mother Relocate?</label>
                <select
                  className="form-select"
                  value={form.relocated}
                  onChange={(e) => setForm({ ...form, relocated: e.target.value })}
                >
                  <option value="Yes">{t('yes')}</option>
                  <option value="No">{t('no')}</option>
                  <option value="Planning To">Planning To</option>
                </select>
              </div>
              <div className="col-md-4">
                <label className="form-label small fw-semibold">{t('durationOfStay')}</label>
                <select
                  className="form-select"
                  value={form.stayDuration}
                  onChange={(e) => setForm({ ...form, stayDuration: e.target.value })}
                >
                  {['N/A', '<1 week', '1-2 weeks', '2-4 weeks', '>4 weeks'].map((d) => <option key={d} value={d}>{d}</option>)}
                </select>
              </div>
              <div className="col-md-8">
                <label className="form-label small fw-semibold">{t('reasonsForDecision')}</label>
                <textarea
                  rows="2"
                  className="form-control"
                  value={form.reasonForDecision}
                  onChange={(e) => setForm({ ...form, reasonForDecision: e.target.value })}
                />
              </div>
            </div>
          )}

          {step === 5 && (
            <div>
              <StarRating label={t('food')} value={form.satisfactionFood} onChange={(v) => setForm({ ...form, satisfactionFood: v })} />
              <StarRating label={t('accommodation')} value={form.satisfactionAccommodation} onChange={(v) => setForm({ ...form, satisfactionAccommodation: v })} />
              <StarRating label={t('sanitation')} value={form.satisfactionSanitation} onChange={(v) => setForm({ ...form, satisfactionSanitation: v })} />
              <StarRating label={t('safety')} value={form.satisfactionSafety} onChange={(v) => setForm({ ...form, satisfactionSafety: v })} />
              <StarRating label={t('medicalSupport')} value={form.satisfactionMedical} onChange={(v) => setForm({ ...form, satisfactionMedical: v })} />
            </div>
          )}

          {step === 6 && (
            <div>
              <div className="p-3 rounded bg-light mb-3 small">
                <strong>Summary:</strong> {form.respondentId} | Age: {form.age} | {form.village}, {form.mandal} | Relocated: {form.relocated}
              </div>
              <div className="form-check">
                <input
                  type="checkbox"
                  id="consentCheck"
                  className="form-check-input"
                  checked={form.consentGiven}
                  onChange={(e) => setForm({ ...form, consentGiven: e.target.checked })}
                />
                <label htmlFor="consentCheck" className="form-check-label small fw-medium">
                  {t('consentText')}
                </label>
              </div>
            </div>
          )}

          <div className="d-flex justify-content-between mt-4">
            <button type="button" className="btn btn-outline-secondary btn-sm" disabled={step === 1} onClick={handlePrev}>
              {t('previous')}
            </button>
            {step < 6 ? (
              <button type="button" className="btn btn-primary btn-sm" onClick={handleNext}>
                {t('next')}
              </button>
            ) : (
              <button type="submit" className="btn btn-success btn-sm" disabled={!form.consentGiven}>
                {t('submit')}
              </button>
            )}
          </div>
        </form>
      </div>

      {/* Previous Surveys */}
      <div className="glass-card p-3">
        <h6 className="fw-bold mb-3">Recorded Field Surveys ({surveys.length})</h6>
        <div className="table-responsive">
          <table className="table table-hover table-sm align-middle">
            <thead>
              <tr>
                <th>ID</th>
                <th>{t('age')}</th>
                <th>{t('village')}</th>
                <th>{t('mandal')}</th>
                <th>{t('distanceToFacility')}</th>
                <th>Relocated</th>
                <th>Date</th>
              </tr>
            </thead>
            <tbody>
              {surveys.slice(0, 10).map((s) => (
                <tr key={s.id}>
                  <td className="fw-semibold text-primary">{s.respondentId}</td>
                  <td>{s.age}</td>
                  <td>{s.village}</td>
                  <td>{s.mandal}</td>
                  <td>{s.distanceToHospital}</td>
                  <td>{s.relocated}</td>
                  <td>{s.surveyDate}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

export default FieldSurvey;
