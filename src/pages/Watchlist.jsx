import axios from "axios";
import React, { useState } from "react";

export const Watchlist = () => {
  const [watchlist, setWatchlist] = useState(
    JSON.parse(localStorage.getItem("watchlist")) || []
  );

  const removeFromWatchlist = (id) => {
    const updated = watchlist.filter((m) => m.id !== id);
    setWatchlist(updated);
    localStorage.setItem("watchlist", JSON.stringify(updated));
  };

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

  return (
    <>
      <div className="p-4">
        <h2 className="text-xl font-bold mb-4">📌 My Watchlist</h2>

        {watchlist.length === 0 ? (
          <p>No movies in your watchlist.</p>
        ) : (
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-4">
            {watchlist.map((movie) => (
              <div
                key={movie.id}
                className="bg-gray-800 text-white rounded overflow-hidden"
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
                <div className="p-2">
                  <h3 className="text-sm font-bold">{movie.title}</h3>

                  {/* Watch Button */}
                  <button
                    onClick={() => handleWatch(movie)}
                    className="bg-green-600 text-white text-xs px-3 py-1 rounded m-2 hover:bg-green-700"
                  >
                    🎬 Watch Movie
                  </button>

                  <button
                    onClick={() => removeFromWatchlist(movie.id)}
                    className="bg-red-600 text-white text-xs px-3 py-1 rounded mt-2"
                  >
                    Remove
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </>
  );
};
