import type { Metadata } from 'next';
import { CoverPage } from '@/features/cover/cover-page';
import { resolveInvitation } from '@/features/cover/guest-name';

export const dynamic = 'force-dynamic';
export const metadata: Metadata = { robots: { index: false, follow: false } };

export default async function Page({
  params,
}: {
  params: Promise<{ code: string }>;
}) {
  const { code } = await params;
  return <CoverPage invitation={resolveInvitation(code)} invalidLink />;
}
