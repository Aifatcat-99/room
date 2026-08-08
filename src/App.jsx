import React, { useState, useEffect, useRef } from 'react';
import { FURNITURE_CATEGORIES, FURNITURE_CATALOG, ROOM_PRESETS, FLOOR_MATERIALS, CAMERA_PRESETS } from './data/furnitureData.js';
import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';

export default function App() {
  // UI Collapse & Full-screen State
  const [leftSidebarOpen, setLeftSidebarOpen] = useState(true);
  const [rightSidebarOpen, setRightSidebarOpen] = useState(true);
  const [fullScreenMode, setFullScreenMode] = useState(false);

  // Room Configuration State
  const [roomConfig, setRoomConfig] = useState({
    width: 5.0,
    length: 4.0,
    height: 2.8,
    floorColor: '#D0B388',
    showGrid: true,
    showWalls: true
  });

  // Furniture Items in Room
  const [furnitureItems, setFurnitureItems] = useState([
    { id: 'item-1', ...FURNITURE_CATALOG.find(f => f.id === 'table_dining_luxury'), x: 0, y: 0, z: 0, rotation: 0 },
    { id: 'item-2', ...FURNITURE_CATALOG.find(f => f.id === 'chair_dining_scandi'), x: -1.2, y: 0, z: 0, rotation: 90 },
    { id: 'item-3', ...FURNITURE_CATALOG.find(f => f.id === 'chair_dining_scandi'), x: 1.2, y: 0, z: 0, rotation: 270 }
  ]);

  const [selectedItemId, setSelectedItemId] = useState('item-1');
  const [selectedCategory, setSelectedCategory] = useState('all');
  const [searchTerm, setSearchTerm] = useState('');
  const [activeCamPreset, setActiveCamPreset] = useState('free');

  // Three.js References
  const container3DRef = useRef(null);
  const sceneRef = useRef(null);
  const cameraRef = useRef(null);
  const controlsRef = useRef(null);
  const rendererRef = useRef(null);
  const furnitureGroupRef = useRef(null);
  const roomGroupRef = useRef(null);
  const selectionRingRef = useRef(null);
  const rotateIntervalRef = useRef(null);

  // Initialize 3D Engine with FULL UNCONSTRAINED 360° x 360° Polar Camera Orbit
  useEffect(() => {
    if (!container3DRef.current) return;

    const width = container3DRef.current.clientWidth || window.innerWidth;
    const height = container3DRef.current.clientHeight || (window.innerHeight - 60);

    const scene = new THREE.Scene();
    scene.background = new THREE.Color('#070A10');
    scene.fog = new THREE.FogExp2('#070A10', 0.035);
    sceneRef.current = scene;

    const camera = new THREE.PerspectiveCamera(45, width / height, 0.1, 100);
    camera.position.set(6, 6, 8);
    cameraRef.current = camera;

    const renderer = new THREE.WebGLRenderer({ antialias: true, preserveDrawingBuffer: true });
    renderer.setSize(width, height);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.15;
    rendererRef.current = renderer;
    container3DRef.current.appendChild(renderer.domElement);

    // OrbitControls: FULL POLAR ROTATION (maxPolarAngle = Math.PI allows looking underneath floor/house!)
    const controls = new OrbitControls(camera, renderer.domElement);
    controls.enableDamping = true;
    controls.dampingFactor = 0.05;
    controls.minDistance = 0.5;
    controls.maxDistance = 30;
    controls.maxPolarAngle = Math.PI; // Full 360° spherical tilt including under floor view
    controls.target.set(0, 0.8, 0);
    controlsRef.current = controls;

    // Lights
    const ambientLight = new THREE.AmbientLight(0xffffff, 0.85);
    scene.add(ambientLight);

    const sunLight = new THREE.DirectionalLight(0xfff5e6, 1.3);
    sunLight.position.set(8, 12, 6);
    sunLight.castShadow = true;
    sunLight.shadow.mapSize.width = 2048;
    sunLight.shadow.mapSize.height = 2048;
    sunLight.shadow.bias = -0.0005;
    scene.add(sunLight);

    const pointLight = new THREE.PointLight(0x38bdf8, 0.6, 15);
    pointLight.position.set(-4, 3, -4);
    scene.add(pointLight);

    // Underneath Fill Light for bottom viewing
    const underLight = new THREE.DirectionalLight(0x38bdf8, 0.6);
    underLight.position.set(0, -10, 0);
    scene.add(underLight);

    const roomGroup = new THREE.Group();
    scene.add(roomGroup);
    roomGroupRef.current = roomGroup;

    const furnitureGroup = new THREE.Group();
    scene.add(furnitureGroup);
    furnitureGroupRef.current = furnitureGroup;

    // Selection Halo Ring
    const ringGeo = new THREE.RingGeometry(0.5, 0.58, 32);
    ringGeo.rotateX(-Math.PI / 2);
    const ringMat = new THREE.MeshBasicMaterial({ color: 0x38bdf8, side: THREE.DoubleSide, transparent: true, opacity: 0.8 });
    const ringMesh = new THREE.Mesh(ringGeo, ringMat);
    ringMesh.visible = false;
    scene.add(ringMesh);
    selectionRingRef.current = ringMesh;

    // Raycaster
    const raycaster = new THREE.Raycaster();
    const mouse = new THREE.Vector2();

    const handlePointerDown = (e) => {
      const rect = renderer.domElement.getBoundingClientRect();
      mouse.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
      mouse.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;

      raycaster.setFromCamera(mouse, camera);
      const intersects = raycaster.intersectObjects(furnitureGroup.children, true);

      if (intersects.length > 0) {
        let topObj = intersects[0].object;
        while (topObj.parent && topObj.parent !== furnitureGroup) {
          topObj = topObj.parent;
        }
        if (topObj.userData.id) {
          setSelectedItemId(topObj.userData.id);
        }
      }
    };

    renderer.domElement.addEventListener('pointerdown', handlePointerDown);

    const handleResize = () => {
      if (!container3DRef.current || !rendererRef.current || !cameraRef.current) return;
      const w = container3DRef.current.clientWidth;
      const h = container3DRef.current.clientHeight;
      cameraRef.current.aspect = w / h;
      cameraRef.current.updateProjectionMatrix();
      rendererRef.current.setSize(w, h);
    };
    window.addEventListener('resize', handleResize);

    let animId;
    const animate = () => {
      animId = requestAnimationFrame(animate);
      controls.update();
      if (selectionRingRef.current && selectionRingRef.current.visible) {
        selectionRingRef.current.rotation.z += 0.01;
      }
      renderer.render(scene, camera);
    };
    animate();

    return () => {
      cancelAnimationFrame(animId);
      window.removeEventListener('resize', handleResize);
      renderer.domElement.removeEventListener('pointerdown', handlePointerDown);
      if (container3DRef.current) container3DRef.current.innerHTML = '';
      renderer.dispose();
    };
  }, []);

  // Auto Resize Canvas when sidebars collapse/expand
  useEffect(() => {
    setTimeout(() => {
      if (!container3DRef.current || !rendererRef.current || !cameraRef.current) return;
      const w = container3DRef.current.clientWidth;
      const h = container3DRef.current.clientHeight;
      cameraRef.current.aspect = w / h;
      cameraRef.current.updateProjectionMatrix();
      rendererRef.current.setSize(w, h);
    }, 320);
  }, [leftSidebarOpen, rightSidebarOpen, fullScreenMode]);

  // Update Room Geometry & Double-Sided Floor
  useEffect(() => {
    if (!roomGroupRef.current) return;
    const group = roomGroupRef.current;
    while (group.children.length > 0) {
      const child = group.children[0];
      if (child.geometry) child.geometry.dispose();
      group.remove(child);
    }

    const { width, length, height, floorColor, showGrid, showWalls } = roomConfig;
    const halfW = width / 2;
    const halfL = length / 2;

    // Floor Mesh (DoubleSide so viewing underneath shows floor undersurface!)
    const floorGeo = new THREE.PlaneGeometry(width, length);
    floorGeo.rotateX(-Math.PI / 2);
    const floorMat = new THREE.MeshStandardMaterial({
      color: new THREE.Color(floorColor),
      roughness: 0.4,
      metalness: 0.1,
      side: THREE.DoubleSide
    });
    const floorMesh = new THREE.Mesh(floorGeo, floorMat);
    floorMesh.receiveShadow = true;
    group.add(floorMesh);

    // Grid Helper
    if (showGrid) {
      const grid = new THREE.GridHelper(Math.max(width, length), Math.max(width, length) * 2, 0x38bdf8, 0x334155);
      grid.position.y = 0.001;
      group.add(grid);

      // Underneath Grid Accent
      const gridUnder = new THREE.GridHelper(Math.max(width, length), Math.max(width, length) * 2, 0xa855f7, 0x1e293b);
      gridUnder.position.y = -0.001;
      group.add(gridUnder);
    }

    // Walls
    if (showWalls) {
      const wallMat = new THREE.MeshStandardMaterial({ color: 0xF9F6F0, roughness: 0.8, side: THREE.DoubleSide });
      const wallThickness = 0.15;

      const backWall = new THREE.Mesh(new THREE.BoxGeometry(width + wallThickness * 2, height, wallThickness), wallMat);
      backWall.position.set(0, height / 2, -halfL - wallThickness / 2);
      backWall.receiveShadow = true;
      backWall.castShadow = true;
      group.add(backWall);

      const leftWall = new THREE.Mesh(new THREE.BoxGeometry(wallThickness, height, length), wallMat);
      leftWall.position.set(-halfW - wallThickness / 2, height / 2, 0);
      leftWall.receiveShadow = true;
      leftWall.castShadow = true;
      group.add(leftWall);
    }
  }, [roomConfig]);

  // Update Furniture 3D Meshes
  useEffect(() => {
    if (!furnitureGroupRef.current) return;
    const group = furnitureGroupRef.current;
    while (group.children.length > 0) {
      const child = group.children[0];
      group.remove(child);
    }

    furnitureItems.forEach(item => {
      const meshGroup = createProcedural3DMesh(item);
      meshGroup.userData = { id: item.id };
      meshGroup.position.set(item.x, item.y || 0, item.z);
      meshGroup.rotation.y = -(item.rotation || 0) * (Math.PI / 180);
      group.add(meshGroup);
    });

    if (selectedItemId && selectionRingRef.current) {
      const activeItemData = furnitureItems.find(i => i.id === selectedItemId);
      if (activeItemData) {
        const radius = Math.max(activeItemData.width, activeItemData.depth) * 0.75;
        selectionRingRef.current.scale.set(radius * 2, radius * 2, 1);
        selectionRingRef.current.position.set(activeItemData.x, 0.01 + (activeItemData.y || 0), activeItemData.z);
        selectionRingRef.current.visible = true;
      } else {
        selectionRingRef.current.visible = false;
      }
    } else if (selectionRingRef.current) {
      selectionRingRef.current.visible = false;
    }
  }, [furnitureItems, selectedItemId]);

  // Create Procedural 3D Mesh
  const createProcedural3DMesh = (item) => {
    const group = new THREE.Group();
    const mainColor = new THREE.Color(item.color || '#3B82F6');
    const accentColor = new THREE.Color(item.accentColor || '#38BDF8');

    const mainMat = new THREE.MeshStandardMaterial({ color: mainColor, roughness: 0.4, metalness: 0.1 });
    const w = item.width;
    const d = item.depth;
    const h = item.height;

    const mainBox = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mainMat);
    mainBox.position.y = h / 2;
    mainBox.castShadow = true;
    mainBox.receiveShadow = true;
    group.add(mainBox);

    const detail = new THREE.Mesh(new THREE.BoxGeometry(w * 1.01, 0.03, d * 1.01), new THREE.MeshStandardMaterial({ color: accentColor }));
    detail.position.y = h * 0.7;
    group.add(detail);

    return group;
  };

  // Keyboard Shortcuts (R for Rotate Left, Delete for remove)
  useEffect(() => {
    const handleKeyDown = (e) => {
      if (e.target.tagName === 'INPUT' || e.target.tagName === 'SELECT') return;

      if (e.key === 'r' || e.key === 'R') {
        if (e.shiftKey) {
          handleStepRotate(45);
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
  const handleUpdateItemPos = (id, x, z, y = 0) => {
    setFurnitureItems(prev => prev.map(item => item.id === id ? { ...item, x, z, y } : item));
  };

  const handleAddFurniture = (catItem) => {
    const newItem = {
      id: `item-${Date.now()}`,
      ...catItem,
      x: (Math.random() - 0.5) * 1.5,
      y: 0,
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

  // Rotation Handlers
  const handleStepRotate = (delta) => {
    if (!selectedItemId) return;
    setFurnitureItems(prev => prev.map(item => {
      if (item.id === selectedItemId) {
        let newRot = (item.rotation || 0) + delta;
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
    }, 35);
  };

  const stopContinuousRotate = () => {
    if (rotateIntervalRef.current) {
      clearInterval(rotateIntervalRef.current);
      rotateIntervalRef.current = null;
    }
  };

  const setCamPreset = (presetId) => {
    const preset = CAMERA_PRESETS.find(p => p.id === presetId);
    if (!preset || !cameraRef.current || !controlsRef.current) return;
    setActiveCamPreset(presetId);
    cameraRef.current.position.set(...preset.pos);
    controlsRef.current.target.set(...preset.target);
    controlsRef.current.update();
  };

  const activeItem = furnitureItems.find(i => i.id === selectedItemId);

  const filteredCatalog = FURNITURE_CATALOG.filter(item => {
    const matchesCat = selectedCategory === 'all' || item.category === selectedCategory;
    const matchesSearch = item.name.toLowerCase().includes(searchTerm.toLowerCase()) || item.desc.toLowerCase().includes(searchTerm.toLowerCase());
    return matchesCat && matchesSearch;
  });

  return (
    <div className="app-wrapper">
      {/* Top Navbar */}
      <header className={`navbar ${fullScreenMode ? 'hidden' : ''}`}>
        <div className="brand">
          <div className="brand-icon">🌐</div>
          <div className="brand-title">3D Home Planner 360°</div>
        </div>

        {/* 3D Camera Angle Presets (Includes Underneath View!) */}
        <div className="camera-presets-bar">
          {CAMERA_PRESETS.map(preset => (
            <button
              key={preset.id}
              className={`cam-btn ${activeCamPreset === preset.id ? 'active' : ''}`}
              onClick={() => setCamPreset(preset.id)}
            >
              {preset.name}
            </button>
          ))}
        </div>

        {/* Header Action Buttons */}
        <div className="header-actions">
          <button className="btn-fullscreen-toggle" onClick={() => setFullScreenMode(!fullScreenMode)}>
            🖥️ {fullScreenMode ? 'ออกจากเต็มจอ' : 'แบบบ้านเต็มจอ (Fullscreen)'}
          </button>
          <button className="btn-secondary" onClick={() => setFurnitureItems([])}>
            🗑️ ล้างห้อง
          </button>
          <button className="btn-secondary" onClick={() => {
            const dataStr = "data:text/json;charset=utf-8," + encodeURIComponent(JSON.stringify({ roomConfig, furnitureItems }, null, 2));
            const downloadAnchor = document.createElement('a');
            downloadAnchor.setAttribute("href", dataStr);
            downloadAnchor.setAttribute("download", `3d_house_plan_${Date.now()}.json`);
            document.body.appendChild(downloadAnchor);
            downloadAnchor.click();
            downloadAnchor.remove();
          }}>
            💾 บันทึกแปลน
          </button>
        </div>
      </header>

      {/* Main 3D Workspace */}
      <div className="workspace">
        {/* Floating Sidebar Toggle Triggers */}
        {!fullScreenMode && (
          <>
            <button className="sidebar-toggle-btn-left" onClick={() => setLeftSidebarOpen(!leftSidebarOpen)}>
              {leftSidebarOpen ? '◀ ซ่อนคลัง' : '▶ เปิดคลังเฟอร์นิเจอร์'}
            </button>
            <button className="sidebar-toggle-btn-right" onClick={() => setRightSidebarOpen(!rightSidebarOpen)}>
              {rightSidebarOpen ? 'ซ่อนพาเนล ▶' : 'เปิดพาเนลปรับแต่ง ◀'}
            </button>
          </>
        )}

        {/* Left Furniture Catalog Sidebar */}
        <aside className={`sidebar ${(!leftSidebarOpen || fullScreenMode) ? 'collapsed-left' : ''}`}>
          <div className="sidebar-header" style={{ marginTop: '40px' }}>
            <div className="search-box">
              <span>🔍</span>
              <input
                type="text"
                className="search-input"
                placeholder="ค้นหาเฟอร์นิเจอร์ 3D..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
              />
            </div>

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

          <div className="furniture-grid">
            {filteredCatalog.map(item => (
              <div key={item.id} className="furniture-card-detailed" onClick={() => handleAddFurniture(item)}>
                <div className="card-top-row">
                  <div className="card-icon-preview" style={{ borderBottom: `3px solid ${item.color}` }}>
                    📦
                  </div>
                  {item.badge && <span className="item-badge">{item.badge}</span>}
                </div>

                <div className="card-item-title">{item.name}</div>
                <div className="card-item-desc">{item.desc}</div>

                <div className="specs-pills-row">
                  <span className="spec-tag">📐 {item.width}m x {item.depth}m x {item.height}m</span>
                  <span className="spec-tag" style={{ color: '#A855F7' }}>🪵 {item.material.split('&')[0]}</span>
                </div>
              </div>
            ))}
          </div>
        </aside>

        {/* Central 100% Fullscreen 3D Canvas Viewport */}
        <main className="canvas-container">
          <div ref={container3DRef} className="canvas-view" />

          {/* Floating 3D Control Toolbar */}
          {selectedItemId && activeItem && (
            <div className="floating-toolbar">
              <span style={{ fontSize: '13px', fontWeight: '600' }}>🔄 หมุนซ้าย-ขวาละเอียด:</span>

              {/* Hold to Rotate Left Continuously */}
              <button
                className="rotate-hold-btn"
                onMouseDown={() => startContinuousRotate(-3)}
                onMouseUp={stopContinuousRotate}
                onMouseLeave={stopContinuousRotate}
                onTouchStart={() => startContinuousRotate(-3)}
                onTouchEnd={stopContinuousRotate}
                title="กดค้างเพื่อหมุนซ้ายเรื่อยๆ"
              >
                ↺ หมุนซ้าย (Rotate Left)
              </button>

              <button className="rotate-step-btn" onClick={() => handleStepRotate(-15)}>-15°</button>
              <button className="rotate-step-btn" onClick={() => handleStepRotate(-45)}>-45°</button>
              <button className="rotate-step-btn" onClick={() => handleStepRotate(45)}>+45°</button>

              <span style={{ fontSize: '14px', color: '#38BDF8', fontWeight: '800', minWidth: '45px', textAlign: 'center' }}>
                {activeItem.rotation || 0}°
              </span>

              <div style={{ width: '1px', height: '24px', background: 'rgba(255,255,255,0.1)' }} />

              <button className="btn-secondary" onClick={() => handleDuplicateItem(selectedItemId)}>📋 คัดลอก</button>
              <button className="btn-secondary" style={{ color: '#F43F5E', borderColor: 'rgba(244,63,94,0.3)' }} onClick={() => handleDeleteItem(selectedItemId)}>🗑️ ลบ</button>
            </div>
          )}
        </main>

        {/* Right Inspector Panel */}
        <aside className={`inspector-panel ${(!rightSidebarOpen || fullScreenMode) ? 'collapsed-right' : ''}`}>
          <div className="inspector-section" style={{ marginTop: '40px' }}>
            <div className="section-title">📐 ขนาดบ้าน/ห้อง 3D</div>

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

            <div className="section-title" style={{ marginTop: '10px' }}>🪵 วัสดุพื้น 3D</div>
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

          <div style={{ width: '100%', height: '1px', background: 'rgba(255,255,255,0.08)' }} />

          {/* Active Item Detailed Inspector */}
          {activeItem ? (
            <div className="inspector-section">
              <div className="section-title">✨ ปรับองศาวัตถุ 3D ละเอียด</div>

              <div style={{ fontSize: '15px', fontWeight: '800', color: '#38BDF8' }}>
                {activeItem.name}
              </div>

              {/* Spec Metrics Box */}
              <div className="spec-metrics-box">
                <div className="metric-item">
                  <span className="metric-label">ขนาด (W x D x H)</span>
                  <span className="metric-val">{activeItem.width}m x {activeItem.depth}m x {activeItem.height}m</span>
                </div>
                <div className="metric-item">
                  <span className="metric-label">องศาหันหน้า</span>
                  <span className="metric-val" style={{ color: '#34D399' }}>{activeItem.rotation || 0}°</span>
                </div>
              </div>

              {/* Precise 1-Degree Slider */}
              <div className="input-row" style={{ marginTop: '6px' }}>
                <span className="input-label">องศาการหมุน:</span>
                <input
                  type="range"
                  className="slider-field"
                  min="0"
                  max="360"
                  step="1"
                  value={activeItem.rotation || 0}
                  onChange={(e) => handleStepRotate(parseInt(e.target.value) - (activeItem.rotation || 0))}
                />
                <span className="input-label" style={{ width: '40px', textAlign: 'right', fontWeight: '700' }}>
                  {activeItem.rotation || 0}°
                </span>
              </div>

              {/* Elevation Y Offset (Height Off Floor) */}
              <div className="input-row">
                <span className="input-label">ระดับลอยสูง (Y):</span>
                <input
                  type="number"
                  className="input-field"
                  step="0.05"
                  min="0"
                  max="4"
                  value={Math.round((activeItem.y || 0) * 100) / 100}
                  onChange={(e) => handleUpdateItemPos(activeItem.id, activeItem.x, activeItem.z, parseFloat(e.target.value) || 0)}
                />
                <span className="input-label">ม.</span>
              </div>

              {/* Position Inputs */}
              <div className="input-row">
                <span className="input-label">ตำแหน่ง X:</span>
                <input
                  type="number"
                  className="input-field"
                  step="0.1"
                  value={Math.round((activeItem.x || 0) * 10) / 10}
                  onChange={(e) => handleUpdateItemPos(activeItem.id, parseFloat(e.target.value) || 0, activeItem.z, activeItem.y)}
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
                  onChange={(e) => handleUpdateItemPos(activeItem.id, activeItem.x, parseFloat(e.target.value) || 0, activeItem.y)}
                />
                <span className="input-label">ม.</span>
              </div>

              <div className="section-title" style={{ marginTop: '10px' }}>🎨 เปลี่ยนสีวัสดุวัตถุ</div>
              <div className="color-picker-grid">
                {['#8B5A2B', '#2C3E50', '#7D6608', '#212F3D', '#4A235A', '#1E8449', '#17202A', '#D4AC0D', '#E74C3C', '#F2F4F4'].map(color => (
                  <div
                    key={color}
                    className={`color-swatch ${activeItem.color === color ? 'active' : ''}`}
                    style={{ backgroundColor: color }}
                    onClick={() => setFurnitureItems(furnitureItems.map(i => i.id === activeItem.id ? { ...i, color } : i))}
                  />
                ))}
              </div>
            </div>
          ) : (
            <div className="empty-inspector">
              👈 คลิกเลือกเฟอร์นิเจอร์ 3D ในบ้านเพื่อปรับองศาการหันหน้าและเปลี่ยนสี
            </div>
          )}
        </aside>
      </div>
    </div>
  );
}
