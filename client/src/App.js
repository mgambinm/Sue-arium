import React, { useState, useEffect } from 'react';
import axios from 'axios';

function App() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState(''); // <--- Nuevo
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [isRegistering, setIsRegistering] = useState(false);
  const [message, setMessage] = useState('');
  const [dreams, setDreams] = useState([]);
  
  const [title, setTitle] = useState('');
  const [content, setContent] = useState('');
  const [score, setScore] = useState(3);
  const [category, setCategory] = useState('NORMAL');
  const [selectedDream, setSelectedDream] = useState(null);

  const fetchDreams = async () => {
    try {
      const token = localStorage.getItem('token');
      if (!token) return;
      const response = await axios.get('http://localhost:3000/dreams', {
        headers: { Authorization: `Bearer ${token}` }
      });
      setDreams(Array.isArray(response.data) ? response.data : []);
    } catch (error) { console.error(error); }
  };

  useEffect(() => { if (isLoggedIn) fetchDreams(); }, [isLoggedIn]);

  const handleAuth = async (e) => {
    e.preventDefault();
    
    // Validación extra para el Registro
    if (isRegistering && password !== confirmPassword) {
      setMessage('Las contraseñas no coinciden ❌');
      return;
    }

    const endpoint = isRegistering ? 'register' : 'login';
    try {
      const response = await axios.post(`http://localhost:3000/${endpoint}`, { email, password });
      if (isRegistering) {
        setMessage('¡Cuenta creada! Ya puedes entrar ✅');
        setIsRegistering(false);
        setConfirmPassword('');
      } else {
        localStorage.setItem('token', response.data.token);
        setIsLoggedIn(true);
        setMessage('');
      }
    } catch (error) { 
      setMessage(isRegistering ? 'Error: El usuario ya existe ❌' : 'Credenciales incorrectas ❌'); 
    }
  };

  const handleSaveDream = async (e) => {
    e.preventDefault();
    try {
      const token = localStorage.getItem('token');
      await axios.post('http://localhost:3000/dreams', 
        { title, content, score: parseInt(score), category },
        { headers: { Authorization: `Bearer ${token}` } }
      );
      setTitle(''); setContent(''); setScore(3); setCategory('NORMAL');
      fetchDreams();
    } catch (error) { alert("Error al guardar"); }
  };

  const handleDeleteDream = async (e, id) => {
    e.stopPropagation();
    const token = localStorage.getItem('token');
    try {
      await axios.delete(`http://localhost:3000/dreams/${id}`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      fetchDreams();
    } catch (error) { console.error(error); }
  };

  if (isLoggedIn) {
    // ... (El código de la App logueada se mantiene igual que el anterior)
    return (
      <div className="min-h-screen bg-slate-900 text-white p-6 relative">
        <div className="max-w-5xl mx-auto">
          <div className="flex justify-between items-center mb-10 border-b border-white/10 pb-5 font-black italic text-indigo-500 text-3xl">
            SOÑARIUM
            <button onClick={() => { localStorage.removeItem('token'); setIsLoggedIn(false); }} className="text-xs text-slate-500 font-normal not-italic hover:text-white underline">Cerrar sesión</button>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-10">
            <div className="bg-slate-800/50 p-8 rounded-3xl border border-white/5 h-fit shadow-xl">
              <h2 className="text-xl font-bold mb-6 text-indigo-300">¿Qué soñaste anoche?</h2>
              <form onSubmit={handleSaveDream} className="space-y-4">
                <input className="w-full p-4 rounded-xl bg-slate-900 border border-slate-700" placeholder="Título..." value={title} onChange={(e) => setTitle(e.target.value)} required />
                <textarea className="w-full p-4 rounded-xl bg-slate-900 border border-slate-700 h-24" placeholder="Cuéntalo aquí..." value={content} onChange={(e) => setContent(e.target.value)} required />
                <div className="flex gap-4">
                  <select className="flex-1 p-3 rounded-xl bg-slate-900 border border-slate-700 text-sm" value={category} onChange={(e) => setCategory(e.target.value)}>
                    <option value="NORMAL">Normal ☁️</option>
                    <option value="PESADILLA">Pesadilla 💀</option>
                    <option value="LUCIDO">Lúcido 🌀</option>
                  </select>
                  <input type="number" min="1" max="5" className="w-20 p-3 rounded-xl bg-slate-900 border border-slate-700 text-center" value={score} onChange={(e) => setScore(e.target.value)} />
                </div>
                <button type="submit" className="w-full bg-indigo-600 hover:bg-indigo-500 py-4 rounded-xl font-bold transition-all">Guardar</button>
              </form>
            </div>
            <div className="space-y-4 overflow-y-auto max-h-[75vh] pr-2">
              <h2 className="text-xl font-bold text-slate-400 mb-4">Tus Memorias</h2>
              {dreams.map((d) => (
                <div key={d.id} onClick={() => setSelectedDream(d)} className="bg-slate-800/40 p-5 rounded-2xl border border-white/5 cursor-pointer hover:border-indigo-500/50 hover:bg-slate-800/60 transition-all relative group">
                  <button onClick={(e) => handleDeleteDream(e, d.id)} className="absolute top-4 right-4 text-slate-600 hover:text-red-400 opacity-0 group-hover:opacity-100 transition-opacity font-bold">✕</button>
                  <div className="flex items-center gap-2 mb-2">
                    <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-indigo-900/50 text-indigo-300">{d.category}</span>
                    <span className="text-xs text-yellow-500 font-bold">⭐ {d.score}/5</span>
                  </div>
                  <h3 className="font-bold text-white text-lg truncate">{d.title}</h3>
                  <p className="text-slate-400 text-sm mt-1 line-clamp-2 italic">"{d.content}"</p>
                </div>
              ))}
            </div>
          </div>
        </div>
        {selectedDream && (
          <div className="fixed inset-0 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4 z-50">
            <div className="bg-slate-800 border border-white/10 p-8 rounded-3xl max-w-2xl w-full shadow-2xl relative overflow-y-auto max-h-[90vh]">
              <button onClick={() => setSelectedDream(null)} className="absolute top-6 right-6 text-slate-400 hover:text-white text-2xl font-bold">✕</button>
              <h2 className="text-3xl font-black text-white mb-6">{selectedDream.title}</h2>
              <p className="text-slate-300 text-lg leading-relaxed italic">"{selectedDream.content}"</p>
            </div>
          </div>
        )}
      </div>
    );
  }

  // --- VISTA DE LOGIN / REGISTRO ---
  return (
    <div className="flex items-center justify-center min-h-screen bg-slate-950 px-4">
      {/* El contenedor cambia de color si es registro o login */}
      <div className={`p-10 rounded-[2.5rem] w-full max-w-md border transition-all duration-700 shadow-2xl ${
        isRegistering 
          ? 'bg-gradient-to-br from-indigo-900/30 to-slate-950 border-indigo-500/30' 
          : 'bg-white/5 border-white/10'
      }`}>
        
        {/* NOMBRE DE LA APP */}
        <h2 className="text-5xl font-black mb-2 tracking-tighter italic text-white drop-shadow-sm">
          SUEÑ<span className="text-indigo-500">ARIUM</span>
        </h2>
        
        {/* FRASE POÉTICA */}
        <p className="text-slate-400 text-sm mb-10 font-light italic leading-relaxed px-2">
          "Cada noche soñamos. Aquí los recordamos."
        </p>
        
        <form onSubmit={handleAuth} className="space-y-4 text-left">
          {/* ... (aquí van tus inputs de email, password y confirmPassword que ya tenemos) ... */}
          <div className="space-y-1">
            <label className="text-[10px] text-slate-500 uppercase ml-2 font-bold tracking-widest">Email</label>
            <input 
              type="email" placeholder="soñador@sueñarium.com" 
              className="w-full p-4 rounded-2xl bg-slate-900 text-white border border-slate-800 focus:ring-2 focus:ring-indigo-500 outline-none transition-all" 
              value={email} onChange={(e) => setEmail(e.target.value)} required 
            />
          </div>

          <div className="space-y-1">
            <label className="text-[10px] text-slate-500 uppercase ml-2 font-bold tracking-widest">Contraseña</label>
            <input 
              type="password" placeholder="••••••••" 
              className="w-full p-4 rounded-2xl bg-slate-900 text-white border border-slate-800 focus:ring-2 focus:ring-indigo-500 outline-none transition-all" 
              value={password} onChange={(e) => setPassword(e.target.value)} required 
            />
          </div>

          {isRegistering && (
            <div className="space-y-1 animate-fadeIn">
              <label className="text-[10px] text-indigo-400 uppercase ml-2 font-bold tracking-widest">Repetir Contraseña</label>
              <input 
                type="password" placeholder="••••••••" 
                className="w-full p-4 rounded-2xl bg-slate-900 text-white border border-indigo-500/20 focus:ring-2 focus:ring-indigo-500 outline-none transition-all" 
                value={confirmPassword} onChange={(e) => setConfirmPassword(e.target.value)} required 
              />
            </div>
          )}

          <button 
            type="submit" 
            className="w-full py-4 rounded-2xl bg-indigo-600 hover:bg-indigo-500 text-white font-black text-lg shadow-lg shadow-indigo-900/40 transition-all active:scale-95 mt-4"
          >
            {isRegistering ? 'CREAR MI CUENTA' : 'ENTRAR AL ARCHIVO'}
          </button>
        </form>

        {message && (
          <p className={`mt-6 text-sm font-bold ${message.includes('Error') || message.includes('no coinciden') ? 'text-red-400' : 'text-green-400'}`}>
            {message}
          </p>
        )}

        <button 
          onClick={() => { setIsRegistering(!isRegistering); setMessage(''); }}
          className="mt-8 text-[10px] text-slate-500 hover:text-indigo-400 font-black uppercase tracking-[0.2em] transition-colors"
        >
          {isRegistering ? '← Volver al login' : '¿Eres nuevo? Regístrate'}
        </button>
      </div>
    </div>
  );
}

export default App;