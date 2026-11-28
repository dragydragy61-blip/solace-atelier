import React, { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { RotateCcw } from 'lucide-react';
import { assetUrl } from '../config/site';
import { ENGINEERING_SPECS, SwatchId } from '../data/products';
import { triggerHaptic } from '../utils/haptics';

type HotspotId = 'monoblock-a' | 'monoblock-b' | 'pillows' | 'foam-core';

interface StudioColorView {
  id: SwatchId;
  name: string;
  hex: string;
  photo: string;
  alignedCad: boolean;
  lightBackdrop: boolean;
}

const STUDIO_COLOR_VIEWS: StudioColorView[] = [
  {
    id: 'graphite',
    name: 'Антрацитовый графит',
    hex: '#36383A',
    photo: assetUrl('media/graphite-studio.webp'),
    alignedCad: true,
    lightBackdrop: true,
  },
  {
    id: 'cognac',
    name: 'Терракотовый коньяк',
    hex: '#9E5231',
    photo: assetUrl('media/cognac-studio.webp'),
    alignedCad: true,
    lightBackdrop: true,
  },
  {
    id: 'moss',
    name: 'Лесной мох',
    hex: '#2B3B2C',
    photo: assetUrl('media/moss-room.webp'),
    alignedCad: true,
    lightBackdrop: false,
  },
  {
    id: 'champagne',
    name: 'Тёплый шампань',
    hex: '#E6DEC8',
    photo: assetUrl('media/champagne-room.webp'),
    alignedCad: true,
    lightBackdrop: true,
  },
  {
    id: 'sage',
    name: 'Изумрудный шалфей',
    hex: '#354A39',
    photo: assetUrl('media/sage-window.webp'),
    alignedCad: false,
    lightBackdrop: false,
  },
];

interface HotspotMeta {
  id: HotspotId;
  shortLabel: string;
  title: string;
  specLine: string;
  description: string;
  pin: { x: number; y: number };
  polygon?: string;
  seamLine?: string;
  pillowPoints?: Array<{ x: number; y: number }>;
  linkedBox: 'box1' | 'box2' | 'both';
}

const HOTSPOTS: HotspotMeta[] = [
  {
    id: 'monoblock-a',
    shortLabel: 'Моноблок А',
    title: 'Моноблок А — левый шезлонг',
    specLine: 'Коробка №1: 109 × 37 × 37 см',
    description:
      'Цельный пенный модуль без деревянного каркаса с коротким левым подлокотником у изголовья. Поставляется в вакуумной капсуле в первой коробке шириной 37 см.',
    pin: { x: 21, y: 56 },
    polygon: '3,48 22,41 35,36 49,42 40,48 40,61 21,68 3,61',
    linkedBox: 'box1',
  },
  {
    id: 'monoblock-b',
    shortLabel: 'Моноблок Б',
    title: 'Моноблок Б — правая глубокая секция',
    specLine: 'Коробка №2: 112 × 39 × 39 см',
    description:
      'Угловая и посадочная секция с широким правым подлокотником. Стыкуется с левым моноблоком плотно по геометрии основания без крепежа и металлических зацепов.',
    pin: { x: 65, y: 57 },
    polygon: '49,42 88,46 92,41 98,42 98,60 88,71 40,61 40,48',
    seamLine: '49,42 40,48 40,61',
    linkedBox: 'box2',
  },
  {
    id: 'pillows',
    shortLabel: 'Подушки (3 + 2)',
    title: 'Комплектация подушек — 3 приспинные и 2 боковые',
    specLine: 'Съёмные чехлы на скрытой молнии, Oeko-Tex Standard 100',
    description:
      'В базовый комплект входят 3 широкие подушки спинки и 2 боковые подушки у подлокотников. Все чехлы снимаются на скрытой молнии для бережного ухода.',
    pin: { x: 59, y: 35 },
    pillowPoints: [
      { x: 34, y: 35 },
      { x: 44, y: 33 },
      { x: 59, y: 35 },
      { x: 78, y: 37 },
      { x: 84, y: 44 },
    ],
    linkedBox: 'both',
  },
  {
    id: 'foam-core',
    shortLabel: 'Ядро HR ≥35 кг/м³',
    title: 'Монолитное ядро Powder-Free HR (0% дерева)',
    specLine: 'Плотность ≥35 кг/м³, жёсткость ILD 35–40, нагрузка до 590 кг',
    description:
      'Цельная беспылевая высокоэластичная пена без меловой присадки и пружин. Держит до 590 кг (1300 lbs) на секцию и возвращает более 98% объёма за 24 часа после вскрытия.',
    pin: { x: 52, y: 51 },
    linkedBox: 'both',
  },
];

const UNPACK_STAGES = [
  {
    id: 0,
    percent: 0,
    label: 'Коробки 39 см в лифте',
    detail: 'Две вертикальные коробки (37 см и 39 см) входят в стандартный проём лифта 80 см с запасом +41 см.',
  },
  {
    id: 1,
    percent: 35,
    label: 'Вакуумные рулоны (−65%)',
    detail: 'Моноблоки сжаты в герметичной многослойной плёнке до трети объёма и защищены от влаги в пути.',
  },
  {
    id: 2,
    percent: 70,
    label: 'Раскрытие за 5 мин',
    detail: 'После снятия плёнки беспылевая HR-пена сразу начинает набирать воздух и расправлять грани.',
  },
  {
    id: 3,
    percent: 100,
    label: 'Диван 266 × 266 см (24 ч)',
    detail: 'Через 24 часа модули достигают 100% проектной высоты посадки 42 см и возвращают >98% объёма.',
  },
];

interface ElevatorPackaging3DProps {
  linkedBox: 'box1' | 'box2' | 'both';
  stagePercent: number;
}

const ElevatorPackaging3D: React.FC<ElevatorPackaging3DProps> = ({ linkedBox, stagePercent }) => {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const [webglFallback, setWebglFallback] = useState(false);

  const stateRef = useRef({
    linkedBox,
    stageTarget: stagePercent / 100,
    targetRotY: 0.56,
    targetRotX: 0.28,
    resetRequested: false,
  });

  useEffect(() => {
    stateRef.current.linkedBox = linkedBox;
    stateRef.current.stageTarget = stagePercent / 100;
  }, [linkedBox, stagePercent]);

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({
        antialias: true,
        alpha: true,
        powerPreference: 'high-performance',
      });
    } catch {
      setWebglFallback(true);
      return;
    }

    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.domElement.style.width = '100%';
    renderer.domElement.style.height = '100%';
    renderer.domElement.style.display = 'block';
    renderer.domElement.style.touchAction = 'pan-y';
    container.appendChild(renderer.domElement);

    const scene = new THREE.Scene();

    // Scale: 1 Three.js unit = 1 meter
    const camera = new THREE.PerspectiveCamera(34, 1, 0.1, 30);
    camera.position.set(0, 1.85, 4.1);
    camera.lookAt(0, 0.78, 0);

    const ambient = new THREE.HemisphereLight(0xfaf9f7, 0x262624, 1.1);
    scene.add(ambient);

    const key = new THREE.DirectionalLight(0xffffff, 1.45);
    key.position.set(3.2, 4.8, 3.6);
    scene.add(key);

    const fill = new THREE.DirectionalLight(0xd8dcd6, 0.55);
    fill.position.set(-3.0, 2.0, -2.5);
    scene.add(fill);

    const pivot = new THREE.Group();
    scene.add(pivot);

    const geos: THREE.BufferGeometry[] = [];
    const mats: THREE.Material[] = [];

    // Architectural metric floor grid (3.2m x 3.2m, 16 divisions -> 20 cm step)
    const grid = new THREE.GridHelper(3.2, 16, 0x52514c, 0x2a2927);
    grid.position.y = 0;
    pivot.add(grid);

    // Passenger elevator portal frame: exact inner opening 0.80 m wide x 2.00 m tall
    const portalGroup = new THREE.Group();
    portalGroup.position.set(0, 0, -0.58);
    pivot.add(portalGroup);

    const frameMat = new THREE.MeshStandardMaterial({
      color: 0xc9c6be,
      roughness: 0.45,
      metalness: 0.25,
      transparent: true,
      opacity: 0.9,
    });
    const portalLineMat = new THREE.LineBasicMaterial({
      color: 0xfaf9f7,
      transparent: true,
      opacity: 0.42,
    });
    mats.push(frameMat, portalLineMat);

    const jambW = 0.055;
    const jambGeo = new THREE.BoxGeometry(jambW, 2.05, 0.09);
    const headerGeo = new THREE.BoxGeometry(0.80 + jambW * 2, jambW, 0.09);
    const thresholdGeo = new THREE.BoxGeometry(0.80, 0.008, 0.14);
    geos.push(jambGeo, headerGeo, thresholdGeo);

    const leftJamb = new THREE.Mesh(jambGeo, frameMat);
    leftJamb.position.set(-(0.40 + jambW / 2), 1.025, 0);
    const rightJamb = new THREE.Mesh(jambGeo, frameMat);
    rightJamb.position.set(0.40 + jambW / 2, 1.025, 0);
    const header = new THREE.Mesh(headerGeo, frameMat);
    header.position.set(0, 2.0 + jambW / 2, 0);
    const threshold = new THREE.Mesh(thresholdGeo, frameMat);
    threshold.position.set(0, 0.004, 0);

    portalGroup.add(leftJamb, rightJamb, header, threshold);

    // Dimension line spanning exact 80 cm opening across floor in front of portal
    const dimPoints = [
      new THREE.Vector3(-0.40, 0.02, 0.16),
      new THREE.Vector3(0.40, 0.02, 0.16),
      new THREE.Vector3(-0.40, 0.02, 0.10),
      new THREE.Vector3(-0.40, 0.02, 0.22),
      new THREE.Vector3(0.40, 0.02, 0.10),
      new THREE.Vector3(0.40, 0.02, 0.22),
    ];
    const dimGeo = new THREE.BufferGeometry().setFromPoints(dimPoints);
    geos.push(dimGeo);
    const dimLines = new THREE.LineSegments(dimGeo, portalLineMat);
    portalGroup.add(dimLines);

    // Box 1 (Monoblock A): 0.37 x 1.09 x 0.37 m (vertical upright passing through 80 cm door)
    const box1Mat = new THREE.MeshStandardMaterial({
      color: 0x3a3935,
      roughness: 0.78,
      metalness: 0.05,
      transparent: true,
      opacity: 0.94,
    });
    const box2Mat = new THREE.MeshStandardMaterial({
      color: 0x3a3935,
      roughness: 0.78,
      metalness: 0.05,
      transparent: true,
      opacity: 0.94,
    });
    const edgeMat1 = new THREE.LineBasicMaterial({ color: 0xfaf9f7, transparent: true, opacity: 0.7 });
    const edgeMat2 = new THREE.LineBasicMaterial({ color: 0xfaf9f7, transparent: true, opacity: 0.7 });
    mats.push(box1Mat, box2Mat, edgeMat1, edgeMat2);

    const box1Geo = new THREE.BoxGeometry(0.37, 1.09, 0.37);
    const box1EdgesGeo = new THREE.EdgesGeometry(box1Geo);
    const box2Geo = new THREE.BoxGeometry(0.39, 1.12, 0.39);
    const box2EdgesGeo = new THREE.EdgesGeometry(box2Geo);
    geos.push(box1Geo, box1EdgesGeo, box2Geo, box2EdgesGeo);

    const box1Group = new THREE.Group();
    const box1Mesh = new THREE.Mesh(box1Geo, box1Mat);
    const box1Wire = new THREE.LineSegments(box1EdgesGeo, edgeMat1);
    box1Group.add(box1Mesh, box1Wire);
    box1Group.position.set(-0.24, 1.09 / 2, 0.05);
    pivot.add(box1Group);

    const box2Group = new THREE.Group();
    const box2Mesh = new THREE.Mesh(box2Geo, box2Mat);
    const box2Wire = new THREE.LineSegments(box2EdgesGeo, edgeMat2);
    box2Group.add(box2Mesh, box2Wire);
    box2Group.position.set(0.26, 1.12 / 2, 0.24);
    pivot.add(box2Group);

    // Vacuum rolled capsules (Stage 2)
    const capsuleMat = new THREE.MeshStandardMaterial({
      color: 0xd9d6ce,
      roughness: 0.35,
      metalness: 0.08,
      transparent: true,
      opacity: 0,
    });
    const capsuleEdgeMat = new THREE.LineBasicMaterial({
      color: 0xfaf9f7,
      transparent: true,
      opacity: 0,
    });
    mats.push(capsuleMat, capsuleEdgeMat);

    const capGeo1 = new THREE.CylinderGeometry(0.175, 0.175, 1.04, 24);
    const capGeo2 = new THREE.CylinderGeometry(0.185, 0.185, 1.08, 24);
    const capWireGeo1 = new THREE.EdgesGeometry(capGeo1);
    const capWireGeo2 = new THREE.EdgesGeometry(capGeo2);
    geos.push(capGeo1, capGeo2, capWireGeo1, capWireGeo2);

    const capsulesGroup = new THREE.Group();
    const cap1 = new THREE.Mesh(capGeo1, capsuleMat);
    cap1.add(new THREE.LineSegments(capWireGeo1, capsuleEdgeMat));
    cap1.rotation.z = Math.PI / 2;
    cap1.position.set(-0.54, 0.18, 0.18);

    const cap2 = new THREE.Mesh(capGeo2, capsuleMat);
    cap2.add(new THREE.LineSegments(capWireGeo2, capsuleEdgeMat));
    cap2.rotation.z = Math.PI / 2;
    cap2.position.set(0.56, 0.19, -0.02);

    capsulesGroup.add(cap1, cap2);
    pivot.add(capsulesGroup);

    // Architectural footprint wireframe for expanded 266 x 266 cm L-monoblocks (Stages 3 & 4)
    const blueprintGroup = new THREE.Group();
    pivot.add(blueprintGroup);

    const monoFillMatA = new THREE.MeshStandardMaterial({
      color: 0x1f2e25,
      roughness: 0.85,
      transparent: true,
      opacity: 0,
    });
    const monoFillMatB = new THREE.MeshStandardMaterial({
      color: 0x2c2b28,
      roughness: 0.85,
      transparent: true,
      opacity: 0,
    });
    const monoLineMat = new THREE.LineBasicMaterial({
      color: 0xfaf9f7,
      transparent: true,
      opacity: 0,
    });
    mats.push(monoFillMatA, monoFillMatB, monoLineMat);

    // Scaled L-sofa architectural massing (2.66 x 2.66 m scaled by 0.72 to sit gracefully inside 3.2 m grid)
    const s = 0.72;
    const monoAGeo = new THREE.BoxGeometry(1.06 * s, 0.42 * s, 2.66 * s);
    const monoBGeo = new THREE.BoxGeometry(1.60 * s, 0.42 * s, 1.06 * s);
    const backAGeo = new THREE.BoxGeometry(1.06 * s, 0.44 * s, 0.28 * s);
    const backBGeo = new THREE.BoxGeometry(1.60 * s, 0.44 * s, 0.28 * s);
    const monoAWire = new THREE.EdgesGeometry(monoAGeo);
    const monoBWire = new THREE.EdgesGeometry(monoBGeo);
    const backAWire = new THREE.EdgesGeometry(backAGeo);
    const backBWire = new THREE.EdgesGeometry(backBGeo);
    geos.push(monoAGeo, monoBGeo, backAGeo, backBGeo, monoAWire, monoBWire, backAWire, backBWire);

    const mA = new THREE.Mesh(monoAGeo, monoFillMatA);
    mA.add(new THREE.LineSegments(monoAWire, monoLineMat));
    mA.position.set(-0.80 * s, 0.21 * s, 0);

    const mB = new THREE.Mesh(monoBGeo, monoFillMatB);
    mB.add(new THREE.LineSegments(monoBWire, monoLineMat));
    mB.position.set(0.53 * s, 0.21 * s, -0.80 * s);

    const bA = new THREE.Mesh(backAGeo, monoFillMatA);
    bA.add(new THREE.LineSegments(backAWire, monoLineMat));
    bA.position.set(-0.80 * s, 0.64 * s, -1.19 * s);

    const bB = new THREE.Mesh(backBGeo, monoFillMatB);
    bB.add(new THREE.LineSegments(backBWire, monoLineMat));
    bB.position.set(0.53 * s, 0.64 * s, -1.19 * s);

    blueprintGroup.add(mA, mB, bA, bB);
    blueprintGroup.position.set(0, 0, 0.35);

    // Smooth orbit drag (never blocks mobile vertical scroll)
    let isDown = false;
    let startX = 0;
    let startY = 0;
    let lastX = 0;
    let lastY = 0;
    let lockedDrag = false;

    const onDown = (e: PointerEvent) => {
      isDown = true;
      lockedDrag = false;
      startX = e.clientX;
      startY = e.clientY;
      lastX = e.clientX;
      lastY = e.clientY;
    };

    const onMove = (e: PointerEvent) => {
      if (!isDown) return;
      const dxT = Math.abs(e.clientX - startX);
      const dyT = Math.abs(e.clientY - startY);
      if (!lockedDrag) {
        if (e.pointerType === 'touch' && dyT > dxT + 6) {
          isDown = false;
          return;
        }
        if (dxT > 4 || e.pointerType === 'mouse') lockedDrag = true;
      }
      if (lockedDrag) {
        stateRef.current.targetRotY += (e.clientX - lastX) * 0.008;
        stateRef.current.targetRotX = Math.max(
          0.1,
          Math.min(0.65, stateRef.current.targetRotX + (e.clientY - lastY) * 0.004)
        );
      }
      lastX = e.clientX;
      lastY = e.clientY;
    };

    const onUp = () => {
      isDown = false;
      lockedDrag = false;
    };

    const dom = renderer.domElement;
    dom.addEventListener('pointerdown', onDown);
    window.addEventListener('pointermove', onMove, { passive: true });
    window.addEventListener('pointerup', onUp);
    window.addEventListener('pointercancel', onUp);

    const updateSize = () => {
      const w = container.clientWidth || 420;
      const h = container.clientHeight || 320;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h, false);
    };
    updateSize();
    const ro = new ResizeObserver(updateSize);
    ro.observe(container);

    let rafId = 0;
    let curRotY = 0.56;
    let curRotX = 0.28;
    let curStage = 0;

    const activeColor = new THREE.Color(0x1f2e25);
    const neutralColor = new THREE.Color(0x3a3935);
    const dimColor = new THREE.Color(0x22211f);
    const brightLine = new THREE.Color(0xfaf9f7);
    const mutedLine = new THREE.Color(0x7c7a74);

    const animate = () => {
      rafId = requestAnimationFrame(animate);
      const st = stateRef.current;

      if (st.resetRequested) {
        st.targetRotY = 0.56;
        st.targetRotX = 0.28;
        st.resetRequested = false;
      }

      if (!isDown) {
        st.targetRotY += 0.0009;
      }

      curRotY += (st.targetRotY - curRotY) * 0.09;
      curRotX += (st.targetRotX - curRotX) * 0.09;
      curStage += (st.stageTarget - curStage) * 0.1;

      pivot.rotation.y = curRotY;
      pivot.rotation.x = (curRotX - 0.28) * 0.45;

      // Sync box highlight with selected monoblock on the real photo
      const c1 =
        st.linkedBox === 'box1'
          ? activeColor
          : st.linkedBox === 'box2'
          ? dimColor
          : neutralColor;
      const c2 =
        st.linkedBox === 'box2'
          ? activeColor
          : st.linkedBox === 'box1'
          ? dimColor
          : neutralColor;

      box1Mat.color.lerp(c1, 0.12);
      box2Mat.color.lerp(c2, 0.12);
      edgeMat1.color.lerp(st.linkedBox === 'box2' ? mutedLine : brightLine, 0.12);
      edgeMat2.color.lerp(st.linkedBox === 'box1' ? mutedLine : brightLine, 0.12);

      // Stage 0..0.35: Boxes through 80cm elevator portal
      const boxAlpha = THREE.MathUtils.clamp(1 - (curStage - 0.12) / 0.28, 0, 1);
      box1Group.visible = boxAlpha > 0.02;
      box2Group.visible = boxAlpha > 0.02;
      box1Mat.opacity = boxAlpha * 0.94;
      box2Mat.opacity = boxAlpha * 0.94;
      edgeMat1.opacity = boxAlpha * 0.8;
      edgeMat2.opacity = boxAlpha * 0.8;
      // Slide boxes smoothly through elevator doorway at stage 0
      const passZ = -0.35 + (1 - boxAlpha) * 0.5;
      box1Group.position.z = passZ + 0.05;
      box2Group.position.z = passZ + 0.28;

      // Keep elevator portal prominent in stage 0-1, subtly fade later
      const portalAlpha = THREE.MathUtils.clamp(1 - (curStage - 0.45) / 0.4, 0.22, 1);
      frameMat.opacity = portalAlpha * 0.9;
      portalLineMat.opacity = portalAlpha * 0.45;

      // Stage 0.22..0.68: Vacuum capsules
      const capIn = THREE.MathUtils.clamp((curStage - 0.18) / 0.18, 0, 1);
      const capOut = THREE.MathUtils.clamp(1 - (curStage - 0.52) / 0.22, 0, 1);
      const capAlpha = capIn * capOut;
      capsulesGroup.visible = capAlpha > 0.02;
      capsuleMat.opacity = capAlpha * 0.72;
      capsuleEdgeMat.opacity = capAlpha * 0.65;
      const capScale = 0.9 + (1 - capOut) * 0.25;
      capsulesGroup.scale.set(capScale, capScale, capScale);

      // Stage 0.48..1.0: Architectural blueprint expansion 266x266
      const exp = THREE.MathUtils.clamp((curStage - 0.45) / 0.55, 0, 1);
      const easedExp = 1 - Math.pow(1 - exp, 3);
      blueprintGroup.visible = exp > 0.02;
      blueprintGroup.scale.set(
        0.35 + easedExp * 0.65,
        0.2 + easedExp * 0.8,
        0.35 + easedExp * 0.65
      );
      monoFillMatA.opacity = easedExp * (st.linkedBox === 'box2' ? 0.22 : 0.62);
      monoFillMatB.opacity = easedExp * (st.linkedBox === 'box1' ? 0.22 : 0.62);
      monoLineMat.opacity = easedExp * 0.82;

      renderer.render(scene, camera);
    };

    animate();

    return () => {
      cancelAnimationFrame(rafId);
      ro.disconnect();
      dom.removeEventListener('pointerdown', onDown);
      window.removeEventListener('pointermove', onMove);
      window.removeEventListener('pointerup', onUp);
      window.removeEventListener('pointercancel', onUp);
      geos.forEach((g) => g.dispose());
      mats.forEach((m) => m.dispose());
      renderer.dispose();
      if (dom.parentNode === container) container.removeChild(dom);
    };
  }, []);

  return (
    <div className="relative h-[270px] sm:h-[300px] w-full bg-[#191918] border border-white/12 rounded-[2px] overflow-hidden">
      <div className="pointer-events-none absolute top-3 left-3.5 right-3.5 z-10 flex items-center justify-between gap-2">
        <span className="text-[11px] text-[#FAF9F7]/70 tabular-nums">
          Проём лифта 80 × 200 см · Коробки 37 и 39 см
        </span>
        <button
          type="button"
          onClick={() => {
            triggerHaptic('light');
            stateRef.current.resetRequested = true;
          }}
          aria-label="Сбросить ракурс 3D-модели упаковки"
          className="pointer-events-auto pressable flex h-8 w-8 items-center justify-center rounded-[2px] border border-white/18 bg-[#141413]/80 text-[#FAF9F7] hover:border-white/50 cursor-pointer"
        >
          <RotateCcw className="h-3.5 w-3.5" />
        </button>
      </div>

      <div
        ref={containerRef}
        className="h-full w-full cursor-grab active:cursor-grabbing"
      >
        {webglFallback && (
          <div className="flex h-full items-center justify-center p-6 text-center text-xs text-[#FAF9F7]/70">
            Проём пассажирского лифта 80 см vs максимальная ширина коробки 39 см — свободный запас
            +41 см.
          </div>
        )}
      </div>

      <div className="pointer-events-none absolute bottom-3 left-3.5 right-3.5 flex items-center justify-between text-[11px] text-[#FAF9F7]/55">
        <span>Масштаб 1:1 · вращайте перетаскиванием</span>
        <span className="tabular-nums">Запас +41 см</span>
      </div>
    </div>
  );
};

export const InteractiveSofa3D: React.FC = () => {
  const [selectedColor, setSelectedColor] = useState<SwatchId>('graphite');
  const [activeHotspot, setActiveHotspot] = useState<HotspotId>('monoblock-a');
  const [hoveredHotspot, setHoveredHotspot] = useState<HotspotId | null>(null);
  const [showDimensions, setShowDimensions] = useState<boolean>(true);
  const [stagePercent, setStagePercent] = useState<number>(0);

  const stageWrapRef = useRef<HTMLDivElement | null>(null);
  const parallaxCardRef = useRef<HTMLDivElement | null>(null);
  const tiltRef = useRef({ targetX: 0, targetY: 0, curX: 0, curY: 0 });

  // Subtle physical 3D parallax (±3.5deg) via rAF interpolation
  useEffect(() => {
    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced) return;

    let rafId = 0;
    const tick = () => {
      rafId = requestAnimationFrame(tick);
      const t = tiltRef.current;
      t.curX += (t.targetX - t.curX) * 0.08;
      t.curY += (t.targetY - t.curY) * 0.08;
      if (parallaxCardRef.current) {
        parallaxCardRef.current.style.transform = `perspective(1200px) rotateX(${t.curX.toFixed(
          3
        )}deg) rotateY(${t.curY.toFixed(3)}deg)`;
      }
    };
    tick();
    return () => cancelAnimationFrame(rafId);
  }, []);

  const handleStageMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    const rect = stageWrapRef.current?.getBoundingClientRect();
    if (!rect) return;
    const nx = (e.clientX - rect.left) / rect.width - 0.5;
    const ny = (e.clientY - rect.top) / rect.height - 0.5;
    tiltRef.current.targetY = nx * 7.0;  // ±3.5 deg
    tiltRef.current.targetX = -ny * 7.0; // ±3.5 deg
  };

  const handleStageMouseLeave = () => {
    tiltRef.current.targetX = 0;
    tiltRef.current.targetY = 0;
  };

  const colorView =
    STUDIO_COLOR_VIEWS.find((v) => v.id === selectedColor) ?? STUDIO_COLOR_VIEWS[0];
  const highlightedId = hoveredHotspot ?? activeHotspot;
  const activeMeta = HOTSPOTS.find((h) => h.id === activeHotspot) ?? HOTSPOTS[0];

  const currentStageIndex =
    stagePercent < 20 ? 0 : stagePercent < 55 ? 1 : stagePercent < 88 ? 2 : 3;

  return (
    <section
      id="anatomy-3d"
      className="bg-[#141413] text-[#FAF9F7] py-20 md:py-28 border-t border-white/10"
    >
      <div className="mx-auto max-w-[1400px] px-5 sm:px-8">
        {/* Header */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 pb-10 border-b border-white/14 items-end">
          <div className="lg:col-span-7">
            <h2 className="font-serif text-4xl sm:text-5xl lg:text-[60px] text-[#FAF9F7]">
              Конструкция, габариты и упаковка
            </h2>
            <p className="mt-4 max-w-2xl text-sm sm:text-base text-[#FAF9F7]/72 leading-relaxed">
              Реальная геометрия углового дивана 266 × 266 см без деревянного каркаса: два цельных
              моноблока из беспылевой пены и 5 подушек в съёмных чехлах, доставляемые в двух
              коробках шириной 37 и 39 см.
            </p>
          </div>

          <div className="lg:col-span-5 flex flex-wrap lg:justify-end gap-3">
            <button
              type="button"
              onClick={() => {
                triggerHaptic('light');
                setShowDimensions((v) => !v);
              }}
              className={`pressable min-h-[44px] px-4 text-xs sm:text-sm rounded-[2px] border cursor-pointer ${
                showDimensions
                  ? 'bg-[#FAF9F7] text-[#141413] border-[#FAF9F7]'
                  : 'bg-transparent text-[#FAF9F7] border-white/25 hover:border-white/60'
              }`}
            >
              {showDimensions ? 'Скрыть размерные выноски' : 'Показать габариты на чертеже'}
            </button>
          </div>
        </div>

        {/* Main hybrid 12-col architectural grid */}
        <div className="mt-10 grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-start">
          {/* Left 7 cols: Real 1:1 Studio Photo + SVG CAD Blueprint + 3D Parallax */}
          <div className="lg:col-span-7 flex flex-col gap-5">
            <div
              ref={stageWrapRef}
              onMouseMove={handleStageMouseMove}
              onMouseLeave={handleStageMouseLeave}
              className="relative"
            >
              <div
                ref={parallaxCardRef}
                className="relative aspect-square w-full overflow-hidden rounded-[2px] bg-[#1E1E1C] border border-white/14 will-change-transform"
              >
                <img
                  src={colorView.photo}
                  alt={`Студийная проекция дивана — ${colorView.name}`}
                  className="h-full w-full object-cover select-none"
                  draggable={false}
                />

                {/* Subtle editorial vignette for crisp CAD line legibility */}
                <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#141413]/45 via-transparent to-[#141413]/20" />

                {/* Precision SVG Architectural CAD Overlay (viewBox 0..100 matches 1:1 photo) */}
                <svg
                  viewBox="0 0 100 100"
                  preserveAspectRatio="none"
                  className="absolute inset-0 h-full w-full"
                  aria-label="Архитектурный чертёж габаритов и модулей дивана"
                >
                  {/* Highlighted polygon for Monoblock A or B */}
                  {colorView.alignedCad &&
                    HOTSPOTS.map((spot) => {
                      if (!spot.polygon) return null;
                      const isHigh = highlightedId === spot.id;
                      return (
                        <g key={spot.id}>
                          <polygon
                            points={spot.polygon}
                            fill={isHigh ? 'rgba(31, 46, 37, 0.34)' : 'rgba(250, 249, 247, 0.02)'}
                            stroke={isHigh ? '#FAF9F7' : 'rgba(250, 249, 247, 0.25)'}
                            strokeWidth={isHigh ? 0.45 : 0.2}
                            strokeDasharray={isHigh ? undefined : '1 1'}
                            className="cursor-pointer transition-[fill,stroke] duration-200"
                            onClick={() => {
                              triggerHaptic('light');
                              setActiveHotspot(spot.id);
                            }}
                            onMouseEnter={() => setHoveredHotspot(spot.id)}
                            onMouseLeave={() => setHoveredHotspot(null)}
                          />
                          {spot.seamLine && isHigh && (
                            <polyline
                              points={spot.seamLine}
                              fill="none"
                              stroke="#FAF9F7"
                              strokeWidth="0.65"
                              strokeDasharray="1.4 0.9"
                            />
                          )}
                        </g>
                      );
                    })}

                  {/* 5 real pillow markers when Pillows zone is active */}
                  {colorView.alignedCad &&
                    highlightedId === 'pillows' &&
                    HOTSPOTS.find((h) => h.id === 'pillows')?.pillowPoints?.map((pt, idx) => (
                      <g key={idx} className="pointer-events-none">
                        <circle
                          cx={pt.x}
                          cy={pt.y}
                          r="2.4"
                          fill="rgba(20, 20, 19, 0.62)"
                          stroke="#FAF9F7"
                          strokeWidth="0.35"
                        />
                        <text
                          x={pt.x}
                          y={pt.y + 0.85}
                          textAnchor="middle"
                          fill="#FAF9F7"
                          fontSize="2.2"
                          fontFamily="Manrope, sans-serif"
                        >
                          {idx + 1}
                        </text>
                      </g>
                    ))}

                  {/* Dimension Callouts (exact coordinates from architectural grid) */}
                  {showDimensions && colorView.alignedCad && (
                    <g className="pointer-events-none" fill="#FAF9F7">
                      {/* Upper exterior dimensions adapt to light studio wall vs dark room */}
                      <g stroke={colorView.lightBackdrop ? '#141413' : '#FAF9F7'}>
                        {/* Backrest Width: 266 см (104.7") from (34, 24) to (96, 30) */}
                        <line x1="34" y1="24" x2="96" y2="30" strokeWidth="0.34" strokeOpacity="0.82" />
                        <line x1="34" y1="22.4" x2="34" y2="25.6" strokeWidth="0.34" />
                        <line x1="96" y1="28.4" x2="96" y2="31.6" strokeWidth="0.34" />
                        <rect x="55.5" y="22.8" width="19.5" height="4.2" rx="0.4" fill="rgba(20,20,19,0.88)" stroke="none" />
                        <text x="65.25" y="25.7" textAnchor="middle" fontSize="2.2" stroke="none" fontFamily="Manrope, sans-serif">
                          266 см (104.7&quot;)
                        </text>

                        {/* Left Chaise Depth: 266 см (104.7") from (3, 45) to (32, 26) */}
                        <line x1="3" y1="45" x2="32" y2="26" strokeWidth="0.34" strokeOpacity="0.82" />
                        <line x1="2.2" y1="43.8" x2="3.8" y2="46.2" strokeWidth="0.34" />
                        <line x1="31.2" y1="24.8" x2="32.8" y2="27.2" strokeWidth="0.34" />
                        <rect x="6.5" y="30.5" width="18.8" height="4.2" rx="0.4" fill="rgba(20,20,19,0.88)" stroke="none" />
                        <text x="15.9" y="33.4" textAnchor="middle" fontSize="2.2" stroke="none" fontFamily="Manrope, sans-serif">
                          266 см (104.7&quot;)
                        </text>

                        {/* Backrest Height: 86 см (33.8") at (97, 34)-(97, 62) */}
                        <line x1="97" y1="34" x2="97" y2="62" strokeWidth="0.34" strokeOpacity="0.82" />
                        <line x1="95.6" y1="34" x2="98.4" y2="34" strokeWidth="0.34" />
                        <line x1="95.6" y1="62" x2="98.4" y2="62" strokeWidth="0.34" />
                        <rect x="82.5" y="45.8" width="13.2" height="4.2" rx="0.4" fill="rgba(20,20,19,0.88)" stroke="none" />
                        <text x="89.1" y="48.7" textAnchor="middle" fontSize="2.1" stroke="none" fontFamily="Manrope, sans-serif">
                          86 см
                        </text>
                      </g>

                      {/* Seat Height: 42 см (16.5") over sofa facade at (87, 52)-(87, 70) */}
                      <g stroke="#FAF9F7">
                        <line x1="87" y1="52" x2="87" y2="70" strokeWidth="0.34" strokeOpacity="0.92" />
                        <line x1="85.6" y1="52" x2="88.4" y2="52" strokeWidth="0.34" />
                        <line x1="85.6" y1="70" x2="88.4" y2="70" strokeWidth="0.34" />
                        <rect x="70.8" y="65.2" width="15" height="4.2" rx="0.4" fill="rgba(20,20,19,0.88)" stroke="none" />
                        <text x="78.3" y="68.1" textAnchor="middle" fontSize="2.1" stroke="none" fontFamily="Manrope, sans-serif">
                          Посадка 42 см
                        </text>
                      </g>
                    </g>
                  )}

                  {/* 4 Interactive Hotspot Pins */}
                  {colorView.alignedCad &&
                    HOTSPOTS.map((spot, idx) => {
                      const isActive = activeHotspot === spot.id;
                      return (
                        <g
                          key={spot.id}
                          className="cursor-pointer"
                          onClick={() => {
                            triggerHaptic('light');
                            setActiveHotspot(spot.id);
                          }}
                          onMouseEnter={() => setHoveredHotspot(spot.id)}
                          onMouseLeave={() => setHoveredHotspot(null)}
                        >
                          <circle
                            cx={spot.pin.x}
                            cy={spot.pin.y}
                            r={isActive ? '3.4' : '2.7'}
                            fill={isActive ? '#FAF9F7' : 'rgba(20, 20, 19, 0.82)'}
                            stroke="#FAF9F7"
                            strokeWidth="0.4"
                          />
                          <text
                            x={spot.pin.x}
                            y={spot.pin.y + 0.9}
                            textAnchor="middle"
                            fill={isActive ? '#141413' : '#FAF9F7'}
                            fontSize="2.3"
                            fontWeight="600"
                            fontFamily="Manrope, sans-serif"
                          >
                            {idx + 1}
                          </text>
                        </g>
                      );
                    })}
                </svg>

                {/* Bottom color note if non-CAD lifestyle angle is selected */}
                {!colorView.alignedCad && (
                  <div className="absolute bottom-4 left-4 right-4 bg-[#141413]/82 px-4 py-2.5 text-xs text-[#FAF9F7]/85 border border-white/14 rounded-[2px]">
                    Интерьерный ракурс оттенка «{colorView.name}». Выберите один из четырёх
                    студийных ракурсов ниже, чтобы совместить размерный чертёж.
                  </div>
                )}
              </div>
            </div>

            {/* 5 Real Studio Color Switcher */}
            <div className="border-t border-white/14 pt-4">
              <div className="flex items-center justify-between text-xs text-[#FAF9F7]/65 mb-3">
                <span>Оттенок на реальной фотографии</span>
                <span className="text-[#FAF9F7]">{colorView.name}</span>
              </div>
              <div className="grid grid-cols-2 sm:grid-cols-5 gap-2">
                {STUDIO_COLOR_VIEWS.map((view) => {
                  const selected = view.id === selectedColor;
                  return (
                    <button
                      key={view.id}
                      type="button"
                      onClick={() => {
                        triggerHaptic('light');
                        setSelectedColor(view.id);
                      }}
                      className={`pressable min-h-[44px] flex items-center gap-2.5 px-3 py-2 text-left text-xs rounded-[2px] border cursor-pointer ${
                        selected
                          ? 'bg-[#FAF9F7] text-[#141413] border-[#FAF9F7]'
                          : 'bg-transparent text-[#FAF9F7]/80 border-white/14 hover:border-white/40'
                      }`}
                    >
                      <span
                        className="h-3 w-3 rounded-full border border-black/25 shrink-0"
                        style={{ backgroundColor: view.hex }}
                      />
                      <span className="truncate">{view.name.split(' ').slice(-1)[0]}</span>
                    </button>
                  );
                })}
              </div>
            </div>
          </div>

          {/* Right 5 cols: Active Blueprint Node Info + Foam Proof Video + 3D Elevator Box Scale */}
          <div className="lg:col-span-5 flex flex-col gap-6">
            {/* 4 Zone selector tabs */}
            <div className="grid grid-cols-2 gap-px bg-white/14 border border-white/14">
              {HOTSPOTS.map((spot, idx) => {
                const isActive = activeHotspot === spot.id;
                return (
                  <button
                    key={spot.id}
                    type="button"
                    onClick={() => {
                      triggerHaptic('light');
                      setActiveHotspot(spot.id);
                    }}
                    className={`pressable min-h-[54px] px-4 py-3 text-left cursor-pointer ${
                      isActive
                        ? 'bg-[#1F2E25] text-[#FAF9F7]'
                        : 'bg-[#141413] text-[#FAF9F7]/75 hover:bg-[#1B1B19]'
                    }`}
                  >
                    <div className="text-[11px] text-[#FAF9F7]/55 tabular-nums">Точка {idx + 1}</div>
                    <div className="mt-0.5 text-xs sm:text-sm font-medium">{spot.shortLabel}</div>
                  </button>
                );
              })}
            </div>

            {/* Active Hotspot Specification Card */}
            <div className="border border-white/14 bg-[#191918] p-5 sm:p-6 rounded-[2px]">
              <h3 className="font-serif text-2xl sm:text-3xl text-[#FAF9F7]">{activeMeta.title}</h3>
              <p className="mt-2 text-xs text-[#FAF9F7]/65 tabular-nums">{activeMeta.specLine}</p>
              <p className="mt-3 text-sm text-[#FAF9F7]/82 leading-relaxed">
                {activeMeta.description}
              </p>

              {/* Live Factory Foam Rebound Video Proof (always visible for instant verification) */}
              <div className="mt-5 pt-5 border-t border-white/14 grid grid-cols-1 sm:grid-cols-12 gap-4 items-center">
                <div className="sm:col-span-5 aspect-video bg-black border border-white/12 rounded-[2px] overflow-hidden">
                  <video
                    src={assetUrl('media/foam-rebound.mp4')}
                    poster={assetUrl('media/video-still-sitting.webp')}
                    autoPlay
                    muted
                    loop
                    playsInline
                    className="h-full w-full object-cover"
                  />
                </div>
                <div className="sm:col-span-7">
                  <div className="text-xs font-medium text-[#FAF9F7]">
                    Испытание возврата пены HR
                  </div>
                  <p className="mt-1 text-xs text-[#FAF9F7]/68 leading-relaxed tabular-nums">
                    Плотность {ENGINEERING_SPECS.foamDensity}, индекс {ENGINEERING_SPECS.foamIld},
                    нагрузка {ENGINEERING_SPECS.maxLoad}.
                  </p>
                </div>
              </div>
            </div>

            {/* Companion WebGL 3D Scale Model: 2 Boxes in 80 cm Elevator Portal */}
            <div className="border border-white/14 bg-[#141413] p-5 rounded-[2px] space-y-4">
              <div className="flex items-baseline justify-between gap-2">
                <h3 className="font-serif text-2xl text-[#FAF9F7]">
                  Упаковка в проёме лифта 80 см
                </h3>
                <span className="text-xs text-[#FAF9F7]/65 tabular-nums">
                  {UNPACK_STAGES[currentStageIndex].label}
                </span>
              </div>

              <ElevatorPackaging3D linkedBox={activeMeta.linkedBox} stagePercent={stagePercent} />

              <div>
                <label htmlFor="unpack-stage-slider" className="sr-only">
                  Этап распаковки дивана из двух коробок
                </label>
                <input
                  id="unpack-stage-slider"
                  type="range"
                  min={0}
                  max={100}
                  value={stagePercent}
                  onChange={(e) => {
                    triggerHaptic('tick');
                    setStagePercent(Number(e.target.value));
                  }}
                  className="monograph-range-dark w-full"
                />
                <div className="mt-2 grid grid-cols-2 sm:grid-cols-4 gap-1.5">
                  {UNPACK_STAGES.map((stage) => {
                    const active = currentStageIndex === stage.id;
                    return (
                      <button
                        key={stage.id}
                        type="button"
                        onClick={() => {
                          triggerHaptic('light');
                          setStagePercent(stage.percent);
                        }}
                        className={`pressable min-h-[42px] px-2.5 py-1.5 text-left text-[11px] leading-snug rounded-[2px] border cursor-pointer ${
                          active
                            ? 'bg-[#FAF9F7] text-[#141413] border-[#FAF9F7]'
                            : 'bg-transparent text-[#FAF9F7]/70 border-white/14 hover:border-white/40'
                        }`}
                      >
                        {stage.label}
                      </button>
                    );
                  })}
                </div>
                <p className="mt-3 text-xs text-[#FAF9F7]/72 leading-relaxed">
                  {UNPACK_STAGES[currentStageIndex].detail}
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
