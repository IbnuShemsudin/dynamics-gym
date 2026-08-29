import test from 'node:test';
import assert from 'node:assert/strict';

import { normalizeNotificationPreferences } from '../src/services/notificationService.js';

test('normalizeNotificationPreferences applies defaults and keeps explicit values', () => {
  const normalized = normalizeNotificationPreferences({
    payment: false,
    membershipExpiry: true,
  });

  assert.equal(normalized.push, true);
  assert.equal(normalized.payment, false);
  assert.equal(normalized.membershipExpiry, true);
  assert.equal(normalized.attendance, false);
  assert.equal(normalized.training, true);
  assert.equal(normalized.announcements, true);
});
