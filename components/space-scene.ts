// المشهد ثلاثي الأبعاد في الصفحة الرئيسية: سطح القمر، وآلة القصص، والكتب الخمسة.
// يُحمَّل في المتصفح فقط، وبعد ظهور الصفحة.
import * as THREE from "three";
import { RoundedBoxGeometry } from "three/examples/jsm/geometries/RoundedBoxGeometry.js";

type Options = {
  canvas: HTMLCanvasElement;
  covers: { art: HTMLCanvasElement; color: string }[];
  /** روابط HTML التي توضع فوق الكتب، ليعمل النقر ولوحة المفاتيح وقارئ الشاشة */
  links: HTMLElement[];
  /** عنوان قسم الكتب، لتبدأ الكتب من تحته على الجوال */
  header: HTMLElement;
  rtl: boolean;
  still: boolean;
};

export type SpaceScene = {
  /** 0 البداية، 1 الكتب، 2 الكتابة */
  setStop: (stop: number, jump?: boolean) => void;
  setHover: (index: number) => void;
  setBooksVisible: (visible: boolean) => void;
  pickUp: (index: number) => void;
  dispose: () => void;
};

const SKY = "#0f4a57";
const CREAM = "#f3e9d2";
const RED = "#d1481f";
const NAVY = "#1d2b53";
const YELLOW = "#f6d365";
const FOV = 35;
const BOOK_W = 1.5;
const BOOK_H = 2;

const craters = [
  [-5.5, 3, 1.5], [6, 4, 1.2], [4.6, -6, 2.2], [-9, -5, 2.6], [12, 1, 2], [-13, 2, 2], [17, -6, 3], [-18, -6, 3], [20, 4, 1.8], [-21, 4, 1.8],
];
function groundHeight(x: number, z: number) {
  let y = 0.14 * Math.sin(x * 0.7) * Math.cos(z * 0.6) - Math.max(0, -z - 4) ** 2 * 0.012;
  for (const [cx, cz, r] of craters) {
    const d = Math.hypot(x - cx, z - cz) / r;
    if (d < 1) y -= 0.45 * (1 - d * d);
    else if (d < 1.4) y += 0.16 * Math.sin(((d - 1) / 0.4) * Math.PI);
  }
  return y;
}

export function createSpaceScene({ canvas, covers, links, header, rtl, still }: Options): SpaceScene {
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true });
  renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
  renderer.shadowMap.enabled = true;
  const scene = new THREE.Scene();
  scene.background = new THREE.Color(SKY);
  scene.fog = new THREE.Fog(SKY, 26, 60);
  const camera = new THREE.PerspectiveCamera(FOV, 1, 0.1, 120);
  const side = rtl ? -1 : 1; // في العربية تقع الكتب إلى اليسار، باتجاه القراءة

  const paint = (color: string, roughness = 0.7) => new THREE.MeshStandardMaterial({ color, roughness });
  const mat = { cream: paint(CREAM), red: paint(RED, 0.45), navy: paint(NAVY), yellow: paint(YELLOW, 0.5), steel: paint("#b9c9c9", 0.4), teal: paint("#2f8f83") };

  function add(parent: THREE.Object3D, geometry: THREE.BufferGeometry, material: THREE.Material, x = 0, y = 0, z = 0) {
    const mesh = new THREE.Mesh(geometry, material);
    mesh.position.set(x, y, z);
    mesh.castShadow = true;
    mesh.receiveShadow = true;
    parent.add(mesh);
    return mesh;
  }

  // الإضاءة
  scene.add(new THREE.HemisphereLight("#e6f5f2", "#7a6a50", 1.7));
  const sun = new THREE.DirectionalLight("#fff0d0", 2.6);
  sun.castShadow = true;
  sun.shadow.mapSize.set(2048, 2048);
  Object.assign(sun.shadow.camera, { left: -11, right: 11, top: 11, bottom: -11, far: 50 });
  sun.shadow.bias = -0.0006;
  sun.shadow.normalBias = 0.04;
  scene.add(sun, sun.target);

  // سطح القمر
  const ground = new THREE.PlaneGeometry(110, 60, 180, 100).rotateX(-Math.PI / 2);
  const spots = ground.attributes.position;
  for (let i = 0; i < spots.count; i++) spots.setY(i, groundHeight(spots.getX(i), spots.getZ(i)));
  ground.computeVertexNormals();
  add(scene, ground, paint("#e8d9b5", 1)).castShadow = false;
  for (let i = 0; i < 46; i++) {
    // توزيع ثابت لا يتغير مع كل زيارة
    const x = ((i * 37.7) % 64) - 32;
    const z = ((i * 17.3) % 18) - 11;
    if (Math.abs(x) < 4.5 && z > -2.5) continue;
    const r = 0.1 + ((i * 7) % 5) * 0.07;
    add(scene, new THREE.DodecahedronGeometry(r), mat.cream, x, groundHeight(x, z) + r * 0.4, z).rotation.set(i, i * 2, 0);
  }

  // السماء: نجوم وكواكب
  const starAt: number[] = [];
  for (let i = 0; i < 260; i++) starAt.push(((i * 61.8) % 130) - 65, 1 + ((i * 23.1) % 34), -30 - ((i * 7.7) % 10));
  const starShape = new THREE.BufferGeometry().setAttribute("position", new THREE.Float32BufferAttribute(starAt, 3));
  scene.add(new THREE.Points(starShape, new THREE.PointsMaterial({ color: CREAM, size: 2.4, sizeAttenuation: false, fog: false })));
  const far = (color: string) => new THREE.MeshStandardMaterial({ color, roughness: 0.9, fog: false });
  const saturn = new THREE.Group();
  saturn.position.set(-side * 8.5, 9, -20);
  saturn.rotation.set(0.35, 0, side * 0.35);
  scene.add(saturn);
  add(saturn, new THREE.SphereGeometry(1.9, 40, 28), far("#eeb860")).castShadow = false;
  for (const [inner, outer, color] of [[2.5, 3.1, "#f7dfa0"], [3.25, 3.6, "#d98a2b"]] as const) {
    const ring = add(saturn, new THREE.RingGeometry(inner, outer, 72).rotateX(-Math.PI / 2), far(color));
    (ring.material as THREE.Material).side = THREE.DoubleSide;
    ring.castShadow = false;
  }
  add(scene, new THREE.SphereGeometry(1.5, 40, 28), far("#4fa8b8"), side * 10, 5.5, -18).castShadow = false;
  add(scene, new THREE.SphereGeometry(1.1, 40, 28), far("#d9713c"), side * 25, 10, -20).castShadow = false;

  // آلة القصص: مركبة هبوط تطبع الورق
  const machine = new THREE.Group();
  scene.add(machine);
  add(machine, new RoundedBoxGeometry(3.4, 1.9, 2, 6, 0.28), mat.red, 0, 1.75, 0);
  add(machine, new RoundedBoxGeometry(2.8, 0.28, 1.5, 4, 0.12), mat.cream, 0, 2.78, 0);
  add(machine, new RoundedBoxGeometry(2.9, 1.35, 0.12, 4, 0.05), mat.cream, 0, 1.75, 1);
  for (const x of [-1, 1]) {
    for (const z of [-1, 1]) {
      const leg = add(machine, new THREE.CylinderGeometry(0.07, 0.07, 1.25, 12), mat.steel, x * 1.65, 0.6, z * 0.95);
      leg.rotation.set(-z * 0.28, 0, x * 0.35);
      add(machine, new THREE.CylinderGeometry(0.26, 0.3, 0.1, 20), mat.navy, x * 1.88, 0.06, z * 1.12);
    }
  }
  const porthole = add(machine, new THREE.CylinderGeometry(0.42, 0.42, 0.1, 36), mat.navy, -0.85, 1.95, 1.08);
  porthole.rotation.x = Math.PI / 2;
  add(machine, new THREE.TorusGeometry(0.42, 0.06, 12, 40), mat.yellow, -0.85, 1.95, 1.12);
  const needle = add(machine, new THREE.BoxGeometry(0.05, 0.34, 0.03), mat.red, -0.85, 1.95, 1.15);
  add(machine, new RoundedBoxGeometry(1.35, 0.5, 0.06, 3, 0.03), mat.navy, 0.6, 2.05, 1.07);
  const lamps = [0, 1, 2, 3, 4].map((i) =>
    add(machine, new THREE.SphereGeometry(0.1, 18, 14), new THREE.MeshStandardMaterial({ color: YELLOW, emissive: YELLOW, emissiveIntensity: 0.2 }), 0.06 + i * 0.27, 2.05, 1.1),
  );
  for (let i = 0; i < 5; i++) {
    add(machine, new THREE.CylinderGeometry(0.12, 0.13, 0.12, 20), i === 4 ? mat.red : mat.navy, -1.05 + i * 0.52, 1.32, 1.1).rotation.x = Math.PI / 2;
  }
  const dish = new THREE.Group();
  dish.position.set(-1.25, 2.9, -0.4);
  machine.add(dish);
  add(dish, new THREE.CylinderGeometry(0.05, 0.05, 0.8, 10), mat.steel, 0, 0.35, 0);
  const bowl = add(dish, new THREE.SphereGeometry(0.5, 28, 12, 0, Math.PI * 2, 0, 1.1), new THREE.MeshStandardMaterial({ color: CREAM, side: THREE.DoubleSide, roughness: 0.6 }), 0, 1.1, 0.1);
  bowl.rotation.x = -2.1;
  const crank = new THREE.Group();
  crank.position.set(1.72, 1.8, 0);
  machine.add(crank);
  add(crank, new THREE.CylinderGeometry(0.07, 0.07, 0.4, 12), mat.steel, 0.15).rotation.z = Math.PI / 2;
  add(crank, new THREE.BoxGeometry(0.08, 0.6, 0.12), mat.steel, 0.35, 0.25);
  add(crank, new THREE.SphereGeometry(0.15, 18, 14), mat.yellow, 0.42, 0.55);

  const sheet = document.createElement("canvas");
  sheet.width = 256;
  sheet.height = 512;
  const pen = sheet.getContext("2d")!;
  pen.fillStyle = "#fffdf5";
  pen.fillRect(0, 0, 256, 512);
  pen.fillStyle = NAVY;
  for (let y = 36, i = 0; y < 500; y += 30, i++) {
    const width = 130 + ((i * 47) % 70);
    pen.fillRect(rtl ? 228 - width : 28, y, width, 7);
  }
  const paperMap = new THREE.CanvasTexture(sheet);
  paperMap.colorSpace = THREE.SRGBColorSpace;
  const paper = add(machine, new THREE.PlaneGeometry(1.5, 3).translate(0, 1.5, 0), new THREE.MeshStandardMaterial({ map: paperMap, side: THREE.DoubleSide, roughness: 1 }), 0.15, 0, -0.1);
  paper.rotation.x = -0.1;

  // صاروخ صغير يدور في السماء
  const rocket = new THREE.Group();
  scene.add(rocket);
  add(rocket, new THREE.CylinderGeometry(0.28, 0.34, 1, 24), mat.cream);
  add(rocket, new THREE.ConeGeometry(0.28, 0.6, 24), mat.red, 0, 0.8, 0);
  add(rocket, new THREE.SphereGeometry(0.13, 18, 14), mat.teal, 0, 0.2, 0.26);
  for (let i = 0; i < 3; i++) {
    const a = (i / 3) * Math.PI * 2;
    add(rocket, new THREE.BoxGeometry(0.07, 0.45, 0.34), mat.red, Math.sin(a) * 0.38, -0.42, Math.cos(a) * 0.38).rotation.y = a;
  }
  add(rocket, new THREE.ConeGeometry(0.17, 0.6, 16), new THREE.MeshBasicMaterial({ color: YELLOW }), 0, -0.8, 0).rotation.x = Math.PI;

  // الكتب الخمسة
  const pagesMat = paint("#fbf5e4", 1);
  const shelf = new THREE.Group();
  shelf.position.x = side * 18;
  scene.add(shelf);
  const books = covers.map(({ art, color }) => {
    const book = new THREE.Group();
    const board = paint(color, 0.6);
    const map = new THREE.CanvasTexture(art);
    map.colorSpace = THREE.SRGBColorSpace;
    map.anisotropy = renderer.capabilities.getMaxAnisotropy();
    const front = new THREE.MeshStandardMaterial({ map, roughness: 0.55 });
    add(book, new THREE.BoxGeometry(BOOK_W - 0.06, BOOK_H - 0.1, 0.26), pagesMat, -side * 0.02);
    add(book, new THREE.BoxGeometry(BOOK_W, BOOK_H, 0.04), [board, board, board, board, front, board] as unknown as THREE.Material, 0, 0, 0.15);
    add(book, new THREE.BoxGeometry(BOOK_W, BOOK_H, 0.04), board, 0, 0, -0.15);
    add(book, new THREE.BoxGeometry(0.05, BOOK_H, 0.34), board, (-side * BOOK_W) / 2); // الكعب في جهة بداية القراءة
    shelf.add(book);
    return { book, home: new THREE.Vector3(), lift: 0 };
  });

  // مواضع الكاميرا الثلاثة، وتُحسب من جديد عند تغير حجم الشاشة
  const tan = Math.tan(THREE.MathUtils.degToRad(FOV / 2));
  const stops = [0, 1, 2].map(() => ({ eye: new THREE.Vector3(), look: new THREE.Vector3() }));
  let width = 0;
  let height = 0;
  function layout() {
    width = canvas.clientWidth;
    height = canvas.clientHeight;
    if (!width || !height) return;
    renderer.setSize(width, height, false);
    camera.aspect = width / height;
    camera.updateProjectionMatrix();
    const narrow = camera.aspect < 0.95;
    const place = (i: number, h: number, x: number, y: number, swing: number, rise: number) => {
      stops[i].look.set(x, y, 0);
      stops[i].eye.set(x + swing, y + rise, h / (2 * tan));
    };
    const heroH = Math.max(9.8, 5.6 / camera.aspect);
    place(0, heroH, 0, heroH / 2 - 0.9, 0, 0.4);

    const rows = narrow ? [[-1.15, 3.1], [1.15, 3.1], [-1.15, 0], [1.15, 0], [0, -3.1]] : [-2, -1, 0, 1, 2].map((n) => [n * 2.25, -Math.abs(n) * 0.16]);
    books.forEach(({ home }, i) => home.set(side * rows[i][0], (narrow ? 5.6 : 3) + rows[i][1], narrow ? 0 : -0.3 + Math.abs(rows[i][0]) * 0.12));
    if (narrow) {
      // ثلاثة صفوف ارتفاعها 8.4 وحدة، في المساحة بين العنوان وأسفل الشاشة
      const top = header.offsetTop + header.offsetHeight + 22;
      const unit = Math.min(Math.max(height - (width > 640 ? 105 : 56) - top, 200) / 8.4, width / 4.9);
      place(1, height / unit, side * 18, 9.7 - (height / 2 - top) / unit, 0, 0);
    } else {
      const booksH = Math.max(6.8, 12.4 / camera.aspect);
      place(1, booksH, side * 18, 3 + booksH * 0.07, 0, 0.3);
    }

    const writeH = narrow ? 13 : 7.6;
    if (narrow) place(2, writeH, 0, 4.2 - writeH * 0.36, side * 2, 2.5);
    else place(2, writeH, -side * writeH * camera.aspect * 0.23, 2.5, side * 4.5, 1.4);
  }

  let target = 0;
  let stop = 0;
  let hover = -1;
  let picked = -1;
  const look = new THREE.Vector3();
  const v = new THREE.Vector3();
  const ease = (x: number) => x * x * (3 - 2 * x);

  let before = 0;
  function frame(ms: number) {
    // الحركة محسوبة بالوقت، فتبقى سرعتها واحدة على كل الأجهزة
    const step = Math.min(0.25, (ms - before) / 1000);
    before = ms;
    const glide = (speed: number) => 1 - Math.exp(-speed * step);
    const time = still ? 0 : ms / 1000;
    stop = still ? target : stop + (target - stop) * glide(5);
    const from = Math.min(1, Math.floor(stop));
    const k = ease(THREE.MathUtils.clamp(stop - from, 0, 1));
    camera.position.lerpVectors(stops[from].eye, stops[from + 1].eye, k);
    look.lerpVectors(stops[from].look, stops[from + 1].look, k);
    camera.lookAt(look);
    sun.target.position.set(look.x, 0, 0);
    sun.position.set(look.x - side * 7, 13, 9);

    const print = THREE.MathUtils.clamp(stop - 1, 0, 1);
    paper.position.y = 0.55 + print * 1.6 + Math.sin(time * 1.4) * 0.04;
    needle.rotation.z = Math.sin(time * 1.8) * 0.8;
    crank.rotation.x = stop * 5;
    dish.rotation.y = Math.sin(time * 0.4) * 0.7;
    lamps.forEach((lamp, i) => ((lamp.material as THREE.MeshStandardMaterial).emissiveIntensity = Math.floor(time * 2) % 5 === i ? 1.3 : 0.15));
    const lap = time * 0.22 + 0.6;
    rocket.position.set(Math.cos(lap) * 7.5, 4.6 + Math.sin(lap * 2) * 0.7, -5 + Math.sin(lap) * 4);
    rocket.rotation.set(0.2, 0, Math.sin(lap) > 0 ? 1.1 : -1.1);

    const booksNear = Math.abs(stop - 1) < 0.5 && picked < 0;
    books.forEach((b, i) => {
      b.lift += ((hover === i || picked === i ? 1 : 0) - b.lift) * glide(9);
      if (picked === i) {
        // يقترب الكتاب من القارئ قبل الانتقال إلى صفحته
        v.copy(look).lerp(camera.position, 0.62).sub(shelf.position);
        b.book.position.lerp(v, glide(6));
        b.book.rotation.set(b.book.rotation.x * (1 - glide(6)), b.book.rotation.y * (1 - glide(6)), 0);
        return;
      }
      b.book.position.copy(b.home);
      b.book.position.y += Math.sin(time * 1.1 + i * 1.3) * 0.07 + b.lift * 0.14;
      b.book.position.z += b.lift * 0.6;
      b.book.rotation.set(-0.04, side * (0.3 - b.lift * 0.5) + Math.sin(time * 0.7 + i) * 0.05, 0);

      const link = links[i];
      if (!link) return;
      const corner = (sx: number, sy: number) => {
        v.set((sx * BOOK_W) / 2, (sy * BOOK_H) / 2, 0).add(b.home).add(shelf.position).project(camera);
        return [((v.x + 1) / 2) * width, ((1 - v.y) / 2) * height];
      };
      const [x0, y0] = corner(-1, 1);
      const [x1, y1] = corner(1, -1);
      link.style.transform = `translate(${x0}px, ${y0}px)`;
      link.style.width = `${x1 - x0}px`;
      link.style.height = `${y1 - y0}px`;
      link.style.opacity = booksNear ? "1" : "0";
      link.style.pointerEvents = booksNear ? "auto" : "none";
    });
    renderer.render(scene, camera);
  }

  layout();
  const watcher = new ResizeObserver(layout);
  watcher.observe(canvas);
  watcher.observe(header);
  renderer.setAnimationLoop(frame);

  return {
    setStop(next, jump) {
      if (!Number.isFinite(next)) return; // الصفحة لم تأخذ مقاسها بعد
      target = THREE.MathUtils.clamp(next, 0, 2); // السحب فوق أعلى الصفحة يعطي قيمة سالبة
      if (jump) stop = target;
    },
    setHover: (index) => void (hover = index),
    setBooksVisible: (visible) => void (shelf.visible = visible),
    pickUp: (index) => void (picked = index),
    dispose() {
      renderer.setAnimationLoop(null);
      watcher.disconnect();
      scene.traverse((o) => {
        if (!(o instanceof THREE.Mesh || o instanceof THREE.Points)) return;
        o.geometry.dispose();
        for (const m of [o.material].flat()) {
          if ("map" in m && m.map instanceof THREE.Texture) m.map.dispose();
          m.dispose();
        }
      });
      renderer.dispose();
    },
  };
}
