export type UaInfo = {
  deviceType: "mobile" | "tablet" | "desktop";
  browser: string;
  os: string;
};

/** Lightweight user-agent parser — no dependency, good enough for analytics. */
export function parseUserAgent(ua: string): UaInfo {
  const s = ua.toLowerCase();

  let deviceType: UaInfo["deviceType"] = "desktop";
  if (/ipad|tablet|playbook|silk|(android(?!.*mobile))/.test(s)) {
    deviceType = "tablet";
  } else if (/mobi|iphone|ipod|android.*mobile|windows phone/.test(s)) {
    deviceType = "mobile";
  }

  let browser = "Other";
  if (/edg\//.test(s)) browser = "Edge";
  else if (/opr\/|opera/.test(s)) browser = "Opera";
  else if (/samsungbrowser/.test(s)) browser = "Samsung Internet";
  else if (/firefox\//.test(s)) browser = "Firefox";
  else if (/chrome\//.test(s)) browser = "Chrome";
  else if (/safari/.test(s) && /version\//.test(s)) browser = "Safari";

  let os = "Other";
  if (/windows nt/.test(s)) os = "Windows";
  else if (/android/.test(s)) os = "Android";
  else if (/iphone|ipad|ipod|ios/.test(s)) os = "iOS";
  else if (/mac os x|macintosh/.test(s)) os = "macOS";
  else if (/linux/.test(s)) os = "Linux";

  return { deviceType, browser, os };
}
