import { useCallback, useEffect, useRef, useState } from "react";

const ZOOM_MIN = 0.5;
const ZOOM_MAX = 2.5;

const KONTROL =
  "inline-flex items-center justify-center w-7 h-7 rounded bg-surface/90 backdrop-blur border border-border/60 text-on-surface-variant shadow-sm hover:bg-surface hover:text-on-surface transition-colors duration-state-change";

const RELASI = {
  komisariat: {
    label: "Komisariat",
    sub: "Menampilkan relasi berdasarkan kesamaan komisariat. Klik simpul untuk melihat rantai riwayat.",
  },
  angkatan: {
    label: "Angkatan",
    sub: "Menampilkan relasi berdasarkan tahun angkatan yang sama. Klik simpul untuk melihat rantai riwayat.",
  },
  jenjang: {
    label: "Jenjang",
    sub: "Menampilkan relasi berdasarkan jenjang perkaderan yang sama. Klik simpul untuk melihat rantai riwayat.",
  },
};

function posisiSimpul(i, n) {
  if (n <= 1) return { x: 50, y: 50 };
  const sudut = (2 * Math.PI * i) / n - Math.PI / 2;
  return { x: 50 + 32 * Math.cos(sudut), y: 50 + 28 * Math.sin(sudut) };
}

const BADGE =
  "inline-flex items-center px-gutter-sm py-gutter-xs rounded-full bg-primary/10 text-primary border border-primary/20 font-label text-label-sm";

const CHIP =
  "px-gutter-md py-gutter-xs rounded-md bg-surface/80 backdrop-blur-md border border-surface shadow-sm flex items-center gap-gutter-xs";

export default function Visualisasi({ daftar, onKelola }) {
  const [relasi, setRelasi] = useState("komisariat");
  const [terpilihNim, setTerpilihNim] = useState(null);
  const [pan, setPan] = useState({ x: 0, y: 0 });
  const [zoom, setZoom] = useState(1);
  const [posisiManual, setPosisiManual] = useState({});
  const seret = useRef(null);
  const seretSimpul = useRef(null);
  const blokKlik = useRef(false);
  const stageRef = useRef(null);

  function tangkapPointer(el, e) {
    try {
      el.setPointerCapture(e.pointerId);
    } catch {
      // pointer sudah lepas / event sintetis: drag tetap jalan tanpa capture
    }
  }

  function mulaiGeser(e) {
    if (e.target.closest("button")) return;
    seret.current = { x: e.clientX - pan.x, y: e.clientY - pan.y };
    tangkapPointer(e.currentTarget, e);
  }
  function geserKanvas(e) {
    if (!seret.current) return;
    setPan({ x: e.clientX - seret.current.x, y: e.clientY - seret.current.y });
  }
  function selesaiGeser() {
    seret.current = null;
  }

  const zoomDi = useCallback(
    (clientX, clientY, faktor) => {
      const rect = stageRef.current.getBoundingClientRect();
      const cx = clientX ?? rect.width / 2;
      const cy = clientY ?? rect.height / 2;
      const baru = Math.min(ZOOM_MAX, Math.max(ZOOM_MIN, zoom * faktor));
      if (baru === zoom) return;
      setPan({
        x: cx - ((cx - pan.x) * baru) / zoom,
        y: cy - ((cy - pan.y) * baru) / zoom,
      });
      setZoom(baru);
    },
    [zoom, pan],
  );

  useEffect(() => {
    const el = stageRef.current;
    if (!el) return;
    const onWheel = (e) => {
      e.preventDefault();
      const rect = el.getBoundingClientRect();
      zoomDi(
        e.clientX - rect.left,
        e.clientY - rect.top,
        e.deltaY < 0 ? 1.1 : 1 / 1.1,
      );
    };
    el.addEventListener("wheel", onWheel, { passive: false });
    return () => el.removeEventListener("wheel", onWheel);
  }, [zoomDi]);

  function resetTampilan() {
    setPan({ x: 0, y: 0 });
    setZoom(1);
    setPosisiManual({});
  }

  function mulaiSeretSimpul(e, k, i) {
    blokKlik.current = false;
    seretSimpul.current = {
      nim: k.nim,
      mulaiX: e.clientX,
      mulaiY: e.clientY,
      asal: posisi[i],
      rect: e.currentTarget.parentElement.getBoundingClientRect(),
      geser: false,
    };
    tangkapPointer(e.currentTarget, e);
  }
  function seretSimpulMove(e) {
    const s = seretSimpul.current;
    if (!s) return;
    const dx = e.clientX - s.mulaiX;
    const dy = e.clientY - s.mulaiY;
    if (!s.geser && Math.hypot(dx, dy) < 5) return;
    s.geser = true;
    setPosisiManual((p) => ({
      ...p,
      [s.nim]: {
        x: Math.min(100, Math.max(0, s.asal.x + (dx / s.rect.width) * 100)),
        y: Math.min(100, Math.max(0, s.asal.y + (dy / s.rect.height) * 100)),
      },
    }));
  }
  function selesaiSeretSimpul() {
    blokKlik.current = seretSimpul.current?.geser ?? false;
    seretSimpul.current = null;
  }
  function pilihSimpul(nim) {
    if (blokKlik.current) {
      blokKlik.current = false;
      return;
    }
    setTerpilihNim(nim);
  }

  const terpilih =
    daftar.find((k) => k.nim === terpilihNim) ?? daftar[0] ?? null;
  const nimTerpilih = terpilih?.nim;

  const posisi = daftar.map(
    (k, i) => posisiManual[k.nim] ?? posisiSimpul(i, daftar.length),
  );

  const edges = [];
  for (let i = 0; i < daftar.length; i++) {
    for (let j = i + 1; j < daftar.length; j++) {
      if (daftar[i][relasi] === daftar[j][relasi]) {
        edges.push({ i, j, label: String(daftar[i][relasi]) });
      }
    }
  }

  const tetangga = new Set();
  edges.forEach((e) => {
    if (daftar[e.i].nim === nimTerpilih) tetangga.add(daftar[e.j].nim);
    if (daftar[e.j].nim === nimTerpilih) tetangga.add(daftar[e.i].nim);
  });
  const daftarTetangga = daftar.filter((k) => tetangga.has(k.nim));

  const gayaSimpul = (nim) =>
    nim === nimTerpilih
      ? "bg-surface border-2 border-accent shadow-xl ring-2 ring-accent/30"
      : tetangga.has(nim)
        ? "bg-surface/95 border-2 border-primary/50 shadow-lg"
        : "bg-surface/85 border border-surface shadow-md hover:border-primary/40";

  return (
    <>
      <header className="flex flex-col sm:flex-row sm:items-end justify-between gap-gutter-lg">
        <div className="flex flex-col gap-gutter-xs">
          <h1 className="font-headline text-headline-lg text-on-background tracking-tight">
            Visualisasi Graf
          </h1>
          <p className="font-body text-body-md text-on-surface-variant">
            Peta relasi antar simpul kader dan rantai riwayat perkaderan (linked
            list).
          </p>
        </div>

        <div
          className="flex flex-wrap items-center gap-gutter-sm"
          aria-label="Ringkasan graf"
        >
          <div className={CHIP}>
            <span className="font-label text-label-sm text-on-surface-variant">
              Simpul
            </span>
            <span className="font-mono text-mono-md text-primary tabular-nums">
              {daftar.length}
            </span>
          </div>
          <div className={CHIP}>
            <span className="font-label text-label-sm text-on-surface-variant">
              Relasi Aktif
            </span>
            <span className="font-mono text-mono-md text-on-surface tabular-nums">
              {edges.length}
            </span>
          </div>
        </div>
      </header>

      {daftar.length === 0 ? (
        <div className="rounded-lg bg-surface/80 backdrop-blur-md border border-surface p-section text-center flex flex-col items-center gap-gutter-md shadow-xl">
          <span className="inline-flex items-center justify-center w-12 h-12 rounded-full bg-surface-variant text-on-surface-variant">
            <span
              className="material-symbols-outlined text-headline-lg"
              aria-hidden="true"
            >
              device_hub
            </span>
          </span>
          <div className="flex flex-col gap-gutter-xs">
            <h3 className="font-headline text-title-md text-on-surface">
              Belum ada kader
            </h3>
            <p className="font-body text-body-md text-on-surface-variant">
              Tambahkan kader terlebih dahulu untuk melihat visualisasi graf
              relasi.
            </p>
          </div>
        </div>
      ) : (
        <main className="flex-1 grid grid-cols-1 lg:grid-cols-12 gap-gutter-xl">
          {/* Kanvas Graf Relasi Kader */}
          <section
            aria-labelledby="graph-canvas-heading"
            className="lg:col-span-8 h-full"
          >
            <article className="h-full rounded-lg bg-surface/80 backdrop-blur-md border border-surface p-gutter-xl shadow-xl flex flex-col gap-gutter-lg">
              <header className="flex flex-col sm:flex-row sm:items-center justify-between gap-gutter-md">
                <div className="flex flex-col gap-gutter-xs">
                  <h2
                    id="graph-canvas-heading"
                    className="font-headline text-headline-md text-on-surface"
                  >
                    Graf Relasi Kader
                  </h2>
                  <p className="font-body text-body-md text-on-surface-variant">
                    {RELASI[relasi].sub}
                  </p>
                </div>

                <div
                  role="group"
                  aria-label="Filter relasi graf"
                  className="inline-flex flex-wrap items-center gap-gutter-xs bg-surface-variant/80 p-gutter-xs rounded-md border border-border/50"
                >
                  {Object.entries(RELASI).map(([id, r]) => (
                    <button
                      key={id}
                      type="button"
                      onClick={() => setRelasi(id)}
                      aria-pressed={relasi === id}
                      className={`px-gutter-sm py-gutter-xs rounded font-label text-label-sm transition-colors duration-state-change ${
                        relasi === id
                          ? "bg-accent text-on-accent shadow-sm"
                          : "text-on-surface-variant hover:bg-surface hover:text-on-surface"
                      }`}
                    >
                      {r.label}
                    </button>
                  ))}
                </div>
              </header>

              {/* Stage Graf Desktop/Tablet (>= sm) */}
              <div
                ref={stageRef}
                className="hidden sm:block relative w-full flex-1 min-h-96 rounded-md bg-surface-variant/50 border border-border/50 overflow-hidden cursor-grab active:cursor-grabbing touch-none select-none"
                onPointerDown={mulaiGeser}
                onPointerMove={geserKanvas}
                onPointerUp={selesaiGeser}
                onPointerCancel={selesaiGeser}
              >
                <svg
                  viewBox="0 0 640 384"
                  preserveAspectRatio="none"
                  className="absolute inset-0 w-full h-full pointer-events-none"
                  style={{
                    transform: `translate(${pan.x}px, ${pan.y}px) scale(${zoom})`,
                    transformOrigin: "0 0",
                  }}
                  aria-hidden="true"
                >
                  {edges.map((e) => {
                    const p1 = posisi[e.i];
                    const p2 = posisi[e.j];
                    const x1 = (p1.x / 100) * 640;
                    const y1 = (p1.y / 100) * 384;
                    const x2 = (p2.x / 100) * 640;
                    const y2 = (p2.y / 100) * 384;
                    const mx = (x1 + x2) / 2;
                    const my = (y1 + y2) / 2;
                    const nyala =
                      daftar[e.i].nim === nimTerpilih ||
                      daftar[e.j].nim === nimTerpilih;
                    const warna = nyala ? "#C026D3" : "#581C87";
                    const lebar = Math.max(48, e.label.length * 7 + 16);
                    return (
                      <g key={`${daftar[e.i].nim}-${daftar[e.j].nim}`}>
                        <line
                          x1={x1}
                          y1={y1}
                          x2={x2}
                          y2={y2}
                          stroke={warna}
                          strokeOpacity={nyala ? 0.85 : 0.28}
                          strokeWidth={nyala ? 3 : 2}
                          strokeLinecap="round"
                        />
                        <rect
                          x={mx - lebar / 2}
                          y={my - 11}
                          width={lebar}
                          height={22}
                          rx={11}
                          fill="#FFFFFF"
                          fillOpacity={0.92}
                          stroke={warna}
                          strokeOpacity={0.35}
                        />
                        <text
                          x={mx}
                          y={my + 4}
                          textAnchor="middle"
                          fontFamily="Fira Code, monospace"
                          fontSize={11}
                          fill="#1E1B4B"
                        >
                          {e.label}
                        </text>
                      </g>
                    );
                  })}
                </svg>

                <div
                  className="relative w-full h-full"
                  style={{
                    transform: `translate(${pan.x}px, ${pan.y}px) scale(${zoom})`,
                    transformOrigin: "0 0",
                  }}
                >
                  {daftar.map((k, i) => (
                    <button
                      key={k.nim}
                      type="button"
                      onClick={() => pilihSimpul(k.nim)}
                      onPointerDown={(e) => mulaiSeretSimpul(e, k, i)}
                      onPointerMove={seretSimpulMove}
                      onPointerUp={selesaiSeretSimpul}
                      onPointerCancel={selesaiSeretSimpul}
                      style={{
                        left: `${posisi[i].x}%`,
                        top: `${posisi[i].y}%`,
                        transform: "translate(-50%, -50%)",
                      }}
                      className={`absolute w-40 rounded-md p-gutter-sm text-left backdrop-blur-md cursor-grab active:cursor-grabbing transition-colors duration-state-change focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring ${gayaSimpul(k.nim)}`}
                    >
                      <div className="flex items-center justify-between gap-gutter-xs">
                        <span className="font-mono text-mono-sm text-primary tabular-nums truncate">
                          {k.komisariat}
                        </span>
                        <span className="shrink-0 px-gutter-xs py-gutter-xs rounded-full bg-primary/10 text-primary font-label text-label-sm">
                          {k.jenjang}
                        </span>
                      </div>
                      <p className="font-title text-title-md text-on-surface mt-gutter-xs truncate">
                        {k.nama}
                      </p>
                      <p className="font-mono text-mono-sm text-on-surface-variant tabular-nums">
                        {k.angkatan} · {k.riwayat.length} node
                      </p>
                    </button>
                  ))}
                </div>

                {/* Kontrol tampilan kanvas */}
                <div className="absolute top-gutter-sm right-gutter-sm z-10 flex items-center gap-gutter-xs">
                  <button
                    type="button"
                    onClick={() => zoomDi(null, null, 1 / 1.1)}
                    aria-label="Perkecil"
                    className={KONTROL}
                  >
                    <span
                      className="material-symbols-outlined text-body-md"
                      aria-hidden="true"
                    >
                      remove
                    </span>
                  </button>
                  <span
                    className="min-w-[42px] text-center font-mono text-mono-sm text-on-surface-variant tabular-nums"
                    aria-live="polite"
                  >
                    {Math.round(zoom * 100)}%
                  </span>
                  <button
                    type="button"
                    onClick={() => zoomDi(null, null, 1.1)}
                    aria-label="Perbesar"
                    className={KONTROL}
                  >
                    <span
                      className="material-symbols-outlined text-body-md"
                      aria-hidden="true"
                    >
                      add
                    </span>
                  </button>
                  <button
                    type="button"
                    onClick={resetTampilan}
                    aria-label="Reset posisi dan zoom"
                    className={KONTROL}
                  >
                    <span
                      className="material-symbols-outlined text-body-md"
                      aria-hidden="true"
                    >
                      center_focus_strong
                    </span>
                  </button>
                </div>
              </div>

              {/* Daftar Simpul Mobile (< sm) */}
              <div className="flex flex-col gap-gutter-sm sm:hidden">
                {daftar.map((k) => (
                  <button
                    key={k.nim}
                    type="button"
                    onClick={() => setTerpilihNim(k.nim)}
                    className={`w-full rounded-md p-gutter-md text-left flex items-center justify-between gap-gutter-sm transition-colors duration-state-change ${gayaSimpul(k.nim)}`}
                  >
                    <div className="flex flex-col gap-gutter-xs">
                      <span className="font-title text-title-md text-on-surface">
                        {k.nama}
                      </span>
                      <span className="font-mono text-mono-sm text-on-surface-variant tabular-nums">
                        {k.nim} · {k.komisariat} · {k.angkatan}
                      </span>
                    </div>
                    <span className={BADGE}>{k.jenjang}</span>
                  </button>
                ))}
              </div>

              {/* Legenda Ringkas */}
              <footer className="flex flex-wrap items-center justify-between gap-gutter-md pt-gutter-sm border-t border-border/40">
                <div className="flex flex-wrap items-center gap-gutter-lg">
                  <div className="flex items-center gap-gutter-xs">
                    <span className="w-3 h-3 rounded-full bg-accent inline-block"></span>
                    <span className="font-label text-label-sm text-on-surface-variant">
                      Simpul Terpilih
                    </span>
                  </div>
                  <div className="flex items-center gap-gutter-xs">
                    <span className="w-3 h-3 rounded-full bg-primary inline-block"></span>
                    <span className="font-label text-label-sm text-on-surface-variant">
                      Terhubung
                    </span>
                  </div>
                  <div className="flex items-center gap-gutter-xs">
                    <span className="w-4 h-0.5 bg-primary/40 inline-block"></span>
                    <span className="font-label text-label-sm text-on-surface-variant">
                      Garis Relasi
                    </span>
                  </div>
                </div>
                <span className="font-mono text-mono-sm text-on-surface-variant">
                  Geser kanvas atau simpul · scroll untuk zoom · klik simpul
                  untuk inspeksi
                </span>
              </footer>
            </article>
          </section>

          {/* Panel Detail Simpul & Linked List Riwayat */}
          <aside
            aria-labelledby="inspector-heading"
            className="lg:col-span-4 flex flex-col gap-gutter-lg"
          >
            <article className="rounded-lg bg-surface/80 backdrop-blur-md border border-surface p-gutter-xl shadow-xl flex flex-col gap-gutter-lg">
              <header className="flex items-start justify-between gap-gutter-sm">
                <div className="flex flex-col gap-gutter-xs">
                  <span className="font-label text-label-sm text-on-surface-variant uppercase tracking-wider">
                    Inspektor Simpul
                  </span>
                  <h2
                    id="inspector-heading"
                    className="font-headline text-headline-md text-on-surface"
                  >
                    {terpilih.nama}
                  </h2>
                  <p className="font-mono text-mono-sm text-on-surface-variant tabular-nums">
                    {terpilih.nim} · {terpilih.komisariat} · {terpilih.angkatan}
                  </p>
                </div>
                <span className={BADGE}>{terpilih.jenjang}</span>
              </header>

              {/* Koneksi Terhubung */}
              <div className="flex flex-col gap-gutter-xs">
                <span className="font-label text-label-sm text-on-surface">
                  Terhubung Dengan
                </span>
                <div className="flex flex-wrap gap-gutter-xs">
                  {daftarTetangga.length === 0 ? (
                    <span className="font-body text-body-md text-on-surface-variant">
                      Tidak ada relasi pada filter ini
                    </span>
                  ) : (
                    daftarTetangga.map((n) => (
                      <button
                        key={n.nim}
                        type="button"
                        onClick={() => setTerpilihNim(n.nim)}
                        className="px-gutter-sm py-gutter-xs rounded-full bg-primary/10 text-primary border border-primary/20 font-label text-label-sm hover:bg-primary hover:text-on-primary transition-colors duration-state-change"
                      >
                        {n.nama} ({n.komisariat})
                      </button>
                    ))
                  )}
                </div>
              </div>

              {/* Rantai Riwayat Perkaderan (Linked List) */}
              <div className="flex flex-col gap-gutter-sm pt-gutter-md border-t border-border/40">
                <div className="flex items-center justify-between gap-gutter-sm">
                  <span className="font-label text-label-sm text-on-surface">
                    Rantai Riwayat (Linked List)
                  </span>
                  <span className="font-mono text-mono-sm text-primary tabular-nums">
                    {terpilih.riwayat.length} node
                  </span>
                </div>

                <div className="flex flex-col gap-gutter-xs">
                  <div className="inline-flex items-center gap-gutter-xs self-start">
                    <span className="px-gutter-sm py-gutter-xs rounded bg-primary text-on-primary font-mono text-mono-sm">
                      HEAD
                    </span>
                  </div>
                  {terpilih.riwayat.length === 0 ? (
                    <div className="pl-gutter-md py-gutter-xs border-l-2 border-border/60 font-body text-body-md text-on-surface-variant">
                      Belum ada riwayat perkaderan
                    </div>
                  ) : (
                    terpilih.riwayat.map((r) => (
                      <div
                        key={r.kegiatan}
                        className="pl-gutter-md border-l-2 border-accent/60 py-gutter-xs"
                      >
                        <div className="rounded-md bg-surface-variant/80 border border-border/60 p-gutter-sm flex flex-col gap-gutter-xs">
                          <span className="font-label text-label-lg text-on-surface">
                            {r.kegiatan}
                          </span>
                          <span className="font-mono text-mono-sm text-on-surface-variant tabular-nums">
                            {r.tahun}
                            {r.ket ? ` · ${r.ket}` : ""}
                          </span>
                        </div>
                      </div>
                    ))
                  )}
                  <div className="inline-flex items-center gap-gutter-xs self-start">
                    <span className="px-gutter-sm py-gutter-xs rounded bg-surface-variant text-on-surface-variant border border-border/70 font-mono text-mono-sm">
                      NULL
                    </span>
                  </div>
                </div>
              </div>

              <footer className="pt-gutter-sm border-t border-border/40 flex items-center justify-end">
                <button
                  type="button"
                  onClick={() => onKelola(terpilih.nim)}
                  className="inline-flex items-center gap-gutter-xs px-gutter-md py-gutter-xs rounded bg-secondary text-on-secondary border border-border/70 font-label text-label-sm hover:bg-surface-variant"
                >
                  Kelola di Data Kader
                  <span
                    className="material-symbols-outlined text-body-md"
                    aria-hidden="true"
                  >
                    arrow_forward
                  </span>
                </button>
              </footer>
            </article>
          </aside>
        </main>
      )}
    </>
  );
}
