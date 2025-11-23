/* ===================================
   Image Converter Module
   Toolizy - by Dr.Adam
   =================================== */

// State management
const converterState = {
    files: [],
    convertedFiles: [],
    targetFormat: 'png',
    quality: 0.9,
    backgroundColor: '#ffffff'
};

/**
 * Initialize converter module
 */
function initConverter() {
    const uploadZone = document.getElementById('converterUploadZone');
    const fileInput = document.getElementById('converterInput');
    const formatSelect = document.getElementById('targetFormat');
    const qualitySlider = document.getElementById('convertQualitySlider');
    const qualityValue = document.getElementById('convertQualityValue');
    const bgColorPicker = document.getElementById('bgColorPicker');
    const resetBtn = document.getElementById('resetConverter');
    const convertAllBtn = document.getElementById('convertAllBtn');
    const downloadAllBtn = document.getElementById('downloadAllConverted');

    // Upload zone click
    uploadZone.addEventListener('click', () => {
        fileInput.click();
    });

    // File input change
    fileInput.addEventListener('change', (e) => {
        handleConverterFiles(Array.from(e.target.files));
    });

    // Drag and drop
    uploadZone.addEventListener('dragover', (e) => {
        e.preventDefault();
        uploadZone.classList.add('dragover');
    });

    uploadZone.addEventListener('dragleave', () => {
        uploadZone.classList.remove('dragover');
    });

    uploadZone.addEventListener('drop', (e) => {
        e.preventDefault();
        uploadZone.classList.remove('dragover');
        const files = Array.from(e.dataTransfer.files).filter(f => f.type.startsWith('image/'));
        handleConverterFiles(files);
    });

    // Format select
    formatSelect.addEventListener('change', (e) => {
        converterState.targetFormat = e.target.value;
    });

    // Quality slider
    qualitySlider.addEventListener('input', (e) => {
        const value = parseInt(e.target.value);
        qualityValue.textContent = value;
        converterState.quality = value / 100;
    });

    // Background color picker
    bgColorPicker.addEventListener('input', (e) => {
        converterState.backgroundColor = e.target.value;
        document.querySelector('.color-label').textContent = e.target.value.toUpperCase();
    });

    // Convert all button
    convertAllBtn.addEventListener('click', processConversion);

    // Reset button
    resetBtn.addEventListener('click', resetConverter);

    // Download all button
    downloadAllBtn.addEventListener('click', downloadAllConverted);
}

/**
 * Handle uploaded files
 */
function handleConverterFiles(files) {
    if (files.length === 0) return;

    // Validate files
    const validFiles = [];
    for (const file of files) {
        const validation = validateImageFile(file);
        if (validation.valid) {
            validFiles.push(file);
        } else {
            showToast(validation.error, 'error');
        }
    }

    if (validFiles.length === 0) return;

    converterState.files = validFiles;
    converterState.convertedFiles = [];

    // Show controls
    document.getElementById('converterControls').style.display = 'block';
    document.getElementById('downloadAllConverted').style.display = 'none';

    // Clear preview
    document.getElementById('converterPreview').innerHTML = '';

    showToast(t('uploadSuccess'), 'success');
}

/**
 * Process conversion for all files
 */
async function processConversion() {
    if (converterState.files.length === 0) {
        showToast(t('noImages'), 'warning');
        return;
    }

    showLoading(true);

    const preview = document.getElementById('converterPreview');
    preview.innerHTML = '';

    converterState.convertedFiles = [];

    try {
        for (const file of converterState.files) {
            const converted = await convertImage(
                file,
                converterState.targetFormat,
                converterState.quality,
                converterState.backgroundColor
            );
            converterState.convertedFiles.push(converted);

            // Add to preview
            addConvertedPreview(file, converted);
        }

        // Show download all button
        document.getElementById('downloadAllConverted').style.display = 'inline-flex';

        showToast(t('conversionComplete'), 'success');
    } catch (error) {
        console.error('Conversion error:', error);
        showToast(t('errorOccurred'), 'error');
    } finally {
        showLoading(false);
    }
}

/**
 * Convert a single image
 * @param {File} file - Original file
 * @param {string} targetFormat - Target format (png, jpeg, webp, etc.)
 * @param {number} quality - Quality for lossy formats (0-1)
 * @param {string} bgColor - Background color for transparency
 * @returns {Promise<Object>} Converted image data
 */
async function convertImage(file, targetFormat, quality, bgColor) {
    const img = await createImageFromFile(file);

    // Create canvas
    const canvas = document.createElement('canvas');
    canvas.width = img.width;
    canvas.height = img.height;

    const ctx = canvas.getContext('2d');

    // If converting to JPG and source might have transparency, fill background
    if (targetFormat === 'jpeg' || targetFormat === 'jpg') {
        ctx.fillStyle = bgColor;
        ctx.fillRect(0, 0, canvas.width, canvas.height);
    }

    // Draw image
    ctx.drawImage(img, 0, 0);

    // Determine MIME type
    const mimeTypes = {
        'png': 'image/png',
        'jpeg': 'image/jpeg',
        'jpg': 'image/jpeg',
        'webp': 'image/webp',
        'gif': 'image/gif',
        'bmp': 'image/bmp',
        'ico': 'image/x-icon'
    };

    const mimeType = mimeTypes[targetFormat] || 'image/png';

    // Convert to blob
    const blob = await new Promise(resolve => {
        // Use quality for lossy formats
        if (targetFormat === 'jpeg' || targetFormat === 'webp') {
            canvas.toBlob(resolve, mimeType, quality);
        } else {
            canvas.toBlob(resolve, mimeType);
        }
    });

    // Create preview URL
    const previewUrl = URL.createObjectURL(blob);

    // Generate new filename
    const originalName = getFilenameWithoutExtension(file.name);
    const newFilename = `${originalName}.${targetFormat}`;

    return {
        blob,
        previewUrl,
        filename: newFilename,
        originalFilename: file.name,
        originalSize: file.size,
        convertedSize: blob.size,
        originalFormat: getFileExtension(file.name),
        targetFormat
    };
}

/**
 * Add converted image to preview
 */
function addConvertedPreview(originalFile, converted) {
    const preview = document.getElementById('converterPreview');

    const card = document.createElement('div');
    card.className = 'preview-card';

    card.innerHTML = `
        <div class="preview-image-container">
            <img src="${converted.previewUrl}" alt="${converted.filename}" class="preview-image">
        </div>
        <div class="preview-info">
            <div class="preview-filename">${converted.filename}</div>
            <div class="preview-size">
                ${converted.originalFormat.toUpperCase()} → ${converted.targetFormat.toUpperCase()}
            </div>
            <div class="preview-size">
                ${formatFileSize(converted.originalSize)} → ${formatFileSize(converted.convertedSize)}
            </div>
        </div>
        <div class="preview-actions">
            <button class="btn btn-primary btn-small download-btn" data-i18n="btnDownload">${t('btnDownload')}</button>
        </div>
    `;

    // Download button
    const downloadBtn = card.querySelector('.download-btn');
    downloadBtn.addEventListener('click', () => {
        downloadBlob(converted.blob, converted.filename);
        showToast(t('downloadReady'), 'success');
    });

    preview.appendChild(card);
}

/**
 * Reset converter
 */
function resetConverter() {
    converterState.files = [];
    converterState.convertedFiles = [];
    converterState.targetFormat = 'png';
    converterState.quality = 0.9;
    converterState.backgroundColor = '#ffffff';

    document.getElementById('converterInput').value = '';
    document.getElementById('targetFormat').value = 'png';
    document.getElementById('convertQualitySlider').value = 90;
    document.getElementById('convertQualityValue').textContent = '90';
    document.getElementById('bgColorPicker').value = '#ffffff';
    document.querySelector('.color-label').textContent = '#FFFFFF';
    document.getElementById('converterControls').style.display = 'none';
    document.getElementById('converterPreview').innerHTML = '';
    document.getElementById('downloadAllConverted').style.display = 'none';
}

/**
 * Download all converted images as ZIP
 */
async function downloadAllConverted() {
    if (converterState.convertedFiles.length === 0) {
        showToast(t('noImages'), 'warning');
        return;
    }

    showLoading(true);

    try {
        const zip = new JSZip();

        // Add all converted files to ZIP
        for (const converted of converterState.convertedFiles) {
            zip.file(converted.filename, converted.blob);
        }

        // Generate ZIP
        const zipBlob = await zip.generateAsync({ type: 'blob' });

        // Download
        downloadBlob(zipBlob, 'toolizy_converted_images.zip');

        showToast(t('downloadReady'), 'success');
    } catch (error) {
        console.error('ZIP error:', error);
        showToast(t('errorOccurred'), 'error');
    } finally {
        showLoading(false);
    }
}
