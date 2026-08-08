// Main React Application Engine

import { FURNITURE_CATEGORIES, FURNITURE_CATALOG, ROOM_PRESETS, FLOOR_MATERIALS, WALL_COLORS } from './data/furnitureData.js';
import { Room3DRenderer } from './three/Room3D.js';
import { Plan2DCanvas } from './components/Plan2D.js';

const { useState, useEffect, useRef } = React;

export function App() {
  // State
  const [viewMode, setViewMode] = useState('3d'); // '3d', '2d', 'split'
  const [roomConfig, setRoomConfig] = useState({
    width: 5,
    length: 4,
    height: 2.8,
    wallColor: '#F9F6F0',
    floorColor: '#D0B388'
  });

  const [furnitureItems, setFurnitureItems] = useState([
    // Initial sample layout
    { id: 'item-1', ...FURNITURE_CATALOG.find(f => f.id === 'table_dining'), x: 0, z: 0, rotation: 0 },
    { id: 'item-2', ...FURNITURE_CATALOG.find(f => f.id === 'chair_dining'), x: -1.2, z: 0, rotation: 90 },
    { id: 'item-3', ...FURNITURE_CATALOG.find(f => f.id === 'chair_dining'), x: 1.2, z: 0, rotation: 270 }
  ]);

  const [selectedItemId, setSelectedItemId] = useState('item-1');
  const [selectedCategory, setSelectedCategory] = useState('all');
  const [searchTerm, setSearchTerm] = useState('');

  // Refs for 3D & 2D instances
  const container3DRef = useRef(null);
  const container3DSplitRef = useRef(null);
  const canvas2DRef = useRef(null);
  const canvas2DSplitRef = useRef(null);

  const room3DInstanceRef = useRef(null);
  const room3DSplitInstanceRef = useRef(null);
  const plan2DInstanceRef = useRef(null);
  const plan2DSplitInstanceRef = useRef(null);

  const rotateIntervalRef = useRef(null);

  // Initialize 3D & 2D Renderers
  useEffect(() => {
    if (viewMode === '3d' && container3DRef.current) {
      if (!room3DInstanceRef.current) {
        room3DInstanceRef.current = new Room3DRenderer(container3DRef.current, {
          onSelectFurniture: (id) => setSelectedItemId(id),
          onUpdateFurniturePos: (id, x, z) => handleUpdateItemPos(id, x, z)
        });
      }
      room3DInstanceRef.current.setRoomConfig(roomConfig);
      room3DInstanceRef.current.updateFurnitureItems(furnitureItems, selectedItemId);
    } else if (viewMode === '2d' && canvas2DRef.current) {
      if (!plan2DInstanceRef.current) {
        plan2DInstanceRef.current = new Plan2DCanvas(canvas2DRef.current, {
          onSelectFurniture: (id) => setSelectedItemId(id),
          onUpdateFurniturePos: (id, x, z) => handleUpdateItemPos(id, x, z)
        });
      }
      plan2DInstanceRef.current.setRoomConfig(roomConfig);
      plan2DInstanceRef.current.updateFurnitureItems(furnitureItems, selectedItemId);
    } else if (viewMode === 'split') {
      if (container3DSplitRef.current && !room3DSplitInstanceRef.current) {
        room3DSplitInstanceRef.current = new Room3DRenderer(container3DSplitRef.current, {
          onSelectFurniture: (id) => setSelectedItemId(id),
          onUpdateFurniturePos: (id, x, z) => handleUpdateItemPos(id, x, z)
        });
      }
      if (canvas2DSplitRef.current && !plan2DSplitInstanceRef.current) {
        plan2DSplitInstanceRef.current = new Plan2DCanvas(canvas2DSplitRef.current, {
          onSelectFurniture: (id) => setSelectedItemId(id),
          onUpdateFurniturePos: (id, x, z) => handleUpdateItemPos(id, x, z)
        });
      }
      if (room3DSplitInstanceRef.current) {
        room3DSplitInstanceRef.current.setRoomConfig(roomConfig);
        room3DSplitInstanceRef.current.updateFurnitureItems(furnitureItems, selectedItemId);
      }
      if (plan2DSplitInstanceRef.current) {
        plan2DSplitInstanceRef.current.setRoomConfig(roomConfig);
        plan2DSplitInstanceRef.current.updateFurnitureItems(furnitureItems, selectedItemId);
      }
    }
  }, [viewMode]);

  // Update room & furniture across all active views when state changes
  useEffect(() => {
    [room3DInstanceRef.current, room3DSplitInstanceRef.current].forEach(instance => {
      if (instance) {
        instance.setRoomConfig(roomConfig);
        instance.updateFurnitureItems(furnitureItems, selectedItemId);
      }
    });

    [plan2DInstanceRef.current, plan2DSplitInstanceRef.current].forEach(instance => {
      if (instance) {
        instance.setRoomConfig(roomConfig);
        instance.updateFurnitureItems(furnitureItems, selectedItemId);
      }
    });
  }, [roomConfig, furnitureItems, selectedItemId]);

  // Keyboard Shortcuts (R to rotate left, Delete to remove)
  useEffect(() => {
    const handleKeyDown = (e) => {
      if (e.target.tagName === 'INPUT' || e.target.tagName === 'SELECT') return;

      if (e.key === 'r' || e.key === 'R') {
        if (e.shiftKey) {
          handleStepRotate(45); // Rotate Right
        } else {
          handleStepRotate(-45); // Rotate Left
        }
      } else if (e.key === 'Delete' || e.key === 'Backspace') {
        if (selectedItemId) handleDeleteItem(selectedItemId);
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [selectedItemId]);

  // Handlers
  const handleUpdateItemPos = (id, x, z) => {
    setFurnitureItems(prev => prev.map(item => item.id === id ? { ...item, x, z } : item));
  };

  const handleAddFurniture = (catItem) => {
    const newItem = {
      id: `item-${Date.now()}`,
      ...catItem,
      x: (Math.random() - 0.5) * 1.5,
      z: (Math.random() - 0.5) * 1.5,
      rotation: 0
    };
    setFurnitureItems(prev => [...prev, newItem]);
    setSelectedItemId(newItem.id);
  };

  const handleDeleteItem = (id) => {
    setFurnitureItems(prev => prev.filter(item => item.id !== id));
    if (selectedItemId === id) setSelectedItemId(null);
  };

  const handleDuplicateItem = (id) => {
    const target = furnitureItems.find(i => i.id === id);
    if (!target) return;
    const newItem = {
      ...target,
      id: `item-${Date.now()}`,
      x: target.x + 0.3,
      z: target.z + 0.3
    };
    setFurnitureItems(prev => [...prev, newItem]);
    setSelectedItemId(newItem.id);
  };

  // Rotation Controls (Step & Continuous Hold)
  const handleStepRotate = (deltaAngle) => {
    if (!selectedItemId) return;
    setFurnitureItems(prev => prev.map(item => {
      if (item.id === selectedItemId) {
        let newRot = (item.rotation || 0) + deltaAngle;
        if (newRot < 0) newRot += 360;
        if (newRot >= 360) newRot -= 360;
        return { ...item, rotation: Math.round(newRot) };
      }
      return item;
    }));
  };

  const startContinuousRotate = (deltaPerFrame) => {
    if (!selectedItemId) return;
    stopContinuousRotate();
    rotateIntervalRef.current = setInterval(() => {
      setFurnitureItems(prev => prev.map(item => {
        if (item.id === selectedItemId) {
          let newRot = (item.rotation || 0) + deltaPerFrame;
          if (newRot < 0) newRot += 360;
          if (newRot >= 360) newRot -= 360;
          return { ...item, rotation: Math.round(newRot) };
        }
        return item;
      }));
    }, 40);
  };

  const stopContinuousRotate = () => {
    if (rotateIntervalRef.current) {
      clearInterval(rotateIntervalRef.current);
      rotateIntervalRef.current = null;
    }
  };

  const handleSetRotationAngle = (angle) => {
    if (!selectedItemId) return;
    setFurnitureItems(prev => prev.map(item => item.id === selectedItemId ? { ...item, rotation: angle } : item));
  };

  const handleSetColor = (colorHex) => {
    if (!selectedItemId) return;
    setFurnitureItems(prev => prev.map(item => item.id === selectedItemId ? { ...item, color: colorHex } : item));
  };

  // Filter Catalog Items
  const filteredCatalog = FURNITURE_CATALOG.filter(item => {
    const matchesCat = selectedCategory === 'all' || item.category === selectedCategory;
    const matchesSearch = item.name.toLowerCase().includes(searchTerm.toLowerCase()) || item.desc.toLowerCase().includes(searchTerm.toLowerCase());
    return matchesCat && matchesSearch;
  });

  const activeItem = furnitureItems.find(i => i.id === selectedItemId);

  return (
    <div id="app">
      {/* Top Navbar */}
      <header className="navbar">
        <div className="brand">
          <div className="brand-icon">📐</div>
          <span>3D Room Planner Studio</span>
        </div>

        {/* View Mode Toggle Tabs */}
        <div className="view-mode-tabs">
          <button className={`tab-btn ${viewMode === '3d' ? 'active' : ''}`} onClick={() => setViewMode('3d')}>
            🎥 3D Orbit View (หมุนได้ทุกทิศ)
          </button>
          <button className={`tab-btn ${viewMode === '2d' ? 'active' : ''}`} onClick={() => setViewMode('2d')}>
            🗺️ 2D Blueprint (เลื่อนได้)
          </button>
          <button className={`tab-btn ${viewMode === 'split' ? 'active' : ''}`} onClick={() => setViewMode('split')}>
            ⚡ Split View (คู่ 2D/3D)
          </button>
        </div>

        {/* Action Buttons */}
        <div className="header-actions">
          <button className="btn-secondary" onClick={() => setFurnitureItems([])}>
            🗑️ ล้างห้อง (Clear)
          </button>
          <button className="btn-secondary" onClick={() => {
            const dataStr = "data:text/json;charset=utf-8," + encodeURIComponent(JSON.stringify({ roomConfig, furnitureItems }, null, 2));
            const downloadAnchor = document.createElement('a');
            downloadAnchor.setAttribute("href", dataStr);
            downloadAnchor.setAttribute("download", `room_plan_${Date.now()}.json`);
            document.body.appendChild(downloadAnchor);
            downloadAnchor.click();
            downloadAnchor.remove();
          }}>
            💾 บันทึกแปลน (Save JSON)
          </button>
        </div>
      </header>

      {/* Main Workspace */}
      <div className="workspace">
        {/* Left Sidebar - Furniture Catalog */}
        <aside className="sidebar">
          <div className="sidebar-header">
            <div className="sidebar-title">คลังเฟอร์นิเจอร์ (Furniture Library)</div>
            
            {/* Category Pills */}
            <div className="category-scroll">
              {FURNITURE_CATEGORIES.map(cat => (
                <button
                  key={cat.id}
                  className={`cat-pill ${selectedCategory === cat.id ? 'active' : ''}`}
                  onClick={() => setSelectedCategory(cat.id)}
                >
                  {cat.name}
                </button>
              ))}
            </div>
          </div>

          {/* Furniture Catalog Grid */}
          <div className="furniture-grid">
            {filteredCatalog.map(item => (
              <div key={item.id} className="furniture-card" onClick={() => handleAddFurniture(item)}>
                <div className="furniture-icon-box" style={{ borderBottom: `3px solid ${item.color}` }}>
                  📦
                </div>
                <div className="furniture-card-title">{item.name}</div>
                <div className="furniture-card-dim">{item.width}m x {item.depth}m</div>
              </div>
            ))}
          </div>
        </aside>

        {/* Central Display Area */}
        <main className="canvas-container">
          {viewMode === '3d' && (
            <div ref={container3DRef} className="canvas-view" />
          )}

          {viewMode === '2d' && (
            <canvas ref={canvas2DRef} className="canvas-view" />
          )}

          {viewMode === 'split' && (
            <div className="split-view-wrapper">
              <div className="split-pane" ref={container3DSplitRef} />
              <div className="split-pane">
                <canvas ref={canvas2DSplitRef} style={{ width: '100%', height: '100%' }} />
              </div>
            </div>
          )}

          {/* Floating Rotation & Action Control Toolbar */}
          {selectedItemId && activeItem && (
            <div className="floating-toolbar">
              <div className="tool-group">
                <span style={{ fontSize: '13px', fontWeight: '600' }}>🔄 หมุนเฟอร์นิเจอร์:</span>
                
                {/* Hold to Rotate Left Continuously Button */}
                <button
                  className="rotate-hold-btn"
                  onMouseDown={() => startContinuousRotate(-4)}
                  onMouseUp={stopContinuousRotate}
                  onMouseLeave={stopContinuousRotate}
                  onTouchStart={() => startContinuousRotate(-4)}
                  onTouchEnd={stopContinuousRotate}
                  title="กดค้างเพื่อหมุนซ้ายเรื่อยๆ"
                >
                  ↺ หมุนซ้าย (Rotate Left)
                </button>

                {/* Step Rotate Left (-45°) */}
                <button className="rotate-step-btn" onClick={() => handleStepRotate(-45)}>
                  -45°
                </button>

                {/* Step Rotate Right (+45°) */}
                <button className="rotate-step-btn" onClick={() => handleStepRotate(45)}>
                  +45°
                </button>

                {/* Angle Value */}
                <span style={{ fontSize: '13px', color: '#38BDF8', fontWeight: '700', minWidth: '40px', textAlign: 'center' }}>
                  {activeItem.rotation || 0}°
                </span>
              </div>

              <div className="tool-divider" />

              <div className="tool-group">
                <button className="btn-secondary" onClick={() => handleDuplicateItem(selectedItemId)}>
                  📋 คัดลอก
                </button>
                <button className="btn-secondary" style={{ color: '#EF4444', borderColor: 'rgba(239,68,68,0.3)' }} onClick={() => handleDeleteItem(selectedItemId)}>
                  🗑️ ลบ
                </button>
              </div>
            </div>
          )}
        </main>

        {/* Right Inspector Panel */}
        <aside className="inspector-panel">
          {/* Room Configuration Section */}
          <div className="inspector-section">
            <div className="section-title">📐 ขนาดห้อง & ผนัง (Room Size)</div>
            
            <div className="input-row">
              <span className="input-label">ความกว้าง (Width):</span>
              <input
                type="number"
                className="input-field"
                step="0.5"
                min="2"
                max="20"
                value={roomConfig.width}
                onChange={(e) => setRoomConfig({ ...roomConfig, width: parseFloat(e.target.value) || 5 })}
              />
              <span className="input-label">ม.</span>
            </div>

            <div className="input-row">
              <span className="input-label">ความยาว (Length):</span>
              <input
                type="number"
                className="input-field"
                step="0.5"
                min="2"
                max="20"
                value={roomConfig.length}
                onChange={(e) => setRoomConfig({ ...roomConfig, length: parseFloat(e.target.value) || 4 })}
              />
              <span className="input-label">ม.</span>
            </div>

            <div className="input-row">
              <span className="input-label">ความสูงผนัง (Height):</span>
              <input
                type="number"
                className="input-field"
                step="0.1"
                min="2"
                max="5"
                value={roomConfig.height}
                onChange={(e) => setRoomConfig({ ...roomConfig, height: parseFloat(e.target.value) || 2.8 })}
              />
              <span className="input-label">ม.</span>
            </div>

            {/* Room Presets */}
            <div className="section-title" style={{ marginTop: '8px' }}>🏢 ตัวอย่างแบบห้อง</div>
            <div className="preset-grid">
              {ROOM_PRESETS.map(preset => (
                <button
                  key={preset.id}
                  className="preset-btn"
                  onClick={() => setRoomConfig({ ...roomConfig, width: preset.width, length: preset.length, height: preset.height })}
                >
                  {preset.name}
                </button>
              ))}
            </div>

            {/* Floor Material */}
            <div className="section-title" style={{ marginTop: '8px' }}>🪵 วัสดุพื้น (Floor Material)</div>
            <div className="color-picker-grid">
              {FLOOR_MATERIALS.map(mat => (
                <div
                  key={mat.id}
                  className={`color-swatch ${roomConfig.floorColor === mat.color ? 'active' : ''}`}
                  style={{ backgroundColor: mat.color }}
                  title={mat.name}
                  onClick={() => setRoomConfig({ ...roomConfig, floorColor: mat.color })}
                />
              ))}
            </div>
          </div>

          <div className="tool-divider" />

          {/* Selected Item Inspector */}
          {activeItem ? (
            <div className="inspector-section">
              <div className="section-title">📦 คุณสมบัติวัตถุ (Item Properties)</div>
              
              <div style={{ fontSize: '15px', fontWeight: '700', color: '#38BDF8' }}>
                {activeItem.name}
              </div>

              <div className="input-row">
                <span className="input-label">องศาการหมุน:</span>
                <input
                  type="range"
                  className="slider-field"
                  min="0"
                  max="360"
                  value={activeItem.rotation || 0}
                  onChange={(e) => handleSetRotationAngle(parseInt(e.target.value))}
                />
                <span className="input-label" style={{ width: '40px', textAlign: 'right' }}>
                  {activeItem.rotation || 0}°
                </span>
              </div>

              <div className="input-row">
                <span className="input-label">ตำแหน่ง X:</span>
                <input
                  type="number"
                  className="input-field"
                  step="0.1"
                  value={Math.round((activeItem.x || 0) * 10) / 10}
                  onChange={(e) => handleUpdateItemPos(activeItem.id, parseFloat(e.target.value) || 0, activeItem.z)}
                />
                <span className="input-label">ม.</span>
              </div>

              <div className="input-row">
                <span className="input-label">ตำแหน่ง Z:</span>
                <input
                  type="number"
                  className="input-field"
                  step="0.1"
                  value={Math.round((activeItem.z || 0) * 10) / 10}
                  onChange={(e) => handleUpdateItemPos(activeItem.id, activeItem.x, parseFloat(e.target.value) || 0)}
                />
                <span className="input-label">ม.</span>
              </div>

              <div className="section-title" style={{ marginTop: '8px' }}>🎨 เปลี่ยนสีวัตถุ (Custom Color)</div>
              <div className="color-picker-grid">
                {['#8B5A2B', '#2C3E50', '#7D6608', '#212F3D', '#4A235A', '#1E8449', '#17202A', '#D4AC0D', '#E74C3C', '#F2F4F4'].map(color => (
                  <div
                    key={color}
                    className={`color-swatch ${activeItem.color === color ? 'active' : ''}`}
                    style={{ backgroundColor: color }}
                    onClick={() => handleSetColor(color)}
                  />
                ))}
              </div>
            </div>
          ) : (
            <div className="empty-inspector">
              👈 คลิกเลือกชิ้นส่วนเฟอร์นิเจอร์ในห้องเพื่อปรับแต่งองศาการหมุนและสี
            </div>
          )}
        </aside>
      </div>
    </div>
  );
}
