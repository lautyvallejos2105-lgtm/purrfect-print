import { useState, useEffect, useRef } from 'react';
import axios from 'axios';
import { useNavigate } from 'react-router-dom';
import { KeyRound, User, ArrowLeft } from 'lucide-react';
import { API_BASE_URL } from '../config';

/* ─── Emoji rain (igual que en Home) ────────────────── */
function EmojiRain() {
  const containerRef = useRef(null);
  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;
    const emojis = ['🌸', '✨', '💖', '⭐', '💝', '🐾', '☁️', '🎀', '🐱', '🦋'];
    for (let i = 0; i < 30; i++) {
      const wrapper = document.createElement('div');
      wrapper.classList.add('lp-rain-emoji');
      const inner = document.createElement('div');
      inner.classList.add('lp-emoji-char');
      inner.innerText = emojis[Math.floor(Math.random() * emojis.length)];
      wrapper.appendChild(inner);
      wrapper.style.left = (Math.random() * 150 - 50) + '%';
      wrapper.style.fontSize = (16 + Math.random() * 20) + 'px';
      wrapper.style.animationDuration = (5 + Math.random() * 5) + 's';
      wrapper.style.animationDelay = '-' + (Math.random() * 10) + 's';
      container.appendChild(wrapper);
    }
  }, []);
  return <div className="lp-rain-container" ref={containerRef} />;
}

export const LoginPage = () => {
  const [usuario, setUsuario] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [showWelcome, setShowWelcome] = useState(false);
  const [cooldown, setCooldown] = useState(0);
  const navigate = useNavigate();

  useEffect(() => {
    if (cooldown <= 0) return;
    const t = setTimeout(() => setCooldown(c => c - 1), 1000);
    return () => clearTimeout(t);
  }, [cooldown]);

  const handleLogin = async (e) => {
    e.preventDefault();
    if (cooldown > 0) return;
    setError('');
    setLoading(true);
    try {
      const res = await axios.post(`${API_BASE_URL}/api/auth/login`, { usuario, password });
      localStorage.setItem('token', res.data.token);
      localStorage.setItem('adminUser', usuario);
      setShowWelcome(true);
      setTimeout(() => {
        navigate('/panel-operaciones-privado');
      }, 2500);
    } catch (err) {
      console.error(err);
      if (err.response?.status === 429) {
        setCooldown(err.response.data?.retryAfter || 10);
      }
      setError(err.response?.data?.message || 'Error de conexión. Asegurate de tener el backend encendido.');
      setLoading(false);
    }
  };

  return (
    <div className="lp-root">
      {/* Fondo animado siempre visible */}
      <div className="lp-bg-pattern" />
      <EmojiRain />

      {/* ══ PANTALLA DE BIENVENIDA ══ */}
      {showWelcome && (
        <div className="lp-welcome-splash">
          <div className="lp-welcome-card">
            <div className="lp-welcome-dots">
              <span className="lp-dot lp-dot-red" />
              <span className="lp-dot lp-dot-yellow" />
              <span className="lp-dot lp-dot-green" />
            </div>
            <div className="lp-welcome-paws">🐾</div>
            <h2 className="lp-welcome-title">Bienvenida</h2>
            <h1 className="lp-welcome-name">Oriana ✨</h1>
            <p className="lp-welcome-sub">Cargando tu panel de administración...</p>
            <div className="lp-welcome-loader">
              <div className="lp-loader-bar" />
            </div>
            <div className="lp-welcome-footer">
              <span>ฅ^•ﻌ•^ฅ</span>
              <span>Purrfect Print Design</span>
              <span>ฅ^•ﻌ•^ฅ</span>
            </div>
          </div>
        </div>
      )}

      {/* ══ FORMULARIO DE LOGIN ══ */}
      {!showWelcome && (
        <>
          {/* Botón volver */}
          <button className="lp-back-btn" onClick={() => navigate('/')}>
            <ArrowLeft size={16} />
            Volver a la tienda
          </button>

          {/* Kawaii window */}
          <main className="lp-main">
            <div className="lp-window">

              {/* Header decorativo */}
              <div className="lp-window-dots">
                <span className="lp-dot lp-dot-red" />
                <span className="lp-dot lp-dot-yellow" />
                <span className="lp-dot lp-dot-green" />
              </div>

              {/* Logo + título */}
              <div className="lp-header">
                <img src={`${import.meta.env.BASE_URL}logo-kawaii.webp`} alt="Purrfect Print Logo" className="lp-logo" />
                <h1 className="lp-title">
                  Purrfect<span className="lp-title-accent">Print</span>
                </h1>
                <div className="lp-tag">PANEL ADMIN 🔐</div>
                <p className="lp-subtitle">Ingresá tus credenciales para gestionar la tienda ✨</p>
              </div>

              {/* Error */}
              {error && (
                <div className="lp-error">
                  <span>⚠️</span>
                  {error}
                </div>
              )}

              {/* Form */}
              <form onSubmit={handleLogin} className="lp-form">

                <div className="lp-field">
                  <label className="lp-label">👤 Usuario</label>
                  <div className="lp-input-wrap">
                    <User size={16} className="lp-input-icon" />
                    <input
                      type="text"
                      required
                      value={usuario}
                      onChange={e => setUsuario(e.target.value)}
                      placeholder="admin"
                      className="lp-input"
                    />
                  </div>
                </div>

                <div className="lp-field">
                  <label className="lp-label">🔑 Contraseña</label>
                  <div className="lp-input-wrap">
                    <KeyRound size={16} className="lp-input-icon" />
                    <input
                      type="password"
                      required
                      value={password}
                      onChange={e => setPassword(e.target.value)}
                      placeholder="••••••"
                      className="lp-input"
                    />
                  </div>
                </div>

                <button type="submit" disabled={loading || cooldown > 0} className="lp-submit">
                  {cooldown > 0 ? `⏳ Esperá ${cooldown}s` : loading ? '✨ Autenticando...' : '🐾 Iniciar Sesión'}
                </button>
              </form>

              {/* Footer */}
              <div className="lp-footer">
                <span>ฅ^•ﻌ•^ฅ</span>
                <span>Purrfect Print Design</span>
                <span>ฅ^•ﻌ•^ฅ</span>
              </div>

            </div>
          </main>
        </>
      )}

      <style>{`
        /* ══════════════════════════════════════════
           LOGIN PAGE — Tema kawaii
        ══════════════════════════════════════════ */
        .lp-root {
          min-height: 100vh;
          font-family: 'Outfit', sans-serif;
          background: linear-gradient(135deg, #FFDDEE 0%, #E2D9F3 100%);
          color: #4A3F6B;
          display: flex;
          flex-direction: column;
          align-items: center;
          justify-content: center;
          overflow-x: hidden;
          position: relative;
          padding: 40px 20px;
        }

        /* Dimmer */
        .lp-root::before {
          content: '';
          position: fixed;
          inset: 0;
          background: rgba(74, 63, 107, 0.2);
          z-index: 0;
          pointer-events: none;
        }

        /* Background dots */
        .lp-bg-pattern {
          position: fixed;
          top: -50%; left: -50%;
          width: 200%; height: 200%;
          background-image:
            radial-gradient(#B8A9D9 2px, transparent 2px),
            radial-gradient(#FFB7D5 1px, transparent 1px);
          background-size: 50px 50px, 30px 30px;
          background-position: 0 0, 25px 25px;
          opacity: 0.18;
          z-index: 0;
          animation: lpBgMove 60s linear infinite;
          pointer-events: none;
        }
        @keyframes lpBgMove {
          from { transform: translate(0,0); }
          to   { transform: translate(50px,50px); }
        }

        /* Emoji rain */
        .lp-rain-container {
          position: fixed;
          inset: 0;
          pointer-events: none;
          z-index: 1;
          overflow: hidden;
        }
        .lp-rain-emoji {
          position: absolute;
          width: 40px; height: 40px;
          user-select: none;
          animation: lpRainDiag linear infinite;
          display: flex; align-items: center; justify-content: center;
        }
        .lp-emoji-char {
          filter: drop-shadow(2px 2px 0px rgba(74,63,107,.2));
          animation: lpEmojiRot 4s linear infinite;
        }
        .lp-rain-emoji::after {
          content: '';
          position: absolute;
          top: 50%; left: 50%;
          width: 8em; height: 1.5em;
          background: linear-gradient(to right, rgba(255,255,255,1) 0%, #FFB7D5 30%, transparent 100%);
          clip-path: polygon(0% 50%, 100% 0%, 100% 100%);
          transform: translateY(-50%) rotate(225deg);
          transform-origin: left center;
          filter: blur(2px);
          opacity: 0.6;
          pointer-events: none;
          z-index: -1;
        }
        @keyframes lpEmojiRot { from{transform:rotate(0deg)} to{transform:rotate(360deg)} }
        @keyframes lpRainDiag {
          0%   { transform:translate(-10vw,-10vh); opacity:0; }
          10%  { opacity:1; }
          90%  { opacity:1; }
          100% { transform:translate(110vw,110vh); opacity:0; }
        }

        /* Back button */
        .lp-back-btn {
          position: fixed;
          top: 18px; left: 20px;
          z-index: 300;
          display: flex; align-items: center; gap: 6px;
          background: rgba(255,255,255,0.6);
          backdrop-filter: blur(8px);
          border: 2px solid #4A3F6B;
          border-radius: 20px;
          padding: 6px 16px;
          font-family: 'Outfit', sans-serif;
          font-size: 0.85rem;
          font-weight: 600;
          color: #4A3F6B;
          cursor: pointer;
          transition: all 0.2s;
          box-shadow: 3px 3px 0px #4A3F6B;
        }
        .lp-back-btn:hover {
          background: #FFB7D5;
          transform: translate(-1px,-1px);
          box-shadow: 4px 4px 0px #4A3F6B;
        }

        /* Main */
        .lp-main {
          position: relative;
          z-index: 2;
          width: 100%;
          max-width: 440px;
        }

        /* Kawaii window */
        .lp-window {
          background: linear-gradient(to bottom, #FFB9D9, #F5D3E8);
          border: 3px solid #4A3F6B;
          border-radius: 40px;
          padding: 30px;
          box-shadow: 10px 10px 0px #4A3F6B;
          animation: lpFadeUp 0.5s ease;
        }
        @keyframes lpFadeUp {
          from { opacity:0; transform:translateY(24px); }
          to   { opacity:1; transform:translateY(0); }
        }

        /* Window dots (decorativos) */
        .lp-window-dots {
          display: flex;
          gap: 6px;
          margin-bottom: 20px;
        }
        .lp-dot {
          width: 12px; height: 12px;
          border-radius: 50%;
          border: 2px solid #4A3F6B;
        }
        .lp-dot-red    { background: #FF69B4; }
        .lp-dot-yellow { background: #FFE080; }
        .lp-dot-green  { background: #90EE90; }

        /* Header */
        .lp-header {
          display: flex;
          flex-direction: column;
          align-items: center;
          text-align: center;
          margin-bottom: 24px;
        }
        .lp-logo {
          width: 80px; height: 80px;
          object-fit: contain;
          margin-bottom: 10px;
          filter: drop-shadow(2px 2px 0px rgba(74,63,107,.15));
        }
        .lp-title {
          font-family: 'Quicksand', sans-serif;
          font-size: 2rem;
          font-weight: 800;
          color: #4A3F6B;
          letter-spacing: -0.5px;
          text-shadow: 1px 1px 0px rgba(255,255,255,0.8);
          margin: 0 0 8px 0;
        }
        .lp-title-accent {
          color: #FF69B4;
          text-shadow: 1px 1px 0px #4A3F6B;
        }
        .lp-tag {
          background: white;
          border: 2px solid #4A3F6B;
          padding: 4px 16px;
          border-radius: 15px;
          font-weight: 800;
          font-size: 13px;
          color: #4A3F6B;
          margin-bottom: 10px;
          box-shadow: 3px 3px 0px #4A3F6B;
        }
        .lp-subtitle {
          font-size: 0.88rem;
          color: #4A3F6B;
          opacity: 0.8;
          margin: 0;
        }

        /* Error */
        .lp-error {
          display: flex;
          align-items: center;
          gap: 8px;
          background: rgba(255,255,255,0.6);
          border: 2px dashed #FF69B4;
          border-radius: 15px;
          padding: 12px 16px;
          font-size: 0.85rem;
          font-weight: 600;
          color: #9b1c4a;
          margin-bottom: 18px;
          animation: lpShake 0.3s ease;
        }
        @keyframes lpShake {
          0%,100% { transform:translateX(0); }
          25%      { transform:translateX(-6px); }
          75%      { transform:translateX(6px); }
        }

        /* Form */
        .lp-form {
          display: flex;
          flex-direction: column;
          gap: 16px;
        }
        .lp-field {
          display: flex;
          flex-direction: column;
          gap: 6px;
        }
        .lp-label {
          font-family: 'Quicksand', sans-serif;
          font-size: 0.88rem;
          font-weight: 700;
          color: #4A3F6B;
        }
        .lp-input-wrap {
          position: relative;
          display: flex;
          align-items: center;
        }
        .lp-input-icon {
          position: absolute;
          left: 14px;
          color: #4A3F6B;
          opacity: 0.6;
          pointer-events: none;
        }
        .lp-input {
          width: 100%;
          padding: 12px 14px 12px 42px;
          background: rgba(255,255,255,0.75);
          border: 2px solid #4A3F6B;
          border-radius: 20px;
          font-family: 'Outfit', sans-serif;
          font-size: 0.95rem;
          font-weight: 500;
          color: #4A3F6B;
          outline: none;
          box-shadow: 3px 3px 0px #4A3F6B;
          transition: all 0.2s;
        }
        .lp-input::placeholder { color: rgba(74,63,107,0.4); }
        .lp-input:focus {
          background: rgba(255,255,255,0.95);
          box-shadow: 4px 4px 0px #4A3F6B;
        }

        /* Submit button */
        .lp-submit {
          margin-top: 8px;
          padding: 14px;
          background: #4A3F6B;
          color: white;
          border: 2px solid #4A3F6B;
          border-radius: 20px;
          font-family: 'Quicksand', sans-serif;
          font-size: 1rem;
          font-weight: 800;
          cursor: pointer;
          box-shadow: 4px 4px 0px rgba(74,63,107,0.4);
          transition: all 0.2s;
          letter-spacing: 0.3px;
        }
        .lp-submit:hover:not(:disabled) {
          background: #FF69B4;
          border-color: #4A3F6B;
          transform: translate(-1px,-1px);
          box-shadow: 5px 5px 0px rgba(74,63,107,0.4);
        }
        .lp-submit:active:not(:disabled) { transform: scale(0.98); }
        .lp-submit:disabled {
          opacity: 0.65;
          cursor: not-allowed;
        }

        /* Footer */
        .lp-footer {
          display: flex;
          justify-content: space-between;
          align-items: center;
          margin-top: 24px;
          font-size: 0.78rem;
          font-weight: 700;
          color: #4A3F6B;
          opacity: 0.7;
        }

        /* ══════════════════════════════════════════
           WELCOME SPLASH — Pantalla de bienvenida
        ══════════════════════════════════════════ */
        .lp-welcome-splash {
          position: relative;
          z-index: 10;
          display: flex;
          align-items: center;
          justify-content: center;
          width: 100%;
          animation: lpFadeUp 0.4s ease;
        }

        .lp-welcome-card {
          background: linear-gradient(135deg, #FFB9D9, #E2D9F3, #FFB9D9);
          background-size: 200% 200%;
          animation: lpGradientShift 3s ease infinite, lpFadeUp 0.5s ease;
          border: 3px solid #4A3F6B;
          border-radius: 40px;
          padding: 40px 50px;
          box-shadow: 10px 10px 0px #4A3F6B;
          text-align: center;
          max-width: 420px;
          width: 100%;
        }
        @keyframes lpGradientShift {
          0%   { background-position: 0% 50%; }
          50%  { background-position: 100% 50%; }
          100% { background-position: 0% 50%; }
        }

        .lp-welcome-dots {
          display: flex;
          gap: 6px;
          margin-bottom: 24px;
        }

        .lp-welcome-paws {
          font-size: 3.5rem;
          margin-bottom: 12px;
          animation: lpBounce 1s ease infinite;
          display: block;
        }
        @keyframes lpBounce {
          0%, 100% { transform: translateY(0) rotate(-5deg); }
          50%       { transform: translateY(-10px) rotate(5deg); }
        }

        .lp-welcome-title {
          font-family: 'Quicksand', sans-serif;
          font-size: 1.3rem;
          font-weight: 700;
          color: #4A3F6B;
          margin: 0 0 4px 0;
          opacity: 0.85;
          letter-spacing: 1px;
          text-transform: uppercase;
        }

        .lp-welcome-name {
          font-family: 'Quicksand', sans-serif;
          font-size: 3rem;
          font-weight: 800;
          color: #4A3F6B;
          margin: 0 0 16px 0;
          text-shadow:
            2px 2px 0px rgba(255,255,255,0.8),
            3px 3px 0px rgba(255, 105, 180, 0.4);
          animation: lpNamePulse 1.5s ease infinite;
        }
        @keyframes lpNamePulse {
          0%, 100% { transform: scale(1); }
          50%       { transform: scale(1.04); }
        }

        .lp-welcome-sub {
          font-size: 0.88rem;
          color: #4A3F6B;
          opacity: 0.75;
          margin: 0 0 20px 0;
          font-weight: 500;
        }

        /* Barra de progreso animada */
        .lp-welcome-loader {
          width: 100%;
          height: 8px;
          background: rgba(255,255,255,0.5);
          border-radius: 10px;
          border: 2px solid #4A3F6B;
          overflow: hidden;
          margin-bottom: 24px;
        }
        .lp-loader-bar {
          height: 100%;
          background: linear-gradient(to right, #FF69B4, #B8A9D9, #FF69B4);
          background-size: 200% 100%;
          border-radius: 10px;
          animation: lpLoadBar 2.5s ease forwards, lpShimmer 1s linear infinite;
        }
        @keyframes lpLoadBar {
          from { width: 0%; }
          to   { width: 100%; }
        }
        @keyframes lpShimmer {
          from { background-position: 200% 0; }
          to   { background-position: -200% 0; }
        }

        .lp-welcome-footer {
          display: flex;
          justify-content: space-between;
          align-items: center;
          font-size: 0.78rem;
          font-weight: 700;
          color: #4A3F6B;
          opacity: 0.7;
        }
      `}</style>
    </div>
  );
};

