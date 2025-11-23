/* ===================================
   Main Application Controller
   Toolizy - by Dr.Adam
   =================================== */

/**
 * Initialize application
 */
document.addEventListener('DOMContentLoaded', () => {
    console.log('🖼️ Toolizy - Image Compressor & Converter');
    console.log('👨‍⚕️ Created by Dr.Adam');
    console.log('🔒 All processing happens locally in your browser');

    // Initialize language
    initLanguage();

    // Initialize modules
    initCompressor();
    initConverter();

    // Initialize UI controls
    initThemeToggle();
    initLanguageToggle();
    initTabNavigation();

    // Load user preferences
    loadUserPreferences();
});

/**
 * Initialize theme toggle
 */
function initThemeToggle() {
    const themeToggle = document.getElementById('themeToggle');
    const themeIcon = themeToggle.querySelector('.theme-icon');

    themeToggle.addEventListener('click', () => {
        document.body.classList.toggle('dark-mode');

        // Update icon
        if (document.body.classList.contains('dark-mode')) {
            themeIcon.textContent = '☀️';
            localStorage.setItem('toolizy-theme', 'dark');
        } else {
            themeIcon.textContent = '🌙';
            localStorage.setItem('toolizy-theme', 'light');
        }
    });
}

/**
 * Initialize language toggle
 */
function initLanguageToggle() {
    const languageToggle = document.getElementById('languageToggle');

    languageToggle.addEventListener('click', () => {
        toggleLanguage();
    });
}

/**
 * Initialize tab navigation
 */
function initTabNavigation() {
    const tabBtns = document.querySelectorAll('.tab-btn');
    const tabContents = document.querySelectorAll('.tab-content');

    tabBtns.forEach(btn => {
        btn.addEventListener('click', () => {
            const targetTab = btn.getAttribute('data-tab');

            // Remove active class from all tabs
            tabBtns.forEach(b => b.classList.remove('active'));
            tabContents.forEach(c => c.classList.remove('active'));

            // Add active class to clicked tab
            btn.classList.add('active');
            document.getElementById(targetTab).classList.add('active');
        });
    });
}

/**
 * Load user preferences from localStorage
 */
function loadUserPreferences() {
    // Load theme
    const savedTheme = localStorage.getItem('toolizy-theme');
    if (savedTheme === 'dark') {
        document.body.classList.add('dark-mode');
        const themeIcon = document.querySelector('.theme-icon');
        if (themeIcon) {
            themeIcon.textContent = '☀️';
        }
    }
}

/**
 * Handle window beforeunload (warn if files are being processed)
 */
window.addEventListener('beforeunload', (e) => {
    if (compressorState.files.length > 0 || converterState.files.length > 0) {
        e.preventDefault();
        e.returnValue = '';
    }
});

/**
 * Handle window resize for responsive adjustments
 */
let resizeTimer;
window.addEventListener('resize', () => {
    clearTimeout(resizeTimer);
    resizeTimer = setTimeout(() => {
        // Any responsive adjustments can go here
    }, 250);
});

/**
 * Performance optimization: Cleanup preview URLs on page hide
 */
document.addEventListener('visibilitychange', () => {
    if (document.hidden) {
        // Cleanup can be implemented here if needed
    }
});

// Service Worker registration (optional, for PWA functionality)
if ('serviceWorker' in navigator && window.location.protocol === 'https:') {
    // Uncomment to enable service worker
    // navigator.serviceWorker.register('/sw.js').catch(() => {});
}
