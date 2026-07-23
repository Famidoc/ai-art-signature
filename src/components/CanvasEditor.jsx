import React, { useRef, useEffect, useState, useCallback } from 'react';
import { UploadCloud, Move, MousePointerClick } from 'lucide-react';
import { renderSignatureText } from '../utils/canvasHelper';

export default function CanvasEditor({
  imageObj,
  signatureConfig,
  onSignatureChange,
  onImageUpload,
  canvasRef,
}) {
  const containerRef = useRef(null);
  const [isDraggingText, setIsDraggingText] = useState(false);
  const [dragOffset, setDragOffset] = useState({ x: 0, y: 0 });
  const [textBoundingBox, setTextBoundingBox] = useState(null);

  // Redraw canvas whenever image or signatureConfig updates
  const drawCanvas = useCallback(() => {
    const canvas = canvasRef.current;
    if (!canvas || !imageObj) return;

    const ctx = canvas.getContext('2d');
    const width = imageObj.width;
    const height = imageObj.height;

    canvas.width = width;
    canvas.height = height;

    // Clear and draw image
    ctx.clearRect(0, 0, width, height);
    ctx.drawImage(imageObj, 0, 0, width, height);

    // Calculate scale factor if auto-scaled with resolution (base width 1920)
    const scaleFactor = signatureConfig.autoScaleWithResolution 
      ? Math.max(0.5, width / 1920)
      : 1;

    // Render signature
    const bounds = renderSignatureText(ctx, signatureConfig, width, height, scaleFactor);
    setTextBoundingBox(bounds);

    // Render interactive rotation & bounding box visual guide when dragging or rotating
    if (bounds && (isDraggingText || signatureConfig.rotationAngle !== 0)) {
      ctx.save();
      ctx.translate(bounds.centerX, bounds.centerY);
      if (bounds.rotation) {
        ctx.rotate((bounds.rotation * Math.PI) / 180);
      }
      ctx.strokeStyle = isDraggingText ? '#8b5cf6' : 'rgba(139, 92, 246, 0.4)';
      ctx.lineWidth = 2 * scaleFactor;
      ctx.setLineDash([6 * scaleFactor, 4 * scaleFactor]);
      const pad = 12 * scaleFactor;
      const rectW = bounds.width + pad * 2;
      const rectH = bounds.height + pad * 2;
      ctx.strokeRect(-rectW / 2, -rectH / 2, rectW, rectH);

      // Render top rotation indicator node
      ctx.fillStyle = '#8b5cf6';
      ctx.beginPath();
      ctx.arc(0, -rectH / 2 - 14 * scaleFactor, 7 * scaleFactor, 0, Math.PI * 2);
      ctx.fill();
      ctx.beginPath();
      ctx.moveTo(0, -rectH / 2);
      ctx.lineTo(0, -rectH / 2 - 14 * scaleFactor);
      ctx.strokeStyle = '#8b5cf6';
      ctx.setLineDash([]);
      ctx.stroke();

      ctx.restore();
    }
  }, [imageObj, signatureConfig, canvasRef, isDraggingText]);

  useEffect(() => {
    drawCanvas();
  }, [drawCanvas]);

  // Handle Drag & Drop File Upload
  const handleDrop = (e) => {
    e.preventDefault();
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      onImageUpload(e.dataTransfer.files[0]);
    }
  };

  const handleDragOver = (e) => {
    e.preventDefault();
  };

  // Convert canvas event mouse coordinates to relative image percentages
  const getCanvasMousePos = (e) => {
    const canvas = canvasRef.current;
    if (!canvas) return { x: 0, y: 0 };

    const rect = canvas.getBoundingClientRect();
    const scaleX = canvas.width / rect.width;
    const scaleY = canvas.height / rect.height;

    const clientX = e.touches ? e.touches[0].clientX : e.clientX;
    const clientY = e.touches ? e.touches[0].clientY : e.clientY;

    const canvasX = (clientX - rect.left) * scaleX;
    const canvasY = (clientY - rect.top) * scaleY;

    return { canvasX, canvasY };
  };

  const handleMouseDown = (e) => {
    if (!textBoundingBox || !canvasRef.current) return;

    const { canvasX, canvasY } = getCanvasMousePos(e);

    const { centerX, centerY, width, height, x, y, rotation } = textBoundingBox;

    // Transform mouse coordinate into text local coordinate space (handling rotation)
    const rad = ((rotation || 0) * Math.PI) / 180;
    const dx = canvasX - centerX;
    const dy = canvasY - centerY;

    // Rotate point backwards by -rad
    const unrotatedDx = dx * Math.cos(-rad) - dy * Math.sin(-rad);
    const unrotatedDy = dx * Math.sin(-rad) + dy * Math.cos(-rad);

    const padding = 30; // Hit tolerance
    const halfW = width / 2 + padding;
    const halfH = height / 2 + padding;

    if (
      Math.abs(unrotatedDx) <= halfW &&
      Math.abs(unrotatedDy) <= halfH
    ) {
      setIsDraggingText(true);
      setDragOffset({
        x: canvasX - (x || (centerX - width / 2)),
        y: canvasY - (y || (centerY - height / 2)),
      });
    }
  };

  const handleMouseMove = (e) => {
    if (!isDraggingText || !canvasRef.current || !imageObj) return;

    const { canvasX, canvasY } = getCanvasMousePos(e);

    const newX = canvasX - dragOffset.x;
    const newY = canvasY - dragOffset.y;

    const xPercent = Math.max(0, Math.min(100, (newX / imageObj.width) * 100));
    const yPercent = Math.max(0, Math.min(100, (newY / imageObj.height) * 100));

    onSignatureChange({
      ...signatureConfig,
      alignPosition: 'CUSTOM', // Switch off strict 9-grid preset when dragging manually
      xPercent,
      yPercent,
    });
  };

  const handleMouseUp = () => {
    setIsDraggingText(false);
  };

  if (!imageObj) {
    return (
      <div
        className="viewport-area"
        onDrop={handleDrop}
        onDragOver={handleDragOver}
      >
        <label className="dropzone-container">
          <input
            type="file"
            accept="image/*"
            style={{ display: 'none' }}
            onChange={(e) => e.target.files?.[0] && onImageUpload(e.target.files[0])}
          />
          <div className="dropzone-icon">
            <UploadCloud size={32} />
          </div>
          <div className="dropzone-title">拖曳 AI 畫作至此，或點擊選擇檔案</div>
          <div className="dropzone-desc">
            支援 PNG、JPG、WebP 高解析度畫作圖檔
            <br />
            <span style={{ color: 'var(--accent-purple)', fontWeight: 500 }}>
              🔒 純前端 Canvas 本地處理，絕不上傳伺服器
            </span>
          </div>
        </label>
      </div>
    );
  }

  return (
    <div
      className="viewport-area"
      ref={containerRef}
      onMouseMove={handleMouseMove}
      onMouseUp={handleMouseUp}
      onTouchMove={handleMouseMove}
      onTouchEnd={handleMouseUp}
    >
      <div className="canvas-wrapper">
        <canvas
          ref={canvasRef}
          className="interactive-canvas"
          onMouseDown={handleMouseDown}
          onTouchStart={handleMouseDown}
          title="可以直接在畫布上用滑鼠拖曳署名位置"
        />
      </div>

      <div
        style={{
          position: 'absolute',
          bottom: '16px',
          left: '50%',
          transform: 'translateX(-50%)',
          background: 'rgba(0,0,0,0.6)',
          backdropFilter: 'blur(8px)',
          padding: '6px 14px',
          borderRadius: '20px',
          fontSize: '0.8rem',
          color: 'var(--text-muted)',
          display: 'flex',
          alignItems: 'center',
          gap: '6px',
          pointerEvents: 'none',
        }}
      >
        <Move size={14} color="var(--accent-purple)" />
        點擊畫布上的簽名文字即可直接自由拖曳擺放位置
      </div>
    </div>
  );
}
