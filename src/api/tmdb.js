const API_KEY = process.env.REACT_APP_TMDB_API_KEY;
const BASE_URL = 'https://api.themoviedb.org/3';

export const searchMovies = async (query, page = 1) => {
    const response = await fetch(`${BASE_URL}/search/movie?api_key=${API_KEY}&query=${query}&page=${page}&language=pt-BR`);
    if (!response.ok) {
        throw new Error('Erro ao buscar filmes.');
    }
    return response.json();
};

export const getMovieDetails = async (movieId) => {
    const response = await fetch(`${BASE_URL}/movie/${movieId}?api_key=${API_KEY}&language=pt-BR&append_to_response=credits`);
    if (!response.ok) {
        throw new Error('Erro ao buscar detalhes do filme.');
    }
    return response.json();
};