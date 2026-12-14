import { test, before, after } from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { PGlite } from "@electric-sql/pglite";
let db;
const admin = "11111111-1111-4111-8111-111111111111",
  other = "22222222-2222-4222-8222-222222222222";
const sql = (name) =>
  readFile(new URL("../supabase/scripts/" + name, import.meta.url), "utf8");
before(async () => {
  db = new PGlite();
  await db.exec(`create role anon nologin;create role authenticated nologin;create schema auth;create table auth.users(id uuid primary key);
 create function auth.uid() returns uuid language sql stable as $$ select nullif(current_setting('request.jwt.claim.sub',true),'')::uuid $$;
 grant usage on schema auth to anon,authenticated;grant execute on function auth.uid() to anon,authenticated;
 insert into auth.users values ('${admin}'),('${other}');`);
  await db.exec(await sql("crear_tablas_app.sql"));
  await db.exec(
    "insert into public.cards(public_code) values ('OLDCARD1'); insert into public.admin_users(user_id) values ('" +
      admin +
      "');",
  );
  await db.exec(await sql("agregar_productos_y_ventas.sql"));
});
after(async () => {
  await db?.close();
});
async function asUser(user, run) {
  await db.exec("begin");
  try {
    await db.query("select set_config('request.jwt.claim.sub',$1,true)", [
      user,
    ]);
    await db.exec("set local role authenticated");
    const r = await run();
    await db.exec("commit");
    return r;
  } catch (e) {
    await db.exec("rollback");
    throw e;
  }
}
const report = (user, from = null, to = null) =>
  asUser(user, () =>
    db.query("select public.get_sales_report($1,$2) as r", [from, to]),
  ).then((x) => x.rows[0].r);
test("existing cards keep working without a product", async () => {
  const r = await report(admin);
  assert.equal(r.without_product, 1);
  assert.equal(r.units, 0);
  assert.deepEqual(r.products, []);
});
test("sales, cost and profit are summed per product once activated", async () => {
  await asUser(admin, async () => {
    const c = (
      await db.query(
        "insert into public.clients(business_name,google_review_url) values ('Local','https://g.page/r/a/review') returning id",
      )
    ).rows[0].id;
    const ids = (
      await db.query(
        `insert into public.cards(client_id,product_type,sale_price,unit_cost) values
         ($1,'TARJETA',13,2.56),($1,'TARJETA',9.5,2.56),
         ($1,'HABLADOR',20,4.81),($1,'HABLADOR',20,4.81) returning id`,
        [c],
      )
    ).rows.map((r) => r.id);
    await db.query(
      "update public.cards set status='ACTIVE' where id = any($1::uuid[])",
      [ids.slice(0, 3)],
    );
  });
  const r = await report(admin);
  assert.equal(Number(r.units), 3);
  assert.equal(Number(r.revenue), 42.5);
  assert.equal(Number(r.profit).toFixed(2), "32.57");
  const t = r.products.find((p) => p.product_type === "TARJETA");
  assert.equal(Number(t.units), 2);
  assert.equal(Number(t.profit).toFixed(2), "17.38");
  assert.equal(Number(r.pending.units), 1);
  assert.equal(Number(r.pending.revenue), 20);
  const future = await report(admin, "2999-01-01", "2999-01-31");
  assert.equal(Number(future.units), 0);
});
test("prices must be valid and require a product", async () => {
  await assert.rejects(
    () =>
      asUser(admin, () =>
        db.query("insert into public.cards(sale_price) values (10)"),
      ),
    /cards_sale_requires_product/,
  );
  await assert.rejects(
    () =>
      asUser(admin, () =>
        db.query(
          "insert into public.cards(product_type,sale_price) values ('TARJETA',-1)",
        ),
      ),
    /cards_sale_price_range/,
  );
});
test("only admins can read the sales report", async () => {
  await assert.rejects(() => report(other), /no autorizado/i);
});
