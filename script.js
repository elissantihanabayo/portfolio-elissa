
/**
 * NTIHANABAYO ELISSA - Portfolio Interactions
 * Handles: mobile nav, theme toggle, scroll effects,
 * active nav link, reveal animations, contact form.
 */
(function () {
  'use strict';

  const header = document.getElementById('site-header');
  const navToggle = document.getElementById('nav-toggle');
  const navMenu = document.getElementById('nav-menu');
  const navLinks = Array.from(document.querySelectorAll('.nav-link[href^="#"]'));
  const themeToggle = document.getElementById('theme-toggle');
  const backToTop = document.getElementById('back-to-top');
  const yearEl = document.getElementById('current-year');
  const contactForm = document.getElementById('contact-form');
  const formStatus = document.getElementById('form-status');

  // ---------- Footer year ----------
  if (yearEl) yearEl.textContent = new Date().getFullYear();

  // ---------- Theme ----------
  const THEME_KEY = 'ne-portfolio-theme';
  function getPreferredTheme() {
    const stored = localStorage.getItem(THEME_KEY);
    if (stored === 'light' || stored === 'dark') return stored;
    return window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
  }
  function applyTheme(theme) {
    document.documentElement.setAttribute('data-theme', theme);
    if (themeToggle) {
      themeToggle.setAttribute('aria-label', theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode');
      themeToggle.setAttribute('title', theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode');
    }
  }
  applyTheme(getPreferredTheme());

  if (themeToggle) {
    themeToggle.addEventListener('click', function () {
      const current = document.documentElement.getAttribute('data-theme') === 'dark' ? 'dark' : 'light';
      const next = current === 'dark' ? 'light' : 'dark';
      localStorage.setItem(THEME_KEY, next);
      applyTheme(next);
    });
  }

  // ---------- Mobile nav ----------
  function closeMenu() {
    navMenu.classList.remove('open');
    navToggle.classList.remove('open');
    navToggle.setAttribute('aria-expanded', 'false');
    navToggle.setAttribute('aria-label', 'Open menu');
  }
  function openMenu() {
    navMenu.classList.add('open');
    navToggle.classList.add('open');
    navToggle.setAttribute('aria-expanded', 'true');
    navToggle.setAttribute('aria-label', 'Close menu');
  }

  if (navToggle && navMenu) {
    navToggle.addEventListener('click', function () {
      const isOpen = navMenu.classList.contains('open');
      if (isOpen) closeMenu(); else openMenu();
    });

    navLinks.forEach(function (link) {
      link.addEventListener('click', function () {
        closeMenu();
      });
    });

    // Close on outside click
    document.addEventListener('click', function (e) {
      if (!navMenu.classList.contains('open')) return;
      if (header && !header.contains(e.target)) closeMenu();
    });

    // Close on Escape
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && navMenu.classList.contains('open')) {
        closeMenu();
        navToggle.focus();
      }
    });

    // Reset on resize to desktop
    let resizeTimer;
    window.addEventListener('resize', function () {
      window.clearTimeout(resizeTimer);
      resizeTimer = window.setTimeout(function () {
        if (window.innerWidth > 1180) {
          navMenu.classList.remove('open');
          navToggle.classList.remove('open');
          navToggle.setAttribute('aria-expanded', 'false');
        }
      }, 100);
    });
  }

  // ---------- Header scroll & back-to-top ----------
  function handleScroll() {
    const scrolled = window.scrollY > 10;
    if (header) header.classList.toggle('scrolled', scrolled);
    if (backToTop) backToTop.classList.toggle('visible', window.scrollY > 600);
  }
  window.addEventListener('scroll', handleScroll, { passive: true });
  handleScroll();

  if (backToTop) {
    backToTop.addEventListener('click', function () {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    });
  }

  // ---------- Active nav link on scroll ----------
  const sectionIds = navLinks.map(function (l) { return l.getAttribute('href'); }).filter(function (h) { return h && h.startsWith('#'); });
  const sections = sectionIds.map(function (id) { return document.querySelector(id); }).filter(Boolean);

  function setActiveLink() {
    const offset = 140;
    let currentId = '';
    sections.forEach(function (section) {
      const rect = section.getBoundingClientRect();
      if (rect.top <= offset && rect.bottom > offset) {
        currentId = '#' + section.id;
      }
    });
    // If near bottom of page, activate Contact
    if ((window.innerHeight + window.scrollY) >= (document.body.offsetHeight - 60)) {
      currentId = '#contact';
    }
    navLinks.forEach(function (link) {
      const isActive = link.getAttribute('href') === currentId;
      link.classList.toggle('active', isActive);
    });
  }
  window.addEventListener('scroll', setActiveLink, { passive: true });
  window.addEventListener('load', setActiveLink);
  setActiveLink();

  // ---------- Reveal on scroll ----------
  const revealTargets = [
    '.about-card', '.pillar', '.edu-card', '.coursework-block',
    '.skill-card', '.project-card', '.cert-card', '.learning-areas',
    '.achievement-card', '.timeline-item', '.goals-card', '.research-item',
    '.blog-card', '.language-card', '.testimonial-card', '.cv-banner',
    '.contact-card', '.contact-form-wrap', '.about-main'
  ];
  const revealEls = Array.from(document.querySelectorAll(revealTargets.join(',')));

  // Add reveal class (only if not already)
  revealEls.forEach(function (el) { el.classList.add('reveal'); });

  function showAllReveals() {
    revealEls.forEach(function (el) { el.classList.add('visible'); });
  }

  if ('IntersectionObserver' in window) {
    const observer = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          entry.target.classList.add('visible');
          observer.unobserve(entry.target);
        }
      });
    }, { threshold: 0.12, rootMargin: '0px 0px -40px 0px' });

    revealEls.forEach(function (el) { observer.observe(el); });
  } else {
    showAllReveals();
  }

  // ---------- Contact form (mailto) ----------
  function showError(id, message) {
    const el = document.getElementById(id);
    if (el) el.textContent = message || '';
  }
  function clearErrors() {
    showError('err-name', '');
    showError('err-email', '');
    showError('err-subject', '');
    showError('err-message', '');
  }
  function isValidEmail(email) {
    return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
  }

  if (contactForm) {
    contactForm.addEventListener('submit', function (e) {
      e.preventDefault();
      clearErrors();
      if (formStatus) { formStatus.textContent = ''; formStatus.className = 'form-status'; }

      const name = (document.getElementById('name').value || '').trim();
      const email = (document.getElementById('email').value || '').trim();
      const subject = (document.getElementById('subject').value || '').trim();
      const message = (document.getElementById('message').value || '').trim();

      let ok = true;
      if (name.length < 2) { showError('err-name', 'Please enter your full name.'); ok = false; }
      if (!email) { showError('err-email', 'Please enter your email address.'); ok = false; }
      else if (!isValidEmail(email)) { showError('err-email', 'Please enter a valid email address.'); ok = false; }
      if (subject.length < 3) { showError('err-subject', 'Please enter a subject.'); ok = false; }
      if (message.length < 10) { showError('err-message', 'Please write a message (at least 10 characters).'); ok = false; }

      if (!ok) {
        if (formStatus) { formStatus.textContent = 'Please fix the highlighted fields.'; formStatus.classList.add('error'); }
        return;
      }

      const recipient = 'ntihanabayo.elissa@example.com';
      const fullSubject = '[Portfolio] ' + subject;
      const body = 'Hello Ntihanabayo Elissa,\n\n' + message + '\n\n---\nFrom: ' + name + '\nEmail: ' + email;
      const mailto = 'mailto:' + recipient
        + '?subject=' + encodeURIComponent(fullSubject)
        + '&body=' + encodeURIComponent(body);

      if (formStatus) {
        formStatus.textContent = 'Opening your email app...';
        formStatus.classList.add('success');
      }

      // Use location.href for broad compatibility
      window.location.href = mailto;

      // Soft reset after a moment
      setTimeout(function () {
        contactForm.reset();
        if (formStatus) { formStatus.textContent = 'Your email draft is ready in your mail app.'; formStatus.classList.add('success'); }
      }, 800);
    });
  }

  // ---------- Smooth anchor fallback for older browsers (basic) ----------
  // Modern browsers handle CSS scroll-behavior; this ensures offset for fixed header
  document.querySelectorAll('a[href^="#"]').forEach(function (anchor) {
    anchor.addEventListener('click', function (e) {
      const targetId = this.getAttribute('href');
      if (!targetId || targetId === '#') return;
      const target = document.querySelector(targetId);
      if (!target) return;
      e.preventDefault();
      const headerH = header ? header.offsetHeight : 76;
      const top = target.getBoundingClientRect().top + window.scrollY - headerH - 10;
      window.scrollTo({ top: Math.max(top, 0), behavior: 'smooth' });
      // update hash without jump
      history.pushState(null, '', targetId);
    });
  });

})();
