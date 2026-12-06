import { requestSpreadsheet } from '../07-rsvp/rsvp-sheets';

export const wishesSheetId = 1537802162;

type WishRow = {
  id: string;
  name: string;
  message: string;
  submittedAt: string;
};

type StoredWish = WishRow & { submissionId: string };
let cached: { until: number; result: Promise<StoredWish[]> } | undefined;

async function readWishes() {
  const result = await requestSpreadsheet<{ values?: string[][] }>(
    '/values/Ucapan!A2:F?valueRenderOption=UNFORMATTED_VALUE',
  );
  return (result.values ?? []).flatMap(
    ([name, message, , submittedAt, id, submissionId]) =>
      name && message && submittedAt && id && submissionId
        ? [{ name, message, submittedAt, id, submissionId }]
        : [],
  );
}

export async function getWishes(submissionId?: string) {
  if (!cached || cached.until <= Date.now()) {
    const result = readWishes().catch((error) => {
      if (cached?.result === result) cached = undefined;
      throw error;
    });
    cached = { until: Date.now() + 10_000, result };
  }
  const wishes = await cached.result;
  return {
    submitted: wishes.some((wish) => wish.submissionId === submissionId),
    latest: [...wishes]
      .sort((a, b) => b.submittedAt.localeCompare(a.submittedAt))
      .slice(0, 3)
      .map(({ id, name, message, submittedAt }) => ({
        id,
        name,
        message,
        submittedAt,
      })),
  };
}

export async function saveWish(
  wish: WishRow,
  submissionId: string,
  kind: 'personal' | 'general',
) {
  const rangeId = `wish_${submissionId}`;
  const values = [
    wish.name,
    wish.message,
    kind === 'personal' ? 'Personal' : 'Umum',
    wish.submittedAt,
    wish.id,
    submissionId,
  ];
  try {
    // A duplicate range ID rejects the whole batch, including the appended row.
    await requestSpreadsheet(':batchUpdate', {
      requests: [
        {
          addNamedRange: {
            namedRange: {
              namedRangeId: rangeId,
              name: rangeId,
              range: {
                sheetId: wishesSheetId,
                startRowIndex: 0,
                endRowIndex: 1,
                startColumnIndex: 0,
                endColumnIndex: 1,
              },
            },
          },
        },
        {
          appendCells: {
            sheetId: wishesSheetId,
            rows: [
              {
                values: values.map((stringValue) => ({
                  userEnteredValue: { stringValue },
                })),
              },
            ],
            fields: 'userEnteredValue',
          },
        },
      ],
    });
  } catch (error) {
    // Verify a duplicate or an ambiguous write timeout before reporting success.
    const wishes = await readWishes();
    if (!wishes.some((entry) => entry.submissionId === submissionId))
      throw error;
  } finally {
    cached = undefined;
  }
}
