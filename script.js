/* ================================================================
   PELUQUERÍA Y ESTÉTICA PARÍS — script.js
   Experiencia interactiva premium
   ================================================================ */

(function () {
  'use strict';

  /* ----------------------------------------------------------------
     CONSTANTES
  ---------------------------------------------------------------- */
  const FOUNDED_YEAR = 1967;
  const CURRENT_YEAR = new Date().getFullYear();
  const YEARS_OF_HISTORY = CURRENT_YEAR - FOUNDED_YEAR;

  /* ----------------------------------------------------------------
     DOM — Referencias cacheadas
  ---------------------------------------------------------------- */
  const nav         = document.getElementById('nav');
  const navBurger   = document.getElementById('navBurger');
  const navLinks    = document.getElementById('navLinks');
  const heroParallax = document.getElementById('heroParallax');
  const yearsCounter = document.getElementById('yearsCounter');
  const footerYear  = document.getElementById('footerYear');
  const carouselTrack = document.getElementById('carouselTrack');
  const carouselPrev  = document.getElementById('carouselPrev');
  const carouselNext  = document.getElementById('carouselNext');
  const carouselDots  = document.getElementById('carouselDots');

  /* ----------------------------------------------------------------
     FOOTER — AÑO AUTOMÁTICO
  ---------------------------------------------------------------- */
  if (footerYear) {
    footerYear.textContent = CURRENT_YEAR;
  }

  /* ----------------------------------------------------------------
     CONTADOR DE AÑOS — Animación al entrar en pantalla
  ---------------------------------------------------------------- */
  let counterStarted = false;

  function animateCounter(target, element, duration) {
    if (!element) return;
    const start = performance.now();

    function update(timestamp) {
      const elapsed = timestamp - start;
      const progress = Math.min(elapsed / duration, 1);
      // Easing out cubic
      const ease = 1 - Math.pow(1 - progress, 3);
      const current = Math.round(ease * target);
      element.textContent = current;

      if (progress < 1) {
        requestAnimationFrame(update);
      } else {
        element.textContent = target;
      }
    }

    requestAnimationFrame(update);
  }

  /* ----------------------------------------------------------------
     SCROLL REVEAL — Intersection Observer
  ---------------------------------------------------------------- */
  const revealObserver = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add('visible');

          // Activar counter si el elemento está en #nosotros o cerca del hero
          if (!counterStarted && entry.target.closest('#nosotros')) {
            counterStarted = true;
            animateCounter(YEARS_OF_HISTORY, yearsCounter, 1800);
          }

          revealObserver.unobserve(entry.target);
        }
      });
    },
    {
      threshold: 0.12,
      rootMargin: '0px 0px -60px 0px',
    }
  );

  // Contador en hero también
  const heroCounterObserver = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting && !counterStarted) {
          counterStarted = true;
          animateCounter(YEARS_OF_HISTORY, yearsCounter, 2000);
          heroCounterObserver.disconnect();
        }
      });
    },
    { threshold: 0.5 }
  );

  if (yearsCounter) {
    heroCounterObserver.observe(yearsCounter.closest('.hero__trust-item') || yearsCounter);
  }

  // Observar todos los elementos con clase .reveal
  document.querySelectorAll('.reveal').forEach((el) => {
    revealObserver.observe(el);
  });

  // Líneas decorativas de section-title también se activan
  document.querySelectorAll('.section-title').forEach((el) => {
    revealObserver.observe(el);
  });

  /* ----------------------------------------------------------------
     NAVEGACIÓN — Scroll behavior
  ---------------------------------------------------------------- */
  let lastScrollY = 0;
  let ticking = false;

  function updateNav() {
    const scrollY = window.scrollY;

    if (scrollY > 50) {
      nav.classList.add('scrolled');
    } else {
      nav.classList.remove('scrolled');
    }

    lastScrollY = scrollY;
    ticking = false;
  }

  window.addEventListener('scroll', () => {
    if (!ticking) {
      requestAnimationFrame(updateNav);
      ticking = true;
    }
  }, { passive: true });

  /* ----------------------------------------------------------------
     MENÚ HAMBURGUESA
  ---------------------------------------------------------------- */
  let menuOpen = false;

  function openMenu() {
    menuOpen = true;
    navLinks.classList.add('open');
    navBurger.setAttribute('aria-expanded', 'true');
    navBurger.setAttribute('aria-label', 'Cerrar menú');
    document.body.style.overflow = 'hidden';
  }

  function closeMenu() {
    menuOpen = false;
    navLinks.classList.remove('open');
    navBurger.setAttribute('aria-expanded', 'false');
    navBurger.setAttribute('aria-label', 'Abrir menú');
    document.body.style.overflow = '';
  }

  if (navBurger) {
    navBurger.addEventListener('click', () => {
      if (menuOpen) {
        closeMenu();
      } else {
        openMenu();
      }
    });
  }

  // Cerrar al hacer clic en un enlace
  if (navLinks) {
    navLinks.querySelectorAll('a').forEach((link) => {
      link.addEventListener('click', () => {
        if (menuOpen) closeMenu();
      });
    });
  }

  // Cerrar al presionar Escape
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && menuOpen) closeMenu();
  });

  /* ----------------------------------------------------------------
     PARALLAX HERO — Muy sutil, solo en pantallas grandes
  ---------------------------------------------------------------- */
  const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  if (heroParallax && !prefersReducedMotion) {
    window.addEventListener('scroll', () => {
      const scrollY = window.scrollY;
      const heroHeight = document.querySelector('.hero').offsetHeight;

      if (scrollY <= heroHeight) {
        const offset = scrollY * 0.12;
        heroParallax.style.transform = `translateY(${offset}px)`;
      }
    }, { passive: true });
  }

  /* ----------------------------------------------------------------
     CARRUSEL DE TESTIMONIOS
  ---------------------------------------------------------------- */
  if (carouselTrack) {
    const slides = carouselTrack.querySelectorAll('.carousel__slide');
    const dots   = carouselDots ? carouselDots.querySelectorAll('.carousel__dot') : [];
    const total  = slides.length;
    let current  = 0;
    let autoplayTimer = null;

    function goTo(index) {
      // Normalizar índice
      index = ((index % total) + total) % total;
      current = index;

      // Mover track
      carouselTrack.style.transform = `translateX(-${current * 100}%)`;

      // Actualizar dots
      dots.forEach((dot, i) => {
        const isActive = i === current;
        dot.classList.toggle('carousel__dot--active', isActive);
        dot.setAttribute('aria-selected', String(isActive));
      });

      // Actualizar aria de slides
      slides.forEach((slide, i) => {
        slide.setAttribute('aria-hidden', String(i !== current));
      });
    }

    function next() { goTo(current + 1); }
    function prev() { goTo(current - 1); }

    function startAutoplay() {
      stopAutoplay();
      autoplayTimer = setInterval(next, 5500);
    }

    function stopAutoplay() {
      if (autoplayTimer) {
        clearInterval(autoplayTimer);
        autoplayTimer = null;
      }
    }

    // Botones
    if (carouselNext) {
      carouselNext.addEventListener('click', () => {
        next();
        stopAutoplay();
        startAutoplay();
      });
    }

    if (carouselPrev) {
      carouselPrev.addEventListener('click', () => {
        prev();
        stopAutoplay();
        startAutoplay();
      });
    }

    // Dots
    dots.forEach((dot, i) => {
      dot.addEventListener('click', () => {
        goTo(i);
        stopAutoplay();
        startAutoplay();
      });
    });

    // Swipe táctil
    let touchStartX = 0;
    let touchEndX   = 0;

    carouselTrack.addEventListener('touchstart', (e) => {
      touchStartX = e.changedTouches[0].clientX;
    }, { passive: true });

    carouselTrack.addEventListener('touchend', (e) => {
      touchEndX = e.changedTouches[0].clientX;
      const diff = touchStartX - touchEndX;

      if (Math.abs(diff) > 40) {
        if (diff > 0) {
          next();
        } else {
          prev();
        }
        stopAutoplay();
        startAutoplay();
      }
    }, { passive: true });

    // Pausar en hover
    carouselTrack.addEventListener('mouseenter', stopAutoplay);
    carouselTrack.addEventListener('mouseleave', startAutoplay);

    // Teclado dentro del carrusel
    carouselTrack.closest('.carousel').addEventListener('keydown', (e) => {
      if (e.key === 'ArrowLeft') { prev(); stopAutoplay(); startAutoplay(); }
      if (e.key === 'ArrowRight') { next(); stopAutoplay(); startAutoplay(); }
    });

    // Inicializar
    goTo(0);
    startAutoplay();
  }

  /* ----------------------------------------------------------------
     SMOOTH SCROLL — Con offset por el nav fijo
  ---------------------------------------------------------------- */
  document.querySelectorAll('a[href^="#"]').forEach((anchor) => {
    anchor.addEventListener('click', (e) => {
      const href = anchor.getAttribute('href');
      if (href === '#') return;

      const target = document.querySelector(href);
      if (!target) return;

      e.preventDefault();

      const navH = nav ? nav.offsetHeight : 80;
      const top  = target.getBoundingClientRect().top + window.scrollY - navH - 16;

      window.scrollTo({ top, behavior: 'smooth' });
    });
  });

  /* ----------------------------------------------------------------
     MICROINTERACCIONES — Imágenes con zoom suave
  ---------------------------------------------------------------- */
  document.querySelectorAll('.services__universe-img, .about__photo-img, .products__image').forEach((img) => {
    img.closest('[class*="photo"], [class*="universe-visual"], [class*="products__image-frame"]');
    // Las transiciones ya están en CSS, esto es solo para asegurarse
  });

  /* ----------------------------------------------------------------
     LÍNEA DECORATIVA de section-title — Observer dedicado
  ---------------------------------------------------------------- */
  const titleObserver = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add('visible');
          titleObserver.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.3 }
  );

  document.querySelectorAll('.section-title').forEach((el) => {
    titleObserver.observe(el);
  });

  /* ----------------------------------------------------------------
     ACTIVE NAV LINK — Resaltar sección activa al hacer scroll
  ---------------------------------------------------------------- */
  const sections = document.querySelectorAll('section[id]');
  const navLinkEls = document.querySelectorAll('.nav__link');

  const sectionObserver = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          const id = entry.target.id;
          navLinkEls.forEach((link) => {
            link.classList.toggle(
              'nav__link--active',
              link.getAttribute('href') === `#${id}`
            );
          });
        }
      });
    },
    {
      threshold: 0.4,
      rootMargin: `-${nav ? nav.offsetHeight : 80}px 0px 0px 0px`,
    }
  );

  sections.forEach((section) => sectionObserver.observe(section));

  /* ----------------------------------------------------------------
     LAZY LOAD — Para los iframes (el mapa)
  ---------------------------------------------------------------- */
  const iframeObserver = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          const iframe = entry.target;
          const src = iframe.getAttribute('data-src');
          if (src) {
            iframe.src = src;
            iframe.removeAttribute('data-src');
          }
          iframeObserver.unobserve(iframe);
        }
      });
    },
    { rootMargin: '200px' }
  );

  document.querySelectorAll('iframe[data-src]').forEach((iframe) => {
    iframeObserver.observe(iframe);
  });

  /* ----------------------------------------------------------------
     REVEAL DE ITEMS DE SERVICIOS — Stagger animation
  ---------------------------------------------------------------- */
  const serviceItems = document.querySelectorAll('.services__item');

  const serviceObserver = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          const items = entry.target.querySelectorAll('.services__item');
          items.forEach((item, i) => {
            item.style.opacity = '0';
            item.style.transform = 'translateX(-10px)';
            item.style.transition = `opacity 0.4s ease ${i * 0.04}s, transform 0.4s ease ${i * 0.04}s`;

            requestAnimationFrame(() => {
              requestAnimationFrame(() => {
                item.style.opacity = '1';
                item.style.transform = 'translateX(0)';
              });
            });
          });
          serviceObserver.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.1 }
  );

  document.querySelectorAll('.services__list').forEach((list) => {
    serviceObserver.observe(list);
  });

  /* ----------------------------------------------------------------
     INIT — Log de inicio
  ---------------------------------------------------------------- */
  console.log(
    `%cPeluquería y Estética París\n%cDesde ${FOUNDED_YEAR} · ${YEARS_OF_HISTORY} años de historia · Santa Eulària des Riu, Ibiza`,
    'font-family: Georgia, serif; font-size: 18px; font-weight: bold; color: #8B6914;',
    'font-family: sans-serif; font-size: 12px; color: #6B5D4A;'
  );

})();
