"use client";

import { useRef, useState, type KeyboardEvent } from "react";
import {
  EXTRA_TABLE_CARD,
  PLAN_GROUPS,
  VOLUME_TIERS,
  money,
  whatsappLink,
  type Plan,
} from "@/lib/landing";
import { WhatsAppIcon } from "@/components/landing/visuals";

const TABS = [
  ...PLAN_GROUPS.map((g) => ({ id: g.id, label: g.label })),
  { id: "volumen", label: "Por volumen" },
];

function PlanCard({ plan }: { plan: Plan }) {
  const savings = plan.regular ? plan.regular - plan.price : 0;
  return (
    <article className={"lp-plan" + (plan.featured ? " is-featured" : "")}>
      {plan.featured && <span className="lp-plan-badge">Más elegido</span>}
      <h3>{plan.name}</h3>
      <p className="lp-plan-for">{plan.for}</p>
      <div className="lp-plan-price">
        <strong>{money(plan.price)}</strong>
        {plan.regular && (
          <span className="lp-plan-regular">
            <s aria-label={`Precio normal ${money(plan.regular)}`}>
              {money(plan.regular)}
            </s>
            <em>Ahorras {money(savings)}</em>
          </span>
        )}
      </div>
      <ul>
        {plan.items.map((item) => (
          <li key={item}>{item}</li>
        ))}
        <li>Enlace configurado y cambios gratis</li>
      </ul>
      <a
        className={"lp-btn " + (plan.featured ? "lp-btn-primary" : "lp-btn-ghost")}
        href={whatsappLink(
          `Hola NexTap, me interesa el plan ${plan.name} (${money(plan.price)}).`,
        )}
        target="_blank"
        rel="noopener noreferrer"
      >
        <WhatsAppIcon size={18} />
        Lo quiero
      </a>
    </article>
  );
}

export function Plans() {
  const [active, setActive] = useState(TABS[0].id);
  const refs = useRef<(HTMLButtonElement | null)[]>([]);
  const group = PLAN_GROUPS.find((g) => g.id === active);

  function onKey(e: KeyboardEvent, index: number) {
    const delta = e.key === "ArrowRight" ? 1 : e.key === "ArrowLeft" ? -1 : 0;
    if (!delta) return;
    e.preventDefault();
    const next = (index + delta + TABS.length) % TABS.length;
    setActive(TABS[next].id);
    refs.current[next]?.focus();
  }

  return (
    <div className="lp-plans">
      <div className="lp-tabs" role="tablist" aria-label="Tipo de plan">
        {TABS.map((tab, i) => (
          <button
            key={tab.id}
            ref={(el) => {
              refs.current[i] = el;
            }}
            role="tab"
            type="button"
            id={`tab-${tab.id}`}
            aria-selected={active === tab.id}
            aria-controls={`panel-${tab.id}`}
            tabIndex={active === tab.id ? 0 : -1}
            className={active === tab.id ? "is-active" : undefined}
            onClick={() => setActive(tab.id)}
            onKeyDown={(e) => onKey(e, i)}
          >
            {tab.label}
          </button>
        ))}
      </div>

      <div
        role="tabpanel"
        id={`panel-${active}`}
        aria-labelledby={`tab-${active}`}
        className="lp-panel"
      >
        {group ? (
          <>
            <div className="lp-panel-head">
              <h3>{group.title}</h3>
              <p>{group.description}</p>
            </div>
            <div className={`lp-plan-grid cols-${group.plans.length}`}>
              {group.plans.map((plan) => (
                <PlanCard key={plan.name} plan={plan} />
              ))}
            </div>
            {group.id === "restaurantes" && (
              <p className="lp-panel-note">
                ¿Tienes más mesas? Cada tarjeta adicional para mesa cuesta solo{" "}
                <strong>{money(EXTRA_TABLE_CARD)}</strong>.
              </p>
            )}
          </>
        ) : (
          <>
            <div className="lp-panel-head">
              <h3>Mientras más tarjetas, menos pagas</h3>
              <p>
                Precio por tarjeta según la cantidad que pidas. Ideal para
                equipos de atención, franquicias o para repartir entre tu
                personal.
              </p>
            </div>
            <div className="lp-volume">
              {VOLUME_TIERS.map((tier, i) => (
                <div
                  key={tier.range}
                  className={"lp-tier" + (i === VOLUME_TIERS.length - 1 ? " is-best" : "")}
                >
                  <span>{tier.range}</span>
                  <strong>{money(tier.price)}</strong>
                  <small>por tarjeta</small>
                </div>
              ))}
            </div>
            <div className="lp-panel-cta">
              <a
                className="lp-btn lp-btn-primary"
                href={whatsappLink(
                  "Hola NexTap, quiero cotizar tarjetas por volumen.",
                )}
                target="_blank"
                rel="noopener noreferrer"
              >
                <WhatsAppIcon size={18} />
                Cotizar por volumen
              </a>
            </div>
          </>
        )}
      </div>
    </div>
  );
}
