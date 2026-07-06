import React, { useState, useEffect } from 'react';
import axios from 'axios';

const API_URL = process.env.REACT_APP_API_URL || 'http://localhost:4000';

const typeOptions = [
  { value: 'DREAM', label: 'Sueño', icon: '🌙' },
  { value: 'IDEA', label: 'Idea', icon: '💡' },
  { value: 'CHAPTER', label: 'Capítulo', icon: '📖' },
  { value: 'CHARACTER', label: 'Personaje', icon: '🧑‍🎨' },
  { value: 'WORLDBUILDING', label: 'Mundo / Lore', icon: '🗺️' },
  { value: 'SCRIPT', label: 'Guion', icon: '🎬' }
];

const categoryOptions = [
  { value: 'BOOK', label: 'Libro' },
  { value: 'MOVIE', label: 'Película' },
  { value: 'VIDEOGAME', label: 'Videojuego' },
  { value: 'SERIES', label: 'Serie' },
  { value: 'PERSONAL', label: 'Personal' },
  { value: 'OTHER', label: 'Otro' }
];

const visibilityOptions = [
  { value: 'PRIVATE', label: 'Privado' },
  { value: 'PUBLIC', label: 'Público' }
];

const rankingPeriods = [
  { value: 'today', label: 'Hoy' },
  { value: 'yesterday', label: 'Ayer' },
  { value: 'month', label: 'Este mes' },
  { value: 'year', label: 'Este año' },
  { value: 'all', label: 'Desde siempre' }
];

const typeStyles = {
  DREAM: 'bg-indigo-900/50 text-indigo-300 border-indigo-500/20',
  IDEA: 'bg-amber-900/40 text-amber-300 border-amber-500/20',
  CHAPTER: 'bg-violet-900/40 text-violet-300 border-violet-500/20',
  CHARACTER: 'bg-rose-900/40 text-rose-300 border-rose-500/20',
  WORLDBUILDING: 'bg-emerald-900/40 text-emerald-300 border-emerald-500/20',
  SCRIPT: 'bg-cyan-900/40 text-cyan-300 border-cyan-500/20'
};

function App() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');

  const [isLoggedIn, setIsLoggedIn] = useState(Boolean(localStorage.getItem('token')));
  const [currentUser, setCurrentUser] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem('user'));
    } catch {
      return null;
    }
  });

  const [isRegistering, setIsRegistering] = useState(false);
  const [message, setMessage] = useState('');

  const [entries, setEntries] = useState([]);
  const [publicEntries, setPublicEntries] = useState([]);
  const [topEntries, setTopEntries] = useState([]);

  const [activeTab, setActiveTab] = useState('workspace');
  const [rankingPeriod, setRankingPeriod] = useState('all');
  const [publicSearch, setPublicSearch] = useState('');
  const [publicTypeFilter, setPublicTypeFilter] = useState('ALL');
  const [publicCategoryFilter, setPublicCategoryFilter] = useState('ALL');

  const [rankingSearch, setRankingSearch] = useState('');
  const [rankingTypeFilter, setRankingTypeFilter] = useState('ALL');
  const [rankingCategoryFilter, setRankingCategoryFilter] = useState('ALL');

  const [title, setTitle] = useState('');
  const [content, setContent] = useState('');
  const [type, setType] = useState('IDEA');
  const [category, setCategory] = useState('BOOK');
  const [visibility, setVisibility] = useState('PRIVATE');

  const [selectedEntry, setSelectedEntry] = useState(null);
  const [editingEntry, setEditingEntry] = useState(null);

  const [comments, setComments] = useState([]);
  const [commentsLoading, setCommentsLoading] = useState(false);
  const [newComment, setNewComment] = useState('');
  const [replyingTo, setReplyingTo] = useState(null);
  const [replyTextByComment, setReplyTextByComment] = useState({});

  const getToken = () => localStorage.getItem('token');

  const getAuthConfig = () => ({
    headers: {
      Authorization: `Bearer ${getToken()}`
    }
  });

  const getOptionalAuthConfig = () => {
    const token = getToken();

    if (!token) {
      return {};
    }

    return {
      headers: {
        Authorization: `Bearer ${token}`
      }
    };
  };

  const getTypeInfo = (entryType) => {
    return typeOptions.find((option) => option.value === entryType) || typeOptions[0];
  };

  const getCategoryLabel = (entryCategory) => {
    return categoryOptions.find((option) => option.value === entryCategory)?.label || entryCategory;
  };

  const getEntryOwnerId = (entry) => {
    return entry?.userId || entry?.user?.id || null;
  };

  const isOwnEntry = (entry) => {
    const ownerId = getEntryOwnerId(entry);
    return Boolean(currentUser?.id && ownerId && currentUser.id === ownerId);
  };

  const resetForm = () => {
    setTitle('');
    setContent('');
    setType('IDEA');
    setCategory('BOOK');
    setVisibility('PRIVATE');
    setEditingEntry(null);
  };

  const formatRating = (entry) => {
    if (!entry?.ratingsCount) {
      return 'Sin valoraciones';
    }

    return `${entry.averageRating}/5 · ${entry.ratingsCount} voto${entry.ratingsCount === 1 ? '' : 's'}`;
  };

  const buildQueryString = (params) => {
    const query = new URLSearchParams();

    Object.entries(params).forEach(([key, value]) => {
      if (value && value !== 'ALL') {
        query.append(key, value);
      }
    });

    return query.toString();
  };

  const fetchEntries = async () => {
    try {
      const token = getToken();
      if (!token) return;

      const response = await axios.get(`${API_URL}/entries`, getAuthConfig());
      setEntries(Array.isArray(response.data) ? response.data : []);
    } catch (error) {
      console.error('Error fetching entries:', error);
    }
  };

  const fetchPublicEntries = async () => {
    try {
      const queryString = buildQueryString({
        type: publicTypeFilter,
        category: publicCategoryFilter,
        search: publicSearch
      });

      const url = queryString
        ? `${API_URL}/entries/public?${queryString}`
        : `${API_URL}/entries/public`;

      const response = await axios.get(url, getOptionalAuthConfig());
      setPublicEntries(Array.isArray(response.data) ? response.data : []);
    } catch (error) {
      console.error('Error fetching public entries:', error);
    }
  };

  const fetchTopEntries = async (period = rankingPeriod) => {
    try {
      const queryString = buildQueryString({
        period,
        type: rankingTypeFilter,
        category: rankingCategoryFilter,
        search: rankingSearch
      });

      const response = await axios.get(
        `${API_URL}/entries/top?${queryString}`,
        getOptionalAuthConfig()
      );

      setTopEntries(Array.isArray(response.data) ? response.data : []);
    } catch (error) {
      console.error('Error fetching top entries:', error);
    }
  };

  const fetchSingleEntry = async (entryId) => {
    try {
      const response = await axios.get(`${API_URL}/entries/${entryId}`, getOptionalAuthConfig());
      return response.data;
    } catch (error) {
      console.error('Error fetching single entry:', error);
      return null;
    }
  };

  const fetchComments = async (entryId) => {
    try {
      setCommentsLoading(true);

      const response = await axios.get(
        `${API_URL}/entries/${entryId}/comments`,
        getOptionalAuthConfig()
      );

      setComments(Array.isArray(response.data) ? response.data : []);
    } catch (error) {
      console.error('Error fetching comments:', error);
      setComments([]);
    } finally {
      setCommentsLoading(false);
    }
  };

  useEffect(() => {
    fetchPublicEntries();
    fetchTopEntries(rankingPeriod);

    if (isLoggedIn) {
      fetchEntries();
    }

    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isLoggedIn]);

  useEffect(() => {
    if (activeTab === 'ranking') {
      fetchTopEntries(rankingPeriod);
    }

    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [rankingPeriod, activeTab]);

  useEffect(() => {
    if (activeTab === 'explore') {
      fetchPublicEntries();
    }

    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [publicSearch, publicTypeFilter, publicCategoryFilter, activeTab]);

  useEffect(() => {
    if (activeTab === 'ranking') {
      fetchTopEntries(rankingPeriod);
    }

    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [rankingSearch, rankingTypeFilter, rankingCategoryFilter, activeTab]);

  const refreshAfterSocialAction = async (entryId) => {
    await fetchEntries();
    await fetchPublicEntries();
    await fetchTopEntries(rankingPeriod);

    if (selectedEntry?.id === entryId) {
      const updatedEntry = await fetchSingleEntry(entryId);

      if (updatedEntry) {
        setSelectedEntry(updatedEntry);
      }
    }
  };

  const handleAuth = async (e) => {
    e.preventDefault();

    if (isRegistering && password !== confirmPassword) {
      setMessage('Las contraseñas no coinciden ❌');
      return;
    }

    if (isRegistering && password.length < 6) {
      setMessage('La contraseña debe tener al menos 6 caracteres ❌');
      return;
    }

    const endpoint = isRegistering ? 'register' : 'login';

    try {
      const response = await axios.post(`${API_URL}/${endpoint}`, {
        email,
        password
      });

      if (isRegistering) {
        setMessage('Cuenta creada. Ya puedes iniciar sesión ✅');
        setIsRegistering(false);
        setConfirmPassword('');
      } else {
        localStorage.setItem('token', response.data.token);
        localStorage.setItem('user', JSON.stringify(response.data.user));

        setCurrentUser(response.data.user);
        setIsLoggedIn(true);
        setMessage('');
      }
    } catch (error) {
      setMessage(
        isRegistering
          ? 'Error al crear la cuenta ❌'
          : 'Credenciales incorrectas ❌'
      );
    }
  };

  const handleSaveEntry = async (e) => {
    e.preventDefault();

    try {
      const payload = {
        title,
        content,
        type,
        category,
        visibility
      };

      if (editingEntry) {
        await axios.put(
          `${API_URL}/entries/${editingEntry.id}`,
          payload,
          getAuthConfig()
        );
      } else {
        await axios.post(
          `${API_URL}/entries`,
          payload,
          getAuthConfig()
        );
      }

      resetForm();
      fetchEntries();
      fetchPublicEntries();
      fetchTopEntries(rankingPeriod);
    } catch (error) {
      console.error('Error saving entry:', error);
      alert('No se pudo guardar la entrada');
    }
  };

  const handleDeleteEntry = async (e, id) => {
    e.stopPropagation();

    const confirmDelete = window.confirm('¿Seguro que quieres eliminar esta entrada?');
    if (!confirmDelete) return;

    try {
      await axios.delete(`${API_URL}/entries/${id}`, getAuthConfig());

      await fetchEntries();
      await fetchPublicEntries();
      await fetchTopEntries(rankingPeriod);

      if (selectedEntry?.id === id) {
        setSelectedEntry(null);
      }
    } catch (error) {
      console.error('Error deleting entry:', error);
    }
  };

  const handleEditEntry = (e, entry) => {
    e.stopPropagation();

    setEditingEntry(entry);
    setTitle(entry.title);
    setContent(entry.content || '');
    setType(entry.type);
    setCategory(entry.category);
    setVisibility(entry.visibility);
    setActiveTab('workspace');
    setSelectedEntry(null);
  };

  const handleOpenEntry = async (entry) => {
    const updatedEntry = await fetchSingleEntry(entry.id);
    setSelectedEntry(updatedEntry || entry);
    setNewComment('');
    setReplyingTo(null);
    setReplyTextByComment({});
    fetchComments(entry.id);
  };

  const handleRateEntry = async (e, entry, value) => {
    e.stopPropagation();

    if (!isLoggedIn) {
      alert('Debes iniciar sesión para valorar entradas');
      return;
    }

    if (isOwnEntry(entry)) {
      alert('No puedes valorar tu propia entrada');
      return;
    }

    try {
      await axios.post(
        `${API_URL}/entries/${entry.id}/ratings`,
        { value },
        getAuthConfig()
      );

      await refreshAfterSocialAction(entry.id);
    } catch (error) {
      console.error('Error rating entry:', error);
      alert(error.response?.data?.error || 'No se pudo guardar la valoración');
    }
  };

  const handleAddComment = async (entryId, parentId = null) => {
    const contentToSend = parentId
      ? replyTextByComment[parentId]?.trim()
      : newComment.trim();

    if (!contentToSend) {
      return;
    }

    try {
      await axios.post(
        `${API_URL}/entries/${entryId}/comments`,
        {
          content: contentToSend,
          parentId
        },
        getAuthConfig()
      );

      if (parentId) {
        setReplyTextByComment((prev) => ({
          ...prev,
          [parentId]: ''
        }));
        setReplyingTo(null);
      } else {
        setNewComment('');
      }

      fetchComments(entryId);
      refreshAfterSocialAction(entryId);
    } catch (error) {
      console.error('Error adding comment:', error);
      alert(error.response?.data?.error || 'No se pudo publicar el comentario');
    }
  };

  const handleDeleteComment = async (commentId) => {
    const confirmDelete = window.confirm('¿Seguro que quieres eliminar este comentario?');
    if (!confirmDelete) return;

    try {
      await axios.delete(`${API_URL}/comments/${commentId}`, getAuthConfig());

      if (selectedEntry) {
        fetchComments(selectedEntry.id);
        refreshAfterSocialAction(selectedEntry.id);
      }
    } catch (error) {
      console.error('Error deleting comment:', error);
      alert(error.response?.data?.error || 'No se pudo eliminar el comentario');
    }
  };

  const canDeleteComment = (comment) => {
    const commentOwnerId = comment?.user?.id || comment?.userId;
    const entryOwnerId = getEntryOwnerId(selectedEntry);

    return Boolean(
      currentUser?.id &&
      (currentUser.id === commentOwnerId || currentUser.id === entryOwnerId)
    );
  };

  const handleLogout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');

    setCurrentUser(null);
    setIsLoggedIn(false);
    setEntries([]);
    setSelectedEntry(null);
    setComments([]);
    resetForm();
  };

  const renderRatingStars = (entry, compact = false) => {
    const ratingValue = entry.userRating || 0;
    const disabled = !isLoggedIn || isOwnEntry(entry) || entry.visibility !== 'PUBLIC';

    return (
      <div className={`flex items-center gap-1 ${compact ? 'text-sm' : 'text-lg'}`}>
        {[1, 2, 3, 4, 5].map((star) => (
          <button
            key={star}
            type="button"
            disabled={disabled}
            onClick={(e) => handleRateEntry(e, entry, star)}
            className={`transition-all ${
              disabled
                ? 'cursor-not-allowed opacity-60'
                : 'hover:scale-125 cursor-pointer'
            } ${
              star <= ratingValue
                ? 'text-yellow-400'
                : 'text-slate-600 hover:text-yellow-300'
            }`}
            title={
              isOwnEntry(entry)
                ? 'No puedes valorar tu propia entrada'
                : `Valorar con ${star} estrella${star === 1 ? '' : 's'}`
            }
          >
            ★
          </button>
        ))}
      </div>
    );
  };

  const renderEntryCard = (entry, index = null) => {
    const typeInfo = getTypeInfo(entry.type);

    return (
      <div
        key={entry.id}
        onClick={() => handleOpenEntry(entry)}
        className="bg-white/[0.04] p-5 rounded-2xl border border-white/10 backdrop-blur-xl cursor-pointer hover:border-indigo-400/60 hover:bg-white/[0.07] transition-all relative group"
      >
        {activeTab === 'workspace' && (
          <div className="absolute top-4 right-4 flex gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
            <button
              onClick={(e) => handleEditEntry(e, entry)}
              className="text-slate-500 hover:text-indigo-300 text-xs font-bold"
            >
              Editar
            </button>

            <button
              onClick={(e) => handleDeleteEntry(e, entry.id)}
              className="text-slate-500 hover:text-red-400 font-bold"
            >
              ✕
            </button>
          </div>
        )}

        <div className="flex flex-wrap items-center gap-2 mb-3 pr-20">
          {index !== null && (
            <span className="text-[10px] font-black px-2 py-1 rounded bg-yellow-900/40 text-yellow-300 border border-yellow-500/20">
              #{index + 1}
            </span>
          )}

          <span className={`text-[10px] font-bold px-2 py-1 rounded border ${typeStyles[entry.type] || 'bg-slate-800 text-slate-300 border-slate-700'}`}>
            {typeInfo.icon} {typeInfo.label}
          </span>

          <span className="text-[10px] font-bold px-2 py-1 rounded bg-slate-800/80 text-slate-300 border border-slate-700">
            {getCategoryLabel(entry.category)}
          </span>

          <span className={`text-[10px] font-bold px-2 py-1 rounded border ${
            entry.visibility === 'PUBLIC'
              ? 'bg-green-900/40 text-green-300 border-green-500/20'
              : 'bg-slate-800/80 text-slate-400 border-slate-700'
          }`}>
            {entry.visibility === 'PUBLIC' ? 'Público' : 'Privado'}
          </span>
        </div>

        <h3 className="font-bold text-white text-lg truncate">
          {entry.title}
        </h3>

        <p className="text-slate-400 text-sm mt-2 italic overflow-hidden max-h-12">
          "{entry.content}"
        </p>

        <div className="flex flex-wrap items-center justify-between gap-3 mt-4 pt-4 border-t border-white/5">
          <div>
            <div className="flex flex-wrap gap-3 text-xs font-bold">
              <span className="text-yellow-400">
                ⭐ {formatRating(entry)}
              </span>

              <span className="text-slate-400">
                💬 {entry.commentsCount || 0} comentario{(entry.commentsCount || 0) === 1 ? '' : 's'}
              </span>
            </div>

            {entry.user?.email && (
              <p className="text-[10px] text-slate-600 mt-1">
                Publicado por {entry.user.email}
              </p>
            )}
          </div>

          {entry.visibility === 'PUBLIC' && renderRatingStars(entry, true)}
        </div>
      </div>
    );
  };

  if (isLoggedIn) {
    return (
      <div className="min-h-screen bg-[radial-gradient(circle_at_top,_#312e81_0,_#020617_35%,_#020617_100%)] text-white p-6 relative">
        <div className="max-w-6xl mx-auto">
          <header className="flex flex-col md:flex-row md:justify-between md:items-center gap-4 mb-10 border-b border-white/10 pb-6">
            <div>
              <h1 className="font-black italic text-indigo-300 text-4xl tracking-tight">
                SUEÑ<span className="text-white">ARIUM</span>
              </h1>
              <p className="text-slate-400 text-sm mt-2">
                Convierte sueños, ideas y borradores en historias.
              </p>
            </div>

            <div className="flex flex-col items-start md:items-end gap-2">
              {currentUser?.email && (
                <p className="text-xs text-slate-500">
                  Sesión iniciada como {currentUser.email}
                </p>
              )}

              <button
                onClick={handleLogout}
                className="text-xs text-slate-400 hover:text-white underline"
              >
                Cerrar sesión
              </button>
            </div>
          </header>

          <div className="flex flex-wrap gap-3 mb-8">
            <button
              onClick={() => setActiveTab('workspace')}
              className={`px-5 py-3 rounded-2xl text-sm font-bold transition-all ${
                activeTab === 'workspace'
                  ? 'bg-indigo-600 text-white shadow-lg shadow-indigo-900/40'
                  : 'bg-white/[0.04] text-slate-400 hover:text-white border border-white/10'
              }`}
            >
              Mi espacio creativo
            </button>

            <button
              onClick={() => {
                setActiveTab('explore');
                fetchPublicEntries();
              }}
              className={`px-5 py-3 rounded-2xl text-sm font-bold transition-all ${
                activeTab === 'explore'
                  ? 'bg-indigo-600 text-white shadow-lg shadow-indigo-900/40'
                  : 'bg-white/[0.04] text-slate-400 hover:text-white border border-white/10'
              }`}
            >
              Explorar públicos
            </button>

            <button
              onClick={() => {
                setActiveTab('ranking');
                fetchTopEntries(rankingPeriod);
              }}
              className={`px-5 py-3 rounded-2xl text-sm font-bold transition-all ${
                activeTab === 'ranking'
                  ? 'bg-indigo-600 text-white shadow-lg shadow-indigo-900/40'
                  : 'bg-white/[0.04] text-slate-400 hover:text-white border border-white/10'
              }`}
            >
              Mejores valorados
            </button>
          </div>

          {activeTab === 'workspace' && (
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-10">
              <section className="bg-white/[0.04] p-8 rounded-3xl border border-white/10 backdrop-blur-xl h-fit shadow-2xl">
                <h2 className="text-xl font-bold mb-2 text-indigo-200">
                  {editingEntry ? 'Editar entrada' : 'Nueva entrada creativa'}
                </h2>

                <p className="text-slate-500 text-sm mb-6">
                  Guarda una idea, un capítulo, un sueño, un personaje o cualquier concepto creativo.
                </p>

                <form onSubmit={handleSaveEntry} className="space-y-4">
                  <input
                    className="w-full p-4 rounded-xl bg-slate-950/80 border border-slate-700 focus:ring-2 focus:ring-indigo-500 outline-none"
                    placeholder="Título..."
                    value={title}
                    onChange={(e) => setTitle(e.target.value)}
                    required
                  />

                  <textarea
                    className="w-full p-4 rounded-xl bg-slate-950/80 border border-slate-700 h-36 focus:ring-2 focus:ring-indigo-500 outline-none resize-none"
                    placeholder="Escribe aquí tu idea, capítulo, sueño o borrador..."
                    value={content}
                    onChange={(e) => setContent(e.target.value)}
                    required
                  />

                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    <select
                      className="p-3 rounded-xl bg-slate-950/80 border border-slate-700 text-sm"
                      value={type}
                      onChange={(e) => setType(e.target.value)}
                    >
                      {typeOptions.map((option) => (
                        <option key={option.value} value={option.value}>
                          {option.icon} {option.label}
                        </option>
                      ))}
                    </select>

                    <select
                      className="p-3 rounded-xl bg-slate-950/80 border border-slate-700 text-sm"
                      value={category}
                      onChange={(e) => setCategory(e.target.value)}
                    >
                      {categoryOptions.map((option) => (
                        <option key={option.value} value={option.value}>
                          {option.label}
                        </option>
                      ))}
                    </select>

                    <select
                      className="p-3 rounded-xl bg-slate-950/80 border border-slate-700 text-sm"
                      value={visibility}
                      onChange={(e) => setVisibility(e.target.value)}
                    >
                      {visibilityOptions.map((option) => (
                        <option key={option.value} value={option.value}>
                          {option.label}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div className="flex gap-3">
                    <button
                      type="submit"
                      className="flex-1 bg-indigo-600 hover:bg-indigo-500 py-4 rounded-xl font-bold transition-all shadow-lg shadow-indigo-900/30 active:scale-[0.98]"
                    >
                      {editingEntry ? 'Actualizar entrada' : 'Guardar entrada'}
                    </button>

                    {editingEntry && (
                      <button
                        type="button"
                        onClick={resetForm}
                        className="px-5 bg-slate-800 hover:bg-slate-700 py-4 rounded-xl font-bold transition-all"
                      >
                        Cancelar
                      </button>
                    )}
                  </div>
                </form>
              </section>

              <section className="space-y-4 overflow-y-auto max-h-[75vh] pr-2">
                <h2 className="text-xl font-bold text-slate-300 mb-4">
                  Mis entradas
                </h2>

                {entries.length === 0 && (
                  <div className="bg-white/[0.04] border border-white/10 p-6 rounded-2xl text-slate-400 backdrop-blur-xl">
                    Todavía no has creado ninguna entrada. Empieza guardando una idea, un capítulo o un sueño.
                  </div>
                )}

                {entries.map((entry) => renderEntryCard(entry))}
              </section>
            </div>
          )}

          {activeTab === 'explore' && (
            <section>
              <h2 className="text-2xl font-black mb-2">
                Explorar entradas públicas
              </h2>

              <p className="text-slate-400 mb-6">
                Ideas, capítulos, sueños y conceptos publicados por otros usuarios. Puedes leer, comentar, responder y valorar.
              </p>
              <div className="bg-white/[0.04] border border-white/10 rounded-2xl p-4 mb-6 backdrop-blur-xl">
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <input
                    className="p-3 rounded-xl bg-slate-950/80 border border-slate-700 text-sm outline-none focus:ring-2 focus:ring-indigo-500"
                    placeholder="Buscar por título o contenido..."
                    value={publicSearch}
                    onChange={(e) => setPublicSearch(e.target.value)}
                  />

                  <select
                    className="p-3 rounded-xl bg-slate-950/80 border border-slate-700 text-sm"
                    value={publicTypeFilter}
                    onChange={(e) => setPublicTypeFilter(e.target.value)}
                  >
                    <option value="ALL">Todos los tipos</option>
                    {typeOptions.map((option) => (
                      <option key={option.value} value={option.value}>
                        {option.icon} {option.label}
                      </option>
                    ))}
                  </select>

                  <select
                    className="p-3 rounded-xl bg-slate-950/80 border border-slate-700 text-sm"
                    value={publicCategoryFilter}
                    onChange={(e) => setPublicCategoryFilter(e.target.value)}
                  >
                    <option value="ALL">Todas las categorías</option>
                    {categoryOptions.map((option) => (
                      <option key={option.value} value={option.value}>
                        {option.label}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="flex justify-end mt-3">
                  <button
                    onClick={() => {
                      setPublicSearch('');
                      setPublicTypeFilter('ALL');
                      setPublicCategoryFilter('ALL');
                    }}
                    className="text-xs text-slate-500 hover:text-indigo-300 font-bold"
                  >
                    Limpiar filtros
                  </button>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                {publicEntries.length === 0 && (
                  <div className="bg-white/[0.04] border border-white/10 p-6 rounded-2xl text-slate-400 backdrop-blur-xl">
                    Todavía no hay entradas públicas.
                  </div>
                )}

                {publicEntries.map((entry) => renderEntryCard(entry))}
              </div>
            </section>
          )}

          {activeTab === 'ranking' && (
            <section>
              <div className="flex flex-col md:flex-row md:items-end md:justify-between gap-4 mb-6">
                <div>
                  <h2 className="text-2xl font-black mb-2">
                    Mejores valorados
                  </h2>

                  <p className="text-slate-400">
                    Ranking de entradas públicas según la valoración media de los usuarios.
                  </p>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-4 gap-3 w-full md:w-auto">
                  <input
                    className="p-3 rounded-xl bg-slate-950/80 border border-slate-700 text-sm outline-none focus:ring-2 focus:ring-indigo-500"
                    placeholder="Buscar..."
                    value={rankingSearch}
                    onChange={(e) => setRankingSearch(e.target.value)}
                  />

                  <select
                    className="p-3 rounded-xl bg-slate-950/80 border border-slate-700 text-sm"
                    value={rankingPeriod}
                    onChange={(e) => setRankingPeriod(e.target.value)}
                  >
                    {rankingPeriods.map((period) => (
                      <option key={period.value} value={period.value}>
                        {period.label}
                      </option>
                    ))}
                  </select>

                  <select
                    className="p-3 rounded-xl bg-slate-950/80 border border-slate-700 text-sm"
                    value={rankingTypeFilter}
                    onChange={(e) => setRankingTypeFilter(e.target.value)}
                  >
                    <option value="ALL">Todos los tipos</option>
                    {typeOptions.map((option) => (
                      <option key={option.value} value={option.value}>
                        {option.icon} {option.label}
                      </option>
                    ))}
                  </select>

                  <select
                    className="p-3 rounded-xl bg-slate-950/80 border border-slate-700 text-sm"
                    value={rankingCategoryFilter}
                    onChange={(e) => setRankingCategoryFilter(e.target.value)}
                  >
                    <option value="ALL">Todas las categorías</option>
                    {categoryOptions.map((option) => (
                      <option key={option.value} value={option.value}>
                        {option.label}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                {topEntries.length === 0 && (
                  <div className="bg-white/[0.04] border border-white/10 p-6 rounded-2xl text-slate-400 backdrop-blur-xl">
                    Todavía no hay entradas valoradas en este periodo.
                  </div>
                )}

                {topEntries.map((entry, index) => renderEntryCard(entry, index))}
              </div>
            </section>
          )}
        </div>

        {selectedEntry && (
          <div className="fixed inset-0 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4 z-50">
            <div className="bg-slate-950 border border-white/10 p-8 rounded-3xl max-w-3xl w-full shadow-2xl relative overflow-y-auto max-h-[90vh]">
              <button
                onClick={() => setSelectedEntry(null)}
                className="absolute top-6 right-6 text-slate-400 hover:text-white text-2xl font-bold"
              >
                ✕
              </button>

              <div className="flex flex-wrap gap-2 mb-5 pr-10">
                <span className={`text-[10px] font-bold px-2 py-1 rounded border ${typeStyles[selectedEntry.type] || 'bg-slate-800 text-slate-300 border-slate-700'}`}>
                  {getTypeInfo(selectedEntry.type).icon} {getTypeInfo(selectedEntry.type).label}
                </span>

                <span className="text-[10px] font-bold px-2 py-1 rounded bg-slate-800/80 text-slate-300 border border-slate-700">
                  {getCategoryLabel(selectedEntry.category)}
                </span>

                <span className={`text-[10px] font-bold px-2 py-1 rounded border ${
                  selectedEntry.visibility === 'PUBLIC'
                    ? 'bg-green-900/40 text-green-300 border-green-500/20'
                    : 'bg-slate-800/80 text-slate-400 border-slate-700'
                }`}>
                  {selectedEntry.visibility === 'PUBLIC' ? 'Público' : 'Privado'}
                </span>
              </div>

              <h2 className="text-3xl font-black text-white mb-4">
                {selectedEntry.title}
              </h2>

              <div className="flex flex-wrap items-center justify-between gap-4 mb-6 pb-5 border-b border-white/10">
                <p className="text-yellow-400 font-bold text-sm">
                  ⭐ {formatRating(selectedEntry)}
                </p>

                {selectedEntry.visibility === 'PUBLIC' && (
                  <div className="flex items-center gap-3">
                    <span className="text-xs text-slate-500">
                      Tu valoración:
                    </span>
                    {renderRatingStars(selectedEntry)}
                  </div>
                )}
              </div>

              <p className="text-slate-300 text-lg leading-relaxed whitespace-pre-wrap mb-10">
                {selectedEntry.content}
              </p>

              <section className="border-t border-white/10 pt-8">
                <h3 className="text-xl font-black mb-4">
                  Comentarios
                </h3>

                <div className="bg-white/[0.03] border border-white/10 rounded-2xl p-4 mb-6">
                  <textarea
                    className="w-full p-4 rounded-xl bg-slate-950/80 border border-slate-700 focus:ring-2 focus:ring-indigo-500 outline-none resize-none"
                    placeholder="Escribe un comentario..."
                    value={newComment}
                    onChange={(e) => setNewComment(e.target.value)}
                    rows={3}
                  />

                  <div className="flex justify-end mt-3">
                    <button
                      onClick={() => handleAddComment(selectedEntry.id)}
                      className="px-5 py-3 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-sm font-bold transition-all"
                    >
                      Publicar comentario
                    </button>
                  </div>
                </div>

                {commentsLoading && (
                  <p className="text-slate-500 text-sm">
                    Cargando comentarios...
                  </p>
                )}

                {!commentsLoading && comments.length === 0 && (
                  <p className="text-slate-500 text-sm">
                    Todavía no hay comentarios. Sé el primero en opinar.
                  </p>
                )}

                <div className="space-y-4">
                  {comments.map((comment) => (
                    <div
                      key={comment.id}
                      className="bg-white/[0.03] border border-white/10 rounded-2xl p-4"
                    >
                      <div className="flex justify-between gap-4">
                        <div>
                          <p className="text-xs text-indigo-300 font-bold">
                            {comment.user?.email || 'Usuario'}
                          </p>

                          <p className="text-slate-300 mt-2 whitespace-pre-wrap">
                            {comment.content}
                          </p>
                        </div>

                        {canDeleteComment(comment) && (
                          <button
                            onClick={() => handleDeleteComment(comment.id)}
                            className="text-slate-600 hover:text-red-400 text-sm font-bold h-fit"
                          >
                            ✕
                          </button>
                        )}
                      </div>

                      <div className="mt-3">
                        <button
                          onClick={() => setReplyingTo(replyingTo === comment.id ? null : comment.id)}
                          className="text-xs text-slate-500 hover:text-indigo-300 font-bold"
                        >
                          {replyingTo === comment.id ? 'Cancelar respuesta' : 'Responder'}
                        </button>
                      </div>

                      {replyingTo === comment.id && (
                        <div className="mt-4 ml-4 border-l border-white/10 pl-4">
                          <textarea
                            className="w-full p-3 rounded-xl bg-slate-950/80 border border-slate-700 focus:ring-2 focus:ring-indigo-500 outline-none resize-none text-sm"
                            placeholder="Escribe una respuesta..."
                            value={replyTextByComment[comment.id] || ''}
                            onChange={(e) =>
                              setReplyTextByComment((prev) => ({
                                ...prev,
                                [comment.id]: e.target.value
                              }))
                            }
                            rows={2}
                          />

                          <div className="flex justify-end mt-2">
                            <button
                              onClick={() => handleAddComment(selectedEntry.id, comment.id)}
                              className="px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-xs font-bold transition-all"
                            >
                              Publicar respuesta
                            </button>
                          </div>
                        </div>
                      )}

                      {comment.replies?.length > 0 && (
                        <div className="mt-4 ml-4 border-l border-white/10 pl-4 space-y-3">
                          {comment.replies.map((reply) => (
                            <div
                              key={reply.id}
                              className="bg-slate-950/50 border border-white/5 rounded-xl p-3"
                            >
                              <div className="flex justify-between gap-4">
                                <div>
                                  <p className="text-xs text-violet-300 font-bold">
                                    {reply.user?.email || 'Usuario'}
                                  </p>

                                  <p className="text-slate-300 mt-2 text-sm whitespace-pre-wrap">
                                    {reply.content}
                                  </p>
                                </div>

                                {canDeleteComment(reply) && (
                                  <button
                                    onClick={() => handleDeleteComment(reply.id)}
                                    className="text-slate-600 hover:text-red-400 text-sm font-bold h-fit"
                                  >
                                    ✕
                                  </button>
                                )}
                              </div>
                            </div>
                          ))}
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              </section>
            </div>
          </div>
        )}
      </div>
    );
  }

  return (
    <div className="flex items-center justify-center min-h-screen bg-[radial-gradient(circle_at_top,_#312e81_0,_#020617_38%,_#020617_100%)] px-4">
      <div className={`p-10 rounded-[2.5rem] w-full max-w-md border transition-all duration-700 shadow-2xl backdrop-blur-xl ${
        isRegistering
          ? 'bg-indigo-950/40 border-indigo-500/30'
          : 'bg-white/[0.05] border-white/10'
      }`}>

        <h2 className="text-5xl font-black mb-2 tracking-tighter italic text-white drop-shadow-sm">
          SUEÑ<span className="text-indigo-400">ARIUM</span>
        </h2>

        <p className="text-slate-400 text-sm mb-10 font-light italic leading-relaxed px-2">
          "Un lugar para convertir sueños, ideas y borradores en historias."
        </p>

        <form onSubmit={handleAuth} className="space-y-4 text-left">
          <div className="space-y-1">
            <label className="text-[10px] text-slate-500 uppercase ml-2 font-bold tracking-widest">
              Email
            </label>

            <input
              type="email"
              placeholder="autor@sueñarium.com"
              className="w-full p-4 rounded-2xl bg-slate-950/80 text-white border border-slate-800 focus:ring-2 focus:ring-indigo-500 outline-none transition-all"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
            />
          </div>

          <div className="space-y-1">
            <label className="text-[10px] text-slate-500 uppercase ml-2 font-bold tracking-widest">
              Contraseña
            </label>

            <input
              type="password"
              placeholder="••••••••"
              className="w-full p-4 rounded-2xl bg-slate-950/80 text-white border border-slate-800 focus:ring-2 focus:ring-indigo-500 outline-none transition-all"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
            />
          </div>

          {isRegistering && (
            <div className="space-y-1">
              <label className="text-[10px] text-indigo-400 uppercase ml-2 font-bold tracking-widest">
                Repetir contraseña
              </label>

              <input
                type="password"
                placeholder="••••••••"
                className="w-full p-4 rounded-2xl bg-slate-950/80 text-white border border-indigo-500/20 focus:ring-2 focus:ring-indigo-500 outline-none transition-all"
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                required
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
          <p className={`mt-6 text-sm font-bold ${
            message.includes('Error') ||
            message.includes('incorrectas') ||
            message.includes('no coinciden') ||
            message.includes('contraseña')
              ? 'text-red-400'
              : 'text-green-400'
          }`}>
            {message}
          </p>
        )}

        <button
          onClick={() => {
            setIsRegistering(!isRegistering);
            setMessage('');
          }}
          className="mt-8 text-[10px] text-slate-500 hover:text-indigo-400 font-black uppercase tracking-[0.2em] transition-colors"
        >
          {isRegistering ? '← Volver al login' : '¿Eres nuevo? Regístrate'}
        </button>
      </div>
    </div>
  );
}

export default App;