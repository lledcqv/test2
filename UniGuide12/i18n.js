// ==================== GLOBAL TRANSLATION SYSTEM ====================
let currentLang = localStorage.getItem('lang') || 'en';
let uiData = null;
let homeData = null;

// Simple function to get nested values
function getValue(obj, path) {
  try {
    return path.split('.').reduce((current, key) => current[key], obj);
  } catch (e) {
    return null;
  }
}

// Load translations
async function loadTranslations() {
  try {
    // Load main UI translations
    const uiRes = await fetch('data/ui.json');
    uiData = await uiRes.json();
    console.log('UI data loaded');
    
    // Load home translations (optional for other pages)
    const homeRes = await fetch('data/home-translations.json').catch(() => null);
    if (homeRes && homeRes.ok) {
      homeData = await homeRes.json();
      console.log('Home data loaded');
    }
    
    return true;
  } catch (error) {
    console.error('Error loading translations:', error);
    return false;
  }
}

// Translation function
function t(key) {
  if (!key) return '';
  
  // For home page keys (starting with 'home.')
  if (key.startsWith('home.') && homeData) {
    const value = getValue(homeData, key);
    if (value && value[currentLang]) {
      return value[currentLang];
    }
    if (value && value.en) {
      return value.en;
    }
    return key;
  }
  
  // For regular UI keys
  if (uiData && uiData.ui && uiData.ui[key]) {
    return uiData.ui[key][currentLang] || uiData.ui[key].en || key;
  }
  
  return key;
}

// Pick language from object
function pickLang(obj) {
  if (!obj) return '';
  return obj[currentLang] || obj.en || obj.ar || obj.ku || '';
}

// Apply translations to page
function applyTranslations() {
  // Translate all elements with data-i18n
  document.querySelectorAll('[data-i18n]').forEach(el => {
    const key = el.getAttribute('data-i18n');
    const value = t(key);
    if (value) {
      el.textContent = value;
    }
  });

  // Translate placeholders
  document.querySelectorAll('[data-i18n-placeholder]').forEach(el => {
    const key = el.getAttribute('data-i18n-placeholder');
    const value = t(key);
    if (value) {
      el.placeholder = value;
    }
  });

  // Translate page title
  const titleEl = document.querySelector('title[data-i18n]');
  if (titleEl) {
    document.title = t(titleEl.getAttribute('data-i18n'));
  }

  // Update language dropdown button
  const dropdownSpan = document.querySelector('.lang-dropdown-btn span');
  if (dropdownSpan) {
    const langNames = { en: 'English', ku: 'کوردی', ar: 'العربية' };
    dropdownSpan.textContent = langNames[currentLang];
  }

  // Update active state in dropdown
  document.querySelectorAll('.lang-dropdown-item').forEach(item => {
    const lang = item.dataset.lang;
    if (lang === currentLang) {
      item.classList.add('active');
    } else {
      item.classList.remove('active');
    }
  });
}

// Change language
async function setLang(lang) {
  currentLang = lang;
  localStorage.setItem('lang', lang);
  applyTranslations();
}

// Initialize language dropdown
function initLanguageDropdown() {
  const dropdownBtn = document.querySelector('.lang-dropdown-btn');
  const dropdownMenu = document.querySelector('.lang-dropdown-menu');
  
  if (dropdownBtn && dropdownMenu) {
    dropdownBtn.addEventListener('click', (e) => {
      e.stopPropagation();
      dropdownBtn.classList.toggle('active');
      dropdownMenu.classList.toggle('active');
    });
    
    document.addEventListener('click', (e) => {
      if (!dropdownBtn.contains(e.target) && !dropdownMenu.contains(e.target)) {
        dropdownBtn.classList.remove('active');
        dropdownMenu.classList.remove('active');
      }
    });
    
    dropdownMenu.querySelectorAll('.lang-dropdown-item').forEach(item => {
      item.addEventListener('click', () => {
        setLang(item.dataset.lang);
        dropdownBtn.classList.remove('active');
        dropdownMenu.classList.remove('active');
      });
    });
  }
}

// Initialize mobile menu
function initMobileMenu() {
  const menuToggle = document.getElementById('menuToggle');
  const navLinks = document.querySelectorAll('.nav-links');
  
  if (menuToggle) {
    menuToggle.addEventListener('click', () => {
      navLinks.forEach(list => list.classList.toggle('active'));
    });
  }
}

// Initialize everything
async function initI18n() {
  await loadTranslations();
  applyTranslations();
  initLanguageDropdown();
  initMobileMenu();
}

// Make functions globally available
window.setLang = setLang;
window.pickLang = pickLang;
window.t = t;
window.initI18n = initI18n;