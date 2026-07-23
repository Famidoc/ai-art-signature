import React from 'react';
import { Sparkles, Download, ImagePlus, RefreshCw, BookmarkPlus } from 'lucide-react';

export default function Header({
  hasImage,
  onUploadClick,
  onExportClick,
  onResetClick,
  onSavePresetClick,
  isExporting,
}) {
  return (
    <header className="app-header">
      <div className="header-brand">
        <div className="brand-logo-icon">
          <Sparkles size={20} />
        </div>
        <div>
          <span className="brand-title">AI Art Signature Studio</span>
          <span className="brand-tag" style={{ marginLeft: '8px' }}>
            SPA v1.0
          </span>
        </div>
      </div>

      <div className="header-actions">
        {hasImage && (
          <>
            <button
              className="btn-secondary"
              onClick={onUploadClick}
              title="更換畫作圖片"
            >
              <ImagePlus size={16} />
              更換畫作
            </button>

            <button
              className="btn-secondary"
              onClick={onResetClick}
              title="重置署名樣式"
            >
              <RefreshCw size={16} />
              重置
            </button>

            <button
              className="btn-secondary"
              onClick={onSavePresetClick}
              title="將當前署名樣式存為預設"
            >
              <BookmarkPlus size={16} />
              存為預設樣式
            </button>

            <button
              className="btn-primary"
              onClick={onExportClick}
              disabled={isExporting}
            >
              <Download size={18} />
              {isExporting ? '匯出中...' : '匯出高解析度無損畫作'}
            </button>
          </>
        )}
      </div>
    </header>
  );
}
