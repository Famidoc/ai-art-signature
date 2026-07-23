import React, { useState } from 'react';
import {
  Type,
  Palette,
  LayoutGrid,
  Bookmark,
  Sparkles,
  RotateCw,
  Eye,
  Sliders,
  Check,
  Plus
} from 'lucide-react';
import { FONTS, FONT_CATEGORIES } from '../constants/fonts';
import { calculateNineGridPosition } from '../utils/canvasHelper';

const COLOR_PRESETS = [
  '#FFFFFF', '#000000', '#F59E0B', '#8B5CF6', '#EC4899', '#06B6D4',
  '#10B981', '#EF4444', '#E2E8F0', '#FCD34D', '#C084FC', '#38BDF8'
];

function RotationControlGroup({ rotationAngle, onChange }) {
  const ROTATION_PRESETS = [
    { label: '0° 水平', value: 0 },
    { label: '+15°', value: 15 },
    { label: '+45°', value: 45 },
    { label: '+90° 垂直', value: 90 },
    { label: '-15°', value: -15 },
    { label: '-45°', value: -45 },
    { label: '180° 倒轉', value: 180 },
  ];

  return (
    <div className="control-group">
      <div className="control-label">
        <span className="control-label-text">
          <RotateCw size={16} color="var(--accent-purple)" />
          簽名旋轉角度 (Rotation)
        </span>
        <span className="value-badge">{rotationAngle}°</span>
      </div>

      <input
        type="range"
        className="range-slider"
        min="-180"
        max="180"
        value={rotationAngle}
        onChange={(e) => onChange(Number(e.target.value))}
      />

      {/* Quick Rotation Angle Presets */}
      <div style={{ display: 'flex', flexWrap: 'wrap', gap: '6px', marginTop: '6px' }}>
        {ROTATION_PRESETS.map((preset) => (
          <button
            key={preset.label}
            className={`btn-secondary ${rotationAngle === preset.value ? 'active' : ''}`}
            onClick={() => onChange(preset.value)}
            style={{
              padding: '4px 8px',
              fontSize: '0.75rem',
              borderColor: rotationAngle === preset.value ? 'var(--accent-purple)' : 'rgba(255,255,255,0.1)',
              background: rotationAngle === preset.value ? 'rgba(139, 92, 246, 0.2)' : 'rgba(0,0,0,0.3)',
            }}
          >
            {preset.label}
          </button>
        ))}
      </div>

      <div style={{ display: 'flex', gap: '8px', marginTop: '6px' }}>
        <button
          className="btn-secondary"
          onClick={() => onChange(Math.max(-180, rotationAngle - 1))}
          style={{ flex: 1, padding: '4px', fontSize: '0.75rem', justifyContent: 'center' }}
        >
          -1° 微調
        </button>
        <button
          className="btn-secondary"
          onClick={() => onChange(Math.min(180, rotationAngle + 1))}
          style={{ flex: 1, padding: '4px', fontSize: '0.75rem', justifyContent: 'center' }}
        >
          +1° 微調
        </button>
        {rotationAngle !== 0 && (
          <button
            className="btn-secondary"
            onClick={() => onChange(0)}
            style={{ padding: '4px 10px', fontSize: '0.75rem', color: 'var(--accent-pink)', borderColor: 'rgba(236,72,153,0.4)' }}
          >
            重置 0°
          </button>
        )}
      </div>
    </div>
  );
}

export default function SignatureControls({
  signatureConfig,
  onSignatureChange,
  presets,
  onLoadPreset,
  onDeletePreset,
  onSaveCurrentPreset,
  imageObj
}) {
  const [activeTab, setActiveTab] = useState('text'); // 'text', 'style', 'position', 'presets'
  const [selectedCategory, setSelectedCategory] = useState('ALL');

  const updateConfig = (key, value) => {
    onSignatureChange({
      ...signatureConfig,
      [key]: value,
    });
  };

  const handleNineGridClick = (posCode) => {
    let newXPercent = signatureConfig.xPercent;
    let newYPercent = signatureConfig.yPercent;

    if (imageObj) {
      // Recalculate coordinates using dummy text measurements if available
      const canvasWidth = imageObj.width;
      const canvasHeight = imageObj.height;
      const textWidth = canvasWidth * 0.2;
      const textHeight = canvasHeight * 0.05;

      const coords = calculateNineGridPosition(
        posCode,
        canvasWidth,
        canvasHeight,
        textWidth,
        textHeight,
        signatureConfig.paddingPercent || 4
      );
      newXPercent = coords.xPercent;
      newYPercent = coords.yPercent;
    }

    onSignatureChange({
      ...signatureConfig,
      alignPosition: posCode,
      xPercent: newXPercent,
      yPercent: newYPercent,
    });
  };

  const filteredFonts = FONTS.filter(font => {
    if (selectedCategory === 'ALL') return true;
    return font.category === selectedCategory;
  });

  return (
    <aside className="sidebar-panel">
      {/* Navigation Tabs */}
      <div className="tabs-header">
        <button
          className={`tab-btn ${activeTab === 'text' ? 'active' : ''}`}
          onClick={() => setActiveTab('text')}
        >
          <Type size={16} />
          文字字型
        </button>

        <button
          className={`tab-btn ${activeTab === 'style' ? 'active' : ''}`}
          onClick={() => setActiveTab('style')}
        >
          <Palette size={16} />
          色彩特效
        </button>

        <button
          className={`tab-btn ${activeTab === 'position' ? 'active' : ''}`}
          onClick={() => setActiveTab('position')}
        >
          <LayoutGrid size={16} />
          對齊定位
        </button>

        <button
          className={`tab-btn ${activeTab === 'presets' ? 'active' : ''}`}
          onClick={() => setActiveTab('presets')}
        >
          <Bookmark size={16} />
          預設庫 ({presets.length})
        </button>
      </div>

      {/* TAB 1: TEXT & FONT */}
      {activeTab === 'text' && (
        <div className="tab-content">
          <div className="control-group">
            <div className="control-label">
              <span className="control-label-text">
                <Type size={16} color="var(--accent-purple)" />
                署名文字內容
              </span>
            </div>
            <input
              type="text"
              className="text-input"
              value={signatureConfig.text}
              onChange={(e) => updateConfig('text', e.target.value)}
              placeholder="請輸入署名文字 (例如: © Artist Name)"
            />
          </div>

          <div className="control-group">
            <div className="control-label">
              <span className="control-label-text">
                <Sliders size={16} color="var(--accent-purple)" />
                字型大小 & 字距
              </span>
              <span className="value-badge">{signatureConfig.fontSize}px</span>
            </div>
            <input
              type="range"
              className="range-slider"
              min="16"
              max="160"
              value={signatureConfig.fontSize}
              onChange={(e) => updateConfig('fontSize', Number(e.target.value))}
            />

            <div className="control-label" style={{ marginTop: '8px' }}>
              <span>字距 (Letter Spacing)</span>
              <span className="value-badge">{signatureConfig.letterSpacing}px</span>
            </div>
            <input
              type="range"
              className="range-slider"
              min="0"
              max="20"
              value={signatureConfig.letterSpacing}
              onChange={(e) => updateConfig('letterSpacing', Number(e.target.value))}
            />

            <div className="toggle-switch-row" style={{ marginTop: '8px' }}>
              <span className="font-preview-name">粗體 / 斜體 (Bold / Italic)</span>
              <div style={{ display: 'flex', gap: '8px' }}>
                <button
                  className={`btn-secondary ${signatureConfig.isBold ? 'active' : ''}`}
                  onClick={() => updateConfig('isBold', !signatureConfig.isBold)}
                  style={{
                    padding: '4px 10px',
                    fontSize: '0.8rem',
                    fontWeight: 'bold',
                    borderColor: signatureConfig.isBold ? 'var(--accent-purple)' : 'transparent',
                    background: signatureConfig.isBold ? 'rgba(139, 92, 246, 0.2)' : undefined
                  }}
                >
                  B
                </button>
                <button
                  className={`btn-secondary ${signatureConfig.isItalic ? 'active' : ''}`}
                  onClick={() => updateConfig('isItalic', !signatureConfig.isItalic)}
                  style={{
                    padding: '4px 10px',
                    fontSize: '0.8rem',
                    fontStyle: 'italic',
                    borderColor: signatureConfig.isItalic ? 'var(--accent-purple)' : 'transparent',
                    background: signatureConfig.isItalic ? 'rgba(139, 92, 246, 0.2)' : undefined
                  }}
                >
                  I
                </button>
              </div>
            </div>
          </div>

          <RotationControlGroup
            rotationAngle={signatureConfig.rotationAngle || 0}
            onChange={(val) => updateConfig('rotationAngle', val)}
          />

          <div className="control-group">
            <div className="control-label">
              <span className="control-label-text">
                <Sparkles size={16} color="var(--accent-purple)" />
                精選手寫與藝術字型
              </span>
            </div>

            <select
              className="text-input"
              value={selectedCategory}
              onChange={(e) => setSelectedCategory(e.target.value)}
              style={{ fontSize: '0.85rem' }}
            >
              <option value="ALL">全部字型類別 (All Categories)</option>
              {Object.entries(FONT_CATEGORIES).map(([key, label]) => (
                <option key={key} value={label}>
                  {label}
                </option>
              ))}
            </select>

            <div className="font-select-list">
              {filteredFonts.map((font) => {
                const isSelected = signatureConfig.fontFamily === font.family;
                return (
                  <div
                    key={font.id}
                    className={`font-item ${isSelected ? 'selected' : ''}`}
                    onClick={() => updateConfig('fontFamily', font.family)}
                  >
                    <div>
                      <div className="font-preview-name">{font.name}</div>
                      <div
                        className="font-preview-sample"
                        style={{ fontFamily: font.family }}
                      >
                        {signatureConfig.text || 'Signature'}
                      </div>
                    </div>
                    {isSelected && <Check size={16} color="var(--accent-purple)" />}
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      )}

      {/* TAB 2: STYLES & EFFECTS */}
      {activeTab === 'style' && (
        <div className="tab-content">
          {/* Main Color & Opacity */}
          <div className="control-group">
            <div className="control-label">
              <span className="control-label-text">文字色彩 (Text Fill Color)</span>
              <span className="value-badge">{signatureConfig.color}</span>
            </div>

            <div className="color-picker-row">
              <input
                type="color"
                className="color-swatch-input"
                value={signatureConfig.color}
                onChange={(e) => updateConfig('color', e.target.value)}
              />
              <div className="color-preset-pills">
                {COLOR_PRESETS.map((hex) => (
                  <div
                    key={hex}
                    className={`color-pill ${signatureConfig.color === hex ? 'active' : ''}`}
                    style={{ backgroundColor: hex }}
                    onClick={() => updateConfig('color', hex)}
                  />
                ))}
              </div>
            </div>

            <div className="control-label" style={{ marginTop: '12px' }}>
              <span className="control-label-text">
                <Eye size={16} color="var(--accent-purple)" />
                不透明度 (Opacity)
              </span>
              <span className="value-badge">{Math.round(signatureConfig.opacity * 100)}%</span>
            </div>
            <input
              type="range"
              className="range-slider"
              min="0.1"
              max="1"
              step="0.05"
              value={signatureConfig.opacity}
              onChange={(e) => updateConfig('opacity', Number(e.target.value))}
            />
          </div>

          {/* Stroke / Outline */}
          <div className="control-group">
            <div className="toggle-switch-row">
              <span className="control-label-text" style={{ fontWeight: 600 }}>
                外框描邊 (Stroke Outline)
              </span>
              <label className="toggle-switch">
                <input
                  type="checkbox"
                  checked={signatureConfig.strokeEnabled}
                  onChange={(e) => updateConfig('strokeEnabled', e.target.checked)}
                />
                <span className="slider-round" />
              </label>
            </div>

            {signatureConfig.strokeEnabled && (
              <>
                <div className="color-picker-row" style={{ marginTop: '8px' }}>
                  <span className="font-preview-name">描邊顏色:</span>
                  <input
                    type="color"
                    className="color-swatch-input"
                    value={signatureConfig.strokeColor}
                    onChange={(e) => updateConfig('strokeColor', e.target.value)}
                    style={{ width: '32px', height: '32px' }}
                  />
                </div>

                <div className="control-label" style={{ marginTop: '8px' }}>
                  <span>描邊寬度</span>
                  <span className="value-badge">{signatureConfig.strokeWidth}px</span>
                </div>
                <input
                  type="range"
                  className="range-slider"
                  min="0.5"
                  max="12"
                  step="0.5"
                  value={signatureConfig.strokeWidth}
                  onChange={(e) => updateConfig('strokeWidth', Number(e.target.value))}
                />
              </>
            )}
          </div>

          {/* Drop Shadow / Glow */}
          <div className="control-group">
            <div className="toggle-switch-row">
              <span className="control-label-text" style={{ fontWeight: 600 }}>
                陰影與發光 (Shadow / Glow)
              </span>
              <label className="toggle-switch">
                <input
                  type="checkbox"
                  checked={signatureConfig.shadowEnabled}
                  onChange={(e) => updateConfig('shadowEnabled', e.target.checked)}
                />
                <span className="slider-round" />
              </label>
            </div>

            {signatureConfig.shadowEnabled && (
              <>
                <div className="color-picker-row" style={{ marginTop: '8px' }}>
                  <span className="font-preview-name">陰影顏色:</span>
                  <input
                    type="color"
                    className="color-swatch-input"
                    value={signatureConfig.shadowColor}
                    onChange={(e) => updateConfig('shadowColor', e.target.value)}
                    style={{ width: '32px', height: '32px' }}
                  />
                </div>

                <div className="control-label" style={{ marginTop: '8px' }}>
                  <span>模糊發光 (Blur Radius)</span>
                  <span className="value-badge">{signatureConfig.shadowBlur}px</span>
                </div>
                <input
                  type="range"
                  className="range-slider"
                  min="0"
                  max="30"
                  value={signatureConfig.shadowBlur}
                  onChange={(e) => updateConfig('shadowBlur', Number(e.target.value))}
                />

                <div className="control-label" style={{ marginTop: '8px' }}>
                  <span>X / Y 偏移量</span>
                  <span className="value-badge">
                    {signatureConfig.shadowOffsetX} / {signatureConfig.shadowOffsetY}
                  </span>
                </div>
                <div style={{ display: 'flex', gap: '8px' }}>
                  <input
                    type="range"
                    className="range-slider"
                    min="-20"
                    max="20"
                    value={signatureConfig.shadowOffsetX}
                    onChange={(e) => updateConfig('shadowOffsetX', Number(e.target.value))}
                  />
                  <input
                    type="range"
                    className="range-slider"
                    min="-20"
                    max="20"
                    value={signatureConfig.shadowOffsetY}
                    onChange={(e) => updateConfig('shadowOffsetY', Number(e.target.value))}
                  />
                </div>
              </>
            )}
          </div>
        </div>
      )}

      {/* TAB 3: POSITIONING & ALIGNMENT */}
      {activeTab === 'position' && (
        <div className="tab-content">
          <div className="control-group">
            <div className="control-label">
              <span className="control-label-text">
                <LayoutGrid size={16} color="var(--accent-purple)" />
                一鍵 9 宮格貼齊對齊
              </span>
            </div>

            <div className="nine-grid-container">
              {[
                { code: 'TL', label: '左上' },
                { code: 'TC', label: '中上' },
                { code: 'TR', label: '右上' },
                { code: 'ML', label: '正左' },
                { code: 'MC', label: '正中' },
                { code: 'MR', label: '正右' },
                { code: 'BL', label: '左下' },
                { code: 'BC', label: '中下' },
                { code: 'BR', label: '右下' },
              ].map((grid) => (
                <button
                  key={grid.code}
                  className={`grid-cell-btn ${signatureConfig.alignPosition === grid.code ? 'active' : ''}`}
                  onClick={() => handleNineGridClick(grid.code)}
                >
                  {grid.label}
                </button>
              ))}
            </div>
          </div>

          <div className="control-group">
            <div className="control-label">
              <span className="control-label-text">邊界留白 (Padding)</span>
              <span className="value-badge">{signatureConfig.paddingPercent}%</span>
            </div>
            <input
              type="range"
              className="range-slider"
              min="1"
              max="20"
              value={signatureConfig.paddingPercent || 4}
              onChange={(e) => updateConfig('paddingPercent', Number(e.target.value))}
            />
          </div>

          <RotationControlGroup
            rotationAngle={signatureConfig.rotationAngle || 0}
            onChange={(val) => updateConfig('rotationAngle', val)}
          />

          <div className="control-group">
            <div className="toggle-switch-row">
              <div>
                <div style={{ fontWeight: 600, fontSize: '0.88rem' }}>
                  依圖片高解析度同比例縮放
                </div>
                <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>
                  避免 4K / 8K 原圖署名變得極小
                </div>
              </div>
              <label className="toggle-switch">
                <input
                  type="checkbox"
                  checked={signatureConfig.autoScaleWithResolution}
                  onChange={(e) => updateConfig('autoScaleWithResolution', e.target.checked)}
                />
                <span className="slider-round" />
              </label>
            </div>
          </div>
        </div>
      )}

      {/* TAB 4: PRESETS LIBRARY */}
      {activeTab === 'presets' && (
        <div className="tab-content">
          <button
            className="btn-primary"
            onClick={onSaveCurrentPreset}
            style={{ width: '100%', justifyContent: 'center' }}
          >
            <Plus size={18} />
            將當前樣式儲存為新預設
          </button>

          <div className="preset-grid">
            {presets.map((preset) => (
              <div
                key={preset.id}
                className="preset-card"
                onClick={() => onLoadPreset(preset.config)}
              >
                <div
                  className="preset-preview-text"
                  style={{
                    fontFamily: preset.config.fontFamily,
                    color: preset.config.color,
                  }}
                >
                  {preset.config.text || 'Preset'}
                </div>
                <div className="preset-title">{preset.name}</div>

                <button
                  className="preset-delete-btn"
                  onClick={(e) => {
                    e.stopPropagation();
                    onDeletePreset(preset.id);
                  }}
                  title="刪除預設"
                >
                  ✕
                </button>
              </div>
            ))}
          </div>
        </div>
      )}
    </aside>
  );
}
