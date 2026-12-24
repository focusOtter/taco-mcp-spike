"use client";

import { useEffect, useRef } from "react";
import * as THREE from "three";

// A stylized low-poly taco truck built from Three.js primitives:
// cream cargo body with a chili stripe, marigold cab, striped awning,
// a slowly swaying taco roof sign, and twinkling string lights.
// Gentle turntable sway + pointer parallax. No external assets.

function stripedTexture(): THREE.Texture {
  const c = document.createElement("canvas");
  c.width = 256;
  c.height = 64;
  const ctx = c.getContext("2d")!;
  const stripes = ["#d9481c", "#fff3dc", "#d9481c", "#fff3dc", "#d9481c", "#fff3dc", "#d9481c", "#fff3dc"];
  const w = c.width / stripes.length;
  stripes.forEach((s, i) => {
    ctx.fillStyle = s;
    ctx.fillRect(i * w, 0, w, c.height);
  });
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

export default function TruckScene() {
  const mountRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const mount = mountRef.current;
    if (!mount) return;

    const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    mount.appendChild(renderer.domElement);
    renderer.domElement.className = "truck-canvas";

    const scene = new THREE.Scene();
    scene.fog = new THREE.Fog(0xffd9a0, 16, 30);

    const camera = new THREE.PerspectiveCamera(38, 1, 0.1, 100);
    camera.position.set(7.2, 3.6, 8.6);

    const hemi = new THREE.HemisphereLight(0xffe9c4, 0x9a6136, 1.05);
    scene.add(hemi);
    const sun = new THREE.DirectionalLight(0xffd9a0, 2.0);
    sun.position.set(6, 9, 5);
    sun.castShadow = true;
    sun.shadow.mapSize.set(2048, 2048);
    sun.shadow.camera.left = -8;
    sun.shadow.camera.right = 8;
    sun.shadow.camera.top = 8;
    sun.shadow.camera.bottom = -8;
    sun.shadow.radius = 4;
    scene.add(sun);
    const rim = new THREE.DirectionalLight(0xff9d6b, 0.7);
    rim.position.set(-7, 4, -6);
    scene.add(rim);

    const mat = (color: number, rough = 0.65, metal = 0.0) =>
      new THREE.MeshStandardMaterial({ color, roughness: rough, metalness: metal });
    const cream = mat(0xfff3dc, 0.55);
    const chili = mat(0xd9481c, 0.5);
    const marigold = mat(0xf5a301, 0.45);
    const inkMat = mat(0x2b1a12, 0.4, 0.2);
    const wood = mat(0xb07b4f, 0.8);
    const tire = mat(0x26221f, 0.9);
    const chrome = mat(0xd9d4c5, 0.25, 0.8);

    // ground disc
    const ground = new THREE.Mesh(
      new THREE.CircleGeometry(9.5, 48),
      mat(0xf0cd97, 1),
    );
    ground.rotation.x = -Math.PI / 2;
    ground.receiveShadow = true;
    scene.add(ground);
    const ring = new THREE.Mesh(new THREE.RingGeometry(9.5, 9.75, 48), mat(0xd9481c, 1));
    ring.rotation.x = -Math.PI / 2;
    ring.position.y = 0.001;
    scene.add(ring);

    const truck = new THREE.Group();
    scene.add(truck);
    const add = (mesh: THREE.Mesh, x: number, y: number, z: number, parent: THREE.Object3D = truck) => {
      mesh.position.set(x, y, z);
      mesh.castShadow = true;
      mesh.receiveShadow = true;
      parent.add(mesh);
      return mesh;
    };

    // cargo body + stripe
    add(new THREE.Mesh(new THREE.BoxGeometry(3.7, 1.9, 1.85), cream), -0.7, 1.62, 0);
    add(new THREE.Mesh(new THREE.BoxGeometry(3.74, 0.3, 1.89), chili), -0.7, 1.06, 0);
    add(new THREE.Mesh(new THREE.BoxGeometry(3.74, 0.14, 1.89), marigold), -0.7, 2.5, 0);
    // serving window + counter
    add(new THREE.Mesh(new THREE.BoxGeometry(1.8, 0.85, 0.08), inkMat), -1.15, 1.86, 0.94);
    add(new THREE.Mesh(new THREE.BoxGeometry(1.95, 0.09, 0.42), wood), -1.15, 1.38, 1.1);
    // menu board on the body
    add(new THREE.Mesh(new THREE.BoxGeometry(0.85, 0.85, 0.06), wood), 0.55, 1.8, 0.94);
    // awning (striped, tilted)
    const awning = add(
      new THREE.Mesh(new THREE.BoxGeometry(2.2, 0.06, 1.0), new THREE.MeshStandardMaterial({ map: stripedTexture(), roughness: 0.7 })),
      -1.15, 2.48, 1.25,
    );
    awning.rotation.x = -0.38;
    // cab
    add(new THREE.Mesh(new THREE.BoxGeometry(1.35, 1.3, 1.75), marigold), 1.95, 1.28, 0);
    add(new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.58, 1.45), inkMat), 2.64, 1.52, 0);
    add(new THREE.Mesh(new THREE.BoxGeometry(1.0, 0.5, 1.78), marigold), 2.35, 0.72, 0);
    add(new THREE.Mesh(new THREE.BoxGeometry(0.5, 0.18, 1.2), chrome), 2.85, 0.42, 0); // bumper
    // wheels
    const wheelGeo = new THREE.CylinderGeometry(0.44, 0.44, 0.3, 28);
    const hubGeo = new THREE.CylinderGeometry(0.19, 0.19, 0.32, 20);
    for (const [x, z] of [[-1.85, 0.95], [0.45, 0.95], [1.95, 0.95], [-1.85, -0.95], [0.45, -0.95], [1.95, -0.95]] as const) {
      const w = new THREE.Mesh(wheelGeo, tire);
      w.rotation.x = Math.PI / 2;
      add(w, x, 0.44, z);
      const h = new THREE.Mesh(hubGeo, chrome);
      h.rotation.x = Math.PI / 2;
      add(h, x, 0.44, z);
    }

    // taco roof sign
    const sign = new THREE.Group();
    sign.position.set(-0.7, 3.15, 0);
    truck.add(sign);
    const post = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.55, 0.1), inkMat);
    post.position.y = -0.28;
    sign.add(post);
    const shellMat = new THREE.MeshStandardMaterial({ color: 0xe8a33d, roughness: 0.6, side: THREE.DoubleSide });
    for (const dz of [-0.1, 0.1]) {
      const half = new THREE.Mesh(new THREE.CircleGeometry(0.62, 28, 0, Math.PI), shellMat);
      half.position.z = dz;
      half.castShadow = true;
      sign.add(half);
    }
    const fillingColors = [0x5c8a4d, 0xd9481c, 0x7fb069, 0xe4572e, 0x5c8a4d, 0xf5a301, 0x7fb069];
    fillingColors.forEach((c, i) => {
      const s = new THREE.Mesh(new THREE.SphereGeometry(0.13, 12, 12), mat(c, 0.7));
      s.position.set(-0.45 + i * 0.15, 0.05 + (i % 2) * 0.07, 0);
      s.castShadow = true;
      sign.add(s);
    });

    // string lights: pole + two sagging runs of bulbs
    const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.06, 3.1, 10), inkMat);
    pole.position.set(-4.4, 1.55, 1.6);
    pole.castShadow = true;
    scene.add(pole);
    const bulbMats: THREE.MeshStandardMaterial[] = [];
    const bulbGeo = new THREE.SphereGeometry(0.075, 10, 10);
    const lightRun = (from: THREE.Vector3, to: THREE.Vector3, sag: number) => {
      const n = 9;
      for (let i = 1; i < n; i++) {
        const t = i / n;
        const p = new THREE.Vector3().lerpVectors(from, to, t);
        p.y -= Math.sin(t * Math.PI) * sag;
        const m = new THREE.MeshStandardMaterial({ color: 0xffc46b, emissive: 0xffab2e, emissiveIntensity: 1.4, roughness: 0.4 });
        const b = new THREE.Mesh(bulbGeo, m);
        b.position.copy(p);
        scene.add(b);
        bulbMats.push(m);
      }
    };
    lightRun(new THREE.Vector3(-4.4, 3.05, 1.6), new THREE.Vector3(-2.2, 2.75, 0.95), 0.34);
    lightRun(new THREE.Vector3(-4.4, 3.05, 1.6), new THREE.Vector3(-3.4, 0.02, 3.4), 0.2);

    // a couple of crates + a chili pepper floater for charm
    add(new THREE.Mesh(new THREE.BoxGeometry(0.55, 0.55, 0.55), wood), -3.1, 0.28, 1.15, scene);
    add(new THREE.Mesh(new THREE.BoxGeometry(0.45, 0.45, 0.45), wood), -3.05, 0.78, 1.1, scene);
    const pepper = new THREE.Group();
    const pepperBody = new THREE.Mesh(new THREE.ConeGeometry(0.11, 0.5, 12), mat(0xd9481c, 0.35));
    pepperBody.rotation.z = 2.6;
    pepper.add(pepperBody);
    const stem = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.045, 0.18, 8), mat(0x5c8a4d, 0.6));
    stem.position.set(0.2, 0.14, 0);
    stem.rotation.z = -0.5;
    pepper.add(stem);
    pepper.position.set(3.4, 2.6, 1.4);
    scene.add(pepper);

    // pointer parallax
    const target = { x: 0, y: 0 };
    const onMove = (e: PointerEvent) => {
      const r = mount.getBoundingClientRect();
      target.x = ((e.clientX - r.left) / r.width - 0.5) * 2;
      target.y = ((e.clientY - r.top) / r.height - 0.5) * 2;
    };
    mount.addEventListener("pointermove", onMove);

    const resize = () => {
      const w = mount.clientWidth || 600;
      const h = mount.clientHeight || 400;
      renderer.setSize(w, h);
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
    };
    resize();
    const ro = new ResizeObserver(resize);
    ro.observe(mount);

    const clock = new THREE.Clock();
    let raf = 0;
    const tick = () => {
      const t = clock.getElapsedTime();
      truck.rotation.y = Math.sin(t * 0.24) * 0.22 - 0.15;
      truck.position.y = Math.sin(t * 1.5) * 0.028;
      sign.rotation.z = Math.sin(t * 0.9) * 0.07;
      sign.rotation.y = Math.sin(t * 0.5) * 0.3;
      pepper.rotation.y = t * 0.9;
      pepper.position.y = 2.6 + Math.sin(t * 1.8) * 0.14;
      bulbMats.forEach((m, i) => {
        m.emissiveIntensity = 1.25 + Math.sin(t * 3 + i * 0.9) * 0.55;
      });
      camera.position.x += (7.2 + target.x * 1.1 - camera.position.x) * 0.04;
      camera.position.y += (3.6 - target.y * 0.7 - camera.position.y) * 0.04;
      camera.lookAt(0, 1.35, 0);
      renderer.render(scene, camera);
      raf = requestAnimationFrame(tick);
    };
    tick();

    return () => {
      cancelAnimationFrame(raf);
      ro.disconnect();
      mount.removeEventListener("pointermove", onMove);
      renderer.dispose();
      renderer.domElement.remove();
      scene.traverse((o) => {
        if (o instanceof THREE.Mesh) {
          o.geometry.dispose();
          const m = o.material as THREE.Material | THREE.Material[];
          (Array.isArray(m) ? m : [m]).forEach((mm) => mm.dispose());
        }
      });
    };
  }, []);

  return <div ref={mountRef} style={{ position: "absolute", inset: 0 }} aria-label="A slowly swaying 3D taco truck" role="img" />;
}
