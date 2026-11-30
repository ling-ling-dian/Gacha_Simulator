import { notFound, redirect } from "next/navigation";
import { Calculator } from "@/components/Calculator";
import { getGame } from "@/lib/catalog";
import { currentUser } from "@/lib/auth";

export default async function GamePage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const game = getGame(slug);
  if (!game) notFound();
  const user = await currentUser();
  if (user?.edition === "enterprise") redirect(`/enterprise/${slug}`);
  return (
    <div
      className="page-bg"
      style={game.bgArtUrl ? { backgroundImage: `linear-gradient(#12141acc, #12141af2), url(${game.bgArtUrl})` } : undefined}
    >
      <Calculator game={game} persist={user?.edition === "personal"} />
    </div>
  );
}
