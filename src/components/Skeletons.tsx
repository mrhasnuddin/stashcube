export function TileSkeleton() {
  return (
    <div className="cell" aria-hidden="true">
      <div className="tile skel-card">
        <i className="c" />
        <i className="c" />
        <i className="c" />
        <i className="c" />
        <div className="thumb">
          <span className="skel skel-fill" />
        </div>
        <div className="cap">
          <span style={{ flex: 1, minWidth: 0 }}>
            <span className="skel skel-line" style={{ width: "62%" }} />
            <span className="skel skel-line skel-line-sm" style={{ width: "42%", marginTop: 6 }} />
          </span>
        </div>
      </div>
    </div>
  );
}

export function ListRowSkeleton() {
  return (
    <li className="skel-list-row" aria-hidden="true">
      <span className="skel" style={{ width: 44, height: 44 }} />
      <span>
        <span className="skel skel-line" style={{ width: "68%" }} />
        <span className="skel skel-line skel-line-sm" style={{ width: "45%", marginTop: 6 }} />
      </span>
      <span className="skel skel-line" style={{ width: "86%" }} />
      <span className="skel skel-line skel-line-sm" style={{ width: 64 }} />
    </li>
  );
}

export function PackCardSkeleton() {
  return (
    <article className="card bundle-card" aria-hidden="true">
      <i className="c" />
      <i className="c" />
      <i className="c" />
      <i className="c" />
      <div className="card-cover">
        <span className="skel skel-fill" />
      </div>
      <div className="card-body">
        <span className="skel skel-line" style={{ width: "92%" }} />
        <span className="skel skel-line" style={{ width: "70%" }} />
      </div>
      <div className="card-foot">
        <span className="skel skel-line skel-line-sm" style={{ width: 96 }} />
        <span className="skel skel-line skel-line-sm" style={{ width: 120 }} />
      </div>
    </article>
  );
}

export function CategoryPageSkeleton() {
  return (
    <div aria-busy="true" aria-label="Loading page">
      <div className="crumb">
        <span className="skel skel-line skel-line-sm" style={{ width: 160 }} />
      </div>
      <div className="page-head">
        <span className="skel skel-line skel-line-lg" style={{ width: 260 }} />
        <span className="skel skel-line" style={{ width: "min(480px, 100%)", marginTop: 12 }} />
      </div>
      <div className="filter-nav capsule-style" aria-hidden="true">
        {[68, 118, 96, 112, 88].map((w, i) => (
          <span key={i} className="skel skel-pill" style={{ width: w }} />
        ))}
      </div>
      <div className="grid">
        {Array.from({ length: 8 }).map((_, i) => (
          <TileSkeleton key={i} />
        ))}
      </div>
    </div>
  );
}

export function ItemDetailSkeleton() {
  return (
    <div aria-busy="true" aria-label="Loading item details">
      <div className="crumb">
        <span className="skel skel-line skel-line-sm" style={{ width: 210 }} />
      </div>
      <div className="item-grid">
        <div>
          <span className="skel skel-line skel-line-lg" style={{ width: "68%" }} />
          <span className="skel skel-line" style={{ width: "92%", marginTop: 16 }} />
          <span className="skel skel-line" style={{ width: "74%", marginTop: 8 }} />
          <span className="skel skel-line skel-line-sm" style={{ width: 180, marginTop: 16 }} />
          <div className="row" style={{ marginTop: "var(--primitive-spacing-6)" }}>
            <span className="skel skel-btn" />
            <span className="skel skel-btn" />
          </div>
          <div className="item-tags" style={{ marginTop: "var(--primitive-spacing-6)" }}>
            {[72, 86, 64, 92].map((w, i) => (
              <span key={i} className="skel skel-pill" style={{ width: w }} />
            ))}
          </div>
        </div>
        <div className="item-preview">
          <span className="skel skel-fill" />
        </div>
      </div>
    </div>
  );
}

export function PacksPageSkeleton() {
  return (
    <div aria-busy="true" aria-label="Loading starter packs">
      <div className="crumb">
        <span className="skel skel-line skel-line-sm" style={{ width: 140 }} />
      </div>
      <div className="page-head">
        <span className="skel skel-line skel-line-lg" style={{ width: 240 }} />
        <span className="skel skel-line" style={{ width: "min(520px, 100%)", marginTop: 12 }} />
      </div>
      <div className="filter-nav capsule-style" aria-hidden="true">
        {[72, 158, 190, 168].map((w, i) => (
          <span key={i} className="skel skel-pill" style={{ width: w }} />
        ))}
      </div>
      <div className="bundle-grid">
        {Array.from({ length: 3 }).map((_, i) => (
          <PackCardSkeleton key={i} />
        ))}
      </div>
    </div>
  );
}
