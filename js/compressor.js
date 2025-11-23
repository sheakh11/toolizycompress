/* ===================================
   Image Compressor Module
   Toolizy - by Dr.Adam
   =================================== */

// State management
const compressorState = {
    files: [],
    compressedFiles: [],
    quality: 0.8
};

/**
 * Initialize compressor module
 */
function initCompressor() {
    const uploadZone = document.getElementById('compressorUploadZone');
    const fileInput = document.getElementById('compressorInput');
    const qualitySlider = document.getElementById('qualitySlider');
    const qualityValue = document.getElementById('qualityValue');
    const resetBtn = document.getElementById('resetCompressor');
    const downloadAllBtn = document.getElementById('downloadAllCompressed');

    // Upload zone click
    uploadZone.addEventListener('click', () => {
        fileInput.click();
    });

    // File input change
    fileInput.addEventListener('change', (e) => {
        handleCompressorFiles(Array.from(e.target.files));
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
        handleCompressorFiles(files);
    });

    // Quality slider
    qualitySlider.addEventListener('input', (e) => {
        const value = parseInt(e.target.value);
        qualityValue.textContent = value;
        compressorState.quality = value / 100;

        // Debounced recompression
        debouncedRecompress();
    });

    // Reset button
    resetBtn.addEventListener('click', resetCompressor);

    // Download all button
    downloadAllBtn.addEventListener('click', downloadAllCompressed);
}

/**
 * Handle uploaded files
 */
function handleCompressorFiles(files) {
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

    compressorState.files = validFiles;
    compressorState.compressedFiles = [];

    // Show controls
    document.getElementById('compressorControls').style.display = 'block';

    // Process files
    processCompression();

    showToast(t('uploadSuccess'), 'success');
}

/**
 * Process compression for all files
 */
async function processCompression() {
    showLoading(true);

    const preview = document.getElementById('compressorPreview');
    preview.innerHTML = '';

    compressorState.compressedFiles = [];

    let totalOriginalSize = 0;
    let totalCompressedSize = 0;

    try {
        for (const file of compressorState.files) {
            const compressed = await compressImage(file, compressorState.quality);
            compressorState.compressedFiles.push(compressed);

            totalOriginalSize += file.size;
            totalCompressedSize += compressed.blob.size;

            // Add to preview
            addCompressedPreview(file, compressed);
        }

        // Update size display
        updateSizeDisplay(totalOriginalSize, totalCompressedSize);

        showToast(t('compressionComplete'), 'success');
    } catch (error) {
        console.error('Compression error:', error);
        showToast(t('errorOccurred'), 'error');
    } finally {
        showLoading(false);
    }
}

/**
 * Compress a single image
 * @param {File} file - Original file
 * @param {number} quality - Compression quality (0-1)
 * @returns {Promise<Object>} Compressed image data
 */
async function compressImage(file, quality) {
    const img = await createImageFromFile(file);

    // Create canvas
    const canvas = document.createElement('canvas');
    canvas.width = img.width;
    canvas.height = img.height;

    const ctx = canvas.getContext('2d');

    // Determine output format - prioritize JPEG for better compression
    let mimeType;
    let newFilename = file.name;

    // If quality is less than 95% or file is PNG, convert to JPEG for better compression
    if (quality < 0.95 || file.type === 'image/png') {
        mimeType = 'image/jpeg';
        // Fill white background for PNG transparency
        if (file.type === 'image/png') {
            ctx.fillStyle = '#FFFFFF';
            ctx.fillRect(0, 0, canvas.width, canvas.height);
            // Update filename extension
            const nameWithoutExt = getFilenameWithoutExtension(file.name);
            newFilename = `${nameWithoutExt}.jpg`;
        }
    } else if (file.type === 'image/webp') {
        mimeType = 'image/webp';
    } else if (file.type === 'image/jpeg' || file.type === 'image/jpg') {
        mimeType = 'image/jpeg';
    } else {
        mimeType = 'image/jpeg';
    }

    // Draw image
    ctx.drawImage(img, 0, 0);

    // Convert to blob with compression
    const blob = await new Promise(resolve => {
        canvas.toBlob(resolve, mimeType, quality);
    });

    // If compressed size is larger than original, return original file as blob
    let finalBlob = blob;
    let finalSize = blob.size;

    if (blob.size >= file.size) {
        // Compressed version is larger, use original
        finalBlob = file;
        finalSize = file.size;
        newFilename = file.name;
    }

    // Create preview URL
    const previewUrl = URL.createObjectURL(finalBlob);

    return {
        blob: finalBlob,
        previewUrl,
        filename: newFilename,
        originalSize: file.size,
        compressedSize: finalSize
    };
}

/**
 * Add compressed image to preview
 */
function addCompressedPreview(originalFile, compressed) {
    const preview = document.getElementById('compressorPreview');

    const card = document.createElement('div');
    card.className = 'preview-card';

    const savings = calculateSavings(compressed.originalSize, compressed.compressedSize);

    card.innerHTML = `
        <div class="preview-image-container">
            <img src="${compressed.previewUrl}" alt="${compressed.filename}" class="preview-image">
        </div>
        <div class="preview-info">
            <div class="preview-filename">${compressed.filename}</div>
            <div class="preview-size">
                ${formatFileSize(compressed.originalSize)} → ${formatFileSize(compressed.compressedSize)}
            </div>
            <div class="preview-size" style="color: var(--accent-green); font-weight: 600;">
                ${savings}
            </div>
        </div>
        <div class="preview-actions">
            <button class="btn btn-primary btn-small download-btn" data-i18n="btnDownload">${t('btnDownload')}</button>
        </div>
    `;

    // Download button
    const downloadBtn = card.querySelector('.download-btn');
    downloadBtn.addEventListener('click', () => {
        downloadBlob(compressed.blob, compressed.filename);
        showToast(t('downloadReady'), 'success');
    });

    preview.appendChild(card);
}

/**
 * Update size display
 */
function updateSizeDisplay(originalSize, compressedSize) {
    document.getElementById('originalSize').textContent = formatFileSize(originalSize);
    document.getElementById('compressedSize').textContent = formatFileSize(compressedSize);
    document.getElementById('savingsPercent').textContent = calculateSavings(originalSize, compressedSize);
}

/**
 * Debounced recompression
 */
const debouncedRecompress = debounce(() => {
    if (compressorState.files.length > 0) {
        processCompression();
    }
}, 300);

/**
 * Reset compressor
 */
function resetCompressor() {
    compressorState.files = [];
    compressorState.compressedFiles = [];
    compressorState.quality = 0.8;

    document.getElementById('compressorInput').value = '';
    document.getElementById('qualitySlider').value = 80;
    document.getElementById('qualityValue').textContent = '80';
    document.getElementById('compressorControls').style.display = 'none';
    document.getElementById('compressorPreview').innerHTML = '';
    document.getElementById('originalSize').textContent = '--';
    document.getElementById('compressedSize').textContent = '--';
    document.getElementById('savingsPercent').textContent = '--';
}

/**
 * Download all compressed images as ZIP
 */
async function downloadAllCompressed() {
    if (compressorState.compressedFiles.length === 0) {
        showToast(t('noImages'), 'warning');
        return;
    }

    showLoading(true);

    try {
        const zip = new JSZip();

        // Add all compressed files to ZIP
        for (const compressed of compressorState.compressedFiles) {
            const filename = getFilenameWithoutExtension(compressed.filename);
            const ext = getFileExtension(compressed.filename);
            zip.file(`${filename}_compressed.${ext}`, compressed.blob);
        }

        // Generate ZIP
        const zipBlob = await zip.generateAsync({ type: 'blob' });

        // Download
        downloadBlob(zipBlob, 'toolizy_compressed_images.zip');

        showToast(t('downloadReady'), 'success');
    } catch (error) {
        console.error('ZIP error:', error);
        showToast(t('errorOccurred'), 'error');
    } finally {
        showLoading(false);
    }
}
