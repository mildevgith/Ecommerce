// src/components/Navbar.jsx
import {
  ChevronDown,
  ChevronRight,
  LogOut,
  MapPin,
  Menu,
  MessageCircle,
  Percent,
  Search,
  ShoppingCart,
  User,
  UtensilsCrossed,
  X,
} from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import api from "../axios";
import { useCart } from "../context/CartContext";

import logoImg from "../assets/logo.png";
import logohome from "../assets/logohome.jpg";

export default function Navbar() {
  const [user, setUser] = useState(null);
  const [searchTerm, setSearchTerm] = useState("");
  const [isSearchOpen, setIsSearchOpen] = useState(false);
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [categories, setCategories] = useState([]);
  const [isProductsOpen, setIsProductsOpen] = useState(false);

  const desktopSearchRef = useRef(null);
  const mobileSearchRef = useRef(null);

  const { cart } = useCart();
  const navigate = useNavigate();

  useEffect(() => {
    const storedUser = localStorage.getItem("user");
    if (storedUser) {
      try {
        setUser(JSON.parse(storedUser));
      } catch {
        setUser(null);
      }
    }

    const fetchCategories = async () => {
      try {
        const resCat = await api.get("/categorias/");
        const dataCat = resCat.data;
        const catList = Array.isArray(dataCat)
          ? dataCat
          : dataCat.results || [];

        const filteredCategories = catList.filter((cat) => {
          const nombre = (cat.nombre || "").toLowerCase();
          return (
            !nombre.includes("transporte") &&
            !nombre.includes("fletes") &&
            !nombre.includes("logística")
          );
        });

        setCategories(filteredCategories);
      } catch (error) {
        console.error("Error cargando categorías en Navbar:", error);
      }
    };
    fetchCategories();
  }, []);

  useEffect(() => {
    if (!isSearchOpen) return;
    const timer = setTimeout(() => {
      if (window.innerWidth < 768) {
        mobileSearchRef.current?.focus();
      } else {
        desktopSearchRef.current?.focus();
      }
    }, 60);
    return () => clearTimeout(timer);
  }, [isSearchOpen]);

  useEffect(() => {
    const onKeyDown = (e) => {
      if (e.key === "Escape") {
        setIsMenuOpen(false);
        setIsSearchOpen(false);
      }
    };
    window.addEventListener("keydown", onKeyDown);

    if (!isMenuOpen) {
      return () => window.removeEventListener("keydown", onKeyDown);
    }

    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      window.removeEventListener("keydown", onKeyDown);
      document.body.style.overflow = prevOverflow;
    };
  }, [isMenuOpen]);

  const handleSearch = (e) => {
    e.preventDefault();
    const trimmed = searchTerm.trim();
    if (!trimmed) return;
    navigate(`/productos?search=${encodeURIComponent(trimmed)}`);
    setIsSearchOpen(false);
    setIsMenuOpen(false);
  };

  const handleLogout = () => {
    localStorage.removeItem("user");
    localStorage.removeItem("token");
    setUser(null);
    setIsMenuOpen(false);
    navigate("/auth");
    window.location.reload();
  };

  const cartCount =
    cart?.reduce((total, item) => total + Number(item.cantidad || 1), 0) || 0;

  return (
    <>
      <header className="sticky top-0 z-40 border-b border-[#232A56]/10 bg-white/95 font-sans backdrop-blur-md">
        {/* 1. TOP BAR */}
        <div className="bg-[#232A56] px-4 py-1.5 text-[11px] text-white/85 md:px-10">
          <div className="mx-auto flex max-w-7xl items-center justify-between gap-3">
            <div className="flex min-w-0 items-center gap-1.5">
              <MapPin className="h-3 w-3 shrink-0 text-[#DD7126]" />
              <span className="hidden truncate sm:inline">
                Calidad de exportación en Cali · Cadena de frío garantizada
              </span>
              <span className="truncate sm:hidden">
                Envíos refrigerados en Cali
              </span>
            </div>

            <a
              href="https://wa.me/573174262521"
              target="_blank"
              rel="noopener noreferrer"
              className="flex shrink-0 items-center gap-1.5 font-medium text-white/90 transition-colors hover:text-[#0F93B9]"
            >
              <MessageCircle className="h-3 w-3 text-[#0F93B9]" />
              <span>317 426 2521</span>
            </a>
          </div>
        </div>

        {/* 2. NAVBAR PRINCIPAL */}
        <div className="mx-auto flex h-20 max-w-7xl items-center justify-between gap-3 px-4 md:gap-6 md:px-10">
          <Link
            to="/"
            onClick={() => {
              setIsMenuOpen(false);
              setIsSearchOpen(false);
            }}
            className="flex min-w-0 shrink-0 items-center gap-3 transition-opacity hover:opacity-85"
          >
            <img
              src={logoImg}
              alt="Expomarket"
              className="h-10 w-auto object-contain sm:h-11 md:h-12"
            />
            <div className="hidden h-7 w-px bg-[#232A56]/15 lg:block" />
            <img
              src={logohome}
              alt="Sello de Calidad"
              className="hidden h-13 w-auto object-contain lg:block"
            />
          </Link>

          {/* Navegación escritorio */}
          <nav className="hidden items-center gap-8 xl:flex">
            <Link
              to="/"
              className="text-sm font-medium text-[#232A56] transition-colors hover:text-[#DD7126]"
            >
              Inicio
            </Link>

            <div
              className="relative py-2"
              onMouseEnter={() => setIsProductsOpen(true)}
              onMouseLeave={() => setIsProductsOpen(false)}
            >
              <Link
                to="/productos"
                className="flex items-center gap-1 text-sm font-medium text-[#232A56] transition-colors hover:text-[#DD7126]"
              >
                Productos
                <ChevronDown
                  className={`h-3.5 w-3.5 transition-transform duration-200 ${
                    isProductsOpen
                      ? "rotate-180 text-[#DD7126]"
                      : "text-[#232A56]/50"
                  }`}
                />
              </Link>

              {isProductsOpen && (
                <div className="absolute left-0 top-full z-50 w-60 rounded-2xl border border-[#232A56]/10 bg-white p-2 shadow-xl shadow-[#232A56]/10">
                  <span className="block px-3 pb-1.5 pt-2 text-[10px] font-semibold uppercase tracking-[0.18em] text-[#0F93B9]">
                    Categorías
                  </span>
                  <Link
                    to="/productos"
                    className="block rounded-xl px-3 py-2 text-sm font-semibold text-[#232A56] transition-colors hover:bg-[#FAF9F6] hover:text-[#DD7126]"
                  >
                    Ver todo el catálogo
                  </Link>
                  <div className="my-1 h-px bg-[#232A56]/5" />
                  {categories.map((cat) => (
                    <Link
                      key={cat.slug || cat.id}
                      to={`/categoria/${cat.slug || cat.id}`}
                      className="block rounded-xl px-3 py-2 text-sm font-normal text-[#232A56]/75 transition-colors hover:bg-[#0F93B9]/10 hover:text-[#0F93B9]"
                    >
                      {cat.nombre}
                    </Link>
                  ))}
                </div>
              )}
            </div>

            <Link
              to="/ofertas"
              className="flex items-center gap-1.5 text-sm font-medium text-[#232A56] transition-colors hover:text-[#DD7126]"
            >
              <Percent className="h-3.5 w-3.5 text-[#DD7126]" />
              Ofertas
            </Link>

            <Link
              to="/recetas"
              className="flex items-center gap-1.5 rounded-full bg-[#0F93B9]/10 px-4 py-1.5 text-sm font-medium text-[#0F93B9] transition-all hover:bg-[#0F93B9] hover:text-white"
            >
              <UtensilsCrossed className="h-3.5 w-3.5" />
              Recetas del Mar
            </Link>
          </nav>

          {/* Acciones derecha */}
          <div className="flex shrink-0 items-center gap-1.5 sm:gap-3">
            <button
              type="button"
              onClick={() => {
                setIsMenuOpen(false);
                setIsSearchOpen((prev) => !prev);
              }}
              aria-label="Buscar productos"
              aria-expanded={isSearchOpen}
              className={`flex h-10 w-10 items-center justify-center rounded-full transition-all ${
                isSearchOpen
                  ? "bg-[#232A56] text-white"
                  : "text-[#232A56] hover:bg-[#232A56]/5 hover:text-[#DD7126]"
              }`}
            >
              {isSearchOpen ? (
                <X className="h-4 w-4" />
              ) : (
                <Search className="h-4 w-4" />
              )}
            </button>

            <div
              onClick={() => {
                if (!user) {
                  setIsMenuOpen(false);
                  setIsSearchOpen(false);
                  navigate("/auth");
                }
              }}
              className="group flex cursor-pointer items-center gap-2.5 rounded-full py-1 pl-1 pr-1 transition-colors hover:bg-[#232A56]/5 sm:pr-3"
            >
              <div className="flex h-9 w-9 items-center justify-center rounded-full bg-[#232A56] text-white transition-colors group-hover:bg-[#DD7126]">
                <User className="h-4 w-4" />
              </div>
              <div className="hidden flex-col leading-tight sm:flex">
                <span className="text-xs font-semibold text-[#232A56]">
                  {user ? user.first_name : "Ingresar"}
                </span>
                {user && (
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      handleLogout();
                    }}
                    className="text-left text-[10px] font-medium text-[#DD7126] hover:underline"
                  >
                    Salir
                  </button>
                )}
              </div>
            </div>

            <Link
              to="/carrito"
              onClick={() => {
                setIsMenuOpen(false);
                setIsSearchOpen(false);
              }}
              aria-label="Ver carrito"
              className="relative flex h-10 w-10 items-center justify-center rounded-full border border-[#232A56]/15 text-[#232A56] transition-all hover:border-[#232A56] hover:bg-[#232A56] hover:text-white active:scale-95"
            >
              <ShoppingCart className="h-4 w-4" />
              {cartCount > 0 && (
                <span className="absolute -right-1 -top-1 flex h-5 w-5 items-center justify-center rounded-full border-2 border-white bg-[#DD7126] text-[10px] font-bold tabular-nums text-white">
                  {cartCount}
                </span>
              )}
            </Link>

            <button
              type="button"
              className="flex h-10 w-10 items-center justify-center rounded-full text-[#232A56] transition-colors hover:bg-[#232A56]/5 xl:hidden"
              onClick={() => {
                setIsSearchOpen(false);
                setIsMenuOpen((prev) => !prev);
              }}
              aria-label={isMenuOpen ? "Cerrar menú" : "Abrir menú"}
              aria-expanded={isMenuOpen}
            >
              {isMenuOpen ? (
                <X className="h-5 w-5" />
              ) : (
                <Menu className="h-5 w-5" />
              )}
            </button>
          </div>
        </div>

        {/* 3. BARRA DE BÚSQUEDA DESPLEGABLE */}
        {isSearchOpen && (
          <div className="border-t border-[#232A56]/10 bg-[#FAF9F6] px-4 py-3.5 shadow-md md:px-10 md:py-4">
            <form
              onSubmit={handleSearch}
              className="flex w-full min-w-0 items-center gap-2 rounded-full bg-white px-3.5 py-2 shadow-sm ring-1 ring-[#232A56]/15 focus-within:ring-2 focus-within:ring-[#0F93B9] md:hidden"
            >
              <Search className="h-4 w-4 shrink-0 text-[#0F93B9]" />
              <input
                ref={mobileSearchRef}
                type="text"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                placeholder="Buscar camarones, filetes..."
                className="w-full min-w-0 bg-transparent text-sm text-[#232A56] outline-none placeholder:text-[#232A56]/45"
              />
              {searchTerm && (
                <button
                  type="button"
                  onClick={() => setSearchTerm("")}
                  aria-label="Limpiar búsqueda"
                  className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full text-[#232A56]/50 hover:bg-[#232A56]/5 hover:text-[#232A56]"
                >
                  <X className="h-3.5 w-3.5" />
                </button>
              )}
              <button
                type="submit"
                className="shrink-0 rounded-full bg-[#232A56] px-4 py-1.5 text-xs font-medium text-white transition-colors hover:bg-[#DD7126]"
              >
                Ir
              </button>
            </form>

            <form
              onSubmit={handleSearch}
              className="mx-auto hidden max-w-2xl items-center gap-3 rounded-full bg-white px-5 py-2.5 shadow-sm ring-1 ring-[#232A56]/15 focus-within:ring-2 focus-within:ring-[#0F93B9] md:flex"
            >
              <Search className="h-4 w-4 shrink-0 text-[#0F93B9]" />
              <input
                ref={desktopSearchRef}
                type="text"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                placeholder="Buscar camarones, filetes, salmón, pescados..."
                className="w-full min-w-0 bg-transparent text-sm text-[#232A56] outline-none placeholder:text-[#232A56]/40"
              />
              {searchTerm && (
                <button
                  type="button"
                  onClick={() => setSearchTerm("")}
                  aria-label="Limpiar búsqueda"
                  className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full text-[#232A56]/50 hover:bg-[#232A56]/5 hover:text-[#232A56]"
                >
                  <X className="h-3.5 w-3.5" />
                </button>
              )}
              <button
                type="submit"
                className="shrink-0 rounded-full bg-[#232A56] px-5 py-1.5 text-xs font-medium text-white transition-colors hover:bg-[#DD7126]"
              >
                Buscar
              </button>
            </form>
          </div>
        )}
      </header>

      {/* 4. DRAWER MÓVIL FUERA DEL <header> (EVITA DESBORDE Y BUG DE BACKDROP) */}
      {isMenuOpen && (
        <div className="fixed inset-0 z-50 xl:hidden">
          <button
            type="button"
            aria-label="Cerrar menú"
            onClick={() => setIsMenuOpen(false)}
            className="fixed inset-0 bg-[#232A56]/45 backdrop-blur-[2px]"
          />

          <aside className="fixed inset-y-0 right-0 flex w-full max-w-sm flex-col bg-[#FAF9F6] shadow-2xl">
            <div className="flex h-16 items-center justify-between border-b border-[#232A56]/10 bg-white px-5">
              <span className="text-xs font-semibold uppercase tracking-[0.2em] text-[#0F93B9]">
                Navegación
              </span>
              <button
                type="button"
                onClick={() => setIsMenuOpen(false)}
                aria-label="Cerrar menú"
                className="flex h-9 w-9 items-center justify-center rounded-full text-[#232A56] hover:bg-[#232A56]/5"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="flex flex-1 flex-col overflow-y-auto px-5 py-5">
              <nav className="flex flex-col gap-2">
                <Link
                  to="/"
                  onClick={() => setIsMenuOpen(false)}
                  className="flex items-center justify-between rounded-2xl bg-white px-5 py-3.5 text-sm font-semibold text-[#232A56] ring-1 ring-[#232A56]/10 transition-colors hover:text-[#DD7126]"
                >
                  Inicio
                  <ChevronRight className="h-4 w-4 text-[#232A56]/35" />
                </Link>

                <Link
                  to="/productos"
                  onClick={() => setIsMenuOpen(false)}
                  className="flex items-center justify-between rounded-2xl bg-white px-5 py-3.5 text-sm font-semibold text-[#232A56] ring-1 ring-[#232A56]/10 transition-colors hover:text-[#DD7126]"
                >
                  Catálogo completo
                  <ChevronRight className="h-4 w-4 text-[#232A56]/35" />
                </Link>

                {categories.length > 0 && (
                  <div className="my-1 ml-3 space-y-1 border-l-2 border-[#0F93B9]/30 pl-4">
                    {categories.map((cat) => (
                      <Link
                        key={cat.id}
                        to={`/categoria/${cat.slug || cat.id}`}
                        onClick={() => setIsMenuOpen(false)}
                        className="block py-1.5 text-sm text-[#232A56]/75 transition-colors hover:text-[#0F93B9]"
                      >
                        {cat.nombre}
                      </Link>
                    ))}
                  </div>
                )}

                <Link
                  to="/ofertas"
                  onClick={() => setIsMenuOpen(false)}
                  className="flex items-center justify-between rounded-2xl bg-white px-5 py-3.5 text-sm font-semibold text-[#232A56] ring-1 ring-[#232A56]/10 transition-colors hover:text-[#DD7126]"
                >
                  <span className="flex items-center gap-2">
                    <Percent className="h-4 w-4 text-[#DD7126]" /> Ofertas
                  </span>
                  <ChevronRight className="h-4 w-4 text-[#232A56]/35" />
                </Link>

                <Link
                  to="/recetas"
                  onClick={() => setIsMenuOpen(false)}
                  className="flex items-center justify-between rounded-2xl bg-[#0F93B9]/10 px-5 py-3.5 text-sm font-semibold text-[#0F93B9] transition-colors hover:bg-[#0F93B9] hover:text-white"
                >
                  <span className="flex items-center gap-2">
                    <UtensilsCrossed className="h-4 w-4" /> Recetas del Mar
                  </span>
                  <ChevronRight className="h-4 w-4" />
                </Link>
              </nav>

              <div className="mt-auto border-t border-[#232A56]/10 pt-5">
                {user ? (
                  <div className="flex items-center justify-between rounded-2xl bg-white p-3.5 ring-1 ring-[#232A56]/10">
                    <div className="flex items-center gap-3">
                      <div className="flex h-10 w-10 items-center justify-center rounded-full bg-[#232A56] text-white">
                        <User className="h-4 w-4" />
                      </div>
                      <span className="text-sm font-semibold text-[#232A56]">
                        {user.first_name}
                      </span>
                    </div>
                    <button
                      type="button"
                      onClick={handleLogout}
                      className="flex items-center gap-1 text-xs font-medium text-[#DD7126] hover:underline"
                    >
                      <LogOut className="h-3.5 w-3.5" /> Salir
                    </button>
                  </div>
                ) : (
                  <button
                    type="button"
                    onClick={() => {
                      setIsMenuOpen(false);
                      navigate("/auth");
                    }}
                    className="w-full rounded-full bg-[#232A56] py-3.5 text-sm font-medium text-white transition-colors hover:bg-[#DD7126]"
                  >
                    Ingresar a mi cuenta
                  </button>
                )}
              </div>
            </div>
          </aside>
        </div>
      )}
    </>
  );
}
