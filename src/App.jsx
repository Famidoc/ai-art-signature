import React, { useState, useRef, useEffect } from 'react';
import Header from './components/Header';
import CanvasEditor from './components/CanvasEditor';
import SignatureControls from './components/SignatureControls';
import { DEFAULT_SIGNATURE_CONFIG } from './constants/fonts';
import { exportHighResImage } from './utils/canvasHelper';
import { CheckCircle2 } from 'lucide-react';

const DEFAULT_PRESETS = [
  {
    id: 'preset-1',
    name: '古典金箔行書',
    config: {
      ...DEFAULT_SIGNATURE_CONFIG,
      text: '© AI Art Studio',
      fontFamily: "'Ma Shan Zheng', cursive",
      color: '#FCD34D',
      fontSize: 52,
      strokeEnabled: true,
      strokeColor: '#000000',
      strokeWidth: 3,
      shadowEnabled: true,
      shadowColor: 'rgba(0, 0, 0, 0.9)',
      shadowBlur: 10,
    },
  },
  {
    id: 'preset-2',
    name: '極致花體手寫',
    config: {
      ...DEFAULT_SIGNATURE_CONFIG,
      text: 'Created with AI Art',
      fontFamily: "'Great Vibes', cursive",
      color: '#FFFFFF',
      fontSize: 60,
      shadowEnabled: true,
      shadowColor: 'rgba(139, 92, 246, 0.8)',
      shadowBlur: 14,
    },
  },
  {
    id: 'preset-3',
    name: '西洋宮廷典雅',
    config: {
      ...DEFAULT_SIGNATURE_CONFIG,
      text: 'ARTIST SIGNATURE',
      fontFamily: "'Cinzel', serif",
      color: '#E2E8F0',
      fontSize: 38,
      letterSpacing: 6,
      strokeEnabled: true,
      strokeColor: '#0F172A',
      strokeWidth: 2,
    },
  },
];

export default function App() {
  const [imageObj, setImageObj] = useState(null);
  const [imageFileName, setImageFileName] = useState('artwork');
  const [signatureConfig, setSignatureConfig] = useState(DEFAULT_SIGNATURE_CONFIG);
  const [presets, setPresets] = useState(() => {
    const saved = localStorage.getItem('ai_signature_presets');
    return saved ? JSON.parse(saved) : DEFAULT_PRESETS;
  });
  const [isExporting, setIsExporting] = useState(false);
  const [toastMessage, setToastMessage] = useState(null);

  const canvasRef = useRef(null);
  const fileInputRef = useRef(null);

  // Save presets to localStorage
  useEffect(() => {
    localStorage.setItem('ai_signature_presets', JSON.stringify(presets));
  }, [presets]);

  const showToast = (msg) => {
    setToastMessage(msg);
    setTimeout(() => {
      setToastMessage(null);
    }, 3000);
  };

  const handleImageUpload = (file) => {
    if (!file || !file.type.startsWith('image/')) {
      alert('請上傳有效的圖片檔案！');
      return;
    }

    const reader = new FileReader();
    reader.onload = (e) => {
      const img = new Image();
      img.onload = () => {
        setImageObj(img);
        setImageFileName(file.name.replace(/\.[^/.]+$/, ''));
      };
      img.src = e.target.result;
    };
    reader.readAsDataURL(file);
  };

  const handleExport = async () => {
    if (!imageObj) return;

    setIsExporting(true);
    try {
      const result = await exportHighResImage(imageObj, signatureConfig, 'png');
      
      const link = document.createElement('a');
      link.href = result.url;
      link.download = `${imageFileName}_signed.png`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);

      showToast('🎉 畫作已完成署名並成功下載高解析度無損圖檔！');
    } catch (err) {
      console.error('Export error:', err);
      alert('匯出失敗，請再試一次');
    } finally {
      setIsExporting(false);
    }
  };

  const handleSaveCurrentPreset = () => {
    const presetName = prompt('請輸入此預設樣式的名稱：', `簽名樣式 #${presets.length + 1}`);
    if (!presetName) return;

    const newPreset = {
      id: `preset-${Date.now()}`,
      name: presetName,
      config: { ...signatureConfig },
    };

    setPresets([newPreset, ...presets]);
    showToast(`⭐ 已成功儲存預設樣式「${presetName}」！`);
  };

  const handleDeletePreset = (id) => {
    setPresets(presets.filter((p) => p.id !== id));
    showToast('已刪除預設樣式');
  };

  const handleReset = () => {
    setSignatureConfig(DEFAULT_SIGNATURE_CONFIG);
    showToast('已重置為初始署名設定');
  };

  return (
    <div className="app-container">
      <input
        type="file"
        ref={fileInputRef}
        accept="image/*"
        style={{ display: 'none' }}
        onChange={(e) => e.target.files?.[0] && handleImageUpload(e.target.files[0])}
      />

      <Header
        hasImage={!!imageObj}
        onUploadClick={() => fileInputRef.current?.click()}
        onExportClick={handleExport}
        onResetClick={handleReset}
        onSavePresetClick={handleSaveCurrentPreset}
        isExporting={isExporting}
      />

      <div className="main-layout">
        {imageObj && (
          <SignatureControls
            signatureConfig={signatureConfig}
            onSignatureChange={setSignatureConfig}
            presets={presets}
            onLoadPreset={(config) => {
              setSignatureConfig(config);
              showToast('已載入預設簽名樣式');
            }}
            onDeletePreset={handleDeletePreset}
            onSaveCurrentPreset={handleSaveCurrentPreset}
            imageObj={imageObj}
          />
        )}

        <CanvasEditor
          imageObj={imageObj}
          signatureConfig={signatureConfig}
          onSignatureChange={setSignatureConfig}
          onImageUpload={handleImageUpload}
          canvasRef={canvasRef}
        />
      </div>

      {toastMessage && (
        <div className="toast-notice">
          <CheckCircle2 size={18} />
          {toastMessage}
        </div>
      )}
    </div>
  );
}
