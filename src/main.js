import { initI18n } from './i18n/index.js';

document.addEventListener('DOMContentLoaded', () => {
  // Initialize Multilingual (Korean / English / Japanese) System
  initI18n();

  // =========================================================================
  // 1. Header Navbar Scroll Effect (Throttled with requestAnimationFrame)
  // =========================================================================
  const navbar = document.getElementById('navbar');
  const mobileToggle = document.getElementById('mobile-toggle');
  const navLinks = document.getElementById('nav-links');
  let ticking = false;

  const handleScroll = () => {
    if (navbar) {
      navbar.classList.toggle('scrolled', window.scrollY > 40);
    }
    ticking = false;
  };

  window.addEventListener('scroll', () => {
    if (!ticking) {
      window.requestAnimationFrame(handleScroll);
      ticking = true;
    }
  }, { passive: true });

  if (mobileToggle && navLinks) {
    mobileToggle.addEventListener('click', () => {
      const isExpanded = navLinks.classList.toggle('active');
      mobileToggle.setAttribute('aria-expanded', String(isExpanded));
    });

    // Close mobile nav when clicking a link
    navLinks.addEventListener('click', (e) => {
      const link = e.target.closest('.nav-link');
      if (link && navLinks.classList.contains('active')) {
        navLinks.classList.remove('active');
        mobileToggle.setAttribute('aria-expanded', 'false');
      }
    });

    // Close mobile nav when clicking outside
    document.addEventListener('click', (e) => {
      if (navLinks.classList.contains('active') && !navLinks.contains(e.target) && !mobileToggle.contains(e.target)) {
        navLinks.classList.remove('active');
        mobileToggle.setAttribute('aria-expanded', 'false');
      }
    });
  }

  // =========================================================================
  // 2. Animated Number Counters on Scroll (IntersectionObserver)
  // =========================================================================
  const animatedNumbers = document.querySelectorAll('.stat-number[data-target], .pnum');
  let langGeneration = 0;

  window.addEventListener('godani-lang-changed', () => {
    langGeneration += 1;
  });
  
  if ('IntersectionObserver' in window && animatedNumbers.length > 0) {
    const numberObserver = new IntersectionObserver((entries, observer) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          const el = entry.target;
          const rawTarget = el.getAttribute('data-target');
          if (rawTarget) {
            const target = parseInt(rawTarget, 10);
            if (!isNaN(target)) {
              const startGen = langGeneration;
              const duration = 1200;
              const startTime = performance.now();
              const suffix = el.textContent.replace(/[0-9]/g, '');

              const updateCount = (currentTime) => {
                if (langGeneration !== startGen) return;
                const elapsed = currentTime - startTime;
                const progress = Math.min(elapsed / duration, 1);
                // Ease out exponential curve for smooth deceleration
                const easeProgress = progress === 1 ? 1 : 1 - Math.pow(2, -10 * progress);
                const current = Math.floor(easeProgress * target);
                el.textContent = current + suffix;

                if (progress < 1) {
                  requestAnimationFrame(updateCount);
                } else {
                  el.textContent = target + suffix;
                }
              };
              requestAnimationFrame(updateCount);
            }
          }
          observer.unobserve(el);
        }
      });
    }, { threshold: 0.2 });

    animatedNumbers.forEach(el => numberObserver.observe(el));
  }

  // =========================================================================
  // 3. Representative Hero Visual Showcase Slider (Optimized with Visibility API)
  // =========================================================================
  const showcaseSlides = Array.from(document.querySelectorAll('#showcase-slides .showcase-slide'));
  const dotsContainer = document.getElementById('showcase-dots');
  const chipsContainer = document.getElementById('showcase-chips');
  const showcaseDots = dotsContainer ? Array.from(dotsContainer.querySelectorAll('.dot')) : [];
  const showcaseChips = chipsContainer ? Array.from(chipsContainer.querySelectorAll('.chip-btn')) : [];
  const prevBtn = document.getElementById('showcase-prev');
  const nextBtn = document.getElementById('showcase-next');
  const showcaseCard = document.getElementById('hero-showcase');

  let currentShowcaseIndex = 0;
  let showcaseInterval = null;
  const totalSlides = showcaseSlides.length;

  function goToSlide(index) {
    if (totalSlides === 0) return;
    
    currentShowcaseIndex = ((index % totalSlides) + totalSlides) % totalSlides;

    showcaseSlides.forEach((slide, i) => {
      slide.classList.toggle('active', i === currentShowcaseIndex);
    });

    showcaseDots.forEach((dot, i) => {
      dot.classList.toggle('active', i === currentShowcaseIndex);
    });

    showcaseChips.forEach((chip, i) => {
      chip.classList.toggle('active', i === currentShowcaseIndex);
    });
  }

  function nextSlide() {
    goToSlide(currentShowcaseIndex + 1);
  }

  function prevSlide() {
    goToSlide(currentShowcaseIndex - 1);
  }

  function startShowcaseAutoplay() {
    stopShowcaseAutoplay();
    if (totalSlides > 1) {
      showcaseInterval = setInterval(nextSlide, 5000);
    }
  }

  function stopShowcaseAutoplay() {
    if (showcaseInterval) {
      clearInterval(showcaseInterval);
      showcaseInterval = null;
    }
  }

  if (totalSlides > 0) {
    goToSlide(0);
    startShowcaseAutoplay();

    if (prevBtn) {
      prevBtn.addEventListener('click', (e) => {
        e.stopPropagation();
        prevSlide();
        startShowcaseAutoplay();
      });
    }

    if (nextBtn) {
      nextBtn.addEventListener('click', (e) => {
        e.stopPropagation();
        nextSlide();
        startShowcaseAutoplay();
      });
    }

    // Event Delegation for Dots
    if (dotsContainer) {
      dotsContainer.addEventListener('click', (e) => {
        const dot = e.target.closest('.dot');
        if (!dot) return;
        e.stopPropagation();
        const idx = parseInt(dot.getAttribute('data-index'), 10);
        if (!isNaN(idx)) {
          goToSlide(idx);
          startShowcaseAutoplay();
        }
      });
    }

    // Event Delegation for Chips
    if (chipsContainer) {
      chipsContainer.addEventListener('click', (e) => {
        const chip = e.target.closest('.chip-btn');
        if (!chip) return;
        e.stopPropagation();
        const idx = parseInt(chip.getAttribute('data-slide'), 10);
        if (!isNaN(idx)) {
          goToSlide(idx);
          startShowcaseAutoplay();
        }
      });
    }

    // Hover pause/resume on desktop
    if (showcaseCard) {
      showcaseCard.addEventListener('mouseenter', stopShowcaseAutoplay, { passive: true });
      showcaseCard.addEventListener('mouseleave', startShowcaseAutoplay, { passive: true });
    }

    // Page Visibility API to save battery/CPU when tab is inactive
    document.addEventListener('visibilitychange', () => {
      if (document.hidden) {
        stopShowcaseAutoplay();
      } else {
        startShowcaseAutoplay();
      }
    });
  }

  // =========================================================================
  // 4. 5 Tour Lineup Tab Switching (Event Delegation + Accessibility)
  // =========================================================================
  const lineupTabs = document.getElementById('lineup-tabs');
  const tabContents = Array.from(document.querySelectorAll('.lineup-content-wrapper .tab-content'));

  if (lineupTabs) {
    const tabBtns = Array.from(lineupTabs.querySelectorAll('.tab-btn'));

    lineupTabs.addEventListener('click', (e) => {
      const btn = e.target.closest('.tab-btn');
      if (!btn) return;
      const targetTab = btn.getAttribute('data-tab');

      tabBtns.forEach(b => {
        const isTarget = (b === btn);
        b.classList.toggle('active', isTarget);
        b.setAttribute('aria-selected', String(isTarget));
      });

      tabContents.forEach(c => {
        c.classList.toggle('active', c.id === targetTab);
      });
    });
  }

  // =========================================================================
  // 5. Gallery Lightbox Modal (Event Delegation + Accessibility)
  // =========================================================================
  const galleryGrid = document.getElementById('gallery-grid');
  const lightbox = document.getElementById('lightbox');
  const lightboxImg = document.getElementById('lightbox-img');
  const lightboxClose = document.getElementById('lightbox-close');

  function openLightbox(src) {
    if (lightbox && lightboxImg && src) {
      lightboxImg.src = src;
      lightbox.classList.add('active');
      document.body.style.overflow = 'hidden';
    }
  }

  function closeLightbox() {
    if (lightbox && lightbox.classList.contains('active')) {
      lightbox.classList.remove('active');
      if (!policyModals.some(m => m.classList.contains('active'))) {
        document.body.style.overflow = '';
      }
    }
  }

  if (galleryGrid) {
    galleryGrid.addEventListener('click', (e) => {
      const item = e.target.closest('.gallery-item');
      if (!item) return;
      const imgSrc = item.getAttribute('data-src');
      if (imgSrc) openLightbox(imgSrc);
    });
  }

  if (lightboxClose) {
    lightboxClose.addEventListener('click', closeLightbox);
  }

  if (lightbox) {
    lightbox.addEventListener('click', (e) => {
      if (e.target === lightbox) closeLightbox();
    });
  }

  // =========================================================================
  // 6. FAQ Accordion (Event Delegation + Accessibility)
  // =========================================================================
  const faqAccordion = document.getElementById('faq-accordion');

  if (faqAccordion) {
    faqAccordion.addEventListener('click', (e) => {
      const questionBtn = e.target.closest('.faq-question');
      if (!questionBtn) return;
      const item = questionBtn.closest('.faq-item');
      if (!item) return;

      const isCurrentlyActive = item.classList.contains('active');

      faqAccordion.querySelectorAll('.faq-item').forEach(i => {
        i.classList.remove('active');
        const btn = i.querySelector('.faq-question');
        if (btn) btn.setAttribute('aria-expanded', 'false');
      });

      if (!isCurrentlyActive) {
        item.classList.add('active');
        questionBtn.setAttribute('aria-expanded', 'true');
      }
    });
  }

  // =========================================================================
  // 7. Policy & Terms Modals (개인정보처리방침 / 이용약관)
  // =========================================================================
  const btnPrivacy = document.getElementById('btn-privacy');
  const btnTerms = document.getElementById('btn-terms');
  const modalPrivacy = document.getElementById('modal-privacy');
  const modalTerms = document.getElementById('modal-terms');
  const policyModals = [modalPrivacy, modalTerms].filter(Boolean);

  function openPolicyModal(modal) {
    if (modal) {
      modal.classList.add('active');
      document.body.style.overflow = 'hidden';
    }
  }

  function closePolicyModal(modal) {
    if (modal) {
      modal.classList.remove('active');
      const anyActive = policyModals.some(m => m.classList.contains('active')) || (lightbox && lightbox.classList.contains('active'));
      if (!anyActive) {
        document.body.style.overflow = '';
      }
    }
  }

  if (btnPrivacy && modalPrivacy) {
    btnPrivacy.addEventListener('click', (e) => {
      e.preventDefault();
      openPolicyModal(modalPrivacy);
    });
  }

  if (btnTerms && modalTerms) {
    btnTerms.addEventListener('click', (e) => {
      e.preventDefault();
      openPolicyModal(modalTerms);
    });
  }

  policyModals.forEach(modal => {
    modal.addEventListener('click', (e) => {
      if (e.target === modal || e.target.closest('.policy-modal-close, .policy-close-btn')) {
        closePolicyModal(modal);
      }
    });
  });

  // Global Escape Key Listener for all open modals
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
      policyModals.forEach(modal => closePolicyModal(modal));
      closeLightbox();
    }
  });

});
