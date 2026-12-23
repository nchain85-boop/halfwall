/** Everything with a price. No 3D in here, so the studio's page can use it too. */
export const STYLES = ['cream', 'retro', 'dark', 'japan'] as const;
export type StyleId = (typeof STYLES)[number];
export const SLOTS = ['sofa', 'armchair', 'table', 'media', 'rug', 'lamp', 'plant', 'bed', 'bedside', 'wardrobe', 'kitchen', 'dining', 'desk', 'chair', 'shelf'] as const;
export type SlotId = (typeof SLOTS)[number];
export const ROOM_SLOTS = {
  living: ['sofa', 'armchair', 'table', 'media', 'rug', 'lamp', 'plant'], bedroom: ['bed', 'bedside', 'wardrobe'],
  kitchen: ['kitchen', 'dining'], study: ['desk', 'chair', 'shelf'],
} as const satisfies Record<string, readonly SlotId[]>;
export type RoomKey = keyof typeof ROOM_SLOTS;
export const ROOM_KEYS = Object.keys(ROOM_SLOTS) as RoomKey[];
export const roomOf = (s: SlotId) => ROOM_KEYS.find((r) => (ROOM_SLOTS[r] as readonly SlotId[]).includes(s))!;

/** Width, depth and height in centimetres, measured from the 3D pieces. Prices in yuan. All invented. */
export interface Product { en: string; zh: string; size: [number, number, number]; price: number }
const P = (en: string, zh: string, w: number, d: number, h: number, price: number): Product => ({ en, zh, size: [w, d, h], price });

export const CATALOG: Record<SlotId, Record<StyleId, Product>> = {
  sofa: { cream: P('Cloud', '云朵', 216, 97, 86, 8680), retro: P('Corduroy', '灯芯绒', 218, 88, 84, 6980), dark: P('Low leather', '低背皮艺', 219, 92, 84, 12800), japan: P('Cedar slat', '杉木格栅', 214, 91, 74, 7480) },
  armchair: { cream: P('Teddy tub', '泰迪绒圈椅', 86, 83, 72, 3280), retro: P('Mustard tube', '芥黄钢管椅', 70, 71, 81, 1980), dark: P('Leather sling', '真皮单椅', 71, 76, 90, 3680), japan: P('Zaisu', '和室椅', 51, 58, 54, 890) },
  table: { cream: P('Pebble pair', '鹅卵石双几', 132, 84, 46, 1880), retro: P('Terrazzo', '水磨石圆几', 90, 90, 41, 1480), dark: P('Marble block', '大理石方几', 115, 72, 39, 3280), japan: P('Tea table', '矮脚茶桌', 102, 62, 35, 1280) },
  media: { cream: P('Fluted oak', '弧形橡木柜', 186, 44, 50, 3480), retro: P('Walnut', '胡桃木边柜', 186, 43, 63, 3980), dark: P('Long slat', '格栅长柜', 193, 42, 49, 4280), japan: P('Tansu', '和式抽屉柜', 184, 43, 43, 3280) },
  rug: { cream: P('Pebble', '鹅卵石绒毯', 257, 171, 4, 1280), retro: P('Arcs', '圆弧几何', 259, 172, 2, 980), dark: P('Grid', '格线羊毛毯', 256, 176, 2, 1580), japan: P('Igusa mat', '蔺草席', 250, 172, 2, 860) },
  lamp: { cream: P('Mushroom', '蘑菇灯', 77, 75, 170, 980), retro: P('Chrome arc', '镀铬弧形灯', 138, 178, 201, 1180), dark: P('Light bar', '线性灯', 119, 51, 189, 1480), japan: P('Paper globe', '和纸圆灯', 78, 72, 172, 760) },
  plant: { cream: P('Olive tree', '橄榄树', 55, 56, 159, 680), retro: P('Rubber plant', '橡皮树', 70, 71, 181, 320), dark: P('Snake plant', '虎尾兰', 52, 50, 161, 360), japan: P('Red maple', '红枫', 71, 64, 149, 880) },
  bed: { cream: P('Scallop', '贝壳床', 174, 219, 104, 6280), retro: P('Cane', '藤编床', 170, 208, 105, 5480), dark: P('Leather panel', '皮革拼块床', 206, 213, 99, 8680), japan: P('Tatami', '榻榻米床', 172, 210, 63, 4680) },
  bedside: { cream: P('Drum', '圆筒柜', 42, 44, 46, 980), retro: P('Walnut', '胡桃木单抽', 44, 38, 51, 780), dark: P('Marble top', '大理石方柜', 46, 40, 46, 1180), japan: P('Cedar', '杉木小几', 40, 36, 35, 560) },
  wardrobe: { cream: P('Arches', '拱门衣柜', 118, 59, 208, 5280), retro: P('Cane doors', '藤编门衣柜', 116, 60, 194, 4980), dark: P('Smoked glass', '茶色玻璃柜', 118, 60, 212, 7680), japan: P('Shoji', '障子移门柜', 124, 63, 200, 5680) },
  kitchen: { cream: P('Butter', '奶油黄', 324, 63, 188, 26800), retro: P('Sage', '鼠尾草绿', 317, 63, 162, 23800), dark: P('Black marble', '黑色大理石', 323, 63, 210, 38800), japan: P('Cedar', '杉木', 318, 63, 186, 25800) },
  dining: { cream: P('Tulip', '郁金香圆桌', 95, 95, 75, 4280), retro: P('Chrome', '镀铬圆桌', 95, 95, 74, 3280), dark: P('White marble', '白色大理石', 116, 72, 75, 6880), japan: P('Bench set', '条凳方桌', 96, 80, 72, 3680) },
  desk: { cream: P('Twin drums', '双圆筒桌', 123, 59, 75, 2680), retro: P('Typist', '打字员书桌', 120, 56, 85, 2280), dark: P('Black oak', '黑橡木桌', 124, 58, 75, 2980), japan: P('Trestle', '支架书桌', 122, 56, 74, 2180) },
  chair: { cream: P('Teddy', '泰迪绒椅', 48, 48, 81, 1180), retro: P('Swivel', '灯芯绒转椅', 50, 53, 89, 980), dark: P('Ribbed', '条纹皮转椅', 59, 57, 106, 2680), japan: P('Bentwood', '曲木椅', 57, 47, 73, 1280) },
  shelf: { cream: P('Arcade', '连拱柜', 82, 32, 100, 1680), retro: P('Yellow steel', '黄色钢柜', 87, 39, 79, 2380), dark: P('Steel grid', '方格钢架', 82, 34, 106, 1980), japan: P('Staggered', '错落搁架', 86, 34, 111, 1480) },
};

export type Items = Record<SlotId, StyleId>;
export const setOf = (s: StyleId) => Object.fromEntries(SLOTS.map((k) => [k, s])) as Items;
export const totalOf = (items: Items) => SLOTS.reduce((n, k) => n + CATALOG[k][items[k]].price, 0);
export const yuan = (n: number) => '¥' + n.toLocaleString('en-US');
export const sizeText = (p: Product) => p.size.join(' × ');
export const thumb = (slot: SlotId, s: StyleId) => `${import.meta.env.BASE_URL}thumbs/${slot}-${s}.webp`;
