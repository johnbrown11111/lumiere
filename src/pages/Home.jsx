import { Link } from 'react-router-dom'
import { useApi } from '../lib/api.js'
import { photo } from '../lib/photo.js'
import { useAlignI } from '../lib/hooks.js'
import Reveal from '../components/Reveal.jsx'
import TalentGrid from '../components/TalentGrid.jsx'

const HERO_BG = photo({ from: '#20242e', to: '#08090c', seed: 1 }, 1920, 1080)

export default function Home() {
  const heroMark = useAlignI()
  const { data: models, error } = useApi('/models')

  return (
    <>
      <section className="hero" style={{ backgroundImage: `url("${HERO_BG}")` }}>
        <p className="hero-kicker">Model Management — Editorial · Runway · Campaign</p>
        <h1 ref={heroMark}>Lum<span className="glyph-i">i</span>ère</h1>
        <div className="hero-foot">
          <span>Paris — New York — Milan — London</span>
          <a className="scroll-cue" href="#portfolio">Discover<i /></a>
          <span>Est. 2021</span>
        </div>
      </section>

      <section id="portfolio" className="section">
        <Reveal className="section-head">
          <p className="index">01 — Talents</p>
          <h2>The Talents</h2>
        </Reveal>
        <TalentGrid models={models} error={error} />
      </section>

      <section className="duo">
        <Reveal as={Link} to="/partners" className="panel" style={{ backgroundImage: `url("${photo({ from: '#262b36', to: '#0b0d12', seed: 31 }, 1200, 800)}")` }}>
          <p className="index">02 — Representation</p>
          <h2>Partners</h2>
          <span className="discover">Discover →</span>
        </Reveal>
        <Reveal as={Link} to="/clients" delay={120} className="panel" style={{ backgroundImage: `url("${photo({ from: '#3b3227', to: '#14100a', seed: 32 }, 1200, 800)}")` }}>
          <p className="index">03 — Clients</p>
          <h2>Clients</h2>
          <span className="discover">Discover →</span>
        </Reveal>
      </section>

      <section className="section contact">
        <Reveal className="section-head">
          <p className="index">04 — Contact</p>
          <h2>Bookings &amp; Enquiries</h2>
        </Reveal>
        <Reveal>
          <Link className="contact-mail" to="/contact">Get in touch →</Link>
        </Reveal>
      </section>
    </>
  )
}
