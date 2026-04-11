import Background from '../components/Background';
import Navbar from '../components/Navbar';
import Hero from '../components/Hero';
import Integrations from '../components/Integrations';
import Empowering from '../components/Empowering';
import TrustedByTeams from '../components/TrustedByTeams';
import KeyFeatures from '../components/KeyFeatures';
import Pricing from '../components/Pricing';
import Testimonials from '../components/Testimonials';
import CTA from '../components/CTA';
import Footer from '../components/Footer';

export default function LandingPage() {
  return (
    <div className="min-h-screen">
      <Background />
      <Navbar />
      <main>
        <Hero />
        <Integrations />
        <Empowering />
        <TrustedByTeams />
        <KeyFeatures />
        <Pricing />
        <Testimonials />
        <CTA />
        <Footer />
      </main>
    </div>
  );
}
