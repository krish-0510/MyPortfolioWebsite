import { motion } from 'framer-motion';
import { useInView } from 'react-intersection-observer';
import { 
  Code2, 
  Database, 
  Globe, 
  Layout, 
  Server, 
  Settings,
  Terminal,
  TestTube,
  Laptop,
  Cloud,
  Cpu,
  Shield,
  Search
} from 'lucide-react';

const TechnicalShowcase = () => {
  const [ref, inView] = useInView({
    threshold: 0.1,
    triggerOnce: true,
  });

  const skillCategories = [
    {
      title: 'Programming Languages',
      icon: Code2,
      skills: [
        { name: 'C++', icon: Code2 },
        { name: 'Java', icon: Code2 },
        { name: 'JavaScript', icon: Code2 },
        { name: 'Python', icon: Code2 },
        { name: 'HTML/CSS', icon: Layout },
        { name: 'TypeScript', icon: Code2 },
      ]
    },
    {
      title: 'Development Stack',
      icon: Layout,
      skills: [
        { name: 'React.js', icon: Layout },
        { name: 'Node.js', icon: Server },
        { name: 'Express.js', icon: Server },
        { name: 'MongoDB', icon: Database },
        { name: 'MySQL', icon: Database },
        { name: 'REST APIs', icon: Globe },
      ]
    },
    {
      title: 'Competitive Programming',
      icon: TestTube,
      skills: [
        { name: 'LeetCode 1700', icon: Code2 },
        { name: 'CodeChef 1600', icon: Code2 },
        { name: 'GFG 1800', icon: Code2 },
        { name: 'DSA', icon: Code2 },
        { name: 'Problem Solving', icon: Search },
        { name: 'Algorithms', icon: Settings },
      ]
    },
    {
      title: 'Tools & Technologies',
      icon: Settings,
      skills: [
        { name: 'Git', icon: Code2 },
        { name: 'GitHub', icon: Code2 },
        { name: 'VS Code', icon: Code2 },
        { name: 'Bootstrap', icon: Layout },
        { name: 'Socket.IO', icon: Globe },
        { name: 'Postman', icon: TestTube },
      ]
    }
  ];

  return (
    <section className="py-20 bg-gray-800 text-white" id="skills" ref={ref}>
      <div className="max-w-6xl mx-auto px-4">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={inView ? { opacity: 1, y: 0 } : {}}
          transition={{ duration: 0.6 }}
          className="text-center mb-16"
        >
          <h2 className="text-3xl md:text-4xl font-bold mb-6">Technical Expertise</h2>
          <p className="text-lg text-gray-300 max-w-3xl mx-auto">
            A comprehensive overview of my technical skills and proficiencies across various domains of software development.
          </p>
        </motion.div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
          {skillCategories.map((category, categoryIndex) => (
            <motion.div
              key={category.title}
              initial={{ opacity: 0, y: 20 }}
              animate={inView ? { opacity: 1, y: 0 } : {}}
              transition={{ duration: 0.6, delay: categoryIndex * 0.1 }}
              className="bg-gray-900/50 rounded-xl p-6 backdrop-blur-sm hover:shadow-xl transition-shadow"
            >
              <div className="flex items-center mb-6">
                <div className="bg-blue-500/10 p-3 rounded-lg mr-4">
                  <category.icon className="w-6 h-6 text-blue-400" />
                </div>
                <h3 className="text-xl font-semibold">{category.title}</h3>
              </div>
              
              <div className="grid grid-cols-2 gap-4">
                {category.skills.map((skill, skillIndex) => (
                  <motion.div
                    key={skill.name}
                    initial={{ opacity: 0, x: -20 }}
                    animate={inView ? { opacity: 1, x: 0 } : {}}
                    transition={{ duration: 0.6, delay: categoryIndex * 0.1 + skillIndex * 0.1 }}
                    className="group"
                  >
                    <div className="flex items-center gap-3 p-3 rounded-lg bg-gray-800/50 hover:bg-blue-500/10 transition-colors">
                      <skill.icon className="w-4 h-4 text-blue-400" />
                      <span className="text-gray-300 group-hover:text-white transition-colors">
                        {skill.name}
                      </span>
                    </div>
                  </motion.div>
                ))}
              </div>
            </motion.div>
          ))}
        </div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={inView ? { opacity: 1, y: 0 } : {}}
          transition={{ duration: 0.6, delay: 0.4 }}
          className="mt-16 text-center"
        >
          <a
            href="/resume.pdf"
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-2 px-8 py-3 bg-blue-500 hover:bg-blue-600 rounded-lg font-semibold transition-colors"
          >
            <Laptop size={20} />
            View Full Resume
          </a>
        </motion.div>
      </div>
    </section>
  );
};

export default TechnicalShowcase;