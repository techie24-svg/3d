import * as THREE from "three";
import { parse, type Font } from "opentype.js";
import * as ClipperLib from "clipper-lib";
import { colorHex, type ColorName } from "./colors";
import type { FontKey } from "./fonts";

// All sizes are in millimetres, like the slicer.
const FONT_SIZE = 14;
const BASE_THICKNESS = 1.6;
const TEXT_HEIGHT = 1.0;
const OUTLINE_WIDTH = 2.5;
const STEM_WIDTH = 7;
const STEM_LENGTH = 70;
const PRONG_WIDTH = 2.2;
const PRONG_GAP = 1.6;
const PRONG_LENGTH = 62;
const CLIPPER_SCALE = 1000;
const CURVE_DIVISIONS = 8;

const fontCache = new Map<FontKey, Promise<Font>>();

export function loadFont3d(key: FontKey): Promise<Font> {
  const cached = fontCache.get(key);
  if (cached) return cached;
  const loading = fetch(`/fonts/3d/${key}.ttf`)
    .then((res) => {
      if (!res.ok) throw new Error(`Could not load font ${key}`);
      return res.arrayBuffer();
    })
    .then((buffer) => parse(buffer));
  fontCache.set(key, loading);
  return loading;
}

// Letter outlines, centred on the origin. Font units are y-down, three.js is y-up.
function textShapes(font: Font, text: string): THREE.Shape[] {
  const box = font.getPath(text, 0, 0, FONT_SIZE).getBoundingBox();
  const originX = -(box.x1 + box.x2) / 2;
  const originY = -(box.y1 + box.y2) / 2;
  const shapePath = new THREE.ShapePath();
  for (const c of font.getPath(text, originX, originY, FONT_SIZE).commands) {
    switch (c.type) {
      case "M":
        shapePath.moveTo(c.x, -c.y);
        break;
      case "L":
        shapePath.lineTo(c.x, -c.y);
        break;
      case "Q":
        shapePath.quadraticCurveTo(c.x1, -c.y1, c.x, -c.y);
        break;
      case "C":
        shapePath.bezierCurveTo(c.x1, -c.y1, c.x2, -c.y2, c.x, -c.y);
        break;
      case "Z":
        shapePath.currentPath?.closePath();
        break;
      default: {
        const unreachable: never = c;
        throw new Error(`Unknown path command: ${JSON.stringify(unreachable)}`);
      }
    }
  }
  return shapePath.toShapes();
}

// The plate behind the letters: every letter grown outwards, merged into one outline.
// Counters (the hole in an O, for example) are filled in, so the plate is solid behind the letters.
function outlineShapes(letters: THREE.Shape[]): THREE.Shape[] {
  const subject: ClipperLib.Path[] = letters.map((letter) => {
    const path = letter
      .getPoints(CURVE_DIVISIONS)
      .map((p) => ({ X: Math.round(p.x * CLIPPER_SCALE), Y: Math.round(p.y * CLIPPER_SCALE) }));
    return ClipperLib.Clipper.Orientation(path) ? path : path.reverse();
  });
  const offset = new ClipperLib.ClipperOffset();
  offset.AddPaths(subject, ClipperLib.JoinType.jtRound, ClipperLib.EndType.etClosedPolygon);
  const grown: ClipperLib.Paths = [];
  offset.Execute(grown, OUTLINE_WIDTH * CLIPPER_SCALE);
  return grown
    .filter((path) => ClipperLib.Clipper.Orientation(path))
    .map((path) => new THREE.Shape(path.map((p) => new THREE.Vector2(p.X / CLIPPER_SCALE, p.Y / CLIPPER_SCALE))));
}

function material(color: ColorName): THREE.MeshStandardMaterial {
  return new THREE.MeshStandardMaterial({ color: colorHex(color), roughness: 0.55, metalness: 0 });
}

function bar(width: number, length: number, topY: number, x: number, mat: THREE.Material): THREE.Mesh {
  const mesh = new THREE.Mesh(new THREE.BoxGeometry(width, length, BASE_THICKNESS), mat);
  mesh.position.set(x, topY - length / 2, BASE_THICKNESS / 2);
  return mesh;
}

// Lies flat on the bed (z = 0 is the bed), like a model in the slicer.
export function buildBookmark(font: Font, text: string, baseColor: ColorName, textColor: ColorName): THREE.Group {
  const letters = textShapes(font, text);
  const plate = outlineShapes(letters);
  const baseMat = material(baseColor);
  const group = new THREE.Group();

  const head = new THREE.Mesh(
    new THREE.ExtrudeGeometry(plate, { depth: BASE_THICKNESS, bevelEnabled: false, curveSegments: CURVE_DIVISIONS }),
    baseMat,
  );
  group.add(head);

  head.geometry.computeBoundingBox();
  const headBottom = head.geometry.boundingBox?.min.y ?? 0;
  const stemTop = headBottom + 1; // overlaps the plate so there is no gap
  const prongX = STEM_WIDTH / 2 + PRONG_GAP + PRONG_WIDTH / 2;
  group.add(bar(STEM_WIDTH, STEM_LENGTH, stemTop, 0, baseMat));
  group.add(bar(PRONG_WIDTH, PRONG_LENGTH, stemTop, -prongX, baseMat));
  group.add(bar(PRONG_WIDTH, PRONG_LENGTH, stemTop, prongX, baseMat));

  const raised = new THREE.Mesh(
    new THREE.ExtrudeGeometry(letters, { depth: TEXT_HEIGHT, bevelEnabled: false, curveSegments: CURVE_DIVISIONS }),
    material(textColor),
  );
  raised.position.z = BASE_THICKNESS;
  group.add(raised);

  return group;
}

export function disposeGroup(group: THREE.Group): void {
  const materials = new Set<THREE.Material>();
  group.traverse((obj) => {
    if (obj instanceof THREE.Mesh) {
      obj.geometry.dispose();
      materials.add(obj.material as THREE.Material);
    }
  });
  materials.forEach((m) => m.dispose());
}
