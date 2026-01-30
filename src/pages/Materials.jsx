import { useState, useEffect } from 'react';
import { collection, getDocs, addDoc, doc, updateDoc, query, where } from 'firebase/firestore';
import { db } from '../services/firebase';
import { useAuth } from '../context/AuthContext';
import { toast } from 'react-toastify';
import { FaBoxes, FaPlus, FaCalendarAlt, FaCheck, FaTimes, FaClock } from 'react-icons/fa';
import { format } from 'date-fns';
import { fr } from 'date-fns/locale';

export default function Materials() {
  const [materials, setMaterials] = useState([]);
  const [reservations, setReservations] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showReservationModal, setShowReservationModal] = useState(false);
  const [selectedMaterial, setSelectedMaterial] = useState(null);
  const { userData, isBureau, isAdmin, user } = useAuth();
  
  const [reservationForm, setReservationForm] = useState({
    startDate: '',
    endDate: '',
    quantity: 1,
    comments: ''
  });

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    try {
      // Charger les matériels
      const materialsSnapshot = await getDocs(collection(db, 'materials'));
      const materialsData = materialsSnapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data()
      }));
      setMaterials(materialsData);

      // Charger les réservations
      const reservationsSnapshot = await getDocs(collection(db, 'reservations'));
      const reservationsData = reservationsSnapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data()
      }));
      setReservations(reservationsData);
    } catch (error) {
      console.error('Erreur:', error);
      toast.error('Erreur lors du chargement');
    } finally {
      setLoading(false);
    }
  };

  const openReservationModal = (material) => {
    setSelectedMaterial(material);
    setReservationForm({
      startDate: '',
      endDate: '',
      quantity: 1,
      comments: ''
    });
    setShowReservationModal(true);
  };

  const handleReservation = async (e) => {
    e.preventDefault();
    
    if (!reservationForm.startDate || !reservationForm.endDate) {
      toast.error('Veuillez remplir toutes les dates');
      return;
    }

    try {
      await addDoc(collection(db, 'reservations'), {
        materialId: selectedMaterial.id,
        userId: user.uid,
        userName: userData.displayName,
        materialName: selectedMaterial.name,
        quantity: parseInt(reservationForm.quantity),
        startDate: reservationForm.startDate,
        endDate: reservationForm.endDate,
        comments: reservationForm.comments,
        status: 'pending',
        createdAt: new Date()
      });
      
      toast.success('Demande de réservation envoyée');
      setShowReservationModal(false);
      loadData();
    } catch (error) {
      console.error('Erreur:', error);
      toast.error('Erreur lors de la réservation');
    }
  };

  const updateReservationStatus = async (reservationId, newStatus) => {
    try {
      await updateDoc(doc(db, 'reservations', reservationId), {
        status: newStatus,
        validatedBy: user.uid,
        validatedAt: new Date()
      });
      toast.success(`Réservation ${newStatus === 'approved' ? 'validée' : 'refusée'}`);
      loadData();
    } catch (error) {
      console.error('Erreur:', error);
      toast.error('Erreur lors de la mise à jour');
    }
  };

  const getStatusBadge = (status) => {
    const badges = {
      pending: <span className="badge badge-pending">En attente</span>,
      approved: <span className="badge badge-success">Validée</span>,
      ongoing: <span className="badge badge-info">En cours</span>,
      returned: <span className="badge badge-success">Retournée</span>,
      refused: <span className="badge badge-error">Refusée</span>
    };
    return badges[status] || status;
  };

  const myReservations = reservations.filter(r => r.userId === user.uid);
  const pendingReservations = reservations.filter(r => r.status === 'pending');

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
      <div style={{ marginTop: '20px' }}>
        <h1 style={{ color: 'var(--text-dark)', marginBottom: '20px' }}>
          <FaBoxes style={{ marginRight: '10px', color: 'var(--secondary-color)' }} />
          Matériel
        </h1>

        {/* Mes réservations */}
        {myReservations.length > 0 && (
          <div className="card mb-20">
            <h3 style={{ marginBottom: '15px', color: 'var(--text-dark)' }}>
              Mes réservations
            </h3>
            <div style={{ overflowX: 'auto' }}>
              <table className="table">
                <thead>
                  <tr>
                    <th>Matériel</th>
                    <th>Quantité</th>
                    <th>Début</th>
                    <th>Fin</th>
                    <th>Statut</th>
                  </tr>
                </thead>
                <tbody>
                  {myReservations.map(reservation => (
                    <tr key={reservation.id}>
                      <td>{reservation.materialName}</td>
                      <td>{reservation.quantity}</td>
                      <td>{format(new Date(reservation.startDate), 'dd/MM/yyyy', { locale: fr })}</td>
                      <td>{format(new Date(reservation.endDate), 'dd/MM/yyyy', { locale: fr })}</td>
                      <td>{getStatusBadge(reservation.status)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* Demandes en attente (pour bureau/admin) */}
        {isBureau && pendingReservations.length > 0 && (
          <div className="card mb-20">
            <h3 style={{ marginBottom: '15px', color: 'var(--warning)' }}>
              <FaClock style={{ marginRight: '8px' }} />
              Demandes en attente ({pendingReservations.length})
            </h3>
            <div style={{ overflowX: 'auto' }}>
              <table className="table">
                <thead>
                  <tr>
                    <th>Demandeur</th>
                    <th>Matériel</th>
                    <th>Quantité</th>
                    <th>Période</th>
                    <th>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {pendingReservations.map(reservation => (
                    <tr key={reservation.id}>
                      <td>{reservation.userName}</td>
                      <td>{reservation.materialName}</td>
                      <td>{reservation.quantity}</td>
                      <td>
                        {format(new Date(reservation.startDate), 'dd/MM', { locale: fr })} - {format(new Date(reservation.endDate), 'dd/MM/yyyy', { locale: fr })}
                      </td>
                      <td>
                        <div className="flex gap-10">
                          <button
                            className="btn btn-success"
                            style={{ padding: '6px 12px', fontSize: '12px' }}
                            onClick={() => updateReservationStatus(reservation.id, 'approved')}
                          >
                            <FaCheck /> Valider
                          </button>
                          <button
                            className="btn btn-danger"
                            style={{ padding: '6px 12px', fontSize: '12px' }}
                            onClick={() => updateReservationStatus(reservation.id, 'refused')}
                          >
                            <FaTimes /> Refuser
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* Liste du matériel */}
        <h3 style={{ marginBottom: '15px', color: 'var(--text-dark)' }}>
          Matériel disponible
        </h3>

        {materials.length === 0 ? (
          <div className="card text-center" style={{ padding: '60px 20px' }}>
            <div style={{ fontSize: '64px', marginBottom: '20px' }}>📦</div>
            <h3 style={{ color: 'var(--text-light)' }}>
              Aucun matériel disponible
            </h3>
          </div>
        ) : (
          <div className="grid grid-3">
            {materials.map(material => (
              <div key={material.id} className="card">
                <h3 style={{ color: 'var(--text-dark)', marginBottom: '10px' }}>
                  {material.name}
                </h3>
                
                {material.description && (
                  <p style={{ color: 'var(--text-light)', fontSize: '14px', marginBottom: '15px' }}>
                    {material.description}
                  </p>
                )}
                
                <div style={{ marginBottom: '15px' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '8px' }}>
                    <span style={{ color: 'var(--text-light)', fontSize: '14px' }}>Disponibles:</span>
                    <span style={{ fontWeight: 'bold', color: 'var(--success)' }}>
                      {material.availableQuantity || material.totalQuantity} / {material.totalQuantity}
                    </span>
                  </div>
                  
                  {material.category && (
                    <span className="badge badge-info" style={{ fontSize: '12px' }}>
                      {material.category}
                    </span>
                  )}
                </div>
                
                <button
                  className="btn btn-primary"
                  style={{ width: '100%' }}
                  onClick={() => openReservationModal(material)}
                  disabled={!material.totalQuantity || material.totalQuantity === 0}
                >
                  <FaCalendarAlt /> Réserver
                </button>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Modal de réservation */}
      {showReservationModal && (
        <div className="modal-overlay" onClick={() => setShowReservationModal(false)}>
          <div className="modal" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h2 className="modal-title">
                Réserver : {selectedMaterial?.name}
              </h2>
              <button className="modal-close" onClick={() => setShowReservationModal(false)}>
                ×
              </button>
            </div>

            <form onSubmit={handleReservation}>
              <div className="form-group">
                <label className="form-label">Quantité</label>
                <input
                  type="number"
                  className="form-input"
                  min="1"
                  max={selectedMaterial?.totalQuantity}
                  value={reservationForm.quantity}
                  onChange={(e) => setReservationForm({ ...reservationForm, quantity: e.target.value })}
                  required
                />
              </div>

              <div className="form-group">
                <label className="form-label">Date de début *</label>
                <input
                  type="date"
                  className="form-input"
                  value={reservationForm.startDate}
                  onChange={(e) => setReservationForm({ ...reservationForm, startDate: e.target.value })}
                  required
                />
              </div>

              <div className="form-group">
                <label className="form-label">Date de fin *</label>
                <input
                  type="date"
                  className="form-input"
                  value={reservationForm.endDate}
                  onChange={(e) => setReservationForm({ ...reservationForm, endDate: e.target.value })}
                  required
                />
              </div>

              <div className="form-group">
                <label className="form-label">Commentaires</label>
                <textarea
                  className="form-textarea"
                  value={reservationForm.comments}
                  onChange={(e) => setReservationForm({ ...reservationForm, comments: e.target.value })}
                  rows="3"
                  placeholder="Informations complémentaires..."
                />
              </div>

              <div className="alert alert-info">
                Votre demande sera envoyée au bureau pour validation
              </div>

              <div className="flex gap-10" style={{ marginTop: '20px' }}>
                <button type="submit" className="btn btn-primary" style={{ flex: 1 }}>
                  Envoyer la demande
                </button>
                <button 
                  type="button" 
                  className="btn btn-outline" 
                  style={{ flex: 1 }}
                  onClick={() => setShowReservationModal(false)}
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
