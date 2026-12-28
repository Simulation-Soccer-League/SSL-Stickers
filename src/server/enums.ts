// Integer enums stored by the Rails models, serialized to the API as names.

function defineEnum<const Names extends readonly string[]>(names: Names) {
  return defineValueEnum(Object.fromEntries(names.map((name, index) => [name, index])) as { [K in Names[number]]: number });
}

// An enum with explicit stored values, so retiring a name never renumbers the others.
function defineValueEnum<const Values extends Record<string, number>>(values: Values) {
  type Name = keyof Values & string;
  const names = Object.keys(values) as Name[];
  const byValue = new Map<number, Name>(names.map((name) => [values[name] as number, name]));
  return {
    names,
    toName(value: number | null | undefined): Name | null {
      return value == null ? null : (byValue.get(value) ?? null);
    },
    toValue(name: unknown): number | null {
      return typeof name === "string" && Object.hasOwn(values, name) ? values[name as Name] : null;
    },
  };
}

// cardtype columns, listed from most common to rarest. The stored values are not in that order:
// Common, Uncommon, Epic and Legendary keep the values of the former Bronze, Silver, Gold and
// Diamond, and Rare was added later. Compare tiers by their position in names (cardTypeRank).
export const CardType = defineValueEnum({ Common: 0, Uncommon: 1, Rare: 4, Epic: 2, Legendary: 3 } as const);
export type CardTypeName = (typeof CardType.names)[number];

// Position from most common (0) to rarest; -1 for a missing card type.
export const cardTypeRank = (name: CardTypeName | null): number => (name === null ? -1 : CardType.names.indexOf(name));

// users.status. 2 was "card_approver", retired on October 16, 2026 (migrated to moderator).
export const UserStatus = defineValueEnum({ normal: 0, moderator: 1, admin: 3 } as const);
export type UserStatusName = (typeof UserStatus.names)[number];

export const TradeStatus = defineEnum(["pending", "accepted", "declined"] as const);
export type TradeStatusName = (typeof TradeStatus.names)[number];
