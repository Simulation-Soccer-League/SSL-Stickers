// Adds original_cards.variant: an optional label that tells apart several cards
// of the same player, rarity, season and team (e.g. "All Star").
// Re-runnable: does nothing once the column exists.
import type { PoolConnection, RowDataPacket } from "mysql2/promise";
import { query } from "../../src/server/db.ts";
import type { MigrationContext } from "../../scripts/db-migrate.ts";

export async function up(conn: PoolConnection, { database, log }: MigrationContext) {
  const rows = await query<RowDataPacket>(
    "SELECT 1 FROM information_schema.COLUMNS WHERE TABLE_SCHEMA = ? AND TABLE_NAME = 'original_cards' AND COLUMN_NAME = 'variant'",
    [database],
    conn,
  );
  if (rows.length > 0) {
    log("original_cards.variant already exists");
    return;
  }
  await conn.query("ALTER TABLE original_cards ADD COLUMN variant VARCHAR(100) NULL AFTER team");
  log("added original_cards.variant");
}
