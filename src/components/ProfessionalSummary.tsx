import { motion } from 'framer-motion';
import { useInView } from 'react-intersection-observer';
import { Award, Code, Users, Zap } from 'lucide-react';

const ProfessionalSummary = () => {
  const [ref, inView] = useInView({
    threshold: 0.2,
    triggerOnce: true,
  });

  const stats = [
    { icon: Code, value: '2+', label: 'Years Teaching' },
    { icon: Users, value: '40+', label: 'Students Mentored' },
    { icon: Zap, value: '3+', label: 'Major Projects' },
    { icon: Award, value: '1', label: 'SIH Finalist' },
  ];

  const timelineEvents = [
    {
      year: '2023',
      title: 'Computer Instructor',
      company: 'Jack Computer, Chandkheda',
      description: 'Taught and mentored over 40 students on C, C++, DSA, Java, Python, and MERN Stack',
    },
    {
      year: '2022',
      title: 'Engineering Student',
      company: 'Government Engineering College, Gandhinagar',
      description: 'Pursuing engineering degree with 9 GPA',
    },
    {
      year: '2020',
      title: '10th GSEB',
      company: 'Sakar English School',
      description: 'Achieved 99.91 PR in 10th standard board exams',
    },
  ];

  return (
    <section className="py-24 bg-gradient-to-b from-gray-900 to-gray-800 text-white relative" ref={ref}>
      {/* Decorative elements */}
      <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-blue-500 via-purple-500 to-pink-500 opacity-80"></div>
      <div className="absolute top-40 right-10 w-72 h-72 bg-blue-500/5 rounded-full blur-3xl"></div>
      <div className="absolute bottom-40 left-10 w-80 h-80 bg-purple-500/5 rounded-full blur-3xl"></div>

      <div className="max-w-6xl mx-auto px-4 sm:px-6">
        {/* Summary Text */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={inView ? { opacity: 1, y: 0 } : {}}
          transition={{ duration: 0.6 }}
          className="text-center mb-16"
        >
          <h2 className="text-4xl md:text-5xl font-bold mb-6 bg-gradient-to-r from-blue-400 to-purple-500 bg-clip-text text-transparent">Professional Summary</h2>
          <p className="text-lg text-gray-300 max-w-3xl mx-auto leading-relaxed px-4">
            Passionate full-stack developer with over 5 years of experience crafting elegant solutions
            to complex problems. Specialized in building scalable web applications using modern
            technologies and best practices. Committed to creating exceptional user experiences
            through clean, efficient code and intuitive design.
          </p>
        </motion.div>

        {/* Stats Grid */}
        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          animate={inView ? { opacity: 1, y: 0 } : {}}
          transition={{ duration: 0.6 }}
          className="grid grid-cols-2 md:grid-cols-4 gap-4 md:gap-8 mb-20"
        >
          {stats.map(({ icon: Icon, value, label }, index) => (
            <motion.div
              key={label}
              initial={{ opacity: 0, y: 20 }}
              animate={inView ? { opacity: 1, y: 0 } : {}}
              transition={{ duration: 0.6, delay: index * 0.1 }}
              whileHover={{ y: -5 }}
              className="bg-gray-800/50 backdrop-blur-sm rounded-xl p-4 md:p-6 border border-gray-700/50 hover:border-blue-500/50 transition-all duration-300 hover:shadow-blue-500/10 hover:shadow-lg text-center"
            >
              <div className="bg-gradient-to-br from-blue-500 to-purple-600 p-3 rounded-lg w-12 h-12 md:w-16 md:h-16 mx-auto mb-4 flex items-center justify-center shadow-md shadow-blue-500/20">
                <Icon size={24} className="text-white" />
              </div>
              <motion.span
                initial={{ opacity: 0 }}
                animate={inView ? { opacity: 1 } : {}}
                transition={{ duration: 0.6, delay: 0.2 + index * 0.1 }}
                className="block text-2xl md:text-3xl font-bold bg-gradient-to-r from-blue-400 to-purple-500 bg-clip-text text-transparent mb-2"
              >
                {value}
              </motion.span>
              <span className="text-gray-300 text-sm md:text-base">{label}</span>
            </motion.div>
          ))}
        </motion.div>

        {/* Timeline */}
        <motion.div 
          initial={{ opacity: 0 }}
          animate={inView ? { opacity: 1 } : {}}
          transition={{ duration: 0.6 }}
          className="relative"
        >
          {/* Timeline line */}
          <div className="absolute left-0 md:left-1/2 transform md:-translate-x-1/2 h-full w-px bg-gradient-to-b from-blue-500 to-purple-500 hidden sm:block" />
          
          {timelineEvents.map((event, index) => (
            <motion.div
              key={event.year}
              initial={{ opacity: 0, x: index % 2 === 0 ? -50 : 50 }}
              animate={inView ? { opacity: 1, x: 0 } : {}}
              transition={{ duration: 0.6, delay: index * 0.2 }}
              className="mb-12 relative"
            >
              {/* Timeline dot - visible on all devices */}
              <div className={`
                absolute w-4 h-4 rounded-full border-4 border-gray-900
                left-0 sm:left-1/2 transform sm:-translate-x-1/2 top-6
                bg-gradient-to-br from-blue-500 to-purple-500
                hidden sm:block
              `} />
              
              <div className="sm:grid sm:grid-cols-2 sm:gap-8">
                {/* Left column for even index, empty for odd index */}
                <div className={`
                  ${index % 2 === 0 ? 'sm:block' : 'hidden sm:block'}
                  ${index % 2 === 0 ? 'sm:pr-12' : 'sm:pr-0'}
                `}>
                  {index % 2 === 0 && (
                    <div className="bg-gray-800/50 backdrop-blur-sm rounded-xl p-6 border border-gray-700/50 hover:border-blue-500/50 transition-all duration-300 hover:shadow-blue-500/10 hover:shadow-lg sm:text-right mb-6 sm:mb-0">
                      <span className="bg-gradient-to-r from-blue-400 to-purple-500 bg-clip-text text-transparent font-bold text-xl mb-2 block">{event.year}</span>
                      <h3 className="text-xl font-semibold mb-2">{event.title}</h3>
                      <p className="text-gray-400 mb-1">{event.company}</p>
                      <p className="text-gray-300">{event.description}</p>
                    </div>
                  )}
                </div>
                
                {/* Right column for odd index, empty for even index */}
                <div className={`
                  ${index % 2 === 1 ? 'sm:block' : 'hidden sm:block'}
                  ${index % 2 === 1 ? 'sm:pl-12' : 'sm:pl-0'}
                `}>
                  {index % 2 === 1 && (
                    <div className="bg-gray-800/50 backdrop-blur-sm rounded-xl p-6 border border-gray-700/50 hover:border-blue-500/50 transition-all duration-300 hover:shadow-blue-500/10 hover:shadow-lg mb-6 sm:mb-0">
                      <span className="bg-gradient-to-r from-blue-400 to-purple-500 bg-clip-text text-transparent font-bold text-xl mb-2 block">{event.year}</span>
                      <h3 className="text-xl font-semibold mb-2">{event.title}</h3>
                      <p className="text-gray-400 mb-1">{event.company}</p>
                      <p className="text-gray-300">{event.description}</p>
                    </div>
                  )}
                </div>
                
                {/* For mobile only: Show the content in a single column regardless of even/odd index */}
                <div className="sm:hidden">
                  <div className="bg-gray-800/50 backdrop-blur-sm rounded-xl p-6 border border-gray-700/50 hover:border-blue-500/50 transition-all duration-300 hover:shadow-blue-500/10 hover:shadow-lg ml-6 relative">
                    {/* Mobile timeline dot */}
                    <div className="absolute w-3 h-3 rounded-full bg-gradient-to-br from-blue-500 to-purple-500 left-[-24px] top-8"></div>
                    <span className="bg-gradient-to-r from-blue-400 to-purple-500 bg-clip-text text-transparent font-bold text-xl mb-2 block">{event.year}</span>
                    <h3 className="text-xl font-semibold mb-2">{event.title}</h3>
                    <p className="text-gray-400 mb-1">{event.company}</p>
                    <p className="text-gray-300">{event.description}</p>
                  </div>
                </div>
              </div>
            </motion.div>
          ))}
        </motion.div>
      </div>
    </section>
  );
};

export default ProfessionalSummary;