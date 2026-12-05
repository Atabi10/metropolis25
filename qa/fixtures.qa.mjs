// Fixture + crest invariants. Run: node --experimental-strip-types qa/fixtures.qa.mjs
import fs from 'node:fs'
import path from 'node:path'
import {
  officialFixtures, getUpcomingOfficial, getNextOfficialMatch, getOfficialResults,
  getUnscheduledOfficial, getOfficialRecord, getOpponent, getOpponentInitials,
  isHomeGame, CLUB_NAME,
} from '../src/data/fixtures.ts'

const TODAY = new Date().toISOString().slice(0, 10)
// Fußball.de league table, read 05.12.2026. Update this when results are added:
// it is the independent cross-check that our per-match scores are right.
const TABLE = { played: 8, goalsFor: 45, goalsAgainst: 9, points: 24 }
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
// Each league opponent is met at most twice (Hin- and Rückrunde).
{
  const counts = {}
  for (const f of officialFixtures.filter(x => x.competitionType === 'league'))
    counts[getOpponent(f)] = (counts[getOpponent(f)] || 0) + 1
  const over = Object.entries(counts).filter(([, n]) => n > 2)
  t('no league opponent appears more than twice', over.length === 0, JSON.stringify(over))
}
t('no unscheduled rows left', getUnscheduledOfficial().length === 0)
// A venue is either fully recorded or absent — never half-invented.
t('venue and address are recorded together',
   officialFixtures.every(f => (!!f.venue) === (!!f.venueAddress)),
   `${officialFixtures.filter(f => !f.venue).length} fixture(s) have no venue yet`)
{
  const lg = fin.filter(f => f.competitionType === 'league')
  const gf = lg.reduce((a, f) => a + us(f), 0), ga = lg.reduce((a, f) => a + them(f), 0)
  const pts = lg.reduce((a, f) => a + (us(f) > them(f) ? 3 : us(f) === them(f) ? 1 : 0), 0)
  t('league record reconciles with the Fußball.de table',
     lg.length === TABLE.played && gf === TABLE.goalsFor &&
     ga === TABLE.goalsAgainst && pts === TABLE.points,
     `ours ${lg.length}p ${gf}:${ga} ${pts}pts vs table ${TABLE.played}p ${TABLE.goalsFor}:${TABLE.goalsAgainst} ${TABLE.points}pts`)
}
{
  const r = getOfficialRecord()
  t('record is internally consistent',
     r.played === fin.length && r.wins + r.draws + r.losses === r.played &&
     r.goalsFor === fin.reduce((a, f) => a + us(f), 0) &&
     r.goalsAgainst === fin.reduce((a, f) => a + them(f), 0),
     JSON.stringify(r))
}
t('latest result first',
   getOfficialResults()[0]?.date === fin.map(f => f.date).sort().at(-1),
   getOfficialResults()[0]?.date)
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
