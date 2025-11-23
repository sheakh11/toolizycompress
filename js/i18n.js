/* ===================================
   Internationalization (i18n)
   Toolizy - by Dr.Adam
   =================================== */

const translations = {
    en: {
        // Branding
        byDrAdam: 'by Dr.Adam',
        createdBy: 'Created by Dr.Adam',

        // Hero
        heroTitle: 'Professional Image Tools',
        heroSubtitle: 'Compress and convert images instantly in your browser',
        privacyMessage: 'Your privacy matters. All processing happens locally - your images never leave your device.',

        // Tabs
        tabCompress: 'Image Compressor',
        tabConvert: 'Image Converter',

        // Compressor
        compressorTitle: 'Compress Your Images',
        compressorDesc: 'Reduce image size while maintaining quality. Supports JPG, PNG, and WEBP formats.',

        // Converter
        converterTitle: 'Convert Image Formats',
        converterDesc: 'Convert images between PNG, JPG, WEBP, GIF, BMP, and more formats.',

        // Upload
        uploadTitle: 'Drop images here or click to browse',
        uploadSubtitle: 'Supports: JPG, PNG, WEBP (Max 50MB per file)',
        uploadTitleConverter: 'Drop images here or click to browse',
        uploadSubtitleConverter: 'Supports all major image formats',

        // Controls
        qualityLabel: 'Quality',
        targetFormat: 'Target Format',
        convertQuality: 'Quality (for JPG/WEBP)',
        backgroundColor: 'Background Color (for PNG→JPG)',

        // Size Display
        originalSize: 'Original Size:',
        compressedSize: 'Compressed Size:',

        // Buttons
        btnReset: 'Reset',
        btnDownloadAll: 'Download All as ZIP',
        btnConvertAll: 'Convert All',
        btnDownload: 'Download',
        btnRemove: 'Remove',

        // Loading
        processing: 'Processing...',

        // Messages
        uploadSuccess: 'Images uploaded successfully!',
        compressionComplete: 'Compression complete!',
        conversionComplete: 'Conversion complete!',
        downloadReady: 'Download ready!',
        errorOccurred: 'An error occurred. Please try again.',
        invalidFile: 'Invalid file. Please upload an image.',
        fileTooLarge: 'File too large. Maximum size is 50MB.',
        noImages: 'No images to process.',
        selectFormat: 'Please select a target format.'
    },

    ar: {
        // Branding
        byDrAdam: 'بواسطة د.آدم',
        createdBy: 'تم الإنشاء بواسطة د.آدم',

        // Hero
        heroTitle: 'أدوات الصور الاحترافية',
        heroSubtitle: 'اضغط وحوّل الصور فوراً في متصفحك',
        privacyMessage: 'خصوصيتك مهمة. جميع العمليات تتم محلياً - صورك لا تغادر جهازك أبداً.',

        // Tabs
        tabCompress: 'ضاغط الصور',
        tabConvert: 'محول الصور',

        // Compressor
        compressorTitle: 'اضغط صورك',
        compressorDesc: 'قلل حجم الصورة مع الحفاظ على الجودة. يدعم صيغ JPG و PNG و WEBP.',

        // Converter
        converterTitle: 'حوّل صيغ الصور',
        converterDesc: 'حوّل الصور بين صيغ PNG و JPG و WEBP و GIF و BMP والمزيد.',

        // Upload
        uploadTitle: 'اسحب الصور هنا أو انقر للتصفح',
        uploadSubtitle: 'يدعم: JPG، PNG، WEBP (بحد أقصى 50 ميجابايت لكل ملف)',
        uploadTitleConverter: 'اسحب الصور هنا أو انقر للتصفح',
        uploadSubtitleConverter: 'يدعم جميع صيغ الصور الرئيسية',

        // Controls
        qualityLabel: 'الجودة',
        targetFormat: 'الصيغة المستهدفة',
        convertQuality: 'الجودة (لـ JPG/WEBP)',
        backgroundColor: 'لون الخلفية (لـ PNG→JPG)',

        // Size Display
        originalSize: 'الحجم الأصلي:',
        compressedSize: 'الحجم المضغوط:',

        // Buttons
        btnReset: 'إعادة تعيين',
        btnDownloadAll: 'تنزيل الكل كملف مضغوط',
        btnConvertAll: 'تحويل الكل',
        btnDownload: 'تنزيل',
        btnRemove: 'إزالة',

        // Loading
        processing: 'جاري المعالجة...',

        // Messages
        uploadSuccess: 'تم رفع الصور بنجاح!',
        compressionComplete: 'اكتمل الضغط!',
        conversionComplete: 'اكتمل التحويل!',
        downloadReady: 'التنزيل جاهز!',
        errorOccurred: 'حدث خطأ. يرجى المحاولة مرة أخرى.',
        invalidFile: 'ملف غير صالح. يرجى رفع صورة.',
        fileTooLarge: 'الملف كبير جداً. الحد الأقصى هو 50 ميجابايت.',
        noImages: 'لا توجد صور للمعالجة.',
        selectFormat: 'يرجى اختيار الصيغة المستهدفة.'
    }
};

let currentLanguage = 'en';

/**
 * Initialize language from localStorage or browser
 */
function initLanguage() {
    // Check localStorage
    const savedLang = localStorage.getItem('toolizy-language');
    if (savedLang && translations[savedLang]) {
        currentLanguage = savedLang;
    } else {
        // Detect browser language
        const browserLang = navigator.language || navigator.userLanguage;
        if (browserLang.startsWith('ar')) {
            currentLanguage = 'ar';
        }
    }

    setLanguage(currentLanguage);
}

/**
 * Set application language
 * @param {string} lang - Language code ('en' or 'ar')
 */
function setLanguage(lang) {
    if (!translations[lang]) {
        console.error(`Language '${lang}' not found`);
        return;
    }

    currentLanguage = lang;
    localStorage.setItem('toolizy-language', lang);

    // Update all elements with data-i18n attribute
    document.querySelectorAll('[data-i18n]').forEach(element => {
        const key = element.getAttribute('data-i18n');
        if (translations[lang][key]) {
            element.textContent = translations[lang][key];
        }
    });

    // Update HTML lang attribute
    document.documentElement.lang = lang;

    // Toggle RTL class
    if (lang === 'ar') {
        document.body.classList.add('rtl');
    } else {
        document.body.classList.remove('rtl');
    }

    // Update language toggle button
    const langToggle = document.getElementById('languageToggle');
    if (langToggle) {
        langToggle.querySelector('.lang-label').textContent = lang.toUpperCase();
    }
}

/**
 * Toggle between languages
 */
function toggleLanguage() {
    const newLang = currentLanguage === 'en' ? 'ar' : 'en';
    setLanguage(newLang);
}

/**
 * Get translated text
 * @param {string} key - Translation key
 * @returns {string} Translated text
 */
function t(key) {
    return translations[currentLanguage][key] || key;
}
