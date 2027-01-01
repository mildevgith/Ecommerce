// src/pages/Ofertas.jsx
import { AnimatePresence, motion } from "framer-motion";
import {
  ArrowLeft,
  ArrowUpDown,
  Check,
  Flame,
  MessageCircle,
  Percent,
  Plus,
  Search,
  ShieldCheck,
  X,
} from "lucide-react";
import { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import mix from "../assets/mix.jpeg";
import { useCart } from "../context/CartContext";

const HERO_OFERTAS_HD =
  "https://images.unsplash.com/photo-1534422298391-e4f8c172dddb?auto=format&fit=crop&w=2070&q=90";

const esLocal =
  typeof window !== "undefined" && window.location.hostname === "localhost";
const BASE_URL = esLocal
  ? "http://localhost:8000"
  : "https://ecommerce-dsr6.onrender.com";

const getImageUrl = (url) => {
  if (!url) return "https://via.placeholder.com/600x600?text=Expomarket";
  if (url.startsWith("http://") || url.startsWith("https://")) return url;
  return `${BASE_URL}${url}`;
};

function getDiscountInfo(producto) {
  const regular = Number(producto?.precio || 0);
  const oferta = Number(producto?.precio_oferta || 0);
  const hasOfferPrice = oferta > 0 && regular > 0 && oferta < regular;
  const effectivePrice = hasOfferPrice ? oferta : regular;
  const savings = hasOfferPrice ? regular - oferta : 0;
  const percent = hasOfferPrice
    ? Math.round(((regular - oferta) / regular) * 100)
    : 0;

  return { regular, oferta, hasOfferPrice, effectivePrice, savings, percent };
}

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

export default function Ofertas() {
  const [ofertas, setOfertas] = useState([]);
  const [loading, setLoading] = useState(true);

  const [selectedCategory, setSelectedCategory] = useState("todas");
  const [searchQuery, setSearchQuery] = useState("");
  const [sortBy, setSortBy] = useState("descuento");
  const [addedId, setAddedId] = useState(null);
  const [selectedOffer, setSelectedOffer] = useState(null);

  const { addToCart, cart = [] } = useCart();
  const whatsappNumber = "573174262521";

  useEffect(() => {
    const fetchTodasLasOfertas = async () => {
      setLoading(true);
      try {
        const res = await fetch(`${BASE_URL}/api/productos/`);
        if (res.ok) {
          const data = await res.json();
          const lista = Array.isArray(data) ? data : data.results || [];

          const filtrados = lista.filter(
            (p) =>
              p.en_oferta === true ||
              p.es_oferta === true ||
              p.oferta === true ||
              (p.precio_oferta &&
                Number(p.precio_oferta) > 0 &&
                Number(p.precio_oferta) < Number(p.precio))
          );
          setOfertas(filtrados);
        }
      } catch (error) {
        console.error("Error al cargar la página de ofertas:", error);
      } finally {
        setLoading(false);
      }
    };
    fetchTodasLasOfertas();
  }, []);

  const categories = useMemo(() => {
    const map = new Map();
    ofertas.forEach((p) => {
      const cat = p.categoria;
      if (cat && typeof cat === "object" && cat.id) {
        map.set(String(cat.id), cat.nombre);
      } else if (cat != null && cat !== "") {
        map.set(String(cat), `Categoría ${cat}`);
      }
    });
    return Array.from(map.entries()).map(([id, nombre]) => ({ id, nombre }));
  }, [ofertas]);

  const maxDiscount = useMemo(
    () =>
      ofertas.reduce((max, p) => {
        const { percent } = getDiscountInfo(p);
        return percent > max ? percent : max;
      }, 0),
    [ofertas]
  );

  const cartOfferSavings = useMemo(() => {
    if (!Array.isArray(cart)) return 0;
    return cart.reduce((acc, item) => {
      const { hasOfferPrice, savings } = getDiscountInfo(item);
      const qty = Number(item.cantidad || item.quantity || 1);
      return acc + (hasOfferPrice ? savings * qty : 0);
    }, 0);
  }, [cart]);

  const filteredOffers = useMemo(() => {
    let list = [...ofertas];

    if (selectedCategory !== "todas") {
      list = list.filter((p) => {
        const catId = p.categoria?.id ?? p.categoria;
        return String(catId) === String(selectedCategory);
      });
    }

    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase();
      list = list.filter(
        (p) =>
          (p.nombre || "").toLowerCase().includes(q) ||
          (p.descripcion || "").toLowerCase().includes(q)
      );
    }

    if (sortBy === "descuento") {
      list.sort(
        (a, b) => getDiscountInfo(b).percent - getDiscountInfo(a).percent
      );
    } else if (sortBy === "ahorro") {
      list.sort(
        (a, b) => getDiscountInfo(b).savings - getDiscountInfo(a).savings
      );
    } else if (sortBy === "menor") {
      list.sort(
        (a, b) =>
          getDiscountInfo(a).effectivePrice - getDiscountInfo(b).effectivePrice
      );
    } else if (sortBy === "mayor") {
      list.sort(
        (a, b) =>
          getDiscountInfo(b).effectivePrice - getDiscountInfo(a).effectivePrice
      );
    }

    return list;
  }, [ofertas, selectedCategory, searchQuery, sortBy]);

  const handleQuickAdd = (e, producto) => {
    e.stopPropagation();
    addToCart(producto);
    setAddedId(producto.id);
    setTimeout(() => setAddedId(null), 1200);
  };

  if (loading) {
    return (
      <div className="flex min-h-screen flex-col items-center justify-center gap-3 bg-[#FAF9F6] text-[#232A56]">
        <div className="h-9 w-9 animate-spin rounded-full border-2 border-[#232A56]/20 border-t-[#DD7126]" />
        <p className="text-sm font-medium text-[#232A56]/65">
          Cargando tarifas especiales...
        </p>
      </div>
    );
  }

  return (
    <main className="min-h-screen bg-[#FAF9F6] pb-20 text-[#232A56] selection:bg-[#0F93B9]/20 selection:text-[#232A56]">
      <div className="mx-auto max-w-7xl px-6 pt-6 md:pt-8">
        <section className="relative overflow-hidden rounded-3xl bg-[#232A56] px-6 py-10 text-white ring-1 ring-[#232A56]/10 md:px-10 md:py-14">
          <img
            src={HERO_OFERTAS_HD}
            alt="Ofertas en pescados y mariscos Expomarket"
            onError={(e) => {
              e.currentTarget.src = mix;
            }}
            className="absolute inset-0 h-full w-full object-cover object-center opacity-40 contrast-105"
          />
          <div className="absolute inset-0 bg-gradient-to-r from-[#232A56]/95 via-[#232A56]/75 to-[#232A56]/45" />
          <div className="absolute inset-0 bg-gradient-to-t from-[#232A56]/80 via-transparent to-transparent" />

          <div className="relative z-10">
            <Link
              to="/"
              className="mb-6 inline-flex items-center gap-2 text-xs font-medium text-white/80 transition-colors hover:text-[#0F93B9]"
            >
              <ArrowLeft size={15} /> Volver al inicio
            </Link>

            <div className="flex flex-col justify-between gap-6 md:flex-row md:items-end">
              <div className="max-w-2xl">
                <span className="mb-3 inline-flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-[0.22em] text-[#DD7126]">
                  <Flame className="h-3.5 w-3.5" />
                  Promociones activas · Cadena de frío
                </span>
                <h1 className="text-3xl font-semibold tracking-tight sm:text-4xl md:text-5xl">
                  Ofertas de temporada en cortes seleccionados.
                </h1>
                <p className="mt-3 max-w-xl text-sm text-white/85 md:text-base">
                  Precios especiales sincronizados con inventario real para hogar
                  y abastecimiento en Cali.
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-3">
                {maxDiscount > 0 && (
                  <div className="inline-flex items-center gap-2 rounded-full bg-[#DD7126] px-4 py-2 text-xs font-semibold text-white shadow-sm">
                    <Percent className="h-3.5 w-3.5" />
                    Hasta {maxDiscount}% OFF
                  </div>
                )}
                <div className="inline-flex items-center gap-2 rounded-full bg-[#232A56]/85 px-4 py-2 text-xs font-medium text-white backdrop-blur-md ring-1 ring-white/20">
                  <ShieldCheck className="h-4 w-4 text-[#0F93B9]" />
                  {ofertas.length} {ofertas.length === 1 ? "oferta" : "ofertas"}
                </div>
              </div>
            </div>
          </div>
        </section>
      </div>

      <section className="sticky top-[72px] z-30 mt-6 border-y border-[#232A56]/10 bg-[#FAF9F6]/95 backdrop-blur-md md:top-[80px]">
        <div className="mx-auto flex max-w-7xl flex-col gap-4 px-6 py-4 lg:flex-row lg:items-center lg:justify-between">
          <div className="flex items-center gap-2 overflow-x-auto pb-1 lg:pb-0">
            <button
              type="button"
              onClick={() => setSelectedCategory("todas")}
              className={`shrink-0 rounded-full px-4 py-2 text-xs font-medium transition-all ${
                selectedCategory === "todas"
                  ? "bg-[#232A56] text-white"
                  : "bg-white text-[#232A56]/75 ring-1 ring-[#232A56]/15 hover:bg-[#0F93B9]/10 hover:text-[#0F93B9]"
              }`}
            >
              Todas ({ofertas.length})
            </button>

            {categories.map((cat) => (
              <button
                key={cat.id}
                type="button"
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
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Buscar oferta..."
                className="w-full bg-transparent text-xs text-[#232A56] outline-none placeholder:text-[#232A56]/40"
              />
              {searchQuery && (
                <button
                  type="button"
                  onClick={() => setSearchQuery("")}
                  aria-label="Limpiar búsqueda"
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
                aria-label="Ordenar ofertas"
                className="cursor-pointer appearance-none rounded-full bg-white py-2 pl-8 pr-7 text-xs font-medium text-[#232A56] outline-none ring-1 ring-[#232A56]/15 focus:ring-2 focus:ring-[#0F93B9]"
              >
                <option value="descuento">Mayor % OFF</option>
                <option value="ahorro">Mayor ahorro ($)</option>
                <option value="menor">Menor precio</option>
                <option value="mayor">Mayor precio</option>
              </select>
            </div>
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-6 pt-12">
        {cartOfferSavings > 0 && (
          <div className="mb-8 flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-[#DD7126]/25 bg-white px-5 py-3.5 text-sm shadow-xs">
            <span className="text-[#232A56]/80">
              Ahorro acumulado en tu carrito por ofertas:{" "}
              <strong className="tabular-nums text-[#DD7126]">
                ${cartOfferSavings.toLocaleString("es-CO")}
              </strong>
            </span>
            <Link
              to="/productos"
              className="text-xs font-semibold text-[#0F93B9] hover:underline"
            >
              Ver catálogo completo
            </Link>
          </div>
        )}

        {filteredOffers.length === 0 ? (
          <div className="mx-auto max-w-lg rounded-3xl border border-dashed border-[#232A56]/20 bg-white p-14 text-center">
            <p className="text-base font-semibold text-[#232A56]">
              No hay ofertas que coincidan con este filtro
            </p>
            <p className="mt-2 text-xs text-[#232A56]/60">
              Prueba restableciendo las categorías o consulta disponibilidad
              mayorista.
            </p>
            <button
              type="button"
              onClick={() => {
                setSelectedCategory("todas");
                setSearchQuery("");
              }}
              className="mt-6 rounded-full bg-[#232A56] px-6 py-2.5 text-xs font-semibold text-white transition-colors hover:bg-[#DD7126]"
            >
              Mostrar todas las ofertas
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {filteredOffers.map((producto) => {
              const {
                regular,
                hasOfferPrice,
                effectivePrice,
                savings,
                percent,
              } = getDiscountInfo(producto);
              const isAdded = addedId === producto.id;
              const categoryLabel = producto.categoria?.nombre || "Promoción";
              const unitLabel = producto.unidad || "kg";

              return (
                <motion.article
                  key={producto.id}
                  layout
                  initial={{ opacity: 0, y: 12 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.3 }}
                  onClick={() => setSelectedOffer(producto)}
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

                    <span className="absolute left-3.5 top-3.5 rounded-full bg-[#DD7126] px-3 py-1 text-[10px] font-semibold uppercase tracking-[0.14em] text-white shadow-sm">
                      {percent > 0 ? `-${percent}% OFF` : "Oferta"}
                    </span>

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

                      <h3 className="mt-2 line-clamp-1 text-[15px] font-semibold tracking-tight text-[#232A56] transition-colors group-hover:text-[#DD7126]">
                        {producto.nombre}
                      </h3>

                      <p className="mt-1 line-clamp-2 text-xs leading-relaxed text-[#232A56]/60">
                        {getCardSpec(producto)}
                      </p>
                    </div>

                    <div className="mt-4 flex items-baseline justify-between border-t border-[#232A56]/10 pt-3">
                      <div className="flex items-baseline gap-1.5">
                        <span className="text-lg font-semibold tabular-nums text-[#DD7126]">
                          ${effectivePrice.toLocaleString("es-CO")}
                        </span>
                        {hasOfferPrice && (
                          <span className="text-[11px] font-medium tabular-nums text-[#232A56]/40 line-through">
                            ${regular.toLocaleString("es-CO")}
                          </span>
                        )}
                      </div>
                      <span className="text-[11px] font-medium text-[#232A56]/55">
                        {savings > 0
                          ? `Ahorras $${savings.toLocaleString("es-CO")}`
                          : `/ ${unitLabel}`}
                      </span>
                    </div>
                  </div>
                </motion.article>
              );
            })}
          </div>
        )}
      </section>

      <AnimatePresence>
        {selectedOffer && (
          <div className="fixed inset-0 z-[60] flex items-center justify-center bg-[#232A56]/60 p-4 backdrop-blur-sm">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="absolute inset-0"
              onClick={() => setSelectedOffer(null)}
            />
            <motion.div
              initial={{ opacity: 0, scale: 0.96, y: 12 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.96, y: 12 }}
              className="relative z-10 flex max-h-[90vh] w-full max-w-3xl flex-col overflow-hidden rounded-3xl bg-white shadow-2xl md:flex-row"
            >
              <button
                type="button"
                onClick={() => setSelectedOffer(null)}
                className="absolute right-4 top-4 z-20 flex h-9 w-9 items-center justify-center rounded-full bg-white/90 text-[#232A56] shadow-sm transition-colors hover:bg-[#DD7126] hover:text-white"
              >
                <X size={16} />
              </button>

              <div className="h-72 w-full bg-[#232A56]/5 md:h-auto md:w-1/2">
                <img
                  src={getImageUrl(selectedOffer.imagen)}
                  alt={selectedOffer.nombre}
                  className="h-full w-full object-cover"
                  onError={(e) => {
                    e.currentTarget.src =
                      "https://via.placeholder.com/600x600?text=Expomarket";
                  }}
                />
              </div>

              <div className="flex w-full flex-col justify-between p-8 md:w-1/2">
                {(() => {
                  const {
                    regular,
                    hasOfferPrice,
                    effectivePrice,
                    savings,
                    percent,
                  } = getDiscountInfo(selectedOffer);

                  return (
                    <>
                      <div>
                        <span className="text-[11px] font-semibold uppercase tracking-widest text-[#DD7126]">
                          {percent > 0
                            ? `Tarifa promocional · ${percent}% OFF`
                            : "Tarifa promocional"}
                        </span>
                        <h2 className="mt-1.5 text-2xl font-semibold tracking-tight text-[#232A56]">
                          {selectedOffer.nombre}
                        </h2>
                        <p className="mt-4 text-sm leading-relaxed text-[#232A56]/70">
                          {selectedOffer.descripcion ||
                            "Producto en promoción con control térmico continuo y empaque listo para despacho."}
                        </p>

                        <div className="mt-6 flex items-baseline gap-2.5">
                          <span className="text-3xl font-semibold tabular-nums text-[#DD7126]">
                            ${effectivePrice.toLocaleString("es-CO")}
                          </span>
                          {hasOfferPrice && (
                            <span className="text-sm tabular-nums text-[#232A56]/40 line-through">
                              ${regular.toLocaleString("es-CO")}
                            </span>
                          )}
                          <span className="text-xs text-[#232A56]/50">
                            / {selectedOffer.unidad || "kg"}
                          </span>
                        </div>

                        {savings > 0 && (
                          <p className="mt-2 text-xs font-medium text-[#0F93B9]">
                            Ahorro directo de ${savings.toLocaleString("es-CO")}{" "}
                            por unidad.
                          </p>
                        )}
                      </div>

                      <div className="mt-8 space-y-3">
                        <button
                          type="button"
                          onClick={() => {
                            addToCart(selectedOffer);
                            setSelectedOffer(null);
                          }}
                          className="w-full rounded-full bg-[#232A56] py-3.5 text-sm font-medium text-white transition-all hover:bg-[#DD7126]"
                        >
                          Añadir oferta al carrito
                        </button>
                        <a
                          href={`https://wa.me/${whatsappNumber}?text=${encodeURIComponent(
                            `¡Hola Expomarket! Quiero cotizar volumen en la oferta: ${selectedOffer.nombre}`
                          )}`}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="flex w-full items-center justify-center gap-2 rounded-full border border-[#0F93B9]/30 py-3 text-xs font-medium text-[#0F93B9] transition-colors hover:bg-[#0F93B9] hover:text-white"
                        >
                          <MessageCircle size={16} /> Consultar precio mayorista
                        </a>
                      </div>
                    </>
                  );
                })()}
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </main>
  );
}
