export interface DlDetails {
  dlName: string;
  dlOwner: string;
}

/**
 * Reads DL details from a "get DL" API response, whatever its shape:
 *  - GroupMembership:  { success, message, data: { dlName, dlOwner, ... } }
 *  - RightsManagement: { dlName, dlOwner, ... }   (no envelope)
 * PascalCase keys (DLName / DLOwner) are accepted too.
 * Returns null when the response carries no DL name.
 */
export function extractDlDetails(res: any): DlDetails | null {
  if (!res || typeof res !== 'object') {
    return null;
  }
  const hasEnvelope = 'data' in res || 'Data' in res;
  const body = hasEnvelope ? (res.data ?? res.Data) : res;
  if (!body || typeof body !== 'object') {
    return null;
  }

  const dlName = String(body.dlName ?? body.DLName ?? body.dlname ?? '').trim();
  if (!dlName) {
    return null;
  }
  const dlOwner = String(body.dlOwner ?? body.DLOwner ?? body.dlowner ?? '').trim();
  return { dlName, dlOwner };
}

/**
 * DL Owner text for display only: drops any mail domain from the IDs in the
 * trailing brackets, so the screen shows the plain ID.
 *   "AKASH GOWDA /EXT/IT/ICICILOMBARD/BLR (ILOM35124@ilgicltd.com)"
 *     → "AKASH GOWDA /EXT/IT/ICICILOMBARD/BLR (ILOM35124)"
 *   "A, B (ILOM1@x.com, ILOM2)" → "A, B (ILOM1, ILOM2)"
 * The value sent to the API is not changed; the API resolves the owner and
 * always mails {ID}@ its configured domain.
 */
export function ownerForDisplay(owner: string | null | undefined): string {
  const text = String(owner ?? '').trim();
  return text.replace(/\(([^()]*)\)\s*$/, (_m, ids: string) => {
    const plain = ids
      .split(',')
      .map((id) => id.trim().split('@')[0].trim())
      .filter((id) => id.length > 0)
      .join(', ');
    return `(${plain})`;
  });
}

/** Shown in the DL Owner cell when the API returns no owner. */
export const NO_OWNER_TEXT = 'No owner assigned';
