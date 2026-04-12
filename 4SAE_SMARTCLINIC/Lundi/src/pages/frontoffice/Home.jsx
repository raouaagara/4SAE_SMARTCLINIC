import React from 'react';
import HeroSection from '../../components/home/HeroSection';
import AboutSection from '../../components/home/AboutSection';
import ServicesSection from '../../components/home/ServicesSection';
import StatsSection from '../../components/home/StatsSection';
import WhyChooseUsSection from '../../components/home/WhyChooseUsSection';
import HowItWorksSection from '../../components/home/HowItWorksSection';
import TestimonialsSection from '../../components/home/TestimonialsSection';
import ContactSection from '../../components/home/ContactSection';

const Home = () => {
  return (
    <div>
      <HeroSection />
      <AboutSection />
      <ServicesSection />
      <StatsSection />
      <WhyChooseUsSection />
      <HowItWorksSection />
      <TestimonialsSection />
      <ContactSection />
    </div>
  );
};

export default Home;
