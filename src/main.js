import * as THREE from 'three';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import Lenis from 'lenis';
import './style.css';

gsap.registerPlugin(ScrollTrigger);

// Smooth scrolling
const lenis = new Lenis({ duration: 1.15, smoothWheel: true });
lenis.on('scroll', ScrollTrigger.update);
gsap.ticker.add((time) => lenis.raf(time * 1000));
gsap.ticker.lagSmoothing(0);

// Mobile navigation
const menuButton = document.querySelector('.menu-toggle');
const nav = document.querySelector('.nav-links');
menuButton.addEventListener('click', () => {
  const open = nav.classList.toggle('is-open');
  menuButton.setAttribute('aria-expanded', String(open));
  menuButton.textContent = open ? '×' : '☰';
});
nav.querySelectorAll('a').forEach(link => link.addEventListener('click', () => {
  nav.classList.remove('is-open');
  menuButton.setAttribute('aria-expanded', 'false');
  menuButton.textContent = '☰';
}));

// Show certificates as rendered pages instead of opening the browser PDF viewer.
const certificateDialog = document.querySelector('#certificate-preview');
const certificateTitle = document.querySelector('#certificate-preview-title');
const certificatePages = certificateDialog.querySelector('.certificate-preview-pages');
let certificateLoadingTask;
let pdfjsLibPromise;
let certificateRequestId = 0;

function loadPdfJs() {
  if (!pdfjsLibPromise) {
    pdfjsLibPromise = Promise.all([
      import('pdfjs-dist'),
      import('pdfjs-dist/build/pdf.worker.min.mjs?url')
    ]).then(([pdfjsLib, pdfjsWorker]) => {
      pdfjsLib.GlobalWorkerOptions.workerSrc = pdfjsWorker.default;
      return pdfjsLib;
    });
  }
  return pdfjsLibPromise;
}

document.querySelector('.certificate-preview-close').addEventListener('click', () => certificateDialog.close());
certificateDialog.addEventListener('click', (event) => {
  if (event.target === certificateDialog) certificateDialog.close();
});
certificateDialog.addEventListener('close', () => {
  certificateRequestId++;
  certificateLoadingTask?.destroy();
  certificateLoadingTask = null;
  certificatePages.replaceChildren();
});

document.querySelectorAll('.certificate-row').forEach((link) => {
  link.addEventListener('click', async (event) => {
    event.preventDefault();
    const requestId = ++certificateRequestId;
    certificateTitle.textContent = link.querySelector('strong').textContent;
    certificatePages.replaceChildren();
    certificateDialog.showModal();

    if (link.href.toLowerCase().endsWith('.png')) {
      const image = document.createElement('img');
      image.src = link.href;
      image.alt = certificateTitle.textContent;
      certificatePages.append(image);
      return;
    }

    const loadingMessage = document.createElement('p');
    loadingMessage.textContent = 'Loading certificate…';
    certificatePages.append(loadingMessage);

    let loadingTask;
    try {
      const pdfjsLib = await loadPdfJs();
      if (requestId !== certificateRequestId) return;
      loadingTask = pdfjsLib.getDocument(link.href);
      certificateLoadingTask = loadingTask;
      const pdf = await loadingTask.promise;
      if (requestId !== certificateRequestId) return;

      certificatePages.replaceChildren();
      for (let pageNumber = 1; pageNumber <= pdf.numPages; pageNumber++) {
        const page = await pdf.getPage(pageNumber);
        if (requestId !== certificateRequestId) return;
        const viewport = page.getViewport({ scale: 1.5 });
        const canvas = document.createElement('canvas');
        const context = canvas.getContext('2d');
        canvas.width = viewport.width;
        canvas.height = viewport.height;
        canvas.setAttribute('role', 'img');
        canvas.setAttribute('aria-label', `${certificateTitle.textContent}, page ${pageNumber}`);
        certificatePages.append(canvas);
        await page.render({ canvasContext: context, viewport }).promise;
      }
    } catch (error) {
      if (certificateDialog.open && requestId === certificateRequestId) {
        certificatePages.replaceChildren();
        const errorMessage = document.createElement('p');
        errorMessage.textContent = 'This certificate could not be displayed. Please try again later.';
        certificatePages.append(errorMessage);
        console.error('Unable to render certificate:', error);
      }
    } finally {
      if (certificateLoadingTask === loadingTask) certificateLoadingTask = null;
    }
  });
});

// Three.js interactive hero sculpture
const canvas = document.querySelector('#hero-canvas');
const scene = new THREE.Scene();
const camera = new THREE.PerspectiveCamera(42, 1, 0.1, 100);
camera.position.set(0, 0, 8);
const renderer = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: true });
renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
renderer.outputColorSpace = THREE.SRGBColorSpace;

scene.add(new THREE.AmbientLight(0xffffff, 1.5));
const keyLight = new THREE.PointLight(0x9d7bff, 32, 30);
keyLight.position.set(3, 3, 5);
scene.add(keyLight);
const blueLight = new THREE.PointLight(0x42d9ff, 18, 25);
blueLight.position.set(-4, -2, 3);
scene.add(blueLight);

const sculpture = new THREE.Group();
scene.add(sculpture);
const coreGeometry = new THREE.IcosahedronGeometry(1.22, 2);
const coreMaterial = new THREE.MeshPhysicalMaterial({
  color: 0x8b70ff, metalness: 0.72, roughness: 0.19,
  transmission: 0.08, thickness: 1.2, clearcoat: 1, clearcoatRoughness: 0.12,
  wireframe: false
});
const core = new THREE.Mesh(coreGeometry, coreMaterial);
sculpture.add(core);

const wire = new THREE.Mesh(
  new THREE.IcosahedronGeometry(1.48, 1),
  new THREE.MeshBasicMaterial({ color: 0x9e8aff, wireframe: true, transparent: true, opacity: 0.42 })
);
sculpture.add(wire);

const ringMaterial = new THREE.MeshBasicMaterial({ color: 0x62dfff, transparent: true, opacity: 0.75 });
const ring = new THREE.Mesh(new THREE.TorusGeometry(2.05, 0.009, 12, 180), ringMaterial);
ring.rotation.set(1.1, 0.2, 0.35);
sculpture.add(ring);
const ring2 = new THREE.Mesh(new THREE.TorusGeometry(2.32, 0.006, 8, 180), new THREE.MeshBasicMaterial({ color: 0x9e80ff, transparent: true, opacity: 0.55 }));
ring2.rotation.set(0.25, 1.1, 0.7);
sculpture.add(ring2);

// Fine floating particles
const particleCount = 950;
const positions = new Float32Array(particleCount * 3);
for (let i = 0; i < particleCount; i++) {
  positions[i * 3] = (Math.random() - 0.5) * 12;
  positions[i * 3 + 1] = (Math.random() - 0.5) * 9;
  positions[i * 3 + 2] = (Math.random() - 0.5) * 7;
}
const particleGeometry = new THREE.BufferGeometry();
particleGeometry.setAttribute('position', new THREE.BufferAttribute(positions, 3));
const particles = new THREE.Points(particleGeometry, new THREE.PointsMaterial({
  color: 0xb8aaff, size: 0.012, transparent: true, opacity: 0.7
}));
scene.add(particles);

let pointerX = 0, pointerY = 0;
window.addEventListener('pointermove', (event) => {
  pointerX = (event.clientX / window.innerWidth - 0.5) * 2;
  pointerY = (event.clientY / window.innerHeight - 0.5) * 2;
});

function resize() {
  const width = canvas.clientWidth || window.innerWidth;
  const height = canvas.clientHeight || window.innerHeight;
  camera.aspect = width / height;
  camera.updateProjectionMatrix();
  renderer.setSize(width, height, false);
}
window.addEventListener('resize', resize);
resize();

const clock = new THREE.Clock();
function animate() {
  const t = clock.getElapsedTime();
  core.rotation.x = t * 0.12 + pointerY * 0.12;
  core.rotation.y = t * 0.2 + pointerX * 0.16;
  wire.rotation.x = -t * 0.09;
  wire.rotation.y = t * 0.13;
  ring.rotation.z += 0.0009;
  ring2.rotation.x += 0.0005;
  sculpture.position.y = Math.sin(t * 0.7) * 0.12;
  sculpture.rotation.y += (pointerX * 0.18 - sculpture.rotation.y) * 0.025;
  sculpture.rotation.x += (-pointerY * 0.12 - sculpture.rotation.x) * 0.025;
  particles.rotation.y = t * 0.012;
  renderer.render(scene, camera);
  requestAnimationFrame(animate);
}
animate();

// Intro and scroll reveal animations
gsap.from('.hero-content > *', { y: 34, opacity: 0, duration: 1, stagger: 0.13, ease: 'power3.out', delay: 0.15 });
gsap.from('.hero-side-note', { opacity: 0, x: 20, duration: 1.2, delay: 0.8 });
gsap.utils.toArray('.section:not(.hero) .section-label, .section:not(.hero) h2, .about-copy, .skill-card, .timeline-item, .project-card, .certificate-row').forEach((element) => {
  gsap.from(element, {
    y: 35, opacity: 0, duration: 0.8, ease: 'power2.out',
    scrollTrigger: { trigger: element, start: 'top 88%', once: true }
  });
});

// Subtle custom cursor glow on desktop
const glow = document.querySelector('.cursor-glow');
window.addEventListener('pointermove', (event) => {
  glow.style.transform = `translate3d(${event.clientX - 150}px, ${event.clientY - 150}px, 0)`;
});
document.querySelector('#year').textContent = new Date().getFullYear();

// Respect reduced-motion settings
if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
  lenis.destroy();
  gsap.globalTimeline.timeScale(3);
}