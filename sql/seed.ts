import { readFileSync } from "fs";
import { games } from "../lib/catalog";
import { extraGoods } from "../lib/enterprise/goods";
import { query, sqlValue } from "../lib/db";

async function main() {
  const sql = readFileSync(new URL("./init.sql", import.meta.url), "utf8");
  for (const statement of sql.split(";").map((part) => part.trim()).filter(Boolean)) {
    await query(statement);
  }

  const columns = await query(
    "SELECT COLUMN_NAME FROM information_schema.COLUMNS WHERE TABLE_SCHEMA = DATABASE() AND TABLE_NAME = 'pullable_items' AND COLUMN_NAME = 'availability'",
  );
  if (columns.length === 0) {
    await query("ALTER TABLE pullable_items ADD COLUMN availability VARCHAR(16) NOT NULL DEFAULT 'own_banner'");
  }

  for (const game of games) {
    await query(
      `INSERT INTO games (slug, name, bg_art_url, currency_name, currency_per_pull, notes_json)
       VALUES (${sqlValue(game.slug)}, ${sqlValue(game.name)}, ${sqlValue(game.bgArtUrl)}, ${sqlValue(game.currencyName)}, ${sqlValue(game.currencyPerPull)}, ${sqlValue(JSON.stringify(game.notes))})
       ON DUPLICATE KEY UPDATE name = VALUES(name), bg_art_url = VALUES(bg_art_url),
         currency_name = VALUES(currency_name), currency_per_pull = VALUES(currency_per_pull), notes_json = VALUES(notes_json)`,
    );

    const keep = new Set<string>();
    for (const entry of game.items) {
      keep.add(entry.id);
      await query(
        `INSERT INTO pullable_items (id, game_slug, pool, kind, name, rarity, max_copies, image_url, availability)
         VALUES (${sqlValue(entry.id)}, ${sqlValue(game.slug)}, ${sqlValue(entry.pool)}, ${sqlValue(entry.kind)}, ${sqlValue(entry.name)}, ${sqlValue(entry.rarity)}, ${sqlValue(entry.maxCopies)}, ${sqlValue(entry.imageUrl ?? null)}, ${sqlValue(entry.availability ?? "own_banner")})
         ON DUPLICATE KEY UPDATE name = VALUES(name), pool = VALUES(pool), kind = VALUES(kind),
           rarity = VALUES(rarity), max_copies = VALUES(max_copies), image_url = VALUES(image_url), availability = VALUES(availability)`,
      );
    }
    const existing = await query(`SELECT id FROM pullable_items WHERE game_slug = ${sqlValue(game.slug)}`);
    for (const row of existing) {
      if (!keep.has(row[0])) await query(`DELETE FROM pullable_items WHERE id = ${sqlValue(row[0])}`);
    }

    for (const pack of game.packs) {
      await query(
        `INSERT INTO shop_offers (id, game_slug, name, price_cny, crystals, kind, max_qty, note)
         VALUES (${sqlValue(pack.id)}, ${sqlValue(game.slug)}, ${sqlValue(pack.name)}, ${sqlValue(pack.priceCny)}, ${sqlValue(pack.crystals)}, ${sqlValue(pack.kind)}, ${sqlValue(pack.maxQty)}, ${sqlValue(pack.note ?? null)})
         ON DUPLICATE KEY UPDATE name = VALUES(name), price_cny = VALUES(price_cny), crystals = VALUES(crystals),
           kind = VALUES(kind), max_qty = VALUES(max_qty), note = VALUES(note)`,
      );
    }
  }
  const goodsKeep = new Set<string>();
  for (const good of extraGoods) {
    goodsKeep.add(good.id);
    await query(
      `INSERT INTO extra_goods (id, game_slug, name, kind, price_cny, annual_qty, note)
       VALUES (${sqlValue(good.id)}, ${sqlValue(good.game)}, ${sqlValue(good.name)}, ${sqlValue(good.kind)}, ${sqlValue(good.priceCny)}, ${sqlValue(good.annualQty)}, ${sqlValue(good.note)})
       ON DUPLICATE KEY UPDATE name = VALUES(name), kind = VALUES(kind), price_cny = VALUES(price_cny),
         annual_qty = VALUES(annual_qty), note = VALUES(note)`,
    );
  }
  const oldGoods = await query("SELECT id FROM extra_goods");
  for (const row of oldGoods) {
    if (!goodsKeep.has(row[0])) await query(`DELETE FROM extra_goods WHERE id = ${sqlValue(row[0])}`);
  }

  const poolKeep = new Set<string>();
  for (const game of games) {
    for (let index = 0; index < game.pools.length; index += 1) {
      const pool = game.pools[index];
      const id = `${game.slug}-${pool.key}`;
      poolKeep.add(id);
      const pieces = pool.setSize ?? 1;
      await query(
        `INSERT INTO published_pools (id, game_slug, pool_key, label, hard_pity, featured_rate, pieces, sort_order)
         VALUES (${sqlValue(id)}, ${sqlValue(game.slug)}, ${sqlValue(pool.key)}, ${sqlValue(pool.label)}, ${sqlValue(pool.hardPity)}, ${sqlValue(pool.featuredRate)}, ${sqlValue(pieces)}, ${sqlValue(index)})
         ON DUPLICATE KEY UPDATE label = VALUES(label), hard_pity = VALUES(hard_pity), featured_rate = VALUES(featured_rate),
           pieces = VALUES(pieces), sort_order = VALUES(sort_order)`,
      );
    }
  }
  const oldPools = await query("SELECT id FROM published_pools");
  for (const row of oldPools) {
    if (!poolKeep.has(row[0])) await query(`DELETE FROM published_pools WHERE id = ${sqlValue(row[0])}`);
  }

  const rows = await query("SELECT game_slug, availability, COUNT(*) FROM pullable_items GROUP BY game_slug, availability");
  const goodsCount = await query("SELECT game_slug, COUNT(*) FROM extra_goods GROUP BY game_slug");
  console.log(rows.map((row) => row.join(" ")).join("\n"));
  console.log(goodsCount.map((row) => row.join(" ")).join("\n"));
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});
