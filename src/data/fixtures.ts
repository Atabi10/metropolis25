/**
 * ─────────────────────────────────────────────────────────────────────────────
 * SINGLE SOURCE OF TRUTH — SC METROPOLIS 25 BERLIN e.V. FIXTURES
 * ─────────────────────────────────────────────────────────────────────────────
 *
 * Every fixture displayed anywhere on this website MUST come from this file.
 * Do not hard-code match data in components or pages.
 *
 * Authoritative external reference: Fußball.de
 * Update workflow: see HOW_TO_UPDATE_FIXTURES.md in the project root.
 *
 * RULES — read before editing:
 *   1. Never invent a date, kick-off time, venue, opponent name or result.
 *   2. Copy team names EXACTLY as published (including "FZ", "SG", suffixes).
 *   3. If Fußball.de marks a fixture provisional  → status: 'provisional'
 *   4. If kick-off or venue is not published yet  → leave the field undefined.
 *      The UI renders "noch offen" / "TBC" automatically.
 *   5. `status` is set MANUALLY. It is never derived from the current date,
 *      so the site never silently reclassifies a match it has no result for.
 *
 * ─────────────────────────────────────────────────────────────────────────────
 */

export type CompetitionType = 'league' | 'cup' | 'friendly' | 'tournament'

export type FixtureStatus =
  | 'scheduled'    // confirmed date, confirmed by club or Fußball.de
  | 'provisional'  // published but marked provisional ("Vorläufig")
  | 'finished'     // played, result confirmed and recorded below
  | 'unconfirmed'  // date has passed, no published/confirmed result available
  | 'unscheduled'  // fixture is known to exist but has no published date yet

export interface FixtureResult {
  homeScore: number
  awayScore: number
}

export interface Fixture {
  id: string
  /**
   * ISO date, YYYY-MM-DD. `null` only for `status: 'unscheduled'` — a fixture
   * the club knows will be played but for which no date has been published.
   * Never fabricate a date to fill this in.
   */
  date: string | null
  /** 24h local kick-off, "HH:MM". Undefined = not yet published. */
  kickoff?: string
  /** Full competition name exactly as published. */
  competition: string
  competitionType: CompetitionType
  /** Optional round/stage, e.g. "Qualifikationsrunde". */
  round?: string
  homeTeam: string
  awayTeam: string
  /** Venue name. Undefined = not yet confirmed. */
  venue?: string
  /** Pitch designation, e.g. "Kunstrasen 2". */
  pitch?: string
  /** Street address of the venue, if confirmed. */
  venueAddress?: string
  /**
   * Explicit map link. Only set this when the generated search URL resolves to
   * the wrong place — otherwise leave it undefined and let getMapsUrl() build
   * one from the venue and address.
   */
  mapsUrl?: string
  status: FixtureStatus
  /** Only present when status === 'finished'. */
  result?: FixtureResult
  /** Half-time score, when published. */
  halfTime?: FixtureResult
  /** Fußball.de Spielnummer — the stable identifier for verification. */
  matchNumber?: string
  /** Fußball.de Staffel-ID the fixture belongs to. */
  staffelId?: string
  /** ISO date on which this row was last checked against the source. */
  lastVerified?: string
  /**
   * Path to the opponent's crest under /public/images/opponents/.
   * Leave undefined unless the club has the other club's mark to hand — the UI
   * falls back to a neutral initials tile, which is always safe.
   * Crests must be transparent PNGs: the cards render on dark navy, so an
   * opaque white background shows as a white box. VERIFY, never assume:
   *   python3 -c "from PIL import Image; a=Image.open(F).convert('RGBA').getchannel('A'); print(a.getextrema())"
   * must print a range starting at 0, not (255, 255).
   */
  opponentCrest?: string
  /** Free-text note rendered under the fixture (e.g. why no result exists). */
  note?: string
  /** Where this row's data came from. */
  source: string
  sourceUrl?: string
  /** Marks the club's first ever official competitive fixture. */
  milestone?: boolean
}

export const CLUB_NAME = 'SC Metropolis 25'

/** Official competition names — use these constants, never free-text. */
export const COMPETITIONS = {
  league: 'Bezirksliga Betrieb',
  leagueShort: 'Bezirksliga FZ',
  cup: 'Yec-Sports-Pokal',
} as const

export const CURRENT_SEASON = '2026/27'

/** Fußball.de Staffel-IDs for the club's 2026/27 competitions. */
export const STAFFEL = { league: '667003', cup: '760059' } as const

/**
 * Fußball.de displays this notice on the 2026/27 Mannschaftsspielplan:
 *
 *   "Wichtiger Hinweis zum Spielplan — Dieser Spielplan enthält vorläufige
 *    Spiele, die noch nicht vom Staffelleiter freigegeben worden sind."
 *
 * The published Staffelplan therefore has no final release. The Spielbetrieb
 * page carries a matching "Vorläufiger Spielplan" note.
 *
 * Individual rows stay `scheduled` rather than `provisional`: the warning
 * applies to the schedule as a whole, and Fußball.de does not mark which
 * specific fixtures are unreleased. Flagging every row would wrongly imply
 * each one is expected to move. If the Staffelleiter later identifies
 * particular fixtures, switch those rows to `provisional` — the UI already
 * renders a "Vorläufig" badge for that status.
 *
 * HOW TO RE-CHECK: the notice sits in a hidden node, so it does NOT appear in
 * document.body.innerText. Test document.documentElement.innerHTML instead, or
 * check the Staffel page directly — on 05.12.2026 the notice was gone from
 * the team page but still present on the Staffel page, so the flag stays true.
 */
export const SCHEDULE_IS_PROVISIONAL = true

// ─────────────────────────────────────────────────────────────────────────────
// OFFICIAL FIXTURES — SEASON 2026/27
// ─────────────────────────────────────────────────────────────────────────────

// Strictly chronological. Cup and league ties are interleaved by date — the QA
// suite asserts this ordering, and the selectors sort on top of it.
export const officialFixtures: Fixture[] = [
  {
    id: 'cup-2026-08-30-prenzlauer-berg',
    date: '2026-08-30', kickoff: '12:00',
    competition: COMPETITIONS.cup, competitionType: 'cup',
    round: 'Qualifikationsrunde',
    homeTeam: 'SC Metropolis 25', awayTeam: 'SG Prenzlauer Berg FZ Kunst',
    venue: 'BVB-Stadion', pitch: 'Kunstrasen 2',
    venueAddress: 'Siegfriedstraße 71, 10365 Berlin',
    status: 'finished',
    result: { homeScore: 9, awayScore: 1 },
    halfTime: { homeScore: 4, awayScore: 0 },
    milestone: true,
    matchNumber: '760059022', staffelId: STAFFEL.cup,
    source: 'fussball.de',
    sourceUrl: 'https://www.fussball.de/spiel/sc-metropolis-25-sg-prenzlauer-berg-fz-kunst/-/spiel/031I9RFUTK000000VS5489BUVVKNMR0J',
    lastVerified: '2026-08-31',
    // Fußball.de obfuscates the final score; corroborated by the published
    // half-time 4:0 and nine M25 goal minutes against one.
  },
  {
    id: 'liga-2026-09-06-kontinental',
    date: '2026-09-06', kickoff: '14:00',
    competition: COMPETITIONS.league, competitionType: 'league',
    homeTeam: 'FC Kontinental', awayTeam: 'SC Metropolis 25',
    venue: 'Adlergestell NR1', pitch: 'Rasenplatz',
    venueAddress: 'Adlergestell 105, 12439 Berlin',
    status: 'finished',
    result: { homeScore: 0, awayScore: 10 },
    halfTime: { homeScore: 0, awayScore: 10 },
    matchNumber: '667003005', staffelId: STAFFEL.league,
    source: 'fussball.de',
    sourceUrl: 'https://www.fussball.de/spiel/fc-kontinental-sc-metropolis-25/-/spiel/031FVLLTAO000000VS5489BTVVG7L386',
    lastVerified: '2026-12-05',
    // Ten M25 goal minutes, all before the interval; half-time 0:10.
  },
  {
    id: 'liga-2026-09-14-sfc-stern',
    date: '2026-09-14', kickoff: '19:45',
    competition: COMPETITIONS.league, competitionType: 'league',
    homeTeam: 'SFC Stern 1900', awayTeam: 'SC Metropolis 25',
    venue: 'Schildhornstraße KR1', pitch: 'Kunstrasenplatz',
    venueAddress: 'Paulsenstr. / Eing. Kreuznacher Str. 29, 12163 Berlin',
    status: 'finished',
    result: { homeScore: 2, awayScore: 4 },
    halfTime: { homeScore: 0, awayScore: 2 },
    matchNumber: '667003016', staffelId: STAFFEL.league,
    source: 'fussball.de',
    sourceUrl: 'https://www.fussball.de/spiel/sfc-stern-1900-sc-metropolis-25/-/spiel/031FVLLSOK000000VS5489BTVVG7L386',
    lastVerified: '2026-12-05',
    // M25 36', 40', 64', 74' — Stern 60', 84'.
  },
  {
    id: 'cup-2026-09-23-urbanspor',
    date: '2026-09-23', kickoff: '20:00',
    competition: COMPETITIONS.cup, competitionType: 'cup',
    homeTeam: 'NFC Urbanspor 361', awayTeam: 'SC Metropolis 25',
    venue: 'Maybachufer KR1', pitch: 'Kunstrasenplatz',
    venueAddress: 'Pflügerstr. 46, 12045 Berlin',
    status: 'finished',
    result: { homeScore: 1, awayScore: 3 },
    halfTime: { homeScore: 1, awayScore: 1 },
    opponentCrest: '/images/opponents/nfc-rot-weiss-berlin-1932.png',
    matchNumber: '760059024', staffelId: STAFFEL.cup,
    source: 'fussball.de',
    sourceUrl: 'https://www.fussball.de/spiel/nfc-urbanspor-361-sc-metropolis-25/-/spiel/031VQSFHI0000000VS5489BUVSORQI22',
    lastVerified: '2026-12-05',
    // Half-time 1:1. M25 9', 75', 83' — Urbanspor 37'.
    // No further cup round published as at 05.12.2026.
  },
  {
    id: 'liga-2026-09-28-prenzlauer-berg',
    date: '2026-09-28', kickoff: '19:30',
    competition: COMPETITIONS.league, competitionType: 'league',
    homeTeam: 'SG Prenzlauer Berg FZ Kunst', awayTeam: 'SC Metropolis 25',
    venue: 'Hanns-Eisler-Straße KR1', pitch: 'Kunstrasenplatz',
    venueAddress: 'Hanns-Eisler-Str. 91, 10409 Berlin',
    status: 'finished',
    result: { homeScore: 2, awayScore: 6 },
    halfTime: { homeScore: 2, awayScore: 2 },
    matchNumber: '667003022', staffelId: STAFFEL.league,
    source: 'fussball.de',
    sourceUrl: 'https://www.fussball.de/spiel/sg-prenzlauer-berg-fz-kunst-sc-metropolis-25/-/spiel/031FVLLTP8000000VS5489BTVVG7L386',
    lastVerified: '2026-12-05',
    // M25 38', 40', 60', 62', 75', 76' — Prenzlauer Berg 21', 40'.
  },
  {
    id: 'liga-2026-10-25-goalgetters',
    date: '2026-10-25', kickoff: '11:15',
    competition: COMPETITIONS.league, competitionType: 'league',
    homeTeam: 'SC Metropolis 25', awayTeam: 'Goalgetters / BSC Rehberge',
    venue: 'BVB-Stadion', pitch: 'Kunstrasen 2',
    venueAddress: 'Siegfriedstraße 71, 10365 Berlin',
    status: 'finished',
    result: { homeScore: 7, awayScore: 0 },
    halfTime: { homeScore: 0, awayScore: 0 },
    matchNumber: '667003048', staffelId: STAFFEL.league,
    source: 'fussball.de',
    sourceUrl: 'https://www.fussball.de/spiel/sc-metropolis-25-goalgetters-bsc-rehberge/-/spiel/031FVLLUJC000000VS5489BTVVG7L386',
    lastVerified: '2026-12-05',
    // Goalless at the interval; seven M25 goals after it (49', 52', 61',
    // 69', 84', 85', 88'). Kick-off moved to 11:15.
  },
  {
    id: 'liga-2026-11-01-welt-verein',
    date: '2026-11-01', kickoff: '12:30',
    competition: COMPETITIONS.league, competitionType: 'league',
    homeTeam: 'Welt-Verein', awayTeam: 'SC Metropolis 25',
    venue: 'Hauffstraße KR1', pitch: 'Kunstrasenplatz',
    venueAddress: 'Hauffstr. 13–20, 10317 Berlin',
    status: 'finished',
    result: { homeScore: 1, awayScore: 8 },
    halfTime: { homeScore: 0, awayScore: 5 },
    matchNumber: '667003054', staffelId: STAFFEL.league,
    source: 'fussball.de',
    sourceUrl: 'https://www.fussball.de/spiel/welt-verein-sc-metropolis-25/-/spiel/031FVLLUA8000000VS5489BTVVG7L386',
    lastVerified: '2026-12-05',
    // M25 5', 12', 17', 19', 26', 62', 66', 89' — Welt-Verein 58'.
  },
  {
    id: 'liga-2026-11-08-berliner-star',
    date: '2026-11-08', kickoff: '11:00',
    competition: COMPETITIONS.league, competitionType: 'league',
    homeTeam: 'SC Berliner Star', awayTeam: 'SC Metropolis 25',
    venue: 'Adlergestell NR1', pitch: 'Rasenplatz',
    venueAddress: 'Adlergestell 105, 12439 Berlin',
    status: 'finished',
    result: { homeScore: 1, awayScore: 4 },
    halfTime: { homeScore: 0, awayScore: 3 },
    matchNumber: '667003061', staffelId: STAFFEL.league,
    source: 'fussball.de',
    sourceUrl: 'https://www.fussball.de/spiel/sc-berliner-star-sc-metropolis-25/-/spiel/031FVLLS00000000VS5489BTVVG7L386',
    lastVerified: '2026-12-05',
    // M25 9', 22', 31', 57' — Berliner Star 90'. Kick-off moved to 11:00.
  },
  {
    id: 'cup-2026-11-15-pichanga',
    date: '2026-11-15', kickoff: '09:00',
    competition: COMPETITIONS.cup, competitionType: 'cup',
    round: 'Achtelfinale',
    homeTeam: 'SC Metropolis 25', awayTeam: 'Pichanga FC',
    venue: 'BVB-Stadion', pitch: 'Kunstrasen 4',
    venueAddress: 'Siegfriedstraße 71, 10365 Berlin',
    status: 'finished',
    result: { homeScore: 1, awayScore: 3 },
    halfTime: { homeScore: 0, awayScore: 2 },
    matchNumber: '760059046', staffelId: STAFFEL.cup,
    source: 'fussball.de',
    sourceUrl: 'https://www.fussball.de/spiel/sc-metropolis-25-pichanga-fc/-/spiel/03291U098G000000VS5489BUVV5V31CI',
    lastVerified: '2026-12-05',
    // Half-time 0:2. Pichanga FC 4', 30', 48' — M25 75' (Strafstoßtor).
    // The club's first defeat of the season and its exit from the
    // Yec-Sports-Pokal at the last-16 stage.
  },
  {
    id: 'liga-2026-11-22-marzahn',
    date: '2026-11-21', kickoff: '14:00',
    competition: COMPETITIONS.league, competitionType: 'league',
    homeTeam: 'SC Metropolis 25', awayTeam: '1.FC Marzahn 94/KYN',
    venue: 'BVB-Stadion', pitch: 'Kunstrasen 4',
    venueAddress: 'Siegfriedstraße 71, 10365 Berlin',
    status: 'finished',
    result: { homeScore: 4, awayScore: 2 },
    halfTime: { homeScore: 2, awayScore: 1 },
    matchNumber: '667003069', staffelId: STAFFEL.league,
    source: 'fussball.de',
    sourceUrl: 'https://www.fussball.de/spiel/sc-metropolis-25-1fc-marzahn-94-kyn/-/spiel/031FVLLRRK000000VS5489BTVVG7L386',
    lastVerified: '2026-12-05',
    // Moved from 22.11 to 21.11, 14:00. The id keeps the original date so
    // existing links do not break.
    // M25 12', 23', 76', 82' — Marzahn 25', 66'.
  },
  {
    id: 'liga-2026-11-29-falco-subbuteo',
    date: '2026-11-29', kickoff: '13:30',
    competition: COMPETITIONS.league, competitionType: 'league',
    homeTeam: 'SC Falco Subbuteo II', awayTeam: 'SC Metropolis 25',
    venue: 'Poststadion KR2 (Dalia-Eiyakim-Platz)', pitch: 'Kunstrasenplatz',
    venueAddress: 'Lehrter Str. 59, 10557 Berlin',
    status: 'finished',
    result: { homeScore: 1, awayScore: 2 },
    halfTime: { homeScore: 0, awayScore: 2 },
    matchNumber: '667003075', staffelId: STAFFEL.league,
    source: 'fussball.de',
    sourceUrl: 'https://www.fussball.de/spiel/sc-falco-subbuteo-ii-sc-metropolis-25/-/spiel/031FVLLRIS000000VS5489BTVVG7L386',
    lastVerified: '2026-12-05',
    // M25 3', 44' — Falco Subbuteo 50'.
  },
  {
    id: 'liga-2026-12-06-stella-rossa',
    date: '2026-12-06', kickoff: '12:00',
    competition: COMPETITIONS.league, competitionType: 'league',
    homeTeam: 'SC Metropolis 25', awayTeam: 'Stella Rossa/Roter Stern Berlin',
    venue: 'BVB-Stadion', pitch: 'Kunstrasen 2',
    venueAddress: 'Siegfriedstraße 71, 10365 Berlin',
    status: 'scheduled',
    matchNumber: '667003081', staffelId: STAFFEL.league,
    source: 'fussball.de',
    sourceUrl: 'https://www.fussball.de/spiel/sc-metropolis-25-stella-rossa-roter-stern-berlin/-/spiel/031FVLLSLK000000VS5489BTVVG7L386',
    lastVerified: '2026-12-05',
  },
  {
    id: 'liga-2026-aimnation',
    date: '2026-12-13', kickoff: '12:00',
    competition: COMPETITIONS.league, competitionType: 'league',
    homeTeam: 'SC Metropolis 25', awayTeam: 'Aimnation',
    venue: 'BVB-Stadion', pitch: 'Kunstrasen 4',
    venueAddress: 'Siegfriedstraße 71, 10365 Berlin',
    status: 'scheduled',
    matchNumber: '667003087', staffelId: STAFFEL.league,
    source: 'fussball.de',
    sourceUrl: 'https://www.fussball.de/spiel/sc-metropolis-25-aimnation/-/spiel/031FVLLTM8000000VS5489BTVVG7L386',
    lastVerified: '2026-12-05',
  },
  {
    id: 'liga-2026-10-11-roter-sterni',
    date: '2027-01-10', kickoff: '12:00',
    competition: COMPETITIONS.league, competitionType: 'league',
    homeTeam: 'SC Metropolis 25', awayTeam: 'Roter Sterni/Pfeffersport FZ',
    venue: 'BVB-Stadion', pitch: 'Kunstrasen 2',
    venueAddress: 'Siegfriedstraße 71, 10365 Berlin',
    status: 'scheduled',
    matchNumber: '667003032', staffelId: STAFFEL.league,
    source: 'fussball.de',
    sourceUrl: 'https://www.fussball.de/spiel/sc-metropolis-25-roter-sterni-pfeffersport-fz/-/spiel/031FVLLS8S000000VS5489BTVVG7L386',
    lastVerified: '2026-12-05',
    // Postponed from 11.10.2026 to 10.01.2027; the venue, previously
    // unpublished, is now confirmed. The id keeps the original date.
  },
  {
    id: 'liga-2027-01-31-goalgetters',
    date: '2027-01-31', kickoff: '14:30',
    competition: COMPETITIONS.league, competitionType: 'league',
    homeTeam: 'Goalgetters / BSC Rehberge', awayTeam: 'SC Metropolis 25',
    venue: 'Stad.Rehberge KR/Otawistr.', pitch: 'Kunstrasenplatz',
    venueAddress: 'Afrikanische Str., 13351 Berlin',
    status: 'scheduled',
    matchNumber: '667003098', staffelId: STAFFEL.league,
    source: 'fussball.de',
    sourceUrl: 'https://www.fussball.de/spiel/goalgetters-bsc-rehberge-sc-metropolis-25/-/spiel/031FVLM3G4000000VS5489BTVVG7L386',
    lastVerified: '2026-12-05',
  },
  {
    id: 'liga-2027-02-14-welt-verein',
    date: '2027-02-14', kickoff: '12:00',
    competition: COMPETITIONS.league, competitionType: 'league',
    homeTeam: 'SC Metropolis 25', awayTeam: 'Welt-Verein',
    venue: 'BVB-Stadion', pitch: 'Kunstrasen 2',
    venueAddress: 'Siegfriedstraße 71, 10365 Berlin',
    status: 'scheduled',
    matchNumber: '667003104', staffelId: STAFFEL.league,
    source: 'fussball.de',
    sourceUrl: 'https://www.fussball.de/spiel/sc-metropolis-25-welt-verein/-/spiel/031FVLM350000000VS5489BTVVG7L386',
    lastVerified: '2026-12-05',
  },
  {
    id: 'liga-2027-02-28-prenzlauer-berg',
    date: '2027-02-28', kickoff: '12:00',
    competition: COMPETITIONS.league, competitionType: 'league',
    homeTeam: 'SC Metropolis 25', awayTeam: 'SG Prenzlauer Berg FZ Kunst',
    venue: 'BVB-Stadion', pitch: 'Kunstrasen 4',
    venueAddress: 'Siegfriedstraße 71, 10365 Berlin',
    status: 'scheduled',
    matchNumber: '667003108', staffelId: STAFFEL.league,
    source: 'fussball.de',
    sourceUrl: 'https://www.fussball.de/spiel/sc-metropolis-25-sg-prenzlauer-berg-fz-kunst/-/spiel/031FVLM294000000VS5489BTVVG7L386',
    lastVerified: '2026-12-05',
  },
  {
    id: 'liga-2027-03-06-aimnation',
    date: '2027-03-06', kickoff: '10:30',
    competition: COMPETITIONS.league, competitionType: 'league',
    homeTeam: 'Aimnation', awayTeam: 'SC Metropolis 25',
    venue: 'Cornelius-Fredericks-Straße KR1', pitch: 'Kunstrasenplatz',
    venueAddress: 'Cornelius-Fredericks-Str. 31, 13351 Berlin',
    status: 'scheduled',
    matchNumber: '667003116', staffelId: STAFFEL.league,
    source: 'fussball.de',
    sourceUrl: 'https://www.fussball.de/spiel/aimnation-sc-metropolis-25/-/spiel/031FVLM25K000000VS5489BTVVG7L386',
    lastVerified: '2026-12-05',
  },
  {
    id: 'liga-2027-03-14-kontinental',
    date: '2027-03-14', kickoff: '12:00',
    competition: COMPETITIONS.league, competitionType: 'league',
    homeTeam: 'SC Metropolis 25', awayTeam: 'FC Kontinental',
    venue: 'BVB-Stadion', pitch: 'Kunstrasen 4',
    venueAddress: 'Siegfriedstraße 71, 10365 Berlin',
    status: 'scheduled',
    matchNumber: '667003122', staffelId: STAFFEL.league,
    source: 'fussball.de',
    sourceUrl: 'https://www.fussball.de/spiel/sc-metropolis-25-fc-kontinental/-/spiel/031FVLM1MC000000VS5489BTVVG7L386',
    lastVerified: '2026-12-05',
  },
  {
    id: 'liga-2027-04-18-sfc-stern',
    date: '2027-04-18', kickoff: '12:00',
    competition: COMPETITIONS.league, competitionType: 'league',
    homeTeam: 'SC Metropolis 25', awayTeam: 'SFC Stern 1900',
    venue: 'BVB-Stadion', pitch: 'Kunstrasen 4',
    venueAddress: 'Siegfriedstraße 71, 10365 Berlin',
    status: 'scheduled',
    matchNumber: '667003144', staffelId: STAFFEL.league,
    source: 'fussball.de',
    sourceUrl: 'https://www.fussball.de/spiel/sc-metropolis-25-sfc-stern-1900/-/spiel/031FVLM0OG000000VS5489BTVVG7L386',
    lastVerified: '2026-12-05',
  },
  {
    id: 'liga-2027-04-25-stella-rossa',
    date: '2027-04-25', kickoff: '15:00',
    competition: COMPETITIONS.league, competitionType: 'league',
    homeTeam: 'Stella Rossa/Roter Stern Berlin', awayTeam: 'SC Metropolis 25',
    venue: 'Kokswiese KR1', pitch: 'Kunstrasenplatz',
    venueAddress: 'Behmstr. 27-31, 13357 Berlin',
    status: 'scheduled',
    matchNumber: '667003154', staffelId: STAFFEL.league,
    source: 'fussball.de',
    sourceUrl: 'https://www.fussball.de/spiel/stella-rossa-roter-stern-berlin-sc-metropolis-25/-/spiel/031FVLM0JC000000VS5489BTVVG7L386',
    lastVerified: '2026-12-05',
  },
]

// ─────────────────────────────────────────────────────────────────────────────
// PRE-SEASON / FRIENDLIES — kept strictly separate from official competition
// ─────────────────────────────────────────────────────────────────────────────

export const friendlyFixtures: Fixture[] = [
  {
    id: 'f-2026-06-21-arnde',
    date: '2026-06-21',
    competition: 'Testspiel',
    competitionType: 'friendly',
    homeTeam: 'SC Metropolis 25',
    awayTeam: 'ARNDÉ FC',
    status: 'unconfirmed',
    note: 'Ergebnis nicht dokumentiert.',
    source: 'Vereinsarchiv',
  },
  {
    id: 'f-2026-06-14-kmer',
    date: '2026-06-14',
    competition: 'Testspiel',
    competitionType: 'friendly',
    homeTeam: 'SC Metropolis 25',
    awayTeam: 'Lichtenberg Kmer',
    status: 'unconfirmed',
    note: 'Ergebnis nicht dokumentiert.',
    source: 'Vereinsarchiv',
  },
  {
    id: 'f-2026-05-17-flambeau',
    date: '2026-05-17',
    competition: 'Testspiel',
    competitionType: 'friendly',
    homeTeam: 'SC Metropolis 25',
    awayTeam: 'Flambeau FC',
    venue: 'Poststadion Berlin',
    status: 'finished',
    result: { homeScore: 4, awayScore: 3 },
    source: 'Vereinsarchiv',
  },
  {
    id: 'f-2026-04-27-newstar',
    date: '2026-04-27',
    competition: 'Community Match',
    competitionType: 'friendly',
    homeTeam: 'SC Metropolis 25',
    awayTeam: 'New Star Berlin SC',
    status: 'finished',
    result: { homeScore: 1, awayScore: 0 },
    source: 'Vereinsarchiv',
  },
  {
    id: 'f-2026-04-19-kmer',
    date: '2026-04-19',
    competition: 'Community Match',
    competitionType: 'friendly',
    homeTeam: 'SC Metropolis 25',
    awayTeam: 'Lichtenberg Kmer',
    venue: 'Hauffstraße 13–20, 10317 Berlin',
    status: 'finished',
    result: { homeScore: 4, awayScore: 2 },
    source: 'Vereinsarchiv',
  },
  {
    id: 'f-2026-03-15-flambeau',
    date: '2026-03-15',
    competition: 'Testspiel',
    competitionType: 'friendly',
    homeTeam: 'Flambeau FC',
    awayTeam: 'SC Metropolis 25',
    venue: 'Poststadion Berlin',
    status: 'finished',
    result: { homeScore: 2, awayScore: 2 },
    source: 'Vereinsarchiv',
  },
]

// ─────────────────────────────────────────────────────────────────────────────
// HISTORIC TOURNAMENTS
// ─────────────────────────────────────────────────────────────────────────────

export interface TournamentMatch {
  round: string
  opponent: string
  scoreM25: number | null
  scoreOpp: number | null
  outcome: 'win' | 'draw' | 'loss' | 'penalties'
  note?: string
}

export interface Tournament {
  id: string
  name: string
  year: string
  dates: string
  summary: string
  placement?: string
  matches: TournamentMatch[]
}

export const tournaments: Tournament[] = [
  {
    id: 'mboa-2026',
    name: 'Symposium Mboa',
    year: '2026',
    dates: '23. – 24. Mai 2026 · Berlin',
    summary:
      'Ungeschlagen durch die Gruppenphase. Viertelfinalsieg. Im Halbfinale erst im Elfmeterschießen ausgeschieden.',
    matches: [
      { round: 'Gruppenphase',  opponent: '(3 Spiele)', scoreM25: null, scoreOpp: null, outcome: 'win',       note: '2 Siege, 1 Unentschieden — ungeschlagen' },
      { round: 'Viertelfinale', opponent: 'FÉE-FÉE FC', scoreM25: 1,    scoreOpp: 0,    outcome: 'win' },
      { round: 'Halbfinale',    opponent: 'Gambia',     scoreM25: null, scoreOpp: null, outcome: 'penalties', note: 'Ausgeschieden im Elfmeterschießen' },
    ],
  },
  {
    id: 'mboa-2024',
    name: 'Symposium Mboa',
    year: '2024',
    dates: 'Berlin 2024',
    placement: 'Finalist — Silber',
    summary:
      '5 Siege, 1 Unentschieden, 1 Niederlage im Finale. Der Moment, der die Vereinsgründung auslöste.',
    matches: [
      { round: 'Gruppenphase',  opponent: 'Santé Biesdorf', scoreM25: 1, scoreOpp: 0, outcome: 'win' },
      { round: 'Gruppenphase',  opponent: 'Benin',          scoreM25: 1, scoreOpp: 1, outcome: 'draw' },
      { round: 'Gruppenphase',  opponent: 'Leipzig',        scoreM25: 2, scoreOpp: 1, outcome: 'win' },
      { round: 'Viertelfinale', opponent: 'Ghana',          scoreM25: 2, scoreOpp: 0, outcome: 'win' },
      { round: 'Halbfinale',    opponent: 'Algeria',        scoreM25: 1, scoreOpp: 0, outcome: 'win' },
      { round: 'Finale',        opponent: 'Flambeau FC',    scoreM25: 0, scoreOpp: 1, outcome: 'loss',
        note: 'Finalist — Silber. Der Moment, der die Vereinsgründung auslöste.' },
    ],
  },
]

// ─────────────────────────────────────────────────────────────────────────────
// SELECTORS — the only sanctioned way for components to read fixture data
// ─────────────────────────────────────────────────────────────────────────────

export const allFixtures: Fixture[] = [...officialFixtures, ...friendlyFixtures]

const byDateAsc  = (a: Fixture, b: Fixture) =>
  (a.date ?? '9999').localeCompare(b.date ?? '9999')
const byDateDesc = (a: Fixture, b: Fixture) =>
  (b.date ?? '0000').localeCompare(a.date ?? '0000')

/** Official (league + cup) matches that have not been played yet. */
export function getUpcomingOfficial(): Fixture[] {
  return officialFixtures
    .filter(f => (f.status === 'scheduled' || f.status === 'provisional') && f.date)
    .sort(byDateAsc)
}

/**
 * Official fixtures that are known to exist but have no published date.
 * Listed separately so they never distort the calendar or the next-match slot.
 */
export function getUnscheduledOfficial(): Fixture[] {
  return officialFixtures.filter(f => f.status === 'unscheduled')
}

/** The single next official competitive fixture, or null. */
export function getNextOfficialMatch(): Fixture | null {
  return getUpcomingOfficial()[0] ?? null
}

/** Official matches with a confirmed result. */
export function getOfficialResults(): Fixture[] {
  return officialFixtures.filter(f => f.status === 'finished').sort(byDateDesc)
}

export function getOfficialByType(type: CompetitionType): Fixture[] {
  return officialFixtures.filter(f => f.competitionType === type).sort(byDateAsc)
}

/** Friendlies and community matches, newest first. */
export function getFriendlies(): Fixture[] {
  return [...friendlyFixtures].sort(byDateDesc)
}

export function isHomeGame(f: Fixture): boolean {
  return f.homeTeam === CLUB_NAME
}

/** Win / draw / loss from SC Metropolis 25's perspective. Null if no result. */
export function getOutcome(f: Fixture): 'win' | 'draw' | 'loss' | null {
  if (f.status !== 'finished' || !f.result) return null
  const own = isHomeGame(f) ? f.result.homeScore : f.result.awayScore
  const opp = isHomeGame(f) ? f.result.awayScore : f.result.homeScore
  if (own > opp) return 'win'
  if (own < opp) return 'loss'
  return 'draw'
}

export function getOpponent(f: Fixture): string {
  return isHomeGame(f) ? f.awayTeam : f.homeTeam
}

/**
 * Short, distinctive initials for the opponent, used by the neutral crest
 * placeholder. Generic club prefixes and year/squad numbers are dropped so the
 * tile shows something recognisable: "NFC Urbanspor 361" -> "UR", not "NF".
 */
const GENERIC_PREFIX = /^(1\.)?(FC|SC|SG|SV|TSV|NFC|SFC|BSC|FSV|VfB|VfL|TuS)$/i

export function getOpponentInitials(f: Fixture): string {
  const words = getOpponent(f)
    .replace(/[/(),.]/g, ' ')
    .split(/[\s-]+/)
    .filter(Boolean)
    .filter(w => !GENERIC_PREFIX.test(w))     // FC, SG, NFC ...
    .filter(w => !/^\d+$/.test(w))            // 1900, 94, 361 ...
    .filter(w => !/^(I{1,3}|II|IV|FZ|Kunst)$/i.test(w))
  if (words.length === 0) return getOpponent(f).slice(0, 2).toUpperCase()
  if (words.length === 1) return words[0].slice(0, 2).toUpperCase()
  return (words[0][0] + words[1][0]).toUpperCase()
}

/** Human-readable venue line, or a locale-appropriate "not yet confirmed". */
export function formatVenue(f: Fixture, locale: 'de' | 'en' | 'fr' = 'de'): string {
  if (!f.venue) {
    return locale === 'de' ? 'Spielstätte noch offen'
         : locale === 'fr' ? 'Lieu à confirmer'
         : 'Venue TBC'
  }
  return f.pitch ? `${f.venue} · ${f.pitch}` : f.venue
}

/**
 * Google Maps link for a fixture's venue, or undefined when no venue is
 * confirmed. Built from the venue name plus street address — the pitch
 * designation is deliberately left out, since "Kunstrasen 2" is not an address
 * component and only degrades the geocoding result.
 */
export function getMapsUrl(f: Fixture): string | undefined {
  if (f.mapsUrl) return f.mapsUrl
  if (!f.venue) return undefined
  const query = [f.venue, f.venueAddress].filter(Boolean).join(', ')
  return `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(query)}`
}

export function formatKickoff(f: Fixture, locale: 'de' | 'en' | 'fr' = 'de'): string {
  if (!f.kickoff) {
    return locale === 'de' ? 'noch offen' : locale === 'fr' ? 'à confirmer' : 'TBC'
  }
  return locale === 'de' ? `${f.kickoff} Uhr` : f.kickoff
}

/**
 * Season record across official competition (league + cup).
 * Counts only fixtures with a confirmed result, so scheduled matches never
 * inflate the numbers.
 */
export function getOfficialRecord() {
  const played = officialFixtures.filter(f => f.status === 'finished' && f.result)
  const wins   = played.filter(f => getOutcome(f) === 'win').length
  const draws  = played.filter(f => getOutcome(f) === 'draw').length
  const losses = played.filter(f => getOutcome(f) === 'loss').length
  const goalsFor = played.reduce(
    (s, f) => s + (isHomeGame(f) ? f.result!.homeScore : f.result!.awayScore), 0)
  const goalsAgainst = played.reduce(
    (s, f) => s + (isHomeGame(f) ? f.result!.awayScore : f.result!.homeScore), 0)
  return { played: played.length, wins, draws, losses, goalsFor, goalsAgainst }
}

/** Friendlies bilan — only counts matches with a confirmed result. */
export function getFriendlyRecord() {
  const played = friendlyFixtures.filter(f => f.status === 'finished')
  const wins   = played.filter(f => getOutcome(f) === 'win').length
  const draws  = played.filter(f => getOutcome(f) === 'draw').length
  const losses = played.filter(f => getOutcome(f) === 'loss').length
  const goalsFor = played.reduce(
    (s, f) => s + (isHomeGame(f) ? f.result!.homeScore : f.result!.awayScore), 0)
  const goalsAgainst = played.reduce(
    (s, f) => s + (isHomeGame(f) ? f.result!.awayScore : f.result!.homeScore), 0)
  return { played: played.length, wins, draws, losses, goalsFor, goalsAgainst }
}
