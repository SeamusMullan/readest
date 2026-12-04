import { describe, expect, it, vi } from 'vitest';
import { jwtDecode } from 'jwt-decode';
import {
  PURCHASES_ENABLED,
  getDeviceLimit,
  isAbsOfflineAllowed,
  isAnkiAllowed,
  isCloudSyncAllowed,
  isCustomTTSAllowed,
  isCustomTranslatorAllowed,
  isEmailInPlan,
  isNearbyPairingAllowed,
  isTTSCacheAllowed,
  isTTSInPlan,
} from '@/utils/access';
import { FREE_PLAN_DEVICE_LIMIT } from '@/services/constants';

vi.mock('jwt-decode', () => ({ jwtDecode: vi.fn() }));

const freeToken = () => {
  (jwtDecode as unknown as ReturnType<typeof vi.fn>).mockReturnValue({ plan: 'free' });
  return 'token';
};

describe.skipIf(PURCHASES_ENABLED)('a build that sells nothing', () => {
  it('gives a free account every feature that runs on the device or its own keys', () => {
    expect(isCloudSyncAllowed('free', false)).toBe(true);
    expect(isTTSCacheAllowed('free', false)).toBe(true);
    expect(isAbsOfflineAllowed('free', false)).toBe(true);
    expect(isAnkiAllowed('free', false)).toBe(true);
    expect(isNearbyPairingAllowed('free', false)).toBe(true);
    expect(isCustomTranslatorAllowed(freeToken())).toBe(true);
    expect(isCustomTTSAllowed(freeToken())).toBe(true);
  });

  it('gives them to a signed-out reader too', () => {
    expect(isCustomTranslatorAllowed(null)).toBe(true);
    expect(isCustomTTSAllowed(undefined)).toBe(true);
  });

  it("leaves what Readest Cloud serves on the account's plan", () => {
    expect(isEmailInPlan('free', false)).toBe(false);
    expect(isTTSInPlan('free')).toBe(false);
    expect(getDeviceLimit(freeToken())).toBe(FREE_PLAN_DEVICE_LIMIT);
  });
});
