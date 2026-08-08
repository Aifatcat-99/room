// Three.js 3D Room Renderer & Procedural Mesh Builder

export class Room3DRenderer {
  constructor(containerElement, options = {}) {
    this.container = containerElement;
    this.options = options;
    this.selectedItemId = null;
    this.onSelectFurniture = options.onSelectFurniture || (() => {});
    this.onUpdateFurniturePos = options.onUpdateFurniturePos || (() => {});

    this.scene = null;
    this.camera = null;
    this.renderer = null;
    this.controls = null;
    this.raycaster = new THREE.Raycaster();
    this.mouse = new THREE.Vector2();

    this.roomMeshGroup = new THREE.Group();
    this.furnitureMeshGroup = new THREE.Group();
    this.selectionRingMesh = null;

    this.roomConfig = {
      width: 5,
      length: 4,
      height: 2.8,
      wallColor: '#F9F6F0',
      floorColor: '#D0B388',
      showCeiling: false
    };

    this.furnitureItems = [];
    this.furnitureMeshes = new Map(); // id -> THREE.Object3D

    this.isDraggingIn3D = false;
    this.draggedMesh = null;
    this.dragPlane = new THREE.Plane(new THREE.Vector3(0, 1, 0), 0);

    this.init();
  }

  init() {
    const width = this.container.clientWidth || window.innerWidth;
    const height = this.container.clientHeight || (window.innerHeight - 80);

    // Scene
    this.scene = new THREE.Scene();
    this.scene.background = new THREE.Color('#0F172A'); // Dark modern ambient backdrop
    this.scene.fog = new THREE.FogExp2('#0F172A', 0.03);

    // Camera
    this.camera = new THREE.PerspectiveCamera(45, width / height, 0.1, 100);
    this.camera.position.set(6, 6, 8);

    // Renderer
    this.renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, preserveDrawingBuffer: true });
    this.renderer.setSize(width, height);
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    this.renderer.shadowMap.enabled = true;
    this.renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
    this.renderer.toneMappingExposure = 1.1;

    this.container.appendChild(this.renderer.domElement);

    // OrbitControls
    if (window.THREE.OrbitControls) {
      this.controls = new window.THREE.OrbitControls(this.camera, this.renderer.domElement);
      this.controls.enableDamping = true;
      this.controls.dampingFactor = 0.05;
      this.controls.maxPolarAngle = Math.PI / 2 - 0.02; // Don't clip under floor
      this.controls.minDistance = 1;
      this.controls.maxDistance = 25;
      this.controls.target.set(0, 1, 0);
    }

    // Lights
    this.setupLighting();

    // Scene Groups
    this.scene.add(this.roomMeshGroup);
    this.scene.add(this.furnitureMeshGroup);

    // Selection Halo/Ring Mesh
    const ringGeo = new THREE.RingGeometry(0.5, 0.58, 32);
    ringGeo.rotateX(-Math.PI / 2);
    const ringMat = new THREE.MeshBasicMaterial({ color: 0x38bdf8, side: THREE.DoubleSide, transparent: true, opacity: 0.8 });
    this.selectionRingMesh = new THREE.Mesh(ringGeo, ringMat);
    this.selectionRingMesh.visible = false;
    this.scene.add(this.selectionRingMesh);

    // Events
    window.addEventListener('resize', this.onWindowResize.bind(this));
    this.renderer.domElement.addEventListener('pointerdown', this.onPointerDown.bind(this));
    this.renderer.domElement.addEventListener('pointermove', this.onPointerMove.bind(this));
    this.renderer.domElement.addEventListener('pointerup', this.onPointerUp.bind(this));

    // Animation Loop
    this.animate();
  }

  setupLighting() {
    // Ambient light
    const ambientLight = new THREE.AmbientLight(0xffffff, 0.75);
    this.scene.add(ambientLight);

    // Directional Sun Light
    const sunLight = new THREE.DirectionalLight(0xfff5e6, 1.2);
    sunLight.position.set(8, 12, 6);
    sunLight.castShadow = true;
    sunLight.shadow.mapSize.width = 2048;
    sunLight.shadow.mapSize.height = 2048;
    sunLight.shadow.camera.near = 0.5;
    sunLight.shadow.camera.far = 25;
    const d = 8;
    sunLight.shadow.camera.left = -d;
    sunLight.shadow.camera.right = d;
    sunLight.shadow.camera.top = d;
    sunLight.shadow.camera.bottom = -d;
    sunLight.shadow.bias = -0.0005;
    this.scene.add(sunLight);

    // Warm Interior Fill Light
    const fillLight = new THREE.PointLight(0x38bdf8, 0.4, 15);
    fillLight.position.set(-4, 3, -4);
    this.scene.add(fillLight);
  }

  setRoomConfig(config) {
    this.roomConfig = { ...this.roomConfig, ...config };
    this.buildRoom();
    if (this.controls) {
      this.controls.target.set(0, this.roomConfig.height / 3, 0);
    }
  }

  buildRoom() {
    // Clear existing room mesh
    while (this.roomMeshGroup.children.length > 0) {
      const obj = this.roomMeshGroup.children[0];
      if (obj.geometry) obj.geometry.dispose();
      this.roomMeshGroup.remove(obj);
    }

    const { width, length, height, wallColor, floorColor } = this.roomConfig;
    const halfW = width / 2;
    const halfL = length / 2;

    // Floor Mesh
    const floorGeo = new THREE.PlaneGeometry(width, length);
    floorGeo.rotateX(-Math.PI / 2);
    const floorMat = new THREE.MeshStandardMaterial({
      color: new THREE.Color(floorColor),
      roughness: 0.4,
      metalness: 0.1
    });
    const floorMesh = new THREE.Mesh(floorGeo, floorMat);
    floorMesh.receiveShadow = true;
    this.roomMeshGroup.add(floorMesh);

    // Floor Grid Helper Lines
    const grid = new THREE.GridHelper(Math.max(width, length), Math.max(width, length), 0x38bdf8, 0x334155);
    grid.position.y = 0.001;
    this.roomMeshGroup.add(grid);

    // Wall Material
    const wallMat = new THREE.MeshStandardMaterial({
      color: new THREE.Color(wallColor),
      roughness: 0.8,
      side: THREE.DoubleSide
    });

    const wallThickness = 0.15;

    // Back Wall (-Z)
    const backGeo = new THREE.BoxGeometry(width + wallThickness * 2, height, wallThickness);
    const backWall = new THREE.Mesh(backGeo, wallMat);
    backWall.position.set(0, height / 2, -halfL - wallThickness / 2);
    backWall.receiveShadow = true;
    backWall.castShadow = true;
    this.roomMeshGroup.add(backWall);

    // Left Wall (-X)
    const leftGeo = new THREE.BoxGeometry(wallThickness, height, length);
    const leftWall = new THREE.Mesh(leftGeo, wallMat);
    leftWall.position.set(-halfW - wallThickness / 2, height / 2, 0);
    leftWall.receiveShadow = true;
    leftWall.castShadow = true;
    this.roomMeshGroup.add(leftWall);

    // Baseboards / Skirting
    const skirtMat = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.5 });
    const skirtBack = new THREE.Mesh(new THREE.BoxGeometry(width, 0.1, 0.02), skirtMat);
    skirtBack.position.set(0, 0.05, -halfL + 0.01);
    this.roomMeshGroup.add(skirtBack);

    const skirtLeft = new THREE.Mesh(new THREE.BoxGeometry(0.02, 0.1, length), skirtMat);
    skirtLeft.position.set(-halfW + 0.01, 0.05, 0);
    this.roomMeshGroup.add(skirtLeft);
  }

  updateFurnitureItems(items, selectedId) {
    this.furnitureItems = items;
    this.selectedItemId = selectedId;

    const currentIds = new Set(items.map(i => i.id));

    // Remove deleted items
    for (const [id, mesh] of this.furnitureMeshes.entries()) {
      if (!currentIds.has(id)) {
        this.furnitureMeshGroup.remove(mesh);
        this.furnitureMeshes.delete(id);
      }
    }

    // Add or update items
    items.forEach(item => {
      let mesh = this.furnitureMeshes.get(item.id);
      if (!mesh) {
        mesh = this.createProceduralMesh(item);
        mesh.userData = { id: item.id };
        this.furnitureMeshGroup.add(mesh);
        this.furnitureMeshes.set(item.id, mesh);
      } else {
        // Update mesh properties if modified
        this.updateMeshMaterial(mesh, item);
      }

      // Convert 2D coordinates (meters from center of room)
      mesh.position.x = item.x;
      mesh.position.y = item.y || 0;
      mesh.position.z = item.z;
      mesh.rotation.y = -(item.rotation || 0) * (Math.PI / 180);
    });

    // Update Selection Ring Highlight
    if (this.selectedItemId) {
      const activeMesh = this.furnitureMeshes.get(this.selectedItemId);
      if (activeMesh) {
        const itemData = items.find(i => i.id === this.selectedItemId);
        const radius = Math.max(itemData ? itemData.width : 1, itemData ? itemData.depth : 1) * 0.75;
        this.selectionRingMesh.scale.set(radius * 2, radius * 2, 1);
        this.selectionRingMesh.position.set(activeMesh.position.x, 0.01, activeMesh.position.z);
        this.selectionRingMesh.visible = true;
      } else {
        this.selectionRingMesh.visible = false;
      }
    } else {
      this.selectionRingMesh.visible = false;
    }
  }

  createProceduralMesh(item) {
    const group = new THREE.Group();
    const mainColor = new THREE.Color(item.color || '#334155');
    const accentColor = new THREE.Color(item.accentColor || '#38bdf8');

    const mainMat = new THREE.MeshStandardMaterial({ color: mainColor, roughness: 0.4, metalness: 0.1 });
    const accentMat = new THREE.MeshStandardMaterial({ color: accentColor, roughness: 0.3, metalness: 0.2 });
    const woodMat = new THREE.MeshStandardMaterial({ color: new THREE.Color('#8B5A2B'), roughness: 0.6 });
    const metalMat = new THREE.MeshStandardMaterial({ color: new THREE.Color('#2C3E50'), metalness: 0.8, roughness: 0.2 });
    const glassMat = new THREE.MeshPhysicalMaterial({ color: 0xffffff, transparent: true, opacity: 0.4, roughness: 0.1, transmission: 0.9 });
    const cushionMat = new THREE.MeshStandardMaterial({ color: mainColor, roughness: 0.9 });

    const w = item.width;
    const d = item.depth;
    const h = item.height;

    switch (item.type) {
      // --- TABLES ---
      case 'dining_table':
      case 'work_desk':
      case 'coffee_table':
      case 'nightstand': {
        const legRadius = 0.04;
        const topH = item.type === 'coffee_table' ? 0.05 : 0.06;

        // Table Top
        const topGeo = new THREE.BoxGeometry(w, topH, d);
        const topMesh = new THREE.Mesh(topGeo, item.type === 'coffee_table' ? glassMat : mainMat);
        topMesh.position.y = h - topH / 2;
        topMesh.castShadow = true;
        topMesh.receiveShadow = true;
        group.add(topMesh);

        // Legs
        const legH = h - topH;
        const legGeo = new THREE.CylinderGeometry(legRadius, legRadius * 0.8, legH, 16);
        const legOffsetW = w / 2 - 0.08;
        const legOffsetD = d / 2 - 0.08;

        const positions = [
          [-legOffsetW, legH / 2, -legOffsetD],
          [legOffsetW, legH / 2, -legOffsetD],
          [-legOffsetW, legH / 2, legOffsetD],
          [legOffsetW, legH / 2, legOffsetD]
        ];

        positions.forEach(pos => {
          const leg = new THREE.Mesh(legGeo, item.type === 'work_desk' ? metalMat : woodMat);
          leg.position.set(...pos);
          leg.castShadow = true;
          group.add(leg);
        });

        // Add drawer if desk or nightstand
        if (item.type === 'work_desk' || item.type === 'nightstand') {
          const drawerGeo = new THREE.BoxGeometry(w * 0.8, h * 0.3, d * 0.8);
          const drawer = new THREE.Mesh(drawerGeo, accentMat);
          drawer.position.set(0, h * 0.5, 0);
          drawer.castShadow = true;
          group.add(drawer);
        }
        break;
      }

      // --- CHAIRS ---
      case 'office_chair':
      case 'armchair':
      case 'dining_chair':
      case 'stool': {
        if (item.type === 'office_chair') {
          // Base star wheels
          const baseCenter = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.08, 0.1), metalMat);
          baseCenter.position.y = 0.05;
          group.add(baseCenter);

          // Seat cushion
          const seat = new THREE.Mesh(new THREE.BoxGeometry(w, 0.1, d), cushionMat);
          seat.position.y = 0.45;
          seat.castShadow = true;
          group.add(seat);

          // Backrest
          const back = new THREE.Mesh(new THREE.BoxGeometry(w * 0.9, h - 0.5, 0.06), cushionMat);
          back.position.set(0, 0.45 + (h - 0.5) / 2, -d / 2 + 0.03);
          back.castShadow = true;
          group.add(back);
        } else if (item.type === 'armchair') {
          // Main cushioned body
          const seat = new THREE.Mesh(new THREE.BoxGeometry(w, 0.25, d), cushionMat);
          seat.position.y = 0.25;
          seat.castShadow = true;
          group.add(seat);

          const back = new THREE.Mesh(new THREE.BoxGeometry(w, h - 0.25, 0.2), cushionMat);
          back.position.set(0, 0.25 + (h - 0.25) / 2, -d / 2 + 0.1);
          back.castShadow = true;
          group.add(back);

          // Armrests
          const armGeo = new THREE.BoxGeometry(0.15, 0.35, d);
          const armL = new THREE.Mesh(armGeo, mainMat);
          armL.position.set(-w / 2 + 0.075, 0.4, 0);
          const armR = new THREE.Mesh(armGeo, mainMat);
          armR.position.set(w / 2 - 0.075, 0.4, 0);
          group.add(armL);
          group.add(armR);
        } else {
          // Standard chair or stool
          const seat = new THREE.Mesh(new THREE.BoxGeometry(w, 0.05, d), cushionMat);
          seat.position.y = h * 0.5;
          seat.castShadow = true;
          group.add(seat);

          if (item.type === 'dining_chair') {
            const back = new THREE.Mesh(new THREE.BoxGeometry(w * 0.9, h * 0.45, 0.04), woodMat);
            back.position.set(0, h * 0.75, -d / 2 + 0.02);
            group.add(back);
          }

          // 4 Legs
          const legGeo = new THREE.CylinderGeometry(0.02, 0.02, h * 0.5);
          [[-w / 2 + 0.04, -d / 2 + 0.04], [w / 2 - 0.04, -d / 2 + 0.04], [-w / 2 + 0.04, d / 2 - 0.04], [w / 2 - 0.04, d / 2 - 0.04]].forEach(([lx, lz]) => {
            const leg = new THREE.Mesh(legGeo, woodMat);
            leg.position.set(lx, h * 0.25, lz);
            group.add(leg);
          });
        }
        break;
      }

      // --- BATHROOM ---
      case 'toilet': {
        const ceramicMat = new THREE.MeshStandardMaterial({ color: new THREE.Color('#FFFFFF'), roughness: 0.1, metalness: 0.1 });
        // Bowl
        const bowlGeo = new THREE.CylinderGeometry(w / 2, w / 2 * 0.7, h * 0.55, 32);
        const bowl = new THREE.Mesh(bowlGeo, ceramicMat);
        bowl.position.set(0, h * 0.275, d * 0.1);
        bowl.castShadow = true;
        group.add(bowl);

        // Tank
        const tankGeo = new THREE.BoxGeometry(w * 0.95, h * 0.5, d * 0.35);
        const tank = new THREE.Mesh(tankGeo, ceramicMat);
        tank.position.set(0, h * 0.6, -d / 2 + d * 0.175);
        tank.castShadow = true;
        group.add(tank);
        break;
      }

      case 'vanity_sink': {
        const ceramicMat = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.1 });
        // Cabinet base
        const cab = new THREE.Mesh(new THREE.BoxGeometry(w, h * 0.8, d), mainMat);
        cab.position.y = h * 0.4;
        cab.castShadow = true;
        group.add(cab);

        // Basin top
        const basin = new THREE.Mesh(new THREE.BoxGeometry(w * 0.9, 0.1, d * 0.8), ceramicMat);
        basin.position.y = h * 0.85;
        group.add(basin);
        break;
      }

      case 'bathtub': {
        const ceramicMat = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.1, side: THREE.DoubleSide });
        const tubOuter = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), ceramicMat);
        tubOuter.position.y = h / 2;
        tubOuter.castShadow = true;
        group.add(tubOuter);
        break;
      }

      case 'shower_box': {
        // Base tray
        const tray = new THREE.Mesh(new THREE.BoxGeometry(w, 0.08, d), mainMat);
        tray.position.y = 0.04;
        group.add(tray);

        // Glass walls
        const gWall1 = new THREE.Mesh(new THREE.BoxGeometry(w, h, 0.02), glassMat);
        gWall1.position.set(0, h / 2, -d / 2);
        const gWall2 = new THREE.Mesh(new THREE.BoxGeometry(0.02, h, d), glassMat);
        gWall2.position.set(-w / 2, h / 2, 0);
        group.add(gWall1);
        group.add(gWall2);
        break;
      }

      // --- WARDROBES ---
      case 'wardrobe_2door':
      case 'sliding_closet':
      case 'bookshelf':
      case 'dresser': {
        const bodyGeo = new THREE.BoxGeometry(w, h, d);
        const body = new THREE.Mesh(bodyGeo, mainMat);
        body.position.y = h / 2;
        body.castShadow = true;
        body.receiveShadow = true;
        group.add(body);

        // Door handles / Accents
        if (item.type === 'wardrobe_2door' || item.type === 'sliding_closet') {
          const handleGeo = new THREE.BoxGeometry(0.03, 0.4, 0.04);
          const handleL = new THREE.Mesh(handleGeo, accentMat);
          handleL.position.set(-0.06, h * 0.5, d / 2 + 0.02);
          const handleR = new THREE.Mesh(handleGeo, accentMat);
          handleR.position.set(0.06, h * 0.5, d / 2 + 0.02);
          group.add(handleL);
          group.add(handleR);
        }
        break;
      }

      // --- BEDS ---
      case 'single_bed':
      case 'king_bed':
      case 'bunk_bed': {
        const frameH = 0.25;
        const matH = 0.22;

        // Bed Frame
        const frame = new THREE.Mesh(new THREE.BoxGeometry(w, frameH, d), woodMat);
        frame.position.y = frameH / 2;
        frame.castShadow = true;
        group.add(frame);

        // Mattress
        const mattress = new THREE.Mesh(new THREE.BoxGeometry(w * 0.96, matH, d * 0.96), mainMat);
        mattress.position.y = frameH + matH / 2;
        mattress.castShadow = true;
        group.add(mattress);

        // Headboard
        const hbH = h;
        const hb = new THREE.Mesh(new THREE.BoxGeometry(w, hbH, 0.1), woodMat);
        hb.position.set(0, hbH / 2, -d / 2 + 0.05);
        hb.castShadow = true;
        group.add(hb);

        // Pillows
        const pillowGeo = new THREE.BoxGeometry(w * 0.4, 0.1, 0.35);
        const pillowMat = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.8 });
        const pillow1 = new THREE.Mesh(pillowGeo, pillowMat);
        pillow1.position.set(item.type === 'king_bed' ? -w * 0.22 : 0, frameH + matH + 0.05, -d / 2 + 0.3);
        group.add(pillow1);

        if (item.type === 'king_bed') {
          const pillow2 = new THREE.Mesh(pillowGeo, pillowMat);
          pillow2.position.set(w * 0.22, frameH + matH + 0.05, -d / 2 + 0.3);
          group.add(pillow2);
        }
        break;
      }

      // --- DECOR ---
      case 'sofa': {
        // Base seat
        const seat = new THREE.Mesh(new THREE.BoxGeometry(w, 0.28, d), cushionMat);
        seat.position.y = 0.25;
        seat.castShadow = true;
        group.add(seat);

        // Backrest
        const back = new THREE.Mesh(new THREE.BoxGeometry(w, h - 0.28, 0.25), cushionMat);
        back.position.set(0, 0.28 + (h - 0.28) / 2, -d / 2 + 0.125);
        back.castShadow = true;
        group.add(back);

        // Armrests
        const armGeo = new THREE.BoxGeometry(0.2, 0.45, d);
        const armL = new THREE.Mesh(armGeo, mainMat);
        armL.position.set(-w / 2 + 0.1, 0.35, 0);
        const armR = new THREE.Mesh(armGeo, mainMat);
        armR.position.set(w / 2 - 0.1, 0.35, 0);
        group.add(armL);
        group.add(armR);
        break;
      }

      case 'tv_unit': {
        // Bench
        const bench = new THREE.Mesh(new THREE.BoxGeometry(w, h * 0.35, d), mainMat);
        bench.position.y = h * 0.175;
        bench.castShadow = true;
        group.add(bench);

        // TV screen
        const tvMat = new THREE.MeshStandardMaterial({ color: 0x0a0a0a, roughness: 0.1, metalness: 0.9 });
        const tv = new THREE.Mesh(new THREE.BoxGeometry(w * 0.85, h * 0.55, 0.05), tvMat);
        tv.position.set(0, h * 0.65, 0);
        tv.castShadow = true;
        group.add(tv);
        break;
      }

      case 'plant': {
        // Pot
        const potMat = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.3 });
        const pot = new THREE.Mesh(new THREE.CylinderGeometry(w * 0.4, w * 0.3, h * 0.35, 16), potMat);
        pot.position.y = h * 0.175;
        pot.castShadow = true;
        group.add(pot);

        // Foliage spheres
        const leafMat = new THREE.MeshStandardMaterial({ color: new THREE.Color(item.color), roughness: 0.6 });
        const foliage = new THREE.Mesh(new THREE.DodecahedronGeometry(w * 0.45, 1), leafMat);
        foliage.position.y = h * 0.65;
        foliage.castShadow = true;
        group.add(foliage);
        break;
      }

      case 'floor_lamp': {
        // Stand base
        const base = new THREE.Mesh(new THREE.CylinderGeometry(w / 2, w / 2, 0.04, 32), metalMat);
        base.position.y = 0.02;
        group.add(base);

        // Pole
        const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.02, h * 0.85, 16), metalMat);
        pole.position.y = h * 0.425;
        group.add(pole);

        // Shade
        const shadeMat = new THREE.MeshStandardMaterial({ color: new THREE.Color('#F39C12'), emissive: new THREE.Color('#F39C12'), emissiveIntensity: 0.6 });
        const shade = new THREE.Mesh(new THREE.ConeGeometry(0.25, 0.3, 16), shadeMat);
        shade.position.y = h * 0.85;
        group.add(shade);
        break;
      }

      default: {
        // Fallback Box
        const boxGeo = new THREE.BoxGeometry(w, h, d);
        const boxMesh = new THREE.Mesh(boxGeo, mainMat);
        boxMesh.position.y = h / 2;
        boxMesh.castShadow = true;
        group.add(boxMesh);
        break;
      }
    }

    return group;
  }

  updateMeshMaterial(group, item) {
    // Traverse and update colors if needed
    const mainColor = new THREE.Color(item.color || '#334155');
    group.traverse(child => {
      if (child.isMesh && child.material && child.material.color) {
        // Skip glass or white ceramics
        if (child.material.transmission > 0 || child.material.color.getHexString() === 'ffffff') return;
        child.material.color.copy(mainColor);
      }
    });
  }

  onPointerDown(event) {
    const rect = this.renderer.domElement.getBoundingClientRect();
    this.mouse.x = ((event.clientX - rect.left) / rect.width) * 2 - 1;
    this.mouse.y = -((event.clientY - rect.top) / rect.height) * 2 + 1;

    this.raycaster.setFromCamera(this.mouse, this.camera);
    const intersects = this.raycaster.intersectObjects(this.furnitureMeshGroup.children, true);

    if (intersects.length > 0) {
      let topObj = intersects[0].object;
      while (topObj.parent && topObj.parent !== this.furnitureMeshGroup) {
        topObj = topObj.parent;
      }
      const itemId = topObj.userData.id;
      if (itemId) {
        this.selectedItemId = itemId;
        this.onSelectFurniture(itemId);
        this.isDraggingIn3D = true;
        this.draggedMesh = topObj;
        if (this.controls) this.controls.enabled = false; // Disable orbit while dragging object
      }
    } else {
      // Clicked on empty space / floor
      this.selectedItemId = null;
      this.onSelectFurniture(null);
    }
  }

  onPointerMove(event) {
    if (!this.isDraggingIn3D || !this.draggedMesh) return;

    const rect = this.renderer.domElement.getBoundingClientRect();
    this.mouse.x = ((event.clientX - rect.left) / rect.width) * 2 - 1;
    this.mouse.y = -((event.clientY - rect.top) / rect.height) * 2 + 1;

    this.raycaster.setFromCamera(this.mouse, this.camera);
    const intersectPoint = new THREE.Vector3();
    if (this.raycaster.ray.intersectPlane(this.dragPlane, intersectPoint)) {
      // Clamp position within room bounds
      const halfW = this.roomConfig.width / 2 - 0.2;
      const halfL = this.roomConfig.length / 2 - 0.2;
      const clampedX = Math.max(-halfW, Math.min(halfW, intersectPoint.x));
      const clampedZ = Math.max(-halfL, Math.min(halfL, intersectPoint.z));

      this.draggedMesh.position.x = clampedX;
      this.draggedMesh.position.z = clampedZ;

      if (this.selectionRingMesh) {
        this.selectionRingMesh.position.x = clampedX;
        this.selectionRingMesh.position.z = clampedZ;
      }

      this.onUpdateFurniturePos(this.draggedMesh.userData.id, clampedX, clampedZ);
    }
  }

  onPointerUp() {
    this.isDraggingIn3D = false;
    this.draggedMesh = null;
    if (this.controls) this.controls.enabled = true;
  }

  onWindowResize() {
    if (!this.container || !this.renderer || !this.camera) return;
    const width = this.container.clientWidth;
    const height = this.container.clientHeight;
    this.camera.aspect = width / height;
    this.camera.updateProjectionMatrix();
    this.renderer.setSize(width, height);
  }

  animate() {
    requestAnimationFrame(this.animate.bind(this));
    if (this.controls) this.controls.update();

    // Rotate selection ring subtly
    if (this.selectionRingMesh && this.selectionRingMesh.visible) {
      this.selectionRingMesh.rotation.z += 0.01;
    }

    this.renderer.render(this.scene, this.camera);
  }

  resetCamera() {
    if (!this.camera || !this.controls) return;
    this.camera.position.set(6, 6, 8);
    this.controls.target.set(0, 1, 0);
    this.controls.update();
  }
}
