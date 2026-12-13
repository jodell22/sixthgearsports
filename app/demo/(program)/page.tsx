import Link from "next/link";
import { Logo } from "@/components/Logo";
import { AdCard } from "@/components/demo/AdCard";
import { ProgramNav } from "@/components/demo/ProgramNav";
import { RosterBoard } from "@/components/demo/RosterBoard";
import {
  AWAY_ROSTER,
  CONCESSIONS,
  HOME_ROSTER,
  SCHEDULE,
  SPONSORS,
} from "@/lib/demo-data";

function Crest({ letter, away = false }: { letter: string; away?: boolean }) {
  return (
    <svg className={away ? "crest crest-away" : "crest"} viewBox="0 0 64 74" aria-hidden="true">
      <path
        d="M10 6h44c2.4 0 4 1.6 4 3.6v22.8c0 14-10 25.2-26 33.6C16 57.6 6 46.4 6 32.4V9.6C6 7.6 7.6 6 10 6z"
        fill={away ? "none" : "#1B3653"}
        stroke="#C4A25A"
        strokeWidth="3"
      />
      <text
        x="32"
        y="42"
        textAnchor="middle"
        fontFamily="Barlow Condensed, sans-serif"
        fontSize="22"
        fontWeight="700"
        fill="#C4A25A"
      >
        {letter}
      </text>
    </svg>
  );
}

export default function DemoPage() {
  const [first, second, third, fourth, fifth, sixth, seventh, eighth] = SPONSORS;
  if (!first || !second || !third || !fourth || !fifth || !sixth || !seventh || !eighth) {
    return null;
  }

  return (
    <>
      <main id="content" className="program-main">
        <header className="program-mast">
          <div className="program-lockup">
            <Logo className="brand-mark" />
            <div>
              <p className="program-school">Riverside High</p>
              <h1 className="program-title">Game program</h1>
            </div>
          </div>
          <p className="program-sport">Varsity football</p>
          <p className="program-when">
            <span className="tonight-pill">Tonight</span>
            <strong>Friday · 7:00 PM</strong>
          </p>
        </header>

        <section className="program-section" id="tonight" aria-labelledby="tonight-title">
          <h2 id="tonight-title">Tonight’s matchup</h2>
          <div className="matchup">
            <div className="matchup-teams">
              <div>
                <Crest letter="H" />
                <h3>Hawks</h3>
                <p>Riverside High</p>
                <p>2–0</p>
              </div>
              <p className="matchup-vs">VS</p>
              <div>
                <Crest letter="L" away />
                <h3>Lions</h3>
                <p>Lincoln Valley</p>
                <p>1–1</p>
              </div>
            </div>
            <p className="matchup-kick">Kickoff 7:00 PM · Riverside Stadium</p>
          </div>
          <dl className="facts-inline">
            <div>
              <dt>Date</dt>
              <dd>Friday, Sept. 18</dd>
            </div>
            <div>
              <dt>Time</dt>
              <dd>7:00 PM</dd>
            </div>
            <div>
              <dt>Venue</dt>
              <dd>Riverside Stadium</dd>
            </div>
            <div>
              <dt>Records</dt>
              <dd>Hawks 2–0</dd>
              <dd>Lions 1–1</dd>
            </div>
          </dl>
        </section>

        <AdCard sponsor={first} />
        <AdCard sponsor={second} />

        <section className="program-section" id="roster" aria-labelledby="roster-title">
          <h2 id="roster-title">Rosters</h2>
          <RosterBoard home={HOME_ROSTER} away={AWAY_ROSTER} />
        </section>

        <AdCard sponsor={third} />
        <AdCard sponsor={fourth} />

        <section className="program-section" id="schedule" aria-labelledby="schedule-title">
          <h2 id="schedule-title">Season schedule</h2>
          <ol className="game-list">
            {SCHEDULE.map((game) => (
              <li key={game.week} className={game.status === "Tonight" ? "is-tonight" : undefined}>
                <span className="week-pill">{game.week}</span>
                <span>
                  <strong>{game.opponent}</strong>
                  <span className="game-meta">{game.detail}</span>
                </span>
                <span className="game-status">{game.result}</span>
              </li>
            ))}
          </ol>
        </section>

        <AdCard sponsor={fifth} />

        <section className="program-section" id="info" aria-labelledby="info-title">
          <h2 id="info-title">Concessions</h2>
          <ul className="menu-list">
            {CONCESSIONS.map(([item, price]) => (
              <li key={item}>
                <span>{item}</span>
                <strong>{price}</strong>
              </li>
            ))}
          </ul>
          <h2>Game night info</h2>
          <ul className="info-list">
            <li>
              <strong>Gates</strong>
              Open at 5:30 PM. The program is this page — scan the QR code at the gate.
            </li>
            <li>
              <strong>Restrooms</strong>
              Behind the home bleachers, both ends of the stands.
            </li>
            <li>
              <strong>First aid</strong>
              At the press box on the home side. Ask any staff member in a gold vest.
            </li>
            <li>
              <strong>Home side</strong>
              Riverside Stadium, west bleachers. Visitors sit on the east side.
            </li>
          </ul>
        </section>

        <AdCard sponsor={sixth} />

        <section className="program-section" id="sponsors" aria-labelledby="sponsors-title">
          <h2 id="sponsors-title">Sponsors</h2>
          <p>
            These businesses are fictional. Their ads sit in the same program families open for the roster.
          </p>
          <div className="ad-bleed">
            <AdCard sponsor={seventh} />
            <AdCard sponsor={eighth} />
          </div>
          <p className="sponsor-prompt">
            Want your business here? <a href="/sponsor">Become a sponsor</a>
          </p>
          <section className="thanks" id="thanks" aria-labelledby="thanks-title">
          <h2 id="thanks-title">Thank you to our sponsors</h2>
          <p>
            Ad money from this sample program would support the Riverside Booster Club. In a live program, the booster club keeps 70%.
          </p>
          <ul>
            {SPONSORS.map((sponsor) => (
              <li key={sponsor.id}>{sponsor.name}</li>
            ))}
          </ul>
          <p>
            <a href="/demo/sponsors">Local business? See why teams sell these ads.</a>
          </p>
          <p>
            <Link href="/demo/admin">Curious about the school side? See the sample admin.</Link>
          </p>
          </section>
        </section>
      </main>
      <ProgramNav />
    </>
  );
}
