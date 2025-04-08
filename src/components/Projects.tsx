import { motion } from 'framer-motion';
import { useInView } from 'react-intersection-observer';
import { ExternalLink, Github } from 'lucide-react';

const Projects = () => {
  const [ref, inView] = useInView({
    threshold: 0.1,
    triggerOnce: true,
  });

  const projects = [
    {
      title: 'Uber Clone',
      description: 'A full-featured Uber clone implementing real-time tracking with SocketIO and integrated map services for ride-sharing functionality.',
      image: 'https://images.unsplash.com/photo-1549990206-9fe9d5d4d285?auto=format&fit=crop&q=80',
      tags: ['React', 'Node.js', 'MongoDB', 'SocketIO', 'Maps API'],
      links: {
        github: 'https://github.com/krish-0510/uber-clone',
        live: 'https://uberclonebykrish.onrender.com/'
      }
    },
    {
      title: 'Desi Chat',
      description: 'Real-time chat application built with MERN stack and SocketIO, featuring instant messaging and user authentication.',
      image: 'https://images.unsplash.com/photo-1611606063065-ee7946f0787a?auto=format&fit=crop&q=80',
      tags: ['React', 'Node.js', 'MongoDB', 'SocketIO'],
      links: {
        github: 'https://github.com/krish-0510/desi-chat',
        live: 'https://desichat.onrender.com/'
      }
    },
    {
      title: 'Smart Shala',
      description: 'SIH 2024 Grand Finalist project focused on revolutionizing online classroom management with AI integration. Streamlines digital learning experience.',
      image: 'https://images.unsplash.com/photo-1501504905252-473c47e087f8?auto=format&fit=crop&q=80',
      tags: ['React', 'Node.js', 'MongoDB', 'AI/ML', 'EdTech'],
      links: {
        github: 'https://github.com/krish-0510/Smart-Shala',
        live: '#'
      }
    }
  ];

  return (
    <section className="py-20 bg-gray-900 text-white" ref={ref}>
      <div className="max-w-6xl mx-auto px-4">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={inView ? { opacity: 1, y: 0 } : {}}
          transition={{ duration: 0.6 }}
          className="text-center mb-16"
        >
          <h2 className="text-3xl md:text-4xl font-bold mb-6">Featured Projects</h2>
          <p className="text-lg text-gray-300 max-w-3xl mx-auto">
            A selection of my recent work showcasing various technologies and problem-solving approaches.
          </p>
        </motion.div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          {projects.map((project, index) => (
            <motion.div
              key={project.title}
              initial={{ opacity: 0, y: 20 }}
              animate={inView ? { opacity: 1, y: 0 } : {}}
              transition={{ duration: 0.6, delay: index * 0.1 }}
              className="bg-gray-800 rounded-lg overflow-hidden group"
            >
              <div className="relative overflow-hidden aspect-video">
                <img
                  src={project.image}
                  alt={project.title}
                  className="w-full h-full object-cover transform group-hover:scale-110 transition-transform duration-500"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-gray-900 via-gray-900/20 to-transparent opacity-60" />
              </div>
              
              <div className="p-6">
                <h3 className="text-xl font-semibold mb-3">{project.title}</h3>
                <p className="text-gray-400 mb-4">{project.description}</p>
                
                <div className="flex flex-wrap gap-2 mb-4">
                  {project.tags.map(tag => (
                    <span
                      key={tag}
                      className="px-3 py-1 bg-blue-500/10 text-blue-400 rounded-full text-sm"
                    >
                      {tag}
                    </span>
                  ))}
                </div>

                <div className="flex gap-4">
                  <a
                    href={project.links.github}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex items-center gap-2 text-gray-400 hover:text-white transition-colors"
                  >
                    <Github size={18} />
                    <span>Code</span>
                  </a>
                  <a
                    href={project.links.live}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex items-center gap-2 text-gray-400 hover:text-white transition-colors"
                  >
                    <ExternalLink size={18} />
                    <span>Live Demo</span>
                  </a>
                </div>
              </div>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
};

export default Projects;