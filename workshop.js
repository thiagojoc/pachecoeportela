(function () {
  'use strict';
  if (window.__ppWhatsappLeadBound) return;
  window.__ppWhatsappLeadBound = true;

  var GROUP_URL = 'https://chat.whatsapp.com/G4mIQWpZiBwGRTZVVZg2ZU';
  var STORAGE_KEY = 'pp_portugal_20261201_whatsapp_lead_v1';
  var recorded = false;

  function alreadyRecorded() {
    if (recorded) return true;
    try { return !!window.sessionStorage.getItem(STORAGE_KEY); }
    catch (error) { return false; }
  }

  function eventId() {
    if (window.crypto && typeof window.crypto.randomUUID === 'function') {
      return 'pp-wa-' + window.crypto.randomUUID();
    }
    return 'pp-wa-' + Date.now().toString(36) + '-' + Math.random().toString(36).slice(2);
  }

  function trackGroupClick(event) {
    if (event.type === 'auxclick' && event.button !== 1) return;
    if (event.type === 'click' && event.button != null && event.button !== 0) return;
    var target = event.target;
    var link = target && typeof target.closest === 'function'
      ? target.closest('a[data-whatsapp-group]') : null;
    if (!link || link.getAttribute('href') !== GROUP_URL) return;

    var sent = false;
    var id = null;
    if (!alreadyRecorded() && typeof window.fbq === 'function') {
      id = eventId();
      try {
        window.fbq('track', 'Lead', {
          content_name: 'Workshop Portugal 01-12-2026',
          content_category: 'workshop',
          lead_type: 'whatsapp_group_click',
          cta_position: link.getAttribute('data-cta-position') || 'group'
        }, { eventID: id });
        recorded = true;
        sent = true;
        try { window.sessionStorage.setItem(STORAGE_KEY, id); }
        catch (storageError) { /* Keep the in-memory protection if storage is unavailable. */ }
      } catch (trackingError) {
        // Tracking must never prevent entry into the group.
      }
    }
    try {
      window.dataLayer = window.dataLayer || [];
      window.dataLayer.push({
        event: 'whatsapp_group_click',
        content_name: 'Workshop Portugal 01-12-2026',
        cta_position: link.getAttribute('data-cta-position') || 'group',
        lead_dispatched: sent,
        event_id: id
      });
    } catch (analyticsError) { /* The native anchor remains functional. */ }
    // Native target=_blank keeps the landing page alive while Meta processes its queue.
    // Do not preventDefault, delay the click, or rely on an asynchronously opened popup.
  }

  document.addEventListener('click', trackGroupClick, true);
  document.addEventListener('auxclick', trackGroupClick, true);
})();
