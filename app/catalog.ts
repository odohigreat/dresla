export const palette: Record<string, string> = {
  Black: "#181716",
  White: "#fff",
  Ivory: "#faf3df",
  Grey: "#888",
  Beige: "#c5ae92",
  Chocolate: "#513428",
  Navy: "#242c41",
  Olive: "#656346",
  Burgundy: "#602732",
  Sand: "#d7c8ac",
  Blue: "#acc7eb",
};
const tops =
  "Black blazer white shirt|Navy blazer white shirt|Beige linen shirt|White linen shirt|Olive field jacket white tee|Burgundy knit|Grey wool coat black knit|Black silk shirt|Ivory polo|Chocolate knit|White cotton tee|Grey sweatshirt|Navy polo|Black turtleneck|Olive linen shirt|Sand trench coat white shirt|Burgundy blazer white shirt|Ivory wool sweater|Chocolate silk shirt|Black leather jacket white tee|Beige cotton jacket white tee|Grey blazer white tee|White silk shirt|Navy wool coat white knit|Black polo|Olive knit|Burgundy silk shirt|Ivory linen shirt|Blue cotton shirt|Chocolate blazer white shirt".split(
    "|",
  );
export const occasions =
  "Everyday|Office|Date Night|Dinner|Wedding Guest|Business Meeting|Vacation|Weekend|Party|Formal Event|Brunch|Religious Gathering".split(
    "|",
  );
export type Filters = Record<string, string>;
export type Media = { views: string[]; frames?: string[]; video?: string };
export const looks = ["men", "women"].flatMap((collection) =>
  ["", ...tops].map((top, k) => {
    let male = collection === "men",
      n = k - 1,
      row = Math.floor(n / 10),
      id = collection + "-" + k;
    if (!k)
      top = male
        ? "Chocolate suede bomber white tee"
        : "Ivory blazer white tank";
    if (!male && n === 19) top = "Black leather jacket white top";
    const formal = /blazer/.test(top) && row !== 1,
      light = /linen|polo|^White cotton|Blue/.test(top),
      cold = /coat|wool|turtleneck|leather/.test(top),
      evening = /silk/.test(top);
    const parts = top.split(" white "),
      pants =
        row === 1 || (!k && !male)
          ? "Ivory wide trousers"
          : row === 2
            ? "Navy straight trousers"
            : "Black wide trousers",
      shoe =
        row === 1
          ? "White sneakers"
          : row === 2
            ? "Chocolate loafers"
            : male
              ? "Black loafers"
              : "Black heels";
    const items = [
      parts[0],
      ...(parts[1] ? ["White " + parts[1]] : []),
      pants,
      shoe,
    ];
    const colours = [...new Set(items.map((x) => x.split(" ")[0]))];
    const style = formal
      ? "Classic"
      : evening
        ? "Elegant"
        : cold
          ? "Quiet Luxury"
          : light
            ? "Minimalist"
            : /jacket|bomber/.test(top)
              ? "Streetwear"
              : /knit|sweat/.test(top)
                ? "Relaxed"
                : "Contemporary";
    const fabric =
      top.match(/linen|silk|suede|wool|leather/i)?.[0] ||
      (/blazer|knit|coat/.test(top) ? "wool" : "cotton");
    const tags = formal
      ? [1, 2, 3, 4, 5, 9, 11]
      : evening
        ? [2, 3, 8, 10]
        : light
          ? [0, 6, 7, 10, 1]
          : [0, 7, 10, 2, ...(cold ? [1, 11] : [])];
    const attrs: Record<string, string[]> = {
      Collection: [collection],
      Occasion: tags.map((i) => occasions[i]),
      Style: [
        style,
        ...(formal ? ["Old Money", "Quiet Luxury"] : []),
        ...(tags.includes(1) ? ["Smart Casual"] : []),
      ],
      Colour: colours,
      Fit: [
        formal
          ? "Tailored"
          : /turtleneck/.test(top)
            ? "Fitted"
            : /coat|bomber/.test(top)
              ? "Oversized"
              : row === 2
                ? "Regular"
                : "Relaxed",
      ],
      Weather: cold
        ? ["Cold", ...(n === 15 ? ["Rainy"] : [])]
        : light
          ? ["Hot", "Warm", "Indoor"]
          : ["Mild", "Indoor", ...(evening ? ["Warm"] : [])],
      Budget: [
        formal
          ? "Premium"
          : evening || /suede|leather/.test(top)
            ? "Luxury"
            : light
              ? "Accessible"
              : "Mid-range",
      ],
      Fabric: [fabric],
      Footwear: [shoe.split(" ")[1]],
      Preferences: [
        row === 1 ? "Comfortable footwear" : "Elegant footwear",
        ...(parts.length > 1 ? ["Layering"] : []),
        ...(light ? ["Lightweight fabrics"] : []),
        ...(cold ? ["Modest styling"] : []),
        "Minimal accessories",
      ],
    };
    const media: Media = {
      views: k
        ? ["/" + (n + (male ? 0 : 30)) + ".webp"]
        : [0, 1, 2].map((i) => "/" + collection + i + ".webp"),
    };
    const title = k ? parts[0] : male ? "The Suede Edit" : "Ivory Tailoring";
    const note = formal
      ? "Keep the shirt tucked to draw a clean line from the lapel to the waistband."
      : evening
        ? "Let the sheen of the silk stand alone with understated accessories."
        : cold
          ? "Balance the weight of the knit or outer layer with a clean trouser hem."
          : light
            ? "Leave a little space at the ankle for a lighter silhouette."
            : "Keep the trouser break soft to balance the volume above.";
    return {
      id,
      collection,
      items,
      colours,
      attrs,
      title,
      media,
      note,
      style,
      shoe,
      fabric,
    };
  }),
);
export type Look = (typeof looks)[number];
export const fields = Object.keys(looks[0].attrs);
export function options(key: string) {
  return [...new Set(looks.flatMap((x) => x.attrs[key]))];
}
