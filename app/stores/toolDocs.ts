import { defineStore } from 'pinia'
import { createLocalToolDocs } from '~/services/localToolDocs'
import { createSyncQueue } from '~/services/syncQueue'
import { createSyncedToolDocs } from '~/services/syncedToolDocs'
import type { SyncedToolDocs } from '~/services/syncedToolDocs'
import type { Services } from '~/services'
import { emptyBoard } from '~/utils/board'
import { newMatch, todayIso } from '~/utils/team'
import type {
  BoardData,
  MatchDoc,
  SessionData,
  SquadDoc,
  ToolDoc,
  ToolDocKind,
  ToolDocOp,
  TrainingDoc,
} from '~/types/tools'
import type { AuthUser } from '~/types/userData'

const GUEST = 'guest'

export const useToolDocsStore = defineStore('toolDocs', () => {
  const docs = ref<ToolDoc[]>([])
  const ready = ref(false)
  const pending = ref(0)
  let repo: SyncedToolDocs | null = null

  const byKind = (kind: ToolDocKind) =>
    computed(() =>
      docs.value
        .filter((d) => d.kind === kind)
        .sort((a, b) => b.updatedAt.localeCompare(a.updatedAt)),
    )
  const boards = byKind('board')
  const sessions = byKind('session')
  const trainings = computed(() =>
    docs.value
      .filter((d): d is TrainingDoc => d.kind === 'training')
      .sort((a, b) => b.data.date.localeCompare(a.data.date)),
  )
  const matches = computed(() =>
    docs.value
      .filter((d): d is MatchDoc => d.kind === 'match')
      .sort((a, b) => b.data.date.localeCompare(a.data.date)),
  )
  /** Plantilla única; si hubiera varias (creadas offline en dos dispositivos) manda la más antigua. */
  const squad = computed(
    () =>
      docs.value
        .filter((d): d is SquadDoc => d.kind === 'squad')
        .sort((a, b) => a.createdAt.localeCompare(b.createdAt))[0],
  )
  const get = (id: string) => docs.value.find((d) => d.id === id)

  async function reload() {
    if (!repo) return
    docs.value = await repo.list()
    pending.value = await repo.pendingCount()
  }

  async function adoptGuestDocs(svc: Services, target: SyncedToolDocs) {
    const guest = createLocalToolDocs(svc.storage, GUEST)
    const guestDocs = await guest.list()
    if (!guestDocs.length) return
    for (const doc of guestDocs) await target.upsert(doc)
    await guest.replaceAll([])
  }

  async function sync() {
    if (!repo) return
    await repo.sync()
    await reload()
  }

  async function activate(svc: Services, user: AuthUser | null) {
    const owner = user?.id ?? GUEST
    const current = createSyncedToolDocs(
      createLocalToolDocs(svc.storage, owner),
      user ? svc.remoteDocsFor(user.id) : null,
      createSyncQueue<ToolDocOp>(svc.storage, `coachhub:${owner}:docqueue`),
      () => void current.pendingCount().then((n) => (pending.value = n)),
    )
    repo = current
    await reload()
    ready.value = true
    if (user) {
      await adoptGuestDocs(svc, current)
      void sync()
    }
  }

  async function save(doc: ToolDoc) {
    if (!repo) return
    const next = { ...doc, updatedAt: new Date().toISOString() } as ToolDoc
    docs.value = docs.value.some((d) => d.id === next.id)
      ? docs.value.map((d) => (d.id === next.id ? next : d))
      : [...docs.value, next]
    await repo.upsert(next)
  }

  async function createBoard(name: string, data: BoardData = emptyBoard('full')): Promise<string> {
    const now = new Date().toISOString()
    const id = crypto.randomUUID()
    await save({ id, kind: 'board', name: name.trim(), data, createdAt: now, updatedAt: now })
    return id
  }

  async function createSession(name: string, data?: SessionData): Promise<string> {
    const now = new Date().toISOString()
    const id = crypto.randomUUID()
    await save({
      id,
      kind: 'session',
      name: name.trim(),
      data: data ?? { blocks: [], notes: '' },
      createdAt: now,
      updatedAt: now,
    })
    return id
  }

  async function ensureSquad(name: string): Promise<SquadDoc> {
    if (squad.value) return squad.value
    const now = new Date().toISOString()
    const doc: SquadDoc = {
      id: crypto.randomUUID(),
      kind: 'squad',
      name,
      data: { players: [] },
      createdAt: now,
      updatedAt: now,
    }
    await save(doc)
    return doc
  }

  async function createTraining(name: string, date: string = todayIso()): Promise<string> {
    const now = new Date().toISOString()
    const id = crypto.randomUUID()
    await save({
      id,
      kind: 'training',
      name: name.trim(),
      data: { date, attendance: {}, notes: '' },
      createdAt: now,
      updatedAt: now,
    })
    return id
  }

  async function createMatch(rival: string, date: string, home: boolean): Promise<string> {
    const now = new Date().toISOString()
    const id = crypto.randomUUID()
    await save({
      id,
      kind: 'match',
      name: rival.trim(),
      data: newMatch(rival, date, home),
      createdAt: now,
      updatedAt: now,
    })
    return id
  }

  async function remove(id: string) {
    if (!repo) return
    docs.value = docs.value.filter((d) => d.id !== id)
    await repo.remove(id)
  }

  return {
    docs,
    boards,
    sessions,
    trainings,
    matches,
    squad,
    ready,
    pending,
    get,
    activate,
    sync,
    save,
    remove,
    createBoard,
    createSession,
    ensureSquad,
    createTraining,
    createMatch,
  }
})
