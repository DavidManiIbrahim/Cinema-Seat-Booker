import { useState } from "react";
import { useMovies } from "@/hooks/use-movies";
import { MovieCard } from "@/components/MovieCard";
import { BottomNav } from "@/components/BottomNav";
import { Header } from "@/components/Header";
import { motion } from "framer-motion";
import { Loader2 } from "lucide-react";

export default function Home() {
  const { data: movies, isLoading } = useMovies();
  const [activeTab, setActiveTab] = useState<"now" | "coming">("now");

  if (isLoading) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <Loader2 className="w-8 h-8 animate-spin text-primary" />
      </div>
    );
  }

  // Fallback if no movies
  const movieList = movies || [];
  const featuredMovie = movieList[0];
  const remainingMovies = movieList.slice(1);

  return (
    <div className="min-h-screen bg-background pb-20">
      <Header />

      <main className="pt-20 px-4 max-w-7xl mx-auto space-y-8">
        {/* Featured Section */}
        {featuredMovie && (
          <section>
            <MovieCard movie={featuredMovie} featured />
          </section>
        )}

        {/* Filters */}
        <section>
          <div className="flex items-center gap-6 border-b border-white/10 pb-1">
            <button
              onClick={() => setActiveTab("now")}
              className={`pb-2 text-sm font-bold uppercase tracking-wider transition-colors relative ${
                activeTab === "now" ? "text-primary" : "text-muted-foreground hover:text-white"
              }`}
            >
              Now Showing
              {activeTab === "now" && (
                <motion.div
                  layoutId="activeTab"
                  className="absolute bottom-0 left-0 right-0 h-0.5 bg-primary"
                />
              )}
            </button>
            <button
              onClick={() => setActiveTab("coming")}
              className={`pb-2 text-sm font-bold uppercase tracking-wider transition-colors relative ${
                activeTab === "coming" ? "text-primary" : "text-muted-foreground hover:text-white"
              }`}
            >
              Coming Soon
              {activeTab === "coming" && (
                <motion.div
                  layoutId="activeTab"
                  className="absolute bottom-0 left-0 right-0 h-0.5 bg-primary"
                />
              )}
            </button>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-4 mt-6">
            {remainingMovies.map((movie) => (
              <MovieCard key={movie.id} movie={movie} />
            ))}
          </div>
          
          {remainingMovies.length === 0 && (
            <div className="py-20 text-center text-muted-foreground">
              No movies found in this category.
            </div>
          )}
        </section>
      </main>

      <BottomNav />
    </div>
  );
}
