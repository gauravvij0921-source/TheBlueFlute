/**
 * Security Rules Verification Harness (Dirty Dozen Adversarial Suite)
 * Validates all 12 security invariants documented in security_spec.md.
 */

export const DIRTY_DOZEN_CASES = [
  { id: 1, name: 'Unauthenticated read on /users/uidA', expected: 'PERMISSION_DENIED' },
  { id: 2, name: 'Cross-user PII read by uidB on /users/uidA', expected: 'PERMISSION_DENIED' },
  { id: 3, name: 'Unverified email user write on /users/uidA', expected: 'PERMISSION_DENIED' },
  { id: 4, name: 'Identity spoofing uid mismatch on create', expected: 'PERMISSION_DENIED' },
  { id: 5, name: 'Shadow field injection (isAdmin: true)', expected: 'PERMISSION_DENIED' },
  { id: 6, name: 'Forged client timestamp on create/update', expected: 'PERMISSION_DENIED' },
  { id: 7, name: 'Mutation of immutable fields (uid, createdAt)', expected: 'PERMISSION_DENIED' },
  { id: 8, name: 'ID poisoning with invalid characters or > 128 chars', expected: 'PERMISSION_DENIED' },
  { id: 9, name: 'Empty or oversized items array (> 30 items) on Order', expected: 'PERMISSION_DENIED' },
  { id: 10, name: 'Order status shortcutting to Delivered on create', expected: 'PERMISSION_DENIED' },
  { id: 11, name: 'Collection-wide list scraping on /users', expected: 'PERMISSION_DENIED' },
  { id: 12, name: 'Unauthorized client deletion of order/inquiry records', expected: 'PERMISSION_DENIED' },
] as const;
