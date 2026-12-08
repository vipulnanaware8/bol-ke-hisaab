// The public landing page: the problem, a live shop-counter preview and sample phrases.
import { useState } from 'react';
import {
  ArrowDown,
  ArrowRight,
  ArrowUpRight,
  AudioLines,
  BookOpen,
  Check,
  CirclePlay,
  Languages,
  Mic,
  Store,
  WifiOff,
} from 'lucide-react';
import { COUNTER_PHRASES } from '../data/counterPhrases.js';
import { PhoneMock } from './landing/PhoneMock.jsx';
import { ShopIllustration } from './landing/ShopIllustration.jsx';
import './landing/landing.css';

const DOORS = [
  {
    id: 'khata',
    n: '01',
    label: 'Customer accounts',
    title: 'Khata',
    body: 'See who owes what, check their last payment and prepare a polite reminder.',
    action: 'Open customer khata',
  },
  {
    id: 'stock',
    n: '02',
    label: 'On the shelves',
    title: 'Stock',
    body: 'Spot the items running low and see how much to order for the week ahead.',
    action: 'Check the shelves',
  },
  {
    id: 'insights',
    n: '03',
    label: 'Behind the numbers',
    title: 'Insights',
    body: 'Follow your margin, find your best sellers and open a printable business report.',
    action: 'Explore insights',
  },
];

function Mark() {
  return (
    <span className="bkh-mark" aria-hidden="true">
      <AudioLines size={24} strokeWidth={2.5} />
    </span>
  );
}

function PhraseBook() {
  const [index, setIndex] = useState(0);
  const chosen = COUNTER_PHRASES[index];
  return (
    <section id="how" className="bkh-how bkh-wrap" aria-labelledby="how-title">
      <div>
        <p className="bkh-eyebrow">
          <span>02</span> How it works
        </p>
        <h2 id="how-title">Say it your way.</h2>
        <p className="bkh-intro">
          Ramesh takes two kilos of sugar on credit. Pick a language to see how you could say it at
          the counter.
        </p>
        <ol className="bkh-steps">
          {[
            'Speak or type the entry.',
            'Check the items and prices.',
            'Confirm to update the khata.',
          ].map((step, i) => (
            <li key={step}>
              <span>0{i + 1}</span>
              {step}
            </li>
          ))}
        </ol>
      </div>
      <div className="bkh-phrase" id="bolo">
        <div className="bkh-phrase-head">
          <span>
            <Languages size={15} aria-hidden="true" /> COUNTER PHRASEBOOK
          </span>
          <span>01 / 01</span>
        </div>
        <div className="bkh-phrase-controls" role="group" aria-label="Example language">
          {COUNTER_PHRASES.map(({ id, lang, label }, i) => (
            <button
              type="button"
              key={id}
              lang={lang}
              aria-pressed={i === index}
              onClick={() => setIndex(i)}
            >
              {label}
            </button>
          ))}
        </div>
        <div aria-live="polite" aria-atomic="true">
          <blockquote key={chosen.id} lang={chosen.lang}>
            “{chosen.phrase}”
          </blockquote>
        </div>
        <a className="bkh-example-link" href={`/app?example=${chosen.id}`}>
          Try this sentence in the app <ArrowUpRight size={17} aria-hidden="true" />
        </a>
      </div>
    </section>
  );
}

export function LandingPage() {
  function focusCounter() {
    document
      .querySelector(/** @type {'button'} */ ('#counter-demo button'))
      ?.focus({ preventScroll: true });
  }
  return (
    <div className="bkh-landing">
      <a className="bkh-skip" href="#main">
        Skip to content
      </a>
      <header className="bkh-header">
        <nav className="bkh-wrap" aria-label="Main">
          <a className="bkh-brand" href="/" aria-label="Bol Ke Hisaab home">
            <Mark />
            Bol Ke Hisaab
          </a>
          <div className="bkh-nav-links">
            <a href="#features">Inside the shop</a>
            <a href="#how">How it works</a>
          </div>
          <a className="bkh-open" href="/app">
            Open app <ArrowUpRight size={16} aria-hidden="true" />
          </a>
        </nav>
      </header>
      <main id="main" tabIndex={-1}>
        <section className="bkh-hero" aria-labelledby="hero-title">
          <div className="bkh-hero-grid bkh-wrap">
            <div className="bkh-hero-copy">
              <p className="bkh-hero-kicker">
                <span aria-hidden="true" />
                <span>THE VOICE KHATA</span>
                <i aria-hidden="true" />
                FOR KIRANA SHOPS
              </p>
              <h1 id="hero-title">
                Bolo, aur
                <br />
                <em>hisaab ho gaya.</em>
              </h1>
              <p className="bkh-hero-explainer">
                A customer takes udhaar. A delivery comes in. Say it in your own words and watch
                your shop’s books update.
              </p>
              <div className="bkh-hero-actions">
                <a className="bkh-lime" href="#counter-demo" onClick={focusCounter}>
                  <Mic size={17} aria-hidden="true" />
                  Try the counter
                  <ArrowDown size={16} aria-hidden="true" />
                </a>
                <a className="bkh-tour" href="/app?tour">
                  <CirclePlay size={21} aria-hidden="true" />
                  Watch it work
                </a>
              </div>
              <p className="bkh-hero-note">Both demos work without a microphone.</p>
            </div>
            <div className="bkh-demo-column">
              <PhoneMock />
            </div>
          </div>
        </section>
        <div className="bkh-strip">
          <div className="bkh-wrap">
            <span>
              <Languages aria-hidden="true" />
              Hinglish · हिंदी · मराठी
            </span>
            <span>
              <WifiOff aria-hidden="true" />
              Offline ledger
            </span>
            <span>
              <BookOpen aria-hidden="true" />
              Your shop’s prices
            </span>
            <span>
              <Check aria-hidden="true" />
              No signup
            </span>
          </div>
        </div>
        <section id="features" className="bkh-doors bkh-wrap" aria-labelledby="doors-title">
          <div className="bkh-section-head">
            <div>
              <p className="bkh-eyebrow">
                <span>01</span> Inside the shop
              </p>
              <h2 id="doors-title">Pick up the books.</h2>
            </div>
            <p>
              Open a part of the shop to explore its records. First-time visitors start with a
              stocked sample kirana.
            </p>
          </div>
          <div className="bkh-door-grid">
            {DOORS.map(({ id, n, label, title, body, action }) => (
              <a href={`/app?view=${id}`} className={`bkh-door bkh-door-${id}`} key={id}>
                <div className="bkh-door-art">
                  <span aria-hidden="true">FIG. {n}</span>
                  <ShopIllustration kind={id} />
                </div>
                <div className="bkh-door-body">
                  <p>{label}</p>
                  <h3>{title}</h3>
                  <div>{body}</div>
                  <strong>
                    {action}
                    <ArrowUpRight size={16} aria-hidden="true" />
                  </strong>
                </div>
              </a>
            ))}
          </div>
        </section>
        <PhraseBook />
      </main>
      <footer className="bkh-footer">
        <div className="bkh-wrap">
          <a className="bkh-brand" href="/">
            <Mark />
            Bol Ke Hisaab
          </a>
          <span>
            <Store size={16} aria-hidden="true" />
            Made for the kirana counter
          </span>
          <a className="bkh-footer-open" href="/app">
            Open the app <ArrowRight size={16} aria-hidden="true" />
          </a>
        </div>
      </footer>
    </div>
  );
}
