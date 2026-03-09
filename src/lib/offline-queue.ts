import { openDB, type DBSchema } from "idb";

interface DraftReport {
  id: string;
  title: string;
  description: string;
  category: string;
  latitude: number;
  longitude: number;
  tags: string[];
  files: File[];
  createdAt: number;
}

interface KrupaDB extends DBSchema {
  drafts: {
    key: string;
    value: DraftReport;
    indexes: { "by-date": number };
  };
}

async function getDB() {
  return openDB<KrupaDB>("krupa-offline", 1, {
    upgrade(db) {
      const store = db.createObjectStore("drafts", { keyPath: "id" });
      store.createIndex("by-date", "createdAt");
    },
  });
}

export async function saveDraft(draft: DraftReport) {
  const db = await getDB();
  await db.put("drafts", draft);
}

export async function getDrafts(): Promise<DraftReport[]> {
  const db = await getDB();
  return db.getAllFromIndex("drafts", "by-date");
}

export async function deleteDraft(id: string) {
  const db = await getDB();
  await db.delete("drafts", id);
}

export async function getDraftCount(): Promise<number> {
  const db = await getDB();
  return db.count("drafts");
}
