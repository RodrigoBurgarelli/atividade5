import React, { useEffect, useState } from 'react';
import { FavoritesProvider } from './context/FavoritesContext';
import './style.css';

const API_KEY = process.env.REACT_APP_TMDB_API_KEY || "";
const API_BASE = 'https://api.themoviedb.org/3';
const IMG_BASE = 'https://image.tmdb.org/t/p/w342';

function useLocalStorage(key, initial) {
    const [state, setState] = useState(() => {
        try {
            const raw = localStorage.getItem(key);
            return raw ? JSON.parse(raw) : initial;
        } catch (e) {
            return initial;
        }
    });
    useEffect(() => {
        try {
            localStorage.setItem(key, JSON.stringify(state));
        } catch (e) { }
    }, [key, state]);
    return [state, setState];
}

export default function App() {
    const [term, setTerm] = useState('');
    const [page, setPage] = useState(1);
    const [results, setResults] = useState([]);
    const [totalPages, setTotalPages] = useState(1);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState(null);
    const [selectedMovie, setSelectedMovie] = useState(null);
    const [favorites, setFavorites] = useLocalStorage('tmdb_favorites', []);

    useEffect(() => {
        setPage(1);
    }, [term]);

    useEffect(() => {
        if (!term) {
            setResults([]);
            setTotalPages(1);
            setError(null);
            return;
        }
        let cancelled = false;
        async function fetchSearch() {
            setLoading(true);
            setError(null);
            try {
                if (!API_KEY) throw new Error('API key não configurada.');
                const q = encodeURIComponent(term);
                const res = await fetch(`${API_BASE}/search/movie?api_key=${API_KEY}&query=${q}&page=${page}&include_adult=false&language=pt-BR`);
                if (!res.ok) throw new Error('Erro ao buscar: ' + res.statusText);
                const data = await res.json();
                if (!cancelled) {
                    setResults(data.results || []);
                    setTotalPages(data.total_pages || 1);
                }
            } catch (err) {
                if (!cancelled) setError(err.message);
            } finally {
                if (!cancelled) setLoading(false);
            }
        }
        fetchSearch();
        return () => { cancelled = true; };
    }, [term, page]);

    async function openDetails(movieId) {
        setSelectedMovie({ loading: true });
        try {
            const [detailRes, creditsRes] = await Promise.all([
                fetch(`${API_BASE}/movie/${movieId}?api_key=${API_KEY}&language=pt-BR`),
                fetch(`${API_BASE}/movie/${movieId}/credits?api_key=${API_KEY}&language=pt-BR`),
            ]);
            if (!detailRes.ok) throw new Error('Erro ao carregar detalhes');
            if (!creditsRes.ok) throw new Error('Erro ao carregar créditos');
            const detail = await detailRes.json();
            const credits = await creditsRes.json();
            setSelectedMovie({ ...detail, credits });
        } catch (err) {
            setSelectedMovie({ error: err.message });
        }
    }

    function closeDetails() {
        setSelectedMovie(null);
    }

    function toggleFavorite(movie) {
        const exists = favorites.find((f) => f.id === movie.id);
        if (exists) {
            setFavorites(favorites.filter((f) => f.id !== movie.id));
        } else {
            setFavorites([...favorites, { id: movie.id, title: movie.title, poster_path: movie.poster_path, release_date: movie.release_date }]);
        }
    }

    function isFavorite(id) {
        return favorites.some((f) => f.id === id);
    }
    
    return (
        <div className="container">
            <h1>Busca de Filmes TMDB</h1>
            <div className="searchBox">
                <input
                    type="text"
                    placeholder="Buscar filme..."
                    value={term}
                    onChange={(e) => setTerm(e.target.value)}
                />
            </div>
    
            {loading && <div className="loading">Carregando...</div>}
            {error && <div className="error">{error}</div>}
            
            {!loading && results.length === 0 && term && (
                <p>Nenhum filme encontrado para "{term}".</p>
            )}
    
            <div className="main">
                {results.length > 0 && (
                    <div className="resultsList">
                        <div className="resultsHeader">
                            <h3>Resultados da Busca</h3>
                            <div className="pagination">
                                <button onClick={() => setPage(p => p - 1)} disabled={page === 1}>Anterior</button>
                                <span>Página {page} de {totalPages}</span>
                                <button onClick={() => setPage(p => p + 1)} disabled={page === totalPages}>Próximo</button>
                            </div>
                        </div>
                        {results.map((movie) => (
                            <div key={movie.id} className="resultItem" onClick={() => openDetails(movie.id)}>
                                <img src={`${IMG_BASE}${movie.poster_path}`} alt={movie.title} />
                                <div className="resultInfo">
                                    <h3>{movie.title}</h3>
                                    <p>{movie.release_date?.substring(0, 4)}</p>
                                </div>
                            </div>
                        ))}
                    </div>
                )}
    
                <div className="favorites">
                    <h3>Meus Favoritos</h3>
                    <ul>
                        {favorites.map((fav) => (
                            <li key={fav.id} className="favoriteItem">
                                <img src={`${IMG_BASE}${fav.poster_path}`} alt={fav.title} />
                                <div>
                                    <h4>{fav.title}</h4>
                                    <p>{fav.release_date?.substring(0, 4)}</p>
                                </div>
                                <button onClick={() => toggleFavorite(fav)}>Remover</button>
                            </li>
                        ))}
                    </ul>
                </div>
            </div>
    
            {selectedMovie && (
                <div className="modalOverlay" onClick={closeDetails}>
                    <div className="modal" onClick={(e) => e.stopPropagation()}>
                        {selectedMovie.loading && <div className="loading">Carregando detalhes...</div>}
                        {selectedMovie.error && <div className="error">{selectedMovie.error}</div>}
                        {!selectedMovie.loading && !selectedMovie.error && (
                            <div>
                                <div className="modalHeader">
                                    <h2>{selectedMovie.title} ({selectedMovie.release_date?.substring(0, 4)})</h2>
                                    <button onClick={closeDetails}>&times;</button>
                                </div>
                                <p><strong>Sinopse:</strong> {selectedMovie.overview}</p>
                                <p><strong>Diretor:</strong> {selectedMovie.credits?.crew.find(c => c.job === 'Director')?.name || 'N/A'}</p>
                                <p><strong>Elenco:</strong> {selectedMovie.credits?.cast.slice(0, 5).map(c => c.name).join(', ') || 'N/A'}</p>
                                <p><strong>Avaliação:</strong> {selectedMovie.vote_average?.toFixed(1) || 'N/A'}</p>
                                <div className="buttons">
                                    <button onClick={() => toggleFavorite(selectedMovie)}>
                                        {isFavorite(selectedMovie.id) ? 'Remover dos Favoritos' : 'Adicionar aos Favoritos'}
                                    </button>
                                </div>
                            </div>
                        )}
                    </div>
                </div>
            )}
    
            <div className="footer">
                <p>© TMDB Search App</p>
            </div>
        </div>
    );
}