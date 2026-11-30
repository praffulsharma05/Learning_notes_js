// Three.js Interactive Showcase Script
document.addEventListener('DOMContentLoaded', () => {
  const container = document.getElementById('demo-container');
  const canvas = document.getElementById('demo-canvas');

  if (!window.THREE || !canvas || !container) return;

  // 1. Scene setup
  const scene = new THREE.Scene();
  scene.background = new THREE.Color(0x050b14);

  // 2. Camera setup
  const camera = new THREE.PerspectiveCamera(
    55,
    container.clientWidth / container.clientHeight,
    0.1,
    100
  );
  camera.position.set(0, 1.2, 3.8);

  // 3. WebGL Renderer
  const renderer = new THREE.WebGLRenderer({
    canvas: canvas,
    antialias: true,
    alpha: true
  });
  renderer.setSize(container.clientWidth, container.clientHeight);
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));

  // 4. Lighting setup
  const ambientLight = new THREE.AmbientLight(0xffffff, 0.8);
  scene.add(ambientLight);

  const dirLight1 = new THREE.DirectionalLight(0x38bdf8, 2.0);
  dirLight1.position.set(5, 5, 5);
  scene.add(dirLight1);

  const dirLight2 = new THREE.DirectionalLight(0xf43f5e, 1.5);
  dirLight2.position.set(-5, -3, -2);
  scene.add(dirLight2);

  // 5. Floor Grid Helper
  const grid = new THREE.GridHelper(10, 20, 0x1e293b, 0x0f172a);
  grid.position.y = -1.2;
  scene.add(grid);

  // 6. Geometries pool
  const geometries = [
    new THREE.TorusKnotGeometry(0.8, 0.26, 120, 16),
    new THREE.IcosahedronGeometry(1.1, 1),
    new THREE.BoxGeometry(1.4, 1.4, 1.4),
    new THREE.CylinderGeometry(0.8, 0.8, 1.6, 32)
  ];
  let currentGeoIdx = 0;

  // 7. Material
  const material = new THREE.MeshStandardMaterial({
    color: 0x38bdf8,
    metalness: 0.4,
    roughness: 0.25,
    wireframe: false
  });

  // 8. Mesh
  const currentMesh = new THREE.Mesh(geometries[0], material);
  scene.add(currentMesh);

  // 9. OrbitControls
  const controls = new THREE.OrbitControls(camera, renderer.domElement);
  controls.enableDamping = true;
  controls.dampingFactor = 0.05;

  let isSpinning = true;

  // 10. Interactive Button Controls
  const btnShape = document.getElementById('btn-shape');
  const btnWireframe = document.getElementById('btn-wireframe');
  const btnColor = document.getElementById('btn-color');
  const btnSpin = document.getElementById('btn-spin');

  if (btnShape) {
    btnShape.addEventListener('click', () => {
      currentGeoIdx = (currentGeoIdx + 1) % geometries.length;
      currentMesh.geometry = geometries[currentGeoIdx];
    });
  }

  if (btnWireframe) {
    btnWireframe.addEventListener('click', () => {
      material.wireframe = !material.wireframe;
    });
  }

  if (btnColor) {
    btnColor.addEventListener('click', () => {
      const colors = [0x38bdf8, 0x4ade80, 0xfb923c, 0xf43f5e, 0xa855f7, 0xfacc15];
      const nextColor = colors[Math.floor(Math.random() * colors.length)];
      material.color.setHex(nextColor);
    });
  }

  if (btnSpin) {
    btnSpin.addEventListener('click', () => {
      isSpinning = !isSpinning;
    });
  }

  // 11. Window Resize Handling
  window.addEventListener('resize', () => {
    if (!container) return;
    camera.aspect = container.clientWidth / container.clientHeight;
    camera.updateProjectionMatrix();
    renderer.setSize(container.clientWidth, container.clientHeight);
  });

  // 12. Animation Tick Loop
  function animate() {
    requestAnimationFrame(animate);
    if (isSpinning) {
      currentMesh.rotation.x += 0.005;
      currentMesh.rotation.y += 0.01;
    }
    controls.update();
    renderer.render(scene, camera);
  }

  animate();
});
