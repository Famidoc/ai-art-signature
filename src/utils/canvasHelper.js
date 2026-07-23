/**
 * Calculate 9-grid position coordinates relative to canvas dimensions
 */
export function calculateNineGridPosition(alignPosition, canvasWidth, canvasHeight, textWidth, textHeight, paddingPercent = 4) {
  const paddingX = (canvasWidth * paddingPercent) / 100;
  const paddingY = (canvasHeight * paddingPercent) / 100;

  let x = paddingX;
  let y = paddingY;

  switch (alignPosition) {
    case 'TL':
      x = paddingX;
      y = paddingY + textHeight * 0.8;
      break;
    case 'TC':
      x = (canvasWidth - textWidth) / 2;
      y = paddingY + textHeight * 0.8;
      break;
    case 'TR':
      x = canvasWidth - textWidth - paddingX;
      y = paddingY + textHeight * 0.8;
      break;
    case 'ML':
      x = paddingX;
      y = (canvasHeight + textHeight * 0.5) / 2;
      break;
    case 'MC':
      x = (canvasWidth - textWidth) / 2;
      y = (canvasHeight + textHeight * 0.5) / 2;
      break;
    case 'MR':
      x = canvasWidth - textWidth - paddingX;
      y = (canvasHeight + textHeight * 0.5) / 2;
      break;
    case 'BL':
      x = paddingX;
      y = canvasHeight - paddingY - textHeight * 0.2;
      break;
    case 'BC':
      x = (canvasWidth - textWidth) / 2;
      y = canvasHeight - paddingY - textHeight * 0.2;
      break;
    case 'BR':
    default:
      x = canvasWidth - textWidth - paddingX;
      y = canvasHeight - paddingY - textHeight * 0.2;
      break;
  }

  return {
    xPercent: Math.max(0, Math.min(100, (x / canvasWidth) * 100)),
    yPercent: Math.max(0, Math.min(100, (y / canvasHeight) * 100)),
  };
}

/**
 * Measure signature text dimensions accurately on a temporary canvas context
 */
export function measureSignatureText(ctx, config, scaleFactor = 1) {
  const fontSize = (config.fontSize || 48) * scaleFactor;
  const fontStyle = `${config.isItalic ? 'italic ' : ''}${config.isBold ? 'bold ' : ''}`;
  ctx.font = `${fontStyle}${fontSize}px ${config.fontFamily}`;

  const text = config.text || '';
  const metrics = ctx.measureText(text);

  const width = metrics.width + (text.length * (config.letterSpacing || 0) * scaleFactor);
  const height = fontSize * 1.2;

  return { width, height, fontSize, metrics };
}

/**
 * Render signature text onto canvas context
 */
export function renderSignatureText(ctx, config, canvasWidth, canvasHeight, scaleFactor = 1) {
  if (!config.text) return null;

  ctx.save();

  const fontSize = (config.fontSize || 48) * scaleFactor;
  const fontStyle = `${config.isItalic ? 'italic ' : ''}${config.isBold ? 'bold ' : ''}`;
  const fontString = `${fontStyle}${fontSize}px ${config.fontFamily}`;
  ctx.font = fontString;

  // Measure text
  const text = config.text;
  const metrics = ctx.measureText(text);
  const textWidth = metrics.width + (text.length * (config.letterSpacing || 0) * scaleFactor);
  const textHeight = fontSize * 1.2;

  // Position calculation
  let x = (config.xPercent / 100) * canvasWidth;
  let y = (config.yPercent / 100) * canvasHeight;

  // Global opacity
  ctx.globalAlpha = config.opacity ?? 0.95;

  // Center point for rotation
  const centerX = x + textWidth / 2;
  const centerY = y - textHeight / 3;

  ctx.translate(centerX, centerY);

  if (config.rotationAngle) {
    ctx.rotate((config.rotationAngle * Math.PI) / 180);
  }

  // Draw text relative to center
  const drawX = -textWidth / 2;
  const drawY = textHeight / 6;

  // 1. Drop Shadow / Glow
  if (config.shadowEnabled) {
    ctx.shadowColor = config.shadowColor || 'rgba(0,0,0,0.8)';
    ctx.shadowBlur = (config.shadowBlur || 8) * scaleFactor;
    ctx.shadowOffsetX = (config.shadowOffsetX || 3) * scaleFactor;
    ctx.shadowOffsetY = (config.shadowOffsetY || 3) * scaleFactor;
  } else {
    ctx.shadowColor = 'transparent';
    ctx.shadowBlur = 0;
    ctx.shadowOffsetX = 0;
    ctx.shadowOffsetY = 0;
  }

  // 2. Stroke / Outline
  if (config.strokeEnabled && config.strokeWidth > 0) {
    ctx.strokeStyle = config.strokeColor || '#000000';
    ctx.lineWidth = (config.strokeWidth || 2) * scaleFactor;
    ctx.lineJoin = 'round';
    ctx.miterLimit = 2;

    if (config.letterSpacing && config.letterSpacing > 0) {
      drawTextWithSpacing(ctx, text, drawX, drawY, config.letterSpacing * scaleFactor, true);
    } else {
      ctx.strokeText(text, drawX, drawY);
    }
  }

  // 3. Fill Text
  ctx.fillStyle = config.color || '#FFFFFF';

  if (config.letterSpacing && config.letterSpacing > 0) {
    drawTextWithSpacing(ctx, text, drawX, drawY, config.letterSpacing * scaleFactor, false);
  } else {
    ctx.fillText(text, drawX, drawY);
  }

  ctx.restore();

  return {
    centerX,
    centerY,
    width: textWidth,
    height: textHeight,
    x,
    y,
    rotation: config.rotationAngle || 0
  };
}

/**
 * Helper to handle custom letter spacing manually on canvas
 */
function drawTextWithSpacing(ctx, text, x, y, letterSpacing, isStroke) {
  let currentX = x;
  for (let i = 0; i < text.length; i++) {
    const char = text[i];
    if (isStroke) {
      ctx.strokeText(char, currentX, y);
    } else {
      ctx.fillText(char, currentX, y);
    }
    const charWidth = ctx.measureText(char).width;
    currentX += charWidth + letterSpacing;
  }
}

/**
 * Render image and signature to an offscreen full-resolution canvas and return data URL / Blob
 */
export async function exportHighResImage(imageElement, signatureConfig, exportFormat = 'png', quality = 0.95) {
  const canvas = document.createElement('canvas');
  const naturalWidth = imageElement.naturalWidth || imageElement.width;
  const naturalHeight = imageElement.naturalHeight || imageElement.height;

  canvas.width = naturalWidth;
  canvas.height = naturalHeight;

  const ctx = canvas.getContext('2d');
  ctx.imageSmoothingEnabled = true;
  ctx.imageSmoothingQuality = 'high';

  // Draw background image
  ctx.drawImage(imageElement, 0, 0, naturalWidth, naturalHeight);

  // Auto scale text font size if configured (reference base width 1920)
  const baseReferenceWidth = 1920;
  const scaleFactor = signatureConfig.autoScaleWithResolution 
    ? Math.max(0.5, naturalWidth / baseReferenceWidth)
    : 1;

  // Render signature onto full-res canvas
  renderSignatureText(ctx, signatureConfig, naturalWidth, naturalHeight, scaleFactor);

  const mimeType = exportFormat === 'jpeg' ? 'image/jpeg' : exportFormat === 'webp' ? 'image/webp' : 'image/png';

  return new Promise((resolve) => {
    canvas.toBlob((blob) => {
      resolve({
        blob,
        url: URL.createObjectURL(blob),
        filename: `signed_art_${Date.now()}.${exportFormat === 'jpeg' ? 'jpg' : exportFormat}`
      });
    }, mimeType, quality);
  });
}
