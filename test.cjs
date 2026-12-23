const { rank, search } = require("./.checks/engine");
const { looks } = require("./.checks/catalog");
const assert = require("node:assert/strict");
assert.equal(new Set(looks.map((x) => x.id)).size, 62);
for (const x of looks) {
  for (const path of x.media.views)
    assert(require("fs").statSync("public" + path).size > 0);
  for (const item of x.items) {
    let results = rank({ Collection: x.collection }, [item]);
    assert(results.includes(x));
    assert(results.every((y) => y.items.includes(item)));
  }
}
assert(rank({ Collection: "men", Weather: "Hot", Fabric: "linen" }).length > 0);
assert.equal(rank({ Footwear: "heels", Collection: "men" }).length, 0);
assert(
  rank({ Weather: "Cold", Style: "Minimalist" }, [], true).every((x) =>
    x.attrs.Weather.includes("Cold"),
  ),
);
assert.equal(rank({ Style: "Classic" }, [], true)[0].style, "Classic");
for (let q of [
  "Black evening outfit",
  "Linen trousers",
  "Wedding guest",
  "Minimalist outfit",
  "Tropical vacation",
  "Old money",
  "White sneakers",
  "Business casual",
])
  assert(search(q).length, q);
