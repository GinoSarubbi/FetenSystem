import fs from "fs";
import path from "path";
import type { Brand } from "@/config/brands";

/** Lee agents/<brand.agentFolder>/voz-de-marca.md. Si no existe, no rompe nada. */
export function loadBrandVoiceNotes(brand: Brand): string {
  try {
    const filePath = path.join(
      process.cwd(),
      "agents",
      brand.agentFolder,
      "voz-de-marca.md"
    );
    return fs.readFileSync(filePath, "utf-8").trim();
  } catch {
    return "";
  }
}
