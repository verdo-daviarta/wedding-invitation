'use client';

import { useEffect, useRef, useState, type SyntheticEvent } from 'react';
import { GuestCountSelect } from './guest-count-select';
import styles from '../../styles/invitation.module.css';
import type { RsvpGuest } from './rsvp-section';
import {
  attendanceOptions,
  parseRsvpName,
  rsvpNameLimit,
  type Attendance,
  type RsvpResponse,
} from './rsvp-response';

export function RsvpForm({ guest }: { guest: RsvpGuest }) {
  const { code, available } = guest;
  const [name, setName] = useState(guest.name ?? '');
  const [attendance, setAttendance] = useState<Attendance | ''>('');
  const [guestCount, setGuestCount] = useState('');
  const [note, setNote] = useState('');
  const [confirmation, setConfirmation] = useState<RsvpResponse>();
  const [isLoading, setIsLoading] = useState(Boolean(available && code));
  const [loadFailed, setLoadFailed] = useState(false);
  const [error, setError] = useState('');
  const [isSaving, setIsSaving] = useState(false);
  const nameInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (!available || !code) return;
    const request = new AbortController();
    const url = `/api/rsvp?i=${encodeURIComponent(code)}`;

    async function loadResponse() {
      try {
        const result = await fetch(url, {
          cache: 'no-store',
          signal: AbortSignal.any([
            request.signal,
            AbortSignal.timeout(12_000),
          ]),
        });
        if (!result.ok) throw new Error('RSVP lookup failed');
        const { response } = (await result.json()) as {
          response: RsvpResponse | null;
        };
        if (request.signal.aborted || !response) return;
        setAttendance(response.attendance);
        setGuestCount(
          response.guestCount > 0 ? String(response.guestCount) : '',
        );
        setNote(response.note);
        setConfirmation(response);
      } catch {
        if (!request.signal.aborted) setLoadFailed(true);
      } finally {
        if (!request.signal.aborted) setIsLoading(false);
      }
    }

    void loadResponse();
    return () => request.abort();
  }, [available, code]);

  const handleSubmit = async (event: SyntheticEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (isLoading || isSaving || !available) return;

    const submittedName = code ? guest.name : parseRsvpName(name);
    if (submittedName === undefined) {
      setError('Isi nama Anda (maksimal 100 karakter).');
      nameInputRef.current?.focus();
      return;
    }
    if (!attendance) {
      setError('Silakan pilih status kehadiran Anda.');
      event.currentTarget
        .querySelector<HTMLInputElement>('[name="attendance"]')
        ?.focus();
      return;
    }
    if (attendance === 'Hadir' && !guestCount) {
      setError('Pilih jumlah tamu.');
      event.currentTarget
        .querySelector<HTMLButtonElement>('#guest-count-trigger')
        ?.focus();
      return;
    }
    if (!note.trim()) {
      setError('Isi catatan Anda.');
      event.currentTarget
        .querySelector<HTMLTextAreaElement>('[name="note"]')
        ?.focus();
      return;
    }

    setError('');
    setIsSaving(true);
    try {
      const response = await fetch('/api/rsvp', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          code,
          name: code ? undefined : submittedName,
          attendance,
          guestCount: Number(guestCount),
          note,
        }),
      });
      if (!response.ok) {
        const result = (await response.json()) as { error: string };
        setError(result.error);
        return;
      }
      setName(submittedName);
      setConfirmation((await response.json()) as RsvpResponse);
    } catch {
      setError('Jawaban belum berhasil disimpan. Silakan coba lagi.');
    } finally {
      setIsSaving(false);
    }
  };

  if (isLoading) {
    return (
      <output className={styles.formCard}>
        Memuat jawaban RSVP {guest.name}…
      </output>
    );
  }

  if (confirmation) {
    return (
      <div
        className={`${styles.formCard} ${styles.rsvpSuccess}`}
        aria-live="polite"
      >
        <span className={styles.successMark} aria-hidden="true">
          ✓
        </span>
        <p className={styles.successEyebrow}>Jawaban tersimpan</p>
        <h3
          tabIndex={-1}
          ref={(element) => {
            element?.focus({ preventScroll: true });
          }}
        >
          Terima kasih, {name}
        </h3>
        <p>
          Status kehadiran: <strong>{confirmation.attendance}</strong>
        </p>
        {confirmation.guestCount > 0 && (
          <p>Jumlah tamu: {confirmation.guestCount} orang</p>
        )}
        {confirmation.note && <p>Catatan: {confirmation.note}</p>}
        {code && (
          <button
            className={styles.editResponseButton}
            onClick={() => {
              setConfirmation(undefined);
              window.requestAnimationFrame(() =>
                nameInputRef.current?.focus({ preventScroll: true }),
              );
            }}
            type="button"
          >
            Ubah Jawaban
          </button>
        )}
      </div>
    );
  }

  const nameInvalid = Boolean(
    error && !code && parseRsvpName(name) === undefined,
  );
  return (
    <form className={styles.formCard} onSubmit={handleSubmit} noValidate>
      <label className={styles.formField}>
        <span className={styles.fieldLabel}>
          Nama <b>*</b>
        </span>
        <input
          ref={nameInputRef}
          name="name"
          readOnly={Boolean(code) || isSaving}
          required={!code}
          maxLength={code ? undefined : rsvpNameLimit}
          autoComplete={code ? undefined : 'name'}
          aria-invalid={nameInvalid}
          aria-describedby={nameInvalid ? 'rsvp-error' : undefined}
          onChange={(event) => setName(event.target.value)}
          type="text"
          value={code ? guest.name : name}
        />
      </label>

      <fieldset
        className={styles.attendanceGroup}
        aria-describedby={error && !attendance ? 'rsvp-error' : undefined}
      >
        <legend className={styles.fieldLabel}>
          Konfirmasi kehadiran <b>*</b>
        </legend>
        <div className={styles.attendanceOptions}>
          {attendanceOptions.map((option) => (
            <label className={styles.attendanceOption} key={option}>
              <input
                checked={attendance === option}
                name="attendance"
                onChange={() => {
                  setAttendance(option);
                }}
                required
                type="radio"
                value={option}
              />
              <span>{option}</span>
            </label>
          ))}
        </div>
      </fieldset>

      {attendance === 'Hadir' && (
        <div className={`${styles.formField} ${styles.guestField}`}>
          <span className={styles.fieldLabel} id="guest-count-label">
            Jumlah tamu <b>*</b>
          </span>
          <GuestCountSelect value={guestCount} onChange={setGuestCount} />
          <span className={styles.guestNote}>
            <span aria-hidden="true">i</span>
            Lebih dari 2 orang? Silakan hubungi contact person yang tersedia.
          </span>
        </div>
      )}

      <label className={styles.formField}>
        <span className={styles.fieldLabel}>
          Catatan <b>*</b>
        </span>
        <textarea
          name="note"
          required
          maxLength={500}
          value={note}
          onChange={(event) => setNote(event.target.value)}
          placeholder="Tulis “Tidak ada” jika tidak ada catatan."
          rows={3}
        />
      </label>

      {error && (
        <p className={styles.formError} id="rsvp-error" role="alert">
          {error}
        </p>
      )}

      {!available && (
        <p className={styles.formNotice}>Penyimpanan RSVP belum tersedia.</p>
      )}
      {loadFailed && (
        <p className={styles.formNotice}>
          Jawaban sebelumnya belum bisa dimuat.
        </p>
      )}

      <button
        className={styles.submitButton}
        type="submit"
        disabled={isSaving || !available}
      >
        {isSaving ? 'Menyimpan…' : 'Kirim Konfirmasi'}
      </button>
    </form>
  );
}
