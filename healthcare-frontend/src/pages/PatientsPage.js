// src/pages/PatientsPage.js
import React, { useState, useEffect } from 'react';
import { createPortal } from 'react-dom';
import { patientService, doctorService } from '../services/api';

const emptyForm = {
  firstName: '', lastName: '', cin: '', email: '', phone: '',
  birthDate: '', address: '', doctorId: '', status: 'ACTIVE',
  bloodType: '',
  allergies: '',
  antecedents: '',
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
  const diff = Date.now() - new Date(birthDate).getTime();
  return Math.floor(diff / (1000 * 60 * 60 * 24 * 365.25));
}

export default function PatientsPage() {
  const [patients,  setPatients]  = useState([]);
  const [doctors,   setDoctors]   = useState([]);
  const [loading,   setLoading]   = useState(true);
  const [error,     setError]     = useState(null);
  const [showModal, setShowModal] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [form,      setForm]      = useState(emptyForm);
  const [search,    setSearch]    = useState('');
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

  useEffect(() => { load(); }, []);

  const openCreate = () => { setForm(emptyForm); setEditingId(null); setShowModal(true); };

  const openEdit = (p) => {
    setForm({
      firstName:   p.firstName,
      lastName:    p.lastName,
      cin:         p.cin,
      email:       p.email || '',
      phone:       p.phone || '',
      birthDate:   p.birthDate ? p.birthDate.split('T')[0] : '',
      address:     p.address || '',
      doctorId:    p.doctorId || '',
      status:      p.status,
      bloodType:   p.bloodType || '',
      allergies:   p.allergies || '',
      antecedents: p.antecedents || '',
    });
    setEditingId(p.id);
    setShowModal(true);
  };

  const handleDelete = async (id) => {
    setDeleting(id);
    try { await patientService.delete(id); setPatients(prev => prev.filter(p => p.id !== id)); }
    catch (e) { alert('Erreur: ' + (e.response?.data?.message || e.message)); }
    finally { setDeleting(null); }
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

  if (loading) return <div className="page-loading">Chargement des patients…</div>;
  if (error)   return <div className="page-error">⚠️ {error}</div>;

  return (
    <div className="dashboard-page">

      {/* Header */}
      <div className="page-header">
        <div>
          <h1>Gestion des Patients</h1>
          <p>{patients.length} patient(s) dans le système</p>
        </div>
        <button className="btn-primary" onClick={openCreate}>+ Nouveau patient</button>
      </div>

      {/* Toolbar */}
      <div className="table-toolbar">
        <div className="search-wrap">
          <span className="search-wrap-icon">🔍</span>
          <input className="search-input"
            placeholder="Rechercher par nom, prénom, CIN…"
            value={search} onChange={e => setSearch(e.target.value)}
          />
        </div>
        {['ALL','ACTIVE','INACTIVE','ARCHIVED'].map(s => (
          <button key={s}
            className={`filter-btn${filterS === s ? ' active' : ''}`}
            onClick={() => setFilterS(s)}>
            {s === 'ALL' ? 'Tous' : STATUS_LABEL[s]}
            <span style={{ marginLeft:5, fontSize:11, opacity:.65 }}>({statusCounts[s]})</span>
          </button>
        ))}
        <button className="filter-btn" onClick={load} title="Actualiser">↺</button>
        <span className="count-badge">{filtered.length} résultat(s)</span>
      </div>

      {/* Table */}
      <div className="table-card">
        <table className="data-table">
          <thead>
            <tr>
              <th>ID</th><th>Patient</th><th>CIN</th><th>Contact</th>
              <th>Âge</th><th>Groupe sanguin</th><th>Médecin</th><th>Statut</th><th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {filtered.length === 0 ? (
              <tr>
                <td colSpan={9} style={{ textAlign:'center', padding:'50px', color:'var(--text3)' }}>
                  <div style={{ fontSize:36, marginBottom:10 }}>🧑‍🤝‍🧑</div>
                  Aucun patient trouvé
                </td>
              </tr>
            ) : filtered.map((p, i) => {
              const age = calcAge(p.birthDate);
              return (
                <tr key={p.id} style={{ animationDelay:`${i * 35}ms` }}>
                  <td><span className="id-badge">#{p.id}</span></td>
                  <td>
                    <div className="name-cell">
                      <div className="cell-avatar">{initials(p)}</div>
                      <div>
                        <div className="cell-name">{p.firstName} {p.lastName}</div>
                        <div className="cell-sub">{p.email || '—'}</div>
                      </div>
                    </div>
                  </td>
                  <td><code className="code-val">{p.cin}</code></td>
                  <td><div className="cell-sub">{p.phone || '—'}</div></td>
                  <td style={{ color:'var(--text)', fontSize:13 }}>{age ? `${age} ans` : '—'}</td>
                  <td>
                    {p.bloodType
                      ? <span className="badge badge-blood">{BLOOD_TYPE_LABEL[p.bloodType] || p.bloodType}</span>
                      : <span style={{ color:'var(--text3)' }}>—</span>
                    }
                  </td>
                  <td><span className="doctor-chip">{getDoctorName(p.doctorId)}</span></td>
                  <td>
                    <span className={`badge badge-${p.status?.toLowerCase()}`}>
                      {STATUS_LABEL[p.status] || p.status}
                    </span>
                  </td>
                  <td>
                    <div className="action-btns">
                      <button className="btn-edit" onClick={() => openEdit(p)}>✏️</button>
                      <button className="btn-delete"
                        disabled={deleting === p.id}
                        onClick={() => { if(window.confirm(`Supprimer ${p.firstName} ${p.lastName} ?`)) handleDelete(p.id); }}>
                        {deleting === p.id ? '…' : '🗑️'}
                      </button>
                    </div>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      {/* MODAL */}
      {showModal && createPortal(
        <div className="modal-overlay" onClick={() => setShowModal(false)}>
          <div className="modal" onClick={e => e.stopPropagation()} style={{ maxHeight:'90vh', overflowY:'auto' }}>

            <div className="modal-header">
              <h2>{editingId ? '✏️ Modifier le patient' : '+ Nouveau patient'}</h2>
              <button className="modal-close" onClick={() => setShowModal(false)}>×</button>
            </div>

            <div className="modal-form">

              {/* Prénom / Nom */}
              <div className="form-row">
                <div className="form-group">
                  <label>Prénom *</label>
                  <input required value={form.firstName}
                    onChange={e => setForm({ ...form, firstName: e.target.value })}
                    placeholder="Mohamed"/>
                </div>
                <div className="form-group">
                  <label>Nom *</label>
                  <input required value={form.lastName}
                    onChange={e => setForm({ ...form, lastName: e.target.value })}
                    placeholder="Karray"/>
                </div>
              </div>

              {/* CIN */}
              <div className="form-group">
                <label>CIN *</label>
                <input required value={form.cin}
                  onChange={e => setForm({ ...form, cin: e.target.value })}
                  placeholder="12345678"/>
              </div>

              {/* Email / Téléphone */}
              <div className="form-row">
                <div className="form-group">
                  <label>Email</label>
                  <input type="email" value={form.email}
                    onChange={e => setForm({ ...form, email: e.target.value })}
                    placeholder="patient@email.tn"/>
                </div>
                <div className="form-group">
                  <label>Téléphone</label>
                  <input value={form.phone}
                    onChange={e => setForm({ ...form, phone: e.target.value })}
                    placeholder="+216 xx xxx xxx"/>
                </div>
              </div>

              {/* Date naissance / Statut */}
              <div className="form-row">
                <div className="form-group">
                  <label>Date de naissance</label>
                  <input type="date" value={form.birthDate}
                    onChange={e => setForm({ ...form, birthDate: e.target.value })}/>
                </div>
                <div className="form-group">
                  <label>Statut</label>
                  <select value={form.status}
                    onChange={e => setForm({ ...form, status: e.target.value })}>
                    <option value="ACTIVE">Actif</option>
                    <option value="INACTIVE">Inactif</option>
                    <option value="ARCHIVED">Archivé</option>
                  </select>
                </div>
              </div>

              {/* Adresse */}
              <div className="form-group">
                <label>Adresse</label>
                <input value={form.address}
                  onChange={e => setForm({ ...form, address: e.target.value })}
                  placeholder="123 Rue de la Santé, Tunis"/>
              </div>

              {/* ── SECTION MÉDICALE ── */}
              <div style={{
                margin:'16px 0 12px', paddingTop:16,
                borderTop:'1px solid var(--border)',
                fontSize:13, fontWeight:600, color:'var(--text-muted)',
                letterSpacing:'0.05em', textTransform:'uppercase',
              }}>
                🩺 Informations médicales
              </div>

              {/* Groupe sanguin */}
              <div className="form-group">
                <label>🩸 Groupe sanguin</label>
                <div style={{ display:'grid', gridTemplateColumns:'repeat(8, 1fr)', gap:6, marginTop:4 }}>
                  {BLOOD_TYPES.map(({ value, label }) => (
                    <button
                      key={value}
                      type="button"
                      onClick={() => setForm({ ...form, bloodType: form.bloodType === value ? '' : value })}
                      style={{
                        padding:'8px 4px', borderRadius:8,
                        border: form.bloodType === value
                          ? '1.5px solid var(--primary, #00dcc8)'
                          : '1px solid var(--border)',
                        background: form.bloodType === value
                          ? 'rgba(0,220,200,0.12)'
                          : 'var(--input-bg, transparent)',
                        color: form.bloodType === value
                          ? 'var(--primary, #00dcc8)'
                          : 'var(--text)',
                        fontWeight: form.bloodType === value ? 700 : 400,
                        fontSize:13, cursor:'pointer',
                        transition:'all .15s', textAlign:'center',
                      }}
                    >
                      {label}
                    </button>
                  ))}
                </div>
                {form.bloodType && (
                  <div style={{ fontSize:11, color:'var(--text-muted)', marginTop:5 }}>
                    Sélectionné : <strong>{BLOOD_TYPE_LABEL[form.bloodType]}</strong>
                    <button type="button"
                      onClick={() => setForm({ ...form, bloodType: '' })}
                      style={{ marginLeft:8, fontSize:11, color:'var(--text-muted)', background:'none', border:'none', cursor:'pointer', textDecoration:'underline' }}>
                      Effacer
                    </button>
                  </div>
                )}
              </div>

              {/* Allergies */}
              <div className="form-group">
                <label>
                  ⚠️ Allergies
                  <span style={{ fontSize:11, color:'var(--text-muted)', fontWeight:400, marginLeft:6 }}>
                    (séparées par virgules)
                  </span>
                </label>
                <input value={form.allergies}
                  onChange={e => setForm({ ...form, allergies: e.target.value })}
                  placeholder="Pénicilline, Aspirine, Arachides"/>
              </div>

              {/* Antécédents */}
              <div className="form-group">
                <label>
                  🧬 Antécédents médicaux
                  <span style={{ fontSize:11, color:'var(--text-muted)', fontWeight:400, marginLeft:6 }}>
                    (séparés par virgules)
                  </span>
                </label>
                <input value={form.antecedents}
                  onChange={e => setForm({ ...form, antecedents: e.target.value })}
                  placeholder="Dépression majeure, Diabète type 2, Hypertension"/>
              </div>

              {/* ── MÉDECIN ── */}
              <div style={{
                margin:'16px 0 12px', paddingTop:16,
                borderTop:'1px solid var(--border)',
                fontSize:13, fontWeight:600, color:'var(--text-muted)',
                letterSpacing:'0.05em', textTransform:'uppercase',
              }}>
                👨‍⚕️ Médecin assigné
              </div>

              <div className="form-group">
                <label>Médecin</label>
                <select value={form.doctorId}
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
                <div className="modal-info">
                  🐇 <strong>RabbitMQ :</strong> Un événement sera publié automatiquement pour mettre à jour le compteur du médecin.
                </div>
              )}

            </div>

            <div className="modal-footer">
              <button type="button" className="btn-cancel" onClick={() => setShowModal(false)}>
                Annuler
              </button>
              <button type="button" className="btn-primary" disabled={saving} onClick={handleSubmit}>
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