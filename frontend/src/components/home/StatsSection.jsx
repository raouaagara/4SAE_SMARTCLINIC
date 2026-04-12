import React from 'react';
import CountUp from 'react-countup';
import { motion } from 'framer-motion';
import { useInView } from 'react-intersection-observer';

const stats = [
  { id: 1, value: 1000, suffix: '+', label: 'Patients Served' },
  { id: 2, value: 250, suffix: '+', label: 'Emergencies Handled' },
  { id: 3, value: 50, suffix: '+', label: 'Active Doctors' },
  { id: 4, value: 24, suffix: '/7', label: 'Support Availability' }
];

const StatsSection = () => {
  const { ref, inView } = useInView({
    triggerOnce: true,
    threshold: 0.3,
  });

  return (
    <section 
      ref={ref} 
      className="section-padding" 
      style={{ 
        backgroundColor: 'var(--primary-blue)', 
        color: 'white', 
        textAlign: 'center' 
      }}
    >
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '32px' }}>
        {stats.map((stat) => (
          <motion.div 
            key={stat.id}
            initial={{ opacity: 0, scale: 0.8 }}
            animate={inView ? { opacity: 1, scale: 1 } : {}}
            transition={{ duration: 0.6 }}
          >
            <div style={{ fontSize: '3.5rem', fontWeight: 800, marginBottom: '8px', color: 'var(--secondary-blue)' }}>
              {inView ? <CountUp end={stat.value} duration={2.5} /> : '0'}
              {stat.suffix}
            </div>
            <div style={{ fontSize: '1.2rem', fontWeight: 500, opacity: 0.9 }}>
              {stat.label}
            </div>
          </motion.div>
        ))}
      </div>
    </section>
  );
};

export default StatsSection;
