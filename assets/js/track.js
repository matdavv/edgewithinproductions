/* Site measurement for edgewithinproductions.com
 *
 * Fill in the two IDs below to switch tracking on. Leave one blank to keep it off.
 *   GA4_ID:        Google Analytics 4 measurement ID, looks like G-XXXXXXXXXX
 *                  (analytics.google.com > Admin > Data streams > your web stream)
 *   META_PIXEL_ID: Meta pixel ID, a long number
 *                  (business.facebook.com > Events Manager > Data sources)
 *
 * What gets counted, once switched on:
 *   page views, and where visitors came from (Google, Instagram, a utm link)
 *   booking_click  someone opened Calendly from a "Book a call" button
 *   call_booked    someone finished booking a call in the calendar on the page
 *   begin_checkout someone pressed a Stripe "Book & pay" button
 *   generate_lead  someone sent the enquiry form (pages call ewTrack for this)
 */
(function () {
  var GA4_ID = 'G-6M61XV2Y5R';
  var META_PIXEL_ID = '29479939528353702';

  window.EW_META_PIXEL_ID = META_PIXEL_ID;

  if (GA4_ID) {
    var s = document.createElement('script');
    s.async = true;
    s.src = 'https://www.googletagmanager.com/gtag/js?id=' + GA4_ID;
    document.head.appendChild(s);
    window.dataLayer = window.dataLayer || [];
    window.gtag = function () { window.dataLayer.push(arguments); };
    window.gtag('js', new Date());
    window.gtag('config', GA4_ID);
  }

  // Form leads already send Meta a Lead from the page itself, so only these go to Meta here.
  var META_EVENTS = { call_booked: 'Schedule', begin_checkout: 'InitiateCheckout', booking_click: 'Contact' };

  window.ewTrack = function (name, params) {
    params = params || {};
    try {
      if (typeof window.gtag === 'function' && GA4_ID) window.gtag('event', name, params);
      if (typeof window.fbq === 'function' && META_EVENTS[name]) {
        var p = {};
        if (params.value) { p.value = params.value; p.currency = params.currency || 'AUD'; }
        if (params.package) p.content_category = params.package;
        window.fbq('track', META_EVENTS[name], p);
      }
    } catch (e) { /* tracking must never break the page */ }
  };

  document.addEventListener('click', function (e) {
    var a = e.target.closest && e.target.closest('a');
    if (!a) return;
    var href = a.getAttribute('href') || '';
    if (a.hasAttribute('data-booking-link') || href.indexOf('calendly.com') !== -1) {
      window.ewTrack('booking_click', { link_text: (a.textContent || '').trim().slice(0, 60), page: location.pathname });
    } else if (href.indexOf('buy.stripe.com') !== -1) {
      var m = (a.textContent || '').match(/A\$([\d,]+)/);
      window.ewTrack('begin_checkout', { value: m ? Number(m[1].replace(/,/g, '')) : undefined, currency: 'AUD', page: location.pathname });
    }
  }, true);

  document.addEventListener('click', function (e) {
    var b = e.target.closest && e.target.closest('.cal-load');
    if (b) window.ewTrack('calendar_opened', { page: location.pathname });
  }, true);

  // The calendar on the page tells us when a booking is finished.
  window.addEventListener('message', function (e) {
    if (!/calendly\.com$/.test((e.origin || '').replace(/^https?:\/\//, '').split('/')[0])) return;
    if (e.data && e.data.event === 'calendly.event_scheduled') {
      window.ewTrack('call_booked', { page: location.pathname });
    }
  });
})();
