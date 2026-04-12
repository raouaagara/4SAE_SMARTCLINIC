// src/pages/PatientsPage.js
import React, { useState, useEffect } from 'react';
import { createPortal } from 'react-dom';
import { patientService, doctorService } from '../../services/api';
import { useAuth } from '../../context/AuthContext';

/* ─── constants ──────────────────────────────────────────────────── */
const emptyForm = {
  firstName: '', lastName: '', cin: '', email: '', phone: '',
  birthDate: '', address: '', doctorId: '', status: 'ACTIVE',
  bloodType: '', allergies: '', antecedents: '',
};

const STATUS_LABEL = { ACTIVE: 'Actif', INACTIVE: 'Inactif', ARCHIVED: 'Archivé' };

const BLOOD_TYPES = [
  { value: 'A_POSITIVE',  label: 'A+'  },
  { value: 'A_NEGATIVE',  label: 'A-'  },
  { value: 'B_POSITIVE',  label: 'B+'  },
  { value: 'B_NEGATIVE',  label: 'B-'  },
  { value: 'AB_POSITIVE', label: 'AB+' },
  { value: 'AB_NEGATIVE', label: 'AB-' },
  { value: 'O_POSITIVE',  label: 'O+'  },
  { value: 'O_NEGATIVE',  label: 'O-'  },
];
const BLOOD_TYPE_LABEL = Object.fromEntries(BLOOD_TYPES.map(b => [b.value, b.label]));

function calcAge(birthDate) {
  if (!birthDate) return null;
  return Math.floor((Date.now() - new Date(birthDate).getTime()) / (1000 * 60 * 60 * 24 * 365.25));
}

/* ─── inline styles (matches screenshot palette) ─────────────────── */
const S = {
  page: {
    fontFamily: "'Segoe UI', system-ui, sans-serif",
    padding: '32px 36px',
    background: '#f0f4f8',
    minHeight: '100vh',
    color: '#1e293b',
  },
  /* header */
  header: {
    display: 'flex', alignItems: 'center',
    justifyContent: 'space-between', marginBottom: 28,
  },
  h1: { fontSize: 26, fontWeight: 700, color: '#1e293b', margin: 0 },
  sub: { fontSize: 13, color: '#64748b', marginTop: 4 },

  /* primary button */
  btnPrimary: {
    background: '#2563eb', color: '#fff',
    border: 'none', borderRadius: 8,
    padding: '10px 20px', fontWeight: 600,
    fontSize: 14, cursor: 'pointer',
    display: 'flex', alignItems: 'center', gap: 6,
    transition: 'background .15s',
  },

  /* toolbar */
  toolbar: {
    display: 'flex', alignItems: 'center',
    gap: 10, marginBottom: 18, flexWrap: 'wrap',
  },
  searchWrap: {
    display: 'flex', alignItems: 'center',
    background: '#fff', border: '1px solid #e2e8f0',
    borderRadius: 8, padding: '8px 12px',
    gap: 8, flex: '1 1 220px',
  },
  searchInput: {
    border: 'none', outline: 'none',
    fontSize: 14, color: '#1e293b',
    background: 'transparent', width: '100%',
  },
  filterBtn: (active) => ({
    padding: '8px 14px', borderRadius: 8,
    border: active ? '1.5px solid #2563eb' : '1px solid #e2e8f0',
    background: active ? '#eff6ff' : '#fff',
    color: active ? '#2563eb' : '#64748b',
    fontWeight: active ? 600 : 400,
    fontSize: 13, cursor: 'pointer',
    transition: 'all .15s',
  }),
  countBadge: {
    marginLeft: 'auto', fontSize: 13,
    color: '#64748b', fontWeight: 500,
  },

  /* table card */
  card: {
    background: '#fff',
    borderRadius: 14,
    border: '1px solid #e2e8f0',
    overflow: 'hidden',
    boxShadow: '0 1px 6px rgba(0,0,0,.05)',
  },
  table: { width: '100%', borderCollapse: 'collapse' },
  th: {
    padding: '13px 16px', textAlign: 'left',
    fontSize: 11, fontWeight: 700,
    color: '#94a3b8', letterSpacing: '0.06em',
    textTransform: 'uppercase',
    borderBottom: '1px solid #f1f5f9',
    background: '#fafbfc',
  },
  td: {
    padding: '14px 16px',
    fontSize: 14, color: '#1e293b',
    borderBottom: '1px solid #f1f5f9',
    verticalAlign: 'middle',
  },

  /* cells */
  idBadge: {
    background: '#f1f5f9', color: '#64748b',
    borderRadius: 6, padding: '3px 8px',
    fontSize: 12, fontWeight: 600,
  },
  nameCell: { display: 'flex', alignItems: 'center', gap: 10 },
  avatar: {
    width: 36, height: 36, borderRadius: '50%',
    background: '#dbeafe', color: '#2563eb',
    display: 'flex', alignItems: 'center', justifyContent: 'center',
    fontSize: 13, fontWeight: 700, flexShrink: 0,
  },
  cellName: { fontWeight: 600, fontSize: 14 },
  cellSub: { fontSize: 12, color: '#94a3b8', marginTop: 2 },

  statusBadge: (status) => {
    const map = {
      ACTIVE:   { bg: '#dcfce7', color: '#16a34a' },
      INACTIVE: { bg: '#ffe4e6', color: '#e11d48' },
      ARCHIVED: { bg: '#f1f5f9', color: '#64748b' },
    };
    const c = map[status] || map.ARCHIVED;
    return {
      display: 'inline-block',
      padding: '4px 12px', borderRadius: 20,
      fontSize: 11, fontWeight: 700,
      background: c.bg, color: c.color,
      letterSpacing: '0.04em', textTransform: 'uppercase',
    };
  },
  bloodBadge: {
    display: 'inline-block',
    padding: '3px 10px', borderRadius: 6,
    background: '#fef2f2', color: '#dc2626',
    fontSize: 12, fontWeight: 700,
    border: '1px solid #fecaca',
  },
  doctorChip: {
    display: 'inline-block',
    padding: '4px 10px', borderRadius: 6,
    background: '#eff6ff', color: '#2563eb',
    fontSize: 12, fontWeight: 500,
    border: '1px solid #bfdbfe',
  },

  /* action buttons */
  actionGroup: { display: 'flex', gap: 6, alignItems: 'center' },
  btnIcon: (color) => ({
    width: 32, height: 32, borderRadius: 8,
    border: 'none', cursor: 'pointer',
    background: color === 'blue' ? '#eff6ff'
              : color === 'edit' ? '#f0fdf4'
              : '#fff1f2',
    color: color === 'blue' ? '#2563eb'
         : color === 'edit' ? '#16a34a'
         : '#e11d48',
    display: 'flex', alignItems: 'center',
    justifyContent: 'center', fontSize: 14,
    transition: 'all .15s',
  }),

  /* empty state */
  empty: {
    textAlign: 'center', padding: '60px 20px',
    color: '#94a3b8', fontSize: 14,
  },

  /* loading / error */
  loading: {
    display: 'flex', alignItems: 'center',
    justifyContent: 'center', height: '60vh',
    fontSize: 15, color: '#64748b',
    gap: 10,
  },

  /* ── MODAL ── */
  overlay: {
    position: 'fixed', inset: 0,
    background: 'rgba(15,23,42,.45)',
    backdropFilter: 'blur(3px)',
    display: 'flex', alignItems: 'center',
    justifyContent: 'center', zIndex: 9999, padding: 20,
  },
  modal: {
    background: '#fff', borderRadius: 16,
    width: '100%', maxWidth: 620,
    maxHeight: '90vh', overflowY: 'auto',
    boxShadow: '0 20px 60px rgba(0,0,0,.18)',
  },
  modalHeader: {
    display: 'flex', alignItems: 'center',
    justifyContent: 'space-between',
    padding: '20px 24px',
    borderBottom: '1px solid #f1f5f9',
  },
  modalTitle: { fontSize: 18, fontWeight: 700, margin: 0 },
  modalClose: {
    width: 32, height: 32, borderRadius: 8,
    border: '1px solid #e2e8f0',
    background: '#fafbfc', cursor: 'pointer',
    fontSize: 18, display: 'flex',
    alignItems: 'center', justifyContent: 'center',
    color: '#64748b',
  },
  modalBody: { padding: '20px 24px' },
  modalFooter: {
    display: 'flex', justifyContent: 'flex-end',
    gap: 10, padding: '16px 24px',
    borderTop: '1px solid #f1f5f9',
  },
  formRow: { display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 14, marginBottom: 14 },
  formGroup: { marginBottom: 14 },
  label: { display: 'block', fontSize: 12, fontWeight: 600, color: '#475569', marginBottom: 6 },
  input: {
    width: '100%', padding: '9px 12px',
    border: '1px solid #e2e8f0', borderRadius: 8,
    fontSize: 14, color: '#1e293b',
    outline: 'none', boxSizing: 'border-box',
    background: '#fafbfc', transition: 'border .15s',
  },
  select: {
    width: '100%', padding: '9px 12px',
    border: '1px solid #e2e8f0', borderRadius: 8,
    fontSize: 14, color: '#1e293b',
    outline: 'none', background: '#fafbfc',
    boxSizing: 'border-box',
  },
  sectionDivider: {
    margin: '18px 0 12px', paddingTop: 16,
    borderTop: '1px solid #f1f5f9',
    fontSize: 11, fontWeight: 700,
    color: '#94a3b8', letterSpacing: '0.08em',
    textTransform: 'uppercase',
  },
  btnCancel: {
    padding: '9px 18px', borderRadius: 8,
    border: '1px solid #e2e8f0', background: '#fff',
    color: '#475569', fontWeight: 600,
    fontSize: 14, cursor: 'pointer',
  },
  infoBox: {
    background: '#eff6ff', border: '1px solid #bfdbfe',
    borderRadius: 8, padding: '10px 14px',
    fontSize: 13, color: '#1d4ed8', marginTop: 10,
  },
};

/* ═══════════════════════════════════════════════════════════════════ */
export default function PatientsPage() {
  const [patients,  setPatients]  = useState([]);
  const [doctors,   setDoctors]   = useState([]);
  const [loading,   setLoading]   = useState(true);
  const [error,     setError]     = useState(null);
  const [showModal, setShowModal] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [form,      setForm]      = useState(emptyForm);
  const [search,    setSearch]    = useState('');
  const { initialized, authenticated } = useAuth();
  const [filterS,   setFilterS]   = useState('ALL');
  const [saving,    setSaving]    = useState(false);
  const [deleting,  setDeleting]  = useState(null);

  const normalize = (data) =>
    Array.isArray(data) ? data : (data?.content ?? data?.data ?? []);

  const load = () => {
    setLoading(true);
    Promise.all([patientService.getAll(), doctorService.getAll()])
      .then(([p, d]) => {
        setPatients(normalize(p.data));
        setDoctors(normalize(d.data));
      })
      .catch(e => setError(e.response?.data?.message || e.message))
      .finally(() => setLoading(false));
  };

  useEffect(() => { 
    if (initialized && authenticated) load(); 
  }, [initialized, authenticated]);

  const openCreate = () => { setForm(emptyForm); setEditingId(null); setShowModal(true); };
  const openEdit   = (p) => {
    setForm({
      firstName: p.firstName, lastName: p.lastName,
      cin: p.cin, email: p.email || '', phone: p.phone || '',
      birthDate: p.birthDate ? p.birthDate.split('T')[0] : '',
      address: p.address || '', doctorId: p.doctorId || '',
      status: p.status, bloodType: p.bloodType || '',
      allergies: p.allergies || '', antecedents: p.antecedents || '',
    });
    setEditingId(p.id);
    setShowModal(true);
  };

  const handleDelete = async (id) => {
    setDeleting(id);
    try {
      await patientService.delete(id);
      setPatients(prev => prev.filter(p => p.id !== id));
    } catch (e) {
      alert('Erreur: ' + (e.response?.data?.message || e.message));
    } finally { setDeleting(null); }
  };

  const handleSubmit = async () => {
    setSaving(true);
    try {
      const payload = {
        ...form,
        doctorId:    form.doctorId ? Number(form.doctorId) : null,
        birthDate:   form.birthDate || null,
        bloodType:   form.bloodType || null,
        allergies:   form.allergies  || null,
        antecedents: form.antecedents || null,
      };
      if (editingId) {
        await patientService.update(editingId, payload);
        load();
      } else {
        const res = await patientService.create(payload);
        setPatients(prev => [...prev, res.data]);
      }
      setShowModal(false);
    } catch (err) {
      alert('Erreur: ' + (err.response?.data?.message || err.message));
    } finally { setSaving(false); }
  };

  const filtered = patients.filter(p => {
    const str = `${p.firstName} ${p.lastName} ${p.cin} ${p.email || ''}`.toLowerCase();
    return str.includes(search.toLowerCase()) && (filterS === 'ALL' || p.status === filterS);
  });

  const getDoctorName = (doctorId) => {
    const d = doctors.find(d => d.id === doctorId);
    return d ? `Dr. ${d.firstName} ${d.lastName}` : '—';
  };

  const initials = p => `${p.firstName?.[0] || ''}${p.lastName?.[0] || ''}`.toUpperCase();

  const statusCounts = {
    ALL:      patients.length,
    ACTIVE:   patients.filter(p => p.status === 'ACTIVE').length,
    INACTIVE: patients.filter(p => p.status === 'INACTIVE').length,
    ARCHIVED: patients.filter(p => p.status === 'ARCHIVED').length,
  };

  if (loading) return (
    <div style={S.loading}>
      <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#2563eb" strokeWidth="2.5">
        <path d="M12 2v4M12 18v4M4.93 4.93l2.83 2.83M16.24 16.24l2.83 2.83M2 12h4M18 12h4"/>
      </svg>
      Chargement des patients…
    </div>
  );

  if (error) return (
    <div style={{ ...S.loading, color: '#e11d48' }}>⚠️ {error}</div>
  );

  return (
    <div style={S.page}>

      {/* ── Header ── */}
      <div style={S.header}>
        <div>
          <h1 style={S.h1}>Patient Directory</h1>
          <p style={S.sub}>{patients.length} patient(s) enregistré(s)</p>
        </div>
        <button
          style={S.btnPrimary}
          onClick={openCreate}
          onMouseEnter={e => e.currentTarget.style.background = '#1d4ed8'}
          onMouseLeave={e => e.currentTarget.style.background = '#2563eb'}
        >
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
            <line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/>
          </svg>
          Add Patient
        </button>
      </div>

      {/* ── Toolbar ── */}
      <div style={S.toolbar}>
        <div style={S.searchWrap}>
          <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="#94a3b8" strokeWidth="2">
            <circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/>
          </svg>
          <input
            style={S.searchInput}
            placeholder="Rechercher par nom, CIN…"
            value={search}
            onChange={e => setSearch(e.target.value)}
          />
        </div>

        {['ALL','ACTIVE','INACTIVE','ARCHIVED'].map(s => (
          <button
            key={s}
            style={S.filterBtn(filterS === s)}
            onClick={() => setFilterS(s)}
          >
            {s === 'ALL' ? 'Tous' : STATUS_LABEL[s]}
            <span style={{ marginLeft: 5, fontSize: 11, opacity: .6 }}>({statusCounts[s]})</span>
          </button>
        ))}

        <button
          style={{ ...S.filterBtn(false), padding: '8px 12px' }}
          onClick={load}
          title="Actualiser"
        >
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <polyline points="23 4 23 10 17 10"/>
            <path d="M20.49 15a9 9 0 1 1-2.12-9.36L23 10"/>
          </svg>
        </button>

        <span style={S.countBadge}>{filtered.length} résultat(s)</span>
      </div>

      {/* ── Table Card ── */}
      <div style={S.card}>
        <table style={S.table}>
          <thead>
            <tr>
              {['ID','Nom','Date de naissance','Groupe sanguin','Médecin','Statut','Actions'].map(col => (
                <th key={col} style={S.th}>{col}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {filtered.length === 0 ? (
              <tr>
                <td colSpan={7} style={{ ...S.td, ...S.empty }}>
                  <div style={{ fontSize: 38, marginBottom: 10 }}>🧑‍🤝‍🧑</div>
                  Aucun patient trouvé
                </td>
              </tr>
            ) : filtered.map((p, i) => {
              const age = calcAge(p.birthDate);
              return (
                <tr
                  key={p.id}
                  style={{ transition: 'background .1s' }}
                  onMouseEnter={e => e.currentTarget.style.background = '#fafbff'}
                  onMouseLeave={e => e.currentTarget.style.background = ''}
                >
                  {/* ID */}
                  <td style={S.td}>
                    <span style={S.idBadge}>PAT-{String(p.id).padStart(3,'0')}</span>
                  </td>

                  {/* Name */}
                  <td style={S.td}>
                    <div style={S.nameCell}>
                      <div style={S.avatar}>{initials(p)}</div>
                      <div>
                        <div style={S.cellName}>{p.firstName} {p.lastName}</div>
                        <div style={S.cellSub}>{p.email || '—'}</div>
                      </div>
                    </div>
                  </td>

                  {/* DOB */}
                  <td style={S.td}>
                    <div>{p.birthDate ? p.birthDate.split('T')[0] : '—'}</div>
                    {age && <div style={S.cellSub}>{age} ans</div>}
                  </td>

                  {/* Blood */}
                  <td style={S.td}>
                    {p.bloodType
                      ? <span style={S.bloodBadge}>{BLOOD_TYPE_LABEL[p.bloodType] || p.bloodType}</span>
                      : <span style={{ color: '#cbd5e1' }}>—</span>
                    }
                  </td>

                  {/* Doctor */}
                  <td style={S.td}>
                    {p.doctorId
                      ? <span style={S.doctorChip}>{getDoctorName(p.doctorId)}</span>
                      : <span style={{ color: '#cbd5e1' }}>—</span>
                    }
                  </td>

                  {/* Status */}
                  <td style={S.td}>
                    <span style={S.statusBadge(p.status)}>
                      {STATUS_LABEL[p.status] || p.status}
                    </span>
                  </td>

                  {/* Actions */}
                  <td style={S.td}>
                    <div style={S.actionGroup}>
                      {/* View (placeholder) */}
                      <button style={S.btnIcon('blue')} title="Voir">
                        <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                          <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"/>
                          <circle cx="12" cy="12" r="3"/>
                        </svg>
                      </button>
                      {/* Edit */}
                      <button style={S.btnIcon('edit')} title="Modifier" onClick={() => openEdit(p)}>
                        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                          <path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"/>
                          <path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"/>
                        </svg>
                      </button>
                      {/* Delete */}
                      <button
                        style={{ ...S.btnIcon('delete'), opacity: deleting === p.id ? .5 : 1 }}
                        title="Supprimer"
                        disabled={deleting === p.id}
                        onClick={() => {
                          if (window.confirm(`Supprimer ${p.firstName} ${p.lastName} ?`))
                            handleDelete(p.id);
                        }}
                      >
                        {deleting === p.id
                          ? '…'
                          : <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                              <polyline points="3 6 5 6 21 6"/>
                              <path d="M19 6l-1 14H6L5 6"/>
                              <path d="M10 11v6M14 11v6"/>
                              <path d="M9 6V4h6v2"/>
                            </svg>
                        }
                      </button>
                    </div>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      {/* ── MODAL ── */}
      {showModal && createPortal(
        <div style={S.overlay} onClick={() => setShowModal(false)}>
          <div style={S.modal} onClick={e => e.stopPropagation()}>

            {/* Header */}
            <div style={S.modalHeader}>
              <h2 style={S.modalTitle}>
                {editingId ? 'Modifier le patient' : 'Nouveau patient'}
              </h2>
              <button style={S.modalClose} onClick={() => setShowModal(false)}>×</button>
            </div>

            {/* Body */}
            <div style={S.modalBody}>

              <div style={S.formRow}>
                <div style={S.formGroup}>
                  <label style={S.label}>Prénom *</label>
                  <input style={S.input} value={form.firstName}
                    onChange={e => setForm({ ...form, firstName: e.target.value })}
                    placeholder="Mohamed"/>
                </div>
                <div style={S.formGroup}>
                  <label style={S.label}>Nom *</label>
                  <input style={S.input} value={form.lastName}
                    onChange={e => setForm({ ...form, lastName: e.target.value })}
                    placeholder="Karray"/>
                </div>
              </div>

              <div style={S.formGroup}>
                <label style={S.label}>CIN *</label>
                <input style={S.input} value={form.cin}
                  onChange={e => setForm({ ...form, cin: e.target.value })}
                  placeholder="12345678"/>
              </div>

              <div style={S.formRow}>
                <div style={S.formGroup}>
                  <label style={S.label}>Email</label>
                  <input style={S.input} type="email" value={form.email}
                    onChange={e => setForm({ ...form, email: e.target.value })}
                    placeholder="patient@email.tn"/>
                </div>
                <div style={S.formGroup}>
                  <label style={S.label}>Téléphone</label>
                  <input style={S.input} value={form.phone}
                    onChange={e => setForm({ ...form, phone: e.target.value })}
                    placeholder="+216 xx xxx xxx"/>
                </div>
              </div>

              <div style={S.formRow}>
                <div style={S.formGroup}>
                  <label style={S.label}>Date de naissance</label>
                  <input style={S.input} type="date" value={form.birthDate}
                    onChange={e => setForm({ ...form, birthDate: e.target.value })}/>
                </div>
                <div style={S.formGroup}>
                  <label style={S.label}>Statut</label>
                  <select style={S.select} value={form.status}
                    onChange={e => setForm({ ...form, status: e.target.value })}>
                    <option value="ACTIVE">Actif</option>
                    <option value="INACTIVE">Inactif</option>
                    <option value="ARCHIVED">Archivé</option>
                  </select>
                </div>
              </div>

              <div style={S.formGroup}>
                <label style={S.label}>Adresse</label>
                <input style={S.input} value={form.address}
                  onChange={e => setForm({ ...form, address: e.target.value })}
                  placeholder="123 Rue de la Santé, Tunis"/>
              </div>

              {/* Medical section */}
              <div style={S.sectionDivider}>🩺 Informations médicales</div>

              <div style={S.formGroup}>
                <label style={S.label}>🩸 Groupe sanguin</label>
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(8,1fr)', gap: 6, marginTop: 4 }}>
                  {BLOOD_TYPES.map(({ value, label }) => {
                    const sel = form.bloodType === value;
                    return (
                      <button key={value} type="button"
                        onClick={() => setForm({ ...form, bloodType: sel ? '' : value })}
                        style={{
                          padding: '8px 4px', borderRadius: 8, fontSize: 13,
                          border: sel ? '1.5px solid #2563eb' : '1px solid #e2e8f0',
                          background: sel ? '#eff6ff' : '#fafbfc',
                          color: sel ? '#2563eb' : '#475569',
                          fontWeight: sel ? 700 : 400, cursor: 'pointer',
                          transition: 'all .15s', textAlign: 'center',
                        }}
                      >{label}</button>
                    );
                  })}
                </div>
                {form.bloodType && (
                  <div style={{ fontSize: 11, color: '#94a3b8', marginTop: 6 }}>
                    Sélectionné : <strong>{BLOOD_TYPE_LABEL[form.bloodType]}</strong>
                    <button type="button"
                      onClick={() => setForm({ ...form, bloodType: '' })}
                      style={{ marginLeft: 8, fontSize: 11, color: '#94a3b8', background: 'none', border: 'none', cursor: 'pointer', textDecoration: 'underline' }}>
                      Effacer
                    </button>
                  </div>
                )}
              </div>

              <div style={S.formGroup}>
                <label style={S.label}>
                  ⚠️ Allergies
                  <span style={{ fontSize: 11, color: '#94a3b8', fontWeight: 400, marginLeft: 6 }}>(séparées par virgules)</span>
                </label>
                <input style={S.input} value={form.allergies}
                  onChange={e => setForm({ ...form, allergies: e.target.value })}
                  placeholder="Pénicilline, Aspirine…"/>
              </div>

              <div style={S.formGroup}>
                <label style={S.label}>
                  🧬 Antécédents médicaux
                  <span style={{ fontSize: 11, color: '#94a3b8', fontWeight: 400, marginLeft: 6 }}>(séparés par virgules)</span>
                </label>
                <input style={S.input} value={form.antecedents}
                  onChange={e => setForm({ ...form, antecedents: e.target.value })}
                  placeholder="Diabète type 2, Hypertension…"/>
              </div>

              {/* Doctor section */}
              <div style={S.sectionDivider}>👨‍⚕️ Médecin assigné</div>

              <div style={S.formGroup}>
                <label style={S.label}>Médecin</label>
                <select style={S.select} value={form.doctorId}
                  onChange={e => setForm({ ...form, doctorId: e.target.value })}>
                  <option value="">— Aucun médecin —</option>
                  {doctors.map(d => (
                    <option key={d.id} value={d.id}>
                      Dr. {d.firstName} {d.lastName} ({d.speciality})
                    </option>
                  ))}
                </select>
              </div>

              {form.doctorId && (
                <div style={S.infoBox}>
                  🐇 <strong>RabbitMQ :</strong> Un événement sera publié automatiquement pour mettre à jour le compteur du médecin.
                </div>
              )}
            </div>

            {/* Footer */}
            <div style={S.modalFooter}>
              <button style={S.btnCancel} onClick={() => setShowModal(false)}>
                Annuler
              </button>
              <button
                style={{ ...S.btnPrimary, opacity: saving ? .7 : 1 }}
                disabled={saving}
                onClick={handleSubmit}
              >
                {saving ? '⏳ Enregistrement…' : editingId ? '✓ Modifier' : '+ Créer'}
              </button>
            </div>

          </div>
        </div>,
        document.body
      )}

    </div>
  );
}