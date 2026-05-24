/**
 * main.js — Interacciones generales del portfolio
 */

document.addEventListener('DOMContentLoaded', () => {

  // ── Año en footer ────────────────────────────────────────────
  const yearEl = document.getElementById('footer-year');
  if (yearEl) yearEl.textContent = new Date().getFullYear();

  // ── Nav: scroll shadow ────────────────────────────────────────
  const nav = document.getElementById('nav');
  if (nav) {
    window.addEventListener('scroll', () => {
      nav.style.borderBottomColor = window.scrollY > 10
        ? 'rgba(255,255,255,0.1)'
        : 'rgba(255,255,255,0.07)';
    }, { passive: true });
  }

  // ── Hamburger (móvil) ─────────────────────────────────────────
  const hamburger = document.getElementById('hamburger');
  const navWrapper = document.querySelector('.nav-links-wrapper');

  if (hamburger && navWrapper) {
    hamburger.addEventListener('click', () => {
      const isOpen = navWrapper.classList.toggle('open');
      hamburger.setAttribute('aria-expanded', isOpen);
    });

    // Cerrar al hacer click en un link
    navWrapper.querySelectorAll('a').forEach(link => {
      link.addEventListener('click', () => navWrapper.classList.remove('open'));
    });
  }

  // ── Active nav link al scrollear ─────────────────────────────
  const sections = document.querySelectorAll('section[id], div[id]');
  const navLinks = document.querySelectorAll('.nav-links a[href^="#"]');

  if (sections.length && navLinks.length) {
    const observer = new IntersectionObserver(
      entries => {
        entries.forEach(entry => {
          if (entry.isIntersecting) {
            navLinks.forEach(link => {
              link.style.color = link.getAttribute('href') === `#${entry.target.id}`
                ? 'var(--text)'
                : '';
            });
          }
        });
      },
      { rootMargin: '-40% 0px -55% 0px' }
    );
    sections.forEach(s => observer.observe(s));
  }

  // ── Smooth reveal al entrar en viewport ──────────────────────
  const revealEls = document.querySelectorAll(
    '.exp-item, .cert-card, .ai-chip, .pillar-card, .tl-item'
  );

  if ('IntersectionObserver' in window && revealEls.length) {
    const style = document.createElement('style');
    style.textContent = `
      .reveal-hidden {
        opacity: 0;
        transform: translateY(14px);
        transition: opacity 0.45s ease, transform 0.45s ease;
      }
      .reveal-visible {
        opacity: 1 !important;
        transform: translateY(0) !important;
      }
    `;
    document.head.appendChild(style);

    revealEls.forEach((el, i) => {
      el.classList.add('reveal-hidden');
      el.style.transitionDelay = `${(i % 6) * 55}ms`;
    });

    const revealObserver = new IntersectionObserver(
      entries => {
        entries.forEach(entry => {
          if (entry.isIntersecting) {
            entry.target.classList.add('reveal-visible');
            revealObserver.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.1 }
    );

    revealEls.forEach(el => revealObserver.observe(el));
  }

  // ── Formulario de contacto ────────────────────────────────────
  const form = document.getElementById('contact-form');
  if (form) {
    form.addEventListener('submit', async (e) => {
      e.preventDefault();

      const btn = form.querySelector('button[type="submit"]');
      const note = form.querySelector('.form-note');
      const original = btn.textContent;

      btn.textContent = 'Enviando…';
      btn.disabled = true;

      /**
       * INTEGRACIÓN DE EMAIL:
       *
       * Opción A — Formspree (recomendado, gratis hasta 50 msgs/mes):
       *   1. Crea cuenta en formspree.io
       *   2. Crea un nuevo form y copia el endpoint
       *   3. Sustituye la URL de abajo:
       *
       *   const res = await fetch('https://formspree.io/f/TU_ID', {
       *     method: 'POST',
       *     body: new FormData(form),
       *     headers: { 'Accept': 'application/json' }
       *   });
       *
       * Opción B — EmailJS:
       *   1. Crea cuenta en emailjs.com
       *   2. Añade el SDK en index.html y usa emailjs.sendForm(...)
       */

      // SIMULACIÓN (sustituir con fetch real)
      await new Promise(r => setTimeout(r, 1200));
      const success = true; // cambia por res.ok del fetch real

      if (success) {
        btn.textContent = '✓ Mensaje enviado';
        btn.style.background = '#00dea8';
        form.reset();
        if (note) {
          note.textContent = 'Recibirás respuesta en ivan.irribarria@gmail.com';
          note.style.color = 'var(--green)';
        }
        setTimeout(() => {
          btn.textContent = original;
          btn.style.background = '';
          btn.disabled = false;
          if (note) { note.textContent = ''; }
        }, 4000);
      } else {
        btn.textContent = 'Error al enviar';
        btn.style.background = 'rgba(232,80,80,0.8)';
        btn.disabled = false;
        setTimeout(() => {
          btn.textContent = original;
          btn.style.background = '';
        }, 3000);
      }
    });
  }

  // ── Cursor personalizado (desktop) ───────────────────────────
  if (!('ontouchstart' in window)) {
    const cursor = document.createElement('div');
    cursor.style.cssText = `
      position: fixed; pointer-events: none; z-index: 9999;
      width: 8px; height: 8px; border-radius: 50%;
      background: var(--green); opacity: 0;
      transition: opacity 0.3s, transform 0.15s;
      transform: translate(-50%, -50%);
    `;
    document.body.appendChild(cursor);

    let visible = false;
    document.addEventListener('mousemove', e => {
      cursor.style.left = e.clientX + 'px';
      cursor.style.top  = e.clientY + 'px';
      if (!visible) { cursor.style.opacity = '0.7'; visible = true; }
    }, { passive: true });

    document.addEventListener('mouseleave', () => {
      cursor.style.opacity = '0'; visible = false;
    });

    document.querySelectorAll('a, button, .project-card, .ai-chip').forEach(el => {
      el.addEventListener('mouseenter', () => {
        cursor.style.transform = 'translate(-50%, -50%) scale(2.5)';
        cursor.style.opacity   = '0.4';
      });
      el.addEventListener('mouseleave', () => {
        cursor.style.transform = 'translate(-50%, -50%) scale(1)';
        cursor.style.opacity   = '0.7';
      });
    });
  }

});
