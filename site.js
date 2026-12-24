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
    }
  } catch {
    // Storage may be disabled. Keep the confirmation page usable.
  }
}
recordBookingReturn();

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
