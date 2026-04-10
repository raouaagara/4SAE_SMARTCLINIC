// src/pages/DoctorsPage.js
import React, { useState, useEffect } from 'react';
import { doctorService } from '../services/api';

const emptyForm = {
  firstName: '', lastName: '', email: '', speciality: '', phone: '', status: 'ACTIVE'
};

const SPECIALITES = [
  'Cardiologie','Dermatologie','Gastroentérologie','Gynécologie',
  'Médecine générale','Neurologie','Oncologie','Ophtalmologie',
  'Orthopédie','Pédiatrie','Psychiatrie','Radiologie','Urologie','Autre'
];

const SPEC_COLORS = {
  Cardiologie: '#00e5cc', Neurologie: '#38c4f5', Chirurgie: '#ff6b8a',
  Pédiatrie: '#a78bfa', 'Médecine générale': '#fbbf24', Radiologie: '#818cf8',
  Dermatologie: '#fb923c', Oncologie: '#f43f5e', Gynécologie: '#ec4899',
};

const STATUS_LABEL = { ACTIVE: 'Actif', INACTIVE: 'Inactif', ON_LEAVE: 'En congé' };

export default function DoctorsPage() {
  const [doctors,  setDoctors]  = useState([]);
  const [loading,  setLoading]  = useState(true);
  const [error,    setError]    = useState(null);
  const [showModal,setShowModal]= useState(false);
  const [editingId,setEditingId]= useState(null);
  const [form,     setForm]     = useState(emptyForm);
  const [search,   setSearch]   = useState('');
  const [filterS,  setFilterS]  = useState('ALL');
  const [saving,   setSaving]   = useState(false);
  const [deleting, setDeleting] = useState(null);

  const load = () => {
    setLoading(true);
    doctorService.getAll()
      .then(r => {
        const data = Array.isArray(r.data) ? r.data : (r.data?.content ?? r.data?.data ?? []);
        setDoctors(data);
      })
      .catch(e => setError(e.response?.data?.message || e.message))
      .finally(() => setLoading(false));
  };

  useEffect(() => { load(); }, []);

  const openCreate = () => { setForm(emptyForm); setEditingId(null); setShowModal(true); };
  const openEdit   = (d) => {
    setForm({ firstName: d.firstName, lastName: d.lastName, email: d.email,
              speciality: d.speciality, phone: d.phone || '', status: d.status });
    setEditingId(d.id); setShowModal(true);
  };

  const handleDelete = async (id) => {
    setDeleting(id);
    try { await doctorService.delete(id); setDoctors(prev => prev.filter(d => d.id !== id)); }
    catch (e) { alert('Erreur: ' + (e.response?.data?.message || e.message)); }
    finally { setDeleting(null); }
  };

  const handleSubmit = async (e) => {
    e.preventDefault(); setSaving(true);
    try {
      if (editingId) {
        const res = await doctorService.update(editingId, form);
        setDoctors(prev => prev.map(d => d.id === editingId ? res.data : d));
      } else {
        const res = await doctorService.create(form);
        setDoctors(prev => [...prev, res.data]);
      }
      setShowModal(false);
    } catch (err) {
      alert('Erreur: ' + (err.response?.data?.message || err.message));
    } finally { setSaving(false); }
  };

  const filtered = doctors.filter(d => {
    const str = `${d.firstName} ${d.lastName} ${d.speciality} ${d.email}`.toLowerCase();
    return str.includes(search.toLowerCase()) && (filterS === 'ALL' || d.status === filterS);
  });

  const initials = d => `${d.firstName?.[0] || ''}${d.lastName?.[0] || ''}`.toUpperCase();
  const specColor = s => SPEC_COLORS[s] || '#64748b';

  if (loading) return <div className="page-loading">Chargement des médecins…</div>;
  if (error)   return <div className="page-error">⚠️ {error}</div>;

  return (
    <div className="dashboard-page" style={{ animation: 'fadeUp .4s ease both' }}>

      {/* Header */}
      <div className="page-header">
        <div>
          <h1>Gestion des Médecins</h1>
          <p>{doctors.length} médecin(s) dans le système</p>
        </div>
        <button className="btn-primary" onClick={openCreate}>+ Nouveau médecin</button>
      </div>

      {/* Toolbar */}
      <div className="table-toolbar">
        <div className="search-wrap">
          <span className="search-wrap-icon">🔍</span>
          <input className="search-input"
            placeholder="Rechercher par nom, spécialité, email…"
            value={search} onChange={e => setSearch(e.target.value)}
          />
        </div>
        {['ALL','ACTIVE','INACTIVE','ON_LEAVE'].map(s => (
          <button key={s}
            className={`filter-btn${filterS === s ? ' active' : ''}`}
            onClick={() => setFilterS(s)}>
            {s === 'ALL' ? 'Tous' : STATUS_LABEL[s]}
            <span style={{ marginLeft: 5, fontSize: 11, opacity: .65 }}>
              ({s === 'ALL' ? doctors.length : doctors.filter(d => d.status === s).length})
            </span>
          </button>
        ))}
        <button className="filter-btn" onClick={load} title="Actualiser">↺</button>
        <span className="count-badge">{filtered.length} résultat(s)</span>
      </div>

      {/* Cards grid */}
      <div className="doctor-cards-grid">
        {filtered.length === 0 ? (
          <div className="empty-state-full">
            <span>👨‍⚕️</span>
            <p>Aucun médecin trouvé</p>
          </div>
        ) : filtered.map((d, i) => {
          const color = specColor(d.speciality);
          return (
            <div key={d.id} className="doctor-grid-card"
              style={{ animationDelay: `${i * 55}ms` }}>
              {/* Banner */}
              <div className="doctor-card-banner"
                style={{ background: `linear-gradient(90deg, ${color}, ${color}88)` }}/>
              {/* Header */}
              <div className="dgc-header">
                <div className="dgc-avatar"
                  style={{ color, background: `${color}18`, borderColor: `${color}40` }}>
                  {initials(d)}
                </div>
                <div style={{ flex: 1, minWidth: 0 }}>
                  <div className="dgc-name">Dr. {d.firstName} {d.lastName}</div>
                  <div className="dgc-speciality">{d.speciality || '—'}</div>
                </div>
                <span className={`badge badge-${d.status?.toLowerCase()}`}>
                  {STATUS_LABEL[d.status] || d.status}
                </span>
              </div>
              {/* Body */}
              <div className="dgc-body">
                <div className="dgc-row"><span>✉️</span>{d.email}</div>
                <div className="dgc-row"><span>📞</span>{d.phone || '—'}</div>
                <div className="dgc-row"><span>👥</span>{d.patientCount || 0} patient(s)</div>
              </div>
              {/* Footer */}
              <div className="dgc-footer">
                <button className="btn-edit-sm" style={{ flex: 1, justifyContent: 'center', display: 'flex' }}
                  onClick={() => openEdit(d)}>✏️ Modifier</button>
                <button className="btn-delete-sm"
                  disabled={deleting === d.id}
                  onClick={() => { if(window.confirm(`Supprimer Dr. ${d.firstName} ${d.lastName} ?`)) handleDelete(d.id); }}>
                  {deleting === d.id ? '…' : '🗑️'}
                </button>
              </div>
            </div>
          );
        })}
      </div>

      {/* Modal */}
      {showModal && (
        <div className="modal-overlay" onClick={() => setShowModal(false)}>
          <div className="modal" onClick={e => e.stopPropagation()}>
            <div className="modal-header">
              <h2>{editingId ? '✏️ Modifier le médecin' : '+ Nouveau médecin'}</h2>
              <button className="modal-close" onClick={() => setShowModal(false)}>×</button>
            </div>
            <form className="modal-form" onSubmit={handleSubmit}>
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
                    placeholder="Benali"/>
                </div>
              </div>
              <div className="form-group">
                <label>Email *</label>
                <input required type="email" value={form.email}
                  onChange={e => setForm({ ...form, email: e.target.value })}
                  placeholder="dr.benali@hopital.tn"/>
              </div>
              <div className="form-row">
                <div className="form-group">
                  <label>Spécialité *</label>
                  <select required value={form.speciality}
                    onChange={e => setForm({ ...form, speciality: e.target.value })}>
                    <option value="">— Choisir —</option>
                    {SPECIALITES.map(s => <option key={s} value={s}>{s}</option>)}
                  </select>
                </div>
                <div className="form-group">
                  <label>Téléphone</label>
                  <input value={form.phone}
                    onChange={e => setForm({ ...form, phone: e.target.value })}
                    placeholder="+216 xx xxx xxx"/>
                </div>
              </div>
              {editingId && (
                <div className="form-group">
                  <label>Statut</label>
                  <select value={form.status}
                    onChange={e => setForm({ ...form, status: e.target.value })}>
                    <option value="ACTIVE">Actif</option>
                    <option value="INACTIVE">Inactif</option>
                    <option value="ON_LEAVE">En congé</option>
                  </select>
                </div>
              )}
              <div className="modal-footer">
                <button type="button" className="btn-cancel" onClick={() => setShowModal(false)}>
                  Annuler
                </button>
                <button type="submit" className="btn-primary" disabled={saving}>
                  {saving ? '⏳ Enregistrement…' : editingId ? '✓ Modifier' : '+ Créer'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}