/**
 * Backwards-compatible export of the scenario character roster.
 *
 * The actual character data lives in `./scenario-assets.ts`.
 * Keep adding new characters there, not here.
 */

import { listCharacters } from "./scenario-assets";
import type { MockCharacter } from "./character";

export const mockCharacters: MockCharacter[] = listCharacters();
