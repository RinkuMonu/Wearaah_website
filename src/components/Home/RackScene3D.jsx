import React, { useEffect, useMemo, useRef, useState } from "react";
import { Canvas, useFrame } from "@react-three/fiber";
import { ContactShadows, Html } from "@react-three/drei";
import * as THREE from "three";

// Cache processed textures so switching slides never re-processes the same PNG
const PROCESSED_TEXTURE_CACHE = new Map();

/**
 * Loads a transparent garment PNG, trims unnecessary transparent padding
 * while preserving the complete garment, and cleans up faint white edge halos.
 */
function loadCleanedGarmentAsset(url) {
  if (PROCESSED_TEXTURE_CACHE.has(url)) {
    return PROCESSED_TEXTURE_CACHE.get(url);
  }

  const promise = new Promise((resolve, reject) => {
    const img = new Image();
    img.crossOrigin = "anonymous";
    img.onload = () => {
      try {
        const maxDim = 1024;
        const scale = Math.min(1, maxDim / Math.max(img.naturalWidth, img.naturalHeight));
        const w = Math.max(1, Math.round(img.naturalWidth * scale));
        const h = Math.max(1, Math.round(img.naturalHeight * scale));

        const srcCanvas = document.createElement("canvas");
        srcCanvas.width = w;
        srcCanvas.height = h;
        const srcCtx = srcCanvas.getContext("2d", { willReadFrequently: true });
        srcCtx.drawImage(img, 0, 0, w, h);

        const imgData = srcCtx.getImageData(0, 0, w, h);
        const data = imgData.data;

        let minX = w;
        let minY = h;
        let maxX = 0;
        let maxY = 0;

        // 1. Find tight bounding box and defringe white semi-transparent edge halos
        for (let y = 0; y < h; y++) {
          for (let x = 0; x < w; x++) {
            const idx = (y * w + x) * 4;
            const r = data[idx];
            const g = data[idx + 1];
            const b = data[idx + 2];
            let a = data[idx + 3];

            if (a > 0 && a < 235) {
              // Attenuate bright white halo pixels on semi-transparent edges
              const lum = (r + g + b) / 3;
              if (lum > 205) {
                const factor = a / 255;
                a = Math.max(0, Math.round(a * factor * 0.45));
                data[idx + 3] = a;
              }
            }

            if (a > 14) {
              if (x < minX) minX = x;
              if (x > maxX) maxX = x;
              if (y < minY) minY = y;
              if (y > maxY) maxY = y;
            }
          }
        }

        if (maxX <= minX || maxY <= minY) {
          minX = 0;
          minY = 0;
          maxX = w - 1;
          maxY = h - 1;
        }

        srcCtx.putImageData(imgData, 0, 0);

        // Small 2px safety margin so no garment edge is clipped
        const pad = 2;
        const sx = Math.max(0, minX - pad);
        const sy = Math.max(0, minY - pad);
        const sw = Math.min(w - sx, maxX - minX + 1 + pad * 2);
        const sh = Math.min(h - sy, maxY - minY + 1 + pad * 2);

        const outCanvas = document.createElement("canvas");
        outCanvas.width = sw;
        outCanvas.height = sh;
        const outCtx = outCanvas.getContext("2d");
        outCtx.drawImage(srcCanvas, sx, sy, sw, sh, 0, 0, sw, sh);

        // Build compact alpha mask for accurate non-transparent pointer raycasting
        const maskW = Math.min(128, sw);
        const maskH = Math.min(128, sh);
        const maskCanvas = document.createElement("canvas");
        maskCanvas.width = maskW;
        maskCanvas.height = maskH;
        const maskCtx = maskCanvas.getContext("2d", { willReadFrequently: true });
        maskCtx.drawImage(outCanvas, 0, 0, maskW, maskH);
        const maskPixels = maskCtx.getImageData(0, 0, maskW, maskH).data;
        const alphaMask = new Uint8Array(maskW * maskH);
        for (let i = 0; i < maskW * maskH; i++) {
          alphaMask[i] = maskPixels[i * 4 + 3];
        }

        const texture = new THREE.CanvasTexture(outCanvas);
        texture.colorSpace = THREE.SRGBColorSpace;
        texture.anisotropy = 4;
        texture.needsUpdate = true;

        resolve({
          texture,
          aspect: sw / sh,
          alphaMask,
          maskW,
          maskH,
        });
      } catch (err) {
        reject(err);
      }
    };
    img.onerror = reject;
    img.src = url;
  });

  PROCESSED_TEXTURE_CACHE.set(url, promise);
  return promise;
}

export function preloadRackAssets(urls = []) {
  urls.forEach((url) => {
    if (url) {
      loadCleanedGarmentAsset(url).catch(() => {});
    }
  });
}

function usePrefersReducedMotion() {
  const [reduced, setReduced] = useState(() =>
    typeof window !== "undefined" && window.matchMedia
      ? window.matchMedia("(prefers-reduced-motion: reduce)").matches
      : false
  );

  useEffect(() => {
    if (typeof window === "undefined" || !window.matchMedia) return undefined;
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    const onChange = (e) => setReduced(e.matches);
    mq.addEventListener("change", onChange);
    return () => mq.removeEventListener("change", onChange);
  }, []);

  return reduced;
}

function getBoutiqueSlotTransform(index, hoveredIndex) {
  // Resting state (no garment hovered): all 3 garments tucked side-by-side in the center, angled sideways
  if (hoveredIndex === null || hoveredIndex === undefined) {
    const restX = (index - 1) * 0.28; // -0.28, 0, +0.28
    return {
      x: restX,
      z: 0.0,
      rotY: 1.06,
      scale: 0.94,
      isOpen: false,
    };
  }

  // Selected/hovered garment opens front-facing; remaining garments slide aside & stay angled
  if (index === hoveredIndex) {
    const openX = hoveredIndex === 0 ? -0.52 : hoveredIndex === 2 ? 0.52 : 0.0;
    return {
      x: openX,
      z: 0.24,
      rotY: 0.0,
      scale: 1.1,
      isOpen: true,
    };
  }

  if (hoveredIndex === 0) {
    // Garment 0 open on left; 1 and 2 slide right
    return {
      x: index === 1 ? 0.56 : 0.82,
      z: -0.08,
      rotY: -1.06,
      scale: 0.9,
      isOpen: false,
    };
  }

  if (hoveredIndex === 2) {
    // Garment 2 open on right; 0 and 1 slide left
    return {
      x: index === 0 ? -0.82 : -0.56,
      z: -0.08,
      rotY: 1.06,
      scale: 0.9,
      isOpen: false,
    };
  }

  // hoveredIndex === 1 (middle garment open; 0 on left, 2 on right)
  return {
    x: index === 0 ? -0.82 : 0.82,
    z: -0.08,
    rotY: index === 0 ? 1.06 : -1.06,
    scale: 0.9,
    isOpen: false,
  };
}

function HangerAndGarment({
  item,
  index,
  hoveredIndex,
  onHover,
  onSelect,
  prefersReducedMotion,
}) {
  const pivotRef = useRef(null);
  const garmentGroupRef = useRef(null);
  const garmentMeshRef = useRef(null);
  const swingEnergyRef = useRef(0);
  const wasOpenRef = useRef(false);
  const initializedRef = useRef(false);
  const [asset, setAsset] = useState(null);

  const isTrouser = item.hangerType === "trouser";
  const { x: targetX, z: targetZ, rotY: targetRotY, scale: targetScale, isOpen } =
    getBoutiqueSlotTransform(index, hoveredIndex);

  // Sculpted ergonomic walnut shoulder-hanger curve for shirts
  const shoulderArchGeometry = useMemo(() => {
    const curve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(-0.36, -0.115, -0.014),
      new THREE.Vector3(-0.22, -0.048, -0.006),
      new THREE.Vector3(-0.08, -0.014, 0.0),
      new THREE.Vector3(0.0, -0.006, 0.004),
      new THREE.Vector3(0.08, -0.014, 0.0),
      new THREE.Vector3(0.22, -0.048, -0.006),
      new THREE.Vector3(0.36, -0.115, -0.014),
    ]);
    return new THREE.TubeGeometry(curve, 32, 0.019, 12, false);
  }, []);

  useEffect(() => {
    return () => {
      shoulderArchGeometry.dispose();
    };
  }, [shoulderArchGeometry]);

  useEffect(() => {
    let active = true;
    loadCleanedGarmentAsset(item.rackImage)
      .then((res) => {
        if (active) setAsset(res);
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, [item.rackImage]);

  // Alpha-aware raycast so transparent corners of one garment never block pointer detection on garments behind it
  useEffect(() => {
    const mesh = garmentMeshRef.current;
    if (!mesh || !asset?.alphaMask) return undefined;

    const { alphaMask, maskW, maskH } = asset;
    const baseRaycast = THREE.Mesh.prototype.raycast;

    mesh.raycast = function alphaFilteredRaycast(raycaster, intersects) {
      const hits = [];
      baseRaycast.call(this, raycaster, hits);
      for (let i = 0; i < hits.length; i++) {
        const hit = hits[i];
        if (!hit.uv) {
          intersects.push(hit);
          continue;
        }
        const px = Math.min(maskW - 1, Math.max(0, Math.floor(hit.uv.x * maskW)));
        const py = Math.min(maskH - 1, Math.max(0, Math.floor((1 - hit.uv.y) * maskH)));
        if (alphaMask[py * maskW + px] > 28) {
          intersects.push(hit);
        }
      }
    };

    return () => {
      mesh.raycast = baseRaycast;
    };
  }, [asset]);

  useFrame((state, delta) => {
    const pivot = pivotRef.current;
    const g = garmentGroupRef.current;
    if (!pivot) return;

    // Set initial transform once on mount without reactive JSX overrides
    if (!initializedRef.current) {
      pivot.position.set(targetX, 1.02, targetZ);
      pivot.rotation.set(0, targetRotY, 0);
      pivot.scale.set(targetScale, targetScale, targetScale);
      initializedRef.current = true;
    }

    // Trigger subtle natural impulse when open state changes
    if (wasOpenRef.current !== isOpen) {
      wasOpenRef.current = isOpen;
      if (!prefersReducedMotion) {
        swingEnergyRef.current = isOpen ? 0.024 : 0.015;
      }
    }

    const step = Math.min(delta, 0.05);
    if (prefersReducedMotion) {
      pivot.position.set(targetX, 1.02, targetZ);
      pivot.rotation.set(0, targetRotY, 0);
      pivot.scale.set(targetScale, targetScale, targetScale);
      if (g) g.rotation.set(0, 0, 0);
      return;
    }

    // Smooth spring-like damping for Hookline-style slide-out, rotation toward camera, and scale
    const posLambda = isOpen ? 7.2 : 5.8;
    const rotLambda = isOpen ? 6.8 : 5.4;
    const scaleLambda = isOpen ? 7.5 : 5.8;

    pivot.position.x = THREE.MathUtils.damp(pivot.position.x, targetX, posLambda, step);
    pivot.position.y = 1.02;
    pivot.position.z = THREE.MathUtils.damp(pivot.position.z, targetZ, posLambda, step);
    pivot.rotation.y = THREE.MathUtils.damp(pivot.rotation.y, targetRotY, rotLambda, step);

    const nextScale = THREE.MathUtils.damp(pivot.scale.x, targetScale, scaleLambda, step);
    pivot.scale.set(nextScale, nextScale, nextScale);

    if (g) {
      const t = state.clock.elapsedTime;
      swingEnergyRef.current = THREE.MathUtils.damp(swingEnergyRef.current, 0, 3.2, step);
      const phase = index * 1.45;
      const continuousSwayZ = Math.sin(t * 1.05 + phase) * 0.005;
      const impulseSwayZ = Math.sin(t * 2.4 + phase) * swingEnergyRef.current;
      g.rotation.z = continuousSwayZ + impulseSwayZ;
      g.rotation.x = Math.sin(t * 0.8 + phase * 0.7) * 0.009;
      g.rotation.y = Math.sin(t * 0.65 + phase * 0.9) * 0.011;
    }
  });

  const garmentHeight = isTrouser ? 1.54 : 1.48;
  const garmentWidth = asset ? garmentHeight * asset.aspect : isTrouser ? 0.92 : 1.15;
  // Shirts rest with collar rising slightly over the contoured shoulder arch; jeans sit clamped inside the trouser clips
  const garmentOffsetY = isTrouser ? -garmentHeight / 2 - 0.042 : -garmentHeight / 2 + 0.032;

  return (
    <group ref={pivotRef}>
      {/* Brushed Metallic Hook connected to horizontal rack rod */}
      <mesh position={[0, 0.015, 0]} rotation={[0, 0, Math.PI * 0.08]} castShadow>
        <torusGeometry args={[0.044, 0.008, 12, 24, Math.PI * 1.4]} />
        <meshStandardMaterial color="#b4b7be" metalness={0.9} roughness={0.2} />
      </mesh>
      <mesh position={[0, -0.04, 0]}>
        <cylinderGeometry args={[0.008, 0.008, 0.075, 12]} />
        <meshStandardMaterial color="#b4b7be" metalness={0.9} roughness={0.2} />
      </mesh>

      <group ref={garmentGroupRef} position={[0, -0.07, 0]}>
        {isTrouser ? (
          <>
            {/* Realistic Trouser Hanger: Contoured Walnut Bar + Chrome End Caps + Dual Clamp Clips */}
            <mesh position={[0, -0.012, 0]} rotation={[0, 0, Math.PI / 2]} castShadow>
              <cylinderGeometry args={[0.015, 0.015, 0.54, 18]} />
              <meshStandardMaterial color="#543723" roughness={0.44} metalness={0.06} />
            </mesh>
            {/* Chrome End Caps */}
            <mesh position={[-0.275, -0.012, 0]} castShadow>
              <sphereGeometry args={[0.018, 12, 12]} />
              <meshStandardMaterial color="#c2c6ce" metalness={0.9} roughness={0.2} />
            </mesh>
            <mesh position={[0.275, -0.012, 0]} castShadow>
              <sphereGeometry args={[0.018, 12, 12]} />
              <meshStandardMaterial color="#c2c6ce" metalness={0.9} roughness={0.2} />
            </mesh>
            {/* Center Brass/Wood Neck Collar */}
            <mesh position={[0, -0.002, 0]} castShadow>
              <cylinderGeometry args={[0.02, 0.02, 0.034, 14]} />
              <meshStandardMaterial color="#543723" roughness={0.45} />
            </mesh>
            {/* Left & Right Spring-Loaded Waistband Clips gripping the jeans */}
            {[-0.165, 0.165].map((clipX) => (
              <group key={clipX} position={[clipX, -0.036, 0.004]}>
                {/* Top Clip Ring/Collar around bar */}
                <mesh position={[0, 0.024, -0.004]} rotation={[0, 0, Math.PI / 2]}>
                  <cylinderGeometry args={[0.02, 0.02, 0.028, 14]} />
                  <meshStandardMaterial color="#b8bcc4" metalness={0.88} roughness={0.22} />
                </mesh>
                {/* Metal Spring Stem */}
                <mesh position={[0, 0.008, 0]} castShadow>
                  <boxGeometry args={[0.026, 0.026, 0.018]} />
                  <meshStandardMaterial color="#c0c4cc" metalness={0.88} roughness={0.22} />
                </mesh>
                {/* Front Clamp Jaw (visibly grips front of waistband) */}
                <mesh position={[0, -0.018, 0.009]} castShadow>
                  <boxGeometry args={[0.036, 0.034, 0.01]} />
                  <meshStandardMaterial color="#b4b8c0" metalness={0.9} roughness={0.2} />
                </mesh>
                {/* Rubber Grip Pad */}
                <mesh position={[0, -0.026, 0.005]}>
                  <boxGeometry args={[0.038, 0.014, 0.018]} />
                  <meshStandardMaterial color="#1f2124" roughness={0.65} />
                </mesh>
                {/* Back Clamp Jaw */}
                <mesh position={[0, -0.018, -0.006]}>
                  <boxGeometry args={[0.036, 0.034, 0.008]} />
                  <meshStandardMaterial color="#9ea3ac" metalness={0.85} roughness={0.25} />
                </mesh>
              </group>
            ))}
          </>
        ) : (
          <>
            {/* Sculpted Ergonomic Walnut Shoulder Hanger */}
            <mesh geometry={shoulderArchGeometry} castShadow>
              <meshStandardMaterial color="#543723" roughness={0.45} metalness={0.05} />
            </mesh>
            {/* Rounded Shoulder End Tips */}
            <mesh position={[-0.36, -0.115, -0.014]} castShadow>
              <sphereGeometry args={[0.02, 12, 12]} />
              <meshStandardMaterial color="#543723" roughness={0.45} />
            </mesh>
            <mesh position={[0.36, -0.115, -0.014]} castShadow>
              <sphereGeometry args={[0.02, 12, 12]} />
              <meshStandardMaterial color="#543723" roughness={0.45} />
            </mesh>
            {/* Center Neck Block */}
            <mesh position={[0, 0.0, 0.0]} castShadow>
              <cylinderGeometry args={[0.023, 0.025, 0.038, 16]} />
              <meshStandardMaterial color="#543723" roughness={0.45} />
            </mesh>
          </>
        )}

        {/* Real Transparent Wearaah Garment Asset with Alpha-Filtered Pointer Detection */}
        {asset && (
          <mesh
            ref={garmentMeshRef}
            position={[0, garmentOffsetY, 0.005]}
            castShadow
            onPointerOver={(e) => {
              e.stopPropagation();
              document.body.style.cursor = "pointer";
              onHover();
            }}
            onClick={(e) => {
              e.stopPropagation();
              onSelect();
            }}
          >
            <planeGeometry args={[garmentWidth, garmentHeight]} />
            <meshStandardMaterial
              map={asset.texture}
              transparent
              alphaTest={0.25}
              side={THREE.DoubleSide}
              roughness={0.92}
              metalness={0}
              emissive="#ffffff"
              emissiveIntensity={isOpen ? 0.04 : 0}
            />
          </mesh>
        )}

        {isOpen && (
          <Html
            position={[0, -garmentHeight - 0.08, 0.06]}
            center
            distanceFactor={4.8}
            style={{ pointerEvents: "none" }}
          >
            <div className="whitespace-nowrap rounded-full bg-black/85 px-3 py-1 text-[10px] font-medium uppercase tracking-widest text-white shadow-sm">
              {item.label}
            </div>
          </Html>
        )}
      </group>
    </group>
  );
}

function BoutiqueShowroomRod({ onBackgroundHover }) {
  return (
    <group>
      {/* Main Horizontal Metallic Rod */}
      <mesh position={[0, 1.02, 0.02]} rotation={[0, 0, Math.PI / 2]} castShadow>
        <cylinderGeometry args={[0.022, 0.022, 4.4, 24]} />
        <meshStandardMaterial color="#c8cbd2" metalness={0.9} roughness={0.22} />
      </mesh>
      {/* Left & Right Ceiling Suspension Rods */}
      <mesh position={[-2.05, 1.48, 0.02]}>
        <cylinderGeometry args={[0.012, 0.012, 0.92, 16]} />
        <meshStandardMaterial color="#b8bcc4" metalness={0.88} roughness={0.24} />
      </mesh>
      <mesh position={[2.05, 1.48, 0.02]}>
        <cylinderGeometry args={[0.012, 0.012, 0.92, 16]} />
        <meshStandardMaterial color="#b8bcc4" metalness={0.88} roughness={0.24} />
      </mesh>
      {/* End Caps */}
      <mesh position={[-2.2, 1.02, 0.02]}>
        <sphereGeometry args={[0.03, 16, 16]} />
        <meshStandardMaterial color="#d2d5dc" metalness={0.92} roughness={0.18} />
      </mesh>
      <mesh position={[2.2, 1.02, 0.02]}>
        <sphereGeometry args={[0.03, 16, 16]} />
        <meshStandardMaterial color="#d2d5dc" metalness={0.92} roughness={0.18} />
      </mesh>

      {/* Warm Ivory Backdrop Wall catching soft garment shadows & resetting hover on empty space */}
      <mesh
        position={[0, 0, -0.75]}
        receiveShadow
        onPointerOver={() => {
          document.body.style.cursor = "auto";
          onBackgroundHover?.();
        }}
      >
        <planeGeometry args={[12, 6]} />
        <meshStandardMaterial color="#f5f0e6" roughness={0.95} metalness={0} />
      </mesh>
    </group>
  );
}

export default function RackScene3D({
  items,
  hoveredIndex,
  onHoverIndex,
  onSelectIndex,
}) {
  const prefersReducedMotion = usePrefersReducedMotion();

  useEffect(() => {
    return () => {
      document.body.style.cursor = "auto";
    };
  }, []);

  return (
    <div
      className="h-full w-full"
      onPointerLeave={() => {
        document.body.style.cursor = "auto";
        onHoverIndex(null);
      }}
    >
      <Canvas
        shadows
        dpr={[1, 1.75]}
        camera={{ position: [0, 0.06, 3.65], fov: 38 }}
        gl={{ antialias: true, alpha: true, powerPreference: "high-performance" }}
        onPointerMissed={() => onHoverIndex(null)}
      >
        <color attach="background" args={["#f5f0e6"]} />
        <ambientLight intensity={1.3} />
        <directionalLight
          position={[2.5, 3.6, 4.2]}
          intensity={1.1}
          castShadow
          shadow-mapSize-width={1024}
          shadow-mapSize-height={1024}
        />
        <directionalLight position={[-2.8, 2.2, 2.5]} intensity={0.45} color="#fff7ed" />

        <group position={[0, 0.05, 0]}>
          <BoutiqueShowroomRod onBackgroundHover={() => onHoverIndex(null)} />
          {items.map((item, idx) => (
            <HangerAndGarment
              key={`${item.product.id}-${item.rackImage}`}
              item={item}
              index={idx}
              hoveredIndex={hoveredIndex}
              onHover={() => onHoverIndex(idx)}
              onSelect={() => onSelectIndex(idx)}
              prefersReducedMotion={prefersReducedMotion}
            />
          ))}
        </group>

        <ContactShadows
          position={[0, -1.16, 0]}
          opacity={0.24}
          scale={7}
          blur={2.4}
          far={2.4}
        />
      </Canvas>
    </div>
  );
}
