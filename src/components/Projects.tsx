import { useEffect, useState } from 'react';
import { motion } from 'motion/react';
import { Project } from '../types';
import { ArrowUpRight, Loader2 } from 'lucide-react';
import { collection, getDocs, query, orderBy } from 'firebase/firestore';
import { db } from '../lib/firebase';

export default function Projects() {
  const [projects, setProjects] = useState<Project[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchProjects = async () => {
      try {
        const q = query(collection(db, 'projects'), orderBy('createdAt', 'desc'));
        const querySnapshot = await getDocs(q);
        const data = querySnapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as Project));
        setProjects(data);
      } catch (err) {
        console.error("Error fetching projects:", err);
      } finally {
        setLoading(false);
      }
    };
    fetchProjects();
  }, []);

  if (loading) {
    return (
      <section id="projects" className="py-24 flex items-center justify-center min-h-[400px]">
        <Loader2 className="animate-spin text-accent" size={32} />
      </section>
    );
  }

  if (projects.length === 0) {
    return null; // Don't show technical showcase if empty or you can show a placeholder
  }

  return (
    <section id="projects" className="py-24">
      <div className="max-w-7xl mx-auto px-6 md:px-12">
        <div className="flex flex-col md:flex-row justify-between items-end mb-16 border-b border-white/10 pb-12">
          <div>
            <h2 className="text-4xl md:text-5xl font-bold tracking-tighter uppercase mb-4">
              Selected <span className="text-accent">Work</span>
            </h2>
            <p className="text-white/40 max-w-sm font-light">
              Designing interfaces that bridge the gap between human and machine.
            </p>
          </div>
          <div className="text-[10px] uppercase tracking-[0.4em] font-bold text-white/30 hidden md:block">
            / Engineering Showcase
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-2 xl:grid-cols-3 gap-[1px] bg-white/10 border border-white/10">
          {projects.map((project, i) => (
            <motion.div
              key={project.id}
              initial={{ opacity: 0 }}
              whileInView={{ opacity: 1 }}
              viewport={{ once: true }}
              transition={{ delay: i * 0.1 }}
              className="group relative bg-brand-primary aspect-video sm:aspect-[4/3] overflow-hidden flex flex-col justify-between p-6 md:p-8"
            >
              <div className="absolute inset-0 z-0 overflow-hidden">
                <img 
                  src={project.imageUrl} 
                  alt={project.title} 
                  className="w-full h-full object-cover opacity-30 sm:opacity-20 grayscale group-hover:grayscale-0 group-hover:scale-110 group-hover:opacity-40 transition-all duration-700"
                />
                <div className="absolute inset-0 bg-accent/10 sm:bg-accent/20 opacity-40 sm:opacity-0 group-hover:opacity-100 transition-opacity" />
              </div>

              <div className="relative z-10">
                <span className="text-[10px] uppercase tracking-[0.3em] text-accent font-bold mb-2 block">
                  0{i + 1} / {project.category}
                </span>
                <h3 className="text-xl md:text-2xl font-bold uppercase tracking-tight group-hover:text-white transition-colors">
                  {project.title}
                </h3>
              </div>
              
              <div className="relative z-10 flex justify-between items-end opacity-100 sm:opacity-0 group-hover:opacity-100 transform translate-y-0 sm:translate-y-4 group-hover:translate-y-0 transition-all duration-500">
                <span className="text-xs md:text-sm text-white/60 font-light max-w-[70%]">
                  {project.description}
                </span>
                <div className="w-8 h-8 md:w-10 md:h-10 border border-white/20 flex items-center justify-center text-white group-hover:bg-accent group-hover:border-accent transition-all">
                  <ArrowUpRight size={16} md:size={18} />
                </div>
              </div>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}
