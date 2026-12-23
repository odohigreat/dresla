import { looks, type Filters, type Look } from "./catalog";
export function rank(
  filters: Filters,
  locks: string[] = [],
  soft = false,
  recent: string[] = [],
) {
  const weights: Record<string, number> = {
    Occasion: 10,
    Style: 7,
    Colour: 5,
    Fit: 4,
    Budget: 3,
    Preferences: 2,
  };
  return looks
    .flatMap((x) => {
      if (!locks.every((item) => x.items.includes(item))) return [];
      let score = recent.includes(x.id) ? -0.25 : 0;
      for (const [key, value] of Object.entries(filters)) {
        if (!value) continue;
        if (x.attrs[key]?.includes(value)) score += weights[key] || 1;
        else if (!soft || ["Collection", "Weather", "Budget"].includes(key))
          return [];
      }
      return [{ x, score }];
    })
    .sort((a, b) => b.score - a.score)
    .map((r) => r.x);
}
export function search(q: string, list: Look[] = looks) {
  return list.filter((x) => {
    const words = [
      x.collection,
      x.title,
      ...x.items,
      ...Object.values(x.attrs).flat(),
      x.attrs.Weather.includes("Hot") ? "tropical" : "",
      x.attrs.Occasion.includes("Dinner") ? "evening" : "",
    ]
      .join(" ")
      .toLowerCase()
      .split(/\s+/);
    return q
      .toLowerCase()
      .split(/\s+/)
      .every((w) => !w || w === "outfit" || words.some((v) => v.startsWith(w)));
  });
}
