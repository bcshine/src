// GODANI TOUR (고다니투어) Official Web Application Script

document.addEventListener('DOMContentLoaded', () => {

  // 1. Header Navbar Scroll Effect & Mobile Menu Toggle
  const navbar = document.getElementById('navbar');
  const mobileToggle = document.getElementById('mobile-toggle');
  const navLinks = document.getElementById('nav-links');

  window.addEventListener('scroll', () => {
    if (window.scrollY > 50) {
      navbar.classList.add('scrolled');
    } else {
      navbar.classList.remove('scrolled');
    }
  });

  if (mobileToggle) {
    mobileToggle.addEventListener('click', () => {
      navLinks.classList.toggle('active');
    });
  }

  // Close mobile nav when clicking a link
  document.querySelectorAll('.nav-link').forEach(link => {
    link.addEventListener('click', () => {
      if (navLinks.classList.contains('active')) {
        navLinks.classList.remove('active');
      }
    });
  });

  // 2. Representative Hero Visual Showcase Slider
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
    // Initial start
    goToSlide(0);
    startShowcaseAutoplay();

    // Prev / Next button clicks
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

    // Dot indicators clicks
    showcaseDots.forEach((dot, idx) => {
      dot.addEventListener('click', (e) => {
        e.stopPropagation();
        goToSlide(idx);
        startShowcaseAutoplay();
      });
    });

    // Category chips clicks
    showcaseChips.forEach((chip, idx) => {
      chip.addEventListener('click', (e) => {
        e.stopPropagation();
        goToSlide(idx);
        startShowcaseAutoplay();
      });
    });

    // Pause on hover over showcase card
    if (showcaseCard) {
      showcaseCard.addEventListener('mouseenter', stopShowcaseAutoplay);
      showcaseCard.addEventListener('mouseleave', startShowcaseAutoplay);
    }
  }

  // 3. 5 Tour Lineup Tab Switching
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

  // 4. Gallery Lightbox Modal
  const galleryItems = document.querySelectorAll('.gallery-item');
  const lightbox = document.getElementById('lightbox');
  const lightboxImg = document.getElementById('lightbox-img');
  const lightboxClose = document.getElementById('lightbox-close');

  galleryItems.forEach(item => {
    item.addEventListener('click', () => {
      const imgSrc = item.getAttribute('data-src');
      if (imgSrc && lightboxImg && lightbox) {
        lightboxImg.src = imgSrc;
        lightbox.classList.add('active');
      }
    });
  });

  if (lightboxClose && lightbox) {
    lightboxClose.addEventListener('click', () => {
      lightbox.classList.remove('active');
    });

    lightbox.addEventListener('click', (e) => {
      if (e.target === lightbox) {
        lightbox.classList.remove('active');
      }
    });
  }

  // 5. FAQ Accordion Toggle
  const faqItems = document.querySelectorAll('.faq-item');

  faqItems.forEach(item => {
    const questionBtn = item.querySelector('.faq-question');
    if (questionBtn) {
      questionBtn.addEventListener('click', () => {
        const isActive = item.classList.contains('active');
        
        // Collapse all
        faqItems.forEach(i => i.classList.remove('active'));

        // If wasn't active before, expand clicked item
        if (!isActive) {
          item.classList.add('active');
        }
      });
    }
  });

  // 6. Policy & Terms Modals (개인정보처리방침 / 이용약관)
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
      const anyActive = policyModals.some(m => m.classList.contains('active'));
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

  // Close triggers inside policy modals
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

  // Close on Escape key
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
      policyModals.forEach(modal => closePolicyModal(modal));
      if (lightbox && lightbox.classList.contains('active')) {
        lightbox.classList.remove('active');
      }
    }
  });

});

