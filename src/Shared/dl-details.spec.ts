import { extractDlDetails, ownerForDisplay } from './dl-details';

describe('ownerForDisplay', () => {
  const name = 'AKASH GOWDA /EXT/IT/ICICILOMBARD/BLR';

  it('drops any domain from the ID in brackets', () => {
    expect(ownerForDisplay(`${name} (ILOM35124@ilgicltd.com)`)).toBe(`${name} (ILOM35124)`);
    expect(ownerForDisplay(`${name} (ILOM35124@somedomain.co.in)`)).toBe(`${name} (ILOM35124)`);
  });

  it('leaves a plain ID (OnPrem) exactly as the API sent it', () => {
    expect(ownerForDisplay(`${name} (ILOM35124)`)).toBe(`${name} (ILOM35124)`);
  });

  it('handles several owners', () => {
    expect(ownerForDisplay('A, B (ILOM1@ilgicltd.com, ILOM2)')).toBe('A, B (ILOM1, ILOM2)');
  });

  it('leaves text without brackets unchanged', () => {
    expect(ownerForDisplay('No Owner Assigned')).toBe('No Owner Assigned');
    expect(ownerForDisplay(null)).toBe('');
  });
});

describe('extractDlDetails', () => {
  const owner = 'AKASH GOWDA /EXT/IT/ICICILOMBARD/BLR (ILOM35124)';

  it('reads the GroupMembership envelope { success, data }', () => {
    expect(extractDlDetails({ success: true, message: null, data: { dlName: 'TEST-DL-CRUD-', dlOwner: owner } }))
      .toEqual({ dlName: 'TEST-DL-CRUD-', dlOwner: owner });
  });

  it('reads the RightsManagement bare object (no envelope)', () => {
    expect(extractDlDetails({ dlName: 'TEST-DL-CRUD-', dlOwner: owner, action: null, empIds: null }))
      .toEqual({ dlName: 'TEST-DL-CRUD-', dlOwner: owner });
  });

  it('accepts PascalCase keys', () => {
    expect(extractDlDetails({ Data: { DLName: 'X-DL', DLOwner: 'Owner' } })).toEqual({ dlName: 'X-DL', dlOwner: 'Owner' });
  });

  it('keeps an empty owner as "" so the UI can show a placeholder', () => {
    expect(extractDlDetails({ dlName: 'X-DL', dlOwner: null })).toEqual({ dlName: 'X-DL', dlOwner: '' });
  });

  it('returns null when there is no DL name', () => {
    expect(extractDlDetails(null)).toBeNull();
    expect(extractDlDetails({ success: true, data: null })).toBeNull();
    expect(extractDlDetails({ success: false, message: 'x' })).toBeNull();
    expect(extractDlDetails({ dlName: '  ' })).toBeNull();
  });
});
