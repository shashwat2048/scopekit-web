import data from "@/data/shorts.json";

export type Short = {
  /** The 11 characters after youtube.com/shorts/ */
  id: string;
  title: string;
  hook: string;
  /** Upload date. Without it the video plays, but search engines are not told about it. */
  date?: string;
};

const FIELDS = ["id", "title", "hook", "date"];
const DATE = /^\d{4}-\d{2}-\d{2}(T\d{2}:\d{2}(:\d{2}(\.\d+)?)?(Z|[+-]\d{2}:\d{2}))?$/;

/** Stops the build with a message the owner can act on. */
export function parseShorts(input: unknown): Short[] {
  const problems: string[] = [];
  const seen = new Set<string>();

  if (!Array.isArray(input)) throw new Error("data/shorts.json must be a list: [ { ... }, { ... } ]");

  input.forEach((item: unknown, index) => {
    const at = `Entry ${index + 1}`;
    if (typeof item !== "object" || item === null || Array.isArray(item)) {
      problems.push(`${at} must be an object with "id", "title" and "hook".`);
      return;
    }
    const { id, title, hook, date } = item as Record<string, unknown>;
    const name = typeof title === "string" && title.trim() ? `${at} ("${title}")` : at;

    if (typeof id !== "string" || !/^[\w-]{11}$/.test(id)) {
      problems.push(`${name}: "id" must be the 11 characters after youtube.com/shorts/, not ${JSON.stringify(id)}.`);
    } else if (seen.has(id)) {
      problems.push(`${name}: the id ${id} is already in the list.`);
    } else {
      seen.add(id);
    }
    if (typeof title !== "string" || !title.trim()) problems.push(`${name}: "title" is missing.`);
    if (typeof hook !== "string" || !hook.trim()) problems.push(`${name}: "hook" is missing. Write one sentence.`);
    if (date !== undefined && (typeof date !== "string" || !DATE.test(date) || Number.isNaN(Date.parse(date)))) {
      problems.push(`${name}: "date" must look like 2026-12-24 or 2026-12-24T11:14:25-08:00, not ${JSON.stringify(date)}.`);
    }
    for (const key of Object.keys(item)) {
      if (!FIELDS.includes(key)) problems.push(`${name}: "${key}" is not a known field. Use ${FIELDS.join(", ")}.`);
    }
  });

  if (problems.length) throw new Error(`data/shorts.json needs a fix:\n- ${problems.join("\n- ")}`);
  return input as Short[];
}

/** Newest first, in the order of the file. */
export const SHORTS = parseShorts(data);

// `maxresdefault` is 1280 by 720 with the vertical video in the middle, so a centred cover crop
// to 9:16 shows exactly the video. `hqdefault` has the same layout and always exists.
export const shortPoster = (id: string, size: "maxresdefault" | "hqdefault" = "maxresdefault") =>
  `https://i.ytimg.com/vi/${id}/${size}.jpg`;
export const shortEmbed = (id: string) => `https://www.youtube-nocookie.com/embed/${id}`;
export const shortPage = (id: string) => `https://www.youtube.com/shorts/${id}`;
