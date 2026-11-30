import { notFound, redirect } from "next/navigation";
import { Calculator } from "@/components/Calculator";
import { getGame, type ItemDef } from "@/lib/catalog";
import { currentUser } from "@/lib/auth";
import { query, sqlValue } from "@/lib/db";

export default async function GamePage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const game = getGame(slug);
  if (!game) notFound();
  const user = await currentUser();
  if (user?.edition === "enterprise") redirect(`/enterprise/${slug}`);
  const stored = await loadItems(slug);
  const pageGame = stored.length > 0 ? { ...game, items: stored } : game;
  return (
    <div className="page-bg">
      <Calculator game={pageGame} persist={user?.edition === "personal"} />
    </div>
  );
}

async function loadItems(slug: string): Promise<ItemDef[]> {
  try {
    const rows = await query(
      `SELECT id, pool, kind, name, rarity, max_copies, image_url, availability FROM pullable_items WHERE game_slug = ${sqlValue(slug)} ORDER BY pool, name`,
    );
    return rows.map((row) => ({
      id: row[0],
      pool: row[1],
      kind: row[2],
      name: row[3],
      rarity: Number(row[4]),
      maxCopies: Number(row[5]),
      imageUrl: row[6] && row[6] !== "\\N" ? row[6] : null,
      availability: row[7] === "current" ? "current" : "own_banner",
    }));
  } catch {
    return [];
  }
}
