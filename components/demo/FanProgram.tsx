"use client";

import Link from "next/link";
import { AdCard } from "@/components/demo/AdCard";
import { SchoolLogo } from "@/components/demo/SchoolLogo";
import { ProgramNav } from "@/components/demo/ProgramNav";
import { RosterBoard } from "@/components/demo/RosterBoard";
import { useAdmin } from "@/components/admin/AdminProvider";
import { businessName, sponsorCatalog, TODAY } from "@/lib/admin-demo";
import { SPONSORS, type Sponsor } from "@/lib/demo-data";
import { classLabel, fanExtraLine, fanPlayers, gameWhen, opponentLabel, type RosterPlayer } from "@/lib/game-day";

function Crest({ letter, away = false }: { letter: string; away?: boolean }) {
  return (
    <svg className={away ? "crest crest-away" : "crest"} viewBox="0 0 64 74" aria-hidden="true">
      <path
        d="M10 6h44c2.4 0 4 1.6 4 3.6v22.8c0 14-10 25.2-26 33.6C16 57.6 6 46.4 6 32.4V9.6C6 7.6 7.6 6 10 6z"
        fill={away ? "none" : "var(--brand-primary)"}
        stroke={away ? "#C4A25A" : "var(--brand-accent)"}
        strokeWidth="3"
      />
      <text x="32" y="42" textAnchor="middle" fontFamily="Barlow Condensed, sans-serif" fontSize="22" fontWeight="700" fill={away ? "#C4A25A" : "var(--brand-label)"}>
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

function fanSponsors(state: ReturnType<typeof useAdmin>["state"]): Sponsor[] {
  const approved = sponsorCatalog(state).filter((s) => state.sponsors[s.id]?.decision === "approved");
  return approved.map((info) => {
    const known = SPONSORS.find((s) => s.adminId === info.id);
    if (known) return known;
    const tagline = info.tagline || info.offer;
    return {
      id: info.id,
      adminId: info.id,
      name: info.name || businessName(info.id, state),
      tagline,
      offer: info.tagline ? info.offer : undefined,
      siteLabel: info.site,
      accent: state.branding.primary,
    };
  });
}

export function FanProgram() {
  const { state, ready } = useAdmin();
  const confirmed = state.schedule.filter((g) => g.status === "confirmed").sort((a, b) => a.date.localeCompare(b.date));
  const tonight = confirmed.find((g) => g.date === TODAY) ?? confirmed.find((g) => g.date >= TODAY) ?? confirmed[0];
  const sponsors = fanSponsors(state);
  const home = fanPlayers(state.rosters.publishedHome).map(toBoardPlayer);
  const away = fanPlayers(state.rosters.publishedAway).map(toBoardPlayer);
  const ads = sponsors;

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

        <section className="program-section" id="tonight" aria-labelledby="tonight-title">
          <h2 id="tonight-title">Tonight’s matchup</h2>
          <div className="matchup">
            <div className="matchup-teams">
              <div>
                <Crest letter="H" />
                <h3>{state.branding.mascot}</h3>
                <p>{state.branding.schoolName}</p>
                <p>2–0</p>
              </div>
              <p className="matchup-vs">VS</p>
              <div>
                <Crest letter="L" away />
                <h3>{tonight?.opponent === "Lincoln Valley" ? "Lions" : "Visitors"}</h3>
                <p>{tonight?.opponent ?? "Opponent TBD"}</p>
                <p>{tonight?.opponent === "Lincoln Valley" ? "1–1" : "Sample"}</p>
              </div>
            </div>
            <p className="matchup-kick">
              Kickoff {tonight?.time ?? "TBD"} · {tonight?.venue ?? "Riverside Stadium"}
            </p>
          </div>
          <dl className="facts-inline">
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
        </section>

        {ads[0] ? <AdCard sponsor={ads[0]} /> : null}
        {ads[1] ? <AdCard sponsor={ads[1]} /> : null}

        <section className="program-section" id="roster" aria-labelledby="roster-title">
          <h2 id="roster-title">Rosters</h2>
          {!ready ? <p className="roster-team">Loading the sample roster…</p> : <RosterBoard home={home} away={away} />}
        </section>

        {ads[2] ? <AdCard sponsor={ads[2]} /> : null}
        {ads[3] ? <AdCard sponsor={ads[3]} /> : null}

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

        {ads[4] ? <AdCard sponsor={ads[4]} /> : null}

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

        {ads[5] ? <AdCard sponsor={ads[5]} /> : null}

        <section className="program-section" id="sponsors" aria-labelledby="sponsors-title">
          <h2 id="sponsors-title">Sponsors</h2>
          <p>These businesses are fictional. Their ads sit in the same program families open for the roster.</p>
          <div className="ad-bleed">
            {ads.slice(6).map((sponsor) => (
              <AdCard key={sponsor.id} sponsor={sponsor} />
            ))}
          </div>
          {ads.length === 0 ? <p>No sponsors are approved for this sample program yet.</p> : null}
          <p className="sponsor-prompt">
            Want your business here? <a href="/sponsor">Become a sponsor</a>
          </p>
          <section className="thanks" id="thanks" aria-labelledby="thanks-title">
            <h2 id="thanks-title">Thank you to our sponsors</h2>
            <p>Ad money from this sample program would support the Riverside Booster Club.</p>
            <ul>
              {ads.map((sponsor) => (
                <li key={sponsor.id}>{sponsor.name}</li>
              ))}
            </ul>
            <p>
              <a href="/demo/sponsors">Local business? See why teams sell these ads.</a>
            </p>
            <p>
              <Link href="/demo/admin">Open the AD admin demo</Link>
            </p>
          </section>
        </section>
      </main>
      <ProgramNav />
    </>
  );
}
