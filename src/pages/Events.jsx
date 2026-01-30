import { useState, useEffect } from 'react';
import { collection, getDocs, addDoc, deleteDoc, doc, updateDoc } from 'firebase/firestore';
import { db } from '../services/firebase';
import { useAuth } from '../context/AuthContext';
import { toast } from 'react-toastify';
import { FaPlus, FaCalendarAlt, FaMapMarkerAlt, FaEdit, FaTrash, FaClock } from 'react-icons/fa';
import { format } from 'date-fns';
import { fr } from 'date-fns/locale';

export default function Events() {
  const [events, setEvents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [editingEvent, setEditingEvent] = useState(null);
  const { userData, isBureau } = useAuth();
  
  const [formData, setFormData] = useState({
    title: '',
    description: '',
    category: 'meeting',
    startDate: '',
    endDate: '',
    location: ''
  });

  useEffect(() => {
    loadEvents();
  }, []);

  const loadEvents = async () => {
    try {
      const querySnapshot = await getDocs(collection(db, 'events'));
      const eventsData = querySnapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data()
      }));
      setEvents(eventsData.sort((a, b) => new Date(b.startDate) - new Date(a.startDate)));
    } catch (error) {
      console.error('Erreur lors du chargement des événements:', error);
      toast.error('Erreur lors du chargement des événements');
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (!formData.title || !formData.startDate) {
      toast.error('Veuillez remplir les champs obligatoires');
      return;
    }

    try {
      if (editingEvent) {
        await updateDoc(doc(db, 'events', editingEvent.id), {
          ...formData,
          updatedAt: new Date()
        });
        toast.success('Événement modifié avec succès');
      } else {
        await addDoc(collection(db, 'events'), {
          ...formData,
          createdBy: userData.uid,
          createdAt: new Date(),
          participants: []
        });
        toast.success('Événement créé avec succès');
      }
      
      setShowModal(false);
      setEditingEvent(null);
      setFormData({
        title: '',
        description: '',
        category: 'meeting',
        startDate: '',
        endDate: '',
        location: ''
      });
      loadEvents();
    } catch (error) {
      console.error('Erreur:', error);
      toast.error('Erreur lors de l\'enregistrement');
    }
  };

  const handleDelete = async (eventId) => {
    if (!window.confirm('Êtes-vous sûr de vouloir supprimer cet événement ?')) {
      return;
    }

    try {
      await deleteDoc(doc(db, 'events', eventId));
      toast.success('Événement supprimé');
      loadEvents();
    } catch (error) {
      console.error('Erreur:', error);
      toast.error('Erreur lors de la suppression');
    }
  };

  const openEditModal = (event) => {
    setEditingEvent(event);
    setFormData({
      title: event.title,
      description: event.description || '',
      category: event.category || 'meeting',
      startDate: event.startDate,
      endDate: event.endDate || '',
      location: event.location || ''
    });
    setShowModal(true);
  };

  const getCategoryLabel = (category) => {
    const categories = {
      meeting: 'Réunion',
      training: 'Formation',
      ceremony: 'Cérémonie',
      social: 'Social',
      other: 'Autre'
    };
    return categories[category] || category;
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
      <div className="flex-between mb-20" style={{ marginTop: '20px' }}>
        <h1 style={{ color: 'var(--text-dark)' }}>
          <FaCalendarAlt style={{ marginRight: '10px', color: 'var(--primary-color)' }} />
          Événements
        </h1>
        {isBureau && (
          <button 
            className="btn btn-primary"
            onClick={() => {
              setEditingEvent(null);
              setFormData({
                title: '',
                description: '',
                category: 'meeting',
                startDate: '',
                endDate: '',
                location: ''
              });
              setShowModal(true);
            }}
          >
            <FaPlus /> Nouvel événement
          </button>
        )}
      </div>

      {events.length === 0 ? (
        <div className="card text-center" style={{ padding: '60px 20px' }}>
          <div style={{ fontSize: '64px', marginBottom: '20px' }}>📅</div>
          <h3 style={{ color: 'var(--text-light)', marginBottom: '10px' }}>
            Aucun événement pour le moment
          </h3>
          <p style={{ color: 'var(--text-light)' }}>
            {isBureau ? 'Créez le premier événement !' : 'Les événements apparaîtront ici'}
          </p>
        </div>
      ) : (
        <div className="grid grid-2">
          {events.map(event => (
            <div key={event.id} className="card">
              <div className="flex-between mb-10">
                <span className="badge badge-info">
                  {getCategoryLabel(event.category)}
                </span>
                {isBureau && (
                  <div className="flex gap-10">
                    <button 
                      className="btn btn-secondary" 
                      style={{ padding: '6px 12px', fontSize: '12px' }}
                      onClick={() => openEditModal(event)}
                    >
                      <FaEdit />
                    </button>
                    <button 
                      className="btn btn-danger"
                      style={{ padding: '6px 12px', fontSize: '12px' }}
                      onClick={() => handleDelete(event.id)}
                    >
                      <FaTrash />
                    </button>
                  </div>
                )}
              </div>
              
              <h3 style={{ color: 'var(--text-dark)', marginBottom: '10px' }}>
                {event.title}
              </h3>
              
              {event.description && (
                <p style={{ color: 'var(--text-light)', marginBottom: '15px', fontSize: '14px' }}>
                  {event.description}
                </p>
              )}
              
              <div style={{ display: 'flex', flexDirection: 'column', gap: '8px', fontSize: '14px' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '8px', color: 'var(--text-light)' }}>
                  <FaClock style={{ color: 'var(--primary-color)' }} />
                  <span>
                    {event.startDate ? format(new Date(event.startDate), 'dd MMMM yyyy à HH:mm', { locale: fr }) : 'Date non définie'}
                  </span>
                </div>
                
                {event.location && (
                  <div style={{ display: 'flex', alignItems: 'center', gap: '8px', color: 'var(--text-light)' }}>
                    <FaMapMarkerAlt style={{ color: 'var(--error)' }} />
                    <span>{event.location}</span>
                  </div>
                )}
              </div>
            </div>
          ))}
        </div>
      )}

      {showModal && (
        <div className="modal-overlay" onClick={() => setShowModal(false)}>
          <div className="modal" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h2 className="modal-title">
                {editingEvent ? 'Modifier l\'événement' : 'Nouvel événement'}
              </h2>
              <button className="modal-close" onClick={() => setShowModal(false)}>
                ×
              </button>
            </div>

            <form onSubmit={handleSubmit}>
              <div className="form-group">
                <label className="form-label">Titre *</label>
                <input
                  type="text"
                  className="form-input"
                  value={formData.title}
                  onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                  required
                />
              </div>

              <div className="form-group">
                <label className="form-label">Description</label>
                <textarea
                  className="form-textarea"
                  value={formData.description}
                  onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                  rows="3"
                />
              </div>

              <div className="form-group">
                <label className="form-label">Catégorie</label>
                <select
                  className="form-select"
                  value={formData.category}
                  onChange={(e) => setFormData({ ...formData, category: e.target.value })}
                >
                  <option value="meeting">Réunion</option>
                  <option value="training">Formation</option>
                  <option value="ceremony">Cérémonie</option>
                  <option value="social">Social</option>
                  <option value="other">Autre</option>
                </select>
              </div>

              <div className="form-group">
                <label className="form-label">Date et heure de début *</label>
                <input
                  type="datetime-local"
                  className="form-input"
                  value={formData.startDate}
                  onChange={(e) => setFormData({ ...formData, startDate: e.target.value })}
                  required
                />
              </div>

              <div className="form-group">
                <label className="form-label">Date et heure de fin</label>
                <input
                  type="datetime-local"
                  className="form-input"
                  value={formData.endDate}
                  onChange={(e) => setFormData({ ...formData, endDate: e.target.value })}
                />
              </div>

              <div className="form-group">
                <label className="form-label">Lieu</label>
                <input
                  type="text"
                  className="form-input"
                  value={formData.location}
                  onChange={(e) => setFormData({ ...formData, location: e.target.value })}
                  placeholder="ex: Caserne de Mâcon"
                />
              </div>

              <div className="flex gap-10" style={{ marginTop: '20px' }}>
                <button type="submit" className="btn btn-primary" style={{ flex: 1 }}>
                  {editingEvent ? 'Modifier' : 'Créer'}
                </button>
                <button 
                  type="button" 
                  className="btn btn-outline" 
                  style={{ flex: 1 }}
                  onClick={() => setShowModal(false)}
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
