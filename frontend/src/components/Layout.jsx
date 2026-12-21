const NAV = [
  { id: "dashboard", label: "Dashboard", icon: "dashboard" },
  { id: "data", label: "Data Kader", icon: "group" },
  { id: "komisariat", label: "Komisariat", icon: "apartment" },
  { id: "visualisasi", label: "Visualisasi", icon: "device_hub" },
];

function Brand() {
  return (
    <>
      <span className="inline-flex items-center justify-center w-9 h-9 rounded-md bg-accent/15 border border-accent/40 text-accent">
        <span className="material-symbols-outlined text-headline-md" aria-hidden="true">hub</span>
      </span>
      <div className="flex flex-col">
        <span className="font-headline text-title-md text-on-background tracking-tight">KADERBASE</span>
        <span className="font-label text-label-sm text-on-surface-variant">Manajemen Kader</span>
      </div>
    </>
  );
}

export default function Layout({ view, onNavigate, komisariat, children }) {
  return (
    <div className="min-h-screen w-full flex flex-col lg:flex-row">
      {/* Header Navigasi Mobile (< lg) */}
      <header className="lg:hidden w-full bg-surface/85 backdrop-blur-md border-b border-surface px-gutter-lg py-gutter-md flex flex-wrap items-center justify-between gap-gutter-sm">
        <div className="flex items-center gap-gutter-sm">
          <Brand />
        </div>
        <nav aria-label="Navigasi utama mobile" className="flex flex-wrap items-center gap-gutter-xs">
          {NAV.map((n) => (
            <button
              key={n.id}
              type="button"
              onClick={() => onNavigate(n.id)}
              aria-current={view === n.id ? "page" : undefined}
              className={`inline-flex items-center gap-gutter-xs px-gutter-sm py-gutter-xs rounded font-label text-label-sm ${
                view === n.id
                  ? "bg-accent text-on-accent shadow-sm"
                  : "bg-secondary text-on-secondary hover:bg-surface-variant"
              }`}
            >
              <span className="material-symbols-outlined text-body-md" aria-hidden="true">{n.icon}</span>
              <span>{n.label}</span>
            </button>
          ))}
        </nav>
      </header>

      {/* Sidebar Navigasi Desktop (>= lg) */}
      <aside className="hidden lg:flex lg:flex-col lg:w-64 lg:shrink-0 min-h-screen bg-surface/85 backdrop-blur-md border-r border-surface p-gutter-xl justify-between gap-gutter-xl">
        <div className="flex flex-col gap-gutter-xl">
          <div className="flex items-center gap-gutter-sm">
            <Brand />
          </div>

          <nav aria-label="Navigasi utama" className="flex flex-col gap-gutter-xs">
            {NAV.map((n) => (
              <button
                key={n.id}
                type="button"
                onClick={() => onNavigate(n.id)}
                aria-current={view === n.id ? "page" : undefined}
                className={`flex items-center gap-gutter-md px-gutter-md py-gutter-sm rounded font-label text-label-lg transition-colors duration-state-change ${
                  view === n.id
                    ? "bg-accent text-on-accent shadow-md"
                    : "text-on-surface-variant hover:bg-surface-variant hover:text-on-surface"
                }`}
              >
                <span className="material-symbols-outlined text-title-md" aria-hidden="true">{n.icon}</span>
                <span>{n.label}</span>
              </button>
            ))}
          </nav>
        </div>

        <div className="rounded-md bg-surface-variant/80 border border-border/50 p-gutter-md flex flex-col gap-gutter-xs">
          <span className="font-label text-label-sm text-on-surface">Organisasi Aktif</span>
          <span className="font-body text-body-md text-on-surface-variant">{komisariat} Komisariat Terdaftar</span>
        </div>
      </aside>

      <div className="flex-1 min-w-0 w-full max-w-6xl mx-auto px-gutter-lg sm:px-page-margin py-section flex flex-col gap-gutter-xl">
        {children}
      </div>
    </div>
  );
}
