'use client';

import { ArrowUp, LoaderCircle, Volume2, VolumeX } from 'lucide-react';
import { useEffect, useState } from 'react';
import { scrollToSection } from '../lib/scroll-to-section';
import { useMusic } from '../music/music-provider';
import styles from './floating-controls.module.css';

function BackToTopButton() {
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const couple = document.getElementById('couple');
    if (!couple) return;

    const updateVisibility = () => {
      setVisible(couple.getBoundingClientRect().top < window.innerHeight);
    };

    updateVisibility();
    window.addEventListener('scroll', updateVisibility, { passive: true });
    window.addEventListener('resize', updateVisibility);
    return () => {
      window.removeEventListener('scroll', updateVisibility);
      window.removeEventListener('resize', updateVisibility);
    };
  }, []);

  if (!visible) return null;

  return (
    <button
      className={styles.button}
      type="button"
      aria-label="Kembali ke atas"
      title="Kembali ke atas"
      onClick={() => scrollToSection('opening')}
    >
      <ArrowUp aria-hidden="true" size={18} />
    </button>
  );
}

export function FloatingControls({
  className = '',
  showBackToTop = false,
}: {
  className?: string;
  showBackToTop?: boolean;
}) {
  const { isPlaying, isMuted, isLoading, error, toggleMute } = useMusic();
  const soundEnabled = !isMuted && (isPlaying || isLoading);

  const label = soundEnabled ? 'Matikan suara' : 'Aktifkan suara';

  return (
    <div className={`${styles.controls} ${className}`}>
      <div className={styles.buttons}>
        {showBackToTop && <BackToTopButton />}
        <button
          data-music-control
          className={styles.button}
          type="button"
          aria-label={label}
          aria-pressed={soundEnabled}
          aria-busy={isLoading}
          title={label}
          onClick={toggleMute}
        >
          {isLoading && !isMuted ? (
            <LoaderCircle
              className={styles.loading}
              size={18}
              aria-hidden="true"
            />
          ) : soundEnabled ? (
            <Volume2 size={18} aria-hidden="true" />
          ) : (
            <VolumeX size={18} aria-hidden="true" />
          )}
        </button>
      </div>
      <output className={error ? styles.error : undefined}>{error}</output>
    </div>
  );
}
