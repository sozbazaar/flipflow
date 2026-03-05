import Dexie, { type Table } from "dexie";
import type { Item } from "@/types";

export class FlipFlowDB extends Dexie {
  items!: Table<Item>;

  constructor() {
    super("FlipFlowDB");
    this.version(1).stores({
      items: "id, status, platform, category, purchaseDate, createdAt, soldAt",
    });
  }
}

export const db = new FlipFlowDB();
