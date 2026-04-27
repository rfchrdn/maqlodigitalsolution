import React, { useState, useEffect } from 'react';
import { auth, db } from '../lib/firebase';
import { signInWithEmailAndPassword, signOut, onAuthStateChanged } from 'firebase/auth';
import { collection, addDoc, getDocs, deleteDoc, doc, updateDoc, query, orderBy, serverTimestamp } from 'firebase/firestore';
import { Project } from '../types';
import { Plus, Trash2, Edit, LogOut, ExternalLink, Github, Loader2 } from 'lucide-react';

export default function AdminPage() {
  const [user, setUser] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [projects, setProjects] = useState<Project[]>([]);
  const [isEditing, setIsEditing] = useState<string | null>(null);
  const [formData, setFormData] = useState({
    title: '',
    category: '',
    description: '',
    imageUrl: '',
    link: '',
    github: ''
  });

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (u) => {
      setUser(u);
      setLoading(false);
      if (u) fetchProjects();
    });
    return () => unsubscribe();
  }, []);

  const fetchProjects = async () => {
    try {
      const q = query(collection(db, 'projects'), orderBy('createdAt', 'desc'));
      const querySnapshot = await getDocs(q);
      const data = querySnapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as Project));
      setProjects(data);
    } catch (err) {
      console.error("Error fetching projects:", err);
    }
  };

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    try {
      // Note: Default credentials as per request. In real apps, don't hardcode or use simple ones.
      // We assume user 'admin' has email 'admin@maqlo.com' for Firebase.
      // The user requested username 'admin', but Firebase uses emails.
      await signInWithEmailAndPassword(auth, `${username}@maqlo.com`, password);
    } catch (err: any) {
      setError('Invalid credentials. Hint: use admin/P4ssword (admin@maqlo.com)');
    }
  };

  const handleLogout = () => signOut(auth);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const projectData = {
        ...formData,
        createdAt: serverTimestamp()
      };

      if (isEditing) {
        await updateDoc(doc(db, 'projects', isEditing), projectData);
      } else {
        await addDoc(collection(db, 'projects'), projectData);
      }

      setFormData({ title: '', category: '', description: '', imageUrl: '', link: '', github: '' });
      setIsEditing(null);
      fetchProjects();
    } catch (err) {
      console.error("Error saving project:", err);
    }
  };

  const handleDelete = async (id: string) => {
    if (window.confirm('Are you sure you want to delete this project?')) {
      try {
        await deleteDoc(doc(db, 'projects', id));
        fetchProjects();
      } catch (err) {
        console.error("Error deleting project:", err);
      }
    }
  };

  const handleEdit = (project: Project) => {
    setIsEditing(project.id);
    setFormData({
      title: project.title,
      category: project.category,
      description: project.description,
      imageUrl: project.imageUrl,
      link: project.link || '',
      github: project.github || ''
    });
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-brand-primary flex items-center justify-center">
        <Loader2 className="animate-spin text-accent" size={48} />
      </div>
    );
  }

  if (!user) {
    return (
      <div className="min-h-screen bg-brand-primary flex items-center justify-center p-6">
        <div className="w-full max-w-md glass p-10 space-y-8 bg-brand-primary border border-white/10">
          <div className="text-center">
            <h1 className="text-3xl font-bold tracking-tighter uppercase">Admin <span className="text-accent">Login</span></h1>
            <p className="text-white/40 text-xs mt-2 uppercase tracking-widest leading-relaxed">Maqlo Digital Content Management</p>
          </div>
          
          <form onSubmit={handleLogin} className="space-y-6">
            <div className="space-y-2">
              <label className="text-[10px] uppercase tracking-widest text-white/40 font-bold">Username</label>
              <input 
                type="text" 
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                className="w-full p-4 bg-white/5 border border-white/10 focus:border-accent outline-none transition-all text-sm"
                placeholder="admin"
              />
            </div>
            <div className="space-y-2">
              <label className="text-[10px] uppercase tracking-widest text-white/40 font-bold">Password</label>
              <input 
                type="password" 
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full p-4 bg-white/5 border border-white/10 focus:border-accent outline-none transition-all text-sm"
                placeholder="••••••••"
              />
            </div>
            {error && <p className="text-red-500 text-[10px] uppercase tracking-widest">{error}</p>}
            <button className="w-full py-4 bg-accent text-white font-bold uppercase tracking-widest text-xs hover:bg-white hover:text-black transition-all duration-300">
              Access Dashboard
            </button>
          </form>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-brand-primary pt-32 pb-24 px-6 md:px-12">
      <div className="max-w-7xl mx-auto">
        <div className="flex flex-col md:flex-row justify-between items-start md:items-end mb-12 border-b border-white/10 pb-12 gap-8">
          <div>
            <span className="text-[10px] uppercase tracking-[0.4em] text-accent font-bold">CMS Dashboard</span>
            <h1 className="text-4xl md:text-5xl font-bold tracking-tighter uppercase mt-2">Manage <span className="text-accent-light">Portfolio</span></h1>
          </div>
          <button 
            onClick={handleLogout}
            className="flex items-center gap-3 px-6 py-3 border border-white/10 text-[10px] uppercase tracking-widest font-bold hover:border-red-500 hover:text-red-500 transition-all"
          >
            <LogOut size={16} /> Logout
          </button>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12">
          {/* Form */}
          <div className="lg:col-span-5">
            <div className="glass p-8 bg-brand-primary border border-white/10 sticky top-32">
              <h2 className="text-xl font-bold uppercase tracking-tight mb-8">
                {isEditing ? 'Edit Project' : 'Add New Project'}
              </h2>
              <form onSubmit={handleSubmit} className="space-y-6">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div className="space-y-2">
                    <label className="text-[10px] uppercase tracking-widest text-white/40">Title</label>
                    <input 
                      required
                      value={formData.title}
                      onChange={(e) => setFormData({...formData, title: e.target.value})}
                      className="w-full p-3 bg-white/5 border border-white/10 outline-none focus:border-accent text-sm"
                    />
                  </div>
                  <div className="space-y-2">
                    <label className="text-[10px] uppercase tracking-widest text-white/40">Category</label>
                    <input 
                      required
                      value={formData.category}
                      onChange={(e) => setFormData({...formData, category: e.target.value})}
                      className="w-full p-3 bg-white/5 border border-white/10 outline-none focus:border-accent text-sm"
                    />
                  </div>
                </div>
                <div className="space-y-2">
                  <label className="text-[10px] uppercase tracking-widest text-white/40">Description</label>
                  <textarea 
                    required
                    value={formData.description}
                    onChange={(e) => setFormData({...formData, description: e.target.value})}
                    className="w-full p-3 bg-white/5 border border-white/10 outline-none focus:border-accent text-sm h-24 resize-none"
                  />
                </div>
                <div className="space-y-2">
                  <label className="text-[10px] uppercase tracking-widest text-white/40">Image URL</label>
                  <input 
                    required
                    value={formData.imageUrl}
                    onChange={(e) => setFormData({...formData, imageUrl: e.target.value})}
                    className="w-full p-3 bg-white/5 border border-white/10 outline-none focus:border-accent text-sm"
                    placeholder="https://..."
                  />
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div className="space-y-2">
                    <label className="text-[10px] uppercase tracking-widest text-white/40">Live Demo Link</label>
                    <input 
                      value={formData.link}
                      onChange={(e) => setFormData({...formData, link: e.target.value})}
                      className="w-full p-3 bg-white/5 border border-white/10 outline-none focus:border-accent text-sm"
                      placeholder="Optional"
                    />
                  </div>
                  <div className="space-y-2">
                    <label className="text-[10px] uppercase tracking-widest text-white/40">GitHub Link</label>
                    <input 
                      value={formData.github}
                      onChange={(e) => setFormData({...formData, github: e.target.value})}
                      className="w-full p-3 bg-white/5 border border-white/10 outline-none focus:border-accent text-sm"
                      placeholder="Optional"
                    />
                  </div>
                </div>
                <div className="flex gap-4 pt-4">
                  <button className="flex-1 py-4 bg-accent text-white font-bold uppercase tracking-widest text-xs flex items-center justify-center gap-2 hover:bg-white hover:text-black transition-all">
                    <Plus size={16} /> {isEditing ? 'Update Project' : 'Publish Project'}
                  </button>
                  {isEditing && (
                    <button 
                      type="button"
                      onClick={() => setIsEditing(null)}
                      className="px-6 py-4 border border-white/10 text-[10px] uppercase tracking-widest font-bold hover:bg-white/10 transition-all"
                    >
                      Cancel
                    </button>
                  )}
                </div>
              </form>
            </div>
          </div>

          {/* List */}
          <div className="lg:col-span-7">
            <div className="grid grid-cols-1 gap-6">
              {projects.length === 0 ? (
                <div className="text-center py-20 bg-white/5 border border-white/10">
                  <p className="text-white/30 uppercase tracking-[0.3em] font-light">No projects uploaded yet</p>
                </div>
              ) : (
                projects.map((project) => (
                  <div key={project.id} className="group glass p-6 flex flex-col md:flex-row gap-8 items-start border border-white/10 hover:border-accent/40 lg:transition-all">
                    <div className="w-full md:w-48 aspect-video md:aspect-square flex-shrink-0 overflow-hidden relative">
                      <img src={project.imageUrl} alt={project.title} className="w-full h-full object-cover grayscale opacity-60 group-hover:grayscale-0 group-hover:opacity-100 transition-all duration-700" />
                      <div className="absolute inset-0 bg-accent/20 opacity-0 group-hover:opacity-100 transition-opacity" />
                    </div>
                    <div className="flex-1 space-y-4">
                      <div>
                        <span className="text-[10px] uppercase tracking-widest text-accent font-bold">{project.category}</span>
                        <h3 className="text-2xl font-bold uppercase tracking-tighter mt-1">{project.title}</h3>
                        <p className="text-white/40 text-sm mt-2 font-light line-clamp-2">{project.description}</p>
                      </div>
                      <div className="flex flex-wrap gap-4 pt-2">
                        {project.link && <a href={project.link} target="_blank" className="text-white/60 hover:text-white transition-colors"><ExternalLink size={18} /></a>}
                        {project.github && <a href={project.github} target="_blank" className="text-white/60 hover:text-white transition-colors"><Github size={18} /></a>}
                      </div>
                    </div>
                    <div className="flex md:flex-col gap-3 w-full md:w-auto">
                      <button 
                        onClick={() => handleEdit(project)}
                        className="flex-1 md:flex-none p-3 border border-white/10 text-white/40 hover:text-white hover:border-white transition-all"
                      >
                        <Edit size={18} />
                      </button>
                      <button 
                        onClick={() => handleDelete(project.id)}
                        className="flex-1 md:flex-none p-3 border border-white/10 text-white/40 hover:text-red-500 hover:border-red-500 transition-all"
                      >
                        <Trash2 size={18} />
                      </button>
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
