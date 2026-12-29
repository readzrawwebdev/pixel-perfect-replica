import { createFileRoute } from "@tanstack/react-router";
import {
  useEffect,
  useRef,
  useState,
  type CSSProperties,
  type ReactNode,
  type TransitionEvent as ReactTransitionEvent,
} from "react";
import { Volume2, VolumeX } from "lucide-react";

const storySections = [
  { id: "celebration", label: "The day" },
  { id: "roast", label: "The roast" },
  { id: "memories", label: "Memories" },
  { id: "success", label: "Big wins" },
  { id: "engagement", label: "The plot twist" },
  { id: "cake", label: "Make a wish" },
  { id: "letter", label: "A little note" },
  { id: "finale", label: "The end" },
] as const;

const roastCards = [
  {
    number: "01",
    lead: "30 years on this planet...",
    punchline: "Still took you this long to find your person.",
  },
  {
    number: "02",
    lead: "Breaking news!",
    punchline: "After years of being single, the man has finally secured an engagement.",
  },
  {
    number: "03",
    lead: "Status update:",
    punchline: "Single era: TERMINATED.\nEngaged era: UNLOCKED.",
  },
  {
    number: "04",
    lead: "At 30, you have officially entered the age...",
    punchline: "...where your back hurts for absolutely no reason.",
  },
  {
    number: "05",
    lead: "Congratulations on your engagement.",
    punchline: "We were beginning to lose hope.",
  },
  {
    number: "06",
    lead: "30 years of experience...",
    punchline: "...and still no maturity. Impressive consistency.",
  },
] as const;

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "THIRTY. — A birthday surprise" },
      {
        name: "description",
        content:
          "A little birthday surprise celebrating thirty years, a lifetime of memories, and one very big engagement.",
      },
      { property: "og:title", content: "THIRTY. — A birthday surprise" },
      {
        property: "og:description",
        content: "Thirty years. Countless memories. And finally... an engagement!",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Index,
});

function Index() {
  const [isOpened, setIsOpened] = useState(false);
  const [showIntro, setShowIntro] = useState(true);
  const [introLeaving, setIntroLeaving] = useState(false);
  const [wishMade, setWishMade] = useState(false);
  const [miniCandlesLit, setMiniCandlesLit] = useState(true);
  const [cakeCandlesLit, setCakeCandlesLit] = useState(true);
  const [soundEnabled, setSoundEnabled] = useState(false);
  const [activeSection, setActiveSection] = useState("celebration");
  const [burstId, setBurstId] = useState(0);
  const [years, setYears] = useState(0);
  const introButtonRef = useRef<HTMLButtonElement>(null);
  const celebrationRef = useRef<HTMLElement>(null);

  useEffect(() => {
    document.documentElement.classList.toggle("intro-locked", showIntro);
    return () => document.documentElement.classList.remove("intro-locked");
  }, [showIntro]);

  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    document.documentElement.classList.add("motion-reveal-ready");
    const revealObserver = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("is-visible");
            revealObserver.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.12, rootMargin: "0px 0px -30px 0px" },
    );

    document.querySelectorAll(".reveal").forEach((element) => {
      const bounds = element.getBoundingClientRect();
      if (bounds.top < window.innerHeight * 0.9) {
        element.classList.add("is-visible");
      } else {
        revealObserver.observe(element);
      }
    });

    return () => {
      revealObserver.disconnect();
      document.documentElement.classList.remove("motion-reveal-ready");
    };
  }, []);

  useEffect(() => {
    if (!isOpened) return;

    const sections = document.querySelectorAll<HTMLElement>("[data-story-section]");
    const progressObserver = new IntersectionObserver(
      (entries) => {
        const visible = entries
          .filter((entry) => entry.isIntersecting)
          .sort((first, second) => first.boundingClientRect.top - second.boundingClientRect.top)[0];
        if (visible?.target instanceof HTMLElement) {
          setActiveSection(visible.target.id);
        }
      },
      { rootMargin: "-18% 0px -68% 0px", threshold: 0 },
    );

    sections.forEach((section) => progressObserver.observe(section));
    return () => progressObserver.disconnect();
  }, [isOpened]);

  useEffect(() => {
    if (!isOpened) return;

    const counter = document.querySelector("[data-years-counter]");
    if (!counter) return;

    let frameId = 0;
    let lastValue = -1;
    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const counterObserver = new IntersectionObserver(
      (entries) => {
        const entry = entries[0];
        if (!entry?.isIntersecting) return;
        counterObserver.disconnect();
        if (reducedMotion) {
          setYears(30);
          return;
        }

        const startedAt = performance.now();
        const countUp = (now: number) => {
          const progress = Math.min((now - startedAt) / 900, 1);
          const nextValue = Math.floor(progress * 30);
          if (nextValue !== lastValue) {
            setYears(nextValue);
            lastValue = nextValue;
          }
          if (progress < 1) frameId = window.requestAnimationFrame(countUp);
        };
        frameId = window.requestAnimationFrame(countUp);
      },
      { threshold: 0.6 },
    );
    counterObserver.observe(counter);

    return () => {
      counterObserver.disconnect();
      window.cancelAnimationFrame(frameId);
    };
  }, [isOpened]);

  useEffect(() => {
    if (!soundEnabled) return;

    const AudioContextConstructor = window.AudioContext;
    if (!AudioContextConstructor) {
      setSoundEnabled(false);
      return;
    }

    const context = new AudioContextConstructor();
    const notes = [261.63, 329.63, 392, 329.63, 293.66, 349.23, 440, 349.23];
    let noteIndex = 0;
    const playNote = () => {
      if (context.state !== "running") return;
      const now = context.currentTime;
      const oscillator = context.createOscillator();
      const volume = context.createGain();
      oscillator.type = "sine";
      oscillator.frequency.setValueAtTime(notes[noteIndex] ?? 261.63, now);
      volume.gain.setValueAtTime(0.0001, now);
      volume.gain.exponentialRampToValueAtTime(0.028, now + 0.035);
      volume.gain.exponentialRampToValueAtTime(0.0001, now + 0.48);
      oscillator.connect(volume);
      volume.connect(context.destination);
      oscillator.start(now);
      oscillator.stop(now + 0.5);
      noteIndex = (noteIndex + 1) % notes.length;
    };

    void context.resume().then(playNote).catch(() => undefined);
    const intervalId = window.setInterval(playNote, 620);
    return () => {
      window.clearInterval(intervalId);
      void context.close();
    };
  }, [soundEnabled]);

  const focusCelebration = () => {
    window.requestAnimationFrame(() => {
      const section = celebrationRef.current;
      if (!section) return;
      section.scrollIntoView({
        behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth",
      });
      section.focus({ preventScroll: true });
    });
  };

  const openSurprise = () => {
    setIsOpened(true);
    setIntroLeaving(true);
    setBurstId((current) => current + 1);
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      setShowIntro(false);
      setIntroLeaving(false);
      focusCelebration();
    }
  };

  const finishOpening = (event: ReactTransitionEvent<HTMLDivElement>) => {
    if (event.target !== event.currentTarget || event.propertyName !== "opacity" || !introLeaving) {
      return;
    }
    setShowIntro(false);
    setIntroLeaving(false);
    focusCelebration();
  };

  const makeWish = () => {
    if (wishMade) return;
    setWishMade(true);
    setMiniCandlesLit(false);
    setBurstId((current) => current + 1);
  };

  const blowCakeCandles = () => {
    setCakeCandlesLit(false);
    setBurstId((current) => current + 1);
  };

  const replaySurprise = () => {
    setIsOpened(false);
    setShowIntro(true);
    setIntroLeaving(false);
    setWishMade(false);
    setMiniCandlesLit(true);
    setCakeCandlesLit(true);
    setSoundEnabled(false);
    setYears(0);
    setActiveSection("celebration");
    window.scrollTo({
      top: 0,
      behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth",
    });
    window.requestAnimationFrame(() => introButtonRef.current?.focus({ preventScroll: true }));
  };

  return (
    <>
      {showIntro && (
        <div
          className={`intro-screen${introLeaving ? " intro-screen--leaving" : ""}`}
          role="dialog"
          aria-modal="true"
          aria-labelledby="intro-title"
          onTransitionEnd={finishOpening}
        >
          <div className="intro-stars" aria-hidden="true" />
          <div className="intro-orbit intro-orbit--one" aria-hidden="true" />
          <div className="intro-orbit intro-orbit--two" aria-hidden="true" />
          <div className="intro-balloon intro-balloon--left" aria-hidden="true" />
          <div className="intro-balloon intro-balloon--right" aria-hidden="true" />
          <div className="intro-content">
            <p className="intro-kicker"><span /> A LITTLE BIRTHDAY SURPRISE <span /></p>
            <h1 id="intro-title">THIRTY<span className="period">.</span></h1>
            <p className="intro-tagline">Three decades of existence.<br />Still surviving. Somehow.</p>
            <div className="intro-divider"><span /><i>✦</i><span /></div>
            <p className="intro-note">
              A little birthday surprise for someone who has been part of some of my best childhood memories.
            </p>
            <button
              ref={introButtonRef}
              className="gold-button intro-button"
              onClick={openSurprise}
              disabled={introLeaving}
            >
              <span>OPEN YOUR BIRTHDAY SURPRISE</span>
              <span className="button-arrow" aria-hidden="true">↗</span>
            </button>
            <p className="intro-footnote">MADE WITH LOVE & A LITTLE COUSIN ENERGY</p>
          </div>
          <div className="intro-bottom-mark" aria-hidden="true">30 <span>—</span> 2026</div>
        </div>
      )}

      <div className="birthday-site" aria-hidden={!isOpened} inert={!isOpened}>
        <div className="ambient-glow ambient-glow--top" aria-hidden="true" />
        <header className="story-header">
          <a className="wordmark" href="#celebration" aria-label="Thirty birthday surprise home">
            T<span>.</span>
          </a>
          <nav className="story-nav" aria-label="Birthday story">
            {storySections.map((section, index) => (
              <a
                className={`story-nav-link${activeSection === section.id ? " is-active" : ""}`}
                href={`#${section.id}`}
                key={section.id}
                aria-current={activeSection === section.id ? "location" : undefined}
              >
                <span className="story-nav-number">0{index + 1}</span>
                <span>{section.label}</span>
              </a>
            ))}
          </nav>
          <span className="edition-mark">THE 30TH EDITION</span>
        </header>

        <main>
          <section
            className="celebration-section story-section"
            id="celebration"
            data-story-section
            aria-labelledby="birthday-title"
            tabIndex={-1}
            ref={celebrationRef}
          >
            <div className="hero-grain" aria-hidden="true" />
            <div className="hero-glow" aria-hidden="true" />
            <div className="balloon balloon--gold" aria-hidden="true" />
            <div className="balloon balloon--rose" aria-hidden="true" />
            <div className="balloon balloon--blue" aria-hidden="true" />
            <div className="celebration-copy reveal">
              <p className="section-eyebrow"><span className="eyebrow-line" /> THE BIG THREE-OH <span className="eyebrow-line" /></p>
              <h2 id="birthday-title">HAPPY <span>30TH</span><br />BIRTHDAY!</h2>
              <p className="celebration-subtitle">30 years. Countless memories.<br className="mobile-break" /> And finally... an engagement!</p>
              <div className="celebration-actions">
                <button className="gold-button" onClick={makeWish} disabled={wishMade}>
                  {wishMade ? "WISH MADE" : "MAKE A WISH"}
                  {!wishMade && <span className="button-arrow" aria-hidden="true">↗</span>}
                </button>
                <a className="text-link" href="#roast">THE STORY SO FAR <span aria-hidden="true">↓</span></a>
              </div>
              {wishMade && (
                <p className="wish-message" role="status" aria-live="polite">
                  May this new decade bring you happiness, success, peace, and everything you've worked for.
                </p>
              )}
            </div>
            <div className="hero-cake-wrap reveal" aria-label="A little birthday cake with three candles">
              <div className="hero-cake-caption"><span>30 YEARS</span><i /> <span>ONE BIG WISH</span></div>
              <CakeIllustration lit={miniCandlesLit} candles={3} size="mini" />
              <div className="cake-shadow" aria-hidden="true" />
            </div>
            <a className="scroll-cue" href="#roast" aria-label="Scroll to the birthday roast">
              <span>SCROLL TO THE GOOD STUFF</span><i aria-hidden="true" />
            </a>
          </section>

          <section className="roast-section story-section section-pad" id="roast" data-story-section aria-labelledby="roast-title">
            <div className="section-container">
              <SectionIntro
                eyebrow="A LOVING PUBLIC SERVICE ANNOUNCEMENT"
                title="30 YEARS OLD."
                accent="ABOUT TIME."
                body="A little cousin-to-cousin honesty. It's all love. Mostly."
                alignment="center"
              />
              <div className="roast-grid">
                {roastCards.map((card, index) => (
                  <article className={`roast-card reveal roast-card--${index + 1}`} key={card.number}>
                    <span className="card-number">{card.number}</span>
                    <span className="roast-stamp">THE COUSIN REPORT</span>
                    <p className="roast-lead">{card.lead}</p>
                    <p className="roast-punchline">{card.punchline}</p>
                    <span className="card-spark" aria-hidden="true">✳</span>
                  </article>
                ))}
              </div>
              <p className="roast-footnote reveal"><span>NO COUSINS WERE HARMED</span> <i>✦</i> JUST GENTLY EXPOSED</p>
            </div>
          </section>

          <section className="memories-section story-section section-pad" id="memories" data-story-section aria-labelledby="memories-title">
            <div className="memory-halo" aria-hidden="true" />
            <div className="section-container memories-layout">
              <div className="memories-heading reveal">
                <p className="section-eyebrow section-eyebrow--left"><span className="eyebrow-line" /> THE SOFTER SIDE</p>
                <h2 id="memories-title">Some people<br />become part of<br /><em>your childhood.</em></h2>
                <p className="memories-intro">
                  You might not even realise it, but you've been a part of so many of my childhood memories.
                </p>
              </div>
              <div className="memory-timeline">
                <div className="timeline-line" aria-hidden="true" />
                <MemoryMoment number="01" title="The little moments" text="From the little moments to the random treats..." shape="star" />
                <MemoryMoment number="02" title="Time together" text="From spending time together to all those memories that I'll probably remember for years..." shape="orbit" />
                <MemoryMoment number="03" title="The things that stay" text="You've helped make my childhood a little more special. And honestly, that's something money can't buy." shape="spark" />
              </div>
              <div className="kfc-note reveal">
                <div className="kfc-seal" aria-hidden="true"><span>KFC</span><i>✦</i></div>
                <div>
                  <p className="kfc-label">A MATTER OF GREAT IMPORTANCE</p>
                  <p className="kfc-quote">“Also, let's not forget the KFC treatments. A man who feeds you KFC deserves permanent respect.”</p>
                </div>
                <span className="kfc-scribble" aria-hidden="true">respect.</span>
              </div>
            </div>
          </section>

          <section className="success-section story-section section-pad" id="success" data-story-section aria-labelledby="success-title">
            <div className="success-orb success-orb--one" aria-hidden="true" />
            <div className="success-orb success-orb--two" aria-hidden="true" />
            <div className="section-container success-layout">
              <div className="success-copy reveal">
                <p className="section-eyebrow section-eyebrow--left"><span className="eyebrow-line" /> BUILT, NOT GIVEN</p>
                <h2 id="success-title">FROM HARD WORK<br />TO <em>BIG ACHIEVEMENTS.</em></h2>
                <p className="success-body">
                  30 years in, and you've worked hard, earned your money, built your life, and made things happen.
                </p>
                <p className="success-body">
                  Here's to bigger achievements, better opportunities, financial success, and a future full of happiness.
                </p>
                <p className="success-kfc">Now that you're financially established, please remember your younger cousin's KFC subscription is lifetime.</p>
              </div>
              <div className="success-counter reveal" data-years-counter>
                <div className="counter-orbit counter-orbit--outer" aria-hidden="true" />
                <div className="counter-orbit counter-orbit--inner" aria-hidden="true" />
                <span className="counter-overline">YEARS OF SHOWING UP</span>
                <strong className="counter-number" aria-label={`${years} years`}>{years}</strong>
                <span className="counter-caption">AND COUNTING.</span>
                <div className="coin-stack" aria-hidden="true"><i /><i /><i /><i /></div>
              </div>
            </div>
          </section>

          <section className="engagement-section story-section section-pad" id="engagement" data-story-section aria-labelledby="engagement-title">
            <div className="section-container engagement-layout">
              <div className="ring-art reveal" aria-hidden="true">
                <div className="ring-halo" />
                <div className="ring ring--one"><span /></div>
                <div className="ring ring--two"><span /></div>
                <i className="ring-spark ring-spark--one">✦</i>
                <i className="ring-spark ring-spark--two">✧</i>
                <i className="ring-spark ring-spark--three">✦</i>
              </div>
              <div className="engagement-copy reveal">
                <p className="section-eyebrow section-eyebrow--left"><span className="eyebrow-line" /> THE PLOT TWIST OF THE DECADE</p>
                <h2 id="engagement-title">THE PLOT TWIST<br />OF THE <em>DECADE.</em></h2>
                <p>After all these years, you've finally found someone to share life's adventures with.</p>
                <p>Wishing you both a lifetime of happiness, understanding, laughter, and beautiful memories.</p>
                <p>May this new chapter be even better than everything that came before it.</p>
                <div className="character-development"><span>CHARACTER DEVELOPMENT</span><strong>10/10</strong><i aria-hidden="true">✦</i></div>
                <p className="engagement-tease">From “I'm single” to “I'm engaged”. Character development: 10/10.</p>
              </div>
            </div>
          </section>

          <section className="cake-section story-section section-pad" id="cake" data-story-section aria-labelledby="cake-title">
            <div className="cake-section-sparkles" aria-hidden="true"><i>✦</i><i>✧</i><i>·</i><i>✦</i><i>✧</i></div>
            <div className="section-container cake-layout">
              <div className="cake-copy reveal">
                <p className="section-eyebrow section-eyebrow--left"><span className="eyebrow-line" /> ONE LAST LITTLE TRADITION</p>
                <h2 id="cake-title">One last task<br />before you turn <em>31.</em></h2>
                <p>Thirty candles. One very important wish.</p>
                <button className="gold-button cake-button" onClick={blowCakeCandles} disabled={!cakeCandlesLit}>
                  {cakeCandlesLit ? "BLOW OUT THE CANDLES" : "WISH MADE"}
                  {cakeCandlesLit && <span className="button-arrow" aria-hidden="true">↗</span>}
                </button>
                {!cakeCandlesLit && <p className="cake-wish-result" role="status">Wish made. Now go make it happen.</p>}
              </div>
              <div className="cake-display reveal">
                <div className="cake-aura" aria-hidden="true" />
                <CakeIllustration lit={cakeCandlesLit} candles={30} size="full" />
                <div className="cake-plate" aria-hidden="true" />
                <p className="cake-caption">BAKED WITH COUSINLY AFFECTION</p>
              </div>
            </div>
          </section>

          <section className="letter-section story-section section-pad" id="letter" data-story-section aria-labelledby="letter-title">
            <div className="letter-frame reveal">
              <span className="letter-corner letter-corner--tl" aria-hidden="true" />
              <span className="letter-corner letter-corner--tr" aria-hidden="true" />
              <span className="letter-corner letter-corner--bl" aria-hidden="true" />
              <span className="letter-corner letter-corner--br" aria-hidden="true" />
              <p className="section-eyebrow"><span className="eyebrow-line" /> THE PART I MEAN <span className="eyebrow-line" /></p>
              <h2 id="letter-title">To my cousin,</h2>
              <div className="letter-copy">
                <p>Happy 30th birthday!</p>
                <p>I know I tease you about being 30 and finally getting engaged, but jokes aside, I'm genuinely grateful to have you in my life.</p>
                <p>You've been part of my childhood, made so many moments special, treated me, looked after me, and given me memories that I'll always appreciate.</p>
                <p>Thank you for all the little things, even the ones you probably don't remember.</p>
                <p>I hope this new decade brings you even more success, happiness, peace, and love.</p>
                <p>Keep achieving, keep smiling, and keep treating your favourite younger cousin.</p>
                <p className="letter-kfc">And please, don't forget the KFC.</p>
                <p>Happy Birthday. Here's to 30 more amazing years!</p>
              </div>
              <div className="letter-signoff"><span>WITH LOVE, ALWAYS</span><p>— Your favourite younger cousin.</p></div>
            </div>
          </section>

          <section className="finale-section story-section" id="finale" data-story-section aria-labelledby="finale-title">
            <div className="finale-stars" aria-hidden="true" />
            <div className="finale-glow" aria-hidden="true" />
            <div className="finale-content reveal">
              <p className="section-eyebrow"><span className="eyebrow-line" /> END OF CHAPTER ONE <span className="eyebrow-line" /></p>
              <p className="finale-overline">30 LOOKS LIKE</p>
              <h2 id="finale-title">A NEW<br /><em>BEGINNING.</em></h2>
              <div className="finale-star" aria-hidden="true">✦</div>
              <p className="finale-blessing">Happy Birthday, Legend.</p>
              <p className="finale-year">2026 <span>—</span> THE BEGINNING OF ANOTHER CHAPTER</p>
              <button className="outline-button replay-button" onClick={replaySurprise}>
                REPLAY THE SURPRISE <span aria-hidden="true">↺</span>
              </button>
            </div>
            <div className="finale-footer"><span>MADE WITH LOVE & A LITTLE COUSIN ENERGY</span><span>THIRTY <i>·</i> 2026</span></div>
          </section>
        </main>

        <button
          className="sound-toggle"
          onClick={() => setSoundEnabled((enabled) => !enabled)}
          aria-pressed={soundEnabled}
          aria-label={soundEnabled ? "Turn birthday music off" : "Turn birthday music on"}
        >
          {soundEnabled ? <Volume2 size={16} aria-hidden="true" /> : <VolumeX size={16} aria-hidden="true" />}
          <span>{soundEnabled ? "SOUND ON" : "SOUND OFF"}</span>
          <i className={soundEnabled ? "sound-indicator is-on" : "sound-indicator"} aria-hidden="true" />
        </button>
      </div>

      {burstId > 0 && <ConfettiBurst key={burstId} id={burstId} />}
    </>
  );
}

function SectionIntro({
  eyebrow,
  title,
  accent,
  body,
  alignment,
}: {
  eyebrow: string;
  title: string;
  accent: string;
  body: string;
  alignment: "center" | "left";
}) {
  return (
    <div className={`section-intro section-intro--${alignment} reveal`}>
      <p className="section-eyebrow"><span className="eyebrow-line" /> {eyebrow} <span className="eyebrow-line" /></p>
      <h2>{title} <em>{accent}</em></h2>
      <p className="section-intro-body">{body}</p>
    </div>
  );
}

function MemoryMoment({
  number,
  title,
  text,
  shape,
}: {
  number: string;
  title: string;
  text: string;
  shape: "star" | "orbit" | "spark";
}) {
  return (
    <article className="memory-moment reveal">
      <div className={`memory-symbol memory-symbol--${shape}`} aria-hidden="true"><span /></div>
      <div className="memory-moment-copy">
        <span className="memory-number">{number} <i /></span>
        <h3>{title}</h3>
        <p>{text}</p>
      </div>
    </article>
  );
}

function CakeIllustration({
  lit,
  candles,
  size,
}: {
  lit: boolean;
  candles: number;
  size: "mini" | "full";
}) {
  return (
    <div className={`cake-art cake-art--${size} ${lit ? "cake-art--lit" : "cake-art--out"}`} aria-hidden="true">
      <div className="cake-tier cake-tier--top" />
      <div className="cake-tier cake-tier--middle" />
      <div className="cake-tier cake-tier--bottom" />
      <div className="cake-candles">
        {Array.from({ length: candles }, (_, index) => (
          <span className="cake-candle" key={index} />
        ))}
      </div>
      <div className="cake-platter" />
    </div>
  );
}

function ConfettiBurst({ id }: { id: number }) {
  const colors = ["var(--gold)", "var(--gold-light)", "var(--rose)", "var(--teal)", "var(--warm-white)"];
  return (
    <div className="confetti-field" aria-hidden="true">
      {Array.from({ length: 64 }, (_, index) => {
        const color = colors[index % colors.length] ?? "var(--gold)";
        const drift = ((index * 67 + id * 31) % 290) - 145;
        return (
          <i
            className={`confetti confetti--${index % 4}`}
            key={`${id}-${index}`}
            style={{
              left: `${(index * 37 + id * 19) % 100}%`,
              backgroundColor: color,
              animationDelay: `-${((index * 13) % 100) / 100}s`,
              "--drift": `${drift}px`,
              "--spin": `${index * 139}deg`,
            } as CSSProperties}
          />
        );
      })}
    </div>
  );
}