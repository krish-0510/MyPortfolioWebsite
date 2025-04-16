// import React from 'react';
import Hero from './components/Hero';
import Navbar from './components/Navbar';
import ProfessionalSummary from './components/ProfessionalSummary';
import TechnicalShowcase from './components/TechnicalShowcase';
import Projects from './components/Projects';
import Contact from './components/Contact';
import Footer from './components/Footer';
import ScrollToTop from './components/ScrollToTop';

function App() {
  return (
    <div className="min-h-screen bg-gray-900">
      <Navbar />
      <div id="home">
        <Hero />
      </div>
      <div id="about">
        <ProfessionalSummary />
      </div>
      <div id="skills">
        <TechnicalShowcase />
      </div>
      <div id="projects">
        <Projects />
      </div>
      <div id="contact">
        <Contact />
      </div>
      <Footer />
      <ScrollToTop />
    </div>
  );
}

export default App;