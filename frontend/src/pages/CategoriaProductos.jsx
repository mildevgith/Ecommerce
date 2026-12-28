// src/pages/CategoriaProductos.jsx
import { AnimatePresence, motion } from "framer-motion";
import {
  ArrowLeft,
  ArrowUpDown,
  Check,
  CheckCircle2,
  Clock,
  MessageCircle,
  Plus,
  Search,
  ShoppingCart,
  Snowflake,
  X,
} from "lucide-react";
import { useEffect, useMemo, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { useCart } from "../context/CartContext";

const WHATSAPP_NUMBER = "573174262521";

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
  const firstClause = raw.split(/[.;]/)[0].trim();
  return firstClause.length > 56
    ? `${firstClause.slice(0, 53).trim()}…`
    : firstClause;
}

export default function CategoriaProductos() {
  const { slug } = useParams();
  const { addToCart } = useCart();

  const [categoria, setCategoria] = useState({ nombre: "" });
  const [productos, setProductos] = useState([]);
  const [loading, setLoading] = useState(true);

  const [searchQuery, setSearchQuery] = useState("");
  const [sortBy, setSortBy] = useState("destacados");
  const [addedId, setAddedId] = useState(null);
  const [selectedProduct, setSelectedProduct] = useState(null);

  // CONFIGURACIÓN DE RUTA INTELIGENTE (IGUAL AL HOME)
  const esLocal =
    typeof window !== "undefined" && window.location.hostname === "localhost";
  const BASE_URL = "https://ecommerce-dsr6.onrender.com";
  const LOCAL_URL = "http://localhost:8000";
  const API_URL = esLocal ? `${LOCAL_URL}/api` : `${BASE_URL}/api`;

  const getImageUrl = (url) => {
    if (!url) return "https://via.placeholder.com/600x600?text=Expomarket";
    if (url.startsWith("http://") || url.startsWith("https://")) return url;
    return `${esLocal ? LOCAL_URL : BASE_URL}${url}`;
  };

  useEffect(() => {
    const fetchDatos = async () => {
      setLoading(true);
      setSearchQuery("");
      setSortBy("destacados");
      try {
        let catRes = await fetch(`${API_URL}/categorias/${slug}/`);
        if (!catRes.ok && esLocal) {
          catRes = await fetch(`${BASE_URL}/api/categorias/${slug}/`);
        }
        if (catRes.ok) {
          const catData = await catRes.json();
          setCategoria(catData);
        } else {
          setCategoria({ nombre: slug });
        }

        const currentApi = !catRes.ok && esLocal ? `${BASE_URL}/api` : API_URL;
        const prodRes = await fetch(
          `${currentApi}/categorias/${slug}/productos/`
        );

        if (prodRes.ok) {
          const prodData = await prodRes.json();
          setProductos(
            Array.isArray(prodData) ? prodData : prodData.results || []
          );
        } else {
          setProductos([]);
        }
      } catch (error) {
        console.error("Error cargando la categoría y sus productos:", error);
        setProductos([]);
      } finally {
        setLoading(false);
      }
    };

    if (slug) {
      fetchDatos();
    }
  }, [slug, API_URL, esLocal]);

  const filteredProducts = useMemo(() => {
    let list = [...productos];

    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase();
      list = list.filter(
        (p) =>
          (p.nombre || "").toLowerCase().includes(q) ||
          (p.descripcion || "").toLowerCase().includes(q)
      );
    }

    if (sortBy === "menor") {
      list.sort(
        (a, b) =>
          getDiscountInfo(a).effectivePrice - getDiscountInfo(b).effectivePrice
      );
    } else if (sortBy === "mayor") {
      list.sort(
        (a, b) =>
          getDiscountInfo(b).effectivePrice - getDiscountInfo(a).effectivePrice
      );
    } else if (sortBy === "oferta") {
      list.sort(
        (a, b) => getDiscountInfo(b).percent - getDiscountInfo(a).percent
      );
    }

    return list;
  }, [productos, searchQuery, sortBy]);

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
          Cargando selección...
        </p>
      </div>
    );
  }

  return (
    <main className="min-h-screen bg-[#FAF9F6] pb-20 text-[#232A56] selection:bg-[#0F93B9]/20 selection:text-[#232A56]">
      {/* HERO DE CATEGORÍA */}
      <section className="relative overflow-hidden bg-[#232A56] py-12 text-white md:py-16">
        <div className="mx-auto max-w-7xl px-6">
          <Link
            to="/"
            className="mb-6 inline-flex items-center gap-2 text-xs font-medium text-white/75 transition-colors hover:text-[#0F93B9]"
          >
            <ArrowLeft size={15} /> Volver al inicio
          </Link>

          <div className="flex flex-col justify-between gap-6 md:flex-row md:items-end">
            <div className="max-w-2xl">
              <span className="mb-2.5 inline-flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-[0.22em] text-[#0F93B9]">
                <Snowflake className="h-3.5 w-3.5 text-[#DD7126]" />
                Categoría · Cadena de frío
              </span>
              <h1 className="text-3xl font-semibold capitalize tracking-tight sm:text-4xl md:text-5xl">
                {categoria?.nombre || slug}
              </h1>
              <p className="mt-2.5 text-sm text-white/75 md:text-base">
                {productos.length}{" "}
                {productos.length === 1
                  ? "producto disponible"
                  : "productos disponibles"}{" "}
                con despacho refrigerado en Cali.
              </p>
            </div>

            <Link
              to="/productos"
              className="inline-flex w-fit items-center gap-2 rounded-full bg-white/10 px-5 py-2.5 text-xs font-medium text-white ring-1 ring-white/20 transition-colors hover:bg-white hover:text-[#232A56]"
            >
              Ver todo el catálogo
            </Link>
          </div>
        </div>
      </section>

      {/* BARRA DE BÚSQUEDA Y ORDEN */}
      <section className="sticky top-[80px] z-30 border-b border-[#232A56]/10 bg-[#FAF9F6]/95 backdrop-blur-md">
        <div className="mx-auto flex max-w-7xl flex-col gap-3 px-6 py-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex flex-1 items-center gap-2 rounded-full bg-white px-4 py-2 ring-1 ring-[#232A56]/15 focus-within:ring-2 focus-within:ring-[#0F93B9] sm:max-w-sm">
            <Search className="h-3.5 w-3.5 shrink-0 text-[#0F93B9]" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder={`Buscar en ${categoria?.nombre || "esta categoría"}...`}
              className="w-full min-w-0 bg-transparent text-xs text-[#232A56] outline-none placeholder:text-[#232A56]/40"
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

          <div className="flex items-center justify-between gap-3 sm:justify-end">
            <span className="text-xs text-[#232A56]/55">
              {filteredProducts.length} resultados
            </span>
            <div className="relative flex items-center">
              <ArrowUpDown className="pointer-events-none absolute left-3 h-3.5 w-3.5 text-[#232A56]/50" />
              <select
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value)}
                aria-label="Ordenar productos"
                className="cursor-pointer appearance-none rounded-full bg-white py-2 pl-8 pr-7 text-xs font-medium text-[#232A56] outline-none ring-1 ring-[#232A56]/15 focus:ring-2 focus:ring-[#0F93B9]"
              >
                <option value="destacados">Destacados</option>
                <option value="oferta">Mayor descuento</option>
                <option value="menor">Menor precio</option>
                <option value="mayor">Mayor precio</option>
              </select>
            </div>
          </div>
        </div>
      </section>

      {/* GRILLA DE PRODUCTOS */}
      <section className="mx-auto max-w-7xl px-6 pt-12">
        {filteredProducts.length === 0 ? (
          <div className="mx-auto max-w-lg rounded-3xl border border-dashed border-[#232A56]/20 bg-white p-14 text-center">
            <p className="text-base font-semibold text-[#232A56]">
              No hay productos para mostrar
            </p>
            <p className="mt-2 text-xs text-[#232A56]/60">
              {searchQuery
                ? "Prueba con otro término de búsqueda."
                : "No hay inventario cargado en esta categoría por ahora."}
            </p>
            {searchQuery ? (
              <button
                type="button"
                onClick={() => setSearchQuery("")}
                className="mt-6 rounded-full bg-[#232A56] px-6 py-2.5 text-xs font-semibold text-white transition-colors hover:bg-[#DD7126]"
              >
                Limpiar búsqueda
              </button>
            ) : (
              <Link
                to="/productos"
                className="mt-6 inline-block rounded-full bg-[#232A56] px-6 py-2.5 text-xs font-semibold text-white transition-colors hover:bg-[#DD7126]"
              >
                Explorar catálogo
              </Link>
            )}
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-x-6 gap-y-12 sm:grid-cols-2 lg:grid-cols-4">
            {filteredProducts.map((producto) => {
              const { regular, hasOfferPrice, effectivePrice, percent } =
                getDiscountInfo(producto);
              const isAdded = addedId === producto.id;
              const unitLabel = producto.unidad || "kg";

              return (
                <motion.article
                  key={producto.id}
                  layout
                  initial={{ opacity: 0, y: 12 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.25 }}
                  onClick={() => setSelectedProduct(producto)}
                  className="group cursor-pointer select-none"
                >
                  <div className="relative aspect-[4/4.3] w-full overflow-hidden rounded-3xl bg-[#232A56]/5 ring-1 ring-[#232A56]/10">
                    <img
                      src={getImageUrl(producto.imagen)}
                      alt={producto.nombre}
                      className="h-full w-full object-cover transition-transform duration-700 ease-out group-hover:scale-105"
                      onError={(e) => {
                        e.currentTarget.src =
                          "https://via.placeholder.com/600x600?text=Expomarket";
                      }}
                    />

                    {hasOfferPrice && (
                      <span className="absolute left-3.5 top-3.5 rounded-full bg-[#DD7126] px-3 py-1 text-[10px] font-semibold uppercase tracking-[0.14em] text-white shadow-sm">
                        -{percent}% OFF
                      </span>
                    )}

                    <button
                      type="button"
                      onClick={(e) => handleQuickAdd(e, producto)}
                      aria-label={`Añadir ${producto.nombre} al carrito`}
                      className={`absolute bottom-3.5 right-3.5 flex h-11 w-11 items-center justify-center rounded-full shadow-lg transition-all duration-300 ${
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

                  <div className="mt-3.5 flex items-start justify-between gap-3 px-0.5">
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center gap-2 text-[10px] font-semibold uppercase tracking-[0.16em] text-[#0F93B9]">
                        <span className="truncate">
                          {categoria?.nombre || slug}
                        </span>
                        <span className="text-[#232A56]/25">•</span>
                        <span className="shrink-0 text-[#232A56]/55">
                          -18 °C
                        </span>
                      </div>

                      <h3 className="mt-1 truncate text-[15px] font-semibold tracking-tight text-[#232A56] transition-colors group-hover:text-[#DD7126]">
                        {producto.nombre}
                      </h3>

                      <p className="mt-1 truncate text-xs text-[#232A56]/60">
                        {getCardSpec(producto)}
                      </p>
                    </div>

                    <div className="shrink-0 text-right leading-tight">
                      <div className="flex items-baseline justify-end gap-1.5">
                        {hasOfferPrice && (
                          <span className="text-[11px] font-medium tabular-nums text-[#232A56]/40 line-through">
                            ${regular.toLocaleString("es-CO")}
                          </span>
                        )}
                        <span
                          className={`text-base font-semibold tabular-nums ${
                            hasOfferPrice ? "text-[#DD7126]" : "text-[#232A56]"
                          }`}
                        >
                          ${effectivePrice.toLocaleString("es-CO")}
                        </span>
                      </div>
                      <span className="mt-0.5 block text-[11px] text-[#232A56]/50">
                        / {unitLabel}
                      </span>
                    </div>
                  </div>
                </motion.article>
              );
            })}
          </div>
        )}
      </section>

      {/* MODAL DE DETALLE DEL PRODUCTO */}
      <AnimatePresence>
        {selectedProduct && (
          <div className="fixed inset-0 z-[60] flex items-center justify-center bg-[#232A56]/60 p-4 backdrop-blur-sm">
            <motion.div
              className="absolute inset-0"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setSelectedProduct(null)}
            />

            <motion.div
              className="relative z-10 flex max-h-[90vh] w-full max-w-3xl flex-col overflow-hidden rounded-3xl bg-white shadow-2xl md:flex-row"
              initial={{ scale: 0.96, opacity: 0, y: 14 }}
              animate={{ scale: 1, opacity: 1, y: 0 }}
              exit={{ scale: 0.96, opacity: 0, y: 14 }}
              transition={{ type: "spring", damping: 25, stiffness: 350 }}
            >
              <button
                type="button"
                onClick={() => setSelectedProduct(null)}
                aria-label="Cerrar detalle"
                className="absolute right-4 top-4 z-20 flex h-9 w-9 items-center justify-center rounded-full bg-white/95 text-[#232A56] shadow-sm transition-colors hover:bg-[#DD7126] hover:text-white"
              >
                <X size={16} />
              </button>

              <div className="relative h-72 w-full bg-[#232A56]/5 md:h-auto md:w-1/2">
                <img
                  src={getImageUrl(selectedProduct.imagen)}
                  alt={selectedProduct.nombre}
                  className="h-full w-full object-cover"
                />
                {getDiscountInfo(selectedProduct).hasOfferPrice && (
                  <span className="absolute left-4 top-4 rounded-full bg-[#DD7126] px-3 py-1 text-[10px] font-semibold uppercase tracking-wider text-white">
                    -{getDiscountInfo(selectedProduct).percent}% OFF
                  </span>
                )}
              </div>

              <div className="flex w-full flex-col justify-between overflow-y-auto p-7 md:w-1/2 md:p-8">
                {(() => {
                  const { regular, hasOfferPrice, effectivePrice, savings } =
                    getDiscountInfo(selectedProduct);

                  return (
                    <>
                      <div className="space-y-4">
                        <div>
                          <span className="text-[11px] font-semibold uppercase tracking-[0.18em] text-[#0F93B9]">
                            {categoria?.nombre || slug}
                          </span>
                          <h2 className="mt-1.5 text-2xl font-semibold tracking-tight text-[#232A56]">
                            {selectedProduct.nombre}
                          </h2>
                        </div>

                        <div className="rounded-2xl bg-[#FAF9F6] p-4 ring-1 ring-[#232A56]/10">
                          <span className="block text-[11px] font-medium text-[#232A56]/55">
                            Precio por {selectedProduct.unidad || "kg"}
                          </span>
                          <div className="mt-1 flex items-baseline gap-2">
                            <span
                              className={`text-3xl font-semibold tabular-nums ${
                                hasOfferPrice
                                  ? "text-[#DD7126]"
                                  : "text-[#232A56]"
                              }`}
                            >
                              ${effectivePrice.toLocaleString("es-CO")}
                            </span>
                            {hasOfferPrice && (
                              <span className="text-sm tabular-nums text-[#232A56]/40 line-through">
                                ${regular.toLocaleString("es-CO")}
                              </span>
                            )}
                          </div>
                          {savings > 0 && (
                            <p className="mt-1 text-xs font-medium text-[#0F93B9]">
                              Ahorras ${savings.toLocaleString("es-CO")} por
                              unidad.
                            </p>
                          )}
                        </div>

                        <div>
                          <h4 className="mb-1 text-[10px] font-semibold uppercase tracking-[0.18em] text-[#232A56]/45">
                            Descripción
                          </h4>
                          <p className="text-sm leading-relaxed text-[#232A56]/75">
                            {selectedProduct.descripcion ||
                              `Frescura garantizada en ${selectedProduct.nombre}, con cadena de frío continua directo a tu hogar o negocio en Cali.`}
                          </p>
                        </div>

                        <div className="grid grid-cols-2 gap-2 pt-1 text-xs font-semibold">
                          <div className="flex items-center gap-1.5 rounded-xl bg-emerald-50 px-3 py-2 text-emerald-700">
                            <CheckCircle2 size={14} /> 100% Fresco
                          </div>
                          <div className="flex items-center gap-1.5 rounded-xl bg-[#0F93B9]/10 px-3 py-2 text-[#0F93B9]">
                            <Clock size={14} /> Cadena de frío
                          </div>
                        </div>
                      </div>

                      <div className="mt-7 space-y-2.5 border-t border-[#232A56]/10 pt-5">
                        <button
                          type="button"
                          onClick={() => {
                            addToCart(selectedProduct);
                            setSelectedProduct(null);
                          }}
                          className="flex w-full items-center justify-center gap-2 rounded-full bg-[#232A56] py-3.5 text-sm font-semibold text-white transition-colors hover:bg-[#DD7126]"
                        >
                          <ShoppingCart size={16} /> Añadir al carrito
                        </button>
                        <a
                          href={`https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(
                            `¡Hola Expomarket! Quiero consultar disponibilidad y precio mayorista de: ${selectedProduct.nombre}`
                          )}`}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="flex w-full items-center justify-center gap-2 rounded-full border border-[#0F93B9]/35 py-3 text-xs font-semibold text-[#0F93B9] transition-colors hover:bg-[#0F93B9] hover:text-white"
                        >
                          <MessageCircle size={15} /> Consultar por WhatsApp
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
