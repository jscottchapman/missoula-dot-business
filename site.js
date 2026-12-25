const menu = document.querySelector('.menu');
const nav = document.getElementById('nav');
const compact = window.matchMedia('(max-width: 64rem)');
menu.hidden = false;

function closeMenu() {
  menu.setAttribute('aria-expanded', 'false');
}

menu.addEventListener('click', () => {
  menu.setAttribute('aria-expanded', menu.getAttribute('aria-expanded') !== 'true');
});
nav.addEventListener('click', closeMenu);
compact.addEventListener('change', closeMenu);
document.addEventListener('keydown', event => {
  if (event.key === 'Escape' && menu.getAttribute('aria-expanded') === 'true') {
    closeMenu();
    menu.focus();
  }
});
document.addEventListener('click', event => {
  if (!menu.contains(event.target)) closeMenu();
});
document.addEventListener('focusin', event => {
  if (!event.target.closest('.masthead')) closeMenu();
});

// TimeTuna opens a separate tab. Share only the start time between tabs.
const pendingCall = 'missoula:booking-start';
function recordBookingReturn() {
  if (location.pathname !== '/booking-confirmed' || !document.referrer.startsWith('https://timetuna.com/')) return;
  try {
    const started = localStorage.getItem(pendingCall);
    if (!started) return;
    localStorage.removeItem(pendingCall);
    const elapsed = Date.now() - Number(started);
    if (elapsed >= 0 && elapsed < 60 * 60 * 1000) {
      window.gtag?.('event', 'generate_lead', { lead_source: 'timetuna_confirmation_return' });
      return true;
    }
  } catch {
    // Storage may be disabled. Keep the confirmation page usable.
  }
}
const bookingReturned = recordBookingReturn();

// Only the production site may load Meta. The ID is public, never an API token.
const pixelId = document.currentScript?.dataset.metaPixel;
if (location.hostname === 'www.missoula.business' && /^\d+$/.test(pixelId) &&
    !navigator.globalPrivacyControl && navigator.doNotTrack !== '1') {
  setupAdChoice();
}

function setupAdChoice() {
  const key = 'missoula:meta-cookies';
  const notice = document.getElementById('ad-choice');
  const settings = document.getElementById('ad-settings');
  const allow = document.getElementById('allow-meta');
  const decline = document.getElementById('decline-meta');
  let sent = false;
  let previous;
  try { previous = localStorage.getItem(key); } catch { /* Ask again on the next page. */ }

  function updatePixel(enabled) {
    if (!enabled) {
      if (sent) window.fbq?.('consent', 'revoke');
      return;
    }
    if (sent) {
      window.fbq?.('consent', 'grant');
      return;
    }
    sent = true;
    if (!window.fbq) {
      // Queue events until Meta's asynchronous library is available.
      function fbq() {
        if (fbq.callMethod) fbq.callMethod.apply(fbq, arguments);
        else fbq.queue.push(arguments);
      }
      Object.assign(fbq, { queue: [], push: fbq, loaded: true, version: '2.0' });
      window.fbq = window._fbq = fbq;
      const sdk = document.createElement('script');
      sdk.async = true;
      sdk.src = 'https://connect.facebook.net/en_US/fbevents.js';
      document.head.appendChild(sdk);
    }
    window.fbq('set', 'autoConfig', false, pixelId);
    window.fbq('init', pixelId);
    window.fbq('trackSingle', pixelId, 'PageView');
    if (bookingReturned) window.fbq('trackSingle', pixelId, 'Lead');
  }

  function showChoice(open) {
    notice.hidden = !open;
    settings.setAttribute('aria-expanded', String(open));
  }
  function choose(value) {
    try { localStorage.setItem(key, value); } catch { /* Apply it for this page only. */ }
    showChoice(false);
    updatePixel(value === 'allow');
    if (notice.closest('footer')) settings.focus();
  }
  settings.hidden = false;
  settings.addEventListener('click', () => {
    const open = notice.hidden || !notice.closest('footer');
    settings.closest('footer').prepend(notice);
    showChoice(open);
    if (open) decline.focus();
  });
  allow.addEventListener('click', () => choose('allow'));
  decline.addEventListener('click', () => choose('decline'));
  window.addEventListener('storage', event => {
    if (event.key !== key && event.key !== null) return;
    updatePixel(event.newValue === 'allow');
    showChoice(!event.newValue);
  });

  if (previous === 'allow') updatePixel(true);
  else if (previous !== 'decline') {
    // Keep the first prompt in the page flow, clear of the booking and menu controls.
    document.querySelector('.hero, .lead')?.after(notice);
    showChoice(true);
  }
}

// A contact click shows intent. It does not confirm a call, email or booking.
document.addEventListener('click', event => {
  const link = event.target.closest('a[href]');
  if (!link || event.defaultPrevented) return;
  let action;
  if (link.protocol === 'tel:') action = 'click_to_call';
  else if (link.protocol === 'mailto:') action = 'email_click';
  else if (link.hostname === 'timetuna.com') {
    action = 'booking_start';
    try {
      localStorage.setItem(pendingCall, String(Date.now()));
    } catch {
      // The calendar link works without storage.
    }
  }
  if (!action) return;
  const section = link.closest('header, footer, section, .lead');
  window.gtag?.('event', action, {
    contact_location: section?.id || section?.classList[0] || section?.localName || 'content',
    page_path: window.location.pathname
  });
});
