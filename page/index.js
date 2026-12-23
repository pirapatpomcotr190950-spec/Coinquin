import * as ui from '@zos/ui'
import { localStorage } from '@zos/storage'

let s = null, view = 'map', scene = 'out', hx = 183, hy = 220, num = '', sure = false
let list = [], hero = [], hud = null

const make = (type, props) => { const w = ui.createWidget(type, props); list.push(w); return w }
const box = (x, y, w, h, color, radius = 0) => make(ui.widget.FILL_RECT, { x, y, w, h, color, radius })
const text = (x, y, w, t, size = 24, color = 0xffffff) =>
  make(ui.widget.TEXT, { x, y, w, h: size + 14, text: t, text_size: size, color, align_h: ui.align.CENTER_H, align_v: ui.align.CENTER_V })
const btn = (x, y, w, h, t, fn, bg = 0x26262f) =>
  make(ui.widget.BUTTON, { x, y, w, h, text: t, text_size: 26, color: 0xffffff, normal_color: bg, press_color: 0x555566, radius: 12, click_func: fn })
const save = () => localStorage.setItem('cq', JSON.stringify(s))

function person(x, y, shirt, hair) {
  return [[2, 0, 20, 8, hair], [4, 6, 16, 12, 0xf0bd8e], [8, 10, 3, 3, 0x111111], [14, 10, 3, 3, 0x111111], [2, 18, 20, 12, shirt], [4, 30, 6, 6, 0x3d4f7a], [14, 30, 6, 6, 0x3d4f7a]]
    .map(([dx, dy, w, h, c]) => ({ w: box(x + dx, y + dy, w, h, c), dx, dy, sw: w, sh: h, c }))
}

function draw() {
  list.forEach((w) => ui.deleteWidget(w))
  list = []
  if (!s) return keypad('เงินตั้งต้น')
  if (s.hp <= 0) return over()
  if (view !== 'map') return keypad({ out: 'ร้านค้า: รายจ่าย', in: 'เมียให้: รายรับ', save: 'แปลงผัก: ออม' }[view])
  map()
}

function map() {
  if (scene === 'out') {
    box(0, 64, 390, 280, 0x5c9e44)
    box(0, 64, 40, 280, 0x38bdf8)
    box(175, 160, 40, 184, 0xa89f91)
    box(215, 180, 130, 30, 0xa89f91)
    box(120, 72, 150, 40, 0xc8362e)
    box(130, 112, 130, 48, 0xf8fafc)
    box(177, 120, 36, 40, 0x1e293b)
    box(286, 96, 94, 24, 0x2563eb)
    box(292, 120, 82, 44, 0xfef3c7)
    text(286, 92, 94, 'ร้านค้า', 20)
    box(260, 250, 110, 80, 0x78350f)
    const n = Math.min(12, Math.ceil(s.sv / 500))
    for (let i = 0; i < n; i++) box(270 + (i % 4) * 24, 258 + Math.floor(i / 4) * 24, 14, 14, [0xf97316, 0xef4444, 0xa855f7][i % 3], 7)
    person(132, 160, 0xec4899, 0x78350f)
    box(226, 148, 26, 18, 0xfbbf24, 6)
    box(244, 136, 16, 16, 0xfbbf24, 5)
    box(60, 90, 40, 40, 0x166534, 20)
    box(60, 270, 40, 40, 0x166534, 20)
  } else {
    box(0, 64, 390, 280, 0xb45309)
    box(0, 64, 390, 60, 0xfef3c7)
    box(30, 140, 70, 100, 0x1e3a8a)
    box(36, 146, 58, 22, 0xffffff)
    box(140, 200, 110, 60, 0x991b1b)
    person(260, 140, 0xec4899, 0x78350f)
    text(230, 108, 80, 'รายรับ', 20, 0x78350f)
    box(165, 334, 60, 10, 0x111827)
  }
  hud = text(40, 8, 310, '', 24)
  text(40, 36, 310, 'ออม ' + s.sv + ' ฿', 20, 0xff9999)
  hud.setProperty(ui.prop.TEXT, 'เลือด ' + s.hp + ' ฿')
  hero = person(hx, hy, 0x26262f, 0x111111)
  btn(39, 356, 72, 64, '◀', () => move(-20, 0))
  btn(119, 356, 72, 64, '▲', () => move(0, -20))
  btn(199, 356, 72, 64, '▼', () => move(0, 20))
  btn(279, 356, 72, 64, '▶', () => move(20, 0))
}

function open(v, x, y) { view = v; hx = x; hy = y; num = ''; draw() }

function move(dx, dy) {
  const x = Math.max(44, Math.min(364, hx + dx)), y = Math.max(64, Math.min(308, hy + dy)), c = x + 12
  if (scene === 'out') {
    if (c >= 170 && c <= 220 && y <= 160) { scene = 'in'; hx = 183; hy = 280; return draw() }
    if (c >= 286 && y <= 165) return open('out', 303, 180)
    if (c >= 260 && y >= 230) return open('save', 219, 220)
    if (c >= 120 && c <= 270 && y <= 160) return
  } else {
    if (c >= 165 && c <= 225 && y >= 300) { scene = 'out'; hx = 183; hy = 180; return draw() }
    if (Math.abs(x - 260) <= 30 && Math.abs(y - 140) <= 40) return open('in', 183, 200)
    if (y < 110) return
  }
  hx = x; hy = y
  hero.forEach((p) => p.w.setProperty(ui.prop.MORE, { x: hx + p.dx, y: hy + p.dy, w: p.sw, h: p.sh, color: p.c }))
}

function keypad(title) {
  text(40, 12, 310, title, 26, 0xffd700)
  text(40, 56, 310, num || '0', 44)
  const keys = ['1', '2', '3', '4', '5', '6', '7', '8', '9', 'ลบ', '0', 'ตกลง']
  keys.forEach((k, i) => btn(39 + (i % 3) * 106, 120 + Math.floor(i / 3) * 62, 100, 56, k, () => press(k), k === 'ตกลง' ? 0x16a34a : 0x26262f))
  if (s) btn(95, 376, 200, 52, 'กลับ', () => { view = 'map'; draw() })
}

function press(k) {
  if (k === 'ลบ') num = num.slice(0, -1)
  else if (k !== 'ตกลง') { if (num.length < 7) num += k }
  else {
    const n = Number(num)
    if (!n) return
    if (!s) s = { hp: n, sv: 0 }
    else if (view === 'in') s.hp += n
    else if (view === 'out') s.hp = Math.max(0, s.hp - n)
    else if (n < s.hp) { s.hp -= n; s.sv += n }
    else return
    view = 'map'; num = ''; save()
  }
  draw()
}

function over() {
  text(40, 110, 310, 'เงินหมด จบเกม', 34, 0xff6666)
  text(40, 180, 310, 'เงินออม ' + s.sv + ' ฿', 28)
  btn(65, 290, 260, 72, sure ? 'แตะอีกครั้งเพื่อลบ' : 'เริ่มใหม่', () => {
    if (!sure) { sure = true; return draw() }
    sure = false; s = null; view = 'map'; scene = 'out'; hx = 183; hy = 220; localStorage.removeItem('cq'); draw()
  })
}

Page({
  build() {
    const raw = localStorage.getItem('cq')
    if (raw) s = JSON.parse(raw)
    draw()
  }
})
