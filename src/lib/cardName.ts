// A card's name as shown to users, with its variant label if it has one: "John Doe (All Star)".
export const cardDisplayName = (name: string, variant: string | null | undefined): string =>
  variant ? `${name} (${variant})` : name;
