import { ArrowRight, BarChart3, Sparkles, Sprout, Store, Wheat } from 'lucide-react';
import { Link } from 'react-router-dom';
import { CropArt } from '../components/ui';

export function Landing() {
  return <main className="landing">
    <nav className="landing-nav"><Link to="/" className="landing-brand"><span><Wheat size={20} /></span> FarmBid</Link><div className="row" style={{ gap: 10 }}><Link className="btn ghost" to="/login">Log in</Link><Link className="btn primary" to="/register">Get started <ArrowRight size={16} /></Link></div></nav>
    <section className="landing-hero">
      <div className="landing-copy"><h1>From harvest to <span>happy buyers.</span></h1><p>FarmBid helps farmers list their harvests, receive competitive bids, and make smarter selling decisions—all in one simple marketplace.</p><div className="row landing-actions"><Link className="btn mango" to="/register">Join FarmBid <ArrowRight size={17} /></Link><a className="btn secondary" href="#how-it-works">See how it works</a></div></div>
      <div className="landing-visual"><div className="landing-orbit orbit-one" /><div className="landing-orbit orbit-two" /><div className="landing-produce"><CropArt name="Mango" size="lg" /><CropArt name="Rice" size="md" /><CropArt name="Tomato" size="sm" /></div><div className="landing-float landing-float-bid"><span className="dot-live" /> New bid received<strong>₱85.00 / kg</strong></div><div className="landing-float landing-float-ai"><Sparkles size={16} /> Market insight<strong>Prices are trending up</strong></div></div>
    </section>
    <section className="landing-strip"><div><strong>For farmers</strong><span>Reach more buyers</span></div><div><strong>For buyers</strong><span>Find fresher harvests</span></div><div><strong>For everyone</strong><span>Trade with clarity</span></div></section>
    <section id="how-it-works" className="landing-section"><div className="landing-section-head"><h2>Everything you need to trade with confidence.</h2><p>FarmBid brings the marketplace, bidding, transactions, and useful market insights together in one place.</p></div><div className="landing-steps"><article><span className="step-num">01</span><Sprout size={25} /><h3>List your harvest</h3><p>Add the crop, quantity, quality, photos, location, and starting price.</p></article><article><span className="step-num">02</span><Store size={25} /><h3>Connect and bid</h3><p>Buyers discover available produce and submit transparent offers.</p></article><article><span className="step-num">03</span><BarChart3 size={25} /><h3>Make better decisions</h3><p>Track your activity and use market insights to plan your next move.</p></article></div></section>
    <section className="landing-cta"><div><h2>Make every harvest count.</h2><p>Join a marketplace built around the people who grow and buy our food.</p></div><Link className="btn mango" to="/register">Create your account <ArrowRight size={17} /></Link></section>
    <footer className="landing-footer"><span>© {new Date().getFullYear()} FarmBid</span></footer>
  </main>;
}
