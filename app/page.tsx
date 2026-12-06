import { CoverPage } from '@/features/cover/cover-page';
import { resolveInvitation } from '@/features/cover/guest-name';

export const dynamic = 'force-dynamic';

export default async function Page({
  searchParams,
}: {
  searchParams: Promise<{ i?: string | string[] }>;
}) {
  const { i } = await searchParams;
  return (
    <CoverPage
      invitation={resolveInvitation(i)}
      invalidLink={i !== undefined}
    />
  );
}
