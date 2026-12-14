-- PRODUCTOS VENDIDOS Y GANANCIAS
-- Ejecutar una vez en Supabase SQL Editor sobre una base que ya tiene las
-- tablas de la aplicacion (creadas con crear_tablas_app.sql).
-- Agrega a cada tarjeta el producto vendido, el precio cobrado y el costo, y
-- crea la funcion get_sales_report para el resumen de ventas y ganancias.
-- No elimina ni modifica datos existentes: las tarjetas anteriores quedan sin
-- producto hasta que se editen desde el panel.

begin;

create type public.product_type as enum ('TARJETA', 'HABLADOR');

alter table public.cards
  add column product_type public.product_type,
  add column sale_price numeric(10,2),
  add column unit_cost numeric(10,2),
  add constraint cards_sale_price_range check (sale_price is null or sale_price between 0 and 100000),
  add constraint cards_unit_cost_range check (unit_cost is null or unit_cost between 0 and 100000),
  add constraint cards_sale_requires_product check (product_type is not null or (sale_price is null and unit_cost is null));

grant insert (product_type, sale_price, unit_cost) on public.cards to authenticated;
grant update (product_type, sale_price, unit_cost) on public.cards to authenticated;

-- Una venta cuenta en el periodo de su primera activacion (entrega al cliente).
-- Las tarjetas con producto que aun no se activan se muestran como pendientes.
create function public.get_sales_report(p_from date default null, p_to date default null)
returns jsonb language plpgsql stable security invoker set search_path='' as $$
declare result jsonb;
begin
 if not public.is_admin() then raise exception 'Acceso no autorizado' using errcode='42501'; end if;
 if p_from is not null and p_to is not null and p_from>p_to then
  raise exception 'Periodo invalido' using errcode='22023';
 end if;
 with sold as (
  select product_type, count(*) as units,
   coalesce(sum(sale_price),0) as revenue,
   coalesce(sum(unit_cost),0) as cost
  from public.cards
  where product_type is not null and activated_at is not null
   and (p_from is null or activated_at >= (p_from::timestamp at time zone 'UTC'))
   and (p_to is null or activated_at < ((p_to+1)::timestamp at time zone 'UTC'))
  group by product_type
 ), pending as (
  select count(*) as units, coalesce(sum(sale_price),0) as revenue,
   coalesce(sum(unit_cost),0) as cost
  from public.cards where product_type is not null and activated_at is null
 ), unassigned as (
  select count(*) as units from public.cards where product_type is null
 )
 select jsonb_build_object(
  'products', coalesce((select jsonb_agg(jsonb_build_object(
    'product_type', s.product_type, 'units', s.units, 'revenue', s.revenue,
    'cost', s.cost, 'profit', s.revenue - s.cost) order by s.product_type) from sold s), '[]'::jsonb),
  'units', coalesce((select sum(units) from sold), 0),
  'revenue', coalesce((select sum(revenue) from sold), 0),
  'cost', coalesce((select sum(cost) from sold), 0),
  'profit', coalesce((select sum(revenue - cost) from sold), 0),
  'pending', (select jsonb_build_object('units', p.units, 'revenue', p.revenue,
    'profit', p.revenue - p.cost) from pending p),
  'without_product', (select units from unassigned)
 ) into result;
 return result;
end; $$;
revoke all on function public.get_sales_report(date,date) from public, anon;
grant execute on function public.get_sales_report(date,date) to authenticated;

commit;
