/* ==========================================================================
   Eric Bareke — site behaviour
   Vanilla JS, no dependencies, ~5 kB unminified. Everything here is
   progressive enhancement: with JS disabled the page is fully readable,
   navigable and printable.
   ========================================================================== */

(function () {
  'use strict';

  /* ------------------------------------------------------------------ *
   * CONFIGURATION — the only values you normally need to edit.
   * ------------------------------------------------------------------ */
  var CONFIG = {
    // Public contact address, base64-encoded and decoded in the browser.
    // This is obfuscation, not secrecy: it defeats the naive regex harvesters
    // that crawl pages for `mailto:` and plain-text addresses, and nothing
    // more. Leave it empty to hide the email button and copy field entirely.
    // Regenerate with:  printf '%s' 'you@example.com' | base64
    emailEncoded: 'ZXJpYy5iYXJla2VAbWNnaWxsLmNh',

    // Optional. Set to a full URL to show a LinkedIn button; leave empty to omit.
    linkedin: ''
  };

  // Decode the address once, defensively — a malformed value must not take
  // the rest of the page's behaviour down with it.
  var EMAIL = '';
  if (CONFIG.emailEncoded) {
    try {
      EMAIL = atob(CONFIG.emailEncoded);
    } catch (e) {
      EMAIL = '';
    }
  }

  var prefersReducedMotion = window.matchMedia(
    '(prefers-reduced-motion: reduce)'
  ).matches;

  /* ------------------------------------------------------------------ *
   * Theme toggle
   * ------------------------------------------------------------------ */
  var themeToggle = document.getElementById('theme-toggle');
  if (themeToggle) {
    themeToggle.addEventListener('click', function () {
      var next =
        document.documentElement.dataset.theme === 'light' ? 'dark' : 'light';
      document.documentElement.dataset.theme = next;
      try {
        localStorage.setItem('theme', next);
      } catch (e) {
        /* storage blocked — the choice just won't persist */
      }
    });
  }

  /* ------------------------------------------------------------------ *
   * Mobile navigation
   * ------------------------------------------------------------------ */
  var navToggle = document.getElementById('nav-toggle');
  var navLinks = document.getElementById('primary-nav');

  function closeNav() {
    if (!navLinks) return;
    navLinks.removeAttribute('data-open');
    if (navToggle) navToggle.setAttribute('aria-expanded', 'false');
  }

  if (navToggle && navLinks) {
    navToggle.addEventListener('click', function () {
      var open = navLinks.getAttribute('data-open') === 'true';
      if (open) {
        closeNav();
      } else {
        navLinks.setAttribute('data-open', 'true');
        navToggle.setAttribute('aria-expanded', 'true');
      }
    });

    navLinks.addEventListener('click', function (event) {
      if (event.target.closest('a')) closeNav();
    });

    document.addEventListener('keydown', function (event) {
      if (event.key === 'Escape') closeNav();
    });
  }

  /* ------------------------------------------------------------------ *
   * Sticky-nav shadow
   * ------------------------------------------------------------------ */
  var nav = document.getElementById('nav');
  if (nav) {
    var sentinel = document.createElement('div');
    sentinel.setAttribute('aria-hidden', 'true');
    sentinel.style.cssText = 'position:absolute;top:0;height:1px;width:1px';
    document.body.prepend(sentinel);

    new IntersectionObserver(
      function (entries) {
        nav.classList.toggle('is-stuck', !entries[0].isIntersecting);
      },
      { threshold: 0 }
    ).observe(sentinel);
  }

  /* ------------------------------------------------------------------ *
   * Scroll-spy: mark the section currently in view
   * ------------------------------------------------------------------ */
  var spyLinks = Array.prototype.slice.call(
    document.querySelectorAll('.nav__links a[href^="#"]')
  );
  var sections = spyLinks
    .map(function (link) {
      return document.querySelector(link.getAttribute('href'));
    })
    .filter(Boolean);

  if (sections.length) {
    var visible = Object.create(null);

    var setCurrent = function (id) {
      spyLinks.forEach(function (link) {
        if (id && link.getAttribute('href') === '#' + id) {
          link.setAttribute('aria-current', 'true');
        } else {
          link.removeAttribute('aria-current');
        }
      });
    };

    // One observer watches every section. Several can qualify at once, so
    // rather than letting whichever entry fired last win, keep a visibility
    // map and always highlight the highest qualifying section in document
    // order. Nothing qualifying (e.g. at the very top) means no highlight.
    var spyObserver = new IntersectionObserver(
      function (entries) {
        entries.forEach(function (entry) {
          visible[entry.target.id] = entry.isIntersecting;
        });

        var current = '';
        for (var i = 0; i < sections.length; i++) {
          if (visible[sections[i].id]) {
            current = sections[i].id;
            break;
          }
        }
        setCurrent(current);
      },
      // Qualifies while the section crosses the band just below the nav bar.
      { rootMargin: '-15% 0px -75% 0px', threshold: 0 }
    );
    sections.forEach(function (section) {
      spyObserver.observe(section);
    });
  }

  /* ------------------------------------------------------------------ *
   * Reveal on scroll
   * ------------------------------------------------------------------ */
  var revealables = document.querySelectorAll('.reveal');

  if (prefersReducedMotion) {
    revealables.forEach(function (el) {
      el.classList.add('is-visible');
    });
  } else {
    var revealObserver = new IntersectionObserver(
      function (entries, observer) {
        entries.forEach(function (entry, index) {
          if (!entry.isIntersecting) return;
          // Light stagger so a row of cards arrives in sequence.
          var delay = Math.min(index, 4) * 70;
          setTimeout(function () {
            entry.target.classList.add('is-visible');
          }, delay);
          observer.unobserve(entry.target);
        });
      },
      { rootMargin: '0px 0px -8% 0px', threshold: 0.06 }
    );
    revealables.forEach(function (el) {
      revealObserver.observe(el);
    });
  }

  /* ------------------------------------------------------------------ *
   * Metric count-up (runs once, when the band first scrolls into view)
   * ------------------------------------------------------------------ */
  var counters = document.querySelectorAll('[data-count-to]');

  function animateCount(el) {
    var target = parseInt(el.getAttribute('data-count-to'), 10);
    if (isNaN(target)) return;

    var duration = 1100;
    var started = null;

    function frame(timestamp) {
      if (started === null) started = timestamp;
      var progress = Math.min((timestamp - started) / duration, 1);
      // easeOutExpo
      var eased = progress === 1 ? 1 : 1 - Math.pow(2, -10 * progress);
      el.textContent = Math.round(target * eased).toLocaleString('en-US');
      if (progress < 1) requestAnimationFrame(frame);
    }

    requestAnimationFrame(frame);
  }

  if (counters.length && !prefersReducedMotion) {
    var countObserver = new IntersectionObserver(
      function (entries, observer) {
        entries.forEach(function (entry) {
          if (!entry.isIntersecting) return;
          animateCount(entry.target);
          observer.unobserve(entry.target);
        });
      },
      { threshold: 0.4 }
    );
    counters.forEach(function (el) {
      countObserver.observe(el);
    });
  }

  /* ------------------------------------------------------------------ *
   * Contact: email assembled at runtime, never present as plain text
   * in the served HTML.
   * ------------------------------------------------------------------ */
  var emailBtn = document.getElementById('email-btn');
  var emailText = document.getElementById('email-text');
  var copyBtn = document.getElementById('copy-email');
  var copyLabel = document.getElementById('copy-label');
  var copyField = copyBtn ? copyBtn.closest('.copy-field') : null;

  if (EMAIL) {
    var address = EMAIL;

    if (emailBtn) emailBtn.setAttribute('href', 'mailto:' + address);
    if (emailText) emailText.textContent = address;

    if (copyBtn) {
      copyBtn.addEventListener('click', function () {
        var done = function () {
          if (!copyLabel) return;
          copyLabel.textContent = 'Copied';
          setTimeout(function () {
            copyLabel.textContent = 'Copy';
          }, 1800);
        };

        if (navigator.clipboard && navigator.clipboard.writeText) {
          navigator.clipboard.writeText(address).then(done, done);
        } else {
          // Fallback for non-secure contexts.
          var field = document.createElement('textarea');
          field.value = address;
          field.setAttribute('readonly', '');
          field.style.cssText = 'position:absolute;left:-9999px';
          document.body.appendChild(field);
          field.select();
          try {
            document.execCommand('copy');
          } catch (e) {
            /* nothing more we can do; the address is visible to select */
          }
          document.body.removeChild(field);
          done();
        }
      });
    }
  } else {
    // No address configured — remove the affordances rather than ship
    // a dead mailto: link.
    if (emailBtn && emailBtn.parentNode) emailBtn.parentNode.removeChild(emailBtn);
    if (copyField && copyField.parentNode) copyField.parentNode.removeChild(copyField);
  }

  /* Optional LinkedIn button, injected only when configured. */
  if (CONFIG.linkedin) {
    var row = document.querySelector('#contact .btn-row');
    if (row) {
      var link = document.createElement('a');
      link.className = 'btn';
      link.href = CONFIG.linkedin;
      link.target = '_blank';
      link.rel = 'noopener';
      link.innerHTML =
        '<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">' +
        '<path d="M20.45 20.45h-3.56v-5.57c0-1.33-.03-3.04-1.85-3.04-1.86 0-2.14 1.45-2.14 2.94v5.67H9.35V9h3.41v1.56h.05a3.74 3.74 0 0 1 3.37-1.85c3.6 0 4.27 2.37 4.27 5.46v6.28zM5.34 7.43a2.07 2.07 0 1 1 0-4.14 2.07 2.07 0 0 1 0 4.14zM7.12 20.45H3.55V9h3.57v11.45z"/>' +
        '</svg> LinkedIn';
      row.appendChild(link);
    }
  }

  /* ------------------------------------------------------------------ *
   * Save-as-PDF: the print stylesheet renders the page as a clean CV.
   * ------------------------------------------------------------------ */
  var printBtn = document.getElementById('print-cv');
  if (printBtn) {
    printBtn.addEventListener('click', function () {
      window.print();
    });
  }

  /* ------------------------------------------------------------------ *
   * Footer year
   * ------------------------------------------------------------------ */
  var year = document.getElementById('year');
  if (year) year.textContent = String(new Date().getFullYear());
})();
