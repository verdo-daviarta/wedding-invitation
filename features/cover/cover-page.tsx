import {
  coupleDisplayName,
  invitation as wedding,
} from '../invitation/data/wedding';
import { FloatingControls } from '../invitation/components/floating-controls';
import styles from './cover.module.css';
import type { InvitationAccess } from './guest-name';
import { OpenInvitationLink } from './open-invitation-link';

function CoupleNames() {
  return (
    <h1
      className={styles['couple-names']}
      id="hero-title"
      aria-label={coupleDisplayName}
    >
      <span className={styles['first-name']}>{wedding.bride}</span>
      <span className={styles['ampersand']} aria-hidden="true">
        &amp;
      </span>
      <span className={styles['second-name']}>{wedding.groom}</span>
    </h1>
  );
}

function GuestGreeting({ guestName }: { guestName?: string }) {
  return (
    <div className={styles['guest-greeting']}>
      <p className={styles['salutation']}>Yth. Bapak/Ibu/Saudara/i</p>
      <p className={styles['guest-name']}>{guestName ?? 'Tamu Undangan'}</p>
      <p className={styles['invitation-message']}>
        Tanpa mengurangi rasa hormat,
        <br />
        kami mengundang anda untuk menghadiri acara pernikahan kami.
      </p>
    </div>
  );
}

export function CoverPage({
  invitation,
  invalidLink = false,
}: {
  invitation?: InvitationAccess;
  invalidLink?: boolean;
}) {
  return (
    <div className={styles.cover}>
      <main className={styles['invitation']}>
        <section
          className={
            invitation ? styles.hero : `${styles.hero} ${styles.welcome}`
          }
          aria-labelledby="hero-title"
        >
          <div className={styles['hero-heading']}>
            {invitation && (
              <>
                <div
                  className={styles['date-row']}
                  aria-label={`Tanggal ${wedding.date}/${wedding.year}`}
                >
                  <time dateTime={wedding.dateISO}>{wedding.date}</time>
                  <span>{wedding.year}</span>
                </div>
                <p className={styles['event-time']}>{wedding.time}</p>
              </>
            )}
            <p className={styles['eyebrow']}>The Wedding of</p>
            <CoupleNames />
          </div>

          {invitation ? (
            <div className={styles['hero-footer']}>
              <GuestGreeting
                guestName={
                  invitation.kind === 'personal' ? invitation.name : undefined
                }
              />
              <OpenInvitationLink
                className={styles['open-invitation']}
                href={`/undangan?i=${encodeURIComponent(invitation.code)}`}
              />
            </div>
          ) : (
            <p className={styles['welcome-message']}>
              {invalidLink
                ? 'Tautan undangan tidak valid. Silakan cek kembali tautan yang Anda terima.'
                : 'Silakan buka tautan undangan yang Anda terima untuk melihat detail acara.'}
            </p>
          )}
        </section>
        {invitation && <FloatingControls className={styles['cover-music']} />}
      </main>
    </div>
  );
}
