import React from 'react'
import Header from './components/Header'
import Footer from './components/Footer'
import HeroSection from './HeroSection'
import FeaturesSection from './FeaturesSection'
import HowItWorksSection from './HowItWorksSection'
import WorkerSection from './WorkerSection'
import Testimonials from './Testimonials'
import Pricing from './Pricing'
import FAQSection from './FAQSection'

const LandingPage = () => {
  return (
    <div className="landing-page min-h-screen bg-landing-bg text-landing-ink">

      <Header />
      

      <main>
        {/* Hero */}
        <HeroSection />

        {/* Features */}
        <FeaturesSection />

        {/* How it works */}
        <HowItWorksSection />

        {/* Worker / Student split */}
        <WorkerSection />

        {/* Testimonials */}
        <Testimonials />

        {/* Pricing (reframed to match the real commission-based model) */}
        <Pricing />

        {/* FAQ */}
        <FAQSection />
      </main>

        <Footer />
      
    </div>
  )
}

export default LandingPage