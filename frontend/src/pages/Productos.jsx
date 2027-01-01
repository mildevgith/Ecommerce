// src/pages/Productos.jsx
import { AnimatePresence, motion } from "framer-motion";
import {
  ArrowUpDown,
  Check,
  MessageCircle,
  Plus,
  Search,
  ShieldCheck,
  Snowflake,
  X,
} from "lucide-react";
import { useEffect, useMemo, useState } from "react";
import { Link, useLocation } from "react-router-dom";
import mix from "../assets/mix.jpeg";
import axios from "../axios";
import { useCart } from "../context/CartContext";

const HERO_BANNER_HD =
  "https://images.unsplash.com/photo-1559737558-2b6c15a8d4de?auto=format&fit=crop&w=2070&q=90";

function getCardSpec(producto) {
  const raw = (producto?.descripcion || "").trim();
  if (!raw) return "Empaque al vacío · -18 °C";

  const lowered = raw.toLowerCase();
  if (lowered.includes("mixtura") || lowered.includes("océano")) {
    return "Ideal para arroces y cazuelas · -18 °C";
  }
  if (lowered.includes("alta cocina") || lowered.includes("sabores")) {
    return "Corte entero para plancha y ajillo · -18 °C";
  }

  const firstClause = raw.split(/[.;]/)[0].trim();
  return firstClause.length > 58
    ? `${firstClause.slice(0, 55).trim()}…`
    : firstClause;
}

export default function Productos() {
  const [productos, setProductos] = useState([]);
  const [categorias, setCategorias] = useState([]);
  const [loading, setLoading] = useState(true);

  // ESTADOS DE FILTRO Y ORDENAMIENTO (Cero recargas)
  const [selectedCategory, setSelectedCategory] = useState("todas");
  const [sortBy, setSortBy] = useState("relevantes");
  const [localSearch, setLocalSearch] = useState("");
  const [currentPage, setCurrentPage] = useState(1);
  const productsPerPage = 12;

  // INTERACCIÓN RÁPIDA
  const [addedId, setAddedId] = useState(null);
  const [productoSeleccionado, setProductoSeleccionado] = useState(null);

  const { addToCart } = useCart();
  const location = useLocation();
  const queryParams = new URLSearchParams(location.search);
  const searchTerm = queryParams.get("search") || "";

  const whatsappNumber = "573174262521";

  const getImageUrl = (url = "") => {
    if (!url) return "https://via.placeholder.com/600x600?text=Expomarket";
    const urlStr = String(url);
    if (urlStr.startsWith("http://") || urlStr.startsWith("https://")) {
      return urlStr;
    }
    const baseURL =
      import.meta.env.VITE_BACKEND_URL || "https://ecommerce-dsr6.onrender.com";
    return `${baseURL}${urlStr}`;
  };

  useEffect(() => {
    const obtenerDatos = async () => {
      setLoading(true);
      try {
        const endpoint = searchTerm
          ? `/productos/?search=${encodeURIComponent(searchTerm)}`
          : "/productos/";

        const [resProd, resCat] = await Promise.all([
          axios.get(endpoint),
          axios.get("/categorias/").catch(() => ({ data: [] })),
        ]);

        const dataFinal = resProd.data.results
          ? resProd.data.results
          : resProd.data;
        setProductos(Array.isArray(dataFinal) ? dataFinal : []);

        const catData = resCat.data.results ? resCat.data.results : resCat.data;
        const catList = Array.isArray(catData) ? catData : [];
        const filtradas = catList.filter((c) => {
          const n = (c.nombre || "").toLowerCase();
          return (
            !n.includes("transporte") &&
            !n.includes("fletes") &&
            !n.includes("logística")
          );
        });
        setCategorias(filtradas);
        setCurrentPage(1);
      } catch (error) {
        console.error("Error al conectar con la base de datos:", error);
        setProductos([]);
      } finally {
        setLoading(false);
      }
    };
    obtenerDatos();
  }, [searchTerm]);

  useEffect(() => {
    setCurrentPage(1);
  }, [selectedCategory, sortBy, localSearch]);

  const handleQuickAdd = (e, producto) => {
    e.stopPropagation();
    addToCart(producto);
    setAddedId(producto.id);
    setTimeout(() => setAddedId(null), 1200);
  };

  const processedProducts = useMemo(() => {
    let list = [...productos];

    if (selectedCategory === "ofertas") {
      list = list.filter((p) => p.en_oferta || p.precio_oferta != null);
    } else if (selectedCategory !== "todas") {
      list = list.filter((p) => {
        const pCat = p.categoria?.id ?? p.categoria;
        return String(pCat) === String(selectedCategory);
      });
    }

    if (localSearch.trim()) {
      const q = localSearch.toLowerCase();
      list = list.filter(
        (p) =>
          (p.nombre || "").toLowerCase().includes(q) ||
          (p.descripcion || "").toLowerCase().includes(q)
      );
    }

    if (sortBy === "menor") {
      list.sort(
        (a, b) =>
          Number(a.precio_oferta || a.precio) -
          Number(b.precio_oferta || b.precio)
      );
    } else if (sortBy === "mayor") {
      list.sort(
        (a, b) =>
          Number(b.precio_oferta || b.precio) -
          Number(a.precio_oferta || a.precio)
      );
    } else if (sortBy === "az") {
      list.sort((a, b) => (a.nombre || "").localeCompare(b.nombre || ""));
    }

    return list;
  }, [productos, selectedCategory, localSearch, sortBy]);

  const indexOfLast = currentPage * productsPerPage;
  const indexOfFirst = indexOfLast - productsPerPage;
  const currentProducts = processedProducts.slice(indexOfFirst, indexOfLast);
  const totalPages = Math.ceil(processedProducts.length / productsPerPage);

  return (
    <main className="min-h-screen bg-[#FAF9F6] text-[#232A56] selection:bg-[#0F93B9]/20 selection:text-[#232A56]">
      {/* =================================================================
          1. HERO EDITORIAL ALINEADO AL CONTENEDOR
      ================================================================= */}
      <div className="mx-auto max-w-7xl px-6 pt-6 md:pt-8">
        <section className="relative flex min-h-[290px] w-full items-end overflow-hidden rounded-3xl bg-[#232A56] px-6 py-10 ring-1 ring-[#232A56]/10 md:min-h-[340px] md:px-10 md:py-12">
          <img
            src={HERO_BANNER_HD}
            alt="Selección de pescados y mariscos de exportación"
            onError={(e) => {
              e.currentTarget.src = mix;
            }}
            className="absolute inset-0 h-full w-full object-cover object-center contrast-105 saturate-110"
          />
          <div className="absolute inset-0 bg-gradient-to-r from-[#232A56]/92 via-[#232A56]/60 to-transparent" />
          <div className="absolute inset-0 bg-gradient-to-t from-[#232A56]/80 via-transparent to-transparent" />

          <div className="relative z-10 flex w-full flex-col justify-between gap-6 md:flex-row md:items-end">
            <div className="max-w-2xl">
              <span className="mb-3 inline-flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-[0.22em] text-[#0F93B9]">
                <Snowflake className="h-3.5 w-3.5" />
                Catálogo Comercial · Cali
              </span>
              <h1 className="text-3xl font-semibold tracking-tight text-white sm:text-4xl md:text-5xl">
                {searchTerm
                  ? `Resultados para "${searchTerm}"`
                  : "Proteínas marinas de grado exportación."}
              </h1>
              <p className="mt-3 max-w-xl text-sm text-white/85 md:text-base">
                Cortes calibrados, trazabilidad y despacho refrigerado para
                cocinas profesionales y hogares exigentes.
              </p>
            </div>

            <div className="inline-flex w-fit shrink-0 items-center gap-2 rounded-full bg-[#232A56]/85 px-4 py-2 text-xs font-medium text-white backdrop-blur-md ring-1 ring-white/20">
              <ShieldCheck className="h-4 w-4 text-[#0F93B9]" />
              Trazabilidad y frío -18 °C
            </div>
          </div>
        </section>
      </div>

      {/* =================================================================
          2. BARRA DE FILTROS Y ORDENAMIENTO
      ================================================================= */}
      <section className="sticky top-[72px] z-30 mt-6 border-y border-[#232A56]/10 bg-[#FAF9F6]/95 backdrop-blur-md md:top-[80px]">
        <div className="mx-auto flex max-w-7xl flex-col gap-4 px-6 py-4 lg:flex-row lg:items-center lg:justify-between">
          <div className="flex items-center gap-2 overflow-x-auto pb-1 lg:pb-0">
            <button
              onClick={() => setSelectedCategory("todas")}
              className={`shrink-0 rounded-full px-4 py-2 text-xs font-medium transition-all ${
                selectedCategory === "todas"
                  ? "bg-[#232A56] text-white"
                  : "bg-white text-[#232A56]/75 ring-1 ring-[#232A56]/15 hover:bg-[#0F93B9]/10 hover:text-[#0F93B9]"
              }`}
            >
              Todas ({productos.length})
            </button>

            <button
              onClick={() => setSelectedCategory("ofertas")}
              className={`shrink-0 rounded-full px-4 py-2 text-xs font-medium transition-all ${
                selectedCategory === "ofertas"
                  ? "bg-[#DD7126] text-white"
                  : "bg-white text-[#DD7126] ring-1 ring-[#DD7126]/30 hover:bg-[#DD7126]/10"
              }`}
            >
              Ofertas
            </button>

            {categorias.map((cat) => (
              <button
                key={cat.id}
                onClick={() => setSelectedCategory(cat.id)}
                className={`shrink-0 rounded-full px-4 py-2 text-xs font-medium transition-all ${
                  String(selectedCategory) === String(cat.id)
                    ? "bg-[#232A56] text-white"
                    : "bg-white text-[#232A56]/75 ring-1 ring-[#232A56]/15 hover:bg-[#0F93B9]/10 hover:text-[#0F93B9]"
                }`}
              >
                {cat.nombre}
              </button>
            ))}
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <div className="flex flex-1 items-center gap-2 rounded-full bg-white px-3.5 py-2 ring-1 ring-[#232A56]/15 focus-within:ring-2 focus-within:ring-[#0F93B9] sm:w-52 sm:flex-none">
              <Search className="h-3.5 w-3.5 shrink-0 text-[#0F93B9]" />
              <input
                type="text"
                value={localSearch}
                onChange={(e) => setLocalSearch(e.target.value)}
                placeholder="Filtrar referencia..."
                className="w-full bg-transparent text-xs text-[#232A56] outline-none placeholder:text-[#232A56]/40"
              />
              {localSearch && (
                <button
                  onClick={() => setLocalSearch("")}
                  className="text-[#232A56]/40 hover:text-[#232A56]"
                >
                  <X className="h-3.5 w-3.5" />
                </button>
              )}
            </div>

            <div className="relative flex items-center">
              <ArrowUpDown className="pointer-events-none absolute left-3 h-3.5 w-3.5 text-[#232A56]/50" />
              <select
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value)}
                aria-label="Ordenar productos"
                className="cursor-pointer appearance-none rounded-full bg-white py-2 pl-8 pr-7 text-xs font-medium text-[#232A56] outline-none ring-1 ring-[#232A56]/15 focus:ring-2 focus:ring-[#0F93B9]"
              >
                <option value="relevantes">Relevantes</option>
                <option value="menor">Menor precio</option>
                <option value="mayor">Mayor precio</option>
                <option value="az">Nombre: A–Z</option>
              </select>
            </div>
          </div>
        </div>
      </section>

      {/* =================================================================
          3. GRILLA DE PRODUCTOS (UNIFORME CON HOME: 4 COLUMNAS)
      ================================================================= */}
      <section className="mx-auto max-w-7xl px-6 py-12 md:py-16">
        {searchTerm && (
          <div className="mb-8 flex items-center justify-between rounded-2xl bg-white px-5 py-3 text-sm ring-1 ring-[#232A56]/10">
            <span className="text-[#232A56]/75">
              Mostrando{" "}
              <strong className="text-[#232A56]">
                {processedProducts.length}
              </strong>{" "}
              referencias para "{searchTerm}"
            </span>
            <Link
              to="/productos"
              className="text-xs font-semibold text-[#DD7126] hover:underline"
            >
              Limpiar búsqueda
            </Link>
          </div>
        )}

        {loading ? (
          <div className="flex flex-col items-center justify-center gap-4 py-28">
            <div className="h-9 w-9 animate-spin rounded-full border-2 border-[#232A56]/20 border-t-[#0F93B9]" />
            <p className="text-sm font-medium text-[#232A56]/60">
              Cargando inventario...
            </p>
          </div>
        ) : processedProducts.length === 0 ? (
          <div className="mx-auto max-w-md rounded-3xl bg-white p-12 text-center ring-1 ring-[#232A56]/10">
            <p className="text-lg font-semibold text-[#232A56]">
              Sin referencias disponibles
            </p>
            <p className="mt-2 text-sm text-[#232A56]/60">
              Ajusta los filtros activos o consulta disponibilidad mayorista.
            </p>
            <button
              onClick={() => {
                setSelectedCategory("todas");
                setLocalSearch("");
              }}
              className="mt-6 rounded-full bg-[#232A56] px-6 py-2.5 text-xs font-medium text-white transition-colors hover:bg-[#DD7126]"
            >
              Ver todo el catálogo
            </button>
          </div>
        ) : (
          <>
            <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
              {currentProducts.map((producto) => {
                const regular = Number(producto?.precio || 0);
                const oferta = Number(producto?.precio_oferta || 0);
                const hasOffer =
                  (producto.en_oferta || producto.precio_oferta != null) &&
                  (oferta > 0 ? oferta < regular || regular === 0 : true);
                const priceToShow =
                  producto.precio_oferta != null && oferta > 0
                    ? oferta
                    : regular;
                const discountPct =
                  oferta > 0 && regular > 0 && oferta < regular
                    ? Math.round(((regular - oferta) / regular) * 100)
                    : 0;
                const isAdded = addedId === producto.id;
                const categoryLabel =
                  producto.categoria?.nombre || "Línea marina";
                const unitLabel = producto.unidad || "kg";

                return (
                  <motion.article
                    key={producto.id}
                    layout
                    initial={{ opacity: 0, y: 12 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.3 }}
                    onClick={() => setProductoSeleccionado(producto)}
                    className="group flex cursor-pointer select-none flex-col overflow-hidden rounded-3xl bg-white ring-1 ring-[#232A56]/10 transition-all duration-300 hover:-translate-y-0.5 hover:shadow-lg hover:ring-[#232A56]/20"
                  >
                    <div className="relative aspect-[4/3.6] w-full overflow-hidden bg-[#232A56]/5">
                      <img
                        src={getImageUrl(producto.imagen)}
                        alt={producto.nombre}
                        className="h-full w-full object-cover transition-transform duration-700 ease-out group-hover:scale-105"
                        onError={(e) => {
                          e.currentTarget.src =
                            "https://via.placeholder.com/600x600?text=Expomarket";
                        }}
                      />

                      <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#232A56]/35 via-transparent to-transparent" />

                      {hasOffer && (
                        <span className="absolute left-3.5 top-3.5 rounded-full bg-[#DD7126] px-3 py-1 text-[10px] font-semibold uppercase tracking-[0.14em] text-white shadow-sm">
                          {discountPct > 0
                            ? `-${discountPct}% oferta`
                            : "Oferta"}
                        </span>
                      )}

                      <button
                        type="button"
                        onClick={(e) => handleQuickAdd(e, producto)}
                        aria-label={`Añadir ${producto.nombre} al carrito`}
                        className={`absolute bottom-3.5 right-3.5 flex h-10 w-10 items-center justify-center rounded-full shadow-lg transition-all duration-300 ${
                          isAdded
                            ? "scale-110 bg-[#0F93B9] text-white"
                            : "bg-white/95 text-[#232A56] backdrop-blur-md hover:scale-105 hover:bg-[#DD7126] hover:text-white"
                        }`}
                      >
                        {isAdded ? (
                          <Check className="h-5 w-5" />
                        ) : (
                          <Plus className="h-5 w-5" />
                        )}
                      </button>
                    </div>

                    <div className="flex flex-1 flex-col justify-between p-4">
                      <div>
                        <div className="flex items-center justify-between gap-2 text-[10px] font-semibold uppercase tracking-[0.16em] text-[#0F93B9]">
                          <span className="truncate">{categoryLabel}</span>
                          <span className="shrink-0 rounded-full bg-[#FAF9F6] px-2 py-0.5 text-[#232A56]/70 ring-1 ring-[#232A56]/10">
                            -18 °C
                          </span>
                        </div>

                        <h3 className="mt-2 line-clamp-1 text-[15px] font-semibold tracking-tight text-[#232A56] transition-colors group-hover:text-[#DD7126] md:text-base">
                          {producto.nombre}
                        </h3>

                        <p className="mt-1 line-clamp-2 text-xs leading-relaxed text-[#232A56]/60">
                          {getCardSpec(producto)}
                        </p>
                      </div>

                      <div className="mt-4 flex items-baseline justify-between border-t border-[#232A56]/10 pt-3">
                        <div className="flex items-baseline gap-1.5">
                          <span
                            className={`text-lg font-semibold tabular-nums ${
                              hasOffer ? "text-[#DD7126]" : "text-[#232A56]"
                            }`}
                          >
                            ${priceToShow.toLocaleString("es-CO")}
                          </span>
                          {producto.precio_oferta && oferta < regular && (
                            <span className="text-[11px] font-medium tabular-nums text-[#232A56]/40 line-through">
                              ${regular.toLocaleString("es-CO")}
                            </span>
                          )}
                        </div>
                        <span className="text-[11px] font-medium text-[#232A56]/55">
                          / {unitLabel}
                        </span>
                      </div>
                    </div>
                  </motion.article>
                );
              })}
            </div>

            {totalPages > 1 && (
              <div className="mt-16 flex items-center justify-center gap-2">
                {Array.from({ length: totalPages }, (_, i) => i + 1).map(
                  (num) => (
                    <button
                      key={num}
                      onClick={() => {
                        setCurrentPage(num);
                        window.scrollTo({ top: 300, behavior: "smooth" });
                      }}
                      className={`h-10 w-10 rounded-full text-xs font-semibold transition-all ${
                        currentPage === num
                          ? "bg-[#232A56] text-white shadow-md"
                          : "bg-white text-[#232A56]/70 ring-1 ring-[#232A56]/15 hover:bg-[#DD7126] hover:text-white hover:ring-[#DD7126]"
                      }`}
                    >
                      {num}
                    </button>
                  )
                )}
              </div>
            )}
          </>
        )}
      </section>

      {/* =================================================================
          4. MODAL DE FICHA TÉCNICA / VISTA RÁPIDA
      ================================================================= */}
      <AnimatePresence>
        {productoSeleccionado && (
          <div className="fixed inset-0 z-[60] flex items-center justify-center bg-[#232A56]/60 p-4 backdrop-blur-sm">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="absolute inset-0"
              onClick={() => setProductoSeleccionado(null)}
            />
            <motion.div
              initial={{ opacity: 0, scale: 0.96, y: 12 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.96, y: 12 }}
              className="relative z-10 flex max-h-[90vh] w-full max-w-3xl flex-col overflow-hidden rounded-3xl bg-white shadow-2xl md:flex-row"
            >
              <button
                onClick={() => setProductoSeleccionado(null)}
                className="absolute right-4 top-4 z-20 flex h-9 w-9 items-center justify-center rounded-full bg-white/90 text-[#232A56] shadow-sm backdrop-blur-md transition-colors hover:bg-[#DD7126] hover:text-white"
              >
                <X size={16} />
              </button>

              <div className="h-72 w-full bg-[#232A56]/5 md:h-auto md:w-1/2">
                <img
                  src={getImageUrl(productoSeleccionado.imagen)}
                  alt={productoSeleccionado.nombre}
                  className="h-full w-full object-cover"
                  onError={(e) => {
                    e.currentTarget.src =
                      "https://via.placeholder.com/600x600?text=Expomarket";
                  }}
                />
              </div>

              <div className="flex w-full flex-col justify-between p-8 md:w-1/2">
                <div>
                  <span className="text-[11px] font-semibold uppercase tracking-widest text-[#0F93B9]">
                    Ficha de producto · Expomarket
                  </span>
                  <h2 className="mt-1.5 text-2xl font-semibold tracking-tight text-[#232A56]">
                    {productoSeleccionado.nombre}
                  </h2>
                  <p className="mt-4 text-sm leading-relaxed text-[#232A56]/70">
                    {productoSeleccionado.descripcion ||
                      "Referencia seleccionada con control térmico continuo para preservar textura, rendimiento y frescura."}
                  </p>

                  <div className="mt-6 flex items-baseline gap-2.5">
                    <span className="text-3xl font-semibold tabular-nums text-[#DD7126]">
                      $
                      {Number(
                        productoSeleccionado.precio_oferta ||
                          productoSeleccionado.precio
                      ).toLocaleString("es-CO")}
                    </span>
                    {productoSeleccionado.precio_oferta && (
                      <span className="text-sm tabular-nums text-[#232A56]/40 line-through">
                        $
                        {Number(productoSeleccionado.precio).toLocaleString(
                          "es-CO"
                        )}
                      </span>
                    )}
                    <span className="text-xs text-[#232A56]/50">
                      / {productoSeleccionado.unidad || "presentación"}
                    </span>
                  </div>
                </div>

                <div className="mt-8 space-y-3">
                  <button
                    onClick={() => {
                      addToCart(productoSeleccionado);
                      setProductoSeleccionado(null);
                    }}
                    className="w-full rounded-full bg-[#232A56] py-3.5 text-sm font-medium text-white transition-all hover:bg-[#DD7126]"
                  >
                    Añadir al pedido
                  </button>
                  <a
                    href={`https://wa.me/${whatsappNumber}?text=${encodeURIComponent(
                      `¡Hola Expomarket! Solicito cotización mayorista para: ${productoSeleccionado.nombre}`
                    )}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex w-full items-center justify-center gap-2 rounded-full border border-[#0F93B9]/30 py-3 text-xs font-medium text-[#0F93B9] transition-colors hover:bg-[#0F93B9] hover:text-white"
                  >
                    <MessageCircle size={16} /> Cotizar volumen institucional
                  </a>
                </div>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </main>
  );
}
