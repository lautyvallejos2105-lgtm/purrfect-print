import React, { useState } from 'react';
import axios from 'axios';
import { Send, HelpCircle, ArrowLeft, CheckCircle2, AlertCircle } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { API_BASE_URL } from '../config';
import Navbar from '../components/Navbar';
import './SupportPage.css';

export const SupportPage = () => {
  const [formData, setFormData] = useState({
    nombre: '',
    email: '',
    telefono: '',
    asunto: '',
    mensaje: ''
  });
  const [loading, setLoading] = useState(false);
  const [status, setStatus] = useState(null); // 'success' | 'error'
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setStatus(null);
    try {
      await axios.post(`${API_BASE_URL}/api/soporte`, formData);
      setStatus('success');
      setFormData({ nombre: '', email: '', telefono: '', asunto: '', mensaje: '' });
    } catch (err) {
      console.error(err);
      setStatus('error');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="page-container">
      <Navbar />
      
      <main className="support-main-content">
        <div className="support-layout-grid">
          
          {/* Columna Izquierda: Información de contacto */}
          <div className="support-info-panel">
            <button className="btn-back-home" onClick={() => navigate('/')}>
              <ArrowLeft size={16} />
              <span>Volver a la tienda</span>
            </button>

            <div className="support-hero-box">
              <HelpCircle className="text-secondary" size={48} />
              <h1>Centro de Soporte Técnico</h1>
              <p>
                ¿Tienes problemas técnicos con algún producto o necesitas asistencia sobre tu pedido de impresión? 
                Describe tu caso y nuestro equipo te contactará de inmediato.
              </p>
            </div>

          </div>

          {/* Columna Derecha: Formulario */}
          <div className="support-form-panel">
            <h2 className="panel-title">Enviar ticket de ayuda</h2>
            
            {status === 'success' && (
              <div className="status-banner success-banner">
                <CheckCircle2 size={20} />
                <div>
                  <h4>¡Consulta enviada!</h4>
                  <p>Recibimos tu ticket. Nuestro equipo te responderá por correo o teléfono a la brevedad.</p>
                </div>
              </div>
            )}

            {status === 'error' && (
              <div className="status-banner error-banner">
                <AlertCircle size={20} />
                <div>
                  <h4>Error al procesar</h4>
                  <p>Hubo un problema al enviar tu consulta. Por favor, reintentá en unos minutos.</p>
                </div>
              </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="form-label-tag">Nombre Completo *</label>
                <input 
                  type="text" 
                  className="form-input-premium" 
                  required 
                  placeholder="Ej. Juan Pérez"
                  value={formData.nombre}
                  onChange={e => setFormData({...formData, nombre: e.target.value})}
                />
              </div>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <label className="form-label-tag">Correo Electrónico *</label>
                  <input 
                    type="email" 
                    className="form-input-premium" 
                    required 
                    placeholder="juan@ejemplo.com"
                    value={formData.email}
                    onChange={e => setFormData({...formData, email: e.target.value})}
                  />
                </div>
                <div>
                  <label className="form-label-tag">Teléfono de Contacto</label>
                  <input 
                    type="tel" 
                    className="form-input-premium" 
                    placeholder="Ej. +54 9 11 1234-5678"
                    value={formData.telefono}
                    onChange={e => setFormData({...formData, telefono: e.target.value})}
                  />
                </div>
              </div>

              <div>
                <label className="form-label-tag">Asunto / Problema *</label>
                <input 
                  type="text" 
                  className="form-input-premium" 
                  required 
                  placeholder="Ej. Falla en Amoladora Angular / Retraso de envío"
                  value={formData.asunto}
                  onChange={e => setFormData({...formData, asunto: e.target.value})}
                />
              </div>

              <div>
                <label className="form-label-tag">Detalle del problema o consulta *</label>
                <textarea 
                  className="form-input-premium textarea-premium" 
                  required 
                  rows="5"
                  placeholder="Describe detalladamente el desperfecto, número de pedido si corresponde, y cualquier información relevante..."
                  value={formData.mensaje}
                  onChange={e => setFormData({...formData, mensaje: e.target.value})}
                />
              </div>

              <button 
                type="submit" 
                className="btn-submit-premium"
                disabled={loading}
              >
                <Send size={16} />
                <span>{loading ? 'Enviando...' : 'Enviar ticket'}</span>
              </button>
            </form>
          </div>
          
        </div>
      </main>
    </div>
  );
};