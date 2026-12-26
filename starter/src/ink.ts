export const canvas = document.querySelector('canvas')!
export const c = canvas.getContext('2d')!
export const dark = '#172034',
  gold = '#ffd584',
  paper = '#fff1cc',
  red = '#df4232',
  mint = '#66f2d8'
export function local(x: number, y: number, scaleX = 1, scaleY = scaleX, rot = 0) {
  c.save()
  c.translate(x, y)
  c.rotate(rot)
  c.scale(scaleX, scaleY)
}
export function end() {
  c.restore()
}
export function path(fill: string, points: number[], w = 0, edge = dark) {
  c.beginPath()
  c.moveTo(points[0], points[1])
  for (let i = 2; i < points.length; i += 2) c.lineTo(points[i], points[i + 1])
  if (fill) {
    c.closePath()
    c.fillStyle = fill
    c.fill()
  }
  if (w) {
    c.lineWidth = w
    c.strokeStyle = edge
    c.stroke()
  }
}
export function line(color: string, width: number, ...points: number[]) {
  path('', points, width, color)
}
export function oval(color: string, x: number, y: number, a: number, b = a, w = 0, edge = dark) {
  c.beginPath()
  c.ellipse(x, y, a, b, 0, 0, Math.PI * 2)
  c.fillStyle = color
  c.fill()
  if (w) {
    c.strokeStyle = edge
    c.lineWidth = w
    c.stroke()
  }
}
export function rect(color: string | CanvasGradient, x: number, y: number, w: number, h: number) {
  c.fillStyle = color
  c.fillRect(x, y, w, h)
}
export function grad(y: number, h: number, ...colors: string[]) {
  const g = c.createLinearGradient(0, y, 0, y + h)
  colors.forEach((s, i) => g.addColorStop(i / (colors.length - 1), s))
  return g
}
export function text(
  t: string,
  x: number,
  y: number,
  size: number,
  color = paper,
  align: CanvasTextAlign = 'center',
  serif = false,
) {
  c.fillStyle = color
  c.font =
    '900 ' +
    size +
    'px ' +
    (serif
      ? '"Songti SC","STSong","Noto Serif CJK SC",serif'
      : '"PingFang SC","Microsoft Yahei","Noto Sans CJK SC",sans-serif')
  c.textAlign = align
  c.textBaseline = 'middle'
  c.fillText(t, x, y)
}
export function diamond(x: number, y: number, r: number, col: string) {
  path(col, [x - r, y, x, y - r, x + r, y, x, y + r])
}
export function bell(x: number, y: number, s: number, bright = true) {
  local(x, y, s)
  const base = bright ? gold : '#66606a'
  oval(dark, 0, 13, 5)
  oval(base, 0, -11, 5, 5, 2)
  path(base, [-13, 10, -9, 3, -8, -6, 0, -11, 8, -6, 9, 3, 13, 10], 2)
  path(bright ? '#bf582d' : '#434153', [3, -8, 8, -5, 9, 4, 12, 9, -9, 9, 2, 3])
  line(dark, 2, -10, 5, 10, 5)
  line(bright ? paper : '#817980', 2, -5, -4, -6, 1)
  end()
}
