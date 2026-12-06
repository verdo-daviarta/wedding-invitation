import { resolveInvitation } from '@/features/cover/guest-name';
import {
  parseRsvpName,
  parseRsvpResponse,
} from '@/features/invitation/sections/07-rsvp/rsvp-response';
import {
  appendGeneralRsvp,
  isGeneralRsvpConfigured,
  isRsvpStorageConfigured,
  readRsvp,
  saveRsvp,
} from '@/features/invitation/sections/07-rsvp/rsvp-sheets';

export const dynamic = 'force-dynamic';

export async function GET(request: Request) {
  const codes = new URL(request.url).searchParams.getAll('i');
  const invitation = resolveInvitation(
    codes.length === 1 ? codes[0] : undefined,
  );
  const headers = { 'Cache-Control': 'private, no-store' };
  if (
    invitation?.kind !== 'personal' ||
    invitation.rsvpMetadataId === undefined
  ) {
    return Response.json(
      { error: 'Buka kembali link undangan pribadi Anda.' },
      { status: 403, headers },
    );
  }
  if (!isRsvpStorageConfigured()) {
    return Response.json(
      { error: 'Jawaban sebelumnya belum bisa dimuat.' },
      { status: 503, headers },
    );
  }
  try {
    const response = await readRsvp(invitation.rsvpMetadataId);
    return Response.json({ response: response ?? null }, { headers });
  } catch {
    return Response.json(
      { error: 'Jawaban sebelumnya belum bisa dimuat.' },
      { status: 502, headers },
    );
  }
}

export async function POST(request: Request) {
  if (
    request.headers.get('content-type')?.split(';')[0] !== 'application/json'
  ) {
    return Response.json(
      { error: 'Format jawaban tidak valid.' },
      { status: 415 },
    );
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return Response.json(
      { error: 'Format jawaban tidak valid.' },
      { status: 400 },
    );
  }
  if (!body || typeof body !== 'object') {
    return Response.json(
      { error: 'Format jawaban tidak valid.' },
      { status: 400 },
    );
  }

  const { code, name: submittedName } = body as Record<string, unknown>;
  const invitation = resolveInvitation(
    typeof code === 'string' ? code : undefined,
  );
  if (
    !invitation ||
    (invitation.kind === 'personal' && invitation.rsvpMetadataId === undefined)
  ) {
    return Response.json(
      { error: 'Buka kembali tautan undangan yang Anda terima.' },
      { status: 403 },
    );
  }
  const isGeneral = invitation.kind === 'general';
  const name = isGeneral ? parseRsvpName(submittedName) : invitation.name;
  if (name === undefined) {
    return Response.json(
      { error: 'Isi nama Anda (maksimal 100 karakter).' },
      { status: 400 },
    );
  }
  const response = parseRsvpResponse(body);
  if (!response) {
    return Response.json(
      { error: 'Periksa kembali data konfirmasi Anda.' },
      { status: 400 },
    );
  }
  if (!response.note) {
    return Response.json({ error: 'Isi catatan Anda.' }, { status: 400 });
  }
  const available = isGeneral
    ? isGeneralRsvpConfigured()
    : isRsvpStorageConfigured();
  if (!available) {
    return Response.json(
      { error: 'Jawaban belum berhasil disimpan. Silakan coba lagi.' },
      { status: 503 },
    );
  }

  try {
    if (
      invitation.kind === 'personal' &&
      invitation.rsvpMetadataId !== undefined
    ) {
      await saveRsvp(invitation.rsvpMetadataId, name, response);
    } else {
      await appendGeneralRsvp(name, response);
    }
    return Response.json(response);
  } catch {
    return Response.json(
      { error: 'Jawaban belum berhasil disimpan. Silakan coba lagi.' },
      { status: 502 },
    );
  }
}
