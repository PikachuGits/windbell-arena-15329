// Entries are completed frame numbers BEFORE the key event. All keys are released
// immediately except guard, which stays down for seven simulation ticks.
export const rounds = [
  { guards: [199, 290, 388, 522, 620], end: 650, hp: 100, blasts: 1 },
  { guards: [170, 269, 367, 492, 590, 688], end: 706, hp: 100, blasts: 2 },
  { guards: [152, 246, 326, 447, 540, 621, 729], end: 759, hp: 100, blasts: 2 },
]
export function sequence(round) {
  return round.guards.flatMap((f, i) => [
    [f, 'Space', 'down'],
    [f + 7, 'Space', 'up'],
    [f + 14, (i + 1) % 3 ? 'k' : 'l', 'press'],
  ])
}
