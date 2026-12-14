"use client";
import { useEffect, useState } from "react";
import Link from "@/components/private-link";
import { api, dateLabel, money } from "@/lib/client-api";
import { products, type Report, type SalesReport } from "@/lib/types";
import { StatusBadge } from "./status-badge";
import { Icon } from "./icon";
export function Reports() {
  const [from, setFrom] = useState("");
  const [to, setTo] = useState("");
  const [filter, setFilter] = useState({ from: "", to: "", page: 1 });
  const [data, setData] = useState<Report | null>(null);
  const [sales, setSales] = useState<SalesReport | null>(null);
  const [salesError, setSalesError] = useState("");
  const [busy, setBusy] = useState(true);
  const [downloading, setDownloading] = useState(false);
  const [error, setError] = useState("");
  const [reload, setReload] = useState(0);
  const params = new URLSearchParams({
    from: filter.from,
    to: filter.to,
    page: String(filter.page),
  }).toString();
  useEffect(() => {
    const ctrl = new AbortController();
    async function load() {
      setBusy(true);
      setError("");
      try {
        setData(
          await api<Report>("/api/admin/reports?" + params, {
            signal: ctrl.signal,
          }),
        );
      } catch (e) {
        if (!ctrl.signal.aborted)
          setError(
            e instanceof Error ? e.message : "No se pudo cargar el reporte.",
          );
      } finally {
        if (!ctrl.signal.aborted) setBusy(false);
      }
    }
    void load();
    return () => ctrl.abort();
  }, [params, reload]);
  const period = new URLSearchParams({
    from: filter.from,
    to: filter.to,
  }).toString();
  useEffect(() => {
    const ctrl = new AbortController();
    api<SalesReport>("/api/admin/reports/sales?" + period, {
      signal: ctrl.signal,
    })
      .then((result) => {
        setSales(result);
        setSalesError("");
      })
      .catch((e) => {
        if (!ctrl.signal.aborted) {
          setSales(null);
          setSalesError(
            e instanceof Error
              ? e.message
              : "No se pudieron cargar las ventas.",
          );
        }
      });
    return () => ctrl.abort();
  }, [period, reload]);
  const profitClass = (v: number) =>
    v < 0 ? "profit-negative" : "profit-positive";
  async function download() {
    setDownloading(true);
    setError("");
    try {
      const response = await fetch("/api/admin/reports/xlsx?" + params, {
        cache: "no-store",
      });
      if (!response.ok) {
        const problem = await response.json();
        throw new Error(problem.error || "No se pudo exportar.");
      }
      const objectUrl = URL.createObjectURL(await response.blob());
      const link = document.createElement("a");
      link.href = objectUrl;
      link.download = "reporte-nextap.xlsx";
      link.click();
      setTimeout(() => URL.revokeObjectURL(objectUrl), 1000);
    } catch (e) {
      setError(
        e instanceof Error ? e.message : "No se pudo exportar el reporte.",
      );
    } finally {
      setDownloading(false);
    }
  }
  return (
    <>
      <div className="page-heading">
        <div>
          <span className="eyebrow">UNA VISTA DE TUS TARJETAS</span>
          <h1>Reportes</h1>
          <p>
            Consulta tus ventas, tu ganancia y las activaciones por periodo.
          </p>
        </div>
        <button
          className="secondary"
          disabled={busy || downloading || !data}
          onClick={download}
        >
          <Icon name="download" size={18} />
          {downloading ? "Exportando…" : "Exportar Excel"}
        </button>
      </div>
      <div className="stats-grid">
        {[
          ["Total de tarjetas", data?.total],
          ["Disponibles", data?.available],
          ["Activas", data?.active],
          ["Suspendidas", data?.suspended],
        ].map(([label, value]) => (
          <section className="panel stat" key={label}>
            <span>{label}</span>
            <strong>{busy ? "…" : (value ?? "Sin datos")}</strong>
          </section>
        ))}
      </div>
      <section className="panel period-panel">
        <form
          className="filter-row date-filters"
          onSubmit={(e) => {
            e.preventDefault();
            setFilter({ from, to, page: 1 });
          }}
        >
          <label>
            Desde
            <input
              type="date"
              value={from}
              max={to || undefined}
              onChange={(e) => setFrom(e.target.value)}
            />
          </label>
          <label>
            Hasta
            <input
              type="date"
              value={to}
              min={from || undefined}
              onChange={(e) => setTo(e.target.value)}
            />
          </label>
          <button className="secondary" type="submit">
            <Icon name="filter" size={18} />
            Aplicar filtro
          </button>
          <button
            className="text-button"
            type="button"
            onClick={() => {
              setFrom("");
              setTo("");
              setFilter({ from: "", to: "", page: 1 });
            }}
          >
            <Icon name="reset" size={18} />
            Todo el periodo
          </button>
        </form>
      </section>
      <section className="panel sales-panel">
        <div className="section-heading">
          <div>
            <h2>Ventas y ganancias</h2>
            <p className="muted small">
              Una venta cuenta en la fecha de su primera activación. Usa el
              mismo rango de fechas que las activaciones.
            </p>
          </div>
        </div>
        {salesError ? (
          <div className="notice error" role="alert">
            {salesError}
          </div>
        ) : (
          <>
            <div className="sales-summary">
              {(
                [
                  ["Unidades vendidas", sales ? String(sales.units) : null],
                  ["Ingresos", sales ? money(sales.revenue) : null],
                  ["Costos", sales ? money(sales.cost) : null],
                  ["Ganancia", sales ? money(sales.profit) : null],
                ] as const
              ).map(([label, value]) => (
                <section className="stat" key={label}>
                  <span>{label}</span>
                  <strong
                    className={
                      label === "Ganancia" && sales
                        ? profitClass(sales.profit)
                        : undefined
                    }
                  >
                    {value ?? "…"}
                  </strong>
                </section>
              ))}
            </div>
            {sales && sales.products.length > 0 && (
              <div className="table-wrap">
                <table>
                  <thead>
                    <tr>
                      <th>Producto</th>
                      <th>Unidades</th>
                      <th>Ingresos</th>
                      <th>Costos</th>
                      <th>Ganancia</th>
                      <th>Margen</th>
                    </tr>
                  </thead>
                  <tbody>
                    {sales.products.map((p) => (
                      <tr key={p.product_type}>
                        <td>
                          {products[p.product_type]?.label ?? p.product_type}
                        </td>
                        <td>{p.units}</td>
                        <td>{money(p.revenue)}</td>
                        <td>{money(p.cost)}</td>
                        <td className={profitClass(p.profit)}>
                          {money(p.profit)}
                        </td>
                        <td>
                          {p.revenue > 0
                            ? Math.round((p.profit / p.revenue) * 100) + " %"
                            : "—"}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
            {sales &&
              (sales.pending.units > 0 || sales.without_product > 0) && (
                <p className="muted small" style={{ padding: "0 25px 20px" }}>
                  {sales.pending.units > 0 &&
                    `Pendientes de activar: ${sales.pending.units} (${money(sales.pending.revenue)} por cobrar, ${money(sales.pending.profit)} de ganancia). `}
                  {sales.without_product > 0 &&
                    `${sales.without_product} tarjetas no tienen producto registrado; edítalas para incluirlas.`}
                </p>
              )}
          </>
        )}
      </section>
      <section className="panel">
        <div className="section-heading">
          <div>
            <h2>Activaciones</h2>
            <p className="muted small">
              La fecha corresponde a la primera activación. Rango inclusivo en
              UTC.
            </p>
          </div>
          <span className="count">{busy ? "…" : (data?.activations ?? 0)}</span>
        </div>
        {error && (
          <div className="notice error" role="alert">
            {error}
            <button
              className="text-button"
              onClick={() => setReload((n) => n + 1)}
            >
              <Icon name="reset" size={18} />
              Reintentar
            </button>
          </div>
        )}
        {busy ? (
          <div className="loading-state" role="status">
            Cargando reportes…
          </div>
        ) : !data?.cards.length ? (
          <div className="empty-state">
            <Icon name="reports" size={32} />
            <h3>Sin activaciones en este periodo.</h3>
            <p>Las tarjetas aparecerán aquí cuando las actives.</p>
          </div>
        ) : (
          <>
            <div className="table-wrap">
              <table>
                <thead>
                  <tr>
                    <th>Tarjeta</th>
                    <th>Negocio</th>
                    <th>Activación (UTC)</th>
                    <th>Estado actual</th>
                  </tr>
                </thead>
                <tbody>
                  {data.cards.map((card) => (
                    <tr key={card.id}>
                      <td>
                        <Link
                          className="card-code"
                          href={"/admin/tarjetas/" + card.public_code}
                        >
                          {card.public_code}
                        </Link>
                      </td>
                      <td>{card.business_name || "Sin negocio asignado"}</td>
                      <td>{dateLabel(card.activated_at)}</td>
                      <td>
                        <StatusBadge status={card.status} />
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <div className="pagination">
              <span>
                Página {data.page} de {data.pages}
              </span>
              <div>
                <button
                  className="secondary"
                  disabled={filter.page <= 1}
                  onClick={() =>
                    setFilter({ ...filter, page: filter.page - 1 })
                  }
                >
                  <Icon name="previous" size={18} />
                  Anterior
                </button>
                <button
                  className="secondary"
                  disabled={filter.page >= data.pages}
                  onClick={() =>
                    setFilter({ ...filter, page: filter.page + 1 })
                  }
                >
                  Siguiente
                  <Icon name="arrow" size={18} />
                </button>
              </div>
            </div>
          </>
        )}
      </section>
      <p className="helper-foot">
        Los totales muestran el estado actual de todas las tarjetas. El rango de
        fechas se aplica a las ventas, las activaciones y el Excel.
      </p>
    </>
  );
}
