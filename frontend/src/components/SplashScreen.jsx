import React, { useEffect, useRef, useState } from 'react';
import './SplashScreen.css';

// Generamos las estrellas UNA sola vez fuera del componente para no re-crearlas
const STARS = Array.from({ length: 30 }, (_, i) => ({
  id: i,
  top: Math.random() * 100,
  left: Math.random() * 100,
  delay: Math.random() * 4,
  size: Math.random() * 2.5 + 1.5,
  duration: Math.random() * 2 + 2,
}));

const SplashScreen = ({ onComplete }) => {
  const videoRef = useRef(null);
  const [isFadingOut, setIsFadingOut] = useState(false);
  const [isReady, setIsReady] = useState(false);

  const skip = () => {
    if (isFadingOut) return;
    setIsFadingOut(true);
    setTimeout(onComplete, 400);
  };

  useEffect(() => {
    const video = videoRef.current;
    if (!video) return;

    // Forzar play silencioso
    video.muted = true;
    video.playsInline = true;

    const doPlay = () => {
      const p = video.play();
      if (p !== undefined) p.catch(() => {});
    };

    const onCanPlay = () => {
      setIsReady(true);
      doPlay();
    };

    const onEnded = () => {
      setIsFadingOut(true);
      setTimeout(onComplete, 700);
    };

    // Si ya está listo, reproducir directamente
    if (video.readyState >= 3) {
      onCanPlay();
    } else {
      video.addEventListener('canplaythrough', onCanPlay, { once: true });
    }

    video.addEventListener('ended', onEnded, { once: true });

    // Fallback de seguridad: máximo 7s
    const fallback = setTimeout(() => {
      setIsFadingOut(true);
      setTimeout(onComplete, 700);
    }, 7000);

    return () => {
      video.removeEventListener('canplaythrough', onCanPlay);
      video.removeEventListener('ended', onEnded);
      clearTimeout(fallback);
    };
  }, [onComplete]);

  return (
    <div className={`splash-screen ${isFadingOut ? 'fade-out' : ''}`}>
      {/* Estrellas generadas una sola vez */}
      <div className="stars-container" aria-hidden="true">
        {STARS.map(s => (
          <div
            key={s.id}
            className="star"
            style={{
              top: `${s.top}%`,
              left: `${s.left}%`,
              width: `${s.size}px`,
              height: `${s.size}px`,
              animationDelay: `${s.delay}s`,
              animationDuration: `${s.duration}s`,
            }}
          />
        ))}
      </div>

      {/* Video con mix-blend-mode:screen para eliminar fondo sin usar Canvas ni JS de píxeles */}
      <div className={`splash-logo-wrap ${isReady ? 'visible' : ''}`}>
        <video
          ref={videoRef}
          muted
          playsInline
          preload="auto"
          className="splash-video"
        >
          {/* WebM VP9 con canal alpha (fondo transparente real) */}
          <source src={`${import.meta.env.BASE_URL}videos/intro.logo.webm`} type="video/webm" />
          <source src={`${import.meta.env.BASE_URL}videos/intro.logo.mp4`} type="video/mp4" />
        </video>
      </div>

      <button type="button" className="splash-skip" onClick={skip}>
        Saltar ›
      </button>
    </div>
  );
};

export default SplashScreen;
