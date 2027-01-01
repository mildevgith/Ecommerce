import {
  ArrowRight,
  ChefHat,
  Facebook,
  Instagram,
  Loader2,
  Mail,
  MapPin,
  Phone,
  ShieldCheck,
} from "lucide-react";
import { useState } from "react";
import { Link } from "react-router-dom";

import logo from "../assets/logo.png";

export default function Footer() {
  const [email, setEmail] = useState("");
  const [loading, setLoading] = useState(false);
  const [statusMsg, setStatusMsg] = useState({ type: "", text: "" });

  const handleSubscribe = async (e) => {
    e.preventDefault();
    if (!email) return;

    setLoading(true);
    setStatusMsg({ type: "", text: "" });

    try {
      const response = await fetch("http://localhost:8000/api/suscripciones/", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ email }),
      });

      const data = await response.json();

      if (response.ok) {
        if (data.success) {
          setStatusMsg({ type: "success", text: data.success });
          setEmail("");
        } else {
          setStatusMsg({ type: "info", text: data.message });
        }
      } else {
        setStatusMsg({ type: "error", text: data.error || "Algo salió mal." });
      }
    } catch (error) {
      setStatusMsg({
        type: "error",
        text: "No se pudo conectar con el servidor.",
      });
    } finally {
      setLoading(false);
      setTimeout(() => setStatusMsg({ type: "", text: "" }), 4000);
    }
  };

  return (
    <footer className="relative overflow-hidden bg-[#232A56] font-sans text-white/80">
      {/* Línea superior sutil corporativa */}
      <div className="h-1 w-full bg-gradient-to-r from-[#0F93B9] via-[#232A56] to-[#DD7126]" />

      {/* Luz ambiental muy sutil */}
      <div className="pointer-events-none absolute -top-24 right-0 h-80 w-80 rounded-full bg-[#0F93B9]/10 blur-3xl" />

      <div className="relative z-10 mx-auto max-w-7xl px-6 pb-10 pt-16 md:pt-20">
        {/* GRID PRINCIPAL */}
        <div className="grid grid-cols-1 gap-12 pb-14 md:grid-cols-2 lg:grid-cols-12">
          {/* COLUMNA 1: Marca (4 cols) */}
          <div className="space-y-6 lg:col-span-4">
            <Link
              to="/"
              className="inline-block rounded-2xl bg-white/95 p-3 transition-transform duration-300 hover:scale-[1.03]"
            >
              <img
                src={logo}
                alt="Logo Expomarket"
                className="h-12 w-auto object-contain"
              />
            </Link>

            <p className="max-w-xs text-sm font-normal leading-relaxed text-white/70">
              Frescura del mar directamente a tu hogar o negocio en Cali.
              Calidad respaldada por{" "}
              <span className="font-semibold text-white">Grupo GRB SAS</span>.
            </p>

            {/* Redes sociales minimalistas */}
            <div className="flex items-center gap-2.5 pt-1">
              <a
                href="#"
                aria-label="Facebook Expomarket"
                className="flex h-10 w-10 items-center justify-center rounded-full border border-white/15 text-white/75 transition-all hover:border-[#0F93B9] hover:bg-[#0F93B9] hover:text-white"
              >
                <Facebook size={17} />
              </a>
              <a
                href="https://www.instagram.com/expomarket.co/"
                aria-label="Instagram Expomarket"
                className="flex h-10 w-10 items-center justify-center rounded-full border border-white/15 text-white/75 transition-all hover:border-[#DD7126] hover:bg-[#DD7126] hover:text-white"
              >
                <Instagram size={17} />
              </a>
            </div>
          </div>

          {/* COLUMNA 2: Explorar (2 cols) */}
          <div className="lg:col-span-2">
            <h3 className="mb-5 text-xs font-semibold uppercase tracking-[0.2em] text-[#0F93B9]">
              Explorar
            </h3>
            <ul className="space-y-3 text-sm text-white/75">
              <li>
                <Link
                  to="/"
                  className="transition-colors hover:text-[#DD7126]"
                >
                  Inicio
                </Link>
              </li>
              <li>
                <Link
                  to="/productos"
                  className="transition-colors hover:text-[#DD7126]"
                >
                  Catálogo
                </Link>
              </li>
              <li>
                <Link
                  to="/ofertas"
                  className="transition-colors hover:text-[#DD7126]"
                >
                  Ofertas
                </Link>
              </li>
              <li>
                <Link
                  to="/recetas"
                  className="inline-flex items-center gap-1.5 font-medium text-white transition-colors hover:text-[#0F93B9]"
                >
                  <ChefHat size={15} className="text-[#0F93B9]" />
                  Recetas del Mar
                </Link>
              </li>
            </ul>
          </div>

          {/* COLUMNA 3: Contacto (3 cols) */}
          <div className="lg:col-span-3">
            <h3 className="mb-5 text-xs font-semibold uppercase tracking-[0.2em] text-[#0F93B9]">
              Contacto
            </h3>
            <ul className="space-y-4 text-sm text-white/75">
              <li className="flex items-start gap-3">
                <Phone size={16} className="mt-0.5 shrink-0 text-[#DD7126]" />
                <div>
                  <span className="block text-[11px] text-white/45">
                    WhatsApp
                  </span>
                  <a
                    href="https://wa.me/573174262521"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="font-medium text-white transition-colors hover:text-[#DD7126]"
                  >
                    +57 317 426 2521
                  </a>
                </div>
              </li>

              <li className="flex items-start gap-3">
                <Mail size={16} className="mt-0.5 shrink-0 text-[#0F93B9]" />
                <div>
                  <span className="block text-[11px] text-white/45">
                    Correo
                  </span>
                  <a
                    href="mailto:contacto@expomarket.com"
                    className="break-all font-medium text-white transition-colors hover:text-[#0F93B9]"
                  >
                    contacto@expomarket.com
                  </a>
                </div>
              </li>

              <li className="flex items-start gap-3">
                <MapPin size={16} className="mt-0.5 shrink-0 text-[#0F93B9]" />
                <div>
                  <span className="block text-[11px] text-white/45">
                    Cobertura
                  </span>
                  <span className="font-medium text-white">
                    Cali, Valle del Cauca
                  </span>
                </div>
              </li>
            </ul>
          </div>

          {/* COLUMNA 4: Boletín (3 cols) */}
          <div className="lg:col-span-3">
            <h3 className="mb-5 text-xs font-semibold uppercase tracking-[0.2em] text-[#0F93B9]">
              Boletín
            </h3>
            <p className="mb-4 text-sm leading-relaxed text-white/70">
              Ofertas exclusivas, precios mayoristas y nuevas recetas cada
              semana.
            </p>

            <form onSubmit={handleSubscribe} className="space-y-3">
              {/* Barra tipo píldora integrada */}
              <div className="flex items-center rounded-full bg-white/10 p-1 ring-1 ring-white/15 transition-all focus-within:bg-white/15 focus-within:ring-[#0F93B9]">
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="Tu correo electrónico"
                  disabled={loading}
                  className="w-full bg-transparent px-4 py-2 text-xs text-white outline-none placeholder:text-white/45 disabled:opacity-50"
                />
                <button
                  type="submit"
                  disabled={loading}
                  title="Suscribirse"
                  className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[#DD7126] text-white transition-all hover:bg-white hover:text-[#232A56] disabled:opacity-50"
                >
                  {loading ? (
                    <Loader2 className="animate-spin" size={16} />
                  ) : (
                    <ArrowRight size={16} />
                  )}
                </button>
              </div>

              {statusMsg.text && (
                <p
                  className={`rounded-xl px-3 py-2 text-xs font-medium ${
                    statusMsg.type === "success"
                      ? "bg-[#0F93B9]/20 text-[#9ce5fa]"
                      : statusMsg.type === "info"
                        ? "bg-[#DD7126]/20 text-orange-200"
                        : "bg-rose-500/20 text-rose-200"
                  }`}
                >
                  {statusMsg.text}
                </p>
              )}
            </form>

            <div className="mt-5 flex items-center gap-2 text-xs text-white/55">
              <ShieldCheck size={15} className="shrink-0 text-[#0F93B9]" />
              <span>Cadena de frío y calidad garantizada</span>
            </div>
          </div>
        </div>

        {/* BARRA INFERIOR */}
        <div className="flex flex-col items-center justify-between gap-4 border-t border-white/10 pt-8 text-[11px] text-white/45 md:flex-row">
          <p>
            © {new Date().getFullYear()} Expomarket · Grupo GRB SAS. Todos los
            derechos reservados.
          </p>
          <div className="flex items-center gap-5">
            <a href="#" className="transition-colors hover:text-white">
              Términos de servicio
            </a>
            <a href="#" className="transition-colors hover:text-white">
              Política de privacidad
            </a>
          </div>
        </div>
      </div>
    </footer>
  );
}
