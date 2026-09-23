// GODANI TOUR i18n Engine
import { translations } from './translations.js';

const STORAGE_KEY = 'godani_preferred_lang';

export function getInitialLanguage() {
  const saved = localStorage.getItem(STORAGE_KEY);
  if (saved && (saved === 'ko' || saved === 'ja')) {
    return saved;
  }
  // Check browser language
  const navLang = (navigator.language || navigator.userLanguage || '').toLowerCase();
  if (navLang.startsWith('ja')) {
    return 'ja';
  }
  return 'ko';
}

let currentLang = getInitialLanguage();

/**
 * Resolve nested object key path like "hero.stats.stat1_num"
 */
function getNestedValue(obj, keyPath) {
  if (!obj || !keyPath) return null;
  const parts = keyPath.split('.');
  let current = obj;
  for (const part of parts) {
    if (current && typeof current === 'object' && part in current) {
      current = current[part];
    } else {
      return null;
    }
  }
  return current;
}

export function getCurrentLanguage() {
  return currentLang;
}

export function setLanguage(lang) {
  if (lang !== 'ko' && lang !== 'ja') return;
  currentLang = lang;
  try {
    localStorage.setItem(STORAGE_KEY, lang);
  } catch (e) {
    console.warn('localStorage not accessible for language preference', e);
  }

  const dict = translations[lang] || translations.ko;

  // 1. Update HTML lang attribute
  document.documentElement.lang = lang;
  document.documentElement.setAttribute('data-lang', lang);

  // 2. Update Document Title and Meta Description
  if (dict.meta) {
    if (dict.meta.title) document.title = dict.meta.title;
    const metaDesc = document.querySelector('meta[name="description"]');
    if (metaDesc && dict.meta.description) {
      metaDesc.setAttribute('content', dict.meta.description);
    }
    const ogTitle = document.querySelector('meta[property="og:title"]');
    if (ogTitle && dict.meta.title) {
      ogTitle.setAttribute('content', dict.meta.title);
    }
    const ogDesc = document.querySelector('meta[property="og:description"]');
    if (ogDesc && dict.meta.description) {
      ogDesc.setAttribute('content', dict.meta.description);
    }
  }

  // 3. Update Text Content (data-i18n)
  document.querySelectorAll('[data-i18n]').forEach(el => {
    const key = el.getAttribute('data-i18n');
    const val = getNestedValue(dict, key);
    if (val !== null && val !== undefined) {
      el.textContent = val;
    }
  });

  // 4. Update HTML Content (data-i18n-html)
  document.querySelectorAll('[data-i18n-html]').forEach(el => {
    const key = el.getAttribute('data-i18n-html');
    const val = getNestedValue(dict, key);
    if (val !== null && val !== undefined) {
      el.innerHTML = val;
    }
  });

  // 5. Update Attributes (data-i18n-attr="attr1:key.path,attr2:key.path")
  document.querySelectorAll('[data-i18n-attr]').forEach(el => {
    const attrPairs = el.getAttribute('data-i18n-attr').split(',');
    attrPairs.forEach(pair => {
      const [attr, key] = pair.split(':').map(s => s.trim());
      if (attr && key) {
        const val = getNestedValue(dict, key);
        if (val !== null && val !== undefined) {
          el.setAttribute(attr, val);
        }
      }
    });
  });

  // 6. Update Language Switcher UI Active State
  document.querySelectorAll('.lang-btn').forEach(btn => {
    const btnLang = btn.getAttribute('data-lang');
    if (btnLang === lang) {
      btn.classList.add('active');
      btn.setAttribute('aria-pressed', 'true');
    } else {
      btn.classList.remove('active');
      btn.setAttribute('aria-pressed', 'false');
    }
  });

  // 7. Update Consultation buttons (KakaoTalk vs Global/LINE)
  updateConsultationLinks(lang, dict);

  // 8. Dispatch Custom Event for external hooks
  window.dispatchEvent(new CustomEvent('godani-lang-changed', {
    detail: { lang, dict }
  }));
}

function updateConsultationLinks(lang, dict) {
  const kakaoSvgs = document.querySelectorAll('.kakao-svg');
  const kakaoButtons = document.querySelectorAll('.btn-kakao, .nav-kakao, .floating-kakao-btn');
  
  if (lang === 'ja') {
    // Japanese consultation adjustments
    document.querySelectorAll('.nav-kakao span').forEach(el => {
      el.textContent = dict.nav.consultBtn;
    });
    document.querySelectorAll('.floating-kakao-text').forEach(el => {
      el.textContent = dict.floating.text;
    });
    const floatingBtn = document.getElementById('floating-kakao');
    if (floatingBtn) {
      floatingBtn.setAttribute('aria-label', dict.floating.aria);
    }
  } else {
    // Korean consultation adjustments
    document.querySelectorAll('.nav-kakao span').forEach(el => {
      el.textContent = dict.nav.consultBtn;
    });
    document.querySelectorAll('.floating-kakao-text').forEach(el => {
      el.textContent = dict.floating.text;
    });
    const floatingBtn = document.getElementById('floating-kakao');
    if (floatingBtn) {
      floatingBtn.setAttribute('aria-label', dict.floating.aria);
    }
  }
}

/**
 * Initialize i18n system and bind click handlers
 */
export function initI18n() {
  // Bind click handlers on language buttons
  document.querySelectorAll('.lang-btn').forEach(btn => {
    btn.addEventListener('click', (e) => {
      e.preventDefault();
      const targetLang = btn.getAttribute('data-lang');
      if (targetLang && targetLang !== currentLang) {
        setLanguage(targetLang);
      }
    });
  });

  // Apply initial language
  setLanguage(currentLang);
}
