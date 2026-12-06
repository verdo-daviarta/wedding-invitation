'use client';

import { useEffect, useState, type SyntheticEvent } from 'react';
import { CircleCheck, Heart, Send } from 'lucide-react';
import styles from '../../styles/invitation.module.css';

import {
  MAX_NAME_LENGTH,
  MAX_WISH_LENGTH,
  sanitizeAlphanumeric,
  type Wish,
} from './wish-model';

type WishFeed = { submitted: boolean; latest: Wish[] };

const wishDate = new Intl.DateTimeFormat('id-ID', {
  dateStyle: 'medium',
  timeZone: 'Asia/Jakarta',
});

async function loadWishes(
  code: string,
  signal?: AbortSignal,
): Promise<WishFeed> {
  const response = await fetch('/api/wishes?i=' + encodeURIComponent(code), {
    signal,
  });
  if (!response.ok) throw new Error('Ucapan belum dapat dimuat.');
  return response.json();
}

export function WishesForm({
  code,
  guestName,
}: {
  code: string;
  guestName?: string;
}) {
  const [name, setName] = useState(guestName ?? '');
  const [message, setMessage] = useState('');
  const [likedWishIds, setLikedWishIds] = useState<Set<string>>(new Set());
  const [error, setError] = useState('');
  const [feed, setFeed] = useState<WishFeed>();
  const [loadFailed, setLoadFailed] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    const request = new AbortController();
    loadWishes(code, request.signal)
      .then(setFeed)
      .catch(() => {
        if (!request.signal.aborted) setLoadFailed(true);
      });
    return () => request.abort();
  }, [code]);

  const handleSubmit = async (event: SyntheticEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!feed || feed.submitted || submitting) return;
    if (!name.trim() || !message.trim()) {
      setError('Silakan lengkapi nama dan ucapan Anda.');
      return;
    }

    setError('');
    setSubmitting(true);
    try {
      const response = await fetch('/api/wishes', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ code, name, message }),
      });
      if (!response.ok) {
        const body = (await response.json()) as { error?: string };
        setError(body.error ?? 'Ucapan belum berhasil dikirim.');
        return;
      }
      setFeed({ ...feed, submitted: true });
      setMessage('');
      loadWishes(code)
        .then(setFeed)
        .catch(() => setLoadFailed(true));
    } catch {
      setError('Ucapan belum berhasil dikirim. Silakan coba lagi.');
    } finally {
      setSubmitting(false);
    }
  };

  const clearFeedback = () => {
    if (error) setError('');
  };

  const toggleLike = (wishId: string) => {
    setLikedWishIds((currentIds) => {
      const nextIds = new Set(currentIds);
      if (nextIds.has(wishId)) nextIds.delete(wishId);
      else nextIds.add(wishId);
      return nextIds;
    });
  };

  return (
    <div className={styles.wishesContent}>
      {feed?.submitted ? (
        <output className={`${styles.wishForm} ${styles.wishSubmitted}`}>
          <CircleCheck aria-hidden="true" size={28} />
          <div>
            <strong>Ucapan Anda sudah terkirim</strong>
          </div>
        </output>
      ) : (
        <form className={styles.wishForm} onSubmit={handleSubmit} noValidate>
          <label className={styles.wishField}>
            <span>
              Nama <b>*</b>
            </span>
            <input
              autoComplete="name"
              readOnly={guestName !== undefined || submitting}
              maxLength={MAX_NAME_LENGTH}
              aria-invalid={Boolean(error && !name.trim())}
              aria-describedby={error ? 'wish-error' : undefined}
              name="wishName"
              onChange={(event) => {
                setName(
                  sanitizeAlphanumeric(event.target.value, MAX_NAME_LENGTH),
                );
                clearFeedback();
              }}
              placeholder="Tuliskan nama Anda"
              required
              type="text"
              value={name}
            />
          </label>

          <label className={styles.wishField}>
            <span>
              Ucapan dan doa <b>*</b>
            </span>
            <textarea
              maxLength={MAX_WISH_LENGTH}
              readOnly={submitting}
              aria-invalid={Boolean(error && !message.trim())}
              aria-describedby={error ? 'wish-error' : undefined}
              name="wishMessage"
              onChange={(event) => {
                setMessage(
                  sanitizeAlphanumeric(event.target.value, MAX_WISH_LENGTH),
                );
                clearFeedback();
              }}
              placeholder="Tuliskan ucapan hangat untuk Intan & Verdo"
              required
              rows={4}
              value={message}
            />
            <small>
              {message.length}/{MAX_WISH_LENGTH}
            </small>
          </label>

          {error && (
            <p className={styles.wishError} id="wish-error" role="alert">
              {error}
            </p>
          )}

          <button
            className={styles.wishSubmitButton}
            type="submit"
            disabled={!feed || submitting}
          >
            {submitting ? 'Mengirim?' : 'Kirim Ucapan'}
          </button>
        </form>
      )}

      <div className={styles.latestWishes}>
        <div className={styles.latestWishesHeading}>
          <span>Ucapan Terbaru</span>
        </div>

        <div className={styles.wishList} aria-live="polite">
          {loadFailed && (
            <p>
              Ucapan belum dapat dimuat. Muat ulang halaman untuk mencoba lagi.
            </p>
          )}
          {feed?.latest.length === 0 && !loadFailed && <p>Belum ada ucapan.</p>}
          {feed?.latest.map((wish) => {
            const isLiked = likedWishIds.has(wish.id);

            return (
              <article key={wish.id}>
                <div className={styles.wishMeta}>
                  <div className={styles.wishAuthor}>
                    <span className={styles.wishAvatar} aria-hidden="true">
                      {wish.name.charAt(0).toUpperCase()}
                    </span>
                    <strong>{wish.name}</strong>
                  </div>
                  <time className={styles.wishTime} dateTime={wish.submittedAt}>
                    {wishDate.format(new Date(wish.submittedAt))}
                  </time>
                </div>
                <p>{wish.message}</p>
                <button
                  aria-label={
                    isLiked
                      ? `Batalkan like ucapan dari ${wish.name}`
                      : `Like ucapan dari ${wish.name}`
                  }
                  aria-pressed={isLiked}
                  className={styles.wishLikeButton}
                  data-liked={isLiked}
                  onClick={() => toggleLike(wish.id)}
                  type="button"
                >
                  <Heart aria-hidden="true" size={14} />
                </button>
              </article>
            );
          })}
        </div>
      </div>
    </div>
  );
}
