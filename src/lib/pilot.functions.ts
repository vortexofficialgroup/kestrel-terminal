import type { RoiInputs } from "./roi";

const STORAGE_KEY = "kestrel:pilot-simulations:v1";
const MAX_SAVED_SIMULATIONS = 20;

export type PilotSimulationResult =
  { ok: true; id: string; createdAt: string } | { ok: false; error: string };

interface SavedSimulation {
  id: string;
  createdAt: string;
  inputs: RoiInputs;
  companyName?: string;
}

/** Saves the current scenario in this browser only. */
export function savePilotSimulation({
  data,
  companyName,
}: {
  data: RoiInputs;
  companyName?: string;
}): PilotSimulationResult {
  if (typeof window === "undefined") {
    return { ok: false, error: "Browser storage is only available in a browser." };
  }

  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    const parsed: unknown = raw ? JSON.parse(raw) : [];
    if (!Array.isArray(parsed)) {
      throw new Error("Browser simulation storage has an invalid format.");
    }

    const result: SavedSimulation = {
      id: window.crypto.randomUUID(),
      createdAt: new Date().toISOString(),
      inputs: data,
      ...(companyName ? { companyName } : {}),
    };
    window.localStorage.setItem(
      STORAGE_KEY,
      JSON.stringify([...parsed, result].slice(-MAX_SAVED_SIMULATIONS)),
    );
    return { ok: true, id: result.id, createdAt: result.createdAt };
  } catch (error) {
    console.error("Browser simulation save failed", error);
    return {
      ok: false,
      error: "Browser storage is unavailable or full. The charter remains a draft.",
    };
  }
}
