'use client';

import { useState, useSyncExternalStore } from 'react';
import Script from 'next/script';
import { GA_ID, GA_BOOTSTRAP, CONSENT_KEY, readConsent, clearAnalyticsCookies } from '@/lib/google-analytics';

function subscribeConsent() {
  const sync = (event: StorageEvent) => {
    if (event.key === CONSENT_KEY || event.key === null) location.reload();
  };
  window.addEventListener('storage', sync);
  return () => window.removeEventListener('storage', sync);
}

function consentSnapshot() {
  try { return readConsent(localStorage); } catch { return null; }
}

export default function AnalyticsConsent() {
  const savedChoice = useSyncExternalStore(subscribeConsent, consentSnapshot, () => null);
  const [sessionChoice, setSessionChoice] = useState<boolean | null>(null);
  const [showSettings, setOpen] = useState<boolean | null>(null);
  const accepted = (sessionChoice ?? savedChoice) === true;
  const open = showSettings ?? savedChoice === null;

  function choose(value: boolean) {
    try { localStorage.setItem(CONSENT_KEY, JSON.stringify({ accepted: value, time: Date.now() })); }
    catch { /* Choice remains valid for this document only. */ }
    setOpen(false);
    if (!value && accepted) {
      // Stop collection immediately, then unload the SDK and its history listeners.
      Object.assign(window, { [`ga-disable-${GA_ID}`]: true });
      clearAnalyticsCookies();
      location.reload();
      return;
    }
    setSessionChoice(value);
  }

  return <>
    {accepted && <>
      <Script id="khumbu-ga-consent" strategy="afterInteractive">{GA_BOOTSTRAP}</Script>
      <Script id="khumbu-ga-loader" strategy="afterInteractive" src={`https://www.googletagmanager.com/gtag/js?id=${GA_ID}`} />
    </>}
    <button className="analytics-settings" type="button" onClick={() => setOpen(true)} aria-expanded={open} aria-controls="analytics-consent">Analytics settings</button>
    {open && <section id="analytics-consent" className="analytics-consent" aria-label="Analytics privacy choices">
      <strong>Optional analytics cookies</strong>
      <p>With your permission, we use Google Analytics to understand visits and improve this website. Google receives usage information, including pages visited and device information. Advertising features stay off. You can decline or withdraw consent at any time using Analytics settings. Your choice is saved on this browser for 180 days.</p>
      <div><button type="button" className="button secondary" onClick={() => choose(false)}>Decline analytics</button><button type="button" className="button primary" onClick={() => choose(true)}>Accept analytics</button></div>
    </section>}
  </>;
}
