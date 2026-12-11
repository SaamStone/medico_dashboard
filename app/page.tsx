import Header from '@/components/Header'
import Hero from '@/components/Hero'
import Overview from '@/components/Overview'
import HowItWorks from '@/components/HowItWorks'
import Features from '@/components/Features'
import Dashboard from '@/components/Dashboard'
import BloodProfiles from '@/components/BloodProfiles'
import FamilyHealth from '@/components/FamilyHealth'
import ConsentTools from '@/components/ConsentTools'
import Testimonials from '@/components/Testimonials'
import Pricing from '@/components/Pricing'
import FAQ from '@/components/FAQ'
import FinalCTA from '@/components/FinalCTA'
import Footer from '@/components/Footer'
import ScrollReveal from '@/components/ScrollReveal'

export default function Home() {
  return (
    <>
      <Header />
      <main>
        <Hero />
        <Overview />
        <HowItWorks />
        <Features />
        <Dashboard />
        <BloodProfiles />
        <FamilyHealth />
        <ConsentTools />
        <Testimonials />
        <Pricing />
        <FAQ />
        <FinalCTA />
      </main>
      <Footer />
      <ScrollReveal />
    </>
  )
}
