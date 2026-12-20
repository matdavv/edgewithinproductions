(function(){
  var rm = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
  // Business: package buttons and #inquire links open the collapsed enquiry form
  var enq = document.getElementById('enquiry-details');
  function openFor(a){
    if (!enq) return;
    var h = a.getAttribute('href') || '';
    if (a.hasAttribute('data-package') || h === '#inquire' || h === '#inquireForm') { enq.open = true; if (a.hasAttribute('data-package') && !a.closest('.hero')) { e_prevent(a); } }
  }
  var lastEvt = null;
  function e_prevent(a){ if (lastEvt) lastEvt.preventDefault(); var t = document.getElementById('inquireForm'); if (t) setTimeout(function(){ t.scrollIntoView({ behavior: rm ? 'auto' : 'smooth', block: 'start' }); }, 30); }
  document.addEventListener('click', function(e){ var a = e.target.closest && e.target.closest('a[href^="#"]'); if (a) { lastEvt = e; openFor(a); lastEvt = null; } }, true);
  if (enq && /^#(inquire|inquireForm)$/.test(location.hash)) enq.open = true;
  if (enq && /[?&]package=/.test(location.search)) enq.open = true;

  // Mobile sticky bar: tuck it away while the hero buttons, the booking section or the footer
  // are on screen, so it never covers the buttons or form it duplicates. Without JS it stays as before.
  var cta = document.querySelector('.mobile-cta');
  if (cta && cta.hasAttribute('data-after-hero')) {
    var primary = document.querySelector('#top .hero-btns .btn-primary');
    var mainNav = document.querySelector('nav[aria-label="Main"]');
    var booking = document.getElementById('book');
    var foot = document.querySelector('footer');
    var pendingFrame = false;
    function onScreen(el, top) {
      if (!el) return false;
      var box = el.getBoundingClientRect();
      return box.bottom > top && box.top < window.innerHeight;
    }
    function updateBookingBar() {
      pendingFrame = false;
      var top = mainNav ? mainNav.getBoundingClientRect().bottom : 0;
      var passedPrimary = primary && primary.getBoundingClientRect().bottom <= top;
      cta.classList.toggle('cta-hidden', !passedPrimary || onScreen(booking, top) || onScreen(foot, top));
    }
    function requestBookingUpdate() {
      if (!pendingFrame) { pendingFrame = true; requestAnimationFrame(updateBookingBar); }
    }
    window.addEventListener('scroll', requestBookingUpdate, { passive: true });
    window.addEventListener('resize', requestBookingUpdate);
    window.addEventListener('load', requestBookingUpdate);
    window.addEventListener('pageshow', requestBookingUpdate);
    if (document.fonts) document.fonts.ready.then(requestBookingUpdate);
    updateBookingBar();
  } else if (cta && 'IntersectionObserver' in window) {
    var seen = new Set();
    var cio = new IntersectionObserver(function(es){
      es.forEach(function(e){ if (e.isIntersecting) seen.add(e.target); else seen.delete(e.target); });
      cta.classList.toggle('cta-hidden', seen.size > 0);
    }, { threshold: 0 });
    document.querySelectorAll('.hero .hero-btns, #book, footer').forEach(function(el){ cio.observe(el); });
  }

  // Lazy photos: start fetching once the page has loaded, so no section is ever left blank
  function warm(){ document.querySelectorAll('img[loading="lazy"]').forEach(function(i){ i.loading = 'eager'; }); }
  window.addEventListener('load', function(){ (window.requestIdleCallback || function(f){ setTimeout(f, 300); })(warm); });

  // Quiet fade-up on reveal. Only small text blocks and cards fade; images, video and
  // whole section wrappers never do. Content stays visible without JS or with reduced motion.
  if (rm || !('IntersectionObserver' in window)) return;
  var sel = 'main h2, main .section-header, main .s-kicker, .hiw-steps li, .s-paths > *, .s-quotes > *, .testimonial-card, .tier, .faq-item, .biz-combined > div, .proof-line, .thanks-wrap > *';
  var els = [].slice.call(document.querySelectorAll(sel)).filter(function(el){
    var r = el.getBoundingClientRect();
    return r.height > 0 && r.height < innerHeight * 0.8 && r.top > innerHeight && !el.querySelector('img, video, iframe');
  });
  function show(el){ el.classList.add('in'); }
  var io = new IntersectionObserver(function(es){ es.forEach(function(e){ if (e.isIntersecting){ show(e.target); io.unobserve(e.target);} }); }, { rootMargin: '0px 0px -5% 0px', threshold: 0 });
  els.forEach(function(el){ el.classList.add('reveal'); io.observe(el); });
  // Safety net: anything already scrolled past (fast jumps, anchors, restored scroll) or printing shows at once
  function sweep(){ els.forEach(function(el){ if (!el.classList.contains('in') && el.getBoundingClientRect().top < innerHeight) show(el); }); }
  window.addEventListener('scroll', function(){ requestAnimationFrame(sweep); }, { passive: true });
  window.addEventListener('hashchange', sweep);
  window.addEventListener('beforeprint', function(){ els.forEach(show); });
})();
