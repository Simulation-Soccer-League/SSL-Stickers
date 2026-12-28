import { apiRequest } from "../lib/request.ts";

export type CardRarity = "Common" | "Uncommon" | "Rare" | "Epic" | "Legendary";

export interface PackCard {
  public_id: string;
  rarity: CardRarity;
  variant: string | null;
  new_card: boolean;
}

export interface PackResponse {
  cards: PackCard[];
  packs_available: number;
}

export function OpenPack() {
  return apiRequest<PackResponse>("/api/v1/pack", { method: "POST" });
}

export function GetPackCount() {
  return apiRequest<Pick<PackResponse, "packs_available">>("/api/v1/pack_count");
}
