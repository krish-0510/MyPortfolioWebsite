import React from 'react';
import Hero from './components/Hero';
import ProfessionalSummary from './components/ProfessionalSummary';
import TechnicalShowcase from './components/TechnicalShowcase';
import Projects from './components/Projects';
import Contact from './components/Contact';
import Footer from './components/Footer';
import ScrollToTop from './components/ScrollToTop';

function App() {
  return (
    <div className="min-h-screen bg-gray-900">
      <Hero />
      <ProfessionalSummary />
      <TechnicalShowcase />
      <Projects />
      <Contact />
      <Footer />
      <ScrollToTop />
    </div>
  );
}

export default App;