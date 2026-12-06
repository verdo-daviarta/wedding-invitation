import type { Metadata } from 'next';
import { CoverPage } from '@/features/cover/cover-page';
import { resolveInvitation } from '@/features/cover/guest-name';
import { InvitationPage } from '@/features/invitation/invitation-page';
import {
  isGeneralRsvpConfigured,
  isRsvpStorageConfigured,
} from '@/features/invitation/sections/07-rsvp/rsvp-sheets';

export const dynamic = 'force-dynamic';
export const metadata: Metadata = { robots: { index: false, follow: false } };

export default async function Page({
  searchParams,
}: {
  searchParams: Promise<{ i?: string | string[] }>;
}) {
  const { i } = await searchParams;
  const invitation = resolveInvitation(i);
  if (!invitation) return <CoverPage invalidLink={i !== undefined} />;

  if (invitation.kind === 'general') {
    return (
      <InvitationPage
        code={invitation.code}
        rsvp={{ code: invitation.code, available: isGeneralRsvpConfigured() }}
      />
    );
  }
  if (invitation.rsvpMetadataId === undefined)
    return (
      <InvitationPage code={invitation.code} guestName={invitation.name} />
    );

  return (
    <InvitationPage
      code={invitation.code}
      guestName={invitation.name}
      rsvp={{
        code: invitation.code,
        name: invitation.name,
        available: isRsvpStorageConfigured(),
      }}
    />
  );
}
