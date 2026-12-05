import React, { useMemo, useState } from 'react';
import { getFromStorage, saveToStorage, STORAGE_KEYS, exportToCSV, generateId, logAudit } from '../utils/storage';

const KEYS = [STORAGE_KEYS.BENEFICIARIES, STORAGE_KEYS.RELOCATIONS, STORAGE_KEYS.BWH, STORAGE_KEYS.SURVEYS, STORAGE_KEYS.BLOOD_BANK, STORAGE_KEYS.BLOOD_REQUESTS, STORAGE_KEYS.OPERATIONS];
const readAll = () => Object.fromEntries(KEYS.map((key) => [key, getFromStorage(key) || []]));

export default function Operations() {
  const [data, setData] = useState(readAll);
  const [kind, setKind] = useState('Follow-up');
  const [beneficiaryId, setBeneficiaryId] = useState('');
  const [dueDate, setDueDate] = useState(new Date().toISOString().slice(0, 10));
  const [note, setNote] = useState('');
  const [role, setRole] = useState(localStorage.getItem('mrms_demo_role') || 'Administrator');
  const [message, setMessage] = useState('');
  const beneficiaries = data[STORAGE_KEYS.BENEFICIARIES];
  const extra = data[STORAGE_KEYS.OPERATIONS];
  const today = new Date(); today.setHours(0, 0, 0, 0);

  const reminders = useMemo(() => beneficiaries.flatMap((b) => {
    const days = b.edd ? Math.ceil((new Date(`${b.edd}T00:00:00`) - today) / 86400000) : null;
    const rel = data[STORAGE_KEYS.RELOCATIONS].find((r) => r.beneficiaryId === b.beneficiaryId);
    const items = [];
    if (days !== null && days >= 0 && days <= 30) items.push({ b, text: `Expected delivery in ${days} days`, date: b.edd, urgent: days <= 7 });
    if (days !== null && days < 0 && !['Delivered', 'Completed'].includes(b.relocationStatus)) items.push({ b, text: 'EDD passed; verify outcome', date: b.edd, urgent: true });
    if (rel && ['Pending', 'Overdue'].includes(rel.followUpStatus)) items.push({ b, text: `Follow-up ${rel.followUpStatus.toLowerCase()}`, date: rel.followUpDate || '', urgent: rel.followUpStatus === 'Overdue' });
    return items;
  }), [beneficiaries, data, today.toDateString()]);

  const duplicateGroups = useMemo(() => {
    const groups = new Map();
    beneficiaries.forEach((b) => {
      const key = `${(b.name || '').trim().toLowerCase()}|${(b.village || '').trim().toLowerCase()}`;
      if (key !== '|') groups.set(key, [...(groups.get(key) || []), b]);
    });
    return [...groups.values()].filter((group) => group.length > 1);
  }, [beneficiaries]);

  const qualityIssues = beneficiaries.flatMap((b) => {
    const issues = [];
    if (!b.name || !b.village || !b.mandal) issues.push(`${b.beneficiaryId}: missing name or location`);
    if (!b.edd || Number.isNaN(new Date(b.edd).getTime())) issues.push(`${b.beneficiaryId}: invalid or missing EDD`);
    if (Number(b.age) < 15 || Number(b.age) > 50) issues.push(`${b.beneficiaryId}: age outside expected range`);
    if (b.ashaPhone && !/^\d{10}$/.test(b.ashaPhone)) issues.push(`${b.beneficiaryId}: ASHA phone should have 10 digits`);
    return issues;
  });

  const saveOperation = (e) => {
    e.preventDefault();
    if (!beneficiaryId.trim()) return;
    const entry = { id: generateId(), type: kind, beneficiaryId: beneficiaryId.trim(), dueDate, note: note.trim(), status: 'Open', createdAt: new Date().toISOString() };
    const updated = [entry, ...extra]; saveToStorage(STORAGE_KEYS.OPERATIONS, updated); logAudit(`Created ${kind}`, beneficiaryId);
    setData((prev) => ({ ...prev, [STORAGE_KEYS.OPERATIONS]: updated })); setNote(''); setMessage(`${kind} saved locally.`);
  };

  const updateOperation = (item, status) => {
    const updated = extra.map((entry) => entry.id === item.id ? { ...entry, status, updatedAt: new Date().toISOString() } : entry);
    saveToStorage(STORAGE_KEYS.OPERATIONS, updated); logAudit(`Updated ${item.type}`, `${item.beneficiaryId}: ${status}`);
    setData((prev) => ({ ...prev, [STORAGE_KEYS.OPERATIONS]: updated }));
  };

  const exportBackup = () => {
    const payload = { app: 'Maternal Relocation Management System', version: 1, exportedAt: new Date().toISOString(), records: readAll() };
    const url = URL.createObjectURL(new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' }));
    const a = document.createElement('a'); a.href = url; a.download = `mrms-backup-${new Date().toISOString().slice(0, 10)}.json`; a.click(); URL.revokeObjectURL(url);
    logAudit('Exported backup');
  };

  const importBackup = async (event) => {
    try {
      const parsed = JSON.parse(await event.target.files[0].text());
      if (!parsed.records || !Array.isArray(parsed.records[STORAGE_KEYS.BENEFICIARIES])) throw new Error('Invalid backup file');
      if (!window.confirm('Replace local records with this backup? Export a backup first if you need to keep current data.')) return;
      KEYS.forEach((key) => saveToStorage(key, parsed.records[key] || []));
      logAudit('Restored backup'); setData(readAll()); setMessage('Backup restored.');
    } catch { setMessage('Could not restore: choose a valid MRMS JSON backup.'); }
    event.target.value = '';
  };

  const changeRole = (value) => { setRole(value); localStorage.setItem('mrms_demo_role', value); logAudit('Changed demo role', value); };

  const statusCounts = Object.entries(data).map(([key, rows]) => ({ key: key.replace('mrms_', ''), count: Array.isArray(rows) ? rows.length : 0 }));
  const audit = getFromStorage(STORAGE_KEYS.AUDIT) || [];

  return <div className="animate-fade-in">
    <div className="d-flex flex-wrap justify-content-between align-items-center gap-2 mb-3"><div><h4 className="fw-bold gradient-text mb-1">Operations & data tools</h4><p className="text-muted mb-0">Local workflow helpers for follow-ups, referrals, contact notes, and data care.</p></div><span className={`badge ${navigator.onLine ? 'bg-success' : 'bg-warning text-dark'}`}>{navigator.onLine ? 'Browser online · local storage' : 'Offline · changes stay on this device'}</span></div>
    <div className="alert alert-warning small">This prototype stores records in this browser only. Role selection is a display demo, not authentication; it does not enforce access. No messages are sent and there is no cross-device sync.</div>
    {message && <div className="alert alert-info py-2">{message}</div>}
    <div className="row g-3">
      <div className="col-lg-7"><section className="glass-card p-3 h-100"><h5 className="fw-bold">Follow-up & delivery reminders <span className="badge bg-danger">{reminders.length}</span></h5><p className="small text-muted">Upcoming EDDs, overdue EDDs, and pending follow-ups from saved records.</p><div className="table-responsive"><table className="table table-sm align-middle"><thead><tr><th>Beneficiary</th><th>Reminder</th><th>Date</th></tr></thead><tbody>{reminders.map((r, i) => <tr key={`${r.b.id}-${i}`}><td>{r.b.name}<small className="d-block text-muted">{r.b.beneficiaryId} · {r.b.village}</small></td><td><span className={`badge ${r.urgent ? 'bg-danger' : 'bg-warning text-dark'}`}>{r.text}</span></td><td>{r.date || '—'}</td></tr>)}{!reminders.length && <tr><td colSpan="3" className="text-muted">No reminders from current data.</td></tr>}</tbody></table></div></section></div>
      <div className="col-lg-5"><section className="glass-card p-3 h-100"><h5 className="fw-bold">Referral & contact log</h5><form className="row g-2" onSubmit={saveOperation}><div className="col-6"><label className="form-label small">Type</label><select className="form-select form-select-sm" value={kind} onChange={(e) => setKind(e.target.value)}><option>Follow-up</option><option>Referral</option><option>Transport request</option><option>Contact log</option></select></div><div className="col-6"><label className="form-label small">Beneficiary ID</label><input className="form-control form-control-sm" list="beneficiary-ids" required value={beneficiaryId} onChange={(e) => setBeneficiaryId(e.target.value)} placeholder="ASR-..."/><datalist id="beneficiary-ids">{beneficiaries.map((b) => <option key={b.id} value={b.beneficiaryId}>{b.name}</option>)}</datalist></div><div className="col-6"><label className="form-label small">Due / contact date</label><input type="date" className="form-control form-control-sm" value={dueDate} onChange={(e) => setDueDate(e.target.value)}/></div><div className="col-6"><label className="form-label small">Notes / outcome</label><input className="form-control form-control-sm" value={note} onChange={(e) => setNote(e.target.value)} placeholder="Facility, action, outcome…"/></div><div className="col-12"><button className="btn btn-sm btn-primary">Save local record</button></div></form><hr/><div style={{ maxHeight: 250, overflowY: 'auto' }}>{extra.map((item) => <div className="border-bottom py-2 small" key={item.id}><strong>{item.type}</strong> · {item.beneficiaryId} <span className="text-muted">· {item.dueDate}</span><div>{item.note || 'No note'} <span className="badge bg-secondary">{item.status}</span></div>{item.status === 'Open' && <button className="btn btn-link btn-sm p-0" onClick={() => updateOperation(item, 'Completed')}>Mark completed</button>}</div>)}{!extra.length && <small className="text-muted">No workflow records yet.</small>}</div></section></div>
      <div className="col-md-6"><section className="glass-card p-3 h-100"><h5 className="fw-bold">Data quality & duplicate review</h5><div className="mb-3"><strong>{duplicateGroups.length}</strong> possible duplicate name-and-village groups</div>{duplicateGroups.map((group, i) => <div className="alert alert-warning py-2 small" key={i}>{group.map((b) => `${b.name} (${b.beneficiaryId})`).join(' · ')}<div>Review records manually before editing; no automatic merge performed.</div></div>)}<div><strong>{qualityIssues.length}</strong> field checks need review</div><div className="small mt-2" style={{ maxHeight: 180, overflowY: 'auto' }}>{qualityIssues.map((issue) => <div key={issue} className="text-muted">• {issue}</div>)}{!qualityIssues.length && <span className="text-success">No basic data issues found.</span>}</div></section></div>
      <div className="col-md-6"><section className="glass-card p-3 h-100"><h5 className="fw-bold">Access demo & storage</h5><label className="form-label small">Demo staff view (does not secure data)</label><select className="form-select form-select-sm mb-3" value={role} onChange={(e) => changeRole(e.target.value)}>{['Administrator', 'Health staff', 'Field worker', 'Read only'].map((r) => <option key={r}>{r}</option>)}</select><h6>Records on this device</h6><div className="d-flex flex-wrap gap-2 mb-3">{statusCounts.map((row) => <span key={row.key} className="badge bg-light text-dark">{row.key}: {row.count}</span>)}</div><div className="d-flex flex-wrap gap-2"><button className="btn btn-sm btn-outline-primary" onClick={exportBackup}>Download JSON backup</button><label className="btn btn-sm btn-outline-secondary mb-0">Restore backup<input type="file" accept="application/json,.json" hidden onChange={importBackup}/></label><button className="btn btn-sm btn-outline-success" onClick={() => exportToCSV(beneficiaries, 'beneficiaries')}>Export beneficiaries CSV</button><button className="btn btn-sm btn-outline-info" onClick={() => exportToCSV(extra, 'workflow_records')}>Export workflow CSV</button></div><small className="text-muted d-block mt-2">Keep backups in an approved, access-controlled location. Import replaces local app data.</small></section></div>
      <div className="col-12"><section className="glass-card p-3"><h5 className="fw-bold">Recent audit history <small className="text-muted">(this browser only)</small></h5><div className="table-responsive" style={{ maxHeight: 230, overflowY: 'auto' }}><table className="table table-sm"><thead><tr><th>Time</th><th>Action</th><th>Details</th></tr></thead><tbody>{audit.slice(0, 30).map((row) => <tr key={row.id}><td>{new Date(row.at).toLocaleString()}</td><td>{row.action}</td><td>{row.details}</td></tr>)}{!audit.length && <tr><td colSpan="3" className="text-muted">Changes made after this feature was added will appear here.</td></tr>}</tbody></table></div></section></div>
    </div>
  </div>;
}
