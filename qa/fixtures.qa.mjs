// Fixture + crest invariants. Run: node --experimental-strip-types qa/fixtures.qa.mjs
import fs from 'node:fs'
import path from 'node:path'
import {
  officialFixtures, getUpcomingOfficial, getNextOfficialMatch, getOfficialResults,
  getUnscheduledOfficial, getOfficialRecord, getOpponent, getOpponentInitials,
  isHomeGame, CLUB_NAME,
} from '../src/data/fixtures.ts'

const TODAY = new Date().toISOString().slice(0, 10)
const PUB = path.join(import.meta.dirname, '..', 'public')
let fail = 0
const t = (n, c, x = '') => { console.log(`[${c ? 'PASS' : 'FAIL'}] ${n}${x ? ' — ' + x : ''}`); if (!c) fail++ }

const dated = officialFixtures.filter(f => f.date)
const fin   = officialFixtures.filter(f => f.status === 'finished')
const us    = f => f.homeTeam === CLUB_NAME ? f.result.homeScore : f.result.awayScore
const them  = f => f.homeTeam === CLUB_NAME ? f.result.awayScore : f.result.homeScore

t('array is chronological', dated.every((f, i, a) => i === 0 || a[i - 1].date <= f.date))
t('9:1 cup win intact', fin.some(f => f.id === 'cup-2026-08-30-prenzlauer-berg' && f.result.homeScore === 9 && f.result.awayScore === 1))
t('no finished fixture in the future', fin.every(f => f.date <= TODAY))
t('no past fixture left scheduled', officialFixtures.filter(f => f.date && f.date < TODAY && f.status !== 'finished').length === 0,
   officialFixtures.filter(f => f.date && f.date < TODAY && f.status !== 'finished').map(f => f.id).join(',') || 'none')
t('every finished fixture has a halfTime', fin.every(f => f.halfTime))
t('every fixture has a match number', officialFixtures.every(f => f.matchNumber))
t('no duplicate ids', new Set(officialFixtures.map(f => f.id)).size === officialFixtures.length)
t('no duplicate Spielnummern', new Set(officialFixtures.map(f => f.matchNumber)).size === officialFixtures.length)
t('only one Aimnation row', officialFixtures.filter(f => /Aimnation/.test(f.homeTeam + f.awayTeam)).length === 1)
t('no unscheduled rows left', getUnscheduledOfficial().length === 0)
t('no invented venue', officialFixtures.filter(f => !f.venue).length === 2,
   officialFixtures.filter(f => !f.venue).map(f => f.id).join(', '))
t('league goals reconcile with the Fußball.de table (14:2)',
   fin.filter(f => f.competitionType === 'league').reduce((a, f) => a + us(f), 0) === 14 &&
   fin.filter(f => f.competitionType === 'league').reduce((a, f) => a + them(f), 0) === 2)
t('record is 3-0-0', (r => r.wins === 3 && r.draws === 0 && r.losses === 0)(getOfficialRecord()), JSON.stringify(getOfficialRecord()))
t('latest result first', getOfficialResults()[0]?.date === '2026-09-14')
t('upcoming excludes played', getUpcomingOfficial().every(f => f.date > TODAY))
t('next match resolves', !!getNextOfficialMatch(), `${getNextOfficialMatch()?.date} ${getNextOfficialMatch()?.homeTeam}`)

// crest side — the bug that shipped
t('CLUB_NAME matches the fixture strings', CLUB_NAME === 'SC Metropolis 25')
t('every fixture has exactly one M25 side',
   officialFixtures.every(f => (f.homeTeam === CLUB_NAME ? 1 : 0) + (f.awayTeam === CLUB_NAME ? 1 : 0) === 1))
t('opponent initials never empty', officialFixtures.every(f => getOpponentInitials(f).length >= 2))
t('opponentCrest paths resolve to a real file',
   officialFixtures.filter(f => f.opponentCrest).every(f => fs.existsSync(path.join(PUB, f.opponentCrest))),
   officialFixtures.filter(f => f.opponentCrest).map(f => f.opponentCrest).join(',') || 'none set')
t('opponent crests are PNGs', officialFixtures.filter(f => f.opponentCrest)
   .every(f => fs.readFileSync(path.join(PUB, f.opponentCrest)).slice(1, 4).toString() === 'PNG'))
t('crest never set on the M25 side', officialFixtures.every(f => !f.opponentCrest || getOpponent(f) !== CLUB_NAME))
t('away fixtures exist', officialFixtures.filter(f => !isHomeGame(f)).length > 0)

// privacy invariants — these must never come back
const tracked = ['src', 'messages', 'CLUB_ADMIN_CALENDAR.md']
  .flatMap(function walk(p) {
    const abs = path.join(import.meta.dirname, '..', p)
    if (!fs.existsSync(abs)) return []
    return fs.statSync(abs).isDirectory()
      ? fs.readdirSync(abs).flatMap(c => walk(path.join(p, c)))
      : [abs]
  })
  .filter(f => /\.(ts|tsx|json|md)$/.test(f))
  .map(f => fs.readFileSync(f, 'utf8'))
  .join('\n')
t('LSB Vereinsnummer absent from tracked source', !/13429/.test(tracked))
t('personal phone absent from tracked source', !/74338335/.test(tracked))

console.log(fail ? `\n${fail} FAILED` : '\nALL PASSED')
process.exit(fail ? 1 : 0)
