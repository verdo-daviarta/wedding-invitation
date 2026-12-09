import { createHash, randomUUID } from 'node:crypto';
import {
  resolveInvitation,
  type InvitationAccess,
} from '@/features/cover/guest-name';
import {
  MAX_NAME_LENGTH,
  MAX_WISH_LENGTH,
  hasReadableText,
  sanitizeWishText,
  normalizeSubmittedText,
} from '@/features/invitation/sections/08-wishes/wish-model';
import {
  getWishes,
  saveWish,
} from '@/features/invitation/sections/08-wishes/wishes-sheets';

export const dynamic = 'force-dynamic';

const headers = { 'Cache-Control': 'private, no-store' };
const cookieName = 'wedding_wishes_browser';

function getBrowserId(request: Request) {
  const cookies = request.headers.get('cookie') ?? '';
  return cookies.match(
    /(?:^|;\s*)wedding_wishes_browser=([a-f0-9-]{36})(?:;|$)/,
  )?.[1];
}

function getSubmissionId(invitation: InvitationAccess, browserId?: string) {
  if (invitation.kind === 'general' && !browserId) return;
  const identity =
    invitation.kind === 'personal'
      ? invitation.code.length === 32
        ? invitation.code
        : Buffer.from(invitation.code, 'base64url').toString('hex')
      : browserId;
  return createHash('sha256')
    .update(`${invitation.kind}:${identity}`)
    .digest('hex');
}

function replyError(error: string, status: number) {
  return Response.json({ error }, { status, headers });
}

export async function GET(request: Request) {
  const url = new URL(request.url);
  const codes = url.searchParams.getAll('i');
  const invitation = resolveInvitation(
    codes.length === 1 ? codes[0] : undefined,
  );
  if (!invitation) return replyError('Buka kembali tautan undangan Anda.', 403);

  const existingBrowserId = getBrowserId(request);
  const browserId =
    invitation.kind === 'general'
      ? (existingBrowserId ?? randomUUID())
      : undefined;
  try {
    const wishes = await getWishes(getSubmissionId(invitation, browserId));
    const response = Response.json(wishes, { headers });
    if (browserId && !existingBrowserId) {
      const secure =
        url.protocol === 'https:' || process.env.NODE_ENV === 'production';
      response.headers.set(
        'Set-Cookie',
        `${cookieName}=${browserId}; Path=/api/wishes; Max-Age=31536000; HttpOnly; SameSite=Lax${secure ? '; Secure' : ''}`,
      );
    }
    return response;
  } catch {
    return replyError('Ucapan belum dapat dimuat. Silakan coba lagi.', 502);
  }
}

function parseText(value: unknown, limit: number) {
  if (typeof value !== 'string' || value.length > limit) return '';
  const text = normalizeSubmittedText(sanitizeWishText(value, limit));
  return hasReadableText(text) ? text : '';
}

export async function POST(request: Request) {
  if (
    request.headers.get('content-type')?.split(';')[0] !== 'application/json'
  ) {
    return replyError('Format ucapan tidak valid.', 415);
  }
  const body = (await request.json().catch(() => null)) as Record<
    string,
    unknown
  > | null;
  const invitation = resolveInvitation(
    typeof body?.code === 'string' ? body.code : undefined,
  );
  if (!invitation) return replyError('Buka kembali tautan undangan Anda.', 403);
  const submissionId = getSubmissionId(invitation, getBrowserId(request));
  if (!submissionId)
    return replyError('Muat ulang undangan untuk mengirim ucapan.', 400);

  const name =
    invitation.kind === 'personal'
      ? invitation.name
      : parseText(body?.name, MAX_NAME_LENGTH);
  const message = parseText(body?.message, MAX_WISH_LENGTH);
  if (!name || !message)
    return replyError('Isi nama dan ucapan (maksimal 150 karakter).', 400);

  try {
    await saveWish(
      {
        id: randomUUID(),
        name,
        message,
        submittedAt: new Date().toISOString(),
      },
      submissionId,
      invitation.kind,
    );
    return Response.json({ submitted: true }, { headers });
  } catch {
    return replyError('Ucapan belum berhasil dikirim. Silakan coba lagi.', 502);
  }
}
