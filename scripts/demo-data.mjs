// Datos de demostración para capturas y pruebas manuales en modo local (sin cuenta).
// Inyecta en localStorage el mismo formato que guardan los repositorios locales
// (app/services/localToolDocs.ts y localUserData.ts). Nombres ficticios.
//
// Uso con Playwright:
//   import { applyDemoData } from './demo-data.mjs'
//   await applyDemoData(context, { theme: 'dark' })

const ts = '2026-11-28T18:00:00.000Z'

export const DEMO_IDS = {
  session: 'demo-session',
  board: 'demo-board',
  training: 'demo-training-1',
  match: 'demo-match',
  collection: 'demo-collection',
}

const players = [
  ['p1', 'Álex P.', 1, 'gk'],
  ['p2', 'Bruno L.', 2, 'def'],
  ['p3', 'Carla M.', 4, 'def'],
  ['p4', 'Dani R.', 5, 'def'],
  ['p5', 'Eric S.', 3, 'def'],
  ['p6', 'Iker V.', 6, 'mid'],
  ['p7', 'Lucía G.', 8, 'mid'],
  ['p8', 'Marcos T.', 10, 'mid'],
  ['p9', 'Nora F.', 7, 'fwd'],
  ['p10', 'Óscar D.', 9, 'fwd'],
  ['p11', 'Pablo C.', 11, 'fwd'],
  ['p12', 'Rubén A.', 13, 'gk'],
  ['p13', 'Sara B.', 14, 'mid'],
  ['p14', 'Teo N.', 15, 'def'],
  ['p15', 'Unai E.', 16, 'fwd'],
].map(([id, name, number, position]) => ({ id, name, number, position, notes: '' }))

const ids = players.map((p) => p.id)
const att = (absent = [], excused = []) =>
  Object.fromEntries(
    ids.map((id) => [
      id,
      absent.includes(id) ? 'absent' : excused.includes(id) ? 'excused' : 'present',
    ]),
  )

const doc = (id, kind, name, data, updatedAt = ts) => ({
  id,
  kind,
  name,
  createdAt: '2026-09-01T10:00:00.000Z',
  updatedAt,
  data,
})

export const toolDocs = [
  doc('demo-squad', 'squad', 'Plantilla', { players }),
  doc(DEMO_IDS.training, 'training', 'Martes · Salida de balón', {
    date: '2026-11-25',
    attendance: att(['p15'], ['p12']),
    notes: 'Buena intensidad en el rondo. Repetir la salida con tres centrales el jueves.',
  }),
  doc('demo-training-2', 'training', 'Jueves · Finalización', {
    date: '2026-11-27',
    attendance: att(['p4', 'p11']),
    notes: '',
  }),
  doc('demo-training-3', 'training', 'Martes · Presión tras pérdida', {
    date: '2026-11-18',
    attendance: att([], ['p7']),
    notes: '',
  }),
  doc(DEMO_IDS.match, 'match', 'CD Ribera', {
    rival: 'CD Ribera',
    date: '2026-11-29',
    home: true,
    callup: ids.slice(0, 14),
    starters: ids.slice(0, 11),
    status: 'live',
    clock: { startedAt: null, offsetSec: 2052 },
    events: [
      { id: 'e1', minute: 8, type: 'goal', playerId: 'p10', text: 'Tras robo en campo rival' },
      { id: 'e2', minute: 19, type: 'yellow', playerId: 'p4', text: '' },
      { id: 'e3', minute: 26, type: 'concede', text: 'Córner en contra' },
      { id: 'e4', minute: 31, type: 'goal', playerId: 'p9', text: '' },
      { id: 'e5', minute: 34, type: 'sub', playerId: 'p11', playerInId: 'p13', text: '' },
    ],
    report: 'Buena primera parte: la presión alta nos dio el primer gol.',
  }),
  doc('demo-match-2', 'match', 'UD Pinar', {
    rival: 'UD Pinar',
    date: '2026-11-22',
    home: false,
    callup: ids.slice(0, 14),
    starters: ids.slice(0, 11),
    status: 'finished',
    clock: { startedAt: null, offsetSec: 3600 },
    events: [
      { id: 'f1', minute: 12, type: 'goal', playerId: 'p8', text: '' },
      { id: 'f2', minute: 55, type: 'goal', playerId: 'p10', text: '' },
      { id: 'f3', minute: 60, type: 'concede', text: '' },
    ],
    report: '',
  }),
  doc(DEMO_IDS.session, 'session', 'Sesión 14 · Posesión y presión', {
    blocks: [
      {
        id: 'b1',
        path: '/exercises/calentamiento-dinamico-balon',
        title: 'Calentamiento dinámico con balón',
        durationMin: 12,
        notes: 'Movilidad articular al inicio',
      },
      {
        id: 'b2',
        path: '/exercises/rondo-4-vs-1',
        title: 'Rondo 4 contra 1',
        durationMin: 10,
        notes: '',
      },
      {
        id: 'b3',
        path: '/exercises/presion-tras-perdida-4-vs-4',
        title: 'Presión tras pérdida 4 contra 4',
        durationMin: 18,
        notes: 'Regla de 5 segundos',
      },
      { id: 'b4', title: 'Partido condicionado', durationMin: 20, notes: 'Máximo dos toques' },
      { id: 'b5', title: 'Vuelta a la calma', durationMin: 8, notes: '' },
    ],
    notes: 'Material: 20 conos, petos de 3 colores, 12 balones.',
  }),
  doc('demo-session-2', 'session', 'Sesión 13 · Finalización', {
    blocks: [
      {
        id: 'c1',
        path: '/exercises/rueda-remates',
        title: 'Rueda de remates',
        durationMin: 15,
        notes: '',
      },
      { id: 'c2', title: 'Partido 7 contra 7', durationMin: 25, notes: '' },
    ],
    notes: '',
  }),
  doc(DEMO_IDS.board, 'board', 'Salida 4-3-3', {
    field: 'full',
    items: [
      { id: 'i1', type: 'gk', x: 50, y: 92, label: '1' },
      { id: 'i2', type: 'player', x: 20, y: 72, label: '2' },
      { id: 'i3', type: 'player', x: 40, y: 80, label: '4' },
      { id: 'i4', type: 'player', x: 60, y: 80, label: '5' },
      { id: 'i5', type: 'player', x: 80, y: 72, label: '3' },
      { id: 'i6', type: 'player', x: 50, y: 62, label: '6' },
      { id: 'i7', type: 'player', x: 32, y: 50, label: '8' },
      { id: 'i8', type: 'player', x: 68, y: 50, label: '10' },
      { id: 'i9', type: 'player', x: 15, y: 30, label: '7' },
      { id: 'i10', type: 'player', x: 50, y: 22, label: '9' },
      { id: 'i11', type: 'player', x: 85, y: 30, label: '11' },
      { id: 'o1', type: 'opponent', x: 42, y: 64 },
      { id: 'o2', type: 'opponent', x: 58, y: 64 },
      { id: 'o3', type: 'opponent', x: 50, y: 48 },
      { id: 'ball', type: 'ball', x: 44, y: 78 },
    ],
    arrows: [
      { id: 'a1', type: 'pass', from: [40, 80], to: [20, 73] },
      { id: 'a2', type: 'run', from: [32, 50], to: [24, 58] },
      { id: 'a3', type: 'pass', from: [20, 72], to: [24, 58] },
    ],
    zones: [{ id: 'z1', x: 10, y: 50, w: 30, h: 28, color: 'blue' }],
  }),
]

export const favorites = [
  '/exercises/rondo-4-vs-1',
  '/exercises/presion-tras-perdida-4-vs-4',
  '/methodologies/juego-de-posicion',
  '/tactics/sistema-433',
  '/teaching/feedback-eficaz',
]

export const collections = [
  {
    id: DEMO_IDS.collection,
    name: 'Alevín · Primer trimestre',
    items: [
      '/exercises/rondo-5-vs-2',
      '/exercises/juego-reducido-3-vs-3',
      '/exercises/pase-desmarque-triangulo',
      '/teaching/pedagogia-iniciacion',
    ],
    createdAt: '2026-09-10T10:00:00.000Z',
    updatedAt: ts,
  },
  {
    id: 'demo-collection-2',
    name: 'Charlas de partido',
    items: ['/teaching/charla-descanso', '/match-situations/ir-perdiendo'],
    createdAt: '2026-10-02T10:00:00.000Z',
    updatedAt: ts,
  },
]

/** Entradas de localStorage. `theme`: 'light' | 'dark'. */
export function demoStorage({ theme = 'light', locale = 'es' } = {}) {
  return {
    'coachhub:guest:tooldocs': JSON.stringify(toolDocs),
    'coachhub:guest:favorites': JSON.stringify(favorites),
    'coachhub:guest:collections': JSON.stringify(collections),
    'coachhub:guest:settings': JSON.stringify({
      displayName: 'Míster Sánchez',
      locale,
      theme,
      ageGroup: 'alevín',
    }),
    'coachhub:ratings': JSON.stringify({ '/exercises/rondo-4-vs-1': 4 }),
    'coachhub:analytics-consent': 'denied',
    'nuxt-color-mode': theme,
  }
}

/** Carga los datos de demo en cada página del contexto antes de que arranque la app. */
export async function applyDemoData(context, options = {}) {
  const entries = demoStorage(options)
  await context.addInitScript((data) => {
    if (sessionStorage.getItem('demo-applied')) return
    for (const [k, v] of Object.entries(data)) localStorage.setItem(k, v)
    sessionStorage.setItem('demo-applied', '1')
  }, entries)
}
