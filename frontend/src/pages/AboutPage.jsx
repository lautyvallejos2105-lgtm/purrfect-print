import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import axios from 'axios';
import { ArrowLeft, ArrowRight } from 'lucide-react';
import Navbar from '../components/Navbar';
import { API_BASE_URL } from '../config';
import './AboutPage.css';

const DEFAULTS = {
  titulo: 'Quiénes Somos',
  subtitulo: 'Detalles únicos y personalizados hechos a mano con mucho amor.',
  contenido: 'Purrfect Print Design es un emprendimiento dedicado a crear detalles únicos y personalizados hechos a mano con mucho amor.\n\nNos especializamos en etiquetas personalizadas, tarjetas, souvenirs y artículos escolares que llenan de color tus días y eventos especiales. ¡Cada pedido es único!',
  banner_url: '',
  imagen_url: '',
};

export const AboutPage = () => {
  const [about, setAbout] = useState(DEFAULTS);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    axios.get(`${API_BASE_URL}/api/quienes-somos`)
      .then((res) => {
        if (res.data) setAbout({ ...DEFAULTS, ...res.data });
      })
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  const bannerSrc = about.banner_url ? `${API_BASE_URL}${about.banner_url}` : '';
  const imageSrc = about.imagen_url ? `${API_BASE_URL}${about.imagen_url}` : '';
  const paragraphs = (about.contenido || '')
    .split(/\n+/)
    .map((p) => p.trim())
    .filter(Boolean);

  return (
    <div className="pp-about-page">
      <Navbar />

      {bannerSrc ? (
        <header className="pp-about-banner">
          <img src={bannerSrc} alt={about.titulo} className="pp-about-banner-img" />
          <div className="pp-about-banner-overlay" />
          <div className="pp-about-banner-content">
            <span className="pp-about-tag">PURRFECT PRINT DESIGN</span>
            <h1>{about.titulo}</h1>
            {about.subtitulo && <p>{about.subtitulo}</p>}
          </div>
        </header>
      ) : (
        <header className="pp-about-header">
          <div className="pp-about-header-inner">
            <span className="pp-about-tag">PURRFECT PRINT DESIGN</span>
            <h1>{about.titulo}</h1>
            {about.subtitulo && <p>{about.subtitulo}</p>}
          </div>
        </header>
      )}

      <main className="pp-about-main">
        <Link to="/" className="pp-about-back">
          <ArrowLeft size={16} />
          <span>Volver a la tienda</span>
        </Link>

        {loading ? (
          <div className="pp-about-card">Cargando información...</div>
        ) : (
          <section className={`pp-about-card pp-about-grid ${imageSrc ? 'has-image' : ''}`}>
            <div className="pp-about-text">
              <h2>{about.titulo}</h2>
              {paragraphs.length > 0 ? (
                paragraphs.map((p, i) => <p key={i}>{p}</p>)
              ) : (
                <p>Sin descripción cargada todavía.</p>
              )}

              <div className="pp-about-actions">
                <Link to="/todos-los-productos" className="pp-about-btn-primary">
                  <span>Ver todos los productos</span>
                  <ArrowRight size={16} />
                </Link>
                <Link to="/support" className="pp-about-btn-secondary">
                  <span>Ir a Soporte</span>
                </Link>
              </div>
            </div>

            {imageSrc && (
              <div className="pp-about-media">
                <img src={imageSrc} alt={about.titulo} />
              </div>
            )}
          </section>
        )}
      </main>
    </div>
  );
};

export default AboutPage;
