"use client";
import {
  useEffect,
  useState,
  useRef,
  createContext,
  useContext,
  type ReactNode,
} from "react";
import backgrounds from "./backgrounds.json";
import Image from "next/image";
import {
  ArrowUpRight,
  ArrowDown,
  Heart,
  Search,
  Menu,
  X,
  ChevronLeft,
  ChevronRight,
  Lock,
  LockOpen,
  Expand,
  Share2,
  Shuffle,
  SlidersHorizontal,
} from "lucide-react";
import { motion, MotionConfig } from "motion/react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import {
  looks,
  fields,
  options,
  palette,
  occasions,
  type Look,
  type Filters,
} from "./catalog";
import { rank, search } from "./engine";
import { brand } from "./brand";

function useLocal<T>(key: string, initial: T) {
  const [value, set] = useState(initial);
  useEffect(() => {
    try {
      let v = localStorage.getItem(key);
      if (v) set(JSON.parse(v));
    } catch {}
  }, [key]);
  return [
    value,
    (next: T) => {
      set(next);
      try {
        localStorage.setItem(key, JSON.stringify(next));
      } catch {
        document.body.dataset.storage = "failed";
      }
    },
  ] as const;
}
const Saved = createContext({
  ids: [] as string[],
  toggle: (id: string) => {
    void id;
  },
});
function Save({ x }: { x: Look }) {
  const { ids, toggle } = useContext(Saved),
    on = ids.includes(x.id);
  return (
    <motion.button
      whileTap={{ scale: 0.85 }}
      aria-label={on ? "Remove saved look" : "Save look"}
      aria-pressed={on}
      onClick={() => toggle(x.id)}
    >
      <Heart fill={on ? "currentColor" : "none"} />
    </motion.button>
  );
}
function Share({ x }: { x: Look }) {
  const [label, set] = useState("Share");
  return (
    <button
      onClick={async () => {
        let url = location.origin + "/outfit/" + x.id;
        try {
          await navigator.clipboard.writeText(url);
          set("Link copied");
        } catch {
          prompt("Copy link", url);
        }
      }}
    >
      <Share2 />
      {label}
    </button>
  );
}
function Modal({
  title,
  close,
  children,
}: {
  title: string;
  close: () => void;
  children: ReactNode;
}) {
  const ref = useRef<HTMLDialogElement>(null),
    start = useRef(0);
  useEffect(() => {
    let el = ref.current!;
    el.showModal();
    return () => el.close();
  }, []);
  return (
    <dialog
      aria-label={title}
      ref={ref}
      onCancel={close}
      onClick={(e) => {
        if (e.target === ref.current) close();
      }}
    >
      <motion.section
        initial={{ opacity: 0, y: 15 }}
        animate={{ opacity: 1, y: 0 }}
      >
        <div
          className="row"
          onTouchStart={(e) => (start.current = e.touches[0].clientY)}
          onTouchEnd={(e) => {
            if (e.changedTouches[0].clientY - start.current > 55) close();
          }}
        >
          <small>{title}</small>
          <button aria-label="Close" onClick={close}>
            <X />
          </button>
        </div>
        {children}
      </motion.section>
    </dialog>
  );
}
function Logo() {
  return (
    <a href="/" aria-label="Dresla home">
      <svg width="125" height="34" viewBox="0 0 125 34">
        <text x="0" y="27" fontSize="28" fontWeight="600" letterSpacing="1.6">
          {brand.name}
        </text>
      </svg>
    </a>
  );
}
function Links() {
  return brand.paths.map((p, i) => (
    <a key={p} href={p}>
      {brand.nav[i]}
    </a>
  ));
}
function Photo({ x }: { x: Look }) {
  return (
    <Image
      src={x.media.views[0]}
      alt={x.items.join(", ")}
      width={512}
      height={1024}
      unoptimized
    />
  );
}
function Gallery({ list }: { list: Look[] }) {
  return list.length ? (
    <div className="gallery">
      {list.map((x) => (
        <article key={x.id}>
          <a href={"/outfit/" + x.id}>
            <Photo x={x} />
            <small>
              {x.collection} / {x.style}
            </small>
            <h3>{x.title}</h3>
          </a>
          <Save x={x} />
        </article>
      ))}
    </div>
  ) : (
    <p>No looks found. Try a different colour or occasion.</p>
  );
}
function Finder({ list = looks }: { list?: Look[] }) {
  const [q, set] = useState(""),
    [history, write] = useLocal<string[]>("searches", []);
  return (
    <div
      onClickCapture={(e) => {
        if ((e.target as Element).closest("article a") && q)
          write([q, ...history.filter((v) => v !== q)].slice(0, 5));
      }}
    >
      <input
        aria-label="Search looks"
        placeholder="Search looks, pieces, occasions…"
        value={q}
        onChange={(e) => set(e.target.value)}
      />
      {!q &&
        history.map((v) => (
          <button key={v} onClick={() => set(v)}>
            {v}
          </button>
        ))}
      <Gallery list={search(q, list)} />
    </div>
  );
}
export default function App({ route }: { route: string }) {
  const [ids, set] = useLocal<string[]>("saved", []),
    [panel, open] = useState("");
  const detail = looks.find((x) => x.id === route);
  return (
    <MotionConfig reducedMotion="user">
      <Saved.Provider
        value={{
          ids,
          toggle: (id) =>
            set(ids.includes(id) ? ids.filter((v) => v !== id) : [id, ...ids]),
        }}
      >
        <header className="row" id="top">
          <Logo />
          <nav>
            <Links />
          </nav>
          <div className="flex items-center">
            <button aria-label="Search" onClick={() => open("Search")}>
              <Search />
            </button>
            <a aria-label={"Saved looks " + ids.length} href="/saved">
              <Heart />
              {ids.length || ""}
            </a>
            <button aria-label="Menu" onClick={() => open("Menu")}>
              <Menu />
            </button>
          </div>
        </header>
        {panel && (
          <Modal title={panel} close={() => open("")}>
            {panel === "Search" ? (
              <Finder />
            ) : (
              <div className="menu">
                <Links />
                <button onClick={() => open("Search")}>Search</button>
              </div>
            )}
          </Modal>
        )}
        {!route ? (
          <Home />
        ) : route === "saved" ? (
          <main className="wrap">
            <h1>My DRESLA ({ids.length})</h1>
            {ids.length ? (
              <>
                <button
                  onClick={() => {
                    if (confirm("Clear all saved looks?")) set([]);
                  }}
                >
                  Clear collection
                </button>
                <Finder list={looks.filter((x) => ids.includes(x.id))} />
              </>
            ) : (
              <>
                <p>Your collection begins here.</p>
                <a className="dark" href="/#edit">
                  Explore looks
                </a>
              </>
            )}
          </main>
        ) : route === "stylist" ? (
          <Stylist />
        ) : (
          <Studio collection={detail?.collection || route} detail={detail} />
        )}
      </Saved.Provider>
    </MotionConfig>
  );
}
function Home() {
  const [occasion, choose] = useState("Everyday"),
    [picker, pick] = useState(false);
  useEffect(() => {
    gsap.registerPlugin(ScrollTrigger);
    let mm = gsap.matchMedia();
    mm.add("(prefers-reduced-motion: no-preference)", () => {
      gsap.from(".label", { opacity: 0, y: 14, duration: 0.7 });
      gsap.from("#edit article", {
        scrollTrigger: "#edit",
        opacity: 0,
        y: 25,
        stagger: 0.09,
        duration: 0.7,
      });
    });
    return () => mm.revert();
  }, []);
  return (
    <>
      <main className="hero">
        <Image
          priority
          src="/hero.webp"
          alt="Two models in chocolate suede and ivory tailoring"
          width={1254}
          height={1254}
          unoptimized
        />
        {["Men", "Women"].map((g, i) => (
          <a key={g} className={"label l" + i} href={"/" + g.toLowerCase()}>
            <span>
              <small>0{i + 1} / COLLECTION</small>
              <strong>{g}</strong>
              <b>
                Explore the {g}’s Edit <ArrowUpRight />
              </b>
            </span>
          </a>
        ))}
        <a className="scroll" href="#edit">
          <ArrowDown /> Scroll to explore
        </a>
        <em>{brand.tag}</em>
      </main>
      <section className="wrap" id="edit">
        <small>01 / Selected looks</small>
        <h1>The DRESLA Edit</h1>
        <Gallery list={[31, 3, 17, 45, 24, 57].map((i) => looks[i])} />
        <div className="split">
          <Photo x={looks[0]} />
          <div>
            <small>02 / Personal Stylist</small>
            <h1>What are you dressing for?</h1>
            <p>
              Choose an occasion, a palette and a fit. We’ll put the pieces
              together.
            </p>
            <a className="dark" href="/stylist">
              Find my look <ArrowUpRight />
            </a>
          </div>
        </div>
        <div className="split">
          <div>
            <small>03 / By occasion</small>
            {[0, 1, 2, 3, 7, 6, 4, 9].map((i) => (
              <button
                className="occasion"
                key={i}
                onMouseEnter={() => choose(occasions[i])}
                onFocus={() => choose(occasions[i])}
                onClick={() => {
                  choose(occasions[i]);
                  pick(true);
                }}
              >
                {occasions[i]} <ArrowUpRight />
              </button>
            ))}
          </div>
          <Photo
            x={rank({ Occasion: occasion })[occasions.indexOf(occasion) % 5]}
          />
        </div>
        {picker && (
          <Modal title={occasion} close={() => pick(false)}>
            <div className="menu">
              {["men", "women"].map((c) => (
                <a
                  key={c}
                  href={"/" + c + "?Occasion=" + encodeURIComponent(occasion)}
                >
                  {c}
                </a>
              ))}
            </div>
          </Modal>
        )}
        <footer>
          <Logo />
          <Links />
          <a href="#top">Back to top ↑</a>© DRESLA 2026
        </footer>
      </section>
    </>
  );
}

function Choices({
  field,
  f,
  change,
}: {
  field: string;
  f: Filters;
  change: (f: Filters) => void;
}) {
  const update = (v: string) => change({ ...f, [field]: v });
  return (
    <div className="field">
      <label htmlFor={field}>
        <small>{String(fields.indexOf(field)).padStart(2, "0")}</small> {field}{" "}
        {field === "Colour" && f[field]}
      </label>
      {["Colour", "Fit"].includes(field) ? (
        <div className="flex flex-wrap gap-1">
          {options(field).map((v) => (
            <button
              key={v}
              title={v}
              aria-label={v}
              aria-pressed={v === f[field]}
              className={field === "Colour" ? "swatch" : "chip"}
              style={{
                backgroundColor: field === "Colour" ? palette[v] : undefined,
              }}
              onClick={() => update(f[field] === v ? "" : v)}
            >
              {field === "Fit" && v}
            </button>
          ))}
        </div>
      ) : (
        <select
          id={field}
          value={f[field] || ""}
          onChange={(e) => update(e.target.value)}
        >
          <option value="">Any</option>
          {options(field).map((v) => (
            <option key={v}>{v}</option>
          ))}
        </select>
      )}
    </div>
  );
}
function Stylist() {
  const steps = [
      "Collection",
      "Occasion",
      "Style",
      "Colour",
      "Fit",
      "Weather",
      "Budget",
      "Preferences",
    ],
    [i, next] = useState(0),
    [f, set] = useLocal<Filters>("answers", {}),
    key = steps[i],
    results = rank(f, [], true).slice(0, 6);
  return (
    <main className="wrap quiz">
      <small>Personal Stylist / {key ? i + 1 + " of 8" : "Your Edit"}</small>
      <progress value={i} max={8} />
      {key ? (
        <>
          <h1>{key}</h1>
          {[...options(key), ""].map((v) => (
            <button
              className="option"
              aria-pressed={(f[key] || "") === v}
              key={v}
              onClick={() => set({ ...f, [key]: v })}
            >
              {v || (i ? "No preference" : "Explore both")}
            </button>
          ))}
        </>
      ) : (
        <>
          <h1>Your Edit</h1>
          <p>
            Collection, weather and budget are required when selected. Other
            answers guide the order.
          </p>
          {results[0] ? (
            <>
              <h3>{results[0].title}</h3>
              <p>
                Matches{" "}
                {Object.entries(f)
                  .filter(([k, v]) => results[0].attrs[k].includes(v))
                  .map(([, v]) => v)
                  .join(", ") || "our studio selection"}
                . {results[0].note}
              </p>
              <a
                className="dark"
                href={"/" + results[0].collection + "?look=" + results[0].id}
              >
                Open in Studio
              </a>
              <Gallery list={results} />
            </>
          ) : (
            <p>Try relaxing weather or budget.</p>
          )}
        </>
      )}
      <div className="row mt-8">
        {i > 0 && <button onClick={() => next(i - 1)}>← Previous</button>}
        {key && (
          <button className="dark" onClick={() => next(i + 1)}>
            {i === 7 ? "See your edit" : "Continue"} →
          </button>
        )}
      </div>
    </main>
  );
}
function Viewer({ x, move }: { x: Look; move?: (delta: number) => void }) {
  const [angle, set] = useState(0),
    start = useRef(0),
    video = useRef<HTMLVideoElement>(null);
  const views = x.media.frames || x.media.views,
    index = angle % views.length;
  function turn(d: number) {
    set((index + d + views.length) % views.length);
  }
  useEffect(() => {
    const el = video.current;
    if (!el) return;
    const observer = new IntersectionObserver((entries) => {
      if (!entries[0].isIntersecting) el.pause();
    });
    observer.observe(el);
    return () => observer.disconnect();
  }, [x]);
  return (
    <>
      <div
        className="viewer"
        tabIndex={0}
        aria-label="Model viewer"
        onKeyDown={(e) => {
          if (["ArrowRight", "ArrowLeft"].includes(e.key))
            (views.length > 1 ? turn : move)?.(e.key === "ArrowLeft" ? -1 : 1);
        }}
        onPointerDown={(e) => {
          start.current = e.clientX;
          e.currentTarget.setPointerCapture(e.pointerId);
        }}
        onPointerUp={(e) => {
          let d = start.current - e.clientX;
          if (Math.abs(d) > 35)
            (views.length > 1 ? turn : move)?.(Math.sign(d));
        }}
      >
        {x.media.video ? (
          <video
            controls
            muted
            loop
            playsInline
            ref={video}
            src={x.media.video}
            poster={views[0]}
          />
        ) : (
          <motion.img
            draggable={false}
            key={views[index]}
            initial={{ opacity: 0.35 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.4 }}
            src={views[index]}
            alt={x.items.join(", ")}
          />
        )}
      </div>
      {views.length > 1 && (
        <div className="angles">
          {views.length === 3 ? (
            ["Front", "Side", "Back"].map((v, i) => (
              <button key={v} aria-pressed={index === i} onClick={() => set(i)}>
                {v}
              </button>
            ))
          ) : (
            <input
              aria-label="Rotation"
              type="range"
              min={0}
              max={views.length - 1}
              value={index}
              onChange={(e) => set(+e.target.value)}
            />
          )}
        </div>
      )}
    </>
  );
}
function Stage({ x, move }: { x: Look; move?: (d: number) => void }) {
  const ref = useRef<HTMLDivElement>(null);
  return (
    <div
      className="stage"
      ref={ref}
      style={{
        backgroundColor: (backgrounds as Record<string, string>)[
          x.media.views[0]
        ],
      }}
    >
      <Viewer x={x} move={move} />
    </div>
  );
}
function Studio({ collection, detail }: { collection: string; detail?: Look }) {
  const [f, set] = useState<Filters>({}),
    [locks, lock] = useState<string[]>([]),
    [id, select] = useState(""),
    [sheet, open] = useState(""),
    [recent, remember] = useLocal<string[]>("recent", []);
  useEffect(() => {
    if (detail) return;
    function read() {
      let q = new URLSearchParams(location.search);
      set(Object.fromEntries(fields.slice(1).map((k) => [k, q.get(k) || ""])));
      select(q.get("look") || "");
      lock(q.getAll("lock"));
    }
    read();
    window.addEventListener("popstate", read);
    return () => window.removeEventListener("popstate", read);
  }, [detail]);
  const list = rank({ ...f, Collection: collection }, locks),
    x = detail || list.find((a) => a.id === id) || list[0],
    i = list.indexOf(x);
  useEffect(() => {
    const src = x?.media.views[0] as keyof typeof backgrounds;
    document.body.style.backgroundColor = backgrounds[src] || "";
    const next = list[(i + 1) % list.length];
    if (
      next &&
      !(navigator as Navigator & { connection?: { saveData: boolean } })
        .connection?.saveData
    )
      new window.Image().src = next.media.views[0];
    return () => {
      document.body.style.backgroundColor = "";
    };
  }, [x]);
  function change(filters: Filters = {}, items: string[] = [], look = "") {
    set(filters);
    lock(items);
    select(look);
    let q = new URLSearchParams(Object.entries(filters).filter(([, v]) => v));
    items.forEach((v) => q.append("lock", v));
    if (look) q.set("look", look);
    history.pushState(null, "", location.pathname + "?" + q);
  }
  function go(y: Look) {
    change(f, locks, y.id);
    remember([x.id, ...recent.filter((a) => a !== x.id)].slice(0, 6));
  }
  function move(d: number) {
    if (list.length < 2) return;
    go(list[(i + d + list.length) % list.length]);
  }
  const alternatives = list
    .filter((y) => y !== x)
    .sort(
      (a, b) => Number(recent.includes(a.id)) - Number(recent.includes(b.id)),
    );
  const choices = fields
    .slice(1)
    .map((key) => (
      <Choices key={key} field={key} f={f} change={(v) => change(v, locks)} />
    ));
  const controls = (
    <>
      <small>DRESLA Studio / {collection}</small>
      <h2>Build Your Look</h2>
      {choices.slice(0, 5)}
      <details>
        <summary>Advanced preferences</summary>
        {choices.slice(5)}
      </details>
      <div className="row">
        <button onClick={() => change()}>Reset all</button>
        {alternatives.length > 0 && (
          <button
            onClick={() =>
              go(alternatives[Math.floor(Math.random() * alternatives.length)])
            }
          >
            <Shuffle /> Surprise me
          </button>
        )}
      </div>
      {locks.map((v) => (
        <button
          key={v}
          onClick={() =>
            change(
              f,
              locks.filter((a) => a !== v),
            )
          }
        >
          <X />
          {v}
        </button>
      ))}
      {sheet === "Customise" && (
        <button className="dark" onClick={() => open("")}>
          Show {list.length} looks
        </button>
      )}
    </>
  );
  const info = x && (
    <>
      <small>Your Edit / {String(i + 1).padStart(2, "0")}</small>
      <h2 aria-live="polite">{x.title}</h2>
      <p>
        {x.style} · {x.attrs.Fit} · {x.attrs.Weather.join(" / ")}
      </p>
      <div className="flex gap-1 my-4">
        {x.colours.map((c) => (
          <span
            key={c}
            className="tone"
            title={c}
            style={{ background: palette[c] }}
          />
        ))}
      </div>
      <small>Outfit breakdown</small>
      {x.items.map((item, j) => {
        let on = locks.includes(item);
        return (
          <div className="row piece" key={item}>
            <details>
              <summary>{item}</summary>
              <p>
                {j === 0
                  ? x.fabric
                  : item === x.shoe
                    ? item.includes("sneakers")
                      ? "Canvas"
                      : "Leather"
                    : item.includes("trousers")
                      ? "Woven twill"
                      : "Cotton"}
              </p>
              {!detail && alternatives.find((y) => !y.items.includes(item)) && (
                <button
                  onClick={() =>
                    go(alternatives.find((y) => !y.items.includes(item))!)
                  }
                >
                  Try an alternative ↗
                </button>
              )}
            </details>
            {!detail && (
              <button
                aria-label={"Lock " + item}
                aria-pressed={on}
                onClick={() =>
                  change(
                    f,
                    on ? locks.filter((v) => v !== item) : [...locks, item],
                    x.id,
                  )
                }
              >
                {on ? <Lock /> : <LockOpen />}
              </button>
            )}
          </div>
        );
      })}
      <h3>Stylist’s note</h3>
      <p>{x.note}</p>
      {detail && <p>{x.attrs.Occasion.join(" · ")}</p>}
      <div className="row">
        <a
          href={detail ? "/" + collection + "?look=" + x.id : "/outfit/" + x.id}
        >
          {detail ? "Open in DRESLA Studio" : "View full look"} ↗
        </a>
        <Share x={x} />
      </div>
      {alternatives.length > 0 && (
        <>
          <small>Alternative looks</small>
          <div className="thumbs">
            {alternatives.slice(0, 4).map((y) =>
              detail ? (
                <a key={y.id} href={"/outfit/" + y.id}>
                  <Photo x={y} />
                </a>
              ) : (
                <button key={y.id} onClick={() => go(y)}>
                  <Photo x={y} />
                </button>
              ),
            )}
          </div>
        </>
      )}
    </>
  );
  return (
    <main className={"studio " + (detail ? "detail" : "")}>
      <aside>{!detail && controls}</aside>
      {x ? (
        <>
          <section className="center">
            <Stage x={x} move={detail ? undefined : move} />
            <div className="bar">
              <button aria-label="Expand" onClick={() => open("Expand")}>
                <Expand />
              </button>
              {!detail && list.length > 1 && (
                <>
                  <button aria-label="Previous look" onClick={() => move(-1)}>
                    <ChevronLeft />
                  </button>
                  {i + 1} / {list.length}
                  <button aria-label="Next look" onClick={() => move(1)}>
                    <ChevronRight />
                  </button>
                </>
              )}
              <Save x={x} />
            </div>
          </section>
          <aside>{info}</aside>
        </>
      ) : (
        <section className="center">
          <h2>No matching looks</h2>
          <p>Unlock a piece or remove a filter.</p>
          <button className="dark" onClick={() => change()}>
            Reset preferences
          </button>
        </section>
      )}
      {!detail && (
        <div className="mobile">
          <h2>{x?.title}</h2>
          <div className="row">
            <button className="dark" onClick={() => open("Customise")}>
              <SlidersHorizontal />
              Customise
            </button>
            {x && (
              <button onClick={() => open("Outfit details")}>
                Outfit details ↗
              </button>
            )}
          </div>
        </div>
      )}
      {sheet && (
        <Modal title={sheet} close={() => open("")}>
          {sheet === "Customise" ? (
            controls
          ) : sheet === "Expand" ? (
            <Stage x={x} />
          ) : (
            info
          )}
        </Modal>
      )}
      {!detail && recent.length > 0 && (
        <details className="recent">
          <summary>Recently viewed</summary>
          <Gallery
            list={looks.filter((y) => recent.includes(y.id) && y !== x)}
          />
        </details>
      )}
    </main>
  );
}
