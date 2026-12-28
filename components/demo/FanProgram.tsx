"use client";

import { SchoolLogo } from "@/components/demo/SchoolLogo";
import { ProgramNav } from "@/components/demo/ProgramNav";
import { RosterBoard } from "@/components/demo/RosterBoard";
import { BronzeThanks, GoldTopSpot, SilverSection } from "@/components/demo/FanSponsors";
import { useAdmin } from "@/components/admin/AdminProvider";
import { TODAY } from "@/lib/admin-demo";
import { fanPlayers, gameWhen, opponentLabel, type RosterPlayer } from "@/lib/game-day";
import { classLabel, fanExtraLine } from "@/lib/game-day";

function Crest({ letter, away = false }: { letter: string; away?: boolean }) {
  return (
    <svg className={away ? "crest crest-away" : "crest"} viewBox="0 0 64 74" aria-hidden="true">
      <path
        d="M10 6h44c2.4 0 4 1.6 4 3.6v22.8c0 14-10 25.2-26 33.6C16 57.6 6 46.4 6 32.4V9.6C6 7.6 7.6 6 10 6z"
        fill={away ? "none" : "var(--brand-primary)"}
        stroke={away ? "#3D5166" : "var(--brand-accent)"}
        strokeWidth="3"
      />
      <text x="32" y="42" textAnchor="middle" fontFamily="Barlow Condensed, sans-serif" fontSize="22" fontWeight="700" fill={away ? "#3D5166" : "var(--brand-label)"}>
        {letter}
      </text>
    </svg>
  );
}

const KNOWN_MASCOTS: Record<string, string> = {
  "Lincoln Valley": "Lions",
};

function opponentMascot(opponent: string | undefined): string {
  const name = opponent?.trim() ?? "";
  if (!name) return "Opponent";
  if (KNOWN_MASCOTS[name]) return KNOWN_MASCOTS[name];
  const parts = name.split(/\s+/);
  return parts.length > 1 ? parts[parts.length - 1] : name;
}

function opponentHeadline(opponent: string | undefined): string {
  const name = opponent?.trim() ?? "";
  if (!name) return "Opponent TBD";
  const mascot = KNOWN_MASCOTS[name];
  return mascot ? `${name} ${mascot}` : name;
}

function heroDateLabel(iso: string): string {
  const [year, month, day] = iso.split("-").map(Number);
  const weekdays = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];
  const months = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
  const weekday = weekdays[new Date(Date.UTC(year, month - 1, day)).getUTCDay()];
  return `${weekday}, ${months[month - 1]} ${day}`;
}

function heroMetaLine(game: { date: string; time: string; venue: string } | undefined): string {
  if (!game) return "";
  const parts: string[] = [];
  if (game.date) parts.push(heroDateLabel(game.date));
  if (game.time.trim()) parts.push(`Kickoff ${game.time.trim()}`);
  if (game.venue.trim()) parts.push(game.venue.trim());
  return parts.join(" · ");
}

function gatesOpenLabel(cards: { fields: { id: string; value: string; show: boolean }[] }[]): string {
  const field = cards.flatMap((card) => card.fields).find((item) => item.id === "gates" && item.show && item.value.trim());
  const match = field?.value.match(/\d{1,2}:\d{2}\s*[AP]M/i);
  return match ? match[0].replace(/\s+/g, " ") : "5:30 PM";
}

function homeRecordLabel(): string {
  return "2–0";
}

function toBoardPlayer(player: RosterPlayer) {
  const photo = player.hidePhoto ? undefined : player.photoDataUrl || player.photo;
  return {
    number: player.number,
    name: player.name,
    position: player.position,
    grade: player.classYear === "Fr." ? 9 : player.classYear === "So." ? 10 : player.classYear === "Jr." ? 11 : 12,
    photo,
    classYear: classLabel(player.classYear),
    extra: fanExtraLine(player),
  };
}

export function FanProgram() {
  const { state, ready } = useAdmin();
  const confirmed = state.schedule.filter((g) => g.status === "confirmed").sort((a, b) => a.date.localeCompare(b.date));
  const tonight = confirmed.find((g) => g.date === TODAY) ?? confirmed.find((g) => g.date >= TODAY) ?? confirmed[0];
  const home = fanPlayers(state.rosters.publishedHome).map(toBoardPlayer);
  const away = fanPlayers(state.rosters.publishedAway).map(toBoardPlayer);
  const week = tonight?.week.replace("Wk", "Week") ?? "Week 3";
  const side = tonight ? (tonight.home ? "Home" : "Away") : "Home";
  const kickerWhen = tonight?.date === TODAY ? "Tonight" : "Next";
  const visitorMascot = opponentMascot(tonight?.opponent);
  const visitorHeadline = opponentHeadline(tonight?.opponent);
  const visitorLetter = (visitorMascot[0] ?? "O").toUpperCase();
  const metaLine = heroMetaLine(tonight);
  const homeRecord = homeRecordLabel();
  const gatesOpen = gatesOpenLabel(state.gameDayInfo);
  const homeTeam = `${state.branding.schoolName.replace(/\s+High(\s+School)?$/i, "").trim() || state.branding.schoolName} ${state.branding.mascot}`.trim();
  const awayTeam = tonight?.opponent ? opponentHeadline(tonight.opponent) : "Opponent TBD";

  return (
    <>
      <main id="content" className="program-main">
        <header className="program-mast">
          <div className="program-lockup">
            <SchoolLogo branding={state.branding} className="brand-mark" title={`${state.branding.schoolName} logo`} />
            <div>
              <p className="program-school">{state.branding.schoolName} · Varsity football</p>
              <h1 className="program-title">Game program</h1>
            </div>
          </div>
          <ProgramNav variant="desktop" />
        </header>

        <GoldTopSpot />

        <section className="fan-hero" id="tonight" aria-labelledby="tonight-title">
          <div className="fan-hero-copy">
            <p className="hero-kicker">
              {kickerWhen} · {week} · {side}
            </p>
            <h2 id="tonight-title">
              <span className="hero-team">{state.branding.mascot}</span>
              <span className="hero-opponent">VS. {visitorHeadline}</span>
            </h2>
            {metaLine ? <p className="hero-meta">{metaLine}</p> : null}
            <div className="fan-hero-actions">
              <a className="button" href="#roster">
                See the roster
              </a>
              <a className="button ghost" href="#info">
                Game day info
              </a>
            </div>
          </div>
          <div className="matchup-tiles">
            <article className="matchup-tile is-home">
              <header className="matchup-head">
                <span>{homeTeam}</span>
                <span>{tonight?.home === false ? "Away" : "Home"}</span>
              </header>
              <div className="matchup-crest">
                <SchoolLogo branding={state.branding} className="matchup-logo" title={`${state.branding.schoolName} logo`} />
              </div>
              <h3>{state.branding.mascot}</h3>
              <p className="matchup-record">
                <span className="matchup-badge">{homeRecord}</span>
                <span>Record</span>
              </p>
            </article>
            <p className="matchup-vs" aria-hidden="true">
              VS
            </p>
            <article className="matchup-tile is-away">
              <header className="matchup-head">
                <span>{awayTeam}</span>
                <span>{tonight?.home === false ? "Home" : "Away"}</span>
              </header>
              <div className="matchup-crest">
                <Crest letter={visitorLetter} away />
              </div>
              <h3>{visitorMascot}</h3>
              <p className="matchup-record">
                <span className="matchup-badge">{tonight?.opponent === "Lincoln Valley" ? "1–1" : "—"}</span>
                <span>Record</span>
              </p>
            </article>
          </div>
        </section>

        <dl className="stat-strip">
          <div>
            <dt>Date</dt>
            <dd>{tonight ? gameWhen(tonight).split(" · ")[0] : "—"}</dd>
          </div>
          <div>
            <dt>Kickoff</dt>
            <dd>{tonight?.time || "—"}</dd>
          </div>
          <div>
            <dt>Gates open</dt>
            <dd>{gatesOpen}</dd>
          </div>
          <div>
            <dt>Home record</dt>
            <dd>{homeRecord}</dd>
          </div>
        </dl>

        <section className="program-section" id="roster" aria-labelledby="roster-title">
          <h2 id="roster-title">Rosters</h2>
          {!ready ? <p className="roster-team">Loading the sample roster…</p> : <RosterBoard home={home} away={away} />}
        </section>

        <section className="program-section" id="schedule" aria-labelledby="schedule-title">
          <h2 id="schedule-title">Season schedule</h2>
          <ol className="game-list">
            {confirmed.map((game) => {
              const isTonight = game.date === TODAY;
              const past = game.date < TODAY;
              return (
                <li key={game.id} className={isTonight ? "is-tonight" : undefined}>
                  <span className="week-pill">{game.week.replace("Wk", "Week")}</span>
                  <span>
                    <strong>{opponentLabel(game)}</strong>
                    <span className="game-meta">
                      {game.home ? "Home" : "Away"} · {gameWhen(game)}
                      {game.theme ? ` · ${game.theme}` : ""}
                    </span>
                  </span>
                  <span className="game-status">{isTonight ? "Tonight" : past ? game.result || "Final" : ""}</span>
                </li>
              );
            })}
          </ol>
        </section>

        <section className="program-section" id="info" aria-labelledby="info-title">
          <h2 id="info-title">Concessions</h2>
          {state.concessions.stands.map((stand) => (
            <article key={stand.id} className="stand-card">
              <div className="stand-h">
                <strong>{stand.name}</strong>
                <span className={stand.open ? "stand-open" : "stand-closed"}>{stand.open ? "Open" : "Closed"}</span>
              </div>
              <p>{stand.location}</p>
              <p>{stand.hours}</p>
              <p className="stand-pay">{stand.payments.join(" · ")}</p>
              {stand.note ? <p>{stand.note}</p> : null}
            </article>
          ))}
          <ul className="menu-list">
            {state.concessions.menu.map((item) => (
              <li key={item.id} className={item.soldOut ? "is-sold" : undefined}>
                <span>
                  {item.name}
                  {item.dietary.length ? <span className="diet-tag">{item.dietary.join(" · ")}</span> : null}
                  {item.soldOut ? <span className="sold-tag">Sold out</span> : null}
                </span>
                <strong>{item.price}</strong>
              </li>
            ))}
          </ul>
          <h2>Game Day Info</h2>
          <div className="info-cards">
            {state.gameDayInfo.map((card) => {
              const fields = card.fields.filter((f) => f.show && f.value.trim());
              if (fields.length === 0) return null;
              return (
                <section key={card.id} className="info-card">
                  <h3>{card.title}</h3>
                  <ul className="info-list">
                    {fields.map((field) => (
                      <li key={field.id}>
                        <strong>{field.label}</strong>
                        {field.value}
                      </li>
                    ))}
                  </ul>
                </section>
              );
            })}
          </div>
        </section>

        <SilverSection />
        <BronzeThanks />
        <p className="program-admin-link">
          <a href="/demo/admin">Open the AD admin demo</a>
        </p>
      </main>
      <ProgramNav variant="phone" />
    </>
  );
}
