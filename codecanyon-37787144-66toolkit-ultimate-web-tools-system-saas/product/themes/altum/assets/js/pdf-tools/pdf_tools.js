(function() {
    'use strict';

    const root = document.querySelector('[data-pdf-tool]');
    if(!root) return;

    const form = document.querySelector('#pdf_tool_form');
    const output = document.querySelector('#pdf_tool_output');
    const status = document.querySelector('#pdf_tool_status');
    const result = document.querySelector('#pdf_tool_result');
    const download = document.querySelector('#pdf_tool_download');
    const textResult = document.querySelector('#pdf_tool_text_result');
    const copyText = document.querySelector('#pdf_tool_copy_text');
    const previewResult = document.querySelector('#pdf_tool_preview_result');
    const language = window.pdfToolsLanguage || {};
    const assetsUrl = window.pdfToolsAssetsUrl || '';
    const pdfJsWorkerVersion = window.pdfToolsPdfJsWorkerVersion || '';
    const qpdfWasmUrl = window.pdfToolsQpdfWasmUrl || '';
    const tool = root.getAttribute('data-pdf-tool');
    const downloadName = root.getAttribute('data-download-name') || tool;
    const standardPageSizes = {
        a4: [595.28, 841.89],
        letter: [612, 792],
        legal: [612, 1008],
    };
    const toolLibraryRequirements = {
        split_pdf: ['PDFLib', 'JSZip'],
        extract_pdf_attachments: ['pdfjsLib', 'JSZip'],
        protect_pdf_with_password: ['QPDFModule'],
        remove_pdf_password: ['QPDFModule'],
        remove_blank_pdf_pages: ['PDFLib', 'pdfjsLib'],
        extract_pdf_text: ['pdfjsLib'],
        pdf_to_jpg: ['pdfjsLib', 'JSZip'],
        pdf_to_png: ['pdfjsLib', 'JSZip'],
        pdf_to_webp: ['pdfjsLib', 'JSZip'],
        pdf_selected_pages_to_images: ['PDFLib', 'pdfjsLib', 'JSZip'],
        compress_pdf: ['PDFLib', 'pdfjsLib'],
        grayscale_pdf: ['PDFLib', 'pdfjsLib'],
        pdf_contact_sheet: ['PDFLib', 'pdfjsLib'],
        pdf_viewer: ['pdfjsLib'],
    };
    const signatureCanvas = document.querySelector('#signature_pad');
    let signatureHasInk = false;
    let qpdfModulePromise = null;
    const qpdfMessages = [];

    if(window.pdfjsLib) {
        window.pdfjsLib.GlobalWorkerOptions.workerSrc = `${assetsUrl}js/libraries/pdfjs.worker.min.js?v=${pdfJsWorkerVersion}`;
    }

    if(signatureCanvas) {
        const context = signatureCanvas.getContext('2d');
        let isDrawing = false;

        const getSignaturePoint = event => {
            const bounds = signatureCanvas.getBoundingClientRect();
            const pointer = event.touches?.[0] || event.changedTouches?.[0] || event;

            return {
                x: (pointer.clientX - bounds.left) * (signatureCanvas.width / bounds.width),
                y: (pointer.clientY - bounds.top) * (signatureCanvas.height / bounds.height),
            };
        };

        const startDrawing = event => {
            event.preventDefault();
            isDrawing = true;
            signatureHasInk = true;
            signatureCanvas.setPointerCapture?.(event.pointerId);
            const point = getSignaturePoint(event);

            context.beginPath();
            context.moveTo(point.x, point.y);
            context.lineWidth = 5;
            context.lineCap = 'round';
            context.lineJoin = 'round';
            context.strokeStyle = '#111111';
            context.lineTo(point.x + 0.01, point.y + 0.01);
            context.stroke();
        };

        const continueDrawing = event => {
            if(!isDrawing) return;
            event.preventDefault();

            const point = getSignaturePoint(event);
            context.lineTo(point.x, point.y);
            context.stroke();
        };

        const stopDrawing = event => {
            if(!isDrawing) return;
            event.preventDefault();
            isDrawing = false;
            if(signatureCanvas.hasPointerCapture?.(event.pointerId)) {
                signatureCanvas.releasePointerCapture(event.pointerId);
            }
        };

        signatureCanvas.style.cursor = 'crosshair';

        if(window.PointerEvent) {
            signatureCanvas.addEventListener('pointerdown', startDrawing);
            signatureCanvas.addEventListener('pointermove', continueDrawing);
            signatureCanvas.addEventListener('pointerup', stopDrawing);
            signatureCanvas.addEventListener('pointercancel', stopDrawing);
        } else {
            signatureCanvas.addEventListener('mousedown', startDrawing);
            signatureCanvas.addEventListener('mousemove', continueDrawing);
            window.addEventListener('mouseup', stopDrawing);
            signatureCanvas.addEventListener('touchstart', startDrawing, {passive: false});
            signatureCanvas.addEventListener('touchmove', continueDrawing, {passive: false});
            signatureCanvas.addEventListener('touchend', stopDrawing, {passive: false});
            signatureCanvas.addEventListener('touchcancel', stopDrawing, {passive: false});
        }

        document.querySelector('#signature_clear')?.addEventListener('click', () => {
            context.clearRect(0, 0, signatureCanvas.width, signatureCanvas.height);
            signatureHasInk = false;
        });
    }

    const showStatus = (message, type = 'info') => {
        output.classList.remove('d-none');
        status.className = `alert alert-${type}`;
        status.textContent = message;
    };

    const hideResult = () => {
        output.classList.add('d-none');
        status.classList.add('d-none');
        status.textContent = '';
        result.classList.add('d-none');
        download.classList.add('d-none');
        copyText.classList.add('d-none');
        textResult.classList.add('d-none');
        textResult.value = '';
        previewResult.innerHTML = '';
        download.removeAttribute('href');
        download.removeAttribute('download');
    };

    const showBlobDownload = (blob, filename) => {
        const oldUrl = download.getAttribute('href');
        if(oldUrl && oldUrl.startsWith('blob:')) URL.revokeObjectURL(oldUrl);

        download.href = URL.createObjectURL(blob);
        download.download = filename;
        download.classList.remove('d-none');
        result.classList.remove('d-none');
    };

    const showText = text => {
        textResult.value = text;
        textResult.classList.remove('d-none');
        copyText.classList.remove('d-none');
        result.classList.remove('d-none');
    };

    const showTextDownload = (text, filename) => {
        showText(text);
        showBlobDownload(new Blob([text], {type: 'text/plain'}), filename);
    };

    const getFile = id => document.querySelector(`#${id}`)?.files?.[0] || null;
    const getFiles = id => Array.from(document.querySelector(`#${id}`)?.files || []);
    const getInputValue = id => document.querySelector(`#${id}`)?.value || '';
    const getNumberValue = (id, fallback = 0) => {
        const value = parseFloat(getInputValue(id));
        return Number.isFinite(value) ? value : fallback;
    };
    const getQuality = () => Math.max(0.01, Math.min(1, getNumberValue('quality', 75) / 100));

    const requirePdfFile = () => {
        const file = getFile('pdf_file');
        if(!file) throw new Error(language.select_file || 'Select a PDF file.');
        return file;
    };

    const requirePdfFiles = () => {
        const files = getFiles('pdf_files');
        if(!files.length) throw new Error(language.select_files || 'Select PDF files.');
        return files;
    };

    const readArrayBuffer = file => file.arrayBuffer();
    const readUint8Array = async file => new Uint8Array(await readArrayBuffer(file));

    const loadPdfLibDocument = async file => PDFLib.PDFDocument.load(await readArrayBuffer(file));
    const getQpdfModule = () => {
        if(!qpdfModulePromise) {
            qpdfModulePromise = QPDFModule({
                locateFile: () => qpdfWasmUrl,
                print: message => qpdfMessages.push(String(message)),
                printErr: message => qpdfMessages.push(String(message)),
            });
        }

        return qpdfModulePromise;
    };
    const runQpdf = async (file, getArguments) => {
        const qpdf = await getQpdfModule();
        const uniqueId = `${Date.now()}-${Math.random().toString(36).slice(2)}`;
        const inputPath = `/tmp/pdf-tools-input-${uniqueId}.pdf`;
        const outputPath = `/tmp/pdf-tools-output-${uniqueId}.pdf`;

        try {
            qpdf.FS.writeFile(inputPath, await readUint8Array(file));
            qpdfMessages.length = 0;

            const exitCode = qpdf.callMain(getArguments(inputPath, outputPath));
            if(exitCode !== 0 && exitCode !== 3) {
                throw new Error(qpdfMessages.join('\n') || 'qpdf failed to process the PDF.');
            }

            return new Blob([qpdf.FS.readFile(outputPath).slice()], {type: 'application/pdf'});
        } finally {
            try {
                qpdf.FS.unlink(inputPath);
            } catch(error) {
                // The input may not have been written if initialization failed.
            }

            try {
                qpdf.FS.unlink(outputPath);
            } catch(error) {
                // The output may not exist when qpdf rejects the PDF or password.
            }
        }
    };
    const generateOwnerPassword = () => {
        const bytes = crypto.getRandomValues(new Uint8Array(32));
        return Array.from(bytes, byte => byte.toString(16).padStart(2, '0')).join('');
    };

    const normalizeDegrees = value => ((value % 360) + 360) % 360;

    const parseRanges = (value, totalPages, fallbackAll = false) => {
        const trimmed = (value || '').trim();
        if(!trimmed) {
            if(fallbackAll) return Array.from({length: totalPages}, (_, index) => index);
            throw new Error(language.invalid_ranges || 'Invalid page ranges.');
        }

        const pages = [];

        for(const part of trimmed.split(',')) {
            const clean = part.trim();
            if(!clean) continue;

            if(clean.includes('-')) {
                const [startRaw, endRaw] = clean.split('-');
                const start = parseInt(startRaw, 10);
                const end = parseInt(endRaw, 10);

                if(!Number.isInteger(start) || !Number.isInteger(end) || start < 1 || end < start || end > totalPages) {
                    throw new Error(language.invalid_ranges || 'Invalid page ranges.');
                }

                for(let page = start; page <= end; page++) pages.push(page - 1);
            } else {
                const page = parseInt(clean, 10);
                if(!Number.isInteger(page) || page < 1 || page > totalPages) {
                    throw new Error(language.invalid_ranges || 'Invalid page ranges.');
                }
                pages.push(page - 1);
            }
        }

        if(!pages.length) throw new Error(language.invalid_ranges || 'Invalid page ranges.');

        return pages;
    };

    const getPageRanges = (totalPages, fallbackAll = false) => parseRanges(document.querySelector('#page_ranges')?.value || '', totalPages, fallbackAll);

    const savePdf = async pdfDoc => new Blob([await pdfDoc.save()], {type: 'application/pdf'});

    const formatDate = date => date instanceof Date && !Number.isNaN(date.getTime()) ? date.toLocaleString() : '-';

    const formatKeywords = keywords => Array.isArray(keywords) ? keywords.join(', ') : (keywords || '-');

    const getPageSizeLabel = (width, height) => {
        for(const [name, [sizeWidth, sizeHeight]] of Object.entries(standardPageSizes)) {
            const portrait = Math.abs(width - sizeWidth) <= 3 && Math.abs(height - sizeHeight) <= 3;
            const landscape = Math.abs(width - sizeHeight) <= 3 && Math.abs(height - sizeWidth) <= 3;
            if(portrait || landscape) return name.toUpperCase();
        }

        return 'Custom';
    };

    const getStandardPageSize = (id = 'page_size', orientationId = 'page_orientation') => {
        const selectedSize = standardPageSizes[getInputValue(id)] || standardPageSizes.a4;
        const orientation = getInputValue(orientationId) || 'portrait';

        return orientation === 'landscape' ? [selectedSize[1], selectedSize[0]] : selectedSize;
    };

    const fitBox = (sourceWidth, sourceHeight, targetWidth, targetHeight) => {
        const scale = Math.min(targetWidth / sourceWidth, targetHeight / sourceHeight);
        const width = sourceWidth * scale;
        const height = sourceHeight * scale;

        return {
            width,
            height,
            x: (targetWidth - width) / 2,
            y: (targetHeight - height) / 2,
        };
    };

    const getPlacementPosition = (pageWidth, pageHeight, objectWidth, objectHeight, position, margin = 36) => {
        const left = margin;
        const right = pageWidth - objectWidth - margin;
        const bottom = margin;
        const top = pageHeight - objectHeight - margin;
        let x = (pageWidth - objectWidth) / 2;
        let y = (pageHeight - objectHeight) / 2;

        if(position.includes('left')) x = left;
        if(position.includes('right')) x = right;
        if(position.includes('top')) y = top;
        if(position.includes('bottom')) y = bottom;

        return {
            x: Math.max(0, Math.min(pageWidth - objectWidth, x)),
            y: Math.max(0, Math.min(pageHeight - objectHeight, y)),
        };
    };

    const getSafeZipFilename = (filename, usedFilenames) => {
        const sanitized = (filename || 'attachment')
            .split(/[\\/]/)
            .pop()
            .replace(/[\x00-\x1F\x7F?%*:|"<>]/g, '_');
        const clean = !sanitized || sanitized === '.' || sanitized === '..' ? 'attachment' : sanitized;
        const extensionIndex = clean.lastIndexOf('.');
        const base = extensionIndex > 0 ? clean.slice(0, extensionIndex) : clean;
        const extension = extensionIndex > 0 ? clean.slice(extensionIndex) : '';
        let unique = clean;
        let suffix = 2;

        while(usedFilenames.has(unique.toLowerCase())) {
            unique = `${base}-${suffix}${extension}`;
            suffix++;
        }

        usedFilenames.add(unique.toLowerCase());
        return unique;
    };

    const canvasToBlob = async (canvas, mimeType, quality = 0.92) => {
        const blob = await new Promise(resolve => canvas.toBlob(resolve, mimeType, quality));
        if(!blob) throw new Error(language.error || 'Something went wrong.');

        return blob;
    };

    const renderPageToCanvas = async (page, scale, grayscale = false) => {
        const viewport = page.getViewport({scale});
        const canvas = document.createElement('canvas');
        const context = canvas.getContext('2d');
        canvas.width = viewport.width;
        canvas.height = viewport.height;

        await page.render({canvasContext: context, viewport}).promise;

        if(grayscale) {
            const imageData = context.getImageData(0, 0, canvas.width, canvas.height);
            const data = imageData.data;

            for(let index = 0; index < data.length; index += 4) {
                const gray = (data[index] * 0.299) + (data[index + 1] * 0.587) + (data[index + 2] * 0.114);
                data[index] = gray;
                data[index + 1] = gray;
                data[index + 2] = gray;
            }

            context.putImageData(imageData, 0, 0);
        }

        return {canvas, viewport};
    };

    const getImageFromFile = file => new Promise((resolve, reject) => {
        const image = new Image();
        const url = URL.createObjectURL(file);

        image.onload = () => {
            URL.revokeObjectURL(url);
            resolve(image);
        };

        image.onerror = () => {
            URL.revokeObjectURL(url);
            reject(new Error(language.error || 'Something went wrong.'));
        };

        image.src = url;
    });

    const imageToJpegArrayBuffer = async file => {
        const image = await getImageFromFile(file);
        const canvas = document.createElement('canvas');
        const context = canvas.getContext('2d');

        canvas.width = image.naturalWidth || image.width;
        canvas.height = image.naturalHeight || image.height;
        context.fillStyle = '#ffffff';
        context.fillRect(0, 0, canvas.width, canvas.height);
        context.drawImage(image, 0, 0, canvas.width, canvas.height);

        const blob = await canvasToBlob(canvas, 'image/jpeg', 0.92);
        return blob.arrayBuffer();
    };

    const imageToPngArrayBuffer = async file => {
        const image = await getImageFromFile(file);
        const canvas = document.createElement('canvas');
        const context = canvas.getContext('2d');

        canvas.width = image.naturalWidth || image.width;
        canvas.height = image.naturalHeight || image.height;
        context.drawImage(image, 0, 0, canvas.width, canvas.height);

        const blob = await canvasToBlob(canvas, 'image/png');
        return blob.arrayBuffer();
    };

    const createPdfFromPages = async (sourcePdf, pageIndexes) => {
        const outputPdf = await PDFLib.PDFDocument.create();
        const copiedPages = await outputPdf.copyPages(sourcePdf, pageIndexes);
        copiedPages.forEach(page => outputPdf.addPage(page));
        return outputPdf;
    };

    const mergePdf = async () => {
        const files = requirePdfFiles();
        const outputPdf = await PDFLib.PDFDocument.create();

        for(const file of files) {
            const sourcePdf = await loadPdfLibDocument(file);
            const copiedPages = await outputPdf.copyPages(sourcePdf, sourcePdf.getPageIndices());
            copiedPages.forEach(page => outputPdf.addPage(page));
        }

        showBlobDownload(await savePdf(outputPdf), `${downloadName}.pdf`);
    };

    const splitPdf = async () => {
        const sourcePdf = await loadPdfLibDocument(requirePdfFile());
        const pages = getPageRanges(sourcePdf.getPageCount());
        const zip = new JSZip();

        for(const pageIndex of pages) {
            const outputPdf = await createPdfFromPages(sourcePdf, [pageIndex]);
            zip.file(`${downloadName}-page-${pageIndex + 1}.pdf`, await outputPdf.save());
        }

        showBlobDownload(await zip.generateAsync({type: 'blob'}), `${downloadName}.zip`);
    };

    const extractPdfPages = async () => {
        const sourcePdf = await loadPdfLibDocument(requirePdfFile());
        const outputPdf = await createPdfFromPages(sourcePdf, getPageRanges(sourcePdf.getPageCount()));
        showBlobDownload(await savePdf(outputPdf), `${downloadName}.pdf`);
    };

    const removePdfPages = async () => {
        const sourcePdf = await loadPdfLibDocument(requirePdfFile());
        const removed = new Set(getPageRanges(sourcePdf.getPageCount()));
        const remaining = sourcePdf.getPageIndices().filter(pageIndex => !removed.has(pageIndex));

        if(!remaining.length) throw new Error(language.invalid_ranges || 'Invalid page ranges.');

        const outputPdf = await createPdfFromPages(sourcePdf, remaining);
        showBlobDownload(await savePdf(outputPdf), `${downloadName}.pdf`);
    };

    const reorderPdfPages = async () => {
        const sourcePdf = await loadPdfLibDocument(requirePdfFile());
        const outputPdf = await createPdfFromPages(sourcePdf, getPageRanges(sourcePdf.getPageCount()));
        showBlobDownload(await savePdf(outputPdf), `${downloadName}.pdf`);
    };

    const rotatePdfPages = async () => {
        const pdfDoc = await loadPdfLibDocument(requirePdfFile());
        const rotation = parseInt(document.querySelector('#rotation')?.value || '90', 10);
        const pageIndexes = new Set(getPageRanges(pdfDoc.getPageCount(), true));

        pdfDoc.getPages().forEach((page, index) => {
            if(!pageIndexes.has(index)) return;
            page.setRotation(PDFLib.degrees(normalizeDegrees(page.getRotation().angle + rotation)));
        });

        showBlobDownload(await savePdf(pdfDoc), `${downloadName}.pdf`);
    };

    const getPageNumberPosition = (page, text, font, fontSize, position) => {
        const {width, height} = page.getSize();
        const textWidth = font.widthOfTextAtSize(text, fontSize);
        const centeredX = Math.max(0, (width - textWidth) / 2);
        const rightX = Math.max(0, width - textWidth - 36);

        switch(position) {
            case 'bottom_left':
                return {x: 36, y: 24};
            case 'bottom_right':
                return {x: rightX, y: 24};
            case 'top_left':
                return {x: 36, y: height - fontSize - 24};
            case 'top_right':
                return {x: rightX, y: height - fontSize - 24};
            case 'top_center':
                return {x: centeredX, y: height - fontSize - 24};
            case 'bottom_center':
            default:
                return {x: centeredX, y: 24};
        }
    };

    const addPdfPageNumbers = async () => {
        const pdfDoc = await loadPdfLibDocument(requirePdfFile());
        const font = await pdfDoc.embedFont(PDFLib.StandardFonts.Helvetica);
        const fontSize = 11;
        const position = document.querySelector('#page_number_position')?.value || 'bottom_center';
        const pages = pdfDoc.getPages();

        pages.forEach((page, index) => {
            const label = `${index + 1} / ${pages.length}`;
            page.drawText(label, {
                ...getPageNumberPosition(page, label, font, fontSize, position),
                size: fontSize,
                font,
                color: PDFLib.rgb(0.25, 0.25, 0.25),
            });
        });

        showBlobDownload(await savePdf(pdfDoc), `${downloadName}.pdf`);
    };

    const addTextWatermarkToPdf = async () => {
        const pdfDoc = await loadPdfLibDocument(requirePdfFile());
        const text = document.querySelector('#watermark_text')?.value || '';
        if(!text.trim()) throw new Error(language.select_file || 'Missing value.');

        const font = await pdfDoc.embedFont(PDFLib.StandardFonts.HelveticaBold);

        pdfDoc.getPages().forEach(page => {
            const {width, height} = page.getSize();
            const fontSize = Math.max(24, Math.min(width, height) / 10);
            const textWidth = font.widthOfTextAtSize(text, fontSize);

            page.drawText(text, {
                x: (width - textWidth) / 2,
                y: height / 2,
                size: fontSize,
                font,
                rotate: PDFLib.degrees(35),
                opacity: 0.18,
                color: PDFLib.rgb(0.75, 0.1, 0.1),
            });
        });

        showBlobDownload(await savePdf(pdfDoc), `${downloadName}.pdf`);
    };

    const addImageWatermarkToPdf = async () => {
        const pdfDoc = await loadPdfLibDocument(requirePdfFile());
        const imageFile = getFile('watermark_image');
        if(!imageFile) throw new Error(language.select_file || 'Select a file.');

        const bytes = await readArrayBuffer(imageFile);
        const image = imageFile.type === 'image/png' ? await pdfDoc.embedPng(bytes) : await pdfDoc.embedJpg(bytes);

        pdfDoc.getPages().forEach(page => {
            const {width, height} = page.getSize();
            const scale = Math.min(width / image.width, height / image.height) * 0.35;
            const imageWidth = image.width * scale;
            const imageHeight = image.height * scale;

            page.drawImage(image, {
                x: (width - imageWidth) / 2,
                y: (height - imageHeight) / 2,
                width: imageWidth,
                height: imageHeight,
                opacity: 0.25,
            });
        });

        showBlobDownload(await savePdf(pdfDoc), `${downloadName}.pdf`);
    };

    const signPdf = async () => {
        const signatureFile = getFile('signature_image');
        if(!signatureFile && !(signatureCanvas && signatureHasInk)) {
            throw new Error(language.missing_signature || 'Draw or upload a signature.');
        }

        try {
            const pdfDoc = await loadPdfLibDocument(requirePdfFile());
            const pageIndexes = new Set(getPageRanges(pdfDoc.getPageCount(), true));
            let signatureBytes;

            if(signatureFile) {
                signatureBytes = await imageToPngArrayBuffer(signatureFile);
            } else {
                const signatureBlob = await canvasToBlob(signatureCanvas, 'image/png');
                signatureBytes = await signatureBlob.arrayBuffer();
            }

            const signature = await pdfDoc.embedPng(signatureBytes);
            const requestedWidth = Math.max(36, Math.min(600, getNumberValue('signature_width', 144)));
            const position = getInputValue('signature_position') || 'bottom_right';

            pdfDoc.getPages().forEach((page, index) => {
                if(!pageIndexes.has(index)) return;

                const {width: pageWidth, height: pageHeight} = page.getSize();
                const maximumWidth = Math.max(1, pageWidth - 72);
                const maximumHeight = Math.max(1, pageHeight - 72);
                const scale = Math.min(requestedWidth / signature.width, maximumWidth / signature.width, maximumHeight / signature.height);
                const width = signature.width * scale;
                const height = signature.height * scale;

                page.drawImage(signature, {
                    ...getPlacementPosition(pageWidth, pageHeight, width, height, position),
                    width,
                    height,
                });
            });

            showBlobDownload(await savePdf(pdfDoc), `${downloadName}.pdf`);
        } catch(error) {
            console.error(error);
            throw new Error(language.signature_failed || 'The signature could not be added to the PDF.');
        }
    };

    const addPdfAttachments = async () => {
        const attachmentFiles = getFiles('attachment_files');
        if(!attachmentFiles.length) throw new Error(language.select_files || 'Select files.');

        try {
            const pdfDoc = await loadPdfLibDocument(requirePdfFile());
            if(typeof pdfDoc.attach !== 'function') {
                throw new Error('The loaded PDF library does not support attachments.');
            }

            const description = getInputValue('attachment_description').trim();

            for(const file of attachmentFiles) {
                const options = {
                    mimeType: file.type || 'application/octet-stream',
                };

                if(description) options.description = description;
                await pdfDoc.attach(await readUint8Array(file), file.name || 'attachment', options);
            }

            showBlobDownload(await savePdf(pdfDoc), `${downloadName}.pdf`);
        } catch(error) {
            console.error(error);
            throw new Error(language.attachments_failed || 'The files could not be attached to the PDF.');
        }
    };

    const protectPdfWithPassword = async () => {
        const password = getInputValue('pdf_password');
        const repeatedPassword = getInputValue('pdf_password_repeat');

        if(password !== repeatedPassword) {
            throw new Error(language.passwords_not_matching || 'The entered passwords do not match.');
        }

        try {
            const resultBlob = await runQpdf(requirePdfFile(), (inputPath, outputPath) => [
                '--encrypt',
                `--user-password=${password}`,
                `--owner-password=${generateOwnerPassword()}`,
                '--bits=256',
                '--',
                inputPath,
                outputPath,
            ]);

            showBlobDownload(resultBlob, `${downloadName}.pdf`);
        } catch(error) {
            console.error(error);
            throw new Error(language.password_protection_failed || 'The PDF could not be password protected.');
        }
    };

    const removePdfPassword = async () => {
        const password = getInputValue('pdf_password');

        try {
            const resultBlob = await runQpdf(requirePdfFile(), (inputPath, outputPath) => [
                `--password=${password}`,
                '--decrypt',
                inputPath,
                outputPath,
            ]);

            showBlobDownload(resultBlob, `${downloadName}.pdf`);
        } catch(error) {
            console.error(error);
            throw new Error(language.password_removal_failed || 'The password could not be removed from the PDF.');
        }
    };

    const removePdfMetadata = async () => {
        const pdfDoc = await loadPdfLibDocument(requirePdfFile());
        const now = new Date();

        pdfDoc.setTitle('');
        pdfDoc.setAuthor('');
        pdfDoc.setSubject('');
        pdfDoc.setKeywords([]);
        pdfDoc.setProducer('');
        pdfDoc.setCreator('');
        pdfDoc.setCreationDate(now);
        pdfDoc.setModificationDate(now);

        showBlobDownload(await savePdf(pdfDoc), `${downloadName}.pdf`);
    };

    const viewPdfMetadata = async () => {
        const pdfDoc = await loadPdfLibDocument(requirePdfFile());
        const lines = [
            `Title: ${pdfDoc.getTitle() || '-'}`,
            `Author: ${pdfDoc.getAuthor() || '-'}`,
            `Subject: ${pdfDoc.getSubject() || '-'}`,
            `Keywords: ${formatKeywords(pdfDoc.getKeywords())}`,
            `Creator: ${pdfDoc.getCreator() || '-'}`,
            `Producer: ${pdfDoc.getProducer() || '-'}`,
            `Creation date: ${formatDate(pdfDoc.getCreationDate())}`,
            `Modification date: ${formatDate(pdfDoc.getModificationDate())}`,
            `Pages: ${pdfDoc.getPageCount()}`,
        ];

        showTextDownload(lines.join('\n'), `${downloadName}.txt`);
    };

    const editPdfMetadata = async () => {
        const pdfDoc = await loadPdfLibDocument(requirePdfFile());
        const keywords = getInputValue('metadata_keywords')
            .split(',')
            .map(keyword => keyword.trim())
            .filter(Boolean);

        pdfDoc.setTitle(getInputValue('metadata_title'));
        pdfDoc.setAuthor(getInputValue('metadata_author'));
        pdfDoc.setSubject(getInputValue('metadata_subject'));
        pdfDoc.setKeywords(keywords);
        pdfDoc.setCreator(getInputValue('metadata_creator'));
        pdfDoc.setModificationDate(new Date());

        showBlobDownload(await savePdf(pdfDoc), `${downloadName}.pdf`);
    };

    const countPdfPages = async () => {
        const pdfDoc = await loadPdfLibDocument(requirePdfFile());
        const count = pdfDoc.getPageCount();
        showTextDownload(`Pages: ${count}`, `${downloadName}.txt`);
    };

    const checkPdfPageSizes = async () => {
        const pdfDoc = await loadPdfLibDocument(requirePdfFile());
        const lines = pdfDoc.getPages().map((page, index) => {
            const {width, height} = page.getSize();
            const widthInches = width / 72;
            const heightInches = height / 72;
            const orientation = width > height ? 'Landscape' : 'Portrait';

            return [
                `Page ${index + 1}`,
                `Size: ${getPageSizeLabel(width, height)}`,
                `Dimensions: ${width.toFixed(2)} x ${height.toFixed(2)} pt`,
                `Inches: ${widthInches.toFixed(2)} x ${heightInches.toFixed(2)} in`,
                `Millimeters: ${(widthInches * 25.4).toFixed(2)} x ${(heightInches * 25.4).toFixed(2)} mm`,
                `Orientation: ${orientation}`,
            ].join('\n');
        });

        showTextDownload(lines.join('\n\n'), `${downloadName}.txt`);
    };

    const cropPdfPages = async () => {
        const pdfDoc = await loadPdfLibDocument(requirePdfFile());
        const pageIndexes = new Set(getPageRanges(pdfDoc.getPageCount(), true));
        const top = getNumberValue('crop_top', 0);
        const right = getNumberValue('crop_right', 0);
        const bottom = getNumberValue('crop_bottom', 0);
        const left = getNumberValue('crop_left', 0);

        pdfDoc.getPages().forEach((page, index) => {
            if(!pageIndexes.has(index)) return;

            const {width, height} = page.getSize();
            const croppedWidth = width - left - right;
            const croppedHeight = height - top - bottom;

            if(croppedWidth <= 0 || croppedHeight <= 0) {
                throw new Error(language.invalid_crop || 'Invalid crop values.');
            }

            if(typeof page.setCropBox === 'function') {
                page.setCropBox(left, bottom, croppedWidth, croppedHeight);
            } else {
                page.setMediaBox(left, bottom, croppedWidth, croppedHeight);
            }
        });

        showBlobDownload(await savePdf(pdfDoc), `${downloadName}.pdf`);
    };

    const resizePdfPages = async () => {
        const pdfDoc = await loadPdfLibDocument(requirePdfFile());
        const mode = getInputValue('resize_mode') || 'fit';
        const [targetWidth, targetHeight] = getStandardPageSize();

        pdfDoc.getPages().forEach(page => {
            const {width, height} = page.getSize();

            if(mode === 'stretch') {
                if(typeof page.scaleContent === 'function') page.scaleContent(targetWidth / width, targetHeight / height);
                if(typeof page.scaleAnnotations === 'function') page.scaleAnnotations(targetWidth / width, targetHeight / height);
                page.setSize(targetWidth, targetHeight);
                return;
            }

            const scale = Math.min(targetWidth / width, targetHeight / height);
            const offsetX = (targetWidth - width * scale) / 2;
            const offsetY = (targetHeight - height * scale) / 2;

            if(typeof page.scaleContent === 'function') page.scaleContent(scale, scale);
            if(typeof page.scaleAnnotations === 'function') page.scaleAnnotations(scale, scale);
            page.setSize(targetWidth, targetHeight);
            if(typeof page.translateContent === 'function') page.translateContent(offsetX, offsetY);
        });

        showBlobDownload(await savePdf(pdfDoc), `${downloadName}.pdf`);
    };

    const addBlankPagesToPdf = async () => {
        const pdfDoc = await loadPdfLibDocument(requirePdfFile());
        const pages = pdfDoc.getPages();
        const {width, height} = pages[0].getSize();
        const count = Math.max(1, Math.min(100, parseInt(getInputValue('blank_pages_count') || '1', 10)));
        const position = getInputValue('blank_pages_position') || 'end';
        const afterPage = Math.max(1, Math.min(pdfDoc.getPageCount(), parseInt(getInputValue('blank_pages_after') || '1', 10)));

        for(let index = 0; index < count; index++) {
            if(position === 'start') {
                pdfDoc.insertPage(index, [width, height]);
            } else if(position === 'after') {
                pdfDoc.insertPage(afterPage + index, [width, height]);
            } else {
                pdfDoc.addPage([width, height]);
            }
        }

        showBlobDownload(await savePdf(pdfDoc), `${downloadName}.pdf`);
    };

    const duplicatePdfPages = async () => {
        const sourcePdf = await loadPdfLibDocument(requirePdfFile());
        const selectedPages = new Set(getPageRanges(sourcePdf.getPageCount()));
        const outputPdf = await PDFLib.PDFDocument.create();

        for(const pageIndex of sourcePdf.getPageIndices()) {
            const [page] = await outputPdf.copyPages(sourcePdf, [pageIndex]);
            outputPdf.addPage(page);

            if(selectedPages.has(pageIndex)) {
                const [duplicatePage] = await outputPdf.copyPages(sourcePdf, [pageIndex]);
                outputPdf.addPage(duplicatePage);
            }
        }

        showBlobDownload(await savePdf(outputPdf), `${downloadName}.pdf`);
    };

    const reversePdfPages = async () => {
        const sourcePdf = await loadPdfLibDocument(requirePdfFile());
        const pageIndexes = sourcePdf.getPageIndices().reverse();
        const outputPdf = await createPdfFromPages(sourcePdf, pageIndexes);
        showBlobDownload(await savePdf(outputPdf), `${downloadName}.pdf`);
    };

    const flattenPdfForms = async () => {
        const pdfDoc = await loadPdfLibDocument(requirePdfFile());
        pdfDoc.getForm().flatten();
        showBlobDownload(await savePdf(pdfDoc), `${downloadName}.pdf`);
    };

    const getPdfJsDocument = async file => window.pdfjsLib.getDocument({data: await readArrayBuffer(file)}).promise;

    const extractPdfAttachments = async () => {
        try {
            const pdf = await getPdfJsDocument(requirePdfFile());
            if(typeof pdf.getAttachments !== 'function') {
                throw new Error('The loaded PDF library does not support attachment extraction.');
            }

            const attachments = await pdf.getAttachments();
            if(!attachments || !Object.keys(attachments).length) {
                throw new Error(language.no_attachments || 'No embedded attachments were found.');
            }

            const zip = new JSZip();
            const filenames = [];
            const usedFilenames = new Set();

            for(const [key, attachment] of Object.entries(attachments)) {
                const filename = getSafeZipFilename(attachment.filename || key, usedFilenames);
                zip.file(filename, attachment.content);
                filenames.push(filename);
            }

            showText(filenames.join('\n'));
            showBlobDownload(await zip.generateAsync({type: 'blob'}), `${downloadName}.zip`);
            pdf.destroy?.();
        } catch(error) {
            console.error(error);
            if(error.message === (language.no_attachments || 'No embedded attachments were found.')) throw error;
            throw new Error(language.attachment_extraction_failed || 'The PDF attachments could not be extracted.');
        }
    };

    const removeBlankPdfPages = async () => {
        const file = requirePdfFile();
        const sourcePdf = await loadPdfLibDocument(file);
        const pdf = await getPdfJsDocument(file);
        const threshold = Math.max(0, Math.min(10, getNumberValue('blank_page_threshold', 0.1)));
        const blankPageIndexes = [];

        for(let pageNumber = 1; pageNumber <= pdf.numPages; pageNumber++) {
            const page = await pdf.getPage(pageNumber);
            const {canvas} = await renderPageToCanvas(page, 0.35);
            const context = canvas.getContext('2d');
            const data = context.getImageData(0, 0, canvas.width, canvas.height).data;
            const sampleStep = 4;
            let samples = 0;
            let inkPixels = 0;

            for(let y = 0; y < canvas.height; y += sampleStep) {
                for(let x = 0; x < canvas.width; x += sampleStep) {
                    const offset = ((y * canvas.width) + x) * 4;
                    const alpha = data[offset + 3];
                    const brightness = (data[offset] + data[offset + 1] + data[offset + 2]) / 3;
                    samples++;

                    if(alpha > 16 && brightness < 245) inkPixels++;
                }
            }

            const inkCoverage = samples ? (inkPixels / samples) * 100 : 0;
            if(inkCoverage <= threshold) blankPageIndexes.push(pageNumber - 1);
            page.cleanup?.();
        }

        if(!blankPageIndexes.length) {
            throw new Error(language.no_blank_pages || 'No blank pages were detected.');
        }

        if(blankPageIndexes.length === sourcePdf.getPageCount()) {
            throw new Error(language.all_pages_blank || 'All pages were detected as blank.');
        }

        const blankPages = new Set(blankPageIndexes);
        const remainingPages = sourcePdf.getPageIndices().filter(pageIndex => !blankPages.has(pageIndex));
        const outputPdf = await createPdfFromPages(sourcePdf, remainingPages);
        showText(`${language.removed_pages || 'Removed pages'}: ${blankPageIndexes.map(index => index + 1).join(', ')}`);
        showBlobDownload(await savePdf(outputPdf), `${downloadName}.pdf`);
    };

    const extractPdfText = async () => {
        const pdf = await getPdfJsDocument(requirePdfFile());
        const chunks = [];

        for(let pageNumber = 1; pageNumber <= pdf.numPages; pageNumber++) {
            const page = await pdf.getPage(pageNumber);
            const content = await page.getTextContent();
            const text = content.items.map(item => item.str).join(' ');
            chunks.push(`Page ${pageNumber}\n${text}`);
        }

        showTextDownload(chunks.join('\n\n'), `${downloadName}.txt`);
    };

    const renderPdfPages = async (format, previewOnly = false) => {
        const pdf = await getPdfJsDocument(requirePdfFile());
        const scale = Math.max(1, Math.min(4, parseFloat(document.querySelector('#scale')?.value || '2')));
        const zip = previewOnly ? null : new JSZip();

        previewResult.innerHTML = '';

        for(let pageNumber = 1; pageNumber <= pdf.numPages; pageNumber++) {
            const page = await pdf.getPage(pageNumber);
            const {canvas} = await renderPageToCanvas(page, scale);

            const mimeTypes = {
                jpg: 'image/jpeg',
                png: 'image/png',
                webp: 'image/webp',
            };
            const mimeType = mimeTypes[format] || mimeTypes.png;
            const blob = await canvasToBlob(canvas, mimeType, 0.92);
            const extension = format === 'jpg' ? 'jpg' : format;

            if(!previewOnly) {
                zip.file(`${downloadName}-page-${pageNumber}.${extension}`, blob);
            }

            const imageUrl = URL.createObjectURL(blob);
            const col = document.createElement('div');
            col.className = 'col-12 col-lg-6 mb-4';
            col.innerHTML = `<img src="${imageUrl}" class="img-fluid rounded border" alt="Page ${pageNumber}" />`;
            previewResult.appendChild(col);
        }

        result.classList.remove('d-none');

        if(!previewOnly) {
            showBlobDownload(await zip.generateAsync({type: 'blob'}), `${downloadName}.zip`);
        }
    };

    const imagesToPdf = async () => {
        const files = getFiles('image_files');
        if(!files.length) throw new Error(language.select_files || 'Select files.');

        const pdfDoc = await PDFLib.PDFDocument.create();

        for(const file of files) {
            const bytes = await readArrayBuffer(file);
            const image = file.type === 'image/png' ? await pdfDoc.embedPng(bytes) : await pdfDoc.embedJpg(bytes);
            const page = pdfDoc.addPage([image.width, image.height]);
            page.drawImage(image, {
                x: 0,
                y: 0,
                width: image.width,
                height: image.height,
            });
        }

        showBlobDownload(await savePdf(pdfDoc), `${downloadName}.pdf`);
    };

    const webpToPdf = async () => {
        const files = getFiles('image_files');
        if(!files.length) throw new Error(language.select_files || 'Select files.');

        const pdfDoc = await PDFLib.PDFDocument.create();

        for(const file of files) {
            const bytes = await imageToJpegArrayBuffer(file);
            const image = await pdfDoc.embedJpg(bytes);
            const page = pdfDoc.addPage([image.width, image.height]);
            page.drawImage(image, {
                x: 0,
                y: 0,
                width: image.width,
                height: image.height,
            });
        }

        showBlobDownload(await savePdf(pdfDoc), `${downloadName}.pdf`);
    };

    const rasterizePdfToPdf = async (grayscale = false) => {
        const pdf = await getPdfJsDocument(requirePdfFile());
        const outputPdf = await PDFLib.PDFDocument.create();
        const scale = Math.max(0.5, Math.min(4, parseFloat(document.querySelector('#scale')?.value || '1.5')));
        const quality = getQuality();

        for(let pageNumber = 1; pageNumber <= pdf.numPages; pageNumber++) {
            const page = await pdf.getPage(pageNumber);
            const {canvas, viewport} = await renderPageToCanvas(page, scale, grayscale);
            const blob = await canvasToBlob(canvas, 'image/jpeg', quality);
            const image = await outputPdf.embedJpg(await blob.arrayBuffer());
            const outputPage = outputPdf.addPage([viewport.width / scale, viewport.height / scale]);

            outputPage.drawImage(image, {
                x: 0,
                y: 0,
                width: viewport.width / scale,
                height: viewport.height / scale,
            });
        }

        showBlobDownload(await savePdf(outputPdf), `${downloadName}.pdf`);
    };

    const selectedPdfPagesToImages = async () => {
        const sourcePdf = await loadPdfLibDocument(requirePdfFile());
        const pageIndexes = getPageRanges(sourcePdf.getPageCount());
        const pdf = await getPdfJsDocument(requirePdfFile());
        const format = getInputValue('image_format') || 'jpg';
        const scale = Math.max(1, Math.min(4, parseFloat(document.querySelector('#scale')?.value || '2')));
        const zip = new JSZip();
        const mimeTypes = {
            jpg: 'image/jpeg',
            png: 'image/png',
            webp: 'image/webp',
        };
        const mimeType = mimeTypes[format] || mimeTypes.jpg;

        previewResult.innerHTML = '';

        for(const pageIndex of pageIndexes) {
            const pageNumber = pageIndex + 1;
            const page = await pdf.getPage(pageNumber);
            const {canvas} = await renderPageToCanvas(page, scale);
            const blob = await canvasToBlob(canvas, mimeType, 0.92);
            const extension = format === 'jpg' ? 'jpg' : format;

            zip.file(`${downloadName}-page-${pageNumber}.${extension}`, blob);

            const imageUrl = URL.createObjectURL(blob);
            const col = document.createElement('div');
            col.className = 'col-12 col-lg-6 mb-4';
            col.innerHTML = `<img src="${imageUrl}" class="img-fluid rounded border" alt="Page ${pageNumber}" />`;
            previewResult.appendChild(col);
        }

        result.classList.remove('d-none');
        showBlobDownload(await zip.generateAsync({type: 'blob'}), `${downloadName}.zip`);
    };

    const addPdfHeaderFooter = async () => {
        const pdfDoc = await loadPdfLibDocument(requirePdfFile());
        const headerText = getInputValue('header_text').trim();
        const footerText = getInputValue('footer_text').trim();
        const fontSize = Math.max(6, Math.min(72, parseInt(getInputValue('font_size') || '11', 10)));

        if(!headerText && !footerText) {
            throw new Error(language.missing_text || 'Missing text.');
        }

        const font = await pdfDoc.embedFont(PDFLib.StandardFonts.Helvetica);

        pdfDoc.getPages().forEach((page, index) => {
            const {width, height} = page.getSize();
            const pageVariables = {
                page: index + 1,
                total: pdfDoc.getPageCount(),
            };
            const replaceVariables = value => value
                .replaceAll('{page}', pageVariables.page)
                .replaceAll('{total}', pageVariables.total);

            if(headerText) {
                const text = replaceVariables(headerText);
                const textWidth = font.widthOfTextAtSize(text, fontSize);
                page.drawText(text, {
                    x: (width - textWidth) / 2,
                    y: height - fontSize - 18,
                    size: fontSize,
                    font,
                    color: PDFLib.rgb(0.2, 0.2, 0.2),
                });
            }

            if(footerText) {
                const text = replaceVariables(footerText);
                const textWidth = font.widthOfTextAtSize(text, fontSize);
                page.drawText(text, {
                    x: (width - textWidth) / 2,
                    y: 18,
                    size: fontSize,
                    font,
                    color: PDFLib.rgb(0.2, 0.2, 0.2),
                });
            }
        });

        showBlobDownload(await savePdf(pdfDoc), `${downloadName}.pdf`);
    };

    const addBatesNumbersToPdf = async () => {
        const pdfDoc = await loadPdfLibDocument(requirePdfFile());
        const pageIndexes = new Set(getPageRanges(pdfDoc.getPageCount(), true));
        const font = await pdfDoc.embedFont(PDFLib.StandardFonts.Helvetica);
        const prefix = getInputValue('bates_prefix');
        const suffix = getInputValue('bates_suffix');
        const start = Math.max(0, Math.trunc(getNumberValue('bates_start', 1)));
        const digits = Math.max(1, Math.min(12, Math.trunc(getNumberValue('bates_digits', 6))));
        const fontSize = Math.max(6, Math.min(72, Math.trunc(getNumberValue('font_size', 10))));
        const position = getInputValue('bates_position') || 'bottom_right';
        let sequence = start;

        pdfDoc.getPages().forEach((page, index) => {
            if(!pageIndexes.has(index)) return;

            const label = `${prefix}${String(sequence).padStart(digits, '0')}${suffix}`;
            page.drawText(label, {
                ...getPageNumberPosition(page, label, font, fontSize, position),
                size: fontSize,
                font,
                color: PDFLib.rgb(0.15, 0.15, 0.15),
            });
            sequence++;
        });

        showBlobDownload(await savePdf(pdfDoc), `${downloadName}.pdf`);
    };

    const addLetterheadToPdf = async () => {
        const baseFile = requirePdfFile();
        const overlayFile = getFile('overlay_pdf');
        if(!overlayFile) throw new Error(language.select_file || 'Select a PDF file.');

        try {
            const baseBytes = await readArrayBuffer(baseFile);
            const overlayBytes = await readArrayBuffer(overlayFile);
            const basePdf = await PDFLib.PDFDocument.load(baseBytes);
            const overlayPdf = await PDFLib.PDFDocument.load(overlayBytes);
            if(!basePdf.getPageCount() || !overlayPdf.getPageCount()) {
                throw new Error(language.overlay_failed || 'The PDF files could not be combined.');
            }

            const outputPdf = await PDFLib.PDFDocument.create();
            const overlayPages = await outputPdf.embedPdf(overlayBytes, overlayPdf.getPageIndices());
            const layer = getInputValue('overlay_layer') || 'foreground';
            const pageMode = getInputValue('overlay_page_mode') || 'repeat_first';
            const opacity = Math.max(0.01, Math.min(1, getNumberValue('overlay_opacity', 100) / 100));

            if(layer === 'foreground') {
                const copiedPages = await outputPdf.copyPages(basePdf, basePdf.getPageIndices());
                copiedPages.forEach(page => outputPdf.addPage(page));

                outputPdf.getPages().forEach((page, index) => {
                    const {width, height} = page.getSize();
                    const overlayIndex = pageMode === 'match_pages' ? Math.min(index, overlayPages.length - 1) : 0;
                    page.drawPage(overlayPages[overlayIndex], {x: 0, y: 0, width, height, opacity});
                });
            } else {
                const basePages = await outputPdf.embedPdf(baseBytes, basePdf.getPageIndices());

                basePdf.getPages().forEach((basePage, index) => {
                    const {width, height} = basePage.getSize();
                    const outputPage = outputPdf.addPage([width, height]);
                    const overlayIndex = pageMode === 'match_pages' ? Math.min(index, overlayPages.length - 1) : 0;
                    outputPage.drawPage(overlayPages[overlayIndex], {x: 0, y: 0, width, height, opacity});
                    outputPage.drawPage(basePages[index], {x: 0, y: 0, width, height});
                });
            }

            showBlobDownload(await savePdf(outputPdf), `${downloadName}.pdf`);
        } catch(error) {
            console.error(error);
            throw new Error(language.overlay_failed || 'The document and overlay PDF could not be combined.');
        }
    };

    const addPdfMargins = async () => {
        const sourcePdf = await loadPdfLibDocument(requirePdfFile());
        const outputPdf = await PDFLib.PDFDocument.create();
        const margin = Math.max(0, Math.min(300, getNumberValue('margin_size', 36)));

        for(const sourcePage of sourcePdf.getPages()) {
            const {width, height} = sourcePage.getSize();
            const embeddedPage = await outputPdf.embedPage(sourcePage);
            const outputPage = outputPdf.addPage([width + margin * 2, height + margin * 2]);

            outputPage.drawPage(embeddedPage, {
                x: margin,
                y: margin,
                width,
                height,
            });
        }

        showBlobDownload(await savePdf(outputPdf), `${downloadName}.pdf`);
    };

    const drawEmbeddedPageInCell = (outputPage, embeddedPage, x, y, width, height) => {
        const fitted = fitBox(embeddedPage.width, embeddedPage.height, width, height);

        outputPage.drawPage(embeddedPage, {
            x: x + fitted.x,
            y: y + fitted.y,
            width: fitted.width,
            height: fitted.height,
        });
    };

    const nUpPdf = async () => {
        const sourcePdf = await loadPdfLibDocument(requirePdfFile());
        const outputPdf = await PDFLib.PDFDocument.create();
        const nUpCount = parseInt(getInputValue('n_up_count') || '2', 10) === 4 ? 4 : 2;
        const [pageWidth, pageHeight] = getStandardPageSize('output_page_size', 'output_page_orientation');
        const columns = nUpCount === 4 ? 2 : 1;
        const rows = nUpCount === 4 ? 2 : 2;
        const cellWidth = pageWidth / columns;
        const cellHeight = pageHeight / rows;
        const embeddedPages = [];

        for(const sourcePage of sourcePdf.getPages()) {
            embeddedPages.push(await outputPdf.embedPage(sourcePage));
        }

        for(let index = 0; index < embeddedPages.length; index += nUpCount) {
            const outputPage = outputPdf.addPage([pageWidth, pageHeight]);

            for(let cellIndex = 0; cellIndex < nUpCount; cellIndex++) {
                const embeddedPage = embeddedPages[index + cellIndex];
                if(!embeddedPage) continue;

                const column = cellIndex % columns;
                const row = Math.floor(cellIndex / columns);
                const x = column * cellWidth;
                const y = pageHeight - ((row + 1) * cellHeight);

                drawEmbeddedPageInCell(outputPage, embeddedPage, x, y, cellWidth, cellHeight);
            }
        }

        showBlobDownload(await savePdf(outputPdf), `${downloadName}.pdf`);
    };

    const bookletPdf = async () => {
        const sourcePdf = await loadPdfLibDocument(requirePdfFile());
        const outputPdf = await PDFLib.PDFDocument.create();
        const baseSize = standardPageSizes[getInputValue('output_page_size')] || standardPageSizes.a4;
        const pageWidth = baseSize[1];
        const pageHeight = baseSize[0];
        const cellWidth = pageWidth / 2;
        const embeddedPages = [];

        for(const sourcePage of sourcePdf.getPages()) {
            embeddedPages.push(await outputPdf.embedPage(sourcePage));
        }

        const originalPageCount = embeddedPages.length;
        const totalPages = Math.ceil(originalPageCount / 4) * 4;
        const getEmbeddedPage = pageNumber => pageNumber <= originalPageCount ? embeddedPages[pageNumber - 1] : null;

        for(let sheet = 0; sheet < totalPages / 4; sheet++) {
            const spreads = [
                [totalPages - (sheet * 2), 1 + (sheet * 2)],
                [2 + (sheet * 2), totalPages - (sheet * 2) - 1],
            ];

            for(const spread of spreads) {
                const outputPage = outputPdf.addPage([pageWidth, pageHeight]);
                const leftPage = getEmbeddedPage(spread[0]);
                const rightPage = getEmbeddedPage(spread[1]);

                if(leftPage) drawEmbeddedPageInCell(outputPage, leftPage, 0, 0, cellWidth, pageHeight);
                if(rightPage) drawEmbeddedPageInCell(outputPage, rightPage, cellWidth, 0, cellWidth, pageHeight);
            }
        }

        showBlobDownload(await savePdf(outputPdf), `${downloadName}.pdf`);
    };

    const pdfContactSheet = async () => {
        const pdf = await getPdfJsDocument(requirePdfFile());
        const outputPdf = await PDFLib.PDFDocument.create();
        const [pageWidth, pageHeight] = getStandardPageSize('output_page_size', 'output_page_orientation');
        const columns = Math.max(2, Math.min(5, parseInt(getInputValue('contact_sheet_columns') || '3', 10)));
        const margin = 24;
        const gap = 12;
        const captionHeight = 16;
        const cellWidth = (pageWidth - (margin * 2) - (gap * (columns - 1))) / columns;
        const cellHeight = cellWidth * 1.35;
        const rows = Math.max(1, Math.floor((pageHeight - margin * 2) / (cellHeight + captionHeight + gap)));
        const font = await outputPdf.embedFont(PDFLib.StandardFonts.Helvetica);
        let outputPage = null;

        for(let pageNumber = 1; pageNumber <= pdf.numPages; pageNumber++) {
            const cellIndex = (pageNumber - 1) % (columns * rows);
            if(cellIndex === 0) outputPage = outputPdf.addPage([pageWidth, pageHeight]);

            const sourcePage = await pdf.getPage(pageNumber);
            const {canvas} = await renderPageToCanvas(sourcePage, 0.35);
            const blob = await canvasToBlob(canvas, 'image/jpeg', 0.82);
            const image = await outputPdf.embedJpg(await blob.arrayBuffer());
            const column = cellIndex % columns;
            const row = Math.floor(cellIndex / columns);
            const x = margin + column * (cellWidth + gap);
            const y = pageHeight - margin - ((row + 1) * (cellHeight + captionHeight + gap)) + captionHeight + gap;
            const fitted = fitBox(image.width, image.height, cellWidth, cellHeight);
            const caption = `Page ${pageNumber}`;
            const captionWidth = font.widthOfTextAtSize(caption, 9);

            outputPage.drawImage(image, {
                x: x + fitted.x,
                y: y + fitted.y,
                width: fitted.width,
                height: fitted.height,
            });

            outputPage.drawText(caption, {
                x: x + (cellWidth - captionWidth) / 2,
                y: y - captionHeight,
                size: 9,
                font,
                color: PDFLib.rgb(0.25, 0.25, 0.25),
            });
        }

        showBlobDownload(await savePdf(outputPdf), `${downloadName}.pdf`);
    };

    const handlers = {
        merge_pdf: mergePdf,
        split_pdf: splitPdf,
        extract_pdf_pages: extractPdfPages,
        remove_pdf_pages: removePdfPages,
        reorder_pdf_pages: reorderPdfPages,
        rotate_pdf_pages: rotatePdfPages,
        add_pdf_page_numbers: addPdfPageNumbers,
        add_text_watermark_to_pdf: addTextWatermarkToPdf,
        add_image_watermark_to_pdf: addImageWatermarkToPdf,
        sign_pdf: signPdf,
        add_pdf_attachments: addPdfAttachments,
        extract_pdf_attachments: extractPdfAttachments,
        protect_pdf_with_password: protectPdfWithPassword,
        remove_pdf_password: removePdfPassword,
        remove_pdf_metadata: removePdfMetadata,
        pdf_metadata_viewer: viewPdfMetadata,
        edit_pdf_metadata: editPdfMetadata,
        pdf_page_counter: countPdfPages,
        pdf_page_size_checker: checkPdfPageSizes,
        crop_pdf_pages: cropPdfPages,
        resize_pdf_pages: resizePdfPages,
        add_blank_pages_to_pdf: addBlankPagesToPdf,
        remove_blank_pdf_pages: removeBlankPdfPages,
        duplicate_pdf_pages: duplicatePdfPages,
        reverse_pdf_pages: reversePdfPages,
        flatten_pdf_forms: flattenPdfForms,
        extract_pdf_text: extractPdfText,
        pdf_to_jpg: () => renderPdfPages('jpg', false),
        pdf_to_png: () => renderPdfPages('png', false),
        pdf_to_webp: () => renderPdfPages('webp', false),
        pdf_selected_pages_to_images: selectedPdfPagesToImages,
        images_to_pdf: imagesToPdf,
        webp_to_pdf: webpToPdf,
        jpg_to_pdf: imagesToPdf,
        png_to_pdf: imagesToPdf,
        compress_pdf: () => rasterizePdfToPdf(false),
        grayscale_pdf: () => rasterizePdfToPdf(true),
        add_pdf_header_footer: addPdfHeaderFooter,
        add_bates_numbers_to_pdf: addBatesNumbersToPdf,
        add_letterhead_to_pdf: addLetterheadToPdf,
        add_pdf_margins: addPdfMargins,
        pdf_n_up: nUpPdf,
        pdf_booklet: bookletPdf,
        pdf_contact_sheet: pdfContactSheet,
        pdf_viewer: () => renderPdfPages('png', true),
    };

    form.addEventListener('submit', async event => {
        event.preventDefault();
        const submitButton = form.querySelector('[type="submit"][name="submit"]');
        hideResult();
        showStatus(language.processing || 'Processing...', 'info');

        try {
            if(typeof pause_submit_button === 'function') {
                pause_submit_button(submitButton);
            } else {
                submitButton.setAttribute('disabled', 'disabled');
            }

            const requiredLibraries = toolLibraryRequirements[tool] || ['PDFLib'];
            const missingLibraries = requiredLibraries.filter(library => !window[library]);

            if(missingLibraries.length) {
                throw new Error(`${language.missing_libraries || 'Required PDF libraries could not be loaded'}: ${missingLibraries.join(', ')}`);
            }

            if(typeof handlers[tool] !== 'function') {
                throw new Error(language.error || 'Something went wrong.');
            }

            await handlers[tool]();
            showStatus(language.completed || 'Completed.', 'success');
        } catch(error) {
            showStatus(error.message || language.error || 'Something went wrong.', 'danger');
        } finally {
            if(typeof enable_submit_button === 'function' && submitButton.hasAttribute('data-inner-text')) {
                enable_submit_button(submitButton);
            } else {
                submitButton.removeAttribute('disabled');
            }
        }
    });

    copyText.addEventListener('click', async () => {
        await navigator.clipboard.writeText(textResult.value || '');
    });
})();
