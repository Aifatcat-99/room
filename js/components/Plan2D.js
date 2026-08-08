// 2D Interactive Blueprint Canvas Component

export class Plan2DCanvas {
  constructor(canvasElement, options = {}) {
    this.canvas = canvasElement;
    this.ctx = canvasElement.getContext('2d');
    this.options = options;

    this.roomConfig = { width: 5, length: 4 };
    this.furnitureItems = [];
    this.selectedItemId = null;

    this.onSelectFurniture = options.onSelectFurniture || (() => {});
    this.onUpdateFurniturePos = options.onUpdateFurniturePos || (() => {});
    this.onRotateFurniture = options.onRotateFurniture || (() => {});

    this.scale = 60; // Pixels per meter
    this.panX = 0;
    this.panY = 0;

    this.isDragging = false;
    this.draggedItemId = null;
    this.dragOffset = { x: 0, z: 0 };
    this.isPanCanvas = false;
    this.panStart = { x: 0, y: 0 };

    this.init();
  }

  init() {
    this.resizeCanvas();
    window.addEventListener('resize', this.resizeCanvas.bind(this));

    this.canvas.addEventListener('mousedown', this.onMouseDown.bind(this));
    this.canvas.addEventListener('mousemove', this.onMouseMove.bind(this));
    this.canvas.addEventListener('mouseup', this.onMouseUp.bind(this));
    this.canvas.addEventListener('wheel', this.onWheel.bind(this), { passive: false });
  }

  resizeCanvas() {
    if (!this.canvas.parentElement) return;
    this.canvas.width = this.canvas.parentElement.clientWidth;
    this.canvas.height = this.canvas.parentElement.clientHeight || (window.innerHeight - 80);

    this.panX = this.canvas.width / 2;
    this.panY = this.canvas.height / 2;

    this.draw();
  }

  setRoomConfig(config) {
    this.roomConfig = { ...this.roomConfig, ...config };
    this.draw();
  }

  updateFurnitureItems(items, selectedId) {
    this.furnitureItems = items;
    this.selectedItemId = selectedId;
    this.draw();
  }

  // Convert room meters (centered at 0,0) to Canvas pixels
  meterToPixel(x, z) {
    return {
      px: this.panX + x * this.scale,
      py: this.panY + z * this.scale
    };
  }

  // Convert Canvas pixels to room meters
  pixelToMeter(px, py) {
    return {
      x: (px - this.panX) / this.scale,
      z: (py - this.panY) / this.scale
    };
  }

  draw() {
    const ctx = this.ctx;
    const w = this.canvas.width;
    const h = this.canvas.height;

    // Clear background
    ctx.fillStyle = '#0F172A';
    ctx.fillRect(0, 0, w, h);

    // Draw Grid
    this.drawGrid();

    // Draw Room Perimeter & Walls
    this.drawRoomWalls();

    // Draw Placed Furniture
    this.drawFurniture();
  }

  drawGrid() {
    const ctx = this.ctx;
    const w = this.canvas.width;
    const h = this.canvas.height;
    const gridSizeMeters = 0.5;
    const step = gridSizeMeters * this.scale;

    ctx.strokeStyle = '#1E293B';
    ctx.lineWidth = 1;

    const startX = this.panX % step;
    for (let x = startX; x < w; x += step) {
      ctx.beginPath();
      ctx.moveTo(x, 0);
      ctx.lineTo(x, h);
      ctx.stroke();
    }

    const startY = this.panY % step;
    for (let y = startY; y < h; y += step) {
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(w, y);
      ctx.stroke();
    }
  }

  drawRoomWalls() {
    const ctx = this.ctx;
    const rw = this.roomConfig.width;
    const rl = this.roomConfig.length;

    const topLeft = this.meterToPixel(-rw / 2, -rl / 2);
    const widthPx = rw * this.scale;
    const heightPx = rl * this.scale;

    // Floor area background
    ctx.fillStyle = this.roomConfig.floorColor || '#1E293B';
    ctx.fillRect(topLeft.px, topLeft.py, widthPx, heightPx);

    // Inner floor border glow
    ctx.strokeStyle = '#38BDF8';
    ctx.lineWidth = 2;
    ctx.strokeRect(topLeft.px, topLeft.py, widthPx, heightPx);

    // Thick Wall Boundaries
    ctx.lineWidth = 8;
    ctx.strokeStyle = '#64748B';
    ctx.strokeRect(topLeft.px - 4, topLeft.py - 4, widthPx + 8, heightPx + 8);

    // Dimension Annotations
    ctx.fillStyle = '#94A3B8';
    ctx.font = '500 13px Inter, sans-serif';
    ctx.textAlign = 'center';
    // Top width label
    ctx.fillText(`${rw} m`, topLeft.px + widthPx / 2, topLeft.py - 12);
    // Left length label
    ctx.save();
    ctx.translate(topLeft.px - 14, topLeft.py + heightPx / 2);
    ctx.rotate(-Math.PI / 2);
    ctx.fillText(`${rl} m`, 0, 0);
    ctx.restore();
  }

  drawFurniture() {
    const ctx = this.ctx;

    this.furnitureItems.forEach(item => {
      const pos = this.meterToPixel(item.x, item.z);
      const itemW = item.width * this.scale;
      const itemD = item.depth * this.scale;

      const isSelected = item.id === this.selectedItemId;

      ctx.save();
      ctx.translate(pos.px, pos.py);
      ctx.rotate((item.rotation || 0) * (Math.PI / 180));

      // Bounding box fill
      ctx.fillStyle = item.color || '#3B82F6';
      ctx.globalAlpha = isSelected ? 0.95 : 0.8;
      ctx.beginPath();
      ctx.roundRect(-itemW / 2, -itemD / 2, itemW, itemD, 6);
      ctx.fill();

      // Border outline
      ctx.globalAlpha = 1.0;
      ctx.lineWidth = isSelected ? 3 : 1.5;
      ctx.strokeStyle = isSelected ? '#38BDF8' : '#F8FAFC';
      ctx.stroke();

      // Direction indicator arrow (Front of furniture -Z direction)
      ctx.fillStyle = '#FFFFFF';
      ctx.beginPath();
      ctx.arc(0, -itemD / 2 + 6, 4, 0, Math.PI * 2);
      ctx.fill();

      // Item Label
      ctx.fillStyle = '#FFFFFF';
      ctx.font = 'bold 11px Inter, sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(item.name.split(' ')[0], 0, 0);

      // Rotation Handle Ring if Selected
      if (isSelected) {
        // Selection Halo
        ctx.strokeStyle = '#38BDF8';
        ctx.lineWidth = 1.5;
        ctx.setLineDash([4, 4]);
        ctx.strokeRect(-itemW / 2 - 6, -itemD / 2 - 6, itemW + 12, itemD + 12);
        ctx.setLineDash([]);

        // Top Rotation Node
        ctx.fillStyle = '#0EA5E9';
        ctx.beginPath();
        ctx.arc(0, -itemD / 2 - 20, 8, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = '#FFFFFF';
        ctx.lineWidth = 2;
        ctx.stroke();
      }

      ctx.restore();
    });
  }

  onMouseDown(e) {
    const rect = this.canvas.getBoundingClientRect();
    const clickPx = e.clientX - rect.left;
    const clickPy = e.clientY - rect.top;

    const clickedMeter = this.pixelToMeter(clickPx, clickPy);

    // Check if clicked an item or rotation handle
    let hitItem = null;

    // Check items in reverse draw order (top items first)
    for (let i = this.furnitureItems.length - 1; i >= 0; i--) {
      const item = this.furnitureItems[i];
      const dx = clickedMeter.x - item.x;
      const dz = clickedMeter.z - item.z;

      // Transform click offset into item local coordinates
      const rad = -(item.rotation || 0) * (Math.PI / 180);
      const localX = dx * Math.cos(rad) - dz * Math.sin(rad);
      const localZ = dx * Math.sin(rad) + dz * Math.cos(rad);

      // Hit test bounding box
      if (Math.abs(localX) <= item.width / 2 && Math.abs(localZ) <= item.depth / 2) {
        hitItem = item;
        break;
      }
    }

    if (hitItem) {
      this.selectedItemId = hitItem.id;
      this.onSelectFurniture(hitItem.id);
      this.isDragging = true;
      this.draggedItemId = hitItem.id;
      this.dragOffset = {
        x: clickedMeter.x - hitItem.x,
        z: clickedMeter.z - hitItem.z
      };
    } else {
      // Clicked outside, start canvas panning or clear selection
      this.selectedItemId = null;
      this.onSelectFurniture(null);
      this.isPanCanvas = true;
      this.panStart = { x: e.clientX - this.panX, y: e.clientY - this.panY };
    }

    this.draw();
  }

  onMouseMove(e) {
    const rect = this.canvas.getBoundingClientRect();
    const clickPx = e.clientX - rect.left;
    const clickPy = e.clientY - rect.top;

    if (this.isDragging && this.draggedItemId) {
      const currentMeter = this.pixelToMeter(clickPx, clickPy);
      let newX = currentMeter.x - this.dragOffset.x;
      let newZ = currentMeter.z - this.dragOffset.z;

      // Clamp within room boundaries
      const halfW = this.roomConfig.width / 2 - 0.2;
      const halfL = this.roomConfig.length / 2 - 0.2;
      newX = Math.max(-halfW, Math.min(halfW, newX));
      newZ = Math.max(-halfL, Math.min(halfL, newZ));

      // Snap to 0.1m grid
      newX = Math.round(newX * 10) / 10;
      newZ = Math.round(newZ * 10) / 10;

      this.onUpdateFurniturePos(this.draggedItemId, newX, newZ);
      this.draw();
    } else if (this.isPanCanvas) {
      this.panX = e.clientX - this.panStart.x;
      this.panY = e.clientY - this.panStart.y;
      this.draw();
    }
  }

  onMouseUp() {
    this.isDragging = false;
    this.draggedItemId = null;
    this.isPanCanvas = false;
  }

  onWheel(e) {
    e.preventDefault();
    const zoomFactor = e.deltaY < 0 ? 1.1 : 0.9;
    this.scale = Math.max(20, Math.min(150, this.scale * zoomFactor));
    this.draw();
  }
}
