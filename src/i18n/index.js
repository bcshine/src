// GODANI TOUR i18n Engine - Optimized & Cached
import { translations } from './translations.js';

const STORAGE_KEY = 'godani_preferred_lang';
const SUPPORTED_LANGS = ['ko', 'en', 'ja'];

export function getInitialLanguage() {
  try {
    const params = new URLSearchParams(window.location.search);
    const queryLang = (params.get('lang') || '').toLowerCase();
    if (SUPPORTED_LANGS.includes(queryLang)) return queryLang;
  } catch (e) {
    // ignore
  }

  try {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (SUPPORTED_LANGS.includes(saved)) return saved;
  } catch (e) {
    // ignore
  }

  // Check browser language
  const navLang = (navigator.language || navigator.userLanguage || '').toLowerCase();
  if (navLang.startsWith('ja')) return 'ja';
  if (navLang.startsWith('en')) return 'en';
  return 'ko';
}

let currentLang = getInitialLanguage();

// Cached DOM references to avoid repeated querySelectorAll traversals
let cachedElements = null;
const pathCache = new Map();

function getNestedValue(obj, keyPath) {
  if (!obj || !keyPath) return null;
  
  let parts = pathCache.get(keyPath);
  if (!parts) {
    parts = keyPath.split('.');
    pathCache.set(keyPath, parts);
  }

  let current = obj;
  for (let i = 0; i < parts.length; i++) {
    if (current && typeof current === 'object' && parts[i] in current) {
      current = current[parts[i]];
    } else {
      return null;
    }
  }
  return current;
}

export function getCurrentLanguage() {
  return currentLang;
}

function initDOMCache() {
  if (cachedElements) return;

  const i18nText = [];
  document.querySelectorAll('[data-i18n]').forEach(el => {
    i18nText.push({ el, key: el.getAttribute('data-i18n') });
  });

  const i18nHtml = [];
  document.querySelectorAll('[data-i18n-html]').forEach(el => {
    i18nHtml.push({ el, key: el.getAttribute('data-i18n-html') });
  });

  const i18nAttrs = [];
  document.querySelectorAll('[data-i18n-attr]').forEach(el => {
    const pairs = el.getAttribute('data-i18n-attr').split(',').map(pair => {
      const [attr, key] = pair.split(':').map(s => s.trim());
      return { attr, key };
    }).filter(p => p.attr && p.key);
    i18nAttrs.push({ el, pairs });
  });

  cachedElements = {
    i18nText,
    i18nHtml,
    i18nAttrs,
    langBtns: Array.from(document.querySelectorAll('.lang-btn')),
    metaDesc: document.querySelector('meta[name="description"]'),
    ogTitle: document.querySelector('meta[property="og:title"]'),
    ogDesc: document.querySelector('meta[property="og:description"]'),
    floatingKakao: document.getElementById('floating-kakao'),
    floatingLine: document.getElementById('floating-line'),
    navKakaoSpans: Array.from(document.querySelectorAll('.nav-kakao span'))
  };
}

export function setLanguage(lang, forceUpdate = false) {
  if (!SUPPORTED_LANGS.includes(lang)) return;
  const isLanguageChanged = lang !== currentLang;
  currentLang = lang;

  try {
    localStorage.setItem(STORAGE_KEY, lang);
  } catch (e) {
    // ignore
  }

  initDOMCache();

  // 1. Update HTML lang attributes
  document.documentElement.lang = lang;
  document.documentElement.setAttribute('data-lang', lang);

  // Update switcher buttons UI
  cachedElements.langBtns.forEach(btn => {
    const isActive = btn.getAttribute('data-lang') === lang;
    btn.classList.toggle('active', isActive);
    btn.setAttribute('aria-pressed', String(isActive));
  });

  // If initial load and lang is Korean and not forced, static HTML is already in Korean!
  if (!isLanguageChanged && lang === 'ko' && !forceUpdate) {
    return;
  }

  const dict = translations[lang] || translations.ko;

  // 2. Update Document Title and Meta Description
  if (dict.meta) {
    if (dict.meta.title) document.title = dict.meta.title;
    if (cachedElements.metaDesc && dict.meta.description) {
      cachedElements.metaDesc.setAttribute('content', dict.meta.description);
    }
    if (cachedElements.ogTitle && dict.meta.title) {
      cachedElements.ogTitle.setAttribute('content', dict.meta.title);
    }
    if (cachedElements.ogDesc && dict.meta.description) {
      cachedElements.ogDesc.setAttribute('content', dict.meta.description);
    }
  }

  // 3. Fast Text Content Update
  const textLen = cachedElements.i18nText.length;
  for (let i = 0; i < textLen; i++) {
    const item = cachedElements.i18nText[i];
    const val = getNestedValue(dict, item.key);
    if (val !== null && val !== undefined) {
      item.el.textContent = val;
    }
  }

  // 4. Fast HTML Content Update
  const htmlLen = cachedElements.i18nHtml.length;
  for (let i = 0; i < htmlLen; i++) {
    const item = cachedElements.i18nHtml[i];
    const val = getNestedValue(dict, item.key);
    if (val !== null && val !== undefined) {
      item.el.innerHTML = val;
    }
  }

  // 5. Fast Attributes Update
  const attrLen = cachedElements.i18nAttrs.length;
  for (let i = 0; i < attrLen; i++) {
    const item = cachedElements.i18nAttrs[i];
    for (let j = 0; j < item.pairs.length; j++) {
      const p = item.pairs[j];
      const val = getNestedValue(dict, p.key);
      if (val !== null && val !== undefined) {
        item.el.setAttribute(p.attr, val);
      }
    }
  }

  // 6. Update Consultation buttons
  if (dict.nav && dict.nav.consultBtn) {
    cachedElements.navKakaoSpans.forEach(el => {
      el.textContent = dict.nav.consultBtn;
    });
  }

  if (dict.floating) {
    if (cachedElements.floatingKakao && dict.floating.kakaoAria) {
      cachedElements.floatingKakao.setAttribute('aria-label', dict.floating.kakaoAria);
    }
    if (cachedElements.floatingLine && dict.floating.lineAria) {
      cachedElements.floatingLine.setAttribute('aria-label', dict.floating.lineAria);
    }
  }

  // 7. Dispatch Event for external hooks
  window.dispatchEvent(new CustomEvent('godani-lang-changed', {
    detail: { lang, dict }
  }));
}

/**
 * Initialize i18n system with Event Delegation on switcher container
 */
export function initI18n() {
  initDOMCache();

  const switcher = document.getElementById('lang-switcher');
  if (switcher) {
    switcher.addEventListener('click', (e) => {
      const btn = e.target.closest('.lang-btn');
      if (!btn) return;
      e.preventDefault();
      const targetLang = btn.getAttribute('data-lang');
      if (targetLang && targetLang !== currentLang) {
        setLanguage(targetLang, true);
      }
    });
  }

  // Apply initial language
  setLanguage(currentLang, currentLang !== 'ko');
}
