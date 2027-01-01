import { qrLabel, roomName } from './data/lookup'
import type { Department, Room } from './data/types'
import { translate } from './i18n'
import type { Lang } from './i18n/strings'
import type { RouteEnd } from './nav'
import type { Route } from './router'

/** The browser tab reads this when nothing is open. */
export const APP_TITLE = 'SIIT Map'

export interface TabTitleData {
  roomById: ReadonlyMap<string, Room>
  deptById: ReadonlyMap<string, Department>
  qrById: ReadonlyMap<string, { label: string; labelTh: string }>
}

/** What is open on the map: a tapped room, or a route with its start and end. */
export interface TabTitleState {
  selectedRoomId: string | null
  routeFrom: RouteEnd | null
  routeToId: string | null
}

/** "1-301 Computer Lab", or just the name for a room without a number. */
export function placeLabel(room: Room, lang: Lang): string {
  const name = roomName(room, lang)
  return room.number ? `${room.number} ${name}` : name
}

function endLabel(end: RouteEnd, lang: Lang, data: TabTitleData): string | undefined {
  if (end.kind === 'room') {
    const room = data.roomById.get(end.id)
    return room && placeLabel(room, lang)
  }
  const qr = data.qrById.get(end.id)
  return qr && qrLabel(qr, lang)
}

/**
 * The page title for a route: "<what is open>, SIIT Map" in the chosen language,
 * or just "SIIT Map" when the map is shown on its own.
 */
export function tabTitle(route: Route, state: TabTitleState, lang: Lang, data: TabTitleData): string {
  const withApp = (what: string | undefined) => (what ? `${what}, ${APP_TITLE}` : APP_TITLE)
  // Route mode replaces the card on screen, so it wins over the room tapped before.
  if (state.routeFrom && state.routeToId) {
    const from = endLabel(state.routeFrom, lang, data)
    const toRoom = data.roomById.get(state.routeToId)
    const to = toRoom && placeLabel(toRoom, lang)
    if (from && to) return withApp(`${from} → ${to}`)
  }
  // The room card can close while the link still says #/room/<id>, so the open card wins over the link.
  const room = state.selectedRoomId ? data.roomById.get(state.selectedRoomId) : undefined
  if (room) return withApp(placeLabel(room, lang))
  switch (route.name) {
    case 'dept': {
      const dept = data.deptById.get(route.id)
      const name = dept && (lang === 'th' && dept.nameTh ? dept.nameTh : dept.name)
      return withApp(name || undefined)
    }
    case 'at': {
      const qr = data.qrById.get(route.id)
      return withApp(qr ? qrLabel(qr, lang) : undefined)
    }
    case 'about':
      return withApp(translate(lang, 'aboutTitle'))
    default:
      return APP_TITLE
  }
}
