import { readFileSync } from "fs";
import { games } from "../lib/catalog";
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
  const rows = await query("SELECT game_slug, availability, COUNT(*) FROM pullable_items GROUP BY game_slug, availability");
  console.log(rows.map((row) => row.join(" ")).join("\n"));
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});
