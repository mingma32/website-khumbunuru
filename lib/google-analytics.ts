export const GA_ID = 'G-041DLEE65F';
export const CONSENT_KEY = 'khumbu-analytics-consent-v1';
export const CONSENT_MAX_AGE = 180 * 24 * 60 * 60 * 1000;

export function readConsent(storage: Pick<Storage, 'getItem'>, now = Date.now()): boolean | null {
  try {
    const saved = JSON.parse(storage.getItem(CONSENT_KEY) || 'null');
    if (typeof saved?.accepted === 'boolean' && typeof saved?.time === 'number'
      && saved.time <= now && now - saved.time < CONSENT_MAX_AGE) return saved.accepted;
  } catch { /* Unavailable or corrupt storage means no consent. */ }
  return null;
}

// No network request occurs until the consent UI mounts next/script.
export const GA_BOOTSTRAP = `
window.dataLayer = window.dataLayer || [];
window.gtag = window.gtag || function(){window.dataLayer.push(arguments);};
if (!window.__khumbuGAInitialized) {
  window.__khumbuGAInitialized = true;
  gtag('consent', 'default', {
    analytics_storage: 'denied', ad_storage: 'denied',
    ad_user_data: 'denied', ad_personalization: 'denied'
  });
  gtag('consent', 'update', {analytics_storage: 'granted'});
  gtag('js', new Date());
  gtag('config', '${GA_ID}', {
    allow_google_signals: false,
    allow_ad_personalization_signals: false,
    cookie_expires: 15552000
  });
}
`;

export function clearAnalyticsCookies() {
  // Remove this property's cookies at host and parent-domain scopes.
  const names = document.cookie.split(';').map(cookie => cookie.trim().split('=')[0])
    .filter(name => name === '_ga' || name === '_ga_041DLEE65F');
  const parts = location.hostname.split('.');
  for (const name of names) {
    document.cookie = `${name}=; Max-Age=0; path=/`;
    for (let i = 0; i < parts.length - 1; i++) {
      document.cookie = `${name}=; Max-Age=0; path=/; domain=${parts.slice(i).join('.')}`;
    }
  }
}
