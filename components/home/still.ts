import { existsSync } from "node:fs";
import { join } from "node:path";

/** The path of a scene's still, once that file exists. Server only. */
export const still = (name: string) =>
  existsSync(join(process.cwd(), "public", "three", `${name}.webp`)) ? `/three/${name}.webp` : undefined;
