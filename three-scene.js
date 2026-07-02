// Three.js Immersive 3D Hero Scene

let scene, camera, renderer;
let oceanMesh, cliffMesh, travelerMesh;
let clouds = [];
let birds = [];
let particles;
let mouseX = 0, mouseY = 0;
let targetX = 0, targetY = 0;

const windowHalfX = window.innerWidth / 2;
const windowHalfY = window.innerHeight / 2;

function init3D() {
  const canvas = document.getElementById('three-canvas');
  if (!canvas) return;

  // Scene setup
  scene = new THREE.Scene();
  scene.fog = new THREE.FogExp2(0x070b19, 0.015);

  // Camera setup
  camera = new THREE.PerspectiveCamera(60, window.innerWidth / window.innerHeight, 1, 1000);
  camera.position.set(0, 15, 65);
  camera.lookAt(0, 10, 0);

  // Renderer setup
  renderer = new THREE.WebGLRenderer({ canvas: canvas, antialias: true, alpha: true });
  renderer.setSize(window.innerWidth, window.innerHeight);
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
  renderer.shadowMap.enabled = true;

  // Lighting
  const ambientLight = new THREE.AmbientLight(0x0a163a, 1.2);
  scene.add(ambientLight);

  const sunsetLight = new THREE.DirectionalLight(0xf77f00, 3.0);
  sunsetLight.position.set(50, 20, -100);
  sunsetLight.castShadow = true;
  scene.add(sunsetLight);

  const fillLight = new THREE.DirectionalLight(0xfcbf49, 1.0);
  fillLight.position.set(-30, 40, 20);
  scene.add(fillLight);

  // Create Environment
  createOcean();
  createCliff();
  createTraveler();
  createClouds();
  createBirds();
  createParticles();

  // Event Listeners
  document.addEventListener('mousemove', onMouseMove, false);
  window.addEventListener('resize', onWindowResize, false);

  // Start Animation Loop
  animate();
}

function createOcean() {
  // Animated ocean plane
  const oceanGeo = new THREE.PlaneGeometry(300, 300, 40, 40);
  const oceanMat = new THREE.MeshPhongMaterial({
    color: 0x051026,
    shininess: 80,
    specular: 0xfcbf49,
    flatShading: true,
    transparent: true,
    opacity: 0.85
  });

  oceanMesh = new THREE.Mesh(oceanGeo, oceanMat);
  oceanMesh.rotation.x = -Math.PI / 2;
  oceanMesh.position.set(0, -10, -50);
  scene.add(oceanMesh);
}

function createCliff() {
  // Procedural dark cliff silhouette
  const cliffGeo = new THREE.BoxGeometry(25, 40, 35);
  
  // Deform cliff geometry to make it look organic
  const posAttr = cliffGeo.attributes.position;
  for (let i = 0; i < posAttr.count; i++) {
    let x = posAttr.getX(i);
    let y = posAttr.getY(i);
    let z = posAttr.getZ(i);

    // Deform only top vertices to make a craggy look
    if (y > 0) {
      posAttr.setX(i, x + (Math.random() - 0.5) * 4);
      posAttr.setZ(i, z + (Math.random() - 0.5) * 4);
      posAttr.setY(i, y + (Math.random() - 0.5) * 3);
    }
  }
  cliffGeo.computeVertexNormals();

  const cliffMat = new THREE.MeshStandardMaterial({
    color: 0x030611,
    roughness: 0.9,
    metalness: 0.1,
    flatShading: true
  });

  cliffMesh = new THREE.Mesh(cliffGeo, cliffMat);
  cliffMesh.position.set(-15, -10, 10);
  cliffMesh.receiveShadow = true;
  cliffMesh.castShadow = true;
  scene.add(cliffMesh);
}

function createTraveler() {
  // A tiny traveler standing on cliff edge
  const travelerGroup = new THREE.Group();

  // Legs / Body
  const bodyGeo = new THREE.CylinderGeometry(0.3, 0.4, 1.8, 8);
  const bodyMat = new THREE.MeshBasicMaterial({ color: 0x000000 });
  const body = new THREE.Mesh(bodyGeo, bodyMat);
  body.position.y = 0.9;
  travelerGroup.add(body);

  // Backpack
  const packGeo = new THREE.BoxGeometry(0.7, 1.1, 0.5);
  const packMat = new THREE.MeshBasicMaterial({ color: 0x050505 });
  const backpack = new THREE.Mesh(packGeo, packMat);
  backpack.position.set(0, 1.1, -0.3);
  travelerGroup.add(backpack);

  // Head
  const headGeo = new THREE.SphereGeometry(0.3, 8, 8);
  const head = new THREE.Mesh(headGeo, bodyMat);
  head.position.y = 2.1;
  travelerGroup.add(head);

  // Position on the cliff edge
  travelerGroup.position.set(-8, 10.2, 12);
  travelerGroup.rotation.y = Math.PI / 3; // Facing the horizon/sunrise
  scene.add(travelerGroup);
  travelerMesh = travelerGroup;
}

function createClouds() {
  const cloudMat = new THREE.MeshLambertMaterial({
    color: 0xf77f00,
    transparent: true,
    opacity: 0.35,
    flatShading: true
  });

  for (let i = 0; i < 6; i++) {
    const cloudGroup = new THREE.Group();
    const count = 3 + Math.floor(Math.random() * 4);
    
    for (let j = 0; j < count; j++) {
      const radius = 3 + Math.random() * 5;
      const geo = new THREE.SphereGeometry(radius, 6, 6);
      const mesh = new THREE.Mesh(geo, cloudMat);
      mesh.position.set(
        (j - count/2) * 4,
        (Math.random() - 0.5) * 2,
        (Math.random() - 0.5) * 3
      );
      cloudGroup.add(mesh);
    }
    
    cloudGroup.position.set(
      -100 + Math.random() * 200,
      15 + Math.random() * 15,
      -50 - Math.random() * 50
    );
    
    scene.add(cloudGroup);
    clouds.push({
      mesh: cloudGroup,
      speed: 0.05 + Math.random() * 0.06
    });
  }
}

function createBirds() {
  // Create flying bird instances
  for (let i = 0; i < 8; i++) {
    const birdGeo = new THREE.BufferGeometry();
    
    // Simple V shape using triangle faces
    const vertices = new Float32Array([
      0, 0, 0,       // center
      -1.2, 0.4, -0.4, // left wing tip
      -0.6, 0.1, 0,  // left inner
      
      0, 0, 0,       // center
      0.6, 0.1, 0,   // right inner
      1.2, 0.4, -0.4  // right wing tip
    ]);
    
    birdGeo.setAttribute('position', new THREE.BufferAttribute(vertices, 3));
    
    const birdMat = new THREE.MeshBasicMaterial({
      color: 0x050b1a,
      side: THREE.DoubleSide
    });
    
    const birdMesh = new THREE.Mesh(birdGeo, birdMat);
    birdMesh.position.set(
      -50 + Math.random() * 100,
      10 + Math.random() * 20,
      -20 - Math.random() * 60
    );
    
    scene.add(birdMesh);
    birds.push({
      mesh: birdMesh,
      wingState: Math.random() * Math.PI,
      speed: 0.15 + Math.random() * 0.1,
      yOffset: Math.random() * 5
    });
  }
}

function createParticles() {
  const particleCount = 120;
  const geometry = new THREE.BufferGeometry();
  const positions = new Float32Array(particleCount * 3);
  
  for (let i = 0; i < particleCount * 3; i += 3) {
    positions[i] = (Math.random() - 0.5) * 150;     // X
    positions[i + 1] = Math.random() * 80;          // Y
    positions[i + 2] = (Math.random() - 0.5) * 120; // Z
  }
  
  geometry.setAttribute('position', new THREE.BufferAttribute(positions, 3));
  
  const material = new THREE.PointsMaterial({
    color: 0xfcbf49,
    size: 0.35,
    transparent: true,
    opacity: 0.6
  });
  
  particles = new THREE.Points(geometry, material);
  scene.add(particles);
}

function onMouseMove(event) {
  mouseX = (event.clientX - windowHalfX) / 100;
  mouseY = (event.clientY - windowHalfY) / 100;
}

function onWindowResize() {
  camera.aspect = window.innerWidth / window.innerHeight;
  camera.updateProjectionMatrix();
  renderer.setSize(window.innerWidth, window.innerHeight);
}

// Animation loop
function animate() {
  requestAnimationFrame(animate);

  const time = Date.now() * 0.001;

  // Animate Ocean Waves (procedural Y offset)
  if (oceanMesh) {
    const posAttr = oceanMesh.geometry.attributes.position;
    for (let i = 0; i < posAttr.count; i++) {
      const u = posAttr.getX(i);
      const v = posAttr.getY(i);
      // Wave equation
      const z = Math.sin(u * 0.05 + time * 1.5) * 1.5 + Math.cos(v * 0.05 + time * 1.2) * 1.5;
      posAttr.setZ(i, z);
    }
    oceanMesh.geometry.computeVertexNormals();
    oceanMesh.geometry.attributes.position.needsUpdate = true;
  }

  // Animate Clouds
  clouds.forEach(cloud => {
    cloud.mesh.position.x += cloud.speed;
    // Wrap around
    if (cloud.mesh.position.x > 120) {
      cloud.mesh.position.x = -120;
    }
  });

  // Animate Birds
  birds.forEach((bird, idx) => {
    bird.mesh.position.x += bird.speed;
    bird.mesh.position.y += Math.sin(time * 2 + idx) * 0.03;
    
    // Animate wing flap by scaling/transforming
    bird.wingState += 0.2;
    const flap = Math.sin(bird.wingState) * 0.3;
    bird.mesh.rotation.z = flap;

    // Wrap around
    if (bird.mesh.position.x > 80) {
      bird.mesh.position.x = -80;
      bird.mesh.position.y = 10 + Math.random() * 20;
    }
  });

  // Rotate/drift particles
  if (particles) {
    particles.rotation.y = time * 0.02;
    const posAttr = particles.geometry.attributes.position;
    for (let i = 1; i < posAttr.count * 3; i += 3) {
      posAttr.array[i] -= 0.03; // fall slowly
      if (posAttr.array[i] < 0) {
        posAttr.array[i] = 80; // reset to top
      }
    }
    particles.geometry.attributes.position.needsUpdate = true;
  }

  // Parallax camera movement based on mouse
  targetX = mouseX * 0.5;
  targetY = mouseY * 0.3;

  // Combine mouse parallax + scroll offsets
  const scrollY = window.scrollY || window.pageYOffset;
  const scrollRatio = Math.min(scrollY / window.innerHeight, 1);

  // Zoom camera out and tilt down as user scrolls down
  camera.position.x += (targetX - camera.position.x) * 0.05;
  camera.position.y += ((15 + targetY + scrollRatio * 20) - camera.position.y) * 0.05;
  camera.position.z += ((65 - scrollRatio * 20) - camera.position.z) * 0.05;

  // Keep looking at center
  camera.lookAt(0, 10 - scrollRatio * 15, 0);

  renderer.render(scene, camera);
}

// Initialize on page load
window.addEventListener('DOMContentLoaded', () => {
  // Let preloader handle fade before booting heavy 3D if needed, but starting now is fine
  init3D();
});
