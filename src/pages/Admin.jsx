import { useState, useEffect } from 'react';
import { collection, getDocs, doc, updateDoc, addDoc, deleteDoc } from 'firebase/firestore';
import { db } from '../services/firebase';
import { toast } from 'react-toastify';
import { FaCog, FaUsers, FaBoxes, FaPlus, FaEdit, FaTrash } from 'react-icons/fa';

export default function Admin() {
  const [activeTab, setActiveTab] = useState('users');
  const [users, setUsers] = useState([]);
  const [materials, setMaterials] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showMaterialModal, setShowMaterialModal] = useState(false);
  const [editingMaterial, setEditingMaterial] = useState(null);
  
  const [materialForm, setMaterialForm] = useState({
    name: '',
    description: '',
    category: '',
    totalQuantity: 0,
    isRentable: true
  });

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    try {
      // Charger les utilisateurs
      const usersSnapshot = await getDocs(collection(db, 'users'));
      const usersData = usersSnapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data()
      }));
      setUsers(usersData);

      // Charger le matériel
      const materialsSnapshot = await getDocs(collection(db, 'materials'));
      const materialsData = materialsSnapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data()
      }));
      setMaterials(materialsData);
    } catch (error) {
      console.error('Erreur:', error);
      toast.error('Erreur lors du chargement');
    } finally {
      setLoading(false);
    }
  };

  const updateUserRole = async (userId, newRole) => {
    try {
      await updateDoc(doc(db, 'users', userId), {
        role: newRole
      });
      toast.success('Rôle modifié avec succès');
      loadData();
    } catch (error) {
      console.error('Erreur:', error);
      toast.error('Erreur lors de la modification');
    }
  };

  const toggleUserActive = async (userId, currentActive) => {
    try {
      await updateDoc(doc(db, 'users', userId), {
        active: !currentActive
      });
      toast.success('Statut modifié');
      loadData();
    } catch (error) {
      console.error('Erreur:', error);
      toast.error('Erreur lors de la modification');
    }
  };

  const handleMaterialSubmit = async (e) => {
    e.preventDefault();
    
    try {
      if (editingMaterial) {
        await updateDoc(doc(db, 'materials', editingMaterial.id), {
          ...materialForm,
          availableQuantity: materialForm.totalQuantity
        });
        toast.success('Matériel modifié');
      } else {
        await addDoc(collection(db, 'materials'), {
          ...materialForm,
          availableQuantity: materialForm.totalQuantity,
          createdAt: new Date()
        });
        toast.success('Matériel ajouté');
      }
      
      setShowMaterialModal(false);
      setEditingMaterial(null);
      setMaterialForm({
        name: '',
        description: '',
        category: '',
        totalQuantity: 0,
        isRentable: true
      });
      loadData();
    } catch (error) {
      console.error('Erreur:', error);
      toast.error('Erreur lors de l\'enregistrement');
    }
  };

  const deleteMaterial = async (materialId) => {
    if (!window.confirm('Êtes-vous sûr de vouloir supprimer ce matériel ?')) {
      return;
    }

    try {
      await deleteDoc(doc(db, 'materials', materialId));
      toast.success('Matériel supprimé');
      loadData();
    } catch (error) {
      console.error('Erreur:', error);
      toast.error('Erreur lors de la suppression');
    }
  };

  const openEditMaterial = (material) => {
    setEditingMaterial(material);
    setMaterialForm({
      name: material.name,
      description: material.description || '',
      category: material.category || '',
      totalQuantity: material.totalQuantity || 0,
      isRentable: material.isRentable !== false
    });
    setShowMaterialModal(true);
  };

  if (loading) {
    return (
      <div className="container">
        <div className="loading">
          <div className="spinner"></div>
        </div>
      </div>
    );
  }

  return (
    <div className="container">
      <h1 style={{ color: 'var(--text-dark)', marginTop: '20px', marginBottom: '20px' }}>
        <FaCog style={{ marginRight: '10px', color: 'var(--error)' }} />
        Administration
      </h1>

      <div className="card mb-20">
        <div style={{ display: 'flex', gap: '10px', borderBottom: '2px solid var(--border-color)', marginBottom: '20px' }}>
          <button
            className={`btn ${activeTab === 'users' ? 'btn-primary' : 'btn-outline'}`}
            onClick={() => setActiveTab('users')}
            style={{ borderRadius: '6px 6px 0 0' }}
          >
            <FaUsers /> Utilisateurs
          </button>
          <button
            className={`btn ${activeTab === 'materials' ? 'btn-primary' : 'btn-outline'}`}
            onClick={() => setActiveTab('materials')}
            style={{ borderRadius: '6px 6px 0 0' }}
          >
            <FaBoxes /> Matériel
          </button>
        </div>

        {activeTab === 'users' && (
          <div>
            <h3 style={{ marginBottom: '15px' }}>Gestion des utilisateurs</h3>
            <div style={{ overflowX: 'auto' }}>
              <table className="table">
                <thead>
                  <tr>
                    <th>Nom</th>
                    <th>Email</th>
                    <th>Rôle</th>
                    <th>Statut</th>
                    <th>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {users.map(user => (
                    <tr key={user.id}>
                      <td>{user.displayName}</td>
                      <td>{user.email}</td>
                      <td>
                        <select
                          className="form-select"
                          value={user.role}
                          onChange={(e) => updateUserRole(user.id, e.target.value)}
                          style={{ padding: '6px', fontSize: '14px' }}
                        >
                          <option value="user">Membre</option>
                          <option value="bureau">Bureau</option>
                          <option value="admin">Admin</option>
                        </select>
                      </td>
                      <td>
                        <span className={`badge ${user.active ? 'badge-success' : 'badge-error'}`}>
                          {user.active ? 'Actif' : 'Inactif'}
                        </span>
                      </td>
                      <td>
                        <button
                          className={`btn ${user.active ? 'btn-warning' : 'btn-success'}`}
                          style={{ padding: '6px 12px', fontSize: '12px' }}
                          onClick={() => toggleUserActive(user.id, user.active)}
                        >
                          {user.active ? 'Désactiver' : 'Activer'}
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {activeTab === 'materials' && (
          <div>
            <div className="flex-between mb-20">
              <h3>Gestion du matériel</h3>
              <button
                className="btn btn-primary"
                onClick={() => {
                  setEditingMaterial(null);
                  setMaterialForm({
                    name: '',
                    description: '',
                    category: '',
                    totalQuantity: 0,
                    isRentable: true
                  });
                  setShowMaterialModal(true);
                }}
              >
                <FaPlus /> Ajouter du matériel
              </button>
            </div>

            {materials.length === 0 ? (
              <div style={{ textAlign: 'center', padding: '40px', color: 'var(--text-light)' }}>
                Aucun matériel enregistré
              </div>
            ) : (
              <div style={{ overflowX: 'auto' }}>
                <table className="table">
                  <thead>
                    <tr>
                      <th>Nom</th>
                      <th>Description</th>
                      <th>Catégorie</th>
                      <th>Quantité totale</th>
                      <th>Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {materials.map(material => (
                      <tr key={material.id}>
                        <td>{material.name}</td>
                        <td>{material.description || '-'}</td>
                        <td>{material.category || '-'}</td>
                        <td>{material.totalQuantity}</td>
                        <td>
                          <div className="flex gap-10">
                            <button
                              className="btn btn-secondary"
                              style={{ padding: '6px 12px', fontSize: '12px' }}
                              onClick={() => openEditMaterial(material)}
                            >
                              <FaEdit />
                            </button>
                            <button
                              className="btn btn-danger"
                              style={{ padding: '6px 12px', fontSize: '12px' }}
                              onClick={() => deleteMaterial(material.id)}
                            >
                              <FaTrash />
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        )}
      </div>

      {showMaterialModal && (
        <div className="modal-overlay" onClick={() => setShowMaterialModal(false)}>
          <div className="modal" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h2 className="modal-title">
                {editingMaterial ? 'Modifier le matériel' : 'Ajouter du matériel'}
              </h2>
              <button className="modal-close" onClick={() => setShowMaterialModal(false)}>
                ×
              </button>
            </div>

            <form onSubmit={handleMaterialSubmit}>
              <div className="form-group">
                <label className="form-label">Nom *</label>
                <input
                  type="text"
                  className="form-input"
                  value={materialForm.name}
                  onChange={(e) => setMaterialForm({ ...materialForm, name: e.target.value })}
                  required
                />
              </div>

              <div className="form-group">
                <label className="form-label">Description</label>
                <textarea
                  className="form-textarea"
                  value={materialForm.description}
                  onChange={(e) => setMaterialForm({ ...materialForm, description: e.target.value })}
                  rows="3"
                />
              </div>

              <div className="form-group">
                <label className="form-label">Catégorie</label>
                <input
                  type="text"
                  className="form-input"
                  value={materialForm.category}
                  onChange={(e) => setMaterialForm({ ...materialForm, category: e.target.value })}
                  placeholder="ex: Chapiteau, Table, Chaise..."
                />
              </div>

              <div className="form-group">
                <label className="form-label">Quantité totale *</label>
                <input
                  type="number"
                  className="form-input"
                  min="0"
                  value={materialForm.totalQuantity}
                  onChange={(e) => setMaterialForm({ ...materialForm, totalQuantity: parseInt(e.target.value) })}
                  required
                />
              </div>

              <div className="form-group">
                <label style={{ display: 'flex', alignItems: 'center', gap: '10px', cursor: 'pointer' }}>
                  <input
                    type="checkbox"
                    checked={materialForm.isRentable}
                    onChange={(e) => setMaterialForm({ ...materialForm, isRentable: e.target.checked })}
                  />
                  <span>Disponible à la réservation</span>
                </label>
              </div>

              <div className="flex gap-10" style={{ marginTop: '20px' }}>
                <button type="submit" className="btn btn-primary" style={{ flex: 1 }}>
                  {editingMaterial ? 'Modifier' : 'Ajouter'}
                </button>
                <button 
                  type="button" 
                  className="btn btn-outline" 
                  style={{ flex: 1 }}
                  onClick={() => setShowMaterialModal(false)}
                >
                  Annuler
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
