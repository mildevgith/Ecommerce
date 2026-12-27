// src/pages/Recetas.jsx
import { AnimatePresence, motion } from "framer-motion";
import {
  ArrowRight,
  ChefHat,
  Clock,
  ExternalLink,
  Heart,
  MessageCircle,
  Pause,
  Play,
  Search,
  ShoppingCart,
  Sparkles,
  Users,
  Volume2,
  VolumeX,
  X,
} from "lucide-react";
import { useEffect, useMemo, useRef, useState } from "react";
import { Link } from "react-router-dom";
import mix from "../assets/mix.jpeg";
import api from "../axios";

const HERO_RECETAS_HD =
  "https://images.unsplash.com/photo-1559737558-2b6c15a8d4de?auto=format&fit=crop&w=2070&q=90";

function getYoutubeEmbedUrl(url = "") {
  if (!url) return null;
  try {
    const u = new URL(url);
    if (u.hostname.includes("youtu.be")) {
      return `https://www.youtube.com/embed/${u.pathname.slice(1)}`;
    }
    const v = u.searchParams.get("v");
    if (v) return `https://www.youtube.com/embed/${v}`;
    if (u.pathname.includes("/embed/")) return url;
    if (u.pathname.includes("/shorts/")) {
      return `https://www.youtube.com/embed/${u.pathname.split("/shorts/")[1]}`;
    }
  } catch {
    return null;
  }
  return null;
}

export default function Recetas() {
  const whatsappNumber = "573174262521";
  const [recetasList, setRecetasList] = useState([]);
  const [loading, setLoading] = useState(true);

  const [isMuted, setIsMuted] = useState(true);
  const [isPlaying, setIsPlaying] = useState(true);
  const videoRef = useRef(null);

  const [selectedCategory, setSelectedCategory] = useState("todas");
  const [selectedDifficulty, setSelectedDifficulty] = useState("todas");
  const [searchQuery, setSearchQuery] = useState("");
  const [onlyFavorites, setOnlyFavorites] = useState(false);
  const [favorites, setFavorites] = useState(() => {
    try {
      const saved = localStorage.getItem("expomar_fav_recetas");
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });

  const [selectedRecipe, setSelectedRecipe] = useState(null);

  const brandVideoUrl =
    "https://dwmycqqysdursrzpxgzz.supabase.co/storage/v1/object/public/Products/video%20de%20ceviches.mp4";

  useEffect(() => {
    const fetchRecetas = async () => {
      try {
        const response = await api.get("/recetas/");
        const data = response.data;
        setRecetasList(Array.isArray(data) ? data : data.results || []);
      } catch (error) {
        console.error("Error cargando recetas desde el backend:", error);
      } finally {
        setLoading(false);
      }
    };
    fetchRecetas();
  }, []);

  useEffect(() => {
    try {
      localStorage.setItem("expomar_fav_recetas", JSON.stringify(favorites));
    } catch {
      // Silencioso si el almacenamiento no está disponible
    }
  }, [favorites]);

  const toggleAudio = () => {
    if (videoRef.current) {
      videoRef.current.muted = !videoRef.current.muted;
      setIsMuted(videoRef.current.muted);
    }
  };

  const togglePlay = () => {
    if (!videoRef.current) return;
    if (videoRef.current.paused) {
      videoRef.current.play();
      setIsPlaying(true);
    } else {
      videoRef.current.pause();
      setIsPlaying(false);
    }
  };

  const toggleFavorite = (e, id) => {
    e.stopPropagation();
    setFavorites((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  const categories = useMemo(() => {
    const set = new Set();
    recetasList.forEach((r) => {
      if (r.categoria) set.add(r.categoria);
    });
    return Array.from(set);
  }, [recetasList]);

  const difficulties = useMemo(() => {
    const set = new Set();
    recetasList.forEach((r) => {
      if (r.dificultad) set.add(r.dificultad);
    });
    return Array.from(set);
  }, [recetasList]);

  const filteredRecipes = useMemo(() => {
    return recetasList.filter((receta) => {
      if (onlyFavorites && !favorites.includes(receta.id)) return false;
      if (
        selectedCategory !== "todas" &&
        receta.categoria !== selectedCategory
      ) {
        return false;
      }
      if (
        selectedDifficulty !== "todas" &&
        receta.dificultad !== selectedDifficulty
      ) {
        return false;
      }
      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase();
        const matchTitulo = (receta.titulo || "").toLowerCase().includes(q);
        const matchIng = (receta.ingrediente_principal || "")
          .toLowerCase()
          .includes(q);
        const matchDesc = (receta.descripcion || "").toLowerCase().includes(q);
        if (!matchTitulo && !matchIng && !matchDesc) return false;
      }
      return true;
    });
  }, [
    recetasList,
    onlyFavorites,
    favorites,
    selectedCategory,
    selectedDifficulty,
    searchQuery,
  ]);

  const activeEmbedUrl = selectedRecipe
    ? getYoutubeEmbedUrl(selectedRecipe.youtube_url)
    : null;

  return (
    <main className="min-h-screen bg-[#FAF9F6] pb-24 text-[#232A56] selection:bg-[#0F93B9]/20 selection:text-[#232A56]">
      <section className="relative overflow-hidden bg-[#232A56] px-6 py-16 text-white lg:py-20">
        <img
          src={HERO_RECETAS_HD}
          alt="Preparaciones marinas Expomarket"
          onError={(e) => {
            e.currentTarget.src = mix;
          }}
          className="absolute inset-0 h-full w-full object-cover object-center opacity-35 contrast-105"
        />
        <div className="absolute inset-0 bg-gradient-to-r from-[#232A56]/95 via-[#232A56]/75 to-[#232A56]/55" />
        <div className="absolute inset-0 bg-gradient-to-t from-[#232A56]/85 via-transparent to-transparent" />

        <div className="relative z-10 mx-auto grid max-w-7xl grid-cols-1 items-center gap-12 lg:grid-cols-12">
          <div className="space-y-6 text-center lg:col-span-6 lg:text-left">
            <span className="inline-flex items-center gap-2 text-[11px] font-semibold uppercase tracking-[0.22em] text-[#0F93B9]">
              <ChefHat className="h-4 w-4 text-[#DD7126]" />
              Inspiración Culinaria · Expomarket
            </span>
            <h1 className="text-4xl font-semibold leading-[1.08] tracking-tight sm:text-5xl lg:text-6xl">
              Recetas del mar para{" "}
              <span className="text-[#DD7126]">sorprender.</span>
            </h1>
            <p className="mx-auto max-w-xl text-sm leading-relaxed text-white/80 md:text-base lg:mx-0">
              Eleva tus preparaciones en casa con pescados y mariscos de cadena
              de frío en Cali. Mira el paso a paso en video y encuentra el corte
              exacto en nuestro catálogo.
            </p>
            <div className="flex flex-wrap justify-center gap-3 pt-1 text-xs text-white/85 lg:justify-start">
              <span className="rounded-full bg-[#232A56]/80 px-4 py-1.5 backdrop-blur-md ring-1 ring-white/20">
                {recetasList.length} recetas publicadas
              </span>
              <span className="rounded-full bg-[#232A56]/80 px-4 py-1.5 backdrop-blur-md ring-1 ring-white/20">
                Video paso a paso
              </span>
              <span className="rounded-full bg-[#232A56]/80 px-4 py-1.5 backdrop-blur-md ring-1 ring-white/20">
                Compra en 1 clic
              </span>
            </div>
          </div>

          <div className="flex justify-center lg:col-span-6">
            <div className="relative w-full max-w-[330px]">
              <div className="relative flex aspect-[4/5] items-center justify-center overflow-hidden rounded-3xl bg-[#1a1f3c] shadow-2xl ring-1 ring-white/15">
                <video
                  ref={videoRef}
                  autoPlay
                  loop
                  muted
                  playsInline
                  className="h-full w-full object-contain"
                >
                  <source src={brandVideoUrl} type="video/mp4" />
                  Tu navegador no soporta videos HTML5.
                </video>

                <div className="absolute left-4 top-4">
                  <span className="rounded-full bg-black/50 px-3 py-1 text-[10px] font-semibold uppercase tracking-wider text-white backdrop-blur-md">
                    Experiencia Expomarket
                  </span>
                </div>

                <div className="absolute bottom-4 right-4 flex items-center gap-2">
                  <button
                    type="button"
                    onClick={togglePlay}
                    className="flex h-10 w-10 items-center justify-center rounded-full bg-black/65 text-white backdrop-blur-md ring-1 ring-white/20 transition-colors hover:bg-[#DD7126]"
                    title={isPlaying ? "Pausar video" : "Reproducir video"}
                  >
                    {isPlaying ? <Pause size={16} /> : <Play size={16} />}
                  </button>
                  <button
                    type="button"
                    onClick={toggleAudio}
                    className="flex h-10 w-10 items-center justify-center rounded-full bg-black/65 text-white backdrop-blur-md ring-1 ring-white/20 transition-colors hover:bg-[#0F93B9]"
                    title={isMuted ? "Activar audio" : "Silenciar"}
                  >
                    {isMuted ? (
                      <VolumeX size={16} />
                    ) : (
                      <Volume2 size={16} className="text-[#DD7126]" />
                    )}
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="sticky top-[80px] z-30 border-b border-[#232A56]/10 bg-[#FAF9F6]/95 backdrop-blur-md">
        <div className="mx-auto flex max-w-7xl flex-col gap-4 px-6 py-4 lg:flex-row lg:items-center lg:justify-between">
          <div className="flex items-center gap-2 overflow-x-auto pb-1 lg:pb-0">
            <button
              type="button"
              onClick={() => {
                setSelectedCategory("todas");
                setOnlyFavorites(false);
              }}
              className={`shrink-0 rounded-full px-4 py-2 text-xs font-medium transition-all ${
                selectedCategory === "todas" && !onlyFavorites
                  ? "bg-[#232A56] text-white"
                  : "bg-white text-[#232A56]/75 ring-1 ring-[#232A56]/15 hover:text-[#0F93B9]"
              }`}
            >
              Todas ({recetasList.length})
            </button>

            <button
              type="button"
              onClick={() => setOnlyFavorites((prev) => !prev)}
              className={`inline-flex shrink-0 items-center gap-1.5 rounded-full px-4 py-2 text-xs font-medium transition-all ${
                onlyFavorites
                  ? "bg-[#DD7126] text-white"
                  : "bg-white text-[#DD7126] ring-1 ring-[#DD7126]/30 hover:bg-[#DD7126]/10"
              }`}
            >
              <Heart
                size={13}
                className={onlyFavorites ? "fill-white" : ""}
              />
              Favoritas ({favorites.length})
            </button>

            {categories.map((cat) => (
              <button
                key={cat}
                type="button"
                onClick={() => {
                  setSelectedCategory(cat);
                  setOnlyFavorites(false);
                }}
                className={`shrink-0 rounded-full px-4 py-2 text-xs font-medium transition-all ${
                  selectedCategory === cat && !onlyFavorites
                    ? "bg-[#232A56] text-white"
                    : "bg-white text-[#232A56]/75 ring-1 ring-[#232A56]/15 hover:text-[#0F93B9]"
                }`}
              >
                {cat}
              </button>
            ))}
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <div className="flex flex-1 items-center gap-2 rounded-full bg-white px-3.5 py-2 ring-1 ring-[#232A56]/15 focus-within:ring-2 focus-within:ring-[#0F93B9] sm:w-56 sm:flex-none">
              <Search className="h-3.5 w-3.5 shrink-0 text-[#0F93B9]" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Buscar por ingrediente..."
                className="w-full bg-transparent text-xs text-[#232A56] outline-none placeholder:text-[#232A56]/40"
              />
              {searchQuery && (
                <button
                  type="button"
                  onClick={() => setSearchQuery("")}
                  className="text-[#232A56]/40 hover:text-[#232A56]"
                >
                  <X className="h-3.5 w-3.5" />
                </button>
              )}
            </div>

            {difficulties.length > 0 && (
              <select
                value={selectedDifficulty}
                onChange={(e) => setSelectedDifficulty(e.target.value)}
                aria-label="Filtrar por dificultad"
                className="cursor-pointer rounded-full bg-white px-4 py-2 text-xs font-medium text-[#232A56] outline-none ring-1 ring-[#232A56]/15 focus:ring-2 focus:ring-[#0F93B9]"
              >
                <option value="todas">Dificultad: Todas</option>
                {difficulties.map((dif) => (
                  <option key={dif} value={dif}>
                    {dif}
                  </option>
                ))}
              </select>
            )}
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-6 pt-14">
        <div className="mb-10 flex flex-col justify-between gap-3 md:flex-row md:items-end">
          <div>
            <span className="mb-1 block text-[11px] font-semibold uppercase tracking-[0.2em] text-[#0F93B9]">
              Paso a paso
            </span>
            <h2 className="text-3xl font-semibold tracking-tight text-[#232A56]">
              Recomendaciones de cocina
            </h2>
          </div>
          <p className="text-xs text-[#232A56]/60">
            Haz clic en cualquier receta para ver el video y comprar su
            ingrediente principal.
          </p>
        </div>

        {loading ? (
          <div className="flex flex-col items-center justify-center gap-3 py-24">
            <div className="h-9 w-9 animate-spin rounded-full border-2 border-[#232A56]/20 border-t-[#0F93B9]" />
            <p className="text-sm font-medium text-[#232A56]/60">
              Cargando recetas...
            </p>
          </div>
        ) : filteredRecipes.length === 0 ? (
          <div className="mx-auto max-w-md rounded-3xl bg-white p-12 text-center ring-1 ring-[#232A56]/10">
            <p className="text-base font-semibold text-[#232A56]">
              No hay recetas con estos filtros
            </p>
            <p className="mt-2 text-xs text-[#232A56]/60">
              Limpia la búsqueda o desactiva el filtro de favoritas.
            </p>
            <button
              type="button"
              onClick={() => {
                setSelectedCategory("todas");
                setSelectedDifficulty("todas");
                setSearchQuery("");
                setOnlyFavorites(false);
              }}
              className="mt-5 rounded-full bg-[#232A56] px-6 py-2.5 text-xs font-semibold text-white transition-colors hover:bg-[#DD7126]"
            >
              Ver todas las recetas
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-8 md:grid-cols-2">
            {filteredRecipes.map((receta) => {
              const isFav = favorites.includes(receta.id);
              const searchIngredientUrl = `/productos?search=${encodeURIComponent(
                receta.ingrediente_principal || ""
              )}`;

              return (
                <motion.article
                  key={receta.id}
                  layout
                  whileHover={{ y: -4 }}
                  onClick={() => setSelectedRecipe(receta)}
                  className="group flex cursor-pointer flex-col justify-between overflow-hidden rounded-3xl bg-white ring-1 ring-[#232A56]/10 transition-shadow hover:shadow-xl"
                >
                  <div>
                    <div className="relative h-64 overflow-hidden bg-[#232A56]/5">
                      <img
                        src={
                          receta.imagen ||
                          "https://via.placeholder.com/800x600?text=Expomarket"
                        }
                        alt={receta.titulo}
                        className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-105"
                      />
                      <div className="absolute inset-0 bg-gradient-to-t from-[#232A56]/70 via-transparent to-transparent" />

                      <span className="absolute left-4 top-4 rounded-full bg-white/95 px-3 py-1 text-[10px] font-semibold uppercase tracking-wider text-[#232A56] shadow-sm">
                        {receta.categoria || "Receta"}
                      </span>

                      <button
                        type="button"
                        onClick={(e) => toggleFavorite(e, receta.id)}
                        aria-label="Guardar en favoritas"
                        className="absolute right-4 top-4 flex h-9 w-9 items-center justify-center rounded-full bg-white/90 text-[#232A56] backdrop-blur-md transition-colors hover:bg-white"
                      >
                        <Heart
                          size={16}
                          className={
                            isFav
                              ? "fill-[#DD7126] text-[#DD7126]"
                              : "text-[#232A56]"
                          }
                        />
                      </button>

                      {receta.youtube_url && (
                        <span className="absolute bottom-4 left-4 inline-flex items-center gap-1.5 rounded-full bg-[#DD7126] px-3.5 py-1.5 text-[11px] font-semibold text-white shadow-md">
                          <Play size={13} fill="white" /> Ver en video
                        </span>
                      )}
                    </div>

                    <div className="p-7 pb-4">
                      <div className="mb-3 flex flex-wrap items-center gap-3 text-xs font-medium text-[#232A56]/60">
                        <span className="inline-flex items-center gap-1 text-[#DD7126]">
                          <Clock size={14} /> {receta.tiempo}
                        </span>
                        <span>•</span>
                        <span className="inline-flex items-center gap-1">
                          <Users size={14} /> {receta.porciones}
                        </span>
                        <span>•</span>
                        <span>{receta.dificultad}</span>
                      </div>

                      <h3 className="text-xl font-semibold tracking-tight text-[#232A56] transition-colors group-hover:text-[#DD7126]">
                        {receta.titulo}
                      </h3>
                      <p className="mt-2 line-clamp-2 text-sm leading-relaxed text-[#232A56]/65">
                        {receta.descripcion}
                      </p>

                      {receta.ingrediente_principal && (
                        <div className="mt-5 flex items-center justify-between rounded-2xl bg-[#FAF9F6] px-4 py-3 text-xs ring-1 ring-[#232A56]/10">
                          <span className="text-[#232A56]/75">
                            Ingrediente estrella:{" "}
                            <strong className="text-[#232A56]">
                              {receta.ingrediente_principal}
                            </strong>
                          </span>
                          <Sparkles size={15} className="text-[#0F93B9]" />
                        </div>
                      )}
                    </div>
                  </div>

                  <div
                    className="flex flex-col gap-2.5 p-7 pt-3 sm:flex-row"
                    onClick={(e) => e.stopPropagation()}
                  >
                    <Link
                      to={
                        receta.ingrediente_principal
                          ? searchIngredientUrl
                          : "/productos"
                      }
                      className="flex flex-1 items-center justify-center gap-2 rounded-full bg-[#232A56] py-3 text-xs font-semibold text-white transition-colors hover:bg-[#DD7126]"
                    >
                      <ShoppingCart size={15} /> Comprar ingrediente{" "}
                      <ArrowRight size={13} />
                    </Link>
                    <a
                      href={`https://wa.me/${whatsappNumber}?text=${encodeURIComponent(
                        `¡Hola Expomarket! Me antojé de la receta "${receta.titulo}" y quisiera pedir sus ingredientes.`
                      )}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="flex items-center justify-center gap-2 rounded-full border border-[#0F93B9]/35 px-5 py-3 text-xs font-semibold text-[#0F93B9] transition-colors hover:bg-[#0F93B9] hover:text-white"
                    >
                      <MessageCircle size={15} /> Consultar
                    </a>
                  </div>
                </motion.article>
              );
            })}
          </div>
        )}
      </section>

      <section className="mx-auto mt-20 max-w-7xl px-6">
        <div className="flex flex-col items-center justify-between gap-8 rounded-3xl bg-[#232A56] p-8 text-white md:flex-row md:p-14">
          <div className="max-w-xl space-y-3 text-center md:text-left">
            <span className="text-[11px] font-semibold uppercase tracking-[0.2em] text-[#0F93B9]">
              Aliados gastronómicos
            </span>
            <h3 className="text-2xl font-semibold md:text-3xl">
              ¿Tienes un restaurante o negocio en Cali?
            </h3>
            <p className="text-sm leading-relaxed text-white/75">
              Abastecemos cocinas con producto estandarizado, precios por
              volumen y cadena de frío garantizada.
            </p>
          </div>

          <a
            href={`https://wa.me/${whatsappNumber}?text=${encodeURIComponent(
              "¡Hola Expomarket! Me interesa conocer más sobre el abastecimiento mayorista para mi negocio gastronómico."
            )}`}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex shrink-0 items-center gap-2 rounded-full bg-[#DD7126] px-7 py-3.5 text-sm font-semibold text-white transition-colors hover:bg-white hover:text-[#232A56]"
          >
            <MessageCircle size={17} /> Hablar con asesor
          </a>
        </div>
      </section>

      <AnimatePresence>
        {selectedRecipe && (
          <div className="fixed inset-0 z-[60] flex items-center justify-center bg-[#232A56]/65 p-4 backdrop-blur-sm">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="absolute inset-0"
              onClick={() => setSelectedRecipe(null)}
            />
            <motion.div
              initial={{ opacity: 0, scale: 0.96, y: 12 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.96, y: 12 }}
              className="relative z-10 flex max-h-[90vh] w-full max-w-3xl flex-col overflow-hidden rounded-3xl bg-white shadow-2xl"
            >
              <button
                type="button"
                onClick={() => setSelectedRecipe(null)}
                className="absolute right-4 top-4 z-20 flex h-9 w-9 items-center justify-center rounded-full bg-white/95 text-[#232A56] shadow-md transition-colors hover:bg-[#DD7126] hover:text-white"
              >
                <X size={16} />
              </button>

              {activeEmbedUrl ? (
                <div className="aspect-video w-full bg-black">
                  <iframe
                    src={activeEmbedUrl}
                    title={selectedRecipe.titulo}
                    className="h-full w-full"
                    allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                    allowFullScreen
                  />
                </div>
              ) : (
                <div className="h-60 w-full overflow-hidden bg-[#232A56]/5">
                  <img
                    src={
                      selectedRecipe.imagen ||
                      "https://via.placeholder.com/800x600?text=Expomarket"
                    }
                    alt={selectedRecipe.titulo}
                    className="h-full w-full object-cover"
                  />
                </div>
              )}

              <div className="overflow-y-auto p-7">
                <div className="flex flex-wrap items-center gap-3 text-xs text-[#232A56]/60">
                  <span className="font-semibold uppercase tracking-wider text-[#0F93B9]">
                    {selectedRecipe.categoria}
                  </span>
                  <span>•</span>
                  <span className="inline-flex items-center gap-1 text-[#DD7126]">
                    <Clock size={13} /> {selectedRecipe.tiempo}
                  </span>
                  <span>•</span>
                  <span>{selectedRecipe.porciones}</span>
                  <span>•</span>
                  <span>{selectedRecipe.dificultad}</span>
                </div>

                <h3 className="mt-2 text-2xl font-semibold text-[#232A56]">
                  {selectedRecipe.titulo}
                </h3>
                <p className="mt-3 text-sm leading-relaxed text-[#232A56]/70">
                  {selectedRecipe.descripcion}
                </p>

                <div className="mt-6 flex flex-wrap gap-3">
                  <Link
                    to={
                      selectedRecipe.ingrediente_principal
                        ? `/productos?search=${encodeURIComponent(
                            selectedRecipe.ingrediente_principal
                          )}`
                        : "/productos"
                    }
                    className="inline-flex flex-1 items-center justify-center gap-2 rounded-full bg-[#232A56] px-6 py-3 text-xs font-semibold text-white transition-colors hover:bg-[#DD7126]"
                  >
                    <ShoppingCart size={15} /> Buscar{" "}
                    {selectedRecipe.ingrediente_principal || "ingredientes"}
                  </Link>
                  {selectedRecipe.youtube_url && (
                    <a
                      href={selectedRecipe.youtube_url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center justify-center gap-2 rounded-full border border-[#232A56]/20 px-5 py-3 text-xs font-semibold text-[#232A56] transition-colors hover:border-[#0F93B9] hover:text-[#0F93B9]"
                    >
                      <ExternalLink size={14} /> Abrir en YouTube
                    </a>
                  )}
                </div>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </main>
  );
}
