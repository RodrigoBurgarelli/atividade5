import React, { useState, useEffect } from 'react';
import { useParams } from 'react-router-dom';

import { useFavorites } from '../context/FavoritesContext';

const API_KEY = process.env.REACT_APP_TMDB_API_KEY || "";
const API_BASE = 'https://api.themoviedb.org/3';
const IMG_BASE = 'https://image.tmdb.org/t/p/w500';

export default function MovieDetailsPage() {
    const { id } = useParams();

    const [movie, setMovie] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);


    const { isFavorite, addFavorite, removeFavorite } = useFavorites();

    useEffect(() => {
        if (!id) return;
        
        let cancelled = false;
        async function fetchDetails() {
            setLoading(true);
            setError(null);
            try {
                if (!API_KEY) throw new Error('API key não configurada.');
                
                const res = await fetch(`${API_BASE}/movie/${id}?api_key=${API_KEY}&language=pt-BR&append_to_response=credits`);
                if (!res.ok) throw new Error('Erro ao carregar detalhes');
                
                const data = await res.json();
                if (!cancelled) {
                    setMovie(data);
                }
            } catch (err) {
                if (!cancelled) setError(err.message);
            } finally {
                if (!cancelled) setLoading(false);
            }
        }
        fetchDetails();
        
        return () => { cancelled = true; };
    }, [id]);

    const toggleFavorite = () => {
        if (movie) {
            if (isFavorite(movie.id)) {
                removeFavorite(movie.id);
            } else {
                addFavorite({
                    id: movie.id,
                    title: movie.title,
                    poster_path: movie.poster_path,
                    release_date: movie.release_date
                });
            }
        }
    };

    if (loading) return <div className="loading">Carregando detalhes...</div>;
    if (error) return <div className="error">{error}</div>;
    if (!movie) return <div className="no-movie">Filme não encontrado.</div>;

    const director = movie.credits?.crew.find(person => person.job === 'Director');
    const cast = movie.credits?.cast.slice(0, 5).map(person => person.name).join(', ');

    return (
        <div className="container movie-details-page">
            <div className="details-header">
                <img src={`${IMG_BASE}${movie.poster_path}`} alt={movie.title} className="details-poster" />
                <div className="details-info">
                    <h1>{movie.title} ({movie.release_date?.substring(0, 4)})</h1>
                    <p><strong>Sinopse:</strong> {movie.overview || 'Sinopse não disponível.'}</p>
                    <p><strong>Diretor:</strong> {director ? director.name : 'Não informado'}</p>
                    <p><strong>Elenco:</strong> {cast || 'Não informado'}</p>
                    <p><strong>Avaliação:</strong> {movie.vote_average?.toFixed(1) || 'N/A'} / 10</p>
                    <button onClick={toggleFavorite}>
                        {isFavorite(movie.id) ? 'Remover dos Favoritos' : 'Adicionar aos Favoritos'}
                    </button>
                </div>
            </div>
        </div>
    );
}