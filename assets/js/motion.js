/* Xavier Manteau — motion layer.
   GSAP + ScrollTrigger + Lenis, all vendored under assets/js/vendor.

   Load order matters: products.js, main.js, the three vendor files, then this.
   main.js renders product cards on DOMContentLoaded; this file registers its
   own DOMContentLoaded listener afterwards, so the cards already exist when the
   scroll triggers are measured.

   The <head> of each page adds html.has-motion before first paint and removes
   it again after four seconds unless this file sets window.__motionReady, so a
   failed vendor download can never leave content clipped and invisible. */
(function () {
  'use strict';

  var root = document.documentElement;
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  function $(s, r) { return (r || document).querySelector(s); }
  function $$(s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); }

  /* ------------------------------------------------------------- films
     Runs whatever the motion setting, because it also governs whether video
     plays at all. Films play only while on screen; reduced-motion users get
     the poster frame and a play control instead of autoplay. */

  function initFilms() {
    var films = $$('video[data-film]');
    var paused = new WeakSet(); // films the visitor has paused by hand

    films.forEach(function (v) {
      v.muted = true;
      if (reduce) { v.removeAttribute('autoplay'); v.pause(); }
    });

    if ('IntersectionObserver' in window && !reduce) {
      var io = new IntersectionObserver(function (entries) {
        entries.forEach(function (e) {
          var v = e.target;
          if (e.isIntersecting && !paused.has(v)) { var p = v.play(); if (p) p.catch(function () {}); }
          else if (!e.isIntersecting) v.pause();
        });
      }, { threshold: 0.15 });
      films.forEach(function (v) { io.observe(v); });
    }

    // WCAG 2.2.2: moving content longer than five seconds needs a pause control
    $$('[data-film-toggle]').forEach(function (btn) {
      var v = document.getElementById(btn.getAttribute('data-film-toggle'));
      if (!v) return;
      function label() { btn.textContent = v.paused ? 'Play film' : 'Pause film'; }
      btn.addEventListener('click', function () {
        if (v.paused) { paused.delete(v); var p = v.play(); if (p) p.catch(function () {}); }
        else { paused.add(v); v.pause(); }
        label();
      });
      v.addEventListener('play', label);
      v.addEventListener('pause', label);
      label();
    });
  }

  /* ----------------------------------------------------------------- init */

  document.addEventListener('DOMContentLoaded', function () {
    initFilms();

    if (reduce || !window.gsap || !window.ScrollTrigger || !window.Lenis) {
      root.classList.remove('has-motion', 'is-opening');
      return;
    }

    window.__motionReady = true;
    root.classList.add('has-motion');
    gsap.registerPlugin(ScrollTrigger);

    /* ---------------------------------------------------- smooth scroll */

    var lenis = new Lenis({
      duration: 1.15,
      easing: function (t) { return Math.min(1, 1.001 - Math.pow(2, -10 * t)); },
      smoothWheel: true
    });
    lenis.on('scroll', ScrollTrigger.update);
    gsap.ticker.add(function (time) { lenis.raf(time * 1000); });
    gsap.ticker.lagSmoothing(0);
    window.__lenis = lenis; // main.js stops it while the bag drawer is open

    // in-page anchors glide rather than jump, and clear the sticky header
    document.addEventListener('click', function (e) {
      var a = e.target.closest('a[href^="#"]');
      if (!a || a.getAttribute('href').length < 2) return;
      var target = document.querySelector(a.getAttribute('href'));
      if (!target) return;
      e.preventDefault();
      lenis.scrollTo(target, { offset: -100, duration: 1.4 });
    });

    /* ---------------------------- horizontal collection (desktop)
       Created FIRST, before any other trigger. ScrollTrigger measures in
       creation order, and this pin adds the track's width in scroll spacing;
       anything measured before it lands that many pixels too early. */

    var mm = gsap.matchMedia();
    mm.add('(min-width: 961px)', function () {
      var section = $('.hscroll');
      var track = $('.hscroll-track');
      var bar = $('.hprogress span');
      if (!section || !track) return;
      function distance() { return Math.max(0, track.scrollWidth - window.innerWidth); }
      gsap.to(track, {
        x: function () { return -distance(); },
        ease: 'none',
        scrollTrigger: {
          trigger: section, start: 'top top',
          end: function () { return '+=' + distance(); },
          pin: true, scrub: 1, invalidateOnRefresh: true, anticipatePin: 1,
          onUpdate: function (self) { if (bar) bar.style.transform = 'scaleX(' + self.progress + ')'; }
        }
      });
    });

    /* ------------------------------------------------------ hero opening */

    function heroIntro() {
      var lines = $$('.hero .line > span');
      if (!lines.length) return;
      var tl = gsap.timeline();
      tl.from('.hero-media', { scale: 1.18, duration: 2.6, ease: 'expo.out' }, 0)
        .from(lines, { yPercent: 112, duration: 1.5, ease: 'expo.out', stagger: 0.12 }, 0.15)
        .from('.hero-inner .label, .hero-inner .lede, .hero-inner .link', {
          y: 24, opacity: 0, duration: 1.2, ease: 'power3.out', stagger: 0.1
        }, 0.55)
        .from('.film-toggle, .scroll-cue', { opacity: 0, duration: 1 }, 1.1);
    }

    if (root.classList.contains('is-opening') && $('.curtain')) {
      lenis.stop();
      gsap.timeline({
        onComplete: function () {
          root.classList.remove('is-opening');
          lenis.start();
          try { sessionStorage.setItem('xo-opened', '1'); } catch (e) {}
        }
      })
        .from('.curtain-word span', { yPercent: 115, duration: 0.95, ease: 'expo.out' })
        .to('.curtain-word span', { yPercent: -115, duration: 0.7, ease: 'expo.in' }, '+=0.3')
        .to('.curtain', { yPercent: -100, duration: 1.1, ease: 'expo.inOut' }, '-=0.15')
        .add(heroIntro, '-=0.6');
    } else {
      root.classList.remove('is-opening');
      heroIntro();
    }

    // as you leave the hero, the film drifts and the type lifts away
    if ($('.hero')) {
      gsap.to('.hero-media', {
        yPercent: 14, ease: 'none',
        scrollTrigger: { trigger: '.hero', start: 'top top', end: 'bottom top', scrub: true }
      });
      gsap.to('.hero-inner', {
        yPercent: -22, opacity: 0, ease: 'none',
        scrollTrigger: { trigger: '.hero', start: 'top top', end: '70% top', scrub: true }
      });
    }

    /* ------------------------------------------------ split headings
       Headings marked .line outside the hero rise in as they enter. */

    $$('.line').forEach(function (line) {
      if (line.closest('.hero')) return;
      gsap.from(line.firstElementChild, {
        yPercent: 112, duration: 1.4, ease: 'expo.out',
        scrollTrigger: { trigger: line, start: 'top 88%' }
      });
    });

    /* --------------------------------------- statement, word by word */

    $$('[data-words]').forEach(function (el) {
      var words = el.textContent.trim().split(/\s+/);
      el.innerHTML = words.map(function (w) { return '<span class="w">' + w + '</span>'; }).join(' ');
      gsap.to($$('.w', el), {
        opacity: 1, ease: 'none', stagger: 0.06,
        scrollTrigger: { trigger: el, start: 'top 78%', end: 'bottom 42%', scrub: true }
      });
    });

    /* ------------------------------------------------- campaign looks */

    $$('.look').forEach(function (look) {
      var media = $('.look-media', look);
      var img = $('img', look);
      gsap.to(media, {
        clipPath: 'inset(0% 0 0 0)', duration: 1.7, ease: 'expo.inOut',
        scrollTrigger: { trigger: look, start: 'top 86%' }
      });
      gsap.fromTo(img, { yPercent: -14 }, {
        yPercent: 0, ease: 'none',
        scrollTrigger: { trigger: look, start: 'top bottom', end: 'bottom top', scrub: true }
      });
      gsap.from($('.look-cap', look), {
        y: 16, opacity: 0, duration: 1, ease: 'power3.out', delay: 0.5,
        scrollTrigger: { trigger: look, start: 'top 80%' }
      });
    });

    /* ---------------------------------------------- generic fade-ups */

    $$('[data-fade]').forEach(function (el) {
      gsap.from(el, {
        y: 36, opacity: 0, duration: 1.3, ease: 'power3.out',
        scrollTrigger: { trigger: el, start: 'top 88%' }
      });
    });

    /* ----------------------------------------------------- parallax */

    $$('.parallax > img, .parallax > video').forEach(function (m) {
      gsap.fromTo(m, { yPercent: -10 }, {
        yPercent: 0, ease: 'none',
        scrollTrigger: { trigger: m.parentElement, start: 'top bottom', end: 'bottom top', scrub: true }
      });
    });

    /* ------------------------------------------------ the film band */

    if ($('.film-frame')) {
      gsap.to('.film-frame', {
        clipPath: 'inset(0% 0% 0% 0%)', ease: 'none',
        scrollTrigger: { trigger: '.film', start: 'top 90%', end: 'top 5%', scrub: true }
      });
      gsap.from('.film-inner > *', {
        y: 40, opacity: 0, duration: 1.4, ease: 'power3.out', stagger: 0.15,
        scrollTrigger: { trigger: '.film', start: 'top 35%' }
      });
    }

    /* ------------------------------------- pinned product story */

    var steps = $$('.story-step');
    var frames = $$('.story-frame img');
    var count = $('.story-count');
    function setStory(i) {
      frames.forEach(function (f, j) { f.classList.toggle('is-on', j === i); });
      steps.forEach(function (s, j) { s.classList.toggle('is-on', j === i); });
      if (count) count.textContent = '0' + (i + 1) + ' / 0' + steps.length;
    }
    if (steps.length) {
      setStory(0);
      steps.forEach(function (step, i) {
        ScrollTrigger.create({
          trigger: step, start: 'top 58%', end: 'bottom 58%',
          onToggle: function (self) { if (self.isActive) setStory(i); }
        });
      });
      gsap.fromTo('.story-frame', { scale: 0.9 }, {
        scale: 1, ease: 'none',
        scrollTrigger: { trigger: '.story', start: 'top bottom', end: 'top top', scrub: true }
      });
    }

    // images arriving late change the page height; measure again once they have
    window.addEventListener('load', function () { ScrollTrigger.refresh(); });
  });
})();
