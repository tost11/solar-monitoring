import {resolveShareLink, validateViewToken} from "./SolarSystemAPI";
import {findViewTokenBySecret, setViewToken} from "./viewTokens";

export interface ShareAccessResult {
  ok: boolean;
  systemId?: string;
}

export async function activateShareAccess(systemId: string, secret: string): Promise<ShareAccessResult> {
  const existing = findViewTokenBySecret(systemId, secret);
  if (existing) {
    try {
      const v = await validateViewToken(systemId, existing.password);
      if (v.valid) {
        return {ok: true, systemId: systemId};
      }
    } catch (_ex) {
      // fall through to resolve below
    }
  }

  try {
    const res = await resolveShareLink(systemId, secret);
    if (res.valid && res.password) {
      const id = res.systemId || systemId;
      setViewToken(id, res.password, res.expiresAt, secret);
      return {ok: true, systemId: id};
    }
  } catch (_ex) {
    // fall through to failure below
  }

  return {ok: false};
}
