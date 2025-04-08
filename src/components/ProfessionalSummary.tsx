import { motion } from 'framer-motion';
import { useInView } from 'react-intersection-observer';
import { Award, Code, Users, Zap } from 'lucide-react';

const ProfessionalSummary = () => {
  const [ref, inView] = useInView({
    threshold: 0.2,
    triggerOnce: true,
  });

  const stats = [
    { icon: Code, value: '5+', label: 'Years of Experience' },
    { icon: Users, value: '50+', label: 'Clients Served' },
    { icon: Zap, value: '30+', label: 'Projects Completed' },
    { icon: Award, value: '15+', label: 'Industry Awards' },
  ];

  const timelineEvents = [
    {
      year: '2023',
      title: 'Senior Full Stack Developer',
      company: 'Tech Innovators Inc.',
      description: 'Led development of enterprise-scale applications using React and Node.js',
    },
    {
      year: '2021',
      title: 'Full Stack Developer',
      company: 'Digital Solutions Ltd.',
      description: 'Architected and implemented microservices-based applications',
    },
    {
      year: '2019',
      title: 'Frontend Developer',
      company: 'Creative Web Agency',
      description: 'Specialized in creating responsive and accessible web applications',
    },
  ];

  return (
    <section className="py-20 bg-gray-900 text-white" ref={ref}>
      <div className="max-w-6xl mx-auto px-4">
        {/* Summary Text */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={inView ? { opacity: 1, y: 0 } : {}}
          transition={{ duration: 0.6 }}
          className="text-center mb-16"
        >
          <h2 className="text-3xl md:text-4xl font-bold mb-6">Professional Summary</h2>
          <p className="text-lg text-gray-300 max-w-3xl mx-auto leading-relaxed">
            Passionate full-stack developer with over 5 years of experience crafting elegant solutions 
            to complex problems. Specialized in building scalable web applications using modern 
            technologies and best practices. Committed to creating exceptional user experiences 
            through clean, efficient code and intuitive design.
          </p>
        </motion.div>

        {/* Stats Grid */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-8 mb-20">
          {stats.map(({ icon: Icon, value, label }, index) => (
            <motion.div
              key={label}
              initial={{ opacity: 0, y: 20 }}
              animate={inView ? { opacity: 1, y: 0 } : {}}
              transition={{ duration: 0.6, delay: index * 0.1 }}
              className="text-center"
            >
              <div className="bg-blue-500/10 p-4 rounded-full w-16 h-16 mx-auto mb-4 flex items-center justify-center">
                <Icon size={24} className="text-blue-400" />
              </div>
              <motion.span
                initial={{ opacity: 0 }}
                animate={inView ? { opacity: 1 } : {}}
                transition={{ duration: 0.6, delay: 0.2 + index * 0.1 }}
                className="block text-3xl font-bold text-blue-400 mb-2"
              >
                {value}
              </motion.span>
              <span className="text-gray-400">{label}</span>
            </motion.div>
          ))}
        </div>

        {/* Timeline */}
        <div className="relative">
          <div className="absolute left-1/2 transform -translate-x-1/2 h-full w-px bg-gray-700" />
          {timelineEvents.map((event, index) => (
            <motion.div
              key={event.year}
              initial={{ opacity: 0, x: index % 2 === 0 ? -50 : 50 }}
              animate={inView ? { opacity: 1, x: 0 } : {}}
              transition={{ duration: 0.6, delay: index * 0.2 }}
              className={`relative grid grid-cols-1 md:grid-cols-2 gap-8 mb-12 ${
                index % 2 === 0 ? 'md:text-right' : 'md:flex-row-reverse'
              }`}
            >
              <div className={index % 2 === 0 ? 'md:pr-12' : 'md:pl-12 md:col-start-2'}>
                <span className="text-blue-400 font-bold text-xl mb-2 block">{event.year}</span>
                <h3 className="text-xl font-semibold mb-2">{event.title}</h3>
                <p className="text-gray-400 mb-1">{event.company}</p>
                <p className="text-gray-300">{event.description}</p>
              </div>
              <div
                className={`absolute left-1/2 transform -translate-x-1/2 w-4 h-4 bg-blue-500 rounded-full border-4 border-gray-900 ${
                  index % 2 === 0 ? 'md:top-0' : 'md:top-0'
                }`}
              />
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
};

export default ProfessionalSummary;