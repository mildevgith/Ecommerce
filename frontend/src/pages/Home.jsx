import { AnimatePresence, motion } from "framer-motion";
import {
  ArrowRight,
  ArrowUpRight,
  Building2,
  Calculator,
  Check,
  ChefHat,
  Clock,
  Globe,
  Home as HomeIcon,
  MapPin,
  MessageCircle,
  Plus,
  ShieldCheck,
  Sparkles,
  Truck,
  X,
} from "lucide-react";
import { useEffect, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import api from "../axios";
import { useCart } from "../context/CartContext";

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

export default function Home() {
  const [index, setIndex] = useState(0);

  // ESTADOS DE DATOS Y BANNERS DINÁMICOS
  const [banners, setBanners] = useState([]);
  const [categories, setCategories] = useState([]);
  const [allProducts, setAllProducts] = useState([]);
  const [productosDestacados, setProductosDestacados] = useState([]);
  const [productosOferta, setProductosOferta] = useState([]);
  const [searchResults, setSearchResults] = useState([]);

  // ESTADOS DE INTERACCIÓN RÁPIDA (Cero recargas)
  const [activePill, setActivePill] = useState("todos");
  const [addedId, setAddedId] = useState(null);
  const [audienceMode, setAudienceMode] = useState("hogar"); // "hogar" | "negocio"
  const [panelTab, setPanelTab] = useState("accesos"); // "accesos" | "express" | "guia"
  const [diners, setDiners] = useState(4);

  // ESTADOS PARA MODALES
  const [selectedProduct, setSelectedProduct] = useState(null);
  const [selectedCategory, setSelectedCategory] = useState(null);
  const [categoryProducts, setCategoryProducts] = useState([]);
  const [loadingCategoryProducts, setLoadingCategoryProducts] = useState(false);

  const { addToCart } = useCart();
  const [searchParams] = useSearchParams();
  const searchTerm = searchParams.get("search");

  const whatsappNumber = "573174262521";
  const whatsappUrl = `https://wa.me/${whatsappNumber}?text=${encodeURIComponent(
    "¡Hola Expomarket! Me interesa información para mi negocio."
  )}`;

  // RESOLUCIÓN DE URLS DE IMÁGENES
  const getImageUrl = (url = "") => {
    if (!url) return "https://via.placeholder.com/600x600?text=Expomarket";
    const urlStr = String(url);
    if (urlStr.startsWith("http://") || urlStr.startsWith("https://")) {
      return urlStr;
    }
    const baseURL = import.meta.env.VITE_BACKEND_URL || "http://localhost:8000";
    return `${baseURL}${urlStr}`;
  };

  // FEEDBACK INSTANTÁNEO AL AÑADIR AL CARRITO
  const handleQuickAdd = (e, producto) => {
    e.stopPropagation();
    addToCart(producto);
    setAddedId(producto.id);
    setTimeout(() => setAddedId(null), 1200);
  };

  // CARGA DE DATOS DESDE EL BACKEND
  useEffect(() => {
    const fetchData = async () => {
      try {
        const resBanners = await api.get("/banners/");
        const dataBanners = resBanners.data;
        const bannerList = Array.isArray(dataBanners)
          ? dataBanners
          : dataBanners.results || [];
        setBanners(bannerList);

        const resCat = await api.get("/categorias/");
        const dataCat = resCat.data;
        setCategories(Array.isArray(dataCat) ? dataCat : dataCat.results || []);

        if (searchTerm) {
          const resSearch = await api.get(`/productos/?search=${searchTerm}`);
          const dataSearch = resSearch.data;
          setSearchResults(
            Array.isArray(dataSearch) ? dataSearch : dataSearch.results || []
          );
        } else {
          const resProd = await api.get("/productos/");
          const listaGeneral = Array.isArray(resProd.data)
            ? resProd.data
            : resProd.data.results || [];
          setAllProducts(listaGeneral);
          setProductosDestacados(listaGeneral.slice(0, 8));

          try {
            const resRec = await api.get("/productos/recomendados/");
            const listaRecomendados = Array.isArray(resRec.data)
              ? resRec.data
              : resRec.data.results || [];
            if (listaRecomendados.length > 0) {
              setProductosDestacados(listaRecomendados.slice(0, 8));
            }
          } catch {
            console.log("Endpoint recomendados no disponible, usando generales.");
          }

          const ofertas = listaGeneral.filter(
            (prod) => prod.en_oferta === true || prod.precio_oferta != null
          );
          setProductosOferta(ofertas.slice(0, 4));
        }
      } catch (error) {
        console.error("Error conectando con el backend:", error);
      }
    };

    fetchData();
  }, [searchTerm]);

  // AUTO-AVANCE SUTIL DE BANNERS
  useEffect(() => {
    if (banners.length <= 1) return;
    const timer = setInterval(() => {
      setIndex((prev) => (prev + 1) % banners.length);
    }, 6500);
    return () => clearInterval(timer);
  }, [banners.length]);

  // CARGAR PRODUCTOS DE CATEGORÍA SELECCIONADA (MODAL)
  useEffect(() => {
    if (!selectedCategory) {
      setCategoryProducts([]);
      return;
    }

    const catName = (selectedCategory.nombre || "").toLowerCase();
    const isTransport =
      catName.includes("transporte") ||
      catName.includes("logística") ||
      catName.includes("fletes");

    if (isTransport) {
      setLoadingCategoryProducts(false);
      setCategoryProducts([]);
      return;
    }

    const fetchCategoryProducts = async () => {
      setLoadingCategoryProducts(true);
      try {
        const response = await api.get(
          `/productos/?categoria=${selectedCategory.id}`
        );
        const data = response.data;
        setCategoryProducts(Array.isArray(data) ? data : data.results || []);
      } catch (error) {
        console.error("Error cargando productos de la categoría:", error);
      } finally {
        setLoadingCategoryProducts(false);
      }
    };

    fetchCategoryProducts();
  }, [selectedCategory]);

  // HELPERS DE CATEGORÍAS
  const isTransportCategory = (cat) => {
    if (!cat) return false;
    const name = (cat.nombre || "").toLowerCase();
    return (
      name.includes("transporte") ||
      name.includes("logística") ||
      name.includes("fletes")
    );
  };

  const productCategories = categories.filter((c) => !isTransportCategory(c));
  const transportCategory = categories.find((c) => isTransportCategory(c)) || {
    nombre: "Transporte y Logística",
    imagen: banners[0]?.imagen || "",
  };

  const getProductCountByCategory = (catId) =>
    allProducts.filter((p) => {
      const pCat = p.categoria?.id ?? p.categoria;
      return String(pCat) === String(catId);
    }).length;

  // PRODUCTOS VISIBLES SEGÚN BÚSQUEDA O PÍLDORA ACTIVA
  const displayedProducts = searchTerm
    ? searchResults
    : activePill === "todos"
      ? productosDestacados
      : activePill === "ofertas"
        ? productosOferta
        : allProducts.filter((p) => {
            const pCat = p.categoria?.id ?? p.categoria;
            return String(pCat) === String(activePill);
          });

  const expressProducts = (
    productosOferta.length > 0 ? productosOferta : allProducts
  ).slice(0, 2);

  const recommendedGrams = diners * 200;

  return (
    <main className="min-h-screen bg-[#FAF9F6] text-[#232A56] selection:bg-[#0F93B9]/20 selection:text-[#232A56]">
      {/* =================================================================
          SECCIÓN 1: HERO (Banner Principal)
      ================================================================= */}
      {!searchTerm && banners.length > 0 && (
        <div className="mx-auto max-w-7xl px-6 pt-6 md:pt-8">
          <section className="relative flex h-[68vh] min-h-[480px] w-full items-end overflow-hidden rounded-3xl bg-[#232A56] ring-1 ring-[#232A56]/10 sm:h-[76vh] md:h-[82vh] md:min-h-[540px]">
            <AnimatePresence mode="wait">
              <motion.div
                key={`slide-${index}`}
                initial={{ opacity: 0, scale: 1.04 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.9, ease: "easeOut" }}
                className="absolute inset-0"
              >
                <img
                  src={getImageUrl(banners[index]?.imagen)}
                  className="h-full w-full object-cover object-right contrast-105 saturate-110 md:object-center"
                  alt={banners[index]?.titulo || "Expomarket"}
                />
                <div className="absolute inset-0 bg-gradient-to-r from-[#232A56]/92 via-[#232A56]/60 to-transparent" />
                <div className="absolute inset-0 bg-gradient-to-t from-[#232A56]/90 via-[#232A56]/35 to-transparent" />
              </motion.div>
            </AnimatePresence>

            <div className="relative z-10 flex w-full flex-col justify-between gap-6 px-6 pb-8 pt-10 md:flex-row md:items-end md:px-10 md:pb-12">
              <div className="max-w-2xl">
                <AnimatePresence mode="wait">
                  <motion.div
                    key={`text-${index}`}
                    initial={{ y: 20, opacity: 0 }}
                    animate={{ y: 0, opacity: 1 }}
                    exit={{ y: -15, opacity: 0 }}
                    transition={{ duration: 0.55 }}
                  >
                    <p className="mb-3 inline-flex items-center gap-2 text-[11px] font-semibold uppercase tracking-[0.22em] text-[#0F93B9]">
                      <Sparkles className="h-3.5 w-3.5" />
                      Selección del mar · Cali
                    </p>

                    <h1 className="text-3xl font-semibold leading-[1.08] tracking-tight text-white sm:text-4xl md:text-6xl">
                      {banners[index]?.titulo ||
                        "Mariscos de exportación en tu mesa."}
                    </h1>

                    {banners[index]?.descripcion && (
                      <p className="mt-3 max-w-lg text-sm font-normal text-white/85 md:text-base">
                        {banners[index]?.descripcion}
                      </p>
                    )}

                    <div className="mt-7 flex flex-wrap items-center gap-4">
                      <Link
                        to="/productos"
                        className="group inline-flex items-center gap-2.5 rounded-full bg-[#DD7126] px-6 py-3 text-sm font-semibold text-white transition-all hover:bg-white hover:text-[#232A56]"
                      >
                        Explorar catálogo
                        <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
                      </Link>

                      <a
                        href={whatsappUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-2 rounded-full bg-[#232A56]/80 px-4 py-2.5 text-xs font-medium text-white backdrop-blur-md ring-1 ring-white/20 transition-colors hover:text-[#0F93B9] sm:text-sm"
                      >
                        <MessageCircle className="h-4 w-4 text-[#0F93B9]" />
                        Pedido mayorista por WhatsApp
                      </a>
                    </div>
                  </motion.div>
                </AnimatePresence>

                {banners.length > 1 && (
                  <div className="mt-7 flex items-center gap-2">
                    {banners.map((_, i) => (
                      <button
                        key={i}
                        type="button"
                        onClick={() => setIndex(i)}
                        aria-label={`Ver banner ${i + 1}`}
                        className={`h-1 rounded-full transition-all duration-300 ${
                          i === index
                            ? "w-10 bg-[#DD7126]"
                            : "w-3 bg-white/30 hover:bg-[#0F93B9]"
                        }`}
                      />
                    ))}
                  </div>
                )}
              </div>

              <div className="inline-flex w-fit shrink-0 items-center gap-2 rounded-full bg-[#232A56]/85 px-4 py-2 text-xs font-medium text-white backdrop-blur-md ring-1 ring-white/20">
                <ShieldCheck className="h-4 w-4 text-[#0F93B9]" />
                Trazabilidad y frío -18 °C
              </div>
            </div>
          </section>
        </div>

      )}

      {/* =================================================================
          SECCIÓN 2: FRANJA DE CONFIANZA
      ================================================================= */}
      {!searchTerm && (
        <section className="border-b border-[#232A56]/10 bg-white/80 backdrop-blur-sm">
          <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-4 px-6 py-4 text-xs font-medium tracking-wide text-[#232A56]/80 md:justify-around">
            <span className="inline-flex items-center gap-2">
              <Truck className="h-4 w-4 text-[#0F93B9]" />
              Envío refrigerado en Cali
            </span>
            <span className="inline-flex items-center gap-2">
              <ShieldCheck className="h-4 w-4 text-[#0F93B9]" />
              Calidad de exportación
            </span>
            <span className="inline-flex items-center gap-2">
              <Clock className="h-4 w-4 text-[#0F93B9]" />
              Cadena de frío garantizada
            </span>
          </div>
        </section>
      )}

      {/* =================================================================
          SECCIÓN 3: DESTACADOS Y BÚSQUEDA
      ================================================================= */}
      <section className="mx-auto max-w-7xl px-6 py-16 md:py-24">
        <div className="mb-10 flex flex-col justify-between gap-6 md:flex-row md:items-end">
          <div>
            <span className="mb-2 block text-[11px] font-semibold uppercase tracking-[0.2em] text-[#0F93B9]">
              {searchTerm ? "Búsqueda" : "Destacados"}
            </span>
            <h2 className="text-3xl font-semibold tracking-tight text-[#232A56] md:text-4xl">
              {searchTerm
                ? `Resultados para "${searchTerm}"`
                : "Selección destacada"}
            </h2>
            <p className="mt-2 text-sm text-[#232A56]/60">
              {searchTerm
                ? `${displayedProducts.length} productos encontrados`
                : "Cortes listos para despacho refrigerado · Añade al carrito con un toque."}
            </p>
          </div>

          {searchTerm ? (
            <Link
              to="/"
              className="text-sm font-medium text-[#DD7126] underline-offset-4 hover:underline"
            >
              Limpiar búsqueda
            </Link>
          ) : (
            <div className="flex flex-wrap items-center gap-2">
              <button
                onClick={() => setActivePill("todos")}
                className={`rounded-full px-4 py-2 text-xs font-medium transition-all ${
                  activePill === "todos"
                    ? "bg-[#232A56] text-white"
                    : "bg-white text-[#232A56]/70 ring-1 ring-[#232A56]/15 hover:bg-[#0F93B9]/10 hover:text-[#0F93B9]"
                }`}
              >
                Todos
              </button>

              {productosOferta.length > 0 && (
                <button
                  onClick={() => setActivePill("ofertas")}
                  className={`rounded-full px-4 py-2 text-xs font-medium transition-all ${
                    activePill === "ofertas"
                      ? "bg-[#DD7126] text-white"
                      : "bg-white text-[#DD7126] ring-1 ring-[#DD7126]/30 hover:bg-[#DD7126]/10"
                  }`}
                >
                  Ofertas
                </button>
              )}

              {productCategories.slice(0, 4).map((cat) => (
                <button
                  key={cat.id}
                  onClick={() => setActivePill(cat.id)}
                  className={`rounded-full px-4 py-2 text-xs font-medium transition-all ${
                    activePill === cat.id
                      ? "bg-[#232A56] text-white"
                      : "bg-white text-[#232A56]/70 ring-1 ring-[#232A56]/15 hover:bg-[#0F93B9]/10 hover:text-[#0F93B9]"
                  }`}
                >
                  {cat.nombre}
                </button>
              ))}
            </div>
          )}
        </div>

        {displayedProducts.length === 0 ? (
          <div className="rounded-3xl bg-white py-20 text-center text-sm text-[#232A56]/50 ring-1 ring-[#232A56]/10">
            No encontramos productos en esta selección.
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {displayedProducts.map((producto, idx) => {
              const regular = Number(producto?.precio || 0);
              const oferta = Number(producto?.precio_oferta || 0);
              const hasOffer =
                (producto.en_oferta || producto.precio_oferta != null) &&
                (oferta > 0 ? oferta < regular || regular === 0 : true);
              const priceToShow =
                producto.precio_oferta != null && oferta > 0 ? oferta : regular;
              const discountPct =
                oferta > 0 && regular > 0 && oferta < regular
                  ? Math.round(((regular - oferta) / regular) * 100)
                  : 0;
              const isAdded = addedId === producto.id;
              const categoryLabel = producto.categoria?.nombre || "Línea marina";
              const unitLabel = producto.unidad || "kg";

              return (
                <motion.article
                  key={producto.id ? `prod-${producto.id}` : `prod-${idx}`}
                  layout
                  initial={{ opacity: 0, y: 12 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.35 }}
                  onClick={() => setSelectedProduct(producto)}
                  className="group flex cursor-pointer select-none flex-col overflow-hidden rounded-3xl bg-white ring-1 ring-[#232A56]/10 transition-all duration-300 hover:-translate-y-0.5 hover:shadow-lg hover:ring-[#232A56]/20"
                >
                  {/* Imagen */}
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
                        {discountPct > 0 ? `-${discountPct}% oferta` : "Oferta"}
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

                  {/* Contenido de la card */}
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

                    {/* Pie de card: Precio alineado sin saltos */}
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
        )}

        {!searchTerm && (
          <div className="mt-14 text-center">
            <Link
              to="/productos"
              className="inline-flex items-center gap-2 rounded-full border border-[#232A56]/25 px-8 py-3 text-sm font-medium text-[#232A56] transition-all hover:border-[#232A56] hover:bg-[#232A56] hover:text-white"
            >
              Ver todo el catálogo
              <ArrowUpRight className="h-4 w-4" />
            </Link>
          </div>
        )}
      </section>


      {/* =================================================================
          SECCIÓN 4: CATEGORÍAS Y SERVICIOS
      ================================================================= */}
      {!searchTerm && categories.length > 0 && (
        <section className="mx-auto max-w-7xl px-6 pb-24">
          <div className="mb-10 flex flex-col justify-between gap-4 md:flex-row md:items-end">
            <div>
              <span className="mb-2 block text-[11px] font-semibold uppercase tracking-[0.2em] text-[#0F93B9]">
                Categorías & Servicios
              </span>
              <h2 className="text-3xl font-semibold tracking-tight text-[#232A56] md:text-4xl">
                Explora por categoría
              </h2>
              <p className="mt-2 text-sm text-[#232A56]/60">
                Compra directa por tipo de producto o soluciones para tu hogar y
                negocio.
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
            {/* BLOQUE A: Categorías de Producto */}
            <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:col-span-8">
              {productCategories.map((cat, idx) => {
                const count = getProductCountByCategory(cat.id);
                return (
                  <motion.button
                    key={cat.id ? `cat-${cat.id}` : `cat-${idx}`}
                    whileHover={{ y: -4 }}
                    onClick={() => setSelectedCategory(cat)}
                    className={`group relative overflow-hidden rounded-3xl bg-[#232A56]/10 text-left ${
                      idx === 0
                        ? "h-72 sm:col-span-2 sm:h-80"
                        : "h-64 sm:h-72"
                    }`}
                  >
                    <img
                      src={getImageUrl(cat.imagen)}
                      className="h-full w-full object-cover transition-transform duration-700 ease-out group-hover:scale-105"
                      alt={cat.nombre}
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-[#232A56]/90 via-[#232A56]/30 to-transparent" />

                    {count > 0 && (
                      <span className="absolute left-5 top-5 rounded-full bg-white/90 px-3 py-1 text-[10px] font-semibold uppercase tracking-wider text-[#232A56] backdrop-blur-md">
                        {count} {count === 1 ? "producto" : "productos"}
                      </span>
                    )}

                    <div className="absolute inset-x-0 bottom-0 flex items-end justify-between p-6">
                      <div>
                        <span className="text-[10px] font-semibold uppercase tracking-[0.2em] text-[#0F93B9]">
                          Colección
                        </span>
                        <h3 className="mt-1 text-2xl font-semibold text-white">
                          {cat.nombre}
                        </h3>
                      </div>
                      <span className="flex h-10 w-10 items-center justify-center rounded-full bg-white/95 text-[#232A56] transition-all duration-300 group-hover:rotate-45 group-hover:bg-[#DD7126] group-hover:text-white">
                        <ArrowUpRight className="h-5 w-5" />
                      </span>
                    </div>
                  </motion.button>
                );
              })}
            </div>

            {/* BLOQUE B: Panel de Soluciones Hogar / Negocio con Pestañas */}
            <aside className="flex flex-col justify-between rounded-3xl bg-[#232A56] p-7 text-white lg:col-span-4">
              <div>
                <div className="mb-4 flex items-center justify-between gap-3">
                  <span className="text-[11px] font-semibold uppercase tracking-[0.2em] text-[#0F93B9]">
                    ¿Qué necesitas hoy?
                  </span>

                  <div className="inline-flex rounded-full bg-white/10 p-1">
                    <button
                      onClick={() => {
                        setAudienceMode("hogar");
                        setPanelTab("accesos");
                      }}
                      className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-[11px] font-medium transition-all ${
                        audienceMode === "hogar"
                          ? "bg-[#DD7126] text-white"
                          : "text-white/70 hover:text-white"
                      }`}
                    >
                      <HomeIcon className="h-3 w-3" /> Hogar
                    </button>
                    <button
                      onClick={() => {
                        setAudienceMode("negocio");
                        setPanelTab("accesos");
                      }}
                      className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-[11px] font-medium transition-all ${
                        audienceMode === "negocio"
                          ? "bg-[#0F93B9] text-white"
                          : "text-white/70 hover:text-white"
                      }`}
                    >
                      <Building2 className="h-3 w-3" /> Negocio
                    </button>
                  </div>
                </div>

                {/* Sub-pestañas compactas del panel */}
                <div className="mb-5 grid grid-cols-3 gap-1.5 rounded-2xl bg-white/5 p-1 text-[11px]">
                  <button
                    type="button"
                    onClick={() => setPanelTab("accesos")}
                    className={`rounded-xl py-1.5 font-medium transition-colors ${
                      panelTab === "accesos"
                        ? "bg-white text-[#232A56]"
                        : "text-white/70 hover:text-white"
                    }`}
                  >
                    Accesos
                  </button>
                  <button
                    type="button"
                    onClick={() => setPanelTab("express")}
                    className={`rounded-xl py-1.5 font-medium transition-colors ${
                      panelTab === "express"
                        ? "bg-white text-[#232A56]"
                        : "text-white/70 hover:text-white"
                    }`}
                  >
                    Express
                  </button>
                  <button
                    type="button"
                    onClick={() => setPanelTab("guia")}
                    className={`rounded-xl py-1.5 font-medium transition-colors ${
                      panelTab === "guia"
                        ? "bg-white text-[#232A56]"
                        : "text-white/70 hover:text-white"
                    }`}
                  >
                    {audienceMode === "hogar" ? "Porciones" : "Cobertura"}
                  </button>
                </div>

                <AnimatePresence mode="wait">
                  {panelTab === "accesos" && audienceMode === "hogar" && (
                    <motion.div
                      key="hogar-accesos"
                      initial={{ opacity: 0, y: 8 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: -8 }}
                      transition={{ duration: 0.22 }}
                      className="space-y-4"
                    >
                      <h3 className="text-2xl font-semibold leading-snug">
                        Frescura lista para tu mesa en Cali.
                      </h3>
                      <p className="text-sm leading-relaxed text-white/70">
                        Explora preparaciones prácticas o arma tu pedido en
                        segundos con entrega refrigerada.
                      </p>

                      <Link
                        to="/recetas"
                        className="group mt-4 flex items-center justify-between rounded-2xl bg-white/10 p-4 transition-all hover:bg-[#0F93B9]"
                      >
                        <div className="flex items-center gap-3">
                          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-white/15 text-[#0F93B9] group-hover:text-white">
                            <ChefHat className="h-5 w-5" />
                          </div>
                          <div>
                            <p className="text-sm font-semibold text-white">
                              Recetas del Mar
                            </p>
                            <p className="text-xs text-white/65">
                              Ceviches, ajillo y parrilla
                            </p>
                          </div>
                        </div>
                        <ArrowRight className="h-4 w-4 text-white/70 transition-transform group-hover:translate-x-1" />
                      </Link>

                      <Link
                        to="/ofertas"
                        className="group flex items-center justify-between rounded-2xl bg-white/10 p-4 transition-all hover:bg-[#DD7126]"
                      >
                        <div className="flex items-center gap-3">
                          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-white/15 text-[#DD7126] group-hover:text-white">
                            <Sparkles className="h-5 w-5" />
                          </div>
                          <div>
                            <p className="text-sm font-semibold text-white">
                              Ofertas de la semana
                            </p>
                            <p className="text-xs text-white/65">
                              Ahorra en cortes seleccionados
                            </p>
                          </div>
                        </div>
                        <ArrowRight className="h-4 w-4 text-white/70 transition-transform group-hover:translate-x-1" />
                      </Link>
                    </motion.div>
                  )}

                  {panelTab === "accesos" && audienceMode === "negocio" && (
                    <motion.div
                      key="negocio-accesos"
                      initial={{ opacity: 0, y: 8 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: -8 }}
                      transition={{ duration: 0.22 }}
                      className="space-y-4"
                    >
                      <h3 className="text-2xl font-semibold leading-snug">
                        Aliado mayorista y cadena de frío.
                      </h3>
                      <p className="text-sm leading-relaxed text-white/70">
                        Abastecemos restaurantes, hoteles y casinos con precios
                        por volumen y logística refrigerada.
                      </p>

                      <button
                        onClick={() => setSelectedCategory(transportCategory)}
                        className="group mt-4 flex w-full items-center justify-between rounded-2xl bg-white/10 p-4 text-left transition-all hover:bg-[#0F93B9]"
                      >
                        <div className="flex items-center gap-3">
                          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-white/15 text-[#0F93B9] group-hover:text-white">
                            <Truck className="h-5 w-5" />
                          </div>
                          <div>
                            <p className="text-sm font-semibold text-white">
                              Transporte y fletes
                            </p>
                            <p className="text-xs text-white/65">
                              Regional, nacional e internacional
                            </p>
                          </div>
                        </div>
                        <ArrowRight className="h-4 w-4 text-white/70 transition-transform group-hover:translate-x-1" />
                      </button>

                      <a
                        href={whatsappUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="group flex items-center justify-between rounded-2xl bg-[#DD7126] p-4 transition-all hover:bg-white hover:text-[#232A56]"
                      >
                        <div className="flex items-center gap-3">
                          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-white/20">
                            <MessageCircle className="h-5 w-5" />
                          </div>
                          <div>
                            <p className="text-sm font-semibold">
                              Cotizar por volumen
                            </p>
                            <p className="text-xs opacity-80">
                              Respuesta directa en WhatsApp
                            </p>
                          </div>
                        </div>
                        <ArrowUpRight className="h-4 w-4" />
                      </a>
                    </motion.div>
                  )}

                  {panelTab === "express" && (
                    <motion.div
                      key="panel-express"
                      initial={{ opacity: 0, y: 8 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: -8 }}
                      transition={{ duration: 0.22 }}
                      className="space-y-3"
                    >
                      <h3 className="text-xl font-semibold leading-snug">
                        Compra express en 1 clic
                      </h3>
                      <p className="text-xs text-white/65">
                        Añade referencias disponibles directo a tu carrito.
                      </p>

                      {expressProducts.length === 0 ? (
                        <p className="rounded-2xl bg-white/5 p-4 text-xs text-white/60">
                          Cargando referencias rápidas...
                        </p>
                      ) : (
                        expressProducts.map((prod) => (
                          <div
                            key={prod.id}
                            onClick={() => setSelectedProduct(prod)}
                            className="flex cursor-pointer items-center justify-between gap-3 rounded-2xl bg-white/10 p-3 transition-colors hover:bg-white/15"
                          >
                            <div className="flex min-w-0 items-center gap-3">
                              <img
                                src={getImageUrl(prod.imagen)}
                                alt={prod.nombre}
                                className="h-12 w-12 shrink-0 rounded-xl object-cover"
                              />
                              <div className="min-w-0">
                                <p className="truncate text-sm font-semibold text-white">
                                  {prod.nombre}
                                </p>
                                <p className="text-xs font-semibold tabular-nums text-[#DD7126]">
                                  $
                                  {Number(
                                    prod.precio_oferta ?? prod.precio
                                  ).toLocaleString("es-CO")}
                                </p>
                              </div>
                            </div>
                            <button
                              type="button"
                              onClick={(e) => handleQuickAdd(e, prod)}
                              aria-label={`Añadir ${prod.nombre}`}
                              className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-full transition-colors ${
                                addedId === prod.id
                                  ? "bg-[#0F93B9] text-white"
                                  : "bg-white text-[#232A56] hover:bg-[#DD7126] hover:text-white"
                              }`}
                            >
                              {addedId === prod.id ? (
                                <Check className="h-4 w-4" />
                              ) : (
                                <Plus className="h-4 w-4" />
                              )}
                            </button>
                          </div>
                        ))
                      )}
                    </motion.div>
                  )}

                  {panelTab === "guia" && audienceMode === "hogar" && (
                    <motion.div
                      key="hogar-guia"
                      initial={{ opacity: 0, y: 8 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: -8 }}
                      transition={{ duration: 0.22 }}
                      className="space-y-4"
                    >
                      <div className="flex items-center gap-2 text-xs text-[#0F93B9]">
                        <Calculator className="h-4 w-4" />
                        <span>Calculadora de proteína</span>
                      </div>
                      <h3 className="text-xl font-semibold">
                        ¿Para cuántos cocinas hoy?
                      </h3>
                      <div className="flex gap-2">
                        {[2, 4, 6, 8].map((num) => (
                          <button
                            key={num}
                            type="button"
                            onClick={() => setDiners(num)}
                            className={`flex-1 rounded-xl py-2 text-xs font-semibold transition-colors ${
                              diners === num
                                ? "bg-[#DD7126] text-white"
                                : "bg-white/10 text-white/75 hover:bg-white/20"
                            }`}
                          >
                            {num}
                          </button>
                        ))}
                      </div>
                      <div className="rounded-2xl bg-white/10 p-4">
                        <p className="text-xs text-white/65">Estimado sugerido</p>
                        <p className="mt-1 text-2xl font-semibold tabular-nums text-white">
                          {(recommendedGrams / 1000).toFixed(1)} kg
                        </p>
                        <p className="mt-1 text-xs text-white/60">
                          Base de 200 g de corte limpio por persona.
                        </p>
                      </div>
                      <Link
                        to="/productos"
                        className="flex w-full items-center justify-center gap-2 rounded-full bg-white py-2.5 text-xs font-semibold text-[#232A56] transition-colors hover:bg-[#0F93B9] hover:text-white"
                      >
                        Ir al catálogo <ArrowRight className="h-3.5 w-3.5" />
                      </Link>
                    </motion.div>
                  )}

                  {panelTab === "guia" && audienceMode === "negocio" && (
                    <motion.div
                      key="negocio-guia"
                      initial={{ opacity: 0, y: 8 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: -8 }}
                      transition={{ duration: 0.22 }}
                      className="space-y-3"
                    >
                      <h3 className="text-xl font-semibold">
                        Rutas y control térmico
                      </h3>
                      <div className="rounded-2xl bg-white/10 p-3.5 text-xs">
                        <p className="font-semibold text-[#0F93B9]">
                          Cali y Valle del Cauca
                        </p>
                        <p className="mt-0.5 text-white/70">
                          Despacho programado en flota refrigerada.
                        </p>
                      </div>
                      <div className="rounded-2xl bg-white/10 p-3.5 text-xs">
                        <p className="font-semibold text-white">
                          Nacional e internacional
                        </p>
                        <p className="mt-0.5 text-white/70">
                          Soporte para carga y suministro institucional.
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={() => setSelectedCategory(transportCategory)}
                        className="flex w-full items-center justify-center gap-2 rounded-full bg-[#0F93B9] py-2.5 text-xs font-semibold text-white transition-colors hover:bg-[#DD7126]"
                      >
                        Ver detalle de fletes
                      </button>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>

              <div className="mt-8 border-t border-white/10 pt-5 text-xs text-white/55">
                <span className="inline-flex items-center gap-2">
                  <ShieldCheck className="h-4 w-4 text-[#0F93B9]" />
                  Respaldado por Grupo GRB SAS
                </span>
              </div>
            </aside>
          </div>
        </section>
      )}

      {/* =================================================================
          MODAL 1: VISTA RÁPIDA DE CATEGORÍA Y TRANSPORTE
      ================================================================= */}
      <AnimatePresence>
        {selectedCategory && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#232A56]/60 p-4 backdrop-blur-sm">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="absolute inset-0"
              onClick={() => setSelectedCategory(null)}
            />
            <motion.div
              initial={{ opacity: 0, scale: 0.96, y: 12 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.96, y: 12 }}
              className="relative z-10 flex max-h-[85vh] w-full max-w-3xl flex-col overflow-hidden rounded-3xl bg-[#FAF9F6] shadow-2xl"
            >
              <button
                onClick={() => setSelectedCategory(null)}
                className="absolute right-5 top-5 z-20 flex h-9 w-9 items-center justify-center rounded-full bg-white text-[#232A56] shadow-sm transition-colors hover:bg-[#DD7126] hover:text-white"
              >
                <X size={16} />
              </button>

              <div className="flex items-center gap-4 border-b border-[#232A56]/10 bg-white px-7 py-5">
                {selectedCategory.imagen && (
                  <img
                    src={getImageUrl(selectedCategory.imagen)}
                    alt={selectedCategory.nombre}
                    className="h-14 w-14 rounded-2xl object-cover"
                  />
                )}
                <div>
                  <span className="text-[11px] font-semibold uppercase tracking-widest text-[#0F93B9]">
                    {isTransportCategory(selectedCategory)
                      ? "Logística en cadena de frío"
                      : "Colección"}
                  </span>
                  <h2 className="text-xl font-semibold text-[#232A56]">
                    {selectedCategory.nombre}
                  </h2>
                </div>
              </div>

              <div className="flex-1 overflow-y-auto p-7">
                {isTransportCategory(selectedCategory) ? (
                  <div className="space-y-6">
                    <p className="text-sm leading-relaxed text-[#232A56]/75">
                      Control estricto de temperatura de principio a fin para
                      alimentos congelados y refrigerados.
                    </p>

                    <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
                      <div className="rounded-2xl bg-white p-5 ring-1 ring-[#232A56]/10">
                        <MapPin className="mb-3 h-5 w-5 text-[#DD7126]" />
                        <h4 className="text-sm font-semibold text-[#232A56]">
                          Regional
                        </h4>
                        <p className="mt-1 text-xs text-[#232A56]/60">
                          Cali y Valle del Cauca
                        </p>
                      </div>
                      <div className="rounded-2xl bg-white p-5 ring-1 ring-[#232A56]/10">
                        <Truck className="mb-3 h-5 w-5 text-[#0F93B9]" />
                        <h4 className="text-sm font-semibold text-[#232A56]">
                          Nacional
                        </h4>
                        <p className="mt-1 text-xs text-[#232A56]/60">
                          Principales ciudades
                        </p>
                      </div>
                      <div className="rounded-2xl bg-white p-5 ring-1 ring-[#232A56]/10">
                        <Globe className="mb-3 h-5 w-5 text-[#232A56]" />
                        <h4 className="text-sm font-semibold text-[#232A56]">
                          Internacional
                        </h4>
                        <p className="mt-1 text-xs text-[#232A56]/60">
                          Carga y exportación
                        </p>
                      </div>
                    </div>

                    <a
                      href={`https://wa.me/${whatsappNumber}?text=${encodeURIComponent(
                        "¡Hola Expomarket! Me interesa cotizar un servicio de transporte y fletes para alimentos congelados."
                      )}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="flex w-full items-center justify-center gap-2 rounded-full bg-[#232A56] py-3.5 text-sm font-medium text-white transition-colors hover:bg-[#0F93B9]"
                    >
                      <MessageCircle size={18} /> Cotizar fletes por WhatsApp
                    </a>
                  </div>
                ) : loadingCategoryProducts ? (
                  <div className="flex justify-center py-16">
                    <div className="h-7 w-7 animate-spin rounded-full border-2 border-[#232A56]/20 border-t-[#0F93B9]" />
                  </div>
                ) : categoryProducts.length === 0 ? (
                  <p className="py-12 text-center text-sm text-[#232A56]/50">
                    No hay productos disponibles en esta categoría.
                  </p>
                ) : (
                  <div className="grid grid-cols-2 gap-4 sm:grid-cols-3">
                    {categoryProducts.map((producto, idx) => (
                      <div
                        key={producto.id || idx}
                        className="group rounded-2xl bg-white p-3 ring-1 ring-[#232A56]/10"
                      >
                        <div className="relative aspect-square overflow-hidden rounded-xl bg-[#232A56]/5">
                          <img
                            src={getImageUrl(producto.imagen)}
                            alt={producto.nombre}
                            className="h-full w-full object-cover"
                          />
                          <button
                            onClick={(e) => handleQuickAdd(e, producto)}
                            className={`absolute bottom-2 right-2 flex h-9 w-9 items-center justify-center rounded-full shadow-md transition-colors ${
                              addedId === producto.id
                                ? "bg-[#0F93B9] text-white"
                                : "bg-white text-[#232A56] hover:bg-[#DD7126] hover:text-white"
                            }`}
                          >
                            {addedId === producto.id ? (
                              <Check size={16} />
                            ) : (
                              <Plus size={16} />
                            )}
                          </button>
                        </div>
                        <h4 className="mt-3 truncate text-sm font-medium text-[#232A56]">
                          {producto.nombre}
                        </h4>
                        <p className="text-sm font-semibold tabular-nums text-[#DD7126]">
                          ${Number(producto.precio).toLocaleString("es-CO")}
                        </p>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* =================================================================
          MODAL 2: VISTA RÁPIDA DE PRODUCTO
      ================================================================= */}
      <AnimatePresence>
        {selectedProduct && (
          <div className="fixed inset-0 z-[60] flex items-center justify-center bg-[#232A56]/60 p-4 backdrop-blur-sm">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="absolute inset-0"
              onClick={() => setSelectedProduct(null)}
            />
            <motion.div
              initial={{ opacity: 0, scale: 0.96, y: 12 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.96, y: 12 }}
              className="relative z-10 flex max-h-[90vh] w-full max-w-3xl flex-col overflow-hidden rounded-3xl bg-white shadow-2xl md:flex-row"
            >
              <button
                onClick={() => setSelectedProduct(null)}
                className="absolute right-4 top-4 z-20 flex h-9 w-9 items-center justify-center rounded-full bg-white/90 text-[#232A56] shadow-sm backdrop-blur-md transition-colors hover:bg-[#DD7126] hover:text-white"
              >
                <X size={16} />
              </button>

              <div className="h-72 w-full bg-[#232A56]/5 md:h-auto md:w-1/2">
                <img
                  src={getImageUrl(selectedProduct.imagen)}
                  alt={selectedProduct.nombre}
                  className="h-full w-full object-cover"
                />
              </div>

              <div className="flex w-full flex-col justify-between p-8 md:w-1/2">
                <div>
                  <span className="text-[11px] font-semibold uppercase tracking-widest text-[#0F93B9]">
                    Expomarket · Calidad Premium
                  </span>
                  <h3 className="mt-1.5 text-2xl font-semibold tracking-tight text-[#232A56]">
                    {selectedProduct.nombre}
                  </h3>
                  <p className="mt-4 text-sm leading-relaxed text-[#232A56]/65">
                    {selectedProduct.descripcion ||
                      "Selección marina fresca y empacada al vacío para conservar su textura y sabor."}
                  </p>

                  <div className="mt-6 flex items-baseline gap-2.5">
                    <span className="text-3xl font-semibold tabular-nums text-[#DD7126]">
                      $
                      {Number(
                        selectedProduct.precio_oferta || selectedProduct.precio
                      ).toLocaleString("es-CO")}
                    </span>
                    {selectedProduct.precio_oferta && (
                      <span className="text-sm tabular-nums text-[#232A56]/40 line-through">
                        $
                        {Number(selectedProduct.precio).toLocaleString("es-CO")}
                      </span>
                    )}
                    <span className="text-xs text-[#232A56]/50">
                      / {selectedProduct.unidad || "lb o kg"}
                    </span>
                  </div>
                </div>

                <div className="mt-8 space-y-3">
                  <button
                    onClick={() => {
                      addToCart(selectedProduct);
                      setSelectedProduct(null);
                    }}
                    className="w-full rounded-full bg-[#232A56] py-3.5 text-sm font-medium text-white transition-all hover:bg-[#DD7126]"
                  >
                    Añadir al carrito
                  </button>
                  <a
                    href={`https://wa.me/${whatsappNumber}?text=${encodeURIComponent(
                      `¡Hola Expomarket! Me interesa información sobre Ventas Mayoristas para el producto: ${selectedProduct.nombre}`
                    )}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex w-full items-center justify-center gap-2 rounded-full border border-[#0F93B9]/30 py-3 text-xs font-medium text-[#0F93B9] transition-colors hover:bg-[#0F93B9] hover:text-white"
                  >
                    <MessageCircle size={16} /> Consultar precio mayorista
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
