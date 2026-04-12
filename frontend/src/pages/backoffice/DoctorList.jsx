import React, { useEffect, useState } from 'react';
import { createDoctor, deleteDoctor, getDoctors, updateDoctor } from '../../services/doctorService';
import Badge from '../../components/Badge';
import { FaEdit, FaTrash } from 'react-icons/fa';
import Modal from '../../components/Modal';

const initialFormData = {
  nom: '',
  prenom: '',
  matricule: '',
  specialite: '',
  email: '',
  telephone: '',
  licence: '',
  bio: '',
  adresse: '',
  codePostal: '',
  ville: '',
  pays: '',
  tauxHoraire: ''
};

const DoctorList = () => {
  const [doctors, setDoctors] = useState([]);
  const [loading, setLoading] = useState(true);
  const [isAddOpen, setIsAddOpen] = useState(false);
  const [isEditOpen, setIsEditOpen] = useState(false);
  const [editDoctorId, setEditDoctorId] = useState(null);
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [formData, setFormData] = useState(initialFormData);
  const [formError, setFormError] = useState('');

  const fetchDocs = async () => {
    setLoading(true);
    try {
      const data = await getDoctors();
      setDoctors(data);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDocs();
  }, []);

  const openAddModal = () => {
    setFormError('');
    setFormData(initialFormData);
    setIsAddOpen(true);
  };

  const openEditModal = (doctor) => {
    setFormError('');
    setEditDoctorId(doctor.backendId);
    setFormData({
      nom: doctor.nom || '',
      prenom: doctor.prenom || '',
      matricule: doctor.matricule || '',
      specialite: doctor.specialite || doctor.specialty || '',
      email: doctor.email || '',
      telephone: doctor.telephone || doctor.phone || '',
      licence: doctor.licence || '',
      bio: doctor.bio || '',
      adresse: doctor.adresse || '',
      codePostal: doctor.codePostal || '',
      ville: doctor.ville || '',
      pays: doctor.pays || '',
      tauxHoraire: doctor.tauxHoraire ?? ''
    });
    setIsEditOpen(true);
  };

  const closeAddModal = () => {
    if (isSubmitting) return;
    setIsAddOpen(false);
  };

  const closeEditModal = () => {
    if (isSubmitting) return;
    setIsEditOpen(false);
    setEditDoctorId(null);
  };

  const handleChange = (event) => {
    const { name, value } = event.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const validateForm = () => {
    if (!formData.nom.trim()) return 'Le champ Nom est obligatoire.';
    if (!formData.prenom.trim()) return 'Le champ Prenom est obligatoire.';
    if (!formData.matricule.trim()) return 'Le champ Matricule est obligatoire.';
    if (!formData.specialite.trim()) return 'Le champ Specialite est obligatoire.';
    if (!formData.email.trim()) return 'Le champ Email est obligatoire.';
    if (!formData.telephone.trim()) return 'Le champ Telephone est obligatoire.';
    if (formData.tauxHoraire !== '' && Number.isNaN(Number(formData.tauxHoraire))) {
      return 'Le taux horaire doit etre un nombre valide.';
    }
    return '';
  };

  const handleCreateDoctor = async (event) => {
    event.preventDefault();
    const validationError = validateForm();
    if (validationError) {
      setFormError(validationError);
      return;
    }

    setIsSubmitting(true);
    setFormError('');

    try {
      const createdDoctor = await createDoctor(formData);
      setDoctors(prev => [createdDoctor, ...prev]);
      setIsAddOpen(false);
      setFormData(initialFormData);
    } catch (error) {
      if (error?.response?.status === 401 || error?.response?.status === 403) {
        setFormError('Acces refuse par le backend. Veuillez vous authentifier avec un token ayant le role ADMIN ou MEDECIN.');
        return;
      }
      const backendMessage = error?.response?.data?.message;
      setFormError(backendMessage || 'Creation echouee. Veuillez verifier les informations saisies.');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleUpdateDoctor = async (event) => {
    event.preventDefault();
    const validationError = validateForm();
    if (validationError) {
      setFormError(validationError);
      return;
    }

    setIsSubmitting(true);
    setFormError('');

    try {
      const updatedDoctor = await updateDoctor(editDoctorId, formData);
      setDoctors(prev => prev.map(doctor => doctor.backendId === editDoctorId ? { ...doctor, ...updatedDoctor } : doctor));
      setIsEditOpen(false);
      setEditDoctorId(null);
    } catch (error) {
      if (error?.response?.status === 401 || error?.response?.status === 403) {
        setFormError('Acces refuse par le backend. Veuillez vous authentifier avec un token ayant le role ADMIN ou MEDECIN.');
        return;
      }
      const backendMessage = error?.response?.data?.message;
      setFormError(backendMessage || 'Mise a jour echouee. Veuillez verifier les informations saisies.');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleDeleteDoctor = async () => {
    if (!deleteTarget) return;
    setIsSubmitting(true);
    setFormError('');

    try {
      await deleteDoctor(deleteTarget.backendId);
      setDoctors(prev => prev.filter(doctor => doctor.backendId !== deleteTarget.backendId));
      setDeleteTarget(null);
    } catch (error) {
      if (error?.response?.status === 401 || error?.response?.status === 403) {
        setFormError('Acces refuse par le backend. Veuillez vous authentifier avec un token ayant le role ADMIN ou MEDECIN.');
        return;
      }
      const backendMessage = error?.response?.data?.message;
      setFormError(backendMessage || 'Suppression echouee.');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '24px' }}>
        <h1>Doctor Management</h1>
        <button className="btn btn-primary" onClick={openAddModal}>Add Doctor</button>
      </div>

      <div className="card">
        {loading ? (
          <div style={{display:'flex', justifyContent:'center', padding:'40px'}}><div className="spinner"></div></div>
        ) : (
          <div className="table-container">
            <table>
              <thead>
                <tr>
                  <th>ID</th>
                  <th>Name</th>
                  <th>Specialty</th>
                  <th>Phone</th>
                  <th>Status</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {doctors.map(d => (
                  <tr key={d.id}>
                    <td>{d.id}</td>
                    <td style={{ fontWeight: 500 }}>{d.name}</td>
                    <td>{d.specialty}</td>
                    <td>{d.phone}</td>
                    <td><Badge type={d.available ? 'green' : 'red'} text={d.available ? 'Available' : 'Busy / Off'} /></td>
                    <td>
                      <div style={{ display: 'flex', gap: '8px' }}>
                        <button type="button" className="btn btn-secondary" style={{ padding: '6px' }} title="Edit" onClick={() => openEditModal(d)}><FaEdit /></button>
                        <button type="button" className="btn btn-danger" style={{ padding: '6px' }} title="Delete" onClick={() => setDeleteTarget(d)}><FaTrash /></button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      <Modal title="Add New Doctor" isOpen={isAddOpen} onClose={closeAddModal}>
        <form onSubmit={handleCreateDoctor}>
          {formError && (
            <div style={{
              background: 'var(--danger-bg)',
              color: 'var(--danger-color)',
              border: '1px solid #fecaca',
              borderRadius: '8px',
              padding: '10px 12px',
              marginBottom: '14px',
              fontSize: '0.9rem'
            }}>
              {formError}
            </div>
          )}

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
            <div className="form-group" style={{ marginBottom: 0 }}>
              <label className="form-label">Nom *</label>
              <input className="form-input" name="nom" value={formData.nom} onChange={handleChange} required />
            </div>
            <div className="form-group" style={{ marginBottom: 0 }}>
              <label className="form-label">Prenom *</label>
              <input className="form-input" name="prenom" value={formData.prenom} onChange={handleChange} required />
            </div>

            <div className="form-group" style={{ marginBottom: 0 }}>
              <label className="form-label">Matricule *</label>
              <input className="form-input" name="matricule" value={formData.matricule} onChange={handleChange} required />
            </div>
            <div className="form-group" style={{ marginBottom: 0 }}>
              <label className="form-label">Specialite *</label>
              <input className="form-input" name="specialite" value={formData.specialite} onChange={handleChange} required />
            </div>

            <div className="form-group" style={{ marginBottom: 0 }}>
              <label className="form-label">Email *</label>
              <input type="email" className="form-input" name="email" value={formData.email} onChange={handleChange} required />
            </div>
            <div className="form-group" style={{ marginBottom: 0 }}>
              <label className="form-label">Telephone *</label>
              <input className="form-input" name="telephone" value={formData.telephone} onChange={handleChange} required />
            </div>

            <div className="form-group" style={{ marginBottom: 0 }}>
              <label className="form-label">Licence</label>
              <input className="form-input" name="licence" value={formData.licence} onChange={handleChange} />
            </div>
            <div className="form-group" style={{ marginBottom: 0 }}>
              <label className="form-label">Taux horaire</label>
              <input type="text" inputMode="decimal" className="form-input" name="tauxHoraire" value={formData.tauxHoraire} onChange={handleChange} placeholder="ex: 0,03 ou 0.03" />
            </div>

            <div className="form-group" style={{ marginBottom: 0 }}>
              <label className="form-label">Adresse</label>
              <input className="form-input" name="adresse" value={formData.adresse} onChange={handleChange} />
            </div>
            <div className="form-group" style={{ marginBottom: 0 }}>
              <label className="form-label">Code postal</label>
              <input className="form-input" name="codePostal" value={formData.codePostal} onChange={handleChange} />
            </div>

            <div className="form-group" style={{ marginBottom: 0 }}>
              <label className="form-label">Ville</label>
              <input className="form-input" name="ville" value={formData.ville} onChange={handleChange} />
            </div>
            <div className="form-group" style={{ marginBottom: 0 }}>
              <label className="form-label">Pays</label>
              <input className="form-input" name="pays" value={formData.pays} onChange={handleChange} />
            </div>
          </div>

          <div className="form-group" style={{ marginTop: '12px' }}>
            <label className="form-label">Bio</label>
            <textarea className="form-textarea" name="bio" rows="3" value={formData.bio} onChange={handleChange} />
          </div>

          <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '10px', marginTop: '16px' }}>
            <button type="button" className="btn btn-secondary" onClick={closeAddModal} disabled={isSubmitting}>Cancel</button>
            <button type="submit" className="btn btn-primary" disabled={isSubmitting}>
              {isSubmitting ? 'Creating...' : 'Create Doctor'}
            </button>
          </div>
        </form>
      </Modal>

      <Modal title="Edit Doctor" isOpen={isEditOpen} onClose={closeEditModal}>
        <form onSubmit={handleUpdateDoctor}>
          {formError && (
            <div style={{
              background: 'var(--danger-bg)',
              color: 'var(--danger-color)',
              border: '1px solid #fecaca',
              borderRadius: '8px',
              padding: '10px 12px',
              marginBottom: '14px',
              fontSize: '0.9rem'
            }}>
              {formError}
            </div>
          )}

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
            <div className="form-group" style={{ marginBottom: 0 }}>
              <label className="form-label">Nom *</label>
              <input className="form-input" name="nom" value={formData.nom} onChange={handleChange} required />
            </div>
            <div className="form-group" style={{ marginBottom: 0 }}>
              <label className="form-label">Prenom *</label>
              <input className="form-input" name="prenom" value={formData.prenom} onChange={handleChange} required />
            </div>

            <div className="form-group" style={{ marginBottom: 0 }}>
              <label className="form-label">Matricule *</label>
              <input className="form-input" name="matricule" value={formData.matricule} onChange={handleChange} required />
            </div>
            <div className="form-group" style={{ marginBottom: 0 }}>
              <label className="form-label">Specialite *</label>
              <input className="form-input" name="specialite" value={formData.specialite} onChange={handleChange} required />
            </div>

            <div className="form-group" style={{ marginBottom: 0 }}>
              <label className="form-label">Email *</label>
              <input type="email" className="form-input" name="email" value={formData.email} onChange={handleChange} required />
            </div>
            <div className="form-group" style={{ marginBottom: 0 }}>
              <label className="form-label">Telephone *</label>
              <input className="form-input" name="telephone" value={formData.telephone} onChange={handleChange} required />
            </div>

            <div className="form-group" style={{ marginBottom: 0 }}>
              <label className="form-label">Licence</label>
              <input className="form-input" name="licence" value={formData.licence} onChange={handleChange} />
            </div>
            <div className="form-group" style={{ marginBottom: 0 }}>
              <label className="form-label">Taux horaire</label>
              <input type="text" inputMode="decimal" className="form-input" name="tauxHoraire" value={formData.tauxHoraire} onChange={handleChange} placeholder="ex: 0,03 ou 0.03" />
            </div>

            <div className="form-group" style={{ marginBottom: 0 }}>
              <label className="form-label">Adresse</label>
              <input className="form-input" name="adresse" value={formData.adresse} onChange={handleChange} />
            </div>
            <div className="form-group" style={{ marginBottom: 0 }}>
              <label className="form-label">Code postal</label>
              <input className="form-input" name="codePostal" value={formData.codePostal} onChange={handleChange} />
            </div>

            <div className="form-group" style={{ marginBottom: 0 }}>
              <label className="form-label">Ville</label>
              <input className="form-input" name="ville" value={formData.ville} onChange={handleChange} />
            </div>
            <div className="form-group" style={{ marginBottom: 0 }}>
              <label className="form-label">Pays</label>
              <input className="form-input" name="pays" value={formData.pays} onChange={handleChange} />
            </div>
          </div>

          <div className="form-group" style={{ marginTop: '12px' }}>
            <label className="form-label">Bio</label>
            <textarea className="form-textarea" name="bio" rows="3" value={formData.bio} onChange={handleChange} />
          </div>

          <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '10px', marginTop: '16px' }}>
            <button type="button" className="btn btn-secondary" onClick={closeEditModal} disabled={isSubmitting}>Cancel</button>
            <button type="submit" className="btn btn-primary" disabled={isSubmitting}>
              {isSubmitting ? 'Saving...' : 'Save Changes'}
            </button>
          </div>
        </form>
      </Modal>

      <Modal title="Delete Doctor" isOpen={Boolean(deleteTarget)} onClose={() => setDeleteTarget(null)}>
        <div>
          <p style={{ marginBottom: '16px', color: 'var(--text-dark)' }}>
            Are you sure you want to delete {deleteTarget?.name}? This action cannot be undone.
          </p>

          {formError && (
            <div style={{
              background: 'var(--danger-bg)',
              color: 'var(--danger-color)',
              border: '1px solid #fecaca',
              borderRadius: '8px',
              padding: '10px 12px',
              marginBottom: '14px',
              fontSize: '0.9rem'
            }}>
              {formError}
            </div>
          )}

          <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '10px' }}>
            <button type="button" className="btn btn-secondary" onClick={() => setDeleteTarget(null)} disabled={isSubmitting}>Cancel</button>
            <button type="button" className="btn btn-danger" onClick={handleDeleteDoctor} disabled={isSubmitting}>
              {isSubmitting ? 'Deleting...' : 'Delete Doctor'}
            </button>
          </div>
        </div>
      </Modal>
    </div>
  );
};

export default DoctorList;
