'use client';

import React from 'react';
import Link from 'next/link';
import Navbar from '@/components/Navbar';
import Footer from '@/components/Footer';

// Megaphone Doodle with "Pickles!" in bold retro white script
const MegaphoneDoodle = () => (
  <div className="megaphone-box" aria-hidden="true">
    <svg viewBox="0 0 240 160" fill="none" xmlns="http://www.w3.org/2000/svg" className="megaphone-svg">
      {/* Sound radiating lines */}
      <path d="M185 40 C 202 55, 202 85, 185 100" stroke="#1E6B3E" strokeWidth="6" strokeLinecap="round" />
      <path d="M204 28 C 228 48, 228 92, 204 112" stroke="#1E6B3E" strokeWidth="6" strokeLinecap="round" />
      <line x1="184" y1="18" x2="208" y2="8" stroke="#1E6B3E" strokeWidth="5.5" strokeLinecap="round" />
      <line x1="186" y1="122" x2="212" y2="132" stroke="#1E6B3E" strokeWidth="5.5" strokeLinecap="round" />

      {/* Megaphone body */}
      <path
        d="M65 52 L154 26 C 160 24, 164 28, 164 34 L164 104 C 164 110, 160 114, 154 112 L65 86 Z"
        fill="#1E6B3E"
      />
      {/* Speaker bell rim */}
      <ellipse cx="158" cy="69" rx="8" ry="43" fill="#175632" stroke="#1E6B3E" strokeWidth="2" />

      {/* Mouthpiece */}
      <path d="M46 58 L65 54 L65 84 L46 80 Z" fill="#1E6B3E" />
      <rect x="32" y="63" width="16" height="13" rx="4" fill="#175632" />

      {/* Handle */}
      <path
        d="M72 84 L72 116 C 72 124, 82 128, 92 128 C 102 128, 104 122, 104 114 L104 88"
        stroke="#1E6B3E"
        strokeWidth="12"
        strokeLinecap="round"
        fill="none"
      />

      {/* "Pickles!" in bold retro white cursive */}
      <text
        x="115"
        y="76"
        textAnchor="middle"
        fill="#FFFFFF"
        fontFamily="'Playfair Display', serif" fontStyle="italic"
        fontSize="32"
        fontWeight="bold"
        transform="rotate(-4 115 76)"
      >
        Pickles!
      </text>
    </svg>
  </div>
);

// Retro Line-Art Pickle Jar Doodle
const JarDoodle = () => (
  <div className="jar-box" aria-hidden="true">
    <svg viewBox="0 0 160 210" fill="none" xmlns="http://www.w3.org/2000/svg" className="jar-svg">
      <g transform="rotate(-6 80 105)" stroke="#1E6B3E" strokeWidth="4" strokeLinecap="round" strokeLinejoin="round">
        {/* Lid */}
        <rect x="36" y="16" width="88" height="17" rx="5" fill="#F6DA77" />
        <line x1="46" y1="21" x2="46" y2="28" />
        <line x1="56" y1="21" x2="56" y2="28" />
        <line x1="66" y1="21" x2="66" y2="28" />
        <line x1="76" y1="21" x2="76" y2="28" />
        <line x1="86" y1="21" x2="86" y2="28" />
        <line x1="96" y1="21" x2="96" y2="28" />
        <line x1="106" y1="21" x2="106" y2="28" />
        <line x1="114" y1="21" x2="114" y2="28" />

        {/* Neck */}
        <path d="M42 33 L42 43 L118 43 L118 33" />

        {/* Jar Body */}
        <path
          d="M42 43 C 24 50, 18 64, 20 92 L 24 164 C 26 182, 40 192, 80 192 C 120 192, 134 182, 136 164 L 140 92 C 142 64, 136 50, 118 43 Z"
          fill="#F6DA77"
        />

        {/* Label */}
        <rect x="36" y="82" width="88" height="68" rx="4" fill="#FFFFFF" stroke="#1E6B3E" strokeWidth="2.8" />
        <text
          x="80"
          y="112"
          textAnchor="middle"
          fill="#1E6B3E"
          fontFamily="'Playfair Display', serif"
          fontSize="18"
          letterSpacing="0.08em"
        >
          AMBHUJAKSHI
        </text>
        <line x1="44" y1="120" x2="116" y2="120" stroke="#1E6B3E" strokeWidth="1.6" />
        <text
          x="80"
          y="136"
          textAnchor="middle"
          fill="#1E6B3E"
          fontFamily="'Playfair Display', serif" fontStyle="italic"
          fontSize="15"
          fontWeight="bold"
        >
          Heirloom Recipe
        </text>

        {/* Shadow Hatching */}
        <line x1="27" y1="125" x2="33" y2="120" strokeWidth="2.8" />
        <line x1="28" y1="138" x2="34" y2="133" strokeWidth="2.8" />
        <line x1="29" y1="151" x2="35" y2="146" strokeWidth="2.8" />
        <line x1="31" y1="164" x2="37" y2="159" strokeWidth="2.8" />
      </g>
    </svg>
  </div>
);

// Retro Line-Art Mango/Pickle Doodle
const PickleDoodle = () => (
  <div className="pickle-box" aria-hidden="true">
    <svg viewBox="0 0 220 130" fill="none" xmlns="http://www.w3.org/2000/svg" className="pickle-svg">
      <g transform="rotate(10 110 65)" stroke="#1E6B3E" strokeWidth="4" strokeLinecap="round" strokeLinejoin="round">
        {/* Pickle Outline */}
        <path
          d="M26 68 C 22 42, 48 20, 90 22 C 145 24, 190 36, 196 62 C 202 88, 162 104, 112 100 C 65 96, 30 89, 26 68 Z"
          fill="#F6DA77"
        />
        {/* Pickle bumps */}
        <circle cx="52" cy="46" r="2.2" fill="#1E6B3E" />
        <circle cx="88" cy="41" r="2.2" fill="#1E6B3E" />
        <circle cx="126" cy="49" r="2.2" fill="#1E6B3E" />
        <circle cx="160" cy="56" r="2.2" fill="#1E6B3E" />
        <circle cx="72" cy="68" r="2.2" fill="#1E6B3E" />
        <circle cx="110" cy="74" r="2.2" fill="#1E6B3E" />
        <circle cx="145" cy="78" r="2.2" fill="#1E6B3E" />

        {/* Vintage texture streaks */}
        <path d="M42 72 C 58 78, 80 80, 102 84" stroke="#1E6B3E" strokeWidth="2.5" strokeDasharray="3 4" />
        <path d="M96 35 C 122 38, 150 44, 172 52" stroke="#1E6B3E" strokeWidth="2.5" strokeDasharray="3 4" />
      </g>
    </svg>
  </div>
);

export default function AboutPage() {
  return (
    <div className="about-page-root">
      <Navbar />

      <style jsx global>{`

        :root {
          --sp-yellow: #F6DA77;
          --sp-black: #141414;
          --sp-green: #1E6B3E;
          --sp-card-bg: #FFFFFF;
          --font-head: 'Playfair Display', sans-serif;
          --font-script: 'Playfair Display', cursive;
          --font-body: 'Inter', sans-serif;
        }

        .about-page-root {
          background-color: var(--sp-yellow);
          color: var(--sp-black);
          font-family: var(--font-body);
          min-height: 100vh;
          overflow-x: hidden;
        }

        .story-wrapper {
          max-width: 1320px;
          margin: 0 auto;
          padding: clamp(7rem, 10vw, 8.5rem) 2.5rem 6rem;
        }

        @media (max-width: 768px) {
          .story-wrapper {
            padding: 6rem 1.25rem 4rem;
          }
        }

        /* ─── SECTION 1: HERO (TWO COLUMNS) ─── */
        .hero-section {
          padding-top: clamp(2rem, 4vw, 4rem);
          padding-bottom: clamp(3rem, 5vw, 5rem);
        }

        .hero-grid {
          display: grid;
          grid-template-columns: 1.15fr 0.85fr;
          gap: clamp(2rem, 5vw, 5rem);
          align-items: flex-start;
        }

        .hero-left-col {
          display: flex;
          flex-direction: column;
          gap: clamp(1.8rem, 3vw, 3rem);
          /* the column keeps its share of the row; the headline sizes itself to the column (no cut-off words) */
          min-width: 0;
          container-type: inline-size;
        }

        .main-headline {
          font-family: var(--font-head);
          font-size: clamp(3.6rem, 8.2vw, 8.6rem);
          font-size: min(clamp(3.6rem, 8.2vw, 8.6rem), 11cqi);
          line-height: 0.92;
          letter-spacing: 0;
          font-weight: 400;
          color: var(--sp-black);
          margin: 0;
          text-transform: uppercase;
        }

        .main-headline .headline-row {
          display: block;
          white-space: normal;
        }
        .main-headline .headline-row + .headline-row { margin-top: 0.45em; }

        .brand-green-highlight {
          position: relative;
          display: inline-block;
          color: var(--sp-green);
          font-family: var(--font-head);
          font-size: 1.18em;
          line-height: 0.9;
          font-weight: 400;
          letter-spacing: 0.01em;
          margin-left: 0.3em;
          white-space: nowrap;
          transform: rotate(-7deg);
          transform-origin: left bottom;
        }

        @media (max-width: 640px) {
          .main-headline .headline-row { white-space: normal; }
          .brand-green-highlight { margin-left: 0; display: inline-block; }
        }

        /* the brand word sits on its own line, with room above so the tilted word stays clear of the line before */
        .main-headline .brand-green-highlight { display: block; width: fit-content; margin-left: 0; margin-top: 0.45em; }

        .brand-green-highlight .tm {
          font-size: 0.32em;
          vertical-align: super;
          font-family: var(--font-body);
          font-weight: 800;
          color: var(--sp-green);
          margin-left: 2px;
        }

        .brush-underline {
          position: absolute;
          left: 4%;
          bottom: -0.2em;
          width: 100%;
          height: 0.13em;
          pointer-events: none;
        }

        .hero-intro-text {
          font-size: clamp(1.15rem, 1.4vw, 1.35rem);
          line-height: 1.62;
          color: #1A1A1A;
          font-weight: 500;
          max-width: 540px;
          margin: 0;
        }

        .hero-right-col {
          display: flex;
          flex-direction: column;
          align-items: flex-end;
          position: relative;
        }

        .megaphone-box {
          width: clamp(150px, 16vw, 220px);
          transform: rotate(4deg);
          margin-bottom: 1.5rem;
          animation: floatSlight 4s ease-in-out infinite alternate;
        }

        @keyframes floatSlight {
          0% { transform: rotate(4deg) translateY(0); }
          100% { transform: rotate(8deg) translateY(-6px); }
        }

        .megaphone-svg {
          width: 100%;
          height: auto;
          filter: drop-shadow(0 6px 14px rgba(0,0,0,0.08));
        }

        .strongman-img {
          width: 100%;
          max-width: clamp(280px, 28vw, 400px);
          height: auto;
          mix-blend-mode: multiply;
          filter: contrast(1.06);
          user-select: none;
          display: block;
        }

        /* ─── SECTION 2: ADVENTURE & QUOTE ─── */
        .adventure-section {
          padding: clamp(3rem, 6vw, 5.5rem) 0;
        }

        .adventure-headline {
          font-family: var(--font-head);
          font-size: clamp(3rem, 6vw, 6.2rem);
          line-height: 1;
          font-weight: 400;
          color: var(--sp-black);
          text-transform: none;
          margin: 0 0 clamp(2.5rem, 4vw, 3.8rem) 0;
          max-width: 1100px;
        }

        .green-script {
          font-family: var(--font-script);
          color: var(--sp-green);
          font-size: 0.92em;
          font-weight: 400;
          text-transform: none;
          display: inline-block;
          margin: 0 0.2rem;
          transform: rotate(-1deg);
        }

        .adventure-grid {
          display: grid;
          grid-template-columns: 1fr 1.05fr;
          gap: clamp(2rem, 5vw, 5rem);
          align-items: center;
        }

        .adventure-body {
          font-size: clamp(1.1rem, 1.35vw, 1.28rem);
          line-height: 1.65;
          color: #1A1A1A;
          font-weight: 500;
          max-width: 500px;
          margin: 0;
        }

        .white-quote-card {
          background-color: var(--sp-card-bg);
          border-radius: clamp(22px, 3vw, 30px);
          padding: clamp(2.2rem, 3.8vw, 3.4rem);
          box-shadow: 0 10px 32px rgba(0, 0, 0, 0.06);
          transition: transform 0.3s ease;
        }

        .white-quote-card:hover {
          transform: translateY(-3px);
        }

        .quote-text {
          font-size: clamp(1.15rem, 1.4vw, 1.35rem);
          line-height: 1.62;
          color: #181818;
          font-weight: 500;
          margin: 0;
        }

        .green-quote {
          font-family: var(--font-script);
          font-size: 1.34em;
          color: var(--sp-green);
          font-weight: 700;
          display: inline;
        }

        /* ─── SECTION 3: CRUSADE & FRAMED PHOTO ─── */
        .crusade-section {
          padding: clamp(3rem, 6vw, 6rem) 0;
        }

        .crusade-grid {
          display: grid;
          grid-template-columns: 1.1fr 1fr 0.95fr;
          gap: clamp(2rem, 3.5vw, 4rem);
          align-items: center;
        }

        .crusade-left {
          display: flex;
          flex-direction: column;
          gap: 1.75rem;
        }

        .jar-box {
          width: 95px;
          margin-bottom: 0.5rem;
          transform: rotate(-3deg);
        }

        .jar-svg {
          width: 100%;
          height: auto;
          filter: drop-shadow(0 4px 10px rgba(0,0,0,0.06));
        }

        .crusade-text {
          font-size: clamp(1.05rem, 1.25vw, 1.22rem);
          line-height: 1.65;
          color: #1A1A1A;
          font-weight: 500;
          margin: 0;
        }

        .crusade-text strong {
          color: #000;
          font-weight: 700;
        }

        .framed-photo-container {
          display: flex;
          justify-content: center;
        }

        .framed-photo {
          width: 100%;
          max-width: 420px;
          aspect-ratio: 4 / 4.5;
          object-fit: cover;
          border-radius: clamp(22px, 3vw, 32px);
          box-shadow: 0 16px 40px rgba(0, 0, 0, 0.12);
          display: block;
          transition: transform 0.3s ease;
        }

        .framed-photo:hover {
          transform: scale(1.02);
        }

        .crusade-right {
          display: flex;
          align-items: center;
        }

        .punchline-title {
          font-family: var(--font-head);
          font-family: 'Playfair Display', var(--font-head);
          font-size: clamp(1.6rem, 2.4vw, 2.5rem);
          line-height: 1.22;
          letter-spacing: 0.04em;
          color: var(--sp-black);
          text-transform: uppercase;
          margin: 0;
        }

        /* ─── SECTION 4: WELLNESS PROMISE & FARMER ALLIES ─── */
        .wellness-section {
          padding: clamp(3rem, 6vw, 6rem) 0 2rem;
        }

        .wellness-grid {
          display: grid;
          grid-template-columns: 1fr 1.15fr;
          gap: clamp(2rem, 5vw, 5rem);
          align-items: center;
        }

        .wellness-right {
          display: flex;
          flex-direction: column;
          gap: 1.5rem;
        }

        .wellness-body {
          font-size: clamp(1.1rem, 1.35vw, 1.28rem);
          line-height: 1.65;
          color: #1A1A1A;
          font-weight: 500;
          margin: 0;
        }

        .pickle-box {
          width: clamp(140px, 16vw, 210px);
          align-self: flex-end;
          transform: rotate(-2deg);
        }

        .pickle-svg {
          width: 100%;
          height: auto;
          filter: drop-shadow(0 4px 10px rgba(0,0,0,0.06));
        }

        /* ─── BOTTOM CTA STRIP ─── */
        .story-wrapper { padding-bottom: 2rem !important; }
        .cta-banner { position: relative; margin-top: clamp(2rem, 4vw, 3rem); background: linear-gradient(90deg, #053808 0%, #0b4f17 50%, #053808 100%); }
        .cta-banner-img { display: block; width: 100%; height: auto; min-height: 260px; object-fit: cover; object-position: center top; }
        .cta-banner-body { text-align: center; padding: 0 1.5rem clamp(3rem, 6vw, 5rem); margin-top: -1px; }
        .cta-banner .cta-heading { color: #F6DA77 !important; }
        .cta-banner .cta-text { color: rgba(255,255,255,.88) !important; }
        .cta-banner .cta-btn { background-color: #F6DA77 !important; color: #0b3d14 !important; box-shadow: 0 12px 28px rgba(0,0,0,.28) !important; }
        .cta-banner .cta-btn:hover { background-color: #fff !important; }

        .cta-heading {
          font-family: var(--font-head);
          font-size: clamp(2.4rem, 4vw, 4rem);
          letter-spacing: 0.02em;
          color: var(--sp-green);
          margin: 0 0 1rem;
          text-transform: uppercase;
        }

        .cta-text {
          font-size: clamp(1.05rem, 1.25vw, 1.25rem);
          color: #222;
          max-width: 620px;
          margin: 0 auto 2rem;
          line-height: 1.6;
        }

        .cta-btn {
          display: inline-flex;
          align-items: center;
          gap: 10px;
          background-color: var(--sp-green);
          color: #FFFFFF;
          font-family: var(--font-head);
          font-size: clamp(1.4rem, 1.8vw, 1.8rem);
          letter-spacing: 0.04em;
          text-transform: uppercase;
          padding: 0.85rem 2.6rem;
          border-radius: 999px;
          text-decoration: none;
          box-shadow: 0 10px 24px rgba(30, 107, 62, 0.35);
          transition: all 0.25s ease;
        }

        .cta-btn:hover {
          background-color: #175632;
          transform: translateY(-2px);
          box-shadow: 0 14px 30px rgba(30, 107, 62, 0.45);
        }

        /* ─── EXTRA SECTIONS ─── */
        .more-section { padding: clamp(3rem, 6vw, 5rem) 0 0; }
        .steps-grid, .range-grid, .faq-grid { display: grid; gap: clamp(1rem, 2vw, 1.6rem); }
        .steps-grid, .range-grid { grid-template-columns: repeat(4, 1fr); }
        .faq-grid { grid-template-columns: repeat(2, 1fr); }
        .step-card, .faq-card { padding: clamp(1.6rem, 2.6vw, 2.2rem) !important; }
        .step-card { position: relative; overflow: hidden; border-top: 6px solid var(--sp-green); }
        .step-num { font-family: var(--font-head); font-size: 4.6rem; line-height: .9; color: transparent; -webkit-text-stroke: 2px var(--sp-green); display: block; margin-bottom: .8rem; }
        .step-title { font-family: var(--font-body); font-weight: 800; font-size: 1.2rem; margin: 0 0 .55rem; color: var(--sp-black); }
        .step-text { font-size: 1.02rem; line-height: 1.6; color: #2A2A2A; margin: 0; font-weight: 500; }
        .range-card { display: flex; flex-direction: column; background: #fff; border-radius: 28px; overflow: hidden; text-decoration: none; color: var(--sp-black); box-shadow: 0 10px 30px rgba(20,20,20,.07); border: 1px solid rgba(20,20,20,.05); transition: transform .35s cubic-bezier(.2,.8,.2,1), box-shadow .35s ease; }
        .range-card:hover { transform: translateY(-8px); box-shadow: 0 24px 48px rgba(30,107,62,.18); }
        .range-media { position: relative; aspect-ratio: 4 / 3.3; background: #f3f1ee; overflow: hidden; }
        .range-img { width: 100%; height: 100%; object-fit: cover; display: block; transition: transform .6s cubic-bezier(.2,.8,.2,1); }
        .range-card:hover .range-img { transform: scale(1.07); }
        .range-num { position: absolute; z-index: 2; top: 14px; left: 14px; font-family: var(--font-head); font-size: 1.25rem; color: var(--sp-green); letter-spacing: .04em; background: #fff; border-radius: 999px; padding: 2px 12px; box-shadow: 0 4px 12px rgba(0,0,0,.08); }
        .range-body { display: flex; flex-direction: column; flex: 1; padding: 1.3rem 1.5rem 1.6rem; }
        .range-title { font-family: var(--font-head); font-weight: 400; font-size: 2.2rem; line-height: 1; margin: 0 0 .55rem; color: var(--sp-black); text-transform: uppercase; letter-spacing: .01em; }
        .range-btn { margin-top: auto; align-self: flex-start; display: inline-flex; gap: .5rem; align-items: center; margin-top: 1.2rem; padding: .7rem 1.15rem; border-radius: 999px; background: var(--sp-green); color: #fff; font-weight: 800; font-size: .92rem; transition: gap .25s ease, background .25s ease; }
        .range-card:hover .range-btn { gap: .85rem; background: #14532d; }
        .values-grid { display: grid; grid-template-columns: 1fr 1fr; gap: clamp(2rem, 5vw, 5rem); align-items: start; }
        .values-list { display: grid; gap: 1rem; }
        .value-row { display: flex; gap: 1rem; align-items: flex-start; background: #fff; border-radius: 22px; padding: 1.2rem 1.4rem; box-shadow: 0 10px 32px rgba(0,0,0,.06); }
        .value-tick { flex-shrink: 0; width: 34px; height: 34px; border-radius: 50%; background: var(--sp-green); color: #fff; display: inline-flex; align-items: center; justify-content: center; font-weight: 800; }
        @media (max-width: 1024px) {
          .steps-grid, .range-grid { grid-template-columns: repeat(2, 1fr); }
        }
        @media (max-width: 860px) {
          .values-grid, .faq-grid { grid-template-columns: 1fr; }
        }
        @media (max-width: 560px) {
          .steps-grid, .range-grid { grid-template-columns: 1fr; }
        }

        /* ─── RESPONSIVE BREAKPOINTS ─── */
        @media (max-width: 1024px) {
          .crusade-grid {
            grid-template-columns: 1fr 1fr;
          }
          .crusade-right {
            grid-column: 1 / -1;
            text-align: center;
            margin-top: 1rem;
          }
          .punchline-title {
            max-width: 100%;
          }
        }

        @media (max-width: 860px) {
          .hero-grid {
            grid-template-columns: 1fr;
            gap: 2.5rem;
          }
          .hero-right-col {
            align-items: center;
          }
          .adventure-grid {
            grid-template-columns: 1fr;
            gap: 2.5rem;
          }
          .crusade-grid {
            grid-template-columns: 1fr;
            gap: 2.5rem;
          }
          .wellness-grid {
            grid-template-columns: 1fr;
            gap: 2.5rem;
          }
        }
      `}</style>

      <main className="story-wrapper">
        {/* ═══════════ SECTION 1: HERO (TWO-COLUMN SUCKERPUNCH MATCH) ═══════════ */}
        <section className="hero-section">
          <div className="hero-grid">
            {/* Left Column: Headline + Intro Story */}
            <div className="hero-left-col">
              <h1 className="main-headline">
                <span className="headline-row">FLAVOR SO GOOD IT HITS</span>
                <span className="headline-row">
                  YOU LIKE{' '}
                  <span className="brand-green-highlight">
                    AMBHUJAKSHI<span className="tm">™</span>
                    {/* Brush underline flourish */}
                    <svg className="brush-underline" viewBox="0 0 360 20" fill="none" xmlns="http://www.w3.org/2000/svg">
                      <path
                        d="M4 14 C 70 4, 180 3, 350 11 C 280 18, 140 18, 20 18"
                        stroke="#1E6B3E"
                        strokeWidth="5.5"
                        strokeLinecap="round"
                        fill="#1E6B3E"
                      />
                    </svg>
                  </span>
                </span>
              </h1>

              <p className="hero-intro-text">
                Ambhujakshi™ is a food brand manufactured and marketed by Adhvaitha Foods, founded by Thatipamula Anusha in Deshmukhi, Yadadri Bhuvanagiri, Telangana. We are a young brand with old recipes — it all started because the pickles, podis and sweets we grew up with at home tasted nothing like what we could buy in shops.
              </p>
            </div>

            {/* Right Column: Megaphone + Vintage Strongman */}
            <div className="hero-right-col">
              <MegaphoneDoodle />
              <img
                src="/images/cutouts/strongman.png"
                alt="Ambhujakshi flavour"
                className="strongman-img"
              />
            </div>
          </div>
        </section>

        {/* ═══════════ SECTION 2: ADVENTURE & QUOTE CARD ═══════════ */}
        <section className="adventure-section">
          <h2 className="adventure-headline">
            Why we started—<span className="green-script">the taste of home</span> was missing from the market!
          </h2>

          <div className="adventure-grid">
            <p className="adventure-body">
              In most Telugu homes, the best avakaya, gongura and kandi podi come from a family kitchen — made in small batches, the way elders taught. That taste is hard to find on a shop shelf. Packaged versions are often made in bulk, with shortcuts in oil, spice and time.
            </p>

            <div className="white-quote-card">
              <p className="quote-text">
                We had those home recipes, and the people who knew how to make them. So we decided to{' '}
                <span className="green-quote">bring that same home-kitchen taste to more families</span> — without changing how it is made.
              </p>
            </div>
          </div>
        </section>

        {/* ═══════════ SECTION 3: CRUSADE & FRAMED KITCHEN PHOTO ═══════════ */}
        <section className="crusade-section">
          <div className="crusade-grid">
            {/* Left Column: Line Art Jar + Narrative */}
            <div className="crusade-left">
              <JarDoodle />
              <p className="crusade-text">
                What makes us different?{' '}
                <span className="green-script" style={{ fontSize: '1.25em' }}>Home recipes, not factory formulas</span>{' '}
                — every product follows a recipe made and loved in our own homes, made in small batches so every jar gets proper attention.
              </p>
              <p className="crusade-text">
                We use quality oils, freshly ground spices and carefully chosen produce. Cutting, drying, mixing and packing are done by hand, with care, by our team at our Deshmukhi kitchen.{' '}
                <strong>Pickles, podis &amp; powders, snacks and sweets</strong> — the flavours of a real Andhra home.
              </p>
            </div>

            {/* Middle Column: Framed Grandmother Kitchen Photo */}
            <div className="framed-photo-container">
              <img
                src="/images/grandmother_kitchen.png"
                alt="Traditional home kitchen"
                className="framed-photo"
              />
            </div>

            {/* Right Column: Punchline Headline */}
            <div className="crusade-right">
              <h3 className="punchline-title">
                IF IT ISN’T GOOD ENOUGH FOR OUR OWN FAMILY’S TABLE, IT DOESN’T GO INTO AN AMBHUJAKSHI JAR!
              </h3>
            </div>
          </div>
        </section>

        {/* ═══════════ SECTION 4: WELLNESS PROMISE & ALLIES ═══════════ */}
        <section className="wellness-section">
          <div className="wellness-grid">
            {/* Left Column: White Card on Health Perks */}
            <div className="white-quote-card">
              <p className="quote-text">
                Ambhujakshi™ is{' '}
                <span className="green-quote">manufactured &amp; marketed by Adhvaitha Foods</span>{' '}
                (Proprietor: Thatipamula Anusha) · FSSAI Reg. No. 23626046000228 · GSTIN 36ALPPT8590C1ZG.
              </p>
            </div>

            {/* Right Column: Allies Narrative + Pickle Doodle */}
            <div className="wellness-right">
              <p className="wellness-body">
                Visit or write to us: Plot No. 261, Survey No. 1, 9, Deshmukhi Road, Deshmukhi, Yadadri Bhuvanagiri, Telangana – 508284. Call <a href="tel:+919393934200" style={{ color: 'inherit', fontWeight: 700 }}>+91 93939 34200</a> or email <a href="mailto:adhvaithafoods6@gmail.com" style={{ color: 'inherit', fontWeight: 700 }}>adhvaithafoods6@gmail.com</a>.
              </p>
              <PickleDoodle />
            </div>
          </div>
        </section>

        {/* ═══════════ SECTION 5: FROM OUR KITCHEN (STEPS) ═══════════ */}
        <section className="more-section">
          <h2 className="adventure-headline">
            From our kitchen to your table—<span className="green-script">the simple, honest way</span>
          </h2>
          <div className="steps-grid">
            {[
              ['01', 'Pick the produce', 'We start with good raw material — mangoes, gongura, lemons, chillies, lentils and spices chosen for the recipe, not for the lowest price.'],
              ['02', 'Prepare by hand', 'Washing, cutting, drying and grinding are done by our team at our Deshmukhi kitchen, the way it is done at home.'],
              ['03', 'Mix in small batches', 'Every batch follows our family recipe. Small batches mean we can taste, check and get it right every time.'],
              ['04', 'Pack & deliver', 'Packed carefully and shipped through our courier partners. Enter your pincode on the product page to check delivery to your area.'],
            ].map(([n, t, d]) => (
              <div key={n} className="white-quote-card step-card">
                <span className="step-num">{n}</span>
                <h3 className="step-title">{t}</h3>
                <p className="step-text">{d}</p>
              </div>
            ))}
          </div>
        </section>

        {/* ═══════════ SECTION 6: WHAT'S IN OUR JARS ═══════════ */}
        <section className="more-section">
          <h2 className="adventure-headline">
            What’s in our jars—<span className="green-script">a little taste of every Andhra home</span>
          </h2>
          <div className="range-grid">
            {[
              ['01', 'Pickles', 'Mango avakaya, gongura, lemon and more traditional Andhra pickles.', '/products?category=Prepared%20Foods#shop', '/images/products/mango-pickle-real.jpg', '#FDE3CF'],
              ['02', 'Podis & Powders', 'Stone-ground podis, masalas and spice mixes for rice, idli and dosa.', '/products?category=Salts,%20spices,%20soups#shop', '/images/products/special-idli-karam-real.jpg', '#FFF0C2'],
              ['03', 'Snacks', 'Crunchy ready-to-eat savouries for tea time.', '/products?category=Ready-to-eat%20savouries#shop', '/images/products/chakinalu-real.jpg', '#E3F1DC'],
              ['04', 'Sweets', 'Traditional Indian sweets and laddus for every celebration.', '/products?category=Indian%20Sweets%20%26%20Snacks#shop', '/images/products/dry-fruits-laddu-real.jpg', '#F6E2EC'],
            ].map(([n, t, d, h, img, tint]) => (
              <Link key={t} href={h} className="range-card">
                <div className="range-media" style={{ '--tint': tint }}>
                  <span className="range-num">{n}</span>
                  <img src={img} alt={`Ambhujakshi ${t}`} className="range-img" loading="lazy" />
                </div>
                <div className="range-body">
                  <h3 className="range-title">{t}</h3>
                  <p className="step-text">{d}</p>
                  <span className="range-btn">Shop {t} <span aria-hidden="true">→</span></span>
                </div>
              </Link>
            ))}
          </div>
        </section>

        {/* ═══════════ SECTION 7: OUR VALUES ═══════════ */}
        <section className="more-section">
          <div className="values-grid">
            <div>
              <h2 className="adventure-headline" style={{ marginBottom: '1.5rem' }}>
                What we stand for—<span className="green-script">no shortcuts</span>
              </h2>
              <p className="adventure-body">
                We are new, and we know trust is earned one jar at a time. So we keep things simple: make food the way
                we would make it for our own family, tell you clearly what is inside, and stand behind every order.
              </p>
            </div>
            <div className="values-list">
              {[
                ['Honest', 'Every pack lists its ingredients. We only say what is true about our food.'],
                ['Fresh', 'Small batches, so products don’t sit around for months before reaching you.'],
                ['Handmade', 'Real people, real kitchen, real care in every step.'],
                ['Registered & accountable', 'FSSAI registered (23626046000228) and GST registered (36ALPPT8590C1ZG).'],
              ].map(([t, d]) => (
                <div key={t} className="value-row">
                  <span className="value-tick" aria-hidden="true">✓</span>
                  <div>
                    <h3 className="step-title" style={{ marginBottom: '.25rem' }}>{t}</h3>
                    <p className="step-text">{d}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* ═══════════ SECTION 8: GOOD TO KNOW ═══════════ */}
        <section className="more-section">
          <h2 className="adventure-headline">
            Good to know—<span className="green-script">quick answers</span>
          </h2>
          <div className="faq-grid">
            {[
              ['Who makes Ambhujakshi?', 'Ambhujakshi™ is manufactured and marketed by Adhvaitha Foods, a proprietorship of Thatipamula Anusha, based in Deshmukhi, Yadadri Bhuvanagiri, Telangana.'],
              ['Do you deliver outside Telangana?', 'We ship through courier partners to many pincodes across India. Enter your pincode on any product page or at checkout to see delivery options and expected dates.'],
              ['Can I pay cash on delivery?', 'Cash on delivery is available for pincodes where our courier partners support it. You will see the option at checkout.'],
              ['How can I reach you?', 'Call +91 93939 34200, email adhvaithafoods6@gmail.com, or use the Contact page. We usually reply during working hours (Mon–Sun, 9 AM – 6 PM).'],
            ].map(([q, a]) => (
              <div key={q} className="white-quote-card faq-card">
                <h3 className="step-title">{q}</h3>
                <p className="step-text">{a}</p>
              </div>
            ))}
          </div>
        </section>

      </main>

      {/* ═══════════ BOTTOM BANNER + CALL TO ACTION ═══════════ */}
      <section className="cta-banner">
        <img src="/images/about/cta-banner.jpg" alt="Ambhujakshi pickles, podis, snacks and sweets on a wooden kitchen table" className="cta-banner-img" />
        <div className="cta-banner-body">
          <h4 className="cta-heading">Ready For That Unforgettable Flavor Hit?</h4>
          <p className="cta-text">
            Explore our home-style Andhra pickles, podis, snacks and sweets — made in small batches at our Deshmukhi kitchen and delivered to your doorstep.
          </p>
          <Link href="/products" className="cta-btn">
            Taste The Tradition →
          </Link>
        </div>
      </section>


      <Footer />
    </div>
  );
}
