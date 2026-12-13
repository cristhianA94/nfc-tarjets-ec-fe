import type { Metadata } from "next";
import Link from "next/link";
import { Brand } from "@/components/brand";
import { Plans } from "@/components/landing/plans";
import {
  FakeQr,
  HeroVisual,
  InstagramIcon,
  NfcWaves,
  WhatsAppIcon,
  Stars,
} from "@/components/landing/visuals";
import {
  CONTACT,
  UNIT_PRICE,
  instagramLink,
  money,
  whatsappLink,
} from "@/lib/landing";
import "./landing.css";

export const metadata: Metadata = {
  title: { absolute: "NexTap · Más reseñas en Google con NFC y QR" },
  description:
    "Habladores y tarjetas acrílicas con NFC y QR para que tus clientes dejen reseñas en Google en segundos. Planes para emprendedores, negocios y restaurantes en Ecuador desde $13.",
  robots: { index: true, follow: true },
  openGraph: {
    title: "NexTap · Más reseñas en Google con un toque",
    description:
      "Habladores y tarjetas con NFC y QR para negocios en Ecuador. Tus clientes acercan el celular y te califican en segundos.",
    locale: "es_EC",
    type: "website",
    images: ["/android-chrome-512x512.png"],
  },
};

const GENERAL_WA = whatsappLink(
  "Hola NexTap, quiero más información sobre los habladores y tarjetas para reseñas.",
);

type GlyphName =
  | "map"
  | "shield"
  | "bolt"
  | "phone"
  | "refresh"
  | "sparkle"
  | "gift"
  | "card"
  | "qr";

function Glyph({ name }: { name: GlyphName }) {
  const paths: Record<GlyphName, React.ReactNode> = {
    map: (
      <>
        <path d="M12 21s-7-6.2-7-11.5A7 7 0 0 1 19 9.5C19 14.8 12 21 12 21Z" />
        <circle cx="12" cy="9.5" r="2.5" />
      </>
    ),
    shield: (
      <>
        <path d="M12 3 5 6v5c0 4.6 3 8.4 7 10 4-1.6 7-5.4 7-10V6l-7-3Z" />
        <path d="m9 12 2 2 4-4" />
      </>
    ),
    bolt: <path d="M13 2 4 14h7l-1 8 9-12h-7l1-8Z" />,
    phone: (
      <>
        <rect x="7" y="2" width="10" height="20" rx="2.5" />
        <path d="M11 18h2" />
      </>
    ),
    refresh: (
      <>
        <path d="M20 11a8 8 0 0 0-14.5-4.5M4 4v3h3" />
        <path d="M4 13a8 8 0 0 0 14.5 4.5M20 20v-3h-3" />
      </>
    ),
    sparkle: (
      <path d="M12 3c.6 4.2 2.8 6.4 7 7-4.2.6-6.4 2.8-7 7-.6-4.2-2.8-6.4-7-7 4.2-.6 6.4-2.8 7-7Z" />
    ),
    gift: (
      <>
        <rect x="3" y="8" width="18" height="5" rx="1" />
        <path d="M5 13v8h14v-8M12 8v13M12 8S10.5 3 8 4s0 4 4 4ZM12 8s1.5-5 4-4 0 4-4 4Z" />
      </>
    ),
    card: (
      <>
        <rect x="3" y="5" width="18" height="14" rx="3" />
        <path d="M3 10h18M7 15h3" />
      </>
    ),
    qr: (
      <>
        <rect x="3" y="3" width="7" height="7" rx="1" />
        <rect x="14" y="3" width="7" height="7" rx="1" />
        <rect x="3" y="14" width="7" height="7" rx="1" />
        <path d="M14 14h3v3h-3zM20 14v.01M14 20v.01M17 20h4v-3" />
      </>
    ),
  };
  return (
    <svg
      width="24"
      height="24"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.9"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      {paths[name]}
    </svg>
  );
}

const STEPS = [
  {
    n: "1",
    title: "Lo configuramos por ti",
    text: "Te entregamos tu hablador o tarjeta listo, con el NFC programado y un QR con el enlace de reseñas de tu negocio.",
  },
  {
    n: "2",
    title: "Tu cliente acerca el celular",
    text: "Con un toque por NFC o escaneando el QR con la cámara. Sin descargar apps y sin buscar tu negocio.",
  },
  {
    n: "3",
    title: "Te califica en segundos",
    text: "Se abre directamente la ventana para dejar estrellas y un comentario en tu perfil de Google.",
  },
];

const BENEFITS: { icon: GlyphName; title: string; text: string }[] = [
  {
    icon: "map",
    title: "Más visibilidad en Google Maps",
    text: "Las reseñas recientes ayudan a que tu negocio aparezca cuando alguien busca lo que vendes cerca de él.",
  },
  {
    icon: "shield",
    title: "Más confianza para nuevos clientes",
    text: "Antes de visitarte, la gente lee opiniones. Más reseñas reales hablan bien de ti.",
  },
  {
    icon: "bolt",
    title: "Menos fricción, más reseñas",
    text: "Pedir una reseña ya no es incómodo: el cliente llega al formulario en un toque.",
  },
  {
    icon: "phone",
    title: "Funciona con cualquier celular",
    text: "NFC para los teléfonos compatibles y QR para todos los demás. Nadie se queda fuera.",
  },
  {
    icon: "refresh",
    title: "Enlace que se puede cambiar",
    text: "Si cambias de perfil o de destino, lo actualizamos sin reimprimir ni cambiar tu tarjeta.",
  },
  {
    icon: "sparkle",
    title: "Imagen moderna y profesional",
    text: "Acrílico resistente y fácil de limpiar que luce bien en el mostrador o en la mesa.",
  },
];

const INCLUDED: { icon: GlyphName; title: string; text: string }[] = [
  {
    icon: "qr",
    title: "QR personalizado incluido",
    text: "Cada pieza lleva el QR de tu negocio, además del chip NFC.",
  },
  {
    icon: "refresh",
    title: "Cambios de enlace gratis",
    text: "Nosotros administramos el destino. Tú solo nos avisas.",
  },
  {
    icon: "card",
    title: "Paga en 2 cuotas",
    text: "Disponible en compras desde $20.",
  },
  {
    icon: "gift",
    title: "Refiere y ahorra",
    text: "Por cada negocio que nos recomiendes, tu siguiente tarjeta va a mitad de precio.",
  },
];

const INDUSTRIES = [
  "Restaurantes",
  "Cafeterías",
  "Peluquerías y barberías",
  "Spas y estética",
  "Consultorios y clínicas",
  "Odontología",
  "Tiendas",
  "Gimnasios",
  "Hoteles y hostales",
  "Talleres",
  "Veterinarias",
  "Farmacias",
];

const FAQ = [
  {
    q: "¿Mis clientes necesitan descargar una app?",
    a: "No. El NFC abre el enlace directamente al acercar el celular, y el QR se escanea con la cámara del teléfono.",
  },
  {
    q: "¿Funciona con todos los celulares?",
    a: "La mayoría de celulares actuales leen NFC. Para los que no lo tienen activado o no son compatibles, cada pieza incluye un QR que funciona con cualquier cámara.",
  },
  {
    q: "¿Qué pasa si cambio de enlace o de perfil?",
    a: "Nosotros administramos el destino de cada tarjeta. Si necesitas cambiarlo, lo actualizamos gratis y tu hablador o tarjeta sigue funcionando igual.",
  },
  {
    q: "¿Necesito tener mi negocio en Google?",
    a: "Sí, necesitas un perfil de empresa en Google. Si todavía no lo tienes o no sabes cuál es tu enlace de reseñas, escríbenos y te orientamos.",
  },
  {
    q: "¿Puedo apuntar la tarjeta a otro destino?",
    a: "Sí. Aunque está pensada para reseñas, el enlace puede llevar a tu menú, Instagram, WhatsApp o página web.",
  },
  {
    q: "¿Cómo puedo pagar?",
    a: "Coordinamos el pago por WhatsApp. En compras desde $20 puedes pagar en 2 cuotas.",
  },
];

export default function LandingPage() {
  return (
    <div className="lp">
      <a className="lp-skip" href="#contenido">
        Saltar al contenido
      </a>

      <header className="lp-header">
        <div className="lp-wrap lp-header-inner">
          <Link href="/" aria-label="NexTap, inicio">
            <Brand sub="RESEÑAS CON UN TOQUE" />
          </Link>
          <nav className="lp-nav" aria-label="Secciones">
            <a href="#como-funciona">Cómo funciona</a>
            <a href="#productos">Productos</a>
            <a href="#planes">Planes</a>
            <a href="#preguntas">Preguntas</a>
          </nav>
          <div className="lp-header-actions">
            <Link className="lp-login" href="/admin/login">
              Ingresar
            </Link>
            <a
              className="lp-btn lp-btn-primary lp-btn-sm"
              href={GENERAL_WA}
              target="_blank"
              rel="noopener noreferrer"
            >
              <WhatsAppIcon size={18} />
              Cotizar
            </a>
          </div>
        </div>
      </header>

      <main id="contenido">
        {/* HERO */}
        <section className="lp-hero">
          <div className="lp-wrap lp-hero-grid">
            <div className="lp-hero-copy">
              <span className="lp-pill">
                <span className="lp-g-dots" aria-hidden="true">
                  <i />
                  <i />
                  <i />
                  <i />
                </span>
                Reseñas en Google para negocios en Ecuador
              </span>
              <h1>
                Convierte cada cliente feliz en una{" "}
                <span className="lp-highlight">reseña de 5 estrellas</span>.
              </h1>
              <p className="lp-lead">
                Habladores y tarjetas acrílicas con <strong>NFC y QR</strong>.
                Tu cliente acerca el celular y llega directo a calificarte en
                Google. Sin apps y sin buscar tu negocio.
              </p>
              <div className="lp-hero-ctas">
                <a className="lp-btn lp-btn-primary lp-btn-lg" href="#planes">
                  Ver planes y precios
                </a>
                <a
                  className="lp-btn lp-btn-ghost lp-btn-lg"
                  href={GENERAL_WA}
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  <WhatsAppIcon />
                  Escríbenos por WhatsApp
                </a>
              </div>
              <ul className="lp-hero-proof">
                <li>Desde {money(UNIT_PRICE.tarjeta)}</li>
                <li>QR personalizado incluido</li>
                <li>Cambios de enlace gratis</li>
              </ul>
            </div>
            <HeroVisual />
          </div>
        </section>

        {/* PROBLEMA */}
        <section className="lp-problem">
          <div className="lp-wrap lp-problem-inner">
            <p>
              Tus clientes satisfechos casi nunca dejan reseña. No es que no
              quieran: es que buscarte en Google, encontrar el botón y escribir
              les toma demasiados pasos.{" "}
              <strong>NexTap lo reduce a un solo toque.</strong>
            </p>
          </div>
        </section>

        {/* CÓMO FUNCIONA */}
        <section className="lp-section" id="como-funciona">
          <div className="lp-wrap">
            <div className="lp-section-head">
              <span className="lp-eyebrow">Cómo funciona</span>
              <h2>De la mesa a tu perfil de Google en 3 pasos</h2>
            </div>
            <ol className="lp-steps">
              {STEPS.map((s) => (
                <li key={s.n}>
                  <span className="lp-step-n">{s.n}</span>
                  <h3>{s.title}</h3>
                  <p>{s.text}</p>
                </li>
              ))}
            </ol>
            <div className="lp-two-ways">
              <div>
                <span className="lp-way-icon">
                  <NfcWaves size={26} />
                </span>
                <div>
                  <strong>Toque NFC</strong>
                  <p>Acerca el celular y se abre solo.</p>
                </div>
              </div>
              <span className="lp-or">o</span>
              <div>
                <span className="lp-way-icon">
                  <Glyph name="qr" />
                </span>
                <div>
                  <strong>Código QR</strong>
                  <p>Escanea con la cámara de cualquier teléfono.</p>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* BENEFICIOS */}
        <section className="lp-section lp-section-soft">
          <div className="lp-wrap">
            <div className="lp-section-head">
              <span className="lp-eyebrow">Beneficios</span>
              <h2>Más reseñas, más clientes que te encuentran</h2>
              <p>
                Tu reputación en Google es tu vitrina. NexTap te ayuda a que
                tus mejores clientes la muestren.
              </p>
            </div>
            <div className="lp-benefits">
              {BENEFITS.map((b) => (
                <article key={b.title}>
                  <span className="lp-icon">
                    <Glyph name={b.icon} />
                  </span>
                  <h3>{b.title}</h3>
                  <p>{b.text}</p>
                </article>
              ))}
            </div>
          </div>
        </section>

        {/* PRODUCTOS */}
        <section className="lp-section" id="productos">
          <div className="lp-wrap">
            <div className="lp-section-head">
              <span className="lp-eyebrow">Productos</span>
              <h2>Dos formatos, el mismo resultado</h2>
              <p>
                Ambos son de acrílico, llevan chip NFC y el QR de tu negocio.
              </p>
            </div>
            <div className="lp-products">
              <article className="lp-product">
                <div className="lp-product-art lp-art-stand" aria-hidden="true">
                  <div className="lp-mini-stand">
                    <Stars />
                    <span>Califícanos</span>
                    <FakeQr className="lp-mini-qr" />
                  </div>
                  <div className="lp-mini-base" />
                </div>
                <div className="lp-product-body">
                  <div className="lp-product-top">
                    <h3>Hablador acrílico</h3>
                    <span className="lp-price-tag">
                      {money(UNIT_PRICE.hablador)}
                    </span>
                  </div>
                  <p>
                    Exhibidor de pie para el mostrador, la caja o la recepción.
                    Siempre a la vista, justo cuando el cliente paga.
                  </p>
                  <ul className="lp-specs">
                    <li>7,6 × 12,75 cm</li>
                    <li>NFC + QR</li>
                    <li>Con base</li>
                  </ul>
                </div>
              </article>
              <article className="lp-product">
                <div className="lp-product-art lp-art-card" aria-hidden="true">
                  <div className="lp-mini-card">
                    <NfcWaves size={22} />
                    <strong>
                      Tu opinión
                      <br />
                      cuenta
                    </strong>
                    <FakeQr className="lp-mini-qr" />
                  </div>
                </div>
                <div className="lp-product-body">
                  <div className="lp-product-top">
                    <h3>Tarjeta acrílica</h3>
                    <span className="lp-price-tag">
                      {money(UNIT_PRICE.tarjeta)}
                    </span>
                  </div>
                  <p>
                    Para cada mesa, para entregar en mano con la cuenta o para
                    que tu personal la lleve consigo.
                  </p>
                  <ul className="lp-specs">
                    <li>Tamaño tarjeta</li>
                    <li>NFC + QR</li>
                    <li>Desde $8 por volumen</li>
                  </ul>
                </div>
              </article>
            </div>
          </div>
        </section>

        {/* PLANES */}
        <section className="lp-section lp-section-dark" id="planes">
          <div className="lp-wrap">
            <div className="lp-section-head">
              <span className="lp-eyebrow">Planes y precios</span>
              <h2>Elige el plan para tu tipo de negocio</h2>
              <p>
                Precios en dólares. Todos los planes incluyen configuración,
                QR personalizado y cambios de enlace gratis.
              </p>
            </div>
            <Plans />
          </div>
        </section>

        {/* INCLUIDO */}
        <section className="lp-section lp-included-section">
          <div className="lp-wrap">
            <div className="lp-section-head">
              <span className="lp-eyebrow">Con cada compra</span>
              <h2>Ventajas que vienen incluidas</h2>
            </div>
            <div className="lp-included">
              {INCLUDED.map((b) => (
                <article key={b.title}>
                  <span className="lp-icon">
                    <Glyph name={b.icon} />
                  </span>
                  <div>
                    <h3>{b.title}</h3>
                    <p>{b.text}</p>
                  </div>
                </article>
              ))}
            </div>
          </div>
        </section>

        {/* RUBROS */}
        <section className="lp-section lp-section-soft">
          <div className="lp-wrap">
            <div className="lp-section-head">
              <span className="lp-eyebrow">Ideal para</span>
              <h2>Cualquier negocio con perfil en Google</h2>
              <p>Si tus clientes te visitan, NexTap te ayuda a que te recomienden.</p>
            </div>
            <ul className="lp-industries">
              {INDUSTRIES.map((i) => (
                <li key={i}>{i}</li>
              ))}
            </ul>
          </div>
        </section>

        {/* FAQ */}
        <section className="lp-section" id="preguntas">
          <div className="lp-wrap lp-faq-wrap">
            <div className="lp-section-head">
              <span className="lp-eyebrow">Preguntas frecuentes</span>
              <h2>Lo que más nos preguntan</h2>
            </div>
            <div className="lp-faq">
              {FAQ.map((f) => (
                <details key={f.q}>
                  <summary>{f.q}</summary>
                  <p>{f.a}</p>
                </details>
              ))}
            </div>
          </div>
        </section>

        {/* CTA FINAL / CONTACTO */}
        <section className="lp-cta" id="contacto">
          <div className="lp-wrap lp-cta-inner">
            <div>
              <h2>¿Listo para recibir más reseñas?</h2>
              <p>
                Escríbenos, cuéntanos qué tipo de negocio tienes y te
                recomendamos el plan ideal para empezar.
              </p>
            </div>
            <div className="lp-cta-actions">
              <a
                className="lp-btn lp-btn-mint lp-btn-lg"
                href={GENERAL_WA}
                target="_blank"
                rel="noopener noreferrer"
              >
                <WhatsAppIcon />
                Escribir por WhatsApp
              </a>
              <a
                className="lp-btn lp-btn-outline-light lp-btn-lg"
                href={instagramLink}
                target="_blank"
                rel="noopener noreferrer"
              >
                <InstagramIcon />
                @{CONTACT.instagram}
              </a>
            </div>
          </div>
        </section>
      </main>

      <footer className="lp-footer">
        <div className="lp-wrap lp-footer-inner">
          <Brand sub="RESEÑAS CON UN TOQUE" />
          <p>
            © {new Date().getFullYear()} NexTap · Ecuador. Google es una marca
            registrada de Google LLC. NexTap no está afiliado a Google.
          </p>
          <div className="lp-footer-links">
            <a
              className="lp-social"
              href={GENERAL_WA}
              target="_blank"
              rel="noopener noreferrer"
              aria-label="WhatsApp de NexTap"
            >
              <WhatsAppIcon />
            </a>
            <a
              className="lp-social"
              href={instagramLink}
              target="_blank"
              rel="noopener noreferrer"
              aria-label="Instagram de NexTap"
            >
              <InstagramIcon />
            </a>
            <Link href="/admin/login">Acceso administradores</Link>
          </div>
        </div>
      </footer>

      <a
        className="lp-float"
        href={GENERAL_WA}
        target="_blank"
        rel="noopener noreferrer"
      >
        <WhatsAppIcon />
        Cotizar por WhatsApp
      </a>
    </div>
  );
}
