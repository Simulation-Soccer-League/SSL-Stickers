// Pack opening. Port of UserCardsController#pack and PackCreation.
import { randomInt } from "node:crypto";
import type { RowDataPacket } from "mysql2/promise";
import { execute, query, withTransaction } from "../db.ts";
import { CardType, type CardTypeName } from "../enums.ts";
import { NoCardsForRarityError, approvedCardsByRarity, grantCard, ownsCard, pick } from "./cards.ts";

export const CARDS_PER_PACK = 5;

// Roll in [0, 100): Legendary < 0.5 (0.5%), Epic < 3 (2.5%), Rare < 10 (7%),
// Uncommon < 30 (20%), otherwise Common (70%).
export function rarityForRoll(roll: number): CardTypeName {
  if (roll < 0.5) return "Legendary";
  if (roll < 3.0) return "Epic";
  if (roll < 10.0) return "Rare";
  if (roll < 30.0) return "Uncommon";
  return "Common";
}

// The rolled rarity, or the closest lower one that has cards; null if none does.
export function availableRarity(rolled: CardTypeName, hasCards: (rarity: CardTypeName) => boolean): CardTypeName | null {
  return CardType.names.slice(0, CardType.names.indexOf(rolled) + 1).reverse().find(hasCards) ?? null;
}

// Cryptographically random roll in [0, 100) with 0.0001 resolution (the thresholds are exact).
export const randomRoll = () => randomInt(1_000_000) / 10_000;

export type PackCard = { public_id: string; rarity: CardTypeName; variant: string | null; new_card: boolean };

export class NoPacksError extends Error {}

export async function openPack(userId: number): Promise<{ cards: PackCard[]; packs_available: number }> {
  return withTransaction(async (conn) => {
    // Lock the user row so concurrent requests cannot spend the same pack.
    const [user] = await query<{ packs_available: number } & RowDataPacket>(
      "SELECT packs_available FROM users WHERE id = ? FOR UPDATE",
      [userId],
      conn,
    );
    if (!user || user.packs_available <= 0) throw new NoPacksError("No packs available");

    const approved = await approvedCardsByRarity(conn);
    const cards: PackCard[] = [];
    for (let i = 0; i < CARDS_PER_PACK; i++) {
      const rolled = rarityForRoll(randomRoll());
      const rarity = availableRarity(rolled, (name) => approved.has(CardType.toValue(name)!));
      // Rolls back the whole pack; the user keeps it.
      if (rarity === null) throw new NoCardsForRarityError(rolled);
      const card = pick(approved.get(CardType.toValue(rarity)!)!);

      const newCard = !(await ownsCard(userId, card, conn));
      await grantCard(userId, card, conn);
      cards.push({ public_id: `${card.season}/${card.cardtype}/${card.api_id}`, rarity, variant: card.variant, new_card: newCard });
    }

    // Like Rails' decrement! (update_counters): adjusts the counter without touching updated_at.
    await execute("UPDATE users SET packs_available = packs_available - 1 WHERE id = ?", [userId], conn);
    return { cards, packs_available: user.packs_available - 1 };
  });
}
