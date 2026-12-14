'use client';
import { useEffect, useRef } from 'react';
import Image from 'next/image';
import Navbar from '@/components/Navbar';
import Footer from '@/components/Footer';

export default function OurStoryPage() {
  const containerRef = useRef(null);

  const FlatIllustration = ({ src, alt, width, height, top, left, right, bottom }) => {
    const isAbsolute = top !== undefined || left !== undefined || right !== undefined || bottom !== undefined;
    return (
      <div
        style={{
          position: isAbsolute ? 'absolute' : 'relative',
          top, left, right, bottom,
          width: '100%',
          maxWidth: `${width}px`,
          height: isAbsolute ? `${height}px` : 'auto',
          aspectRatio: isAbsolute ? 'auto' : '1 / 1',
          zIndex: 5,
          mixBlendMode: 'multiply',
          filter: 'contrast(1.2) brightness(1.1)',
          flexShrink: 0,
          margin: '0 auto'
        }}
      >
        <div style={{ position: 'relative', width: '100%', height: '100%' }}>
          <img src={src} alt={alt} style={{ width: '100%', height: '100%', objectFit: 'contain' }} />
        </div>
      </div>
    );
  };

  return (
    <div style={{ backgroundColor: '#FDF1E0', overflowX: 'hidden', fontFamily: 'var(--font-montserrat), sans-serif' }}>

      {/* 1. Navbar */}
      <div style={{ position: 'relative', zIndex: 50 }}>
        <Navbar />
      </div>

      <main ref={containerRef} style={{ position: 'relative', paddingBottom: '0' }}>

        {/* 2. Green "Ocean" Section (KEEPING IT Traditional) */}
        <section className="our-story-hero-section" style={{
          position: 'relative',
          backgroundColor: '#1C4B36',
          paddingTop: '220px', // Enough to fully clear the 120px navbar
          paddingBottom: '250px', // Massive padding to keep text safely above the slanted bottom shape
          paddingLeft: '5vw',
          paddingRight: '5vw',
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 350px), 1fr))',
          gap: '2rem',
          alignItems: 'center',
          overflow: 'hidden'
        }}>

          {/* Left Side: Keeping It Traditional */}
          <div style={{ position: 'relative', zIndex: 10, display: 'flex', justifyContent: 'center' }}>
            <div style={{ transform: 'rotate(-4deg)', display: 'inline-block' }}>
              <h1 className="our-story-hero-h1" style={{
                fontFamily: 'var(--font-montserrat), sans-serif',
                fontSize: 'clamp(4rem, 10vw, 10rem)',
                fontWeight: 900,
                color: '#D92D20',
                lineHeight: 1,
                margin: 0,
                letterSpacing: 'normal',
                WebkitTextStroke: '2px #FDF1E0',
                textShadow: '-4px 4px 0px #FDF1E0'
              }}>
                KEEPING<br />IT
              </h1>
              <div className="our-story-hero-cursive" style={{
                fontFamily: 'var(--font-yellowtail), cursive',
                fontSize: 'clamp(4rem, 8vw, 8rem)',
                color: '#FDF1E0',
                marginTop: '-3rem',
                marginLeft: '4rem',
                transform: 'rotate(-5deg)',
                WebkitTextStroke: '2px #1C4B36',
                textShadow: '3px 3px 0 #1C4B36, 0px 10px 20px rgba(0,0,0,0.5)'
              }}>
                Traditional
              </div>
            </div>
          </div>

          {/* Right Side: So you can get... */}
          <div className="our-story-hero-right" style={{ position: 'relative', zIndex: 10, display: 'flex', justifyContent: 'center', alignItems: 'center' }}>
            <h2 className="our-story-hero-h2" style={{
              fontFamily: 'var(--font-montserrat), sans-serif',
              fontSize: 'clamp(2.5rem, 5vw, 4rem)',
              fontWeight: 800,
              color: '#FDF1E0',
              lineHeight: 1.2,
              textTransform: 'uppercase',
              letterSpacing: '1px'
            }}>
              SO YOU CAN GET<br />TRUE ANDHRA<br />WITH US
            </h2>
          </div>

          {/* Map Coastline Shape Divider */}
          <div style={{
            position: 'absolute',
            bottom: '-200px',
            right: '-5%',
            width: '110%',
            height: '300px',
            backgroundColor: '#FDF1E0',
            borderTopLeftRadius: '120px',
            borderTopRightRadius: '30px',
            borderTop: '6px solid #231F20',
            borderLeft: '6px solid #231F20',
            boxShadow: '-10px -10px 0 rgba(0,0,0,0.2)',
            transform: 'rotate(-4deg)',
            zIndex: 5
          }}></div>


        </section>

        {/* 3. Cream "Land" Sections */}
        <section style={{
          position: 'relative',
          backgroundColor: '#FDF1E0',
          paddingTop: '10vh'
        }}>

          {/* Continuous Coastline SVG running down the left */}
          <div className="coastline-svg" style={{ position: 'absolute', top: 0, left: '8%', width: '50px', height: '100%', zIndex: 1, pointerEvents: 'none' }}>
            <svg width="100%" height="100%" viewBox="0 0 100 5000" preserveAspectRatio="none">
              <path d="M 40 0 Q 20 300, 40 600 T 30 1200 T 50 1800 T 40 2400 T 30 3000 T 50 3600 T 40 4200 L 40 5000"
                fill="none" stroke="#231F20" strokeWidth="4" vectorEffect="non-scaling-stroke"
                style={{ filter: 'drop-shadow(6px 6px 0px rgba(0,0,0,0.1))' }} />
            </svg>
          </div>

          {/* --- STORY BLOCKS --- */}

          {/* Block 0: The meaning of our name */}
          <div className="story-block reverse-col" style={{ padding: '8vh 5vw', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '5vw', flexWrap: 'wrap' }}>
            <div className="story-text text-right" style={{ flex: '1 1 500px', zIndex: 10, textAlign: 'right', paddingLeft: 'clamp(0px, 6vw, 110px)' }}>
              <h3 style={{ fontFamily: 'var(--font-montserrat), sans-serif', fontSize: 'clamp(1.2rem, 2.5vw, 2rem)', fontWeight: 800, color: '#1C4B36', textTransform: 'uppercase', marginBottom: '0.5rem' }}>
                THE MEANING OF OUR NAME
              </h3>
              <h2 style={{ fontFamily: 'var(--font-montserrat), sans-serif', fontSize: 'clamp(2.5rem, 5vw, 4.5rem)', fontWeight: 900, color: '#1C4B36', textTransform: 'uppercase', lineHeight: 1 }}>
                AMBHUJAKSHI
              </h2>
              <p style={{ fontFamily: 'var(--font-yellowtail), "Dancing Script", cursive', fontSize: 'clamp(1.8rem, 3.6vw, 3rem)', color: '#DA291C', margin: '0.4rem 0 0', lineHeight: 1.2 }}>
                means lotus-eyed
              </p>
              <p className="story-desc" style={{ maxWidth: '600px', marginLeft: 'auto', marginTop: '1.5rem', fontSize: '1rem', lineHeight: 1.6, fontWeight: 500, color: '#333' }}>
                A lotus blooms from simple earth into something beautiful. That is how we see our food — simple ingredients, patient hands and home recipes, made with love.
              </p>
              <p className="story-desc" style={{ maxWidth: '600px', marginLeft: 'auto', marginTop: '0.8rem', fontSize: '1rem', lineHeight: 1.6, fontWeight: 500, color: '#333' }}>
                Ambhujakshi was started by <strong>Thatipamula Anusha</strong> under Adhvaitha Foods in Deshmukhi, Telangana, to bring the taste of a real Telugu home kitchen to more families.
              </p>
            </div>
            <div className="story-img" style={{ flex: '1 1 400px', maxWidth: '500px' }}>
              <FlatIllustration src="/images/story_lotus_eyed.jpg" alt="Lotus eyes above a pink lotus holding a bowl of mango pickle — Ambhujakshi means lotus-eyed" width={350} height={350} />
            </div>
          </div>

          {/* Block 1: Intro */}
          <div className="story-block reverse" style={{ padding: '8vh 5vw', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '5vw', flexWrap: 'wrap-reverse' }}>
            <div className="story-img" style={{ flex: '1 1 400px', maxWidth: '500px' }}>
              <FlatIllustration src="/images/story_ingredients_1782482838849.png" alt="Fresh ingredients" width={350} height={350} />
            </div>
            <div className="story-text text-left" style={{ flex: '1 1 500px', zIndex: 10, textAlign: 'left' }}>
              <h2 style={{ fontFamily: 'var(--font-montserrat), sans-serif', fontSize: 'clamp(1.5rem, 3vw, 2.5rem)', fontWeight: 800, color: '#1C4B36', textTransform: 'uppercase', lineHeight: 1.3 }}>
                CRAFTING TRADITIONAL<br />PICKLES, SWEETS, SNACKS & POWDERS
              </h2>
              <p className="story-desc" style={{ marginTop: '1.5rem', fontSize: '1rem', lineHeight: 1.6, fontWeight: 500, color: '#333' }}>
                Ambhujakshi is a young brand with old recipes. Made and marketed by Adhvaitha Foods in Deshmukhi, Telangana, we started with one simple idea: bring the pickles, podis, snacks and sweets we grew up eating at home to more families — made the same way, in small batches.
              </p>
            </div>
          </div>

          {/* Block 1.5: Our family kitchen */}
          <div className="story-block reverse-col" style={{ padding: '8vh 5vw', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '5vw', flexWrap: 'wrap' }}>
            <div className="story-text text-right" style={{ flex: '1 1 500px', zIndex: 10, textAlign: 'right' }}>
              <h3 style={{ fontFamily: 'var(--font-montserrat), sans-serif', fontSize: 'clamp(1.2rem, 2.5vw, 2rem)', fontWeight: 800, color: '#1C4B36', textTransform: 'uppercase', marginBottom: '0.5rem' }}>
                ROOTED IN TRADITION
              </h3>
              <h2 style={{ fontFamily: 'var(--font-montserrat), sans-serif', fontSize: 'clamp(2.5rem, 5vw, 4.5rem)', fontWeight: 900, color: '#1C4B36', textTransform: 'uppercase', lineHeight: 1 }}>
                OUR FAMILY KITCHEN
              </h2>
              <p className="story-desc" style={{ marginTop: '1.5rem', fontSize: '1rem', lineHeight: 1.6, fontWeight: 500, color: '#333' }}>
                Every product starts with a recipe made and loved in our own homes. We follow those recipes — the same balance of spice, salt and oil — and make them with patience instead of shortcuts.
              </p>
            </div>
            <div className="story-img" style={{ flex: '1 1 400px', maxWidth: '500px' }}>
              <FlatIllustration src="/images/ammayya_kitchen.png" alt="Our family kitchen" width={350} height={350} />
            </div>
          </div>

          {/* Block 2: Picking Mangoes */}
          <div className="story-block reverse" style={{ padding: '8vh 5vw', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '5vw', flexWrap: 'wrap-reverse' }}>
            <div className="story-img" style={{ flex: '1 1 400px', maxWidth: '500px' }}>
              <FlatIllustration src="/images/andhra_farms.png" alt="Fresh mangoes and produce" width={350} height={350} />
            </div>
            <div className="story-text text-left" style={{ flex: '1 1 500px', zIndex: 10, textAlign: 'left' }}>
              <h3 style={{ fontFamily: 'var(--font-montserrat), sans-serif', fontSize: 'clamp(1.2rem, 2.5vw, 2rem)', fontWeight: 800, color: '#1C4B36', textTransform: 'uppercase', marginBottom: '0.5rem' }}>
                HANDPICKING THE FINEST
              </h3>
              <h2 style={{ fontFamily: 'var(--font-montserrat), sans-serif', fontSize: 'clamp(2.5rem, 5vw, 4.5rem)', fontWeight: 900, color: '#1C4B36', textTransform: 'uppercase', lineHeight: 1 }}>
                INGREDIENTS
              </h2>
              <p className="story-desc" style={{ marginTop: '1.5rem', fontSize: '1rem', lineHeight: 1.6, fontWeight: 500, color: '#333' }}>
                Great food starts with good raw material. We choose mangoes, gongura, lemons, chillies, lentils and spices for the recipe — not for the lowest price — and check every batch of produce before it goes into our kitchen.
              </p>
            </div>
          </div>

          {/* Block 3: Washing & Prepping */}
          <div className="story-block reverse-col" style={{ padding: '8vh 5vw', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '5vw', flexWrap: 'wrap' }}>
            <div className="story-text text-right" style={{ flex: '1 1 500px', zIndex: 10, textAlign: 'right' }}>
              <h3 style={{ fontFamily: 'var(--font-montserrat), sans-serif', fontSize: 'clamp(1.2rem, 2.5vw, 2rem)', fontWeight: 800, color: '#1C4B36', textTransform: 'uppercase', marginBottom: '0.5rem' }}>
                WASHING & PREPPING
              </h3>
              <h2 style={{ fontFamily: 'var(--font-montserrat), sans-serif', fontSize: 'clamp(3rem, 6vw, 5.5rem)', fontWeight: 900, color: '#1C4B36', textTransform: 'uppercase', lineHeight: 1 }}>
                WITH UTMOST CARE
              </h2>
              <p className="story-desc" style={{ marginTop: '1.5rem', fontSize: '1rem', lineHeight: 1.6, fontWeight: 500, color: '#333' }}>
                Before any cutting or mixing begins, ingredients are cleaned and prepared by hand by our team, with care, so they are ready for preparation.
              </p>
            </div>
            <div className="story-img" style={{ flex: '1 1 400px', maxWidth: '500px' }}>
              <FlatIllustration src="/images/story_washing_1782482851676.png" alt="Washing" width={350} height={350} />
            </div>
          </div>

          {/* Block 4: Chillies */}
          <div className="story-block reverse" style={{ padding: '8vh 5vw', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '5vw', flexWrap: 'wrap-reverse' }}>
            <div className="story-img" style={{ flex: '1 1 400px', maxWidth: '500px' }}>
              <FlatIllustration src="/images/story_spices_1782482862546.png" alt="Red chillies and spices" width={350} height={350} />
            </div>
            <div className="story-text text-left" style={{ flex: '1 1 500px', zIndex: 10, textAlign: 'left' }}>
              <h3 style={{ fontFamily: 'var(--font-montserrat), sans-serif', fontSize: 'clamp(1.2rem, 2.5vw, 2rem)', fontWeight: 800, color: '#1C4B36', textTransform: 'uppercase', marginBottom: '0.5rem' }}>
                & CHOOSING GOOD
              </h3>
              <h2 style={{ fontFamily: 'var(--font-montserrat), sans-serif', fontSize: 'clamp(3rem, 6vw, 5.5rem)', fontWeight: 900, color: '#1C4B36', textTransform: 'uppercase', lineHeight: 1 }}>
                RED
              </h2>
              <h3 style={{ fontFamily: 'var(--font-montserrat), sans-serif', fontSize: 'clamp(1.5rem, 3vw, 2.5rem)', fontWeight: 800, color: '#1C4B36', textTransform: 'uppercase', marginTop: '0.5rem' }}>
                CHILLIES & PURE SPICES
              </h3>
              <p className="story-desc" style={{ marginTop: '1.5rem', fontSize: '1rem', lineHeight: 1.6, fontWeight: 500, color: '#333' }}>
                Andhra cuisine is legendary for its heat. Good red chillies and freshly ground spices give our pickles and podis their colour, heat and aroma — the flavour Andhra homes know.
              </p>
            </div>
          </div>

          {/* Block 5: Sun-Drying */}
          <div className="story-block" style={{ padding: '8vh 5vw', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
            <div className="story-text" style={{ zIndex: 10, textAlign: 'center', width: '100%', maxWidth: '1000px' }}>
              <h3 style={{ fontFamily: 'var(--font-montserrat), sans-serif', fontSize: 'clamp(1.2rem, 2.5vw, 2rem)', fontWeight: 800, color: '#1C4B36', textTransform: 'uppercase', marginBottom: '0.5rem' }}>
                DRYING THEM THE
              </h3>
              <h2 style={{ fontFamily: 'var(--font-montserrat), sans-serif', fontSize: 'clamp(2.5rem, 5vw, 4.5rem)', fontWeight: 900, color: '#1C4B36', textTransform: 'uppercase', lineHeight: 1 }}>
                TRADITIONAL WAY
              </h2>
              <p className="story-desc" style={{ marginTop: '1.5rem', fontSize: '1rem', lineHeight: 1.6, fontWeight: 500, color: '#333' }}>
                Patience is our secret ingredient. Where a recipe calls for drying, we take the time it needs, because that is what gives the right flavour and texture.
              </p>
            </div>
          </div>

          {/* Block 6: Stone-Grinding */}
          <div className="story-block reverse-col" style={{ padding: '8vh 5vw', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '5vw', flexWrap: 'wrap' }}>
            <div className="story-text text-right" style={{ flex: '1 1 500px', zIndex: 10, textAlign: 'right' }}>
              <h3 style={{ fontFamily: 'var(--font-montserrat), sans-serif', fontSize: 'clamp(1.2rem, 2.5vw, 2rem)', fontWeight: 800, color: '#1C4B36', textTransform: 'uppercase', marginBottom: '0.5rem' }}>
                GRINDING SPICES
              </h3>
              <h2 style={{ fontFamily: 'var(--font-montserrat), sans-serif', fontSize: 'clamp(3rem, 6vw, 5.5rem)', fontWeight: 900, color: '#1C4B36', textTransform: 'uppercase', lineHeight: 1 }}>
                FRESH
              </h2>
              <p className="story-desc" style={{ marginTop: '1.5rem', fontSize: '1rem', lineHeight: 1.6, fontWeight: 500, color: '#333' }}>
                We roast and grind our spice blends fresh for each batch, in small quantities, so the aroma stays strong and every jar tastes the way it should.
              </p>
            </div>
            <div className="story-img" style={{ flex: '1 1 400px', maxWidth: '500px' }}>
              <FlatIllustration src="/images/story_grinding_1782482873236.png" alt="Grinding" width={350} height={350} />
            </div>
          </div>

          {/* Block 7: Mixing in Sesame Oil */}
          <div className="story-block reverse" style={{ padding: '8vh 5vw', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '5vw', flexWrap: 'wrap-reverse' }}>
            <div className="story-img" style={{ flex: '1 1 400px', maxWidth: '500px' }}>
              <FlatIllustration src="/images/story_oil_spices.png" alt="Oil and spices" width={350} height={350} />
            </div>
            <div className="story-text text-left" style={{ flex: '1 1 500px', zIndex: 10, textAlign: 'left' }}>
              <h3 style={{ fontFamily: 'var(--font-montserrat), sans-serif', fontSize: 'clamp(1.2rem, 2.5vw, 2rem)', fontWeight: 800, color: '#1C4B36', textTransform: 'uppercase', marginBottom: '0.5rem' }}>
                AND SLOWLY MIXING IT IN
              </h3>
              <h2 style={{ fontFamily: 'var(--font-montserrat), sans-serif', fontSize: 'clamp(3rem, 6vw, 5.5rem)', fontWeight: 900, color: '#1C4B36', textTransform: 'uppercase', lineHeight: 1 }}>
                GOOD-QUALITY
              </h2>
              <h3 style={{ fontFamily: 'var(--font-montserrat), sans-serif', fontSize: 'clamp(2rem, 4vw, 3.5rem)', fontWeight: 800, color: '#1C4B36', textTransform: 'uppercase', marginTop: '0.5rem' }}>
                OIL
              </h3>
              <p className="story-desc" style={{ marginTop: '1.5rem', fontSize: '1rem', lineHeight: 1.6, fontWeight: 500, color: '#333' }}>
                Oil is a big part of a good Andhra pickle. We use good-quality oil and mix it in slowly with the spices, the way it is done at home, for a rich, full flavour.
              </p>
            </div>
          </div>

          {/* Block 8: Hand-Packing */}
          <div className="story-block reverse-col" style={{ padding: '8vh 5vw', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '5vw', flexWrap: 'wrap' }}>
            <div className="story-text text-right" style={{ flex: '1 1 500px', zIndex: 10, textAlign: 'right' }}>
              <h3 style={{ fontFamily: 'var(--font-montserrat), sans-serif', fontSize: 'clamp(1.2rem, 2.5vw, 2rem)', fontWeight: 800, color: '#1C4B36', textTransform: 'uppercase', marginBottom: '0.5rem' }}>
                BEFORE HAND-PACKING EVERY BATCH
              </h3>
              <h2 style={{ fontFamily: 'var(--font-montserrat), sans-serif', fontSize: 'clamp(2.5rem, 5vw, 4.5rem)', fontWeight: 900, color: '#1C4B36', textTransform: 'uppercase', lineHeight: 1 }}>
                WITH CARE
              </h2>
              <h3 style={{ fontFamily: 'var(--font-montserrat), sans-serif', fontSize: 'clamp(1.5rem, 3vw, 2.5rem)', fontWeight: 800, color: '#1C4B36', textTransform: 'uppercase', marginTop: '0.5rem' }}>
                AT DESHMUKHI
              </h3>
              <p className="story-desc" style={{ marginTop: '1.5rem', fontSize: '1rem', lineHeight: 1.6, fontWeight: 500, color: '#333' }}>
                Every jar is filled, sealed and packed by our team at our Deshmukhi kitchen, and shipped to you through our courier partners. Taste the home-style flavour of Andhra in every bite.
              </p>
            </div>
            <div className="story-img" style={{ flex: '1 1 400px', maxWidth: '500px' }}>
              <FlatIllustration src="/images/story_packing_1782482885885.png" alt="Packing a jar by hand" width={350} height={350} />
            </div>
          </div>

          {/* Block 9: Our local team */}
          <div className="story-block reverse" style={{ padding: '8vh 5vw', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '5vw', flexWrap: 'wrap-reverse' }}>
            <div className="story-img" style={{ flex: '1 1 400px', maxWidth: '500px' }}>
              <FlatIllustration src="/images/story_community.png" alt="Our local team" width={350} height={350} />
            </div>
            <div className="story-text text-left" style={{ flex: '1 1 500px', zIndex: 10, textAlign: 'left' }}>
              <h3 style={{ fontFamily: 'var(--font-montserrat), sans-serif', fontSize: 'clamp(1.2rem, 2.5vw, 2rem)', fontWeight: 800, color: '#1C4B36', textTransform: 'uppercase', marginBottom: '0.5rem' }}>
                WORKING WITH
              </h3>
              <h2 style={{ fontFamily: 'var(--font-montserrat), sans-serif', fontSize: 'clamp(3rem, 6vw, 5.5rem)', fontWeight: 900, color: '#1C4B36', textTransform: 'uppercase', lineHeight: 1 }}>
                OUR LOCAL TEAM
              </h2>
              <h3 style={{ fontFamily: 'var(--font-montserrat), sans-serif', fontSize: 'clamp(1.5rem, 3vw, 2.5rem)', fontWeight: 800, color: '#1C4B36', textTransform: 'uppercase', marginTop: '0.5rem' }}>
                AT OUR DESHMUKHI KITCHEN
              </h3>
              <p className="story-desc" style={{ marginTop: '1.5rem', fontSize: '1rem', lineHeight: 1.6, fontWeight: 500, color: '#333' }}>
                Ambhujakshi, made by Adhvaitha Foods, is made by a local team at our kitchen in Deshmukhi, Yadadri Bhuvanagiri. Growing our brand means growing local work, too.
              </p>
            </div>
          </div>

          {/* Block 10: Made for today's homes */}
          <div className="story-block reverse-col" style={{ padding: '8vh 5vw', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '5vw', flexWrap: 'wrap' }}>
            <div className="story-text text-right" style={{ flex: '1 1 500px', zIndex: 10, textAlign: 'right' }}>
              <h3 style={{ fontFamily: 'var(--font-montserrat), sans-serif', fontSize: 'clamp(1.2rem, 2.5vw, 2rem)', fontWeight: 800, color: '#1C4B36', textTransform: 'uppercase', marginBottom: '0.5rem' }}>
                MADE FOR
              </h3>
              <h2 style={{ fontFamily: 'var(--font-montserrat), sans-serif', fontSize: 'clamp(2.5rem, 5vw, 4.5rem)', fontWeight: 900, color: '#1C4B36', textTransform: 'uppercase', lineHeight: 1 }}>
                TODAY’S HOMES
              </h2>
              <p className="story-desc" style={{ marginTop: '1.5rem', fontSize: '1rem', lineHeight: 1.6, fontWeight: 500, color: '#333' }}>
                We are a new brand, using today’s tools — online ordering, careful packing and delivery across India — while keeping the home-style recipes and methods that make our food taste like home.
              </p>
            </div>
            <div className="story-img" style={{ flex: '1 1 400px', maxWidth: '500px' }}>
              <FlatIllustration src="/images/story_generation.png" alt="Ambhujakshi jar shared with a family" width={350} height={350} />
            </div>
          </div>

          {/* Block 11: Our Core Promise */}
          <div className="story-block reverse" style={{ padding: '8vh 5vw', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '5vw', flexWrap: 'wrap-reverse' }}>
            <div className="story-img" style={{ flex: '1 1 400px', maxWidth: '500px' }}>
              <FlatIllustration src="/images/story_promise.png" alt="Our promise" width={350} height={350} />
            </div>
            <div className="story-text text-left" style={{ flex: '1 1 500px', zIndex: 10, textAlign: 'left' }}>
              <h3 style={{ fontFamily: 'var(--font-montserrat), sans-serif', fontSize: 'clamp(1.2rem, 2.5vw, 2rem)', fontWeight: 800, color: '#1C4B36', textTransform: 'uppercase', marginBottom: '0.5rem' }}>
                OUR PROMISE
              </h3>
              <h2 style={{ fontFamily: 'var(--font-montserrat), sans-serif', fontSize: 'clamp(3rem, 6vw, 5.5rem)', fontWeight: 900, color: '#1C4B36', textTransform: 'uppercase', lineHeight: 1 }}>
                HONEST
              </h2>
              <h3 style={{ fontFamily: 'var(--font-montserrat), sans-serif', fontSize: 'clamp(1.5rem, 3vw, 2.5rem)', fontWeight: 800, color: '#1C4B36', textTransform: 'uppercase', marginTop: '0.5rem' }}>
                FOOD
              </h3>
              <p className="story-desc" style={{ marginTop: '1.5rem', fontSize: '1rem', lineHeight: 1.6, fontWeight: 500, color: '#333' }}>
                If it isn’t good enough for our own family’s table, it doesn’t go into an Ambhujakshi jar. Every pack lists its ingredients, and we only say what is true about our food. Ambhujakshi is made by Adhvaitha Foods, FSSAI Reg. No. 23626046000228.
              </p>
            </div>
          </div>


          {/* Airplane / Path Trail Section */}
          <div className="airplane-section" style={{ width: '100%', marginTop: '5vh', paddingBottom: '0', display: 'flex', justifyContent: 'center', overflow: 'hidden' }}>
            <svg viewBox="0 0 1200 300" style={{ width: '100%', maxWidth: '1200px', height: 'auto' }}>
              <path d="M 100 0 C 100 200, 600 250, 1200 150" fill="none" stroke="#688F70" strokeWidth="5" strokeDasharray="15, 20" strokeLinecap="round" />
              <g transform="translate(900, 205) rotate(-5)">
                <svg x="-30" y="-30" width="60" height="60" viewBox="0 0 24 24" fill="#1C4B36">
                  <path d="M2,21L23,12L2,3V10L17,12L2,14V21Z" />
                </svg>
              </g>
            </svg>
          </div>
        </section>

        {/* 4. BOTTOM RED FARM SECTION */}
        <section style={{
          position: 'relative',
          backgroundColor: '#FDF1E0',
          borderBottom: '20px solid #DA291C',
          paddingTop: '5vh'
        }}>
          <div style={{ textAlign: 'center', position: 'relative', zIndex: 20, padding: '0 5vw 5vh' }}>
            <h2 style={{
              fontFamily: 'var(--font-montserrat), sans-serif',
              fontSize: 'clamp(2.5rem, 5vw, 4.5rem)',
              fontWeight: 900,
              color: '#1C4B36',
              textTransform: 'uppercase',
              lineHeight: 1.2
            }}>
              THE TASTE OF ANDHRA <br /> FOR EVERY HOME
            </h2>
            <div className="story-trust-strip" style={{ maxWidth: '980px', margin: '2.5rem auto 0', background: '#1C4B36', color: '#FDF1E0', borderRadius: '22px', padding: '1.4rem 1.8rem', display: 'flex', flexWrap: 'wrap', gap: '1rem', alignItems: 'center', justifyContent: 'space-between', textAlign: 'left', boxShadow: '8px 8px 0 rgba(35,31,32,0.15)' }}>
              <div>
                <p style={{ margin: 0, fontFamily: 'var(--font-montserrat), sans-serif', fontWeight: 900, fontSize: 'clamp(1.2rem, 2.4vw, 1.8rem)', lineHeight: 1.15, textTransform: 'uppercase' }}>
                  <span style={{ color: '#FF6B4A' }}>Honest food,</span> from our kitchen
                </p>
                <p style={{ margin: '0.4rem 0 0', fontSize: '0.95rem', opacity: 0.9 }}>
                  Made at Deshmukhi, Yadadri Bhuvanagiri · Adhvaitha Foods · FSSAI Reg. No. 23626046000228
                </p>
              </div>
              <a href="/products" style={{ background: '#DA291C', color: '#fff', borderRadius: '999px', padding: '0.85rem 1.6rem', fontFamily: 'var(--font-montserrat), sans-serif', fontWeight: 800, fontSize: '0.95rem', textDecoration: 'none', whiteSpace: 'nowrap' }}>
                SHOP NOW →
              </a>
            </div>
          </div>

          <div style={{ width: '100%', height: 'max(400px, 40vw)', position: 'relative', zIndex: 10, mixBlendMode: 'multiply' }}>
            <img 
              src="/images/red_farm_wide.png" 
              alt="Illustration of Andhra fields" 
              style={{ width: '100%', height: '100%', objectFit: 'cover', objectPosition: 'center' }} 
            />
          </div>
        </section>

      </main>
      <Footer />

      <style>{`
        @media (max-width: 768px) {
          .our-story-hero-section {
            padding-top: 150px !important;
            padding-bottom: 120px !important;
            grid-template-columns: 1fr !important;
          }
          .our-story-hero-h1 {
            font-size: 3.5rem !important;
            line-height: 0.9 !important;
          }
          .our-story-hero-cursive {
            font-size: 4.5rem !important;
            margin-top: -2rem !important;
            margin-left: 1rem !important;
          }
          .our-story-hero-right {
            margin-top: 2rem !important;
          }
          .our-story-hero-h2 {
            font-size: 2rem !important;
            text-align: center !important;
          }
          .story-block {
            padding: 3vh 2vw !important;
            gap: 2vw !important;
            flex-wrap: nowrap !important;
            flex-direction: row !important;
          }
          .story-block.reverse {
            flex-direction: row !important;
          }
          .story-block.reverse-col {
            flex-direction: row !important;
          }
          .story-text {
            flex: 1 !important;
            min-width: 0 !important;
          }
          .story-block:not(:has(.story-img)) .story-text {
            flex: 1 1 100% !important;
            text-align: center !important;
          }
          .story-text.text-right {
            text-align: right !important;
          }
          .story-text.text-left {
            text-align: left !important;
          }
          .story-text h2 {
            font-size: clamp(1rem, 3.5vw, 2.5rem) !important;
          }
          .story-text h3 {
            font-size: clamp(0.6rem, 2vw, 1.5rem) !important;
          }
          .story-desc {
            font-size: clamp(0.7rem, 2vw, 1rem) !important;
            margin-top: 0.5rem !important;
            line-height: 1.4 !important;
          }
          .story-img {
            flex: 1 !important;
            min-width: 0 !important;
            max-width: 50% !important;
            margin: 0 !important;
          }
          .coastline-svg {
            left: 2% !important;
            width: 30px !important;
          }

        }
      `}</style>
    </div>
  );
}
