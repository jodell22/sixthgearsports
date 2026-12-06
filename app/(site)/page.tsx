const MAIL = "mailto:hello@sixthgearsports.com";

const PHONES = [
  {
    src: "/images/game-day.webp",
    title: "Game day",
    caption: "Tonight’s matchup and the season schedule.",
    alt: "Sample phone screen of a game-day program for Your School varsity football. Home Team versus Visitors, kickoff on the home field, and a four-week season schedule. Placeholder names only, not a real school.",
  },
  {
    src: "/images/roster.webp",
    title: "Roster",
    caption: "Numbers, positions, and a place for photos.",
    alt: "Sample roster screen for the home team. Each row shows a number, the placeholder Player Name, a photo placeholder, and a position such as QB or WR.",
  },
  {
    src: "/images/sponsors.webp",
    title: "Sponsors",
    caption: "Local businesses in tonight’s program.",
    alt: "Sample sponsors screen with a placeholder ad reading Your Business Here, plus two sample local sponsors labeled A and B.",
  },
] as const;

const STEPS = [
  {
    n: "01",
    title: "Scan",
    body: "A QR code at the game opens the program in the phone’s browser. There is no app to install.",
  },
  {
    n: "02",
    title: "Browse",
    body: "Fans see tonight’s matchup, the roster with numbers, positions, and photos, and the season schedule. Visiting-team rosters are included when they’re available.",
  },
  {
    n: "03",
    title: "Support sponsors",
    body: "Local businesses appear in the same program families already have open. The booster club keeps 70% of that ad revenue. Sixth Gear Sports keeps 30%.",
  },
];

const BENEFITS = [
  {
    who: "Schools",
    body: "No printing cost, and no stacks of programs left over at the end of the night. Rosters and the schedule live in one place. On game day, staff are not assembling and handing out paper.",
  },
  {
    who: "Booster clubs",
    body: "Local businesses pay for ads in the program. The booster club keeps 70% of that revenue, and the school or booster club sets the price.",
  },
  {
    who: "Sponsors",
    body: "An ad sits in the program families open for the roster and the schedule, in front of the people at the game.",
  },
  {
    who: "Fans",
    body: "Tonight’s opponent, numbers and positions, photos, and the rest of the season, on the phone they already carried in.",
  },
];

const FAQS = [
  {
    q: "How do you handle student data and privacy?",
    a: "We do not connect to school student-record systems. Rosters come from what the team already publishes, or from a public directory. Visiting-team rosters are included only when they’re available. The pictures above use placeholder names. The live demo uses a fictional school, Riverside High, and made-up players. None of them are a real school or real students.",
  },
  {
    q: "How much work is setup?",
    a: "The school or booster club provides the roster, logos, and schedule from what the team already uses, the same kind of information that would go in a printed program. We work with the athletic director, a coach, or the booster club to keep the program current. On game night, fans scan a QR code.",
  },
  {
    q: "What about a printed backup?",
    a: "The digital program is meant to replace the printed game-day program. Fans open it by scanning a QR code. We don’t currently offer a printed version. A school that still wants paper at the scorer’s table can keep its own printed roster. Sixth Gear Sports does not print programs.",
  },
  {
    q: "What does it cost?",
    a: "With sponsor ads, the school pays nothing. The booster club keeps 70% of ad revenue and Sixth Gear Sports keeps 30%. Eight ads at $200 each come to $1,600: the boosters keep $1,120, and Sixth Gear Sports keeps $480. Actual ad prices are set by the school or booster club. As a point of reference, Idaho high-school program ads typically sell for $200 to $650. Schools that don’t want ads can use the program for a flat annual fee. Pricing for that plan is available on request.",
  },
];

export default function HomePage() {
  return (
    <main id="content">
      <section className="hero" aria-labelledby="hero-title">
        <div className="hero-copy">
          <p className="eyebrow">For schools and booster clubs</p>
          <h1 id="hero-title">The game-day program, on every fan’s phone.</h1>
          <p className="lead">
            Fans scan a QR code at the game and open tonight’s matchup, the
            roster, the season schedule, and local sponsor ads. The school pays
            nothing.
          </p>
          <div className="hero-actions">
            <a className="button" href={MAIL}>
              Email hello@sixthgearsports.com
            </a>
            <a className="button button-secondary" href="/demo">
              Open the demo
            </a>
          </div>
          <ul className="facts">
            <li>Free to the school</li>
            <li>70% of ad revenue to the booster club</li>
            <li>Rosters from published team info</li>
          </ul>
        </div>
        <div className="hero-stage">
          <img
            className="hero-phone"
            src="/images/game-day.webp"
            width={900}
            height={1885}
            alt={PHONES[0].alt}
            fetchPriority="high"
          />
          <p className="hero-caption">Sample screen · Your School vs. Visitors</p>
        </div>
      </section>

      <section className="section" id="how" aria-labelledby="how-title">
        <div className="wrap">
          <p className="eyebrow">How it works</p>
          <h2 id="how-title">Scan, browse, and back the hometown sponsors.</h2>
          <ol className="steps">
            {STEPS.map((step) => (
              <li key={step.n}>
                <span className="step-num">{step.n}</span>
                <h3>{step.title}</h3>
                <p>{step.body}</p>
              </li>
            ))}
          </ol>
          <p className="note">
            To get on the program, the school or booster club shares the roster,
            logos, and schedule the team already uses. The booster club sells
            the ads, or the school chooses the no-ads plan.
          </p>
        </div>
      </section>

      <section className="section section-tight" id="program" aria-labelledby="program-title">
        <div className="wrap">
          <p className="eyebrow">What it looks like</p>
          <h2 id="program-title">What fans open at the game.</h2>
          <p className="deck">
            Sample screens only. They use a generic crest and placeholder names:
            Your School, Home Team, Visitors, and Player Name. Not a real school,
            and not real students.{" "}
            <a href="/demo">Open the live demo</a> — Riverside High versus
            Lincoln Valley, also fictional.
          </p>
          <figure className="demo-qr">
            <img
              src="/demo-qr.svg"
              width={168}
              height={168}
              alt="QR code that opens the sample game program at sixthgearsports.com/demo"
            />
            <figcaption>Scan this at a meeting. It opens the demo.</figcaption>
          </figure>
          <div className="phone-row">
            {PHONES.map((phone) => (
              <figure key={phone.src}>
                <img
                  src={phone.src}
                  width={900}
                  height={1885}
                  alt={phone.alt}
                  loading="lazy"
                />
                <figcaption>
                  {phone.title}
                  <span>{phone.caption}</span>
                </figcaption>
              </figure>
            ))}
          </div>
        </div>
      </section>

      <section className="section band-navy" id="revenue" aria-labelledby="revenue-title">
        <div className="wrap">
          <p className="eyebrow eyebrow-gold">The money</p>
          <h2 id="revenue-title">Free to the school. Built for the booster club.</h2>
          <p className="deck deck-light">
            The school pays nothing. The booster club sells sponsor ads, keeps
            70% of the ad revenue, and Sixth Gear Sports keeps 30%.
          </p>
          <ul className="stats">
            <li>
              <p className="stat-value">$1,600</p>
              <p className="stat-label">Eight ads at $200</p>
            </li>
            <li>
              <p className="stat-value">$1,120</p>
              <p className="stat-label">Boosters keep 70%</p>
            </li>
            <li>
              <p className="stat-value">$480</p>
              <p className="stat-label">Sixth Gear keeps 30%</p>
            </li>
          </ul>
          <div className="split">
            <div className="split-a">70% booster club</div>
            <div className="split-b">30%</div>
          </div>
          <p className="price-note">
            Ad prices are set by the school or booster club. As a point of
            reference, Idaho high-school program ads typically sell for $200 to
            $650.
          </p>
          <aside className="no-ads">
            <h3>Prefer no ads?</h3>
            <p>
              Schools that don’t want sponsor ads, or would rather not sell
              them, can use the program for a flat annual fee. Pricing is
              available on request.
            </p>
            <a href={MAIL}>Ask about the no-ads plan</a>
          </aside>
        </div>
      </section>

      <section className="section" id="benefits" aria-labelledby="benefits-title">
        <div className="wrap">
          <p className="eyebrow">Who it helps</p>
          <h2 id="benefits-title">Schools, boosters, sponsors, and fans.</h2>
          <ul className="benefits">
            {BENEFITS.map((item) => (
              <li key={item.who}>
                <h3>{item.who}</h3>
                <p>{item.body}</p>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <section className="section section-tight" id="faq" aria-labelledby="faq-title">
        <div className="wrap faq-wrap">
          <p className="eyebrow">FAQ</p>
          <h2 id="faq-title">Questions athletic directors ask.</h2>
          <div className="faq-list">
            {FAQS.map((item) => (
              <details key={item.q} className="faq-item">
                <summary>
                  <h3>{item.q}</h3>
                </summary>
                <p>{item.a}</p>
              </details>
            ))}
          </div>
        </div>
      </section>

      <section className="section band-navy contact" id="contact" aria-labelledby="contact-title">
        <div className="wrap">
          <p className="eyebrow eyebrow-gold">Contact</p>
          <h2 id="contact-title">Let’s talk about your game nights.</h2>
          <p className="deck deck-light">
            If you’d like this for your school, or you want to walk through a
            game night and the no-ads plan, send a note. Email opens in your
            mail app. This site does not take messages through a form.
          </p>
          <a className="contact-email" href={MAIL}>
            hello@sixthgearsports.com
          </a>
        </div>
      </section>
    </main>
  );
}
