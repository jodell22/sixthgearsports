const MAIL = "mailto:hello@sixthgearsports.com";

const PHONES = [
  {
    src: "/images/game-day.webp",
    title: "Game day",
    caption: "Tonight’s matchup and the season schedule.",
    alt: "Sample phone screen of the Riverside High Hawks game-day program. Tonight’s matchup versus Lincoln Valley Lions, kickoff at Riverside Stadium, and game-day details. Fictional demo school and names.",
  },
  {
    src: "/images/roster.webp",
    title: "Roster",
    caption: "Numbers, positions, and a place for photos.",
    alt: "Sample roster screen for the Riverside High Hawks. Each player card shows a photo, jersey number, name, class year, and a position such as QB or WR.",
  },
  {
    src: "/images/sponsors.webp",
    title: "Sponsors",
    caption: "Local businesses in tonight’s program.",
    alt: "Sample sponsors screen with Gold local businesses Hawks Nest Credit Union and Northline Sporting Goods in the Riverside High program.",
  },
] as const;

const CAPABILITIES = [
  {
    title: "Team rosters",
    body: "Home and visiting teams, with jersey numbers, positions and optional player photos.",
    inSample: true,
  },
  {
    title: "Schedules and results",
    body: "Tonight’s matchup, the rest of the season, and final scores as games are played.",
    inSample: true,
  },
  {
    title: "Game-day information",
    body: "Concessions, where visitors sit, and the practical details people ask about at the gate.",
    inSample: true,
  },
  {
    title: "Local sponsor recognition",
    body: "Community businesses shown in the program, with a phone number, an offer and a link to their site.",
    inSample: true,
  },
  {
    title: "No app to install",
    body: "The program will open in the phone’s browser from a QR code at the game, or from a link shared with families.",
    inSample: true,
  },
  {
    title: "School identity",
    body: "Your colors, your logo and the traditions that make your game night yours.",
    inSample: false,
  },
] as const;

const SPORTS = [
  "Football",
  "Volleyball",
  "Soccer",
  "Basketball",
  "Wrestling",
  "Baseball & softball",
  "Track",
  "Tournament nights",
] as const;

const STEPS = [
  {
    n: "01",
    title: "Share what you already publish",
    body: "The school or booster club sends the logo, colors, roster and schedule the team already uses. It is the same information that would go in a printed program.",
  },
  {
    n: "02",
    title: "We set up your program",
    body: "Sixth Gear Sports builds the program around your school, checks it with the athletic director, and keeps it running.",
  },
  {
    n: "03",
    title: "Fans scan and browse",
    body: "A QR code at the game opens the program in the phone’s browser. Fans see the matchup, the roster, the schedule and the local sponsors.",
  },
] as const;

const WHO = [
  {
    who: "The school",
    items: [
      "Shares its logo, colors, roster and schedule",
      "Approves what appears in the program",
      "Adds its own rules to the ad policy",
    ],
  },
  {
    who: "The booster club",
    items: [
      "Finds and keeps local sponsors",
      "Provides team information",
      "Keeps its existing sponsor deals as they are",
    ],
  },
  {
    who: "Sixth Gear Sports",
    items: [
      "Builds, hosts and maintains the program",
      "Sets up each school and provides support",
      "Delivers the ads and keeps track of what is owed",
    ],
  },
] as const;

const COMMITMENTS = [
  {
    title: "No fan accounts, no tracking of fans",
    body: "Fans never sign in. The only numbers we keep are anonymized click counts for each sponsor.",
  },
  {
    title: "A standard ad policy",
    body: "One clear policy for every program, and each school can add its own rules on top of it.",
  },
  {
    title: "Student roster removal",
    body: "Parents can ask that their child be removed from the roster, and we will remove them.",
  },
  {
    title: "Stop anytime, no contract",
    body: "A school can stop whenever it wants. There is no contract to sign and nothing to cancel.",
  },
] as const;

const FAQS = [
  {
    q: "Is Sixth Gear Sports free for schools? What is the no-ad option?",
    a: "The sponsorship-supported program costs the school nothing. A school that would rather have no ads can choose a discounted full-year option that covers all of its sports. Ask us for details.",
  },
  {
    q: "Who sells and manages sponsorships, and can schools keep existing sponsors?",
    a: "The booster club finds and keeps the local sponsors. Existing sponsor deals stay as they are. We only add new digital placements to the program.",
  },
  {
    q: "Who updates rosters and schedules?",
    a: "The school or booster club shares what the team already publishes, and we enter it. We are also planning a school portal for updating rosters and schedules directly, pre-filled from public sources first. We do not connect to student-record systems.",
  },
  {
    q: "How long does launch take, and what support is provided?",
    a: "We are working out a realistic timeline with our founding schools and will publish it once it is confirmed. Setup and ongoing support come from Sixth Gear Sports.",
  },
  {
    q: "Can schools use their own colors and logos, and include more than one sport?",
    a: "Yes, that is the plan. Each program will use the school’s colors and logo, and a school can include every sport it fields.",
  },
  {
    q: "How and when are booster clubs paid?",
    a: "Payout timing and how fees are handled are being finalized with founding schools. We will put them in writing, in plain language, before any sponsor placement goes live.",
  },
  {
    q: "What happens when cellular service is poor?",
    a: "The program is a web page opened in the phone’s browser, so it loads the way any web page does. We will test on weak signal at real venues with founding schools before we say more.",
  },
  {
    q: "How is student information protected?",
    a: "We only use information a team already publishes, such as names, numbers and positions. Photos are optional and follow the school’s own photo-permission rules. Parents can ask that their child be removed from the roster.",
  },
  {
    q: "What sponsor reporting is available?",
    a: "Anonymized click counts for each sponsor. We do not track fans.",
  },
  {
    q: "Are there contracts or long-term commitments?",
    a: "No. A school can stop anytime, with no contract.",
  },
  {
    q: "What about a printed backup?",
    a: "Sixth Gear Sports does not print programs. A school that still wants paper at the scorer’s table can keep its own printed roster.",
  },
] as const;

export default function HomePage() {
  return (
    <main id="content">
      <section className="hero" aria-labelledby="hero-title">
        <div className="hero-copy">
          <p className="pill">Now inviting founding schools</p>
          <h1 id="hero-title">
            <span className="hero-line">A digital home for your</span>
            <span className="hero-line hero-line-gold">school’s game day.</span>
          </h1>
          <p className="lead">
            Sixth Gear Sports is being built to bring team rosters, schedules,
            game information, school traditions and local sponsors together in
            one mobile-friendly program that fans open from their phones.
          </p>
          <div className="hero-actions">
            <a className="button" href="/demo">
              See fan program
            </a>
            <a className="button button-ghost" href="/demo/admin">
              See AD admin demo
            </a>
          </div>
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
          <p className="hero-caption">Sample screen · Riverside High vs. Lincoln Valley</p>
        </div>
      </section>

      <section className="section" id="demo" aria-labelledby="demo-title">
        <div className="wrap">
          <p className="eyebrow">Explore the experience</p>
          <h2 id="demo-title">Try the sample program.</h2>
          <p className="deck">
            The sample is a working game program for a fictional school:
            Riverside High versus Lincoln Valley. Open it on your phone and
            scroll through it the way a fan would.
          </p>
          <div className="demo-row">
            <a className="button" href="/demo">
              Open the sample program
            </a>
            <figure className="demo-qr">
              <a href="/demo">
                <img
                  src="/demo-qr.svg"
                  width={168}
                  height={168}
                  alt="QR code that opens the sample game program at sixthgearsports.com/demo"
                />
              </a>
              <figcaption>Scan to open it on your phone.</figcaption>
            </figure>
          </div>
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
          <p className="sample-note">Sample screens. Fictional Riverside High demo school and names.</p>
        </div>
      </section>

      <section className="section section-alt" id="program" aria-labelledby="program-title">
        <div className="wrap">
          <p className="eyebrow">What’s in the program</p>
          <h2 id="program-title">Everything a fan wants on game night, in one place.</h2>
          <p className="deck">
            Tags show what you can already see in the sample and what we will
            build with our founding schools.
          </p>
          <ul className="cards">
            {CAPABILITIES.map((item) => (
              <li key={item.title}>
                <span className={item.inSample ? "tag tag-live" : "tag"}>
                  {item.inSample ? "In the sample" : "Planned"}
                </span>
                <h3>{item.title}</h3>
                <p>{item.body}</p>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <section className="section band-navy" id="your-school" aria-labelledby="school-title">
        <div className="wrap">
          <p className="eyebrow eyebrow-gold">Built around your school</p>
          <h2 id="school-title">Your colors. Your logo. Every sport you play.</h2>
          <p className="deck deck-light">
            Each program will be set up around the school it belongs to, so it
            feels like part of your game night and not like someone else’s app.
          </p>
          <div className="identity">
            <div className="identity-card">
              <h3>Colors and logo</h3>
              <div className="swatches" aria-hidden="true">
                <span className="swatch swatch-a" />
                <span className="swatch swatch-b" />
                <span className="swatch swatch-c" />
              </div>
              <p>
                Your school’s colors and logo on every screen, along with the
                mascot and traditions fans already know.
              </p>
            </div>
            <div className="identity-card">
              <h3>All of your sports</h3>
              <ul className="chips">
                {SPORTS.map((sport) => (
                  <li key={sport}>{sport}</li>
                ))}
              </ul>
              <p>
                One program for every team in every season, not just Friday
                night football.
              </p>
            </div>
          </div>
        </div>
      </section>

      <section className="section" id="how" aria-labelledby="how-title">
        <div className="wrap">
          <p className="eyebrow">How it will work</p>
          <h2 id="how-title">Simple for the school, with clear roles.</h2>
          <ol className="steps">
            {STEPS.map((step) => (
              <li key={step.n}>
                <span className="step-num">{step.n}</span>
                <h3>{step.title}</h3>
                <p>{step.body}</p>
              </li>
            ))}
          </ol>
          <h3 className="sub-heading">Who does what</h3>
          <div className="who">
            {WHO.map((col) => (
              <div key={col.who} className="who-col">
                <h4>{col.who}</h4>
                <ul>
                  {col.items.map((item) => (
                    <li key={item}>{item}</li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
          <p className="note">
            <strong>Planned: a school portal.</strong> Athletic directors and
            coaches will be able to update rosters and schedules themselves.
            We will pre-fill them from public sources first, so you start with
            something to correct and not a blank page.
          </p>
        </div>
      </section>

      <section className="section section-alt" id="sponsors" aria-labelledby="sponsors-title">
        <div className="wrap">
          <p className="eyebrow">Community sponsorships</p>
          <h2 id="sponsors-title">Supporting the communities that support our schools.</h2>
          <p className="deck">
            Local businesses have long supported high school athletics. Sixth
            Gear Sports gives them a digital way to continue that tradition,
            with visibility for community sponsors and additional fundraising
            opportunities for booster clubs.
          </p>

          <div className="commitments" id="commitments">
            <h3>Our commitments</h3>
            <ul>
              {COMMITMENTS.map((item) => (
                <li key={item.title}>
                  <h4>{item.title}</h4>
                  <p>{item.body}</p>
                </li>
              ))}
            </ul>
          </div>

          <div className="paid" id="paid-for">
            <h3>How it’s paid for</h3>
            <p>
              The school pays nothing for the sponsorship-supported program.
              Booster clubs sell new digital placements to local businesses.
              Sixth Gear Sports builds, hosts and supports the program.
            </p>
            <p>
              For example, eight digital placements at $200 each come to
              $1,600 in sample sponsor revenue. That is an illustration, not a
              promise of earnings, and the school or booster club sets its own
              sponsor prices.
            </p>
            <p>
              Only new digital placements are part of the program. Existing
              sponsor deals stay as they are. Schools that would rather have
              no ads can choose a discounted full-year option that covers all
              of their sports.
            </p>
          </div>

          <p className="sponsor-interest">
            <a className="button" href="/sponsor">
              Become a sponsor
            </a>
          </p>
          <p className="sponsor-interest-note">
            Want your business in a school’s program? Send a short note and the
            athletic director or booster club will follow up.
          </p>
        </div>
      </section>

      <section className="section" id="faq" aria-labelledby="faq-title">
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

      <section className="section section-alt" id="about" aria-labelledby="about-title">
        <div className="wrap">
          <p className="eyebrow">About Sixth Gear Sports</p>
          <h2 id="about-title">Idaho-rooted, and built for Idaho schools.</h2>
          <p className="deck">
            Sixth Gear Sports is built in Idaho for the schools and
            communities that fill the stands on game night. We are building it
            alongside our founding schools, one season at a time, and we would
            rather hear what is missing than guess.
          </p>
          <p className="deck">
            We keep it plain: a program that respects students and families,
            gives local businesses a fair place in it, and asks very little of
            the school.
          </p>
        </div>
      </section>

      <section className="section band-navy contact" id="contact" aria-labelledby="contact-title">
        <div className="wrap">
          <p className="eyebrow eyebrow-gold">Start a conversation</p>
          <h2 id="contact-title">Interested in being a founding school?</h2>
          <p className="deck deck-light">
            Send a note and we will schedule a walkthrough, or answer questions
            before you decide anything.
          </p>
          <a className="contact-email" href={MAIL}>
            hello@sixthgearsports.com
          </a>
        </div>
      </section>
    </main>
  );
}
