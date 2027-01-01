import { describe, expect, it } from 'vitest'
import { deptById, qrById, roomById } from './data/lookup'
import { parseHash } from './router'
import { APP_TITLE, placeLabel, tabTitle, type TabTitleState } from './tabTitle'

const data = { roomById, deptById, qrById }
const nothingOpen: TabTitleState = { selectedRoomId: null, routeFrom: null, routeToId: null }

describe('browser tab title', () => {
  it('says just the app name on the bare map', () => {
    expect(tabTitle(parseHash(''), nothingOpen, 'en', data)).toBe(APP_TITLE)
  })

  it('shows the room number and name of an open room, in the chosen language', () => {
    const room = roomById.get('f2-1-207')
    expect(room).toBeDefined()
    const open = { ...nothingOpen, selectedRoomId: 'f2-1-207' }
    expect(tabTitle(parseHash('#/room/f2-1-207'), open, 'en', data)).toBe('1-207 Document Room, SIIT Map')
    expect(tabTitle(parseHash('#/room/f2-1-207'), open, 'th', data)).toBe('1-207 ห้องเก็บเอกสาร, SIIT Map')
  })

  it('uses the name alone when the room has no number', () => {
    const library = roomById.get('f2-library')
    expect(library && placeLabel(library, 'en')).toBe('SIIT Library')
  })

  it('also follows a room tapped on the map, and goes back when it is closed', () => {
    const route = parseHash('')
    expect(tabTitle(route, { ...nothingOpen, selectedRoomId: 'f2-library' }, 'en', data)).toBe(
      'SIIT Library, SIIT Map',
    )
    expect(tabTitle(route, nothingOpen, 'en', data)).toBe(APP_TITLE)
  })

  it('shows departments, QR spots, about, and both ends of a route', () => {
    expect(tabTitle(parseHash('#/dept/d-cet'), nothingOpen, 'en', data)).toBe(
      'School of Civil Engineering and Technology, SIIT Map',
    )
    expect(tabTitle(parseHash('#/at/sample-f2-lift'), nothingOpen, 'en', data)).toBe(
      'Lift lobby (sample), SIIT Map',
    )
    expect(tabTitle(parseHash('#/about'), nothingOpen, 'en', data)).toBe('About, SIIT Map')
    expect(tabTitle(parseHash('#/about'), nothingOpen, 'th', data)).toBe('เกี่ยวกับ, SIIT Map')
    const route = { ...nothingOpen, routeFrom: { kind: 'qr' as const, id: 'sample-f2-lift' }, routeToId: 'f2-1-207' }
    expect(tabTitle(parseHash(''), route, 'en', data)).toBe('Lift lobby (sample) → 1-207 Document Room, SIIT Map')
  })

  it('goes back to the app name when the room card is closed, even if the link still names the room', () => {
    expect(tabTitle(parseHash('#/room/f2-1-207'), nothingOpen, 'en', data)).toBe(APP_TITLE)
  })

  it('falls back to the app name for ids that are not in the data', () => {
    expect(tabTitle(parseHash('#/room/no-such-room'), { ...nothingOpen, selectedRoomId: 'no-such-room' }, 'en', data)).toBe(APP_TITLE)
  })
})
