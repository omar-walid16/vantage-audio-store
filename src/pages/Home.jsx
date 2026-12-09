import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { api, asset, money } from '../services/api.js'
import ProductCard from '../components/ProductCard.jsx'
import { useToast } from '../context/ToastContext.jsx'

const pillars = [
  {
    title: 'Measured, not guessed',
    body: 'Every driver pair is matched to within 1 dB before it leaves the bench. Each box ships with its own response plot.',
  },
  {
    title: 'Repairable by design',
    body: 'Pads, cables, belts and styli are user-replaceable and stocked for a decade. Nothing is glued shut.',
  },
  {
    title: 'Quiet by default',
    body: 'No app account, no firmware nagging, no lights after dark. Power on and listen.',
  },
]

const press = [
  {
    quote:
      'The Halo One is the rare closed-back headphone that does not sound like it is apologising for the seal.',
    source: 'The Listening Room',
  },
  {
    quote: 'Monolith M2 gets real low end out of a small room without a single EQ tweak.',
    source: 'Desk Audio Weekly',
  },
  {
    quote: 'A turntable that disappears once the needle drops, which is the highest compliment.',
    source: 'Analog Quarterly',
  },
]

export default function Home() {
  const [featured, setFeatured] = useState([])
  const { push } = useToast()
  const [email, setEmail] = useState('')

  useEffect(() => {
    let alive = true
    api.products.list({ sort: 'featured' }).then((products) => {
      if (alive) setFeatured(products.slice(0, 4))
    })
    return () => {
      alive = false
    }
  }, [])

  const subscribe = (event) => {
    event.preventDefault()
    if (!email.includes('@')) return
    setEmail('')
    push('You are on the list. Watch your inbox for the next drop.')
  }

  return (
    <div className="home">
      <section className="hero">
        <div className="hero__copy">
          <div className="hero__headline">
            <p className="eyebrow eyebrow--accent">New — Monolith M2 bookshelf pair</p>
            <h1>
              Sound,
              <br />
              considered.
            </h1>
          </div>
          <div className="hero__side">
            <p className="hero__lede">
              Audio equipment built for people who listen closely: headphones, speakers and turntables made in small
              batches, measured by hand, and designed to be repaired rather than replaced.
            </p>
            <div className="hero__actions">
              <Link to="/shop" className="button button--dark">
                Shop the catalogue
              </Link>
              <a href="#story" className="button button--ghost">
                Our approach
              </a>
            </div>
          </div>
        </div>

        <figure className="hero__media">
          <img src={asset('images/hero.jpg')} alt="A listening corner with a turntable and bookshelf speakers" />
          <figcaption className="hero__caption">
            <span className="eyebrow">The listening room</span>
            <p>Slate T1, Monolith M2 and a stack of records. Shot on a Sunday.</p>
          </figcaption>
        </figure>

        <dl className="hero__stats">
          <div>
            <dt>2-year</dt>
            <dd>warranty on everything</dd>
          </div>
          <div>
            <dt>30-day</dt>
            <dd>returns, no questions</dd>
          </div>
          <div>
            <dt>1 dB</dt>
            <dd>driver pair matching</dd>
          </div>
          <div>
            <dt>8</dt>
            <dd>products, no filler</dd>
          </div>
        </dl>
      </section>

      <section className="marquee" aria-hidden="true">
        <div className="marquee__track">
          {[0, 1].map((pass) => (
            <span key={pass}>
              Free shipping over $150 <em>·</em> Hand-matched drivers <em>·</em> Repairable parts for ten years{' '}
              <em>·</em> 30-day returns <em>·</em> Ships from Cairo and Rotterdam <em>·</em>
            </span>
          ))}
        </div>
      </section>

      <section className="section">
        <header className="section__head">
          <div>
            <p className="eyebrow">Browse</p>
            <h2>Three ways in</h2>
          </div>
          <Link to="/shop" className="link-arrow">
            All products
          </Link>
        </header>
        <div className="category-grid">
          {[
            { name: 'Headphones', image: 'images/halo.jpg', copy: 'Closed-back, open-back and in-ear.' },
            { name: 'Speakers', image: 'images/monolith.jpg', copy: 'Desk, shelf and nearfield monitors.' },
            { name: 'Turntables', image: 'images/slate.jpg', copy: 'Belt drive, factory-aligned.' },
          ].map((category) => (
            <Link key={category.name} to={`/shop?category=${category.name}`} className="category-tile">
              <img src={asset(category.image)} alt="" loading="lazy" />
              <div className="category-tile__label">
                <h3>{category.name}</h3>
                <p>{category.copy}</p>
              </div>
              <span className="category-tile__arrow" aria-hidden="true">
                →
              </span>
            </Link>
          ))}
        </div>
      </section>

      <section className="section">
        <header className="section__head">
          <div>
            <p className="eyebrow">Selected</p>
            <h2>What people are buying</h2>
          </div>
          <Link to="/shop" className="link-arrow">
            Shop all
          </Link>
        </header>
        <div className="product-grid">
          {featured.map((product, index) => (
            <ProductCard key={product.id} product={product} index={index} />
          ))}
        </div>
      </section>

      <section className="section section--split" id="story">
        <div className="story__media">
          <img src={asset('images/ember.jpg')} alt="Ember DAC on a desk" loading="lazy" />
        </div>
        <div className="story__copy">
          <p className="eyebrow">The approach</p>
          <h2>Fewer products, made properly.</h2>
          <p>
            We keep a short catalogue on purpose. Each product exists because it solves one listening problem well, and
            stays in the range only while we can still service it. That is why there are eight things on this site and
            not eighty.
          </p>
          <ul className="pillar-list">
            {pillars.map((pillar) => (
              <li key={pillar.title}>
                <h3>{pillar.title}</h3>
                <p>{pillar.body}</p>
              </li>
            ))}
          </ul>
          <Link to="/shop" className="button button--outline">
            See the full range
          </Link>
        </div>
      </section>

      <section className="section">
        <header className="section__head section__head--center">
          <div>
            <p className="eyebrow">Press</p>
            <h2>What reviewers say</h2>
          </div>
        </header>
        <div className="quote-grid">
          {press.map((item) => (
            <figure key={item.source} className="quote">
              <blockquote>{item.quote}</blockquote>
              <figcaption>{item.source}</figcaption>
            </figure>
          ))}
        </div>
      </section>

      <section className="newsletter">
        <div>
          <p className="eyebrow">Newsletter</p>
          <h2>One email a month, when there is something new.</h2>
          <p className="newsletter__note">Restocks, new products and the occasional listening note. No discount spam.</p>
        </div>
        <form onSubmit={subscribe} className="newsletter__form">
          <label className="sr-only" htmlFor="newsletter-email">
            Email address
          </label>
          <input
            id="newsletter-email"
            type="email"
            value={email}
            onChange={(event) => setEmail(event.target.value)}
            placeholder="you@example.com"
            required
          />
          <button type="submit" className="button button--dark">
            Subscribe
          </button>
        </form>
      </section>
    </div>
  )
}
