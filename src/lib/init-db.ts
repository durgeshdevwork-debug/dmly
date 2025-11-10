// lib/init-db.ts
import { ConnectDatabase } from "@/lib/db";

// Initialize database connection once when module loads
let dbInitPromise: Promise<any> | null = null;

export async function initDatabase() {
    if (!dbInitPromise) {
        dbInitPromise = ConnectDatabase();
    }
    return dbInitPromise;
}

// Start connection immediately when this module is imported
initDatabase().catch((error) => {
    console.error("Failed to initialize database:", error);
});