// 3D Visualizer Component for Mathematical Modelling App
// Renders 3D Phase Space Attractors, Trajectories, and 3D Dynamic PDE Surfaces using Three.js

import React, { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { Play, Pause, RotateCcw, Maximize2, Compass, Layers } from 'lucide-react';

export default function Visualizer3D({
  model,
  simData,
  activeFrameIndex = 0,
  isPlaying = false,
  onTogglePlay,
  onReset
}) {
  const mountRef = useRef(null);
  const rendererRef = useRef(null);
  const sceneRef = useRef(null);
  const cameraRef = useRef(null);
  const animFrameRef = useRef(null);
  const trajectoryMeshRef = useRef(null);
  const particleProbeRef = useRef(null);
  const pdeSurfaceMeshRef = useRef(null);

  // Interaction controls state
  const isDraggingRef = useRef(false);
  const prevMouseRef = useRef({ x: 0, y: 0 });
  const cameraAngleRef = useRef({ theta: Math.PI / 4, phi: Math.PI / 4, radius: 45 });
  const [cameraMode, setCameraMode] = useState('iso'); // 'iso', 'top', 'front'

  // Determine if active model is a 2D PDE (Surface rendering) or Trajectory (Phase Space)
  const is2DPDE = model.category === 'pde2d';
  const is3DTrajectory = !is2DPDE;

  // Initialize Three.js Scene
  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    const width = container.clientWidth || 600;
    const height = container.clientHeight || 450;

    // Scene
    const scene = new THREE.Scene();
    scene.background = new THREE.Color(0x0a0f1d);
    sceneRef.current = scene;

    // Camera
    const camera = new THREE.PerspectiveCamera(45, width / height, 0.1, 1000);
    cameraRef.current = camera;
    updateCameraPosition(cameraAngleRef.current.theta, cameraAngleRef.current.phi, cameraAngleRef.current.radius);

    // Renderer
    const renderer = new THREE.WebGLRenderer({ antialias: true, preserveDrawingBuffer: true });
    renderer.setSize(width, height);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.shadowMap.enabled = true;
    container.innerHTML = '';
    container.appendChild(renderer.domElement);
    rendererRef.current = renderer;

    // Lighting
    const ambientLight = new THREE.AmbientLight(0xffffff, 0.85);
    scene.add(ambientLight);

    const dirLight1 = new THREE.DirectionalLight(0x38bdf8, 1.2);
    dirLight1.position.set(30, 50, 40);
    scene.add(dirLight1);

    const dirLight2 = new THREE.DirectionalLight(0xa855f7, 0.9);
    dirLight2.position.set(-30, -30, -20);
    scene.add(dirLight2);

    // 3D Grid Floor
    const grid = new THREE.GridHelper(50, 30, 0x38bdf8, 0x1e293b);
    grid.position.y = -12;
    scene.add(grid);

    // Coordinate Axes Helper
    const axes = new THREE.AxesHelper(15);
    axes.position.set(-15, -12, -15);
    scene.add(axes);

    // Particle tracer probe for 3D trajectory
    const probeGeo = new THREE.SphereGeometry(0.7, 24, 24);
    const probeMat = new THREE.MeshStandardMaterial({
      color: 0x38bdf8,
      emissive: 0x0284c7,
      emissiveIntensity: 0.9,
      roughness: 0.2
    });
    const probe = new THREE.Mesh(probeGeo, probeMat);
    probe.visible = false;
    scene.add(probe);
    particleProbeRef.current = probe;

    // Resize Handler
    const handleResize = () => {
      if (!container || !rendererRef.current || !cameraRef.current) return;
      const w = container.clientWidth;
      const h = container.clientHeight;
      cameraRef.current.aspect = w / h;
      cameraRef.current.updateProjectionMatrix();
      rendererRef.current.setSize(w, h);
    };
    window.addEventListener('resize', handleResize);

    // Render loop
    const animate = () => {
      animFrameRef.current = requestAnimationFrame(animate);
      if (rendererRef.current && sceneRef.current && cameraRef.current) {
        rendererRef.current.render(sceneRef.current, cameraRef.current);
      }
    };
    animate();

    return () => {
      window.removeEventListener('resize', handleResize);
      if (animFrameRef.current) cancelAnimationFrame(animFrameRef.current);
      if (rendererRef.current && rendererRef.current.domElement) {
        container.removeChild(rendererRef.current.domElement);
        rendererRef.current.dispose();
      }
    };
  }, []);

  // Update Camera Orbit based on angles
  const updateCameraPosition = (theta, phi, radius) => {
    if (!cameraRef.current) return;
    const x = radius * Math.sin(phi) * Math.cos(theta);
    const y = radius * Math.cos(phi);
    const z = radius * Math.sin(phi) * Math.sin(theta);
    cameraRef.current.position.set(x, y, z);
    cameraRef.current.lookAt(0, 0, 0);
  };

  // Preset Views
  const setPresetView = (view) => {
    setCameraMode(view);
    if (view === 'iso') {
      cameraAngleRef.current = { theta: Math.PI / 4, phi: Math.PI / 3.2, radius: 45 };
    } else if (view === 'top') {
      cameraAngleRef.current = { theta: 0.001, phi: 0.001, radius: 50 };
    } else if (view === 'front') {
      cameraAngleRef.current = { theta: Math.PI / 2, phi: Math.PI / 2, radius: 45 };
    } else if (view === 'side') {
      cameraAngleRef.current = { theta: 0, phi: Math.PI / 2, radius: 45 };
    }
    updateCameraPosition(cameraAngleRef.current.theta, cameraAngleRef.current.phi, cameraAngleRef.current.radius);
  };

  // Mouse Orbit Interaction Handlers
  const handleMouseDown = (e) => {
    isDraggingRef.current = true;
    prevMouseRef.current = { x: e.clientX, y: e.clientY };
  };

  const handleMouseMove = (e) => {
    if (!isDraggingRef.current) return;
    const deltaX = e.clientX - prevMouseRef.current.x;
    const deltaY = e.clientY - prevMouseRef.current.y;
    prevMouseRef.current = { x: e.clientX, y: e.clientY };

    cameraAngleRef.current.theta += deltaX * 0.01;
    cameraAngleRef.current.phi = Math.max(0.08, Math.min(Math.PI - 0.08, cameraAngleRef.current.phi - deltaY * 0.01));
    updateCameraPosition(cameraAngleRef.current.theta, cameraAngleRef.current.phi, cameraAngleRef.current.radius);
  };

  const handleMouseUp = () => {
    isDraggingRef.current = false;
  };

  const handleWheel = (e) => {
    e.preventDefault();
    cameraAngleRef.current.radius = Math.max(12, Math.min(120, cameraAngleRef.current.radius + e.deltaY * 0.04));
    updateCameraPosition(cameraAngleRef.current.theta, cameraAngleRef.current.phi, cameraAngleRef.current.radius);
  };

  // Re-build 3D Trajectory Mesh when model or simData changes
  useEffect(() => {
    if (!sceneRef.current || !simData) return;
    const scene = sceneRef.current;

    // Clean up previous trajectory mesh
    if (trajectoryMeshRef.current) {
      scene.remove(trajectoryMeshRef.current);
      trajectoryMeshRef.current.geometry.dispose();
      trajectoryMeshRef.current.material.dispose();
      trajectoryMeshRef.current = null;
    }

    if (is3DTrajectory && simData.timeSeries && simData.timeSeries.length > 1) {
      const series = simData.timeSeries;
      const vars = model.variables;

      // Extract 3D coordinates (x, y, z)
      let getX, getY, getZ;
      if (vars.length >= 3) {
        getX = (d) => d[vars[0].key];
        getY = (d) => d[vars[1].key];
        getZ = (d) => d[vars[2].key];
      } else if (vars.length === 2) {
        getX = (d) => d[vars[0].key];
        getY = (d) => d[vars[1].key];
        getZ = (d, i) => (i / series.length) * 30 - 15; // time on z-axis
      } else {
        getX = (d, i) => (i / series.length) * 36 - 18;
        getY = (d) => d[vars[0].key];
        getZ = (d, i) => Math.sin(i * 0.1) * 3;
      }

      // Compute bounding box for centering & normalisation
      let minX = Infinity, maxX = -Infinity;
      let minY = Infinity, maxY = -Infinity;
      let minZ = Infinity, maxZ = -Infinity;

      series.forEach((d, i) => {
        const x = getX(d, i);
        const y = getY(d, i);
        const z = getZ(d, i);
        if (isFinite(x)) { minX = Math.min(minX, x); maxX = Math.max(maxX, x); }
        if (isFinite(y)) { minY = Math.min(minY, y); maxY = Math.max(maxY, y); }
        if (isFinite(z)) { minZ = Math.min(minZ, z); maxZ = Math.max(maxZ, z); }
      });

      const spanX = Math.max(1e-4, maxX - minX);
      const spanY = Math.max(1e-4, maxY - minY);
      const spanZ = Math.max(1e-4, maxZ - minZ);
      const maxSpan = Math.max(spanX, spanY, spanZ);
      const scale = 30 / maxSpan;

      const centerX = (minX + maxX) / 2;
      const centerY = (minY + maxY) / 2;
      const centerZ = (minZ + maxZ) / 2;

      // Build 3D Curve points
      const points = [];
      const colors = [];
      const c1 = new THREE.Color(0x38bdf8); // sky-400
      const c2 = new THREE.Color(0xa855f7); // purple-500
      const c3 = new THREE.Color(0xec4899); // pink-500

      series.forEach((d, i) => {
        const x = (getX(d, i) - centerX) * scale;
        const y = (getY(d, i) - centerY) * scale;
        const z = (getZ(d, i) - centerZ) * scale;
        points.push(new THREE.Vector3(x, y, z));

        // Neon color gradient along trajectory
        const t = i / (series.length - 1);
        const col = t < 0.5 ? c1.clone().lerp(c2, t * 2) : c2.clone().lerp(c3, (t - 0.5) * 2);
        colors.push(col.r, col.g, col.b);
      });

      const geometry = new THREE.BufferGeometry().setFromPoints(points);
      geometry.setAttribute('color', new THREE.Float32BufferAttribute(colors, 3));

      const material = new THREE.LineBasicMaterial({
        vertexColors: true,
        linewidth: 2,
        transparent: true,
        opacity: 0.95
      });

      const lineMesh = new THREE.Line(geometry, material);
      lineMesh.userData = { points, seriesLength: points.length };
      scene.add(lineMesh);
      trajectoryMeshRef.current = lineMesh;

      if (particleProbeRef.current) {
        particleProbeRef.current.visible = true;
      }
    }
  }, [model, simData, is3DTrajectory]);

  // Re-build 2D Spatial PDE Surface Mesh
  useEffect(() => {
    if (!sceneRef.current || !simData || !is2DPDE) return;
    const scene = sceneRef.current;

    // Clean up previous PDE surface
    if (pdeSurfaceMeshRef.current) {
      scene.remove(pdeSurfaceMeshRef.current);
      pdeSurfaceMeshRef.current.geometry.dispose();
      pdeSurfaceMeshRef.current.material.dispose();
      pdeSurfaceMeshRef.current = null;
    }

    if (simData.frames && simData.frames.length > 0) {
      const N = simData.gridSize || 32;
      const planeGeo = new THREE.PlaneGeometry(30, 30, N - 1, N - 1);
      planeGeo.rotateX(-Math.PI / 2); // lie horizontal

      // Add vertex colors
      const count = planeGeo.attributes.position.count;
      planeGeo.setAttribute('color', new THREE.BufferAttribute(new Float32Array(count * 3), 3));

      const material = new THREE.MeshStandardMaterial({
        vertexColors: true,
        wireframe: false,
        roughness: 0.3,
        metalness: 0.2,
        side: THREE.DoubleSide
      });

      const surfaceMesh = new THREE.Mesh(planeGeo, material);
      scene.add(surfaceMesh);
      pdeSurfaceMeshRef.current = surfaceMesh;

      if (particleProbeRef.current) {
        particleProbeRef.current.visible = false;
      }
    }
  }, [model, simData, is2DPDE]);

  // Update animation frame (sync trajectory tracer or PDE surface deformation)
  useEffect(() => {
    if (!simData) return;

    if (is3DTrajectory && trajectoryMeshRef.current && particleProbeRef.current) {
      const points = trajectoryMeshRef.current.userData.points;
      if (points && points.length > 0) {
        const total = points.length;
        const idx = Math.min(total - 1, Math.max(0, Math.floor((activeFrameIndex / 100) * total)));
        const targetPos = points[idx];
        particleProbeRef.current.position.copy(targetPos);
      }
    } else if (is2DPDE && pdeSurfaceMeshRef.current && simData.frames) {
      const frames = simData.frames;
      const fIdx = Math.min(frames.length - 1, Math.max(0, Math.floor((activeFrameIndex / 100) * frames.length)));
      const frame = frames[fIdx];
      const mesh = pdeSurfaceMeshRef.current;
      const pos = mesh.geometry.attributes.position;
      const colors = mesh.geometry.attributes.color;
      const U = frame.U;
      const N = frame.gridSize || 32;

      // Find min/max for colormap
      let minU = Infinity, maxU = -Infinity;
      for (let i = 0; i < U.length; i++) {
        if (U[i] < minU) minU = U[i];
        if (U[i] > maxU) maxU = U[i];
      }
      const spanU = Math.max(1e-4, maxU - minU);

      // Color mapping function: Cyberpunk Heatmap
      const cCold = new THREE.Color(0x0f172a);
      const cMid = new THREE.Color(0x06b6d4);
      const cWarm = new THREE.Color(0xf59e0b);
      const cHot = new THREE.Color(0xef4444);

      for (let i = 0; i < N; i++) {
        for (let j = 0; j < N; j++) {
          const vIdx = i * N + j;
          const uVal = U[vIdx];
          const normU = Math.max(0, Math.min(1, (uVal - minU) / spanU));

          // Height displacement
          pos.setY(vIdx, (normU - 0.5) * 14);

          // Color gradient
          let col = new THREE.Color();
          if (normU < 0.33) {
            col.copy(cCold).lerp(cMid, normU * 3);
          } else if (normU < 0.66) {
            col.copy(cMid).lerp(cWarm, (normU - 0.33) * 3);
          } else {
            col.copy(cWarm).lerp(cHot, (normU - 0.66) * 3);
          }

          colors.setXYZ(vIdx, col.r, col.g, col.b);
        }
      }

      pos.needsUpdate = true;
      colors.needsUpdate = true;
      mesh.geometry.computeVertexNormals();
    }
  }, [activeFrameIndex, simData, is3DTrajectory, is2DPDE]);

  return (
    <div className="relative w-full h-[520px] rounded-2xl overflow-hidden border border-slate-700/60 bg-[#0a0f1d] shadow-2xl">
      {/* Three.js Canvas Container */}
      <div
        ref={mountRef}
        className="w-full h-full cursor-grab active:cursor-grabbing"
        onMouseDown={handleMouseDown}
        onMouseMove={handleMouseMove}
        onMouseUp={handleMouseUp}
        onMouseLeave={handleMouseUp}
        onWheel={handleWheel}
      />

      {/* Floating 3D Control Overlay */}
      <div className="absolute top-4 left-4 flex items-center gap-2 bg-slate-900/80 backdrop-blur-md px-3 py-1.5 rounded-xl border border-slate-700/70 text-xs text-slate-300">
        <Compass className="w-3.5 h-3.5 text-cyan-400 animate-spin-slow" />
        <span className="font-semibold text-white">3D WebGL Space</span>
        <span className="text-slate-500">|</span>
        <span>Drag to Orbit • Scroll to Zoom</span>
      </div>

      {/* Camera View Switcher */}
      <div className="absolute top-4 right-4 flex items-center gap-1.5 bg-slate-900/80 backdrop-blur-md p-1 rounded-xl border border-slate-700/70">
        <button
          onClick={() => setPresetView('iso')}
          className={`px-2.5 py-1 text-xs font-semibold rounded-lg transition-all ${
            cameraMode === 'iso' ? 'bg-cyan-500 text-slate-950 shadow-md' : 'text-slate-400 hover:text-white'
          }`}
        >
          Isometric
        </button>
        <button
          onClick={() => setPresetView('top')}
          className={`px-2.5 py-1 text-xs font-semibold rounded-lg transition-all ${
            cameraMode === 'top' ? 'bg-cyan-500 text-slate-950 shadow-md' : 'text-slate-400 hover:text-white'
          }`}
        >
          Top-Down
        </button>
        <button
          onClick={() => setPresetView('front')}
          className={`px-2.5 py-1 text-xs font-semibold rounded-lg transition-all ${
            cameraMode === 'front' ? 'bg-cyan-500 text-slate-950 shadow-md' : 'text-slate-400 hover:text-white'
          }`}
        >
          Front
        </button>
      </div>

      {/* Bottom Visualizer Legend & Info Pill */}
      <div className="absolute bottom-4 left-4 right-4 flex items-center justify-between pointer-events-none">
        <div className="flex items-center gap-2 bg-slate-900/85 backdrop-blur-md px-3.5 py-2 rounded-xl border border-slate-700/70 pointer-events-auto">
          <Layers className="w-4 h-4 text-purple-400" />
          <span className="text-xs font-medium text-slate-300">
            {is2DPDE ? '3D Dynamic Heightmap Surface • Discrete Laplacian ∇²' : '3D Phase Space Orbit • Gradient Trajectory Tracer'}
          </span>
        </div>

        {/* Quick Play/Pause & Reset Widget */}
        <div className="flex items-center gap-2 bg-slate-900/85 backdrop-blur-md px-2 py-1.5 rounded-xl border border-slate-700/70 pointer-events-auto">
          <button
            onClick={onTogglePlay}
            className="p-1.5 hover:bg-slate-800 text-cyan-400 rounded-lg transition-colors"
            title={isPlaying ? 'Pause' : 'Play'}
          >
            {isPlaying ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4" />}
          </button>
          <button
            onClick={onReset}
            className="p-1.5 hover:bg-slate-800 text-slate-400 hover:text-white rounded-lg transition-colors"
            title="Reset"
          >
            <RotateCcw className="w-4 h-4" />
          </button>
        </div>
      </div>
    </div>
  );
}
