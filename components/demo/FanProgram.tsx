"use client";

import Link from "next/link";
import { SchoolLogo } from "@/components/demo/SchoolLogo";
import { ProgramNav } from "@/components/demo/ProgramNav";
import { RosterBoard } from "@/components/demo/RosterBoard";
import { BronzeThanks, GoldTopSpot, SilverSection } from "@/components/demo/FanSponsors";
import { useAdmin } from "@/components/admin/AdminProvider";
import { fanSponsorsByTier, goldCapOf, TODAY } from "@/lib/admin-demo";
import { classLabel, fanExtraLine, fanPlayers, gameWhen, opponentLabel, type RosterPlayer } from "@/lib/game-day";

function Crest({ letter, away = false }: { letter: string; away?: boolean }) {
  return (
    <svg className={away ? "crest crest-away" : "crest"} viewBox="0 0 64 74" aria-hidden="true">
      <path
        d="M10 6h44c2.4 0 4 1.6 4 3.6v22.8c0 14-10 25.2-26 33.6C16 57.6 6 46.4 6 32.4V9.6C6 7.6 7.6 6 10 6z"
        fill={away ? "none" : "var(--brand-primary)"}
        stroke={away ? "var(--on-primary)" : "var(--brand-accent)"}
        strokeWidth="3"
      />
      <text x="32" y="42" textAnchor="middle" fontFamily="Barlow Condensed, sans-serif" fontSize="22" fontWeight="700" fill={away ? "var(--on-primary)" : "var(--brand-label)"}>
        {letter}
      </text>
    </svg>
  );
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
  const tiers = fanSponsorsByTier(state);
  const home = fanPlayers(state.rosters.publishedHome).map(toBoardPlayer);
  const away = fanPlayers(state.rosters.publishedAway).map(toBoardPlayer);
  const week = tonight?.week.replace("Wk", "Week") ?? "Week 3";
  const side = tonight ? (tonight.home ? "Home" : "Away") : "Home";
  const kicker = `${tonight?.date === TODAY ? "Tonight" : "Next"} · ${week} · ${side}`;
  const homeName = state.branding.mascot;
  const awayName = tonight?.opponent ?? "Opponent TBD";
  const homeLetter = homeName.trim().charAt(0).toUpperCase() || "H";
  const awayLetter = awayName.trim().charAt(0).toUpperCase() || "V";

  return (
    <>
      <main id="content" className="program-main">
        <header className="program-mast">
          <div className="program-lockup">
            <SchoolLogo branding={state.branding} className="brand-mark" title={`${state.branding.schoolName} logo`} />
            <div>
              <p className="program-school">{state.branding.schoolName}</p>
              <h1 className="program-title">Game program</h1>
            </div>
          </div>
          <p className="program-sport">Varsity football</p>
          <p className="program-when">
            <span className="tonight-pill">{tonight?.date === TODAY ? "Tonight" : "Next"}</span>
            <strong>{tonight ? `${tonight.home ? "Home" : "Away"} · ${tonight.time}` : "Schedule updating"}</strong>
          </p>
        </header>

        <GoldTopSpot golds={tiers.gold} goldCap={goldCapOf(state)} />

        <section className="hero-slash" id="tonight" aria-labelledby="tonight-title">
          <div className="hero-slash-copy">
            <p className="hero-kicker">{kicker}</p>
            <h2 id="tonight-title">
              {homeName} vs {tonight?.opponent ?? "Opponent TBD"}
            </h2>
            <div className="hero-acts">
              <a className="button" href="#roster">
                See the roster
              </a>
              <a className="button ghost" href="#info">
                Game day info
              </a>
            </div>
          </div>
          <div className="matchup-tiles">
            <article className="matchup-tile">
              <Crest letter={homeLetter} />
              <h3>{homeName}</h3>
              <p>{state.branding.schoolName}</p>
              <p>2–0</p>
            </article>
            <p className="matchup-puck">VS</p>
            <article className="matchup-tile">
              <Crest letter={awayLetter} away />
              <h3>{awayName}</h3>
              <p>Visiting team</p>
              <p>{tonight?.opponent === "Lincoln Valley" ? "1–1" : "Sample"}</p>
            </article>
          </div>
        </section>

        <dl className="stat-strip">
          <div>
            <dt>Date</dt>
            <dd>{tonight ? gameWhen(tonight).split(" · ")[0] : "—"}</dd>
          </div>
          <div>
            <dt>Time</dt>
            <dd>{tonight?.time ?? "—"}</dd>
          </div>
          <div>
            <dt>Venue</dt>
            <dd>{tonight?.venue ?? "—"}</dd>
          </div>
          <div>
            <dt>Opponent</dt>
            <dd>{tonight ? opponentLabel(tonight) : "—"}</dd>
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

        <SilverSection silvers={tiers.silver} />
        <BronzeThanks bronzes={tiers.bronze} showSponsorsAnchor={tiers.silver.length === 0} />

        <p className="program-admin-link">
          <Link href="/demo/admin">Open the AD admin demo</Link>
        </p>
      </main>
      <ProgramNav />
    </>
  );
}
