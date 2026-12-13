// Contenido comercial de la landing pública. Los precios están en USD.

// TODO(contacto): reemplazar por el WhatsApp e Instagram reales de NexTap
// antes de publicar. El número va con código de país, sin "+" ni espacios.
export const CONTACT = {
  whatsapp: "593000000000",
  instagram: "nextap.ec",
} as const;

export function whatsappLink(message: string) {
  return `https://wa.me/${CONTACT.whatsapp}?text=${encodeURIComponent(message)}`;
}

export const instagramLink = `https://instagram.com/${CONTACT.instagram}`;

export const UNIT_PRICE = { tarjeta: 13, hablador: 20 } as const;

export type Plan = {
  name: string;
  for: string;
  items: string[];
  price: number;
  /** Precio sumando las unidades sueltas; se muestra tachado. */
  regular?: number;
  featured?: boolean;
};

export type PlanGroup = {
  id: string;
  label: string;
  title: string;
  description: string;
  plans: Plan[];
};

const T = UNIT_PRICE.tarjeta;
const H = UNIT_PRICE.hablador;

function mesa(n: number, price: number, featured = false): Plan {
  return {
    name: `Mesa ${n}`,
    for: `Hasta ${n} mesas`,
    items: ["1 hablador para la caja", `${n} tarjetas, una por mesa`],
    price,
    regular: H + n * T,
    featured,
  };
}

export const PLAN_GROUPS: PlanGroup[] = [
  {
    id: "emprende",
    label: "Emprende",
    title: "Para un solo punto de atención",
    description:
      "Peluquerías, barberías, consultorios, tiendas y cafeterías pequeñas. Empieza con lo justo y crece cuando quieras.",
    plans: [
      {
        name: "Tarjeta",
        for: "Para entregar en mano",
        items: ["1 tarjeta acrílica", "NFC + QR personalizado"],
        price: T,
      },
      {
        name: "Mostrador",
        for: "Para la caja o recepción",
        items: ["1 hablador acrílico", "NFC + QR personalizado"],
        price: H,
      },
      {
        name: "Dúo",
        for: "Dos puntos de contacto",
        items: ["2 tarjetas acrílicas", "NFC + QR personalizado"],
        price: 22,
        regular: 2 * T,
      },
      {
        name: "Emprendedor",
        for: "El combo más completo",
        items: ["1 hablador para el mostrador", "1 tarjeta para entregar en mano"],
        price: 29,
        regular: H + T,
        featured: true,
      },
    ],
  },
  {
    id: "packs",
    label: "Packs",
    title: "Para negocios con más movimiento",
    description:
      "Locales con varias zonas de atención: mostrador, sala y personal que atiende en distintos puntos.",
    plans: [
      {
        name: "Inicio",
        for: "Mostrador + atención en sala",
        items: ["1 hablador", "2 tarjetas"],
        price: 39,
        regular: H + 2 * T,
      },
      {
        name: "Negocio",
        for: "Cubre todo tu local",
        items: ["2 habladores", "5 tarjetas"],
        price: 85,
        regular: 2 * H + 5 * T,
        featured: true,
      },
    ],
  },
  {
    id: "restaurantes",
    label: "Restaurantes",
    title: "Una tarjeta en cada mesa",
    description:
      "El mejor momento para pedir una reseña es al final de la comida. Pon una tarjeta en cada mesa y un hablador en la caja.",
    plans: [mesa(5, 65), mesa(10, 109, true), mesa(15, 149), mesa(20, 185)],
  },
];

export const EXTRA_TABLE_CARD = 8;

export const VOLUME_TIERS = [
  { range: "1 a 4 tarjetas", price: 13 },
  { range: "5 a 9 tarjetas", price: 11 },
  { range: "10 a 24 tarjetas", price: 9.5 },
  { range: "25 o más", price: 8 },
];

export function money(n: number) {
  return Number.isInteger(n) ? `$${n}` : `$${n.toFixed(2)}`;
}
