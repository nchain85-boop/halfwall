export type Lang = 'en' | 'zh';

export const strings = {
  en: {
    other: '中文', otherLabel: '切换到中文',
    title: '半墙 Halfwall: a small flat, yours to turn',
    flat: 'A 3D model of a small flat. Drag to turn it, or use the arrow keys. Plus and minus zoom. Escape shows the whole flat.',
    styles: 'Style', rooms: 'Rooms',
    style: { cream: 'Cream', retro: 'Retro', dark: 'Dark', japan: 'Japanese' },
    room: { all: 'Whole flat', living: 'Living room', bedroom: 'Bedroom', kitchen: 'Kitchen', study: 'Study' },
    roomShort: { all: 'All', living: 'Living', bedroom: 'Bedroom', kitchen: 'Kitchen', study: 'Study' },
    hour: 'Time of day',
    slot: { sofa: 'Sofa', armchair: 'Armchair', table: 'Coffee table', media: 'TV unit', rug: 'Rug', lamp: 'Floor lamp', plant: 'Plant', bed: 'Bed', bedside: 'Bedside table', wardrobe: 'Wardrobe', kitchen: 'Kitchen', dining: 'Dining set', desk: 'Desk', chair: 'Desk chair', shelf: 'Shelf' },
    cm: 'cm', close: 'Close', before: 'Previous piece', after: 'Next piece', choices: (n: string) => `Choices for ${n.toLowerCase()}`,
    total: 'Total', bill: (t: string) => `Your list, ${t}`, list: 'Your list', now: (n: string, t: string) => `${n}. Total ${t}.`,
    made: 'Prices are invented, in yuan.', covers: 'The dining set is a table and its seats, and the kitchen includes the fridge. Walls, floors and small things on display aren’t in the total.',
    save: 'Save this design', copy: 'Copy link', copied: 'Link copied', copyFail: 'Copy this link:', saved: 'Saved on this device', saveFull: 'This browser won’t store designs. Copy the link instead.',
    mine: 'Saved designs', open: 'Open', remove: 'Delete', removed: 'Design deleted', undo: 'Undo', replaced: 'Your swaps were replaced', restored: 'Your swaps are back',
    send: 'Send to a designer', sendIntro: 'This is a demo. Your request stays on this device and nobody else sees it.', name: 'Your name', contact: 'WeChat or email', note2: 'Anything the designer should know?', optional: 'optional',
    needName: 'Enter a name so the studio knows who it’s from.', sendNow: 'Send request', back: 'Back to your list', sent: 'Sent to the studio', sentText: 'See it the way the studio would, with the full item list.', studio: 'Open the studio’s page', sendFail: 'This browser won’t store the request. Turn off private browsing and try again.',
    badLink: 'That link is incomplete, so here is the flat as it comes.',
    note: 'Halfwall is an invented studio. The furniture and prices are made up too.',
    failed: 'This flat needs 3D graphics, and they are switched off in this browser. Try another browser, or turn on hardware acceleration in its settings.',
    when: ['Early morning', 'Morning', 'Midday', 'Afternoon', 'Sunset', 'Dusk', 'Evening', 'Late night'],
  },
  zh: {
    other: 'EN', otherLabel: 'Switch to English',
    title: '半墙 Halfwall：可以转着看的小公寓',
    flat: '小公寓的 3D 模型。拖动即可旋转，也可以用方向键；按加号或减号缩放，按 Esc 查看全屋。',
    styles: '风格', rooms: '房间',
    style: { cream: '奶油风', retro: '复古风', dark: '暗调风', japan: '日式风' },
    room: { all: '全屋', living: '客厅', bedroom: '卧室', kitchen: '厨房', study: '书房' },
    roomShort: { all: '全屋', living: '客厅', bedroom: '卧室', kitchen: '厨房', study: '书房' },
    hour: '时间',
    slot: { sofa: '沙发', armchair: '单椅', table: '茶几', media: '电视柜', rug: '地毯', lamp: '落地灯', plant: '绿植', bed: '床', bedside: '床头柜', wardrobe: '衣柜', kitchen: '整体厨房', dining: '餐桌椅', desk: '书桌', chair: '工作椅', shelf: '置物架' },
    cm: '厘米', close: '关闭', before: '上一件', after: '下一件', choices: (n: string) => `${n}的选择`,
    total: '合计', bill: (t: string) => `我的清单，${t}`, list: '我的清单', now: (n: string, t: string) => `${n}，合计 ${t}。`,
    made: '价格为虚构，单位为人民币。', covers: '餐桌椅含餐桌和座椅，整体厨房含冰箱。墙面、地面和摆件不计入合计。',
    save: '保存这个方案', copy: '复制链接', copied: '链接已复制', copyFail: '请复制这个链接：', saved: '已保存在本设备', saveFull: '当前浏览器无法保存方案，请改用复制链接。',
    mine: '已保存的方案', open: '打开', remove: '删除', removed: '方案已删除', undo: '撤销', replaced: '你换过的家具已被替换', restored: '已恢复你换过的家具',
    send: '发给设计师', sendIntro: '这是演示。你的需求只保存在本设备上，其他人看不到。', name: '称呼', contact: '微信或邮箱', note2: '还有什么想告诉设计师？', optional: '选填',
    needName: '请填写称呼，方便工作室知道是谁发来的。', sendNow: '发送需求', back: '返回清单', sent: '已发给工作室', sentText: '看看工作室收到的样子，里面有完整的家具清单。', studio: '打开工作室页面', sendFail: '当前浏览器无法保存需求，请关闭无痕模式后重试。',
    badLink: '链接不完整，已打开默认的公寓。',
    note: '半墙是虚构的设计工作室，家具和价格也都是虚构的。',
    failed: '这间公寓需要 3D 图形功能，但当前浏览器没有开启。请换一个浏览器，或在设置里打开硬件加速。',
    when: ['清晨', '上午', '中午', '下午', '日落', '黄昏', '晚上', '深夜'],
  },
} as const;

const EDGES = [8, 11.5, 13.5, 17, 18.5, 19.6, 22.5];
export const partOfDay = (h: number) => { const i = EDGES.findIndex((e) => h < e); return i < 0 ? 7 : i; };
export const clockText = (h: number) => {
  const m = Math.round(h * 60 / 5) * 5, H = Math.floor(m / 60) % 24;
  return `${H}:${String(m % 60).padStart(2, '0')}`;
};
