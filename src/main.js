import { initI18n } from './i18n/index.js';

document.addEventListener('DOMContentLoaded', () => {
  // Initialize Multilingual (Korean / Japanese) System
  initI18n();

  // =========================================================================
  // 1. Header Navbar Scroll Effect (Throttled with requestAnimationFrame)
  // =========================================================================
  const navbar = document.getElementById('navbar');
  const mobileToggle = document.getElementById('mobile-toggle');
  const navLinks = document.getElementById('nav-links');
  let ticking = false;

  const handleScroll = () => {
    if (window.scrollY > 40) {
      if (!navbar.classList.contains('scrolled')) navbar.classList.add('scrolled');
    } else {
      if (navbar.classList.contains('scrolled')) navbar.classList.remove('scrolled');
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
    navLinks.querySelectorAll('.nav-link').forEach(link => {
      link.addEventListener('click', () => {
        if (navLinks.classList.contains('active')) {
          navLinks.classList.remove('active');
          mobileToggle.setAttribute('aria-expanded', 'false');
        }
      });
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
  
  if ('IntersectionObserver' in window) {
    const numberObserver = new IntersectionObserver((entries, observer) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          const el = entry.target;
          const rawTarget = el.getAttribute('data-target');
          if (rawTarget) {
            const target = parseInt(rawTarget, 10);
            if (!isNaN(target)) {
              let start = 0;
              const duration = 1200;
              const startTime = performance.now();
              const suffix = el.textContent.replace(/[0-9]/g, '');

              const updateCount = (currentTime) => {
                const elapsed = currentTime - startTime;
                const progress = Math.min(elapsed / duration, 1);
                // Ease out expo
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
  // 3. Representative Hero Visual Showcase Slider
  // =========================================================================
  const showcaseSlides = document.querySelectorAll('#showcase-slides .showcase-slide');
  const showcaseDots = document.querySelectorAll('#showcase-dots .dot');
  const showcaseChips = document.querySelectorAll('#showcase-chips .chip-btn');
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
    showcaseInterval = setInterval(nextSlide, 5000);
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

    showcaseDots.forEach((dot, idx) => {
      dot.addEventListener('click', (e) => {
        e.stopPropagation();
        goToSlide(idx);
        startShowcaseAutoplay();
      });
    });

    showcaseChips.forEach((chip, idx) => {
      chip.addEventListener('click', (e) => {
        e.stopPropagation();
        goToSlide(idx);
        startShowcaseAutoplay();
      });
    });

    if (showcaseCard) {
      showcaseCard.addEventListener('mouseenter', stopShowcaseAutoplay, { passive: true });
      showcaseCard.addEventListener('mouseleave', startShowcaseAutoplay, { passive: true });
    }
  }

  // =========================================================================
  // 4. 5 Tour Lineup Tab Switching
  // =========================================================================
  const tabBtns = document.querySelectorAll('#lineup-tabs .tab-btn');
  const tabContents = document.querySelectorAll('.lineup-content-wrapper .tab-content');

  tabBtns.forEach(btn => {
    btn.addEventListener('click', () => {
      const targetTab = btn.getAttribute('data-tab');

      tabBtns.forEach(b => b.classList.remove('active'));
      tabContents.forEach(c => c.classList.remove('active'));

      btn.classList.add('active');
      const activeContent = document.getElementById(targetTab);
      if (activeContent) {
        activeContent.classList.add('active');
      }
    });
  });

  // =========================================================================
  // 5. Gallery Lightbox Modal
  // =========================================================================
  const galleryItems = document.querySelectorAll('.gallery-item');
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
    if (lightbox) {
      lightbox.classList.remove('active');
      document.body.style.overflow = '';
    }
  }

  galleryItems.forEach(item => {
    item.addEventListener('click', () => {
      const imgSrc = item.getAttribute('data-src');
      if (imgSrc) openLightbox(imgSrc);
    });
  });

  if (lightboxClose) {
    lightboxClose.addEventListener('click', closeLightbox);
  }

  if (lightbox) {
    lightbox.addEventListener('click', (e) => {
      if (e.target === lightbox) closeLightbox();
    });
  }

  // =========================================================================
  // 6. FAQ Accordion Toggle
  // =========================================================================
  const faqItems = document.querySelectorAll('.faq-item');

  faqItems.forEach(item => {
    const questionBtn = item.querySelector('.faq-question');
    if (questionBtn) {
      questionBtn.addEventListener('click', () => {
        const isActive = item.classList.contains('active');
        
        faqItems.forEach(i => {
          i.classList.remove('active');
          const btn = i.querySelector('.faq-question');
          if (btn) btn.setAttribute('aria-expanded', 'false');
        });

        if (!isActive) {
          item.classList.add('active');
          questionBtn.setAttribute('aria-expanded', 'true');
        }
      });
    }
  });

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
    const closeBtns = modal.querySelectorAll('.policy-modal-close, .policy-close-btn');
    closeBtns.forEach(btn => {
      btn.addEventListener('click', () => closePolicyModal(modal));
    });

    modal.addEventListener('click', (e) => {
      if (e.target === modal) {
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
