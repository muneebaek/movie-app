import React, { useEffect, useState } from "react";
import { useDebounce } from "../hooks/useDebounce";
import axios from "axios";
import { useThrottle } from "../hooks/useThrottle ";

export const Home = () => {
  const [query, setQuery] = useState("");
  const [movies, setMovies] = useState([]);
  const debounceQuery = useDebounce(query, 500);
  const [page, setPage] = useState(1);
  const [selectedGenre, setSelectedGenre] = useState("");
  const [selectedRating, setSelectedRating] = useState("");
  const [genres, setGenres] = useState([]);

  const [watchlist, setWatchlist] = useState(
    JSON.parse(localStorage.getItem("watchlist")) || []
  );

  //movie fetch & pagination
  useEffect(() => {
    const fetchMovies = async () => {
      try {
        if (debounceQuery.trim() === "") {
          const res = await axios.get(
            `https://api.themoviedb.org/3/movie/now_playing?api_key=${
              import.meta.env.VITE_TMDB_API_KEY
            }&page=${page}`
          );
          setMovies(res.data.results);

          // Search results
        } else {
          const res = await axios.get(
            `https://api.themoviedb.org/3/search/movie?api_key=${
              import.meta.env.VITE_TMDB_API_KEY
            }&query=${debounceQuery}&page=${page}`
          );
          setMovies(res.data.results);
        }
      } catch (err) {
        console.error("API Error:", err);
      }
    };

    fetchMovies();
  }, [debounceQuery, page]);

  //debounce
  useEffect(() => {
    setPage(1);
  }, [debounceQuery]);

  //throtling
  const throttledQuery = useThrottle(query, 2000);

  useEffect(() => {
    if (throttledQuery.trim() === "") return;

    axios
      .get(`https://api.themoviedb.org/3/search/movie`, {
        params: {
          api_key: import.meta.env.VITE_TMDB_KEY,
          query: throttledQuery,
        },
      })
      .then((res) => {
        setMovies(res.data.results || []);
      })
      .catch((err) => console.error(err));
  }, [throttledQuery]);

  // Fetch genres list
  useEffect(() => {
    fetch(
      `https://api.themoviedb.org/3/genre/movie/list?api_key=${
        import.meta.env.VITE_TMDB_API_KEY
      }&language=en-US`
    )
      .then((res) => res.json())
      .then((data) => setGenres(data.genres));
  }, []);

  // Filter logic
  const filteredMovies = movies.filter((movie) => {
    const genreMatch = selectedGenre
      ? movie.genre_ids.includes(Number(selectedGenre))
      : true;
    const ratingMatch = selectedRating
      ? movie.vote_average >= Number(selectedRating)
      : true;
    return genreMatch && ratingMatch;
  });

  //movie watch
  // const handleWatch = (movie) => {
  // Direct YouTube search for trailer
  //   const youtubeSearchUrl = `https://www.youtube.com/results?search_query=${encodeURIComponent(movie.title + ' trailer')}`;
  //   window.open(youtubeSearchUrl, '_blank');
  // };

  //movies watch
  const handleWatch = async (movie) => {
    try {
      const res = await axios.get(
        `https://api.themoviedb.org/3/movie/${movie.id}/videos`,
        {
          params: {
            api_key: import.meta.env.VITE_TMDB_API_KEY,
          },
        }
      );

      const trailer = res.data.results.find(
        (vid) => vid.type === "Trailer" && vid.site === "YouTube"
      );

      if (trailer) {
        window.open(`https://www.youtube.com/watch?v=${trailer.key}`, "_blank");
      } else {
        alert("Trailer not found!");
      }
    } catch (err) {
      console.error("Error fetching trailer:", err);
    }
  };

  //watchlist
  useEffect(() => {
    localStorage.setItem("watchlist", JSON.stringify(watchlist));
  }, [watchlist]);

  //add watchlist
  const addToWatchlist = (movie) => {
    if (!watchlist.some((m) => m.id === movie.id)) {
      const updatedList = [...watchlist, movie];
      setWatchlist(updatedList); // useEffect will auto save
    }
  };

  //remove watchlist
  const removeFromWatchlist = (id) => {
    const updatedList = watchlist.filter((m) => m.id !== id);
    setWatchlist(updatedList); // useEffect will auto save
  };

  return (
    <>
      <div className="container mx-auto p-4 text-white">
        <div className="px-4 py-6 sm:px-6 md:px-8 lg:px-10 max-w-3xl mx-auto">
          <input
            type="text"
            placeholder="Search Movies..."
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            className="w-full p-3 rounded-lg border border-gray-300 text-black shadow-sm text-base sm:text-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition"
          />
        </div>
        {/* Filter Controls */}
        <div className="flex flex-wrap gap-4 mb-6">
          {/* Genre Filter */}
          <select
            value={selectedGenre}
            onChange={(e) => setSelectedGenre(e.target.value)}
            className="bg-gray-800 p-2 rounded"
          >
            <option value="">All Genres</option>
            {genres.map((genre) => (
              <option key={genre.id} value={genre.id}>
                {genre.name}
              </option>
            ))}
          </select>

          {/* Rating Filter */}
          <select
            value={selectedRating}
            onChange={(e) => setSelectedRating(e.target.value)}
            className="bg-gray-800 p-2 rounded"
          >
            <option value="">All Ratings</option>
            <option value="8">8+</option>
            <option value="7">7+</option>
            <option value="6">6+</option>
            <option value="5">5+</option>
            <option value="4">4+</option>
          </select>
        </div>
        {/* movielist */}
        <div className="grid gap-6 mt-8 grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 ms-2">
          {filteredMovies.map((movie) => (
            <div
              key={movie.id}
              className="bg-white rounded shadow overflow-hidden"
            >
              <img
                src={
                  movie.poster_path
                    ? `https://image.tmdb.org/t/p/w500${movie.poster_path}`
                    : "https://via.placeholder.com/500x750?text=No+Image"
                }
                alt={movie.title}
                className="w-full h-72 object-cover"
              />

              <div>
                <h3 className="text-sm font-semibold ms-2  text-black">
                  {movie.title}
                </h3>
                <p className="text-sm text-gray-400 ms-2">
                  ⭐ {movie.vote_average.toFixed(1)}
                </p>
                <p className="text-xs text-gray-500 ms-2">
                  {movie.release_date}
                </p>
              </div>

              {/* Watch Button */}
              <button
                onClick={() => handleWatch(movie)}
                className="bg-green-600 text-white text-xs px-3 py-1 rounded m-2 hover:bg-green-700"
              >
                🎬 Watch Movie
              </button>

              <button
                onClick={() =>
                  watchlist.some((m) => m.id === movie.id)
                    ? removeFromWatchlist(movie.id)
                    : addToWatchlist(movie)
                }
                className={`text-xs px-3 py-1 rounded m-2 font-semibold transition-all ${
                  watchlist.some((m) => m.id === movie.id)
                    ? "bg-red-600 hover:bg-red-700 text-white"
                    : "bg-blue-600 hover:bg-blue-700 text-white"
                }`}
              >
                {watchlist.some((m) => m.id === movie.id)
                  ? "Remove from Watchlist"
                  : "Add to Watchlist"}
              </button>
            </div>
          ))}
        </div>
        {debounceQuery.trim() !== "" && movies.length === 0 && (
          <div className="text-center text-gray-500 mt-8 text-lg">
            😢 No results found for "
            <span className="font-semibold">{debounceQuery}</span>"
          </div>
        )}
        ;{/* pagenation */}
        {movies.length > 0 && (
          <div className="flex justify-center items-center mt-8 gap-4">
            <button
              onClick={() => setPage((prev) => Math.max(prev - 1, 1))}
              disabled={page === 1}
              className="px-4 py-2 bg-blue-600 text-white rounded disabled:opacity-50"
            >
              Prev
            </button>
            <span className="text-lg font-medium text-black">Page {page}</span>
            <button
              onClick={() => setPage((prev) => prev + 1)}
              className="px-4 py-2 bg-blue-600 text-white rounded"
            >
              Next
            </button>
          </div>
        )}
      </div>
    </>
  );
};
