import { initializeDatabase } from "./db";
import { seedDatabase } from "./seed";
import { db } from "./db";

export interface DatabaseInitializerResult {
  success: boolean;
  error?: Error;
}

export class DatabaseInitializer {
  private static isInitialized = false;
  private static initializationPromise: Promise<DatabaseInitializerResult> | null =
    null;

  static async initialize(options?: {
    shouldSeed?: boolean;
    forceReinit?: boolean;
  }): Promise<DatabaseInitializerResult> {
    const { shouldSeed = true, forceReinit = false } = options || {};

    if (this.isInitialized && !forceReinit) {
      return { success: true };
    }

    if (this.initializationPromise && !forceReinit) {
      return this.initializationPromise;
    }

    this.initializationPromise = this.performInitialization(shouldSeed);
    const result = await this.initializationPromise;

    if (result.success) {
      this.isInitialized = true;
    }

    return result;
  }

  private static async performInitialization(
    shouldSeed: boolean
  ): Promise<DatabaseInitializerResult> {
    try {
      console.log("[DatabaseInitializer] Starting database initialization...");

      await initializeDatabase();
      console.log("[DatabaseInitializer] Schema initialized");

      if (shouldSeed) {
        const needsSeeding = await this.checkIfNeedsSeeding();

        if (needsSeeding) {
          await seedDatabase();
          console.log("[DatabaseInitializer] Database seeded");
        } else {
          console.log(
            "[DatabaseInitializer] Database already has data, skipping seed"
          );
        }
      }

      console.log("[DatabaseInitializer] Initialization complete");
      return { success: true };
    } catch (error) {
      console.error("[DatabaseInitializer] Initialization failed:", error);
      return {
        success: false,
        error:
          error instanceof Error ? error : new Error("Unknown database error"),
      };
    }
  }

  private static async checkIfNeedsSeeding(): Promise<boolean> {
    try {
      const result = await db.query.users.findFirst();
      return !result;
    } catch (error) {
      console.warn(
        "[DatabaseInitializer] Could not check seeding status:",
        error
      );
      return true;
    }
  }

  static reset(): void {
    this.isInitialized = false;
    this.initializationPromise = null;
  }

  static getInitializationStatus(): boolean {
    return this.isInitialized;
  }
}
