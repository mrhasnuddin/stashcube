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

export function SkillCardSkeleton() {
  return (
    <article className="skill-card" aria-hidden="true">
      <i className="c" />
      <i className="c" />
      <i className="c" />
      <i className="c" />
      <div className="skill-card-thumb">
        <span className="skel skel-fill" />
      </div>
      <div className="skill-card-body">
        <div className="skill-card-top">
          <span className="skel skel-line skel-line-md" style={{ width: "54%" }} />
          <span className="skel skel-line skel-line-sm" style={{ width: "26%" }} />
        </div>
        <span className="skel skel-line" style={{ width: "92%", marginTop: 4 }} />
        <span className="skel skel-line" style={{ width: "70%" }} />
      </div>
      <div className="skill-card-foot">
        <span className="skel skel-line skel-line-sm" style={{ width: "66%" }} />
        <span className="skel skel-line" style={{ width: 46, height: 20 }} />
      </div>
    </article>
  );
}

export function PackCardSkeleton() {
  return (
    <article className="pack-card" aria-hidden="true">
      <i className="c" />
      <i className="c" />
      <i className="c" />
      <i className="c" />
      <div className="pack-head">
        <div className="pack-meta">
          <span className="skel skel-line skel-line-sm" style={{ width: 120 }} />
          <span className="skel skel-line" style={{ width: 58, height: 18 }} />
        </div>
        <span className="skel skel-line skel-line-lg" style={{ width: "62%", marginTop: 10 }} />
        <span className="skel skel-line" style={{ width: "90%", marginTop: 10 }} />
        <span className="skel skel-line" style={{ width: "68%", marginTop: 6 }} />
      </div>
      <div className="pack-manifest">
        <span className="skel skel-line skel-line-sm" style={{ width: 110 }} />
        {[0, 1, 2].map((n) => (
          <div key={n} className="skel-pack-row">
            <span className="skel" style={{ width: 40, height: 26 }} />
            <span>
              <span className="skel skel-line" style={{ width: "44%" }} />
              <span className="skel skel-line skel-line-sm" style={{ width: "82%", marginTop: 4 }} />
            </span>
          </div>
        ))}
      </div>
      <div className="pack-install">
        <span className="skel skel-line" style={{ width: "100%", height: 38 }} />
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
        <span className="skel skel-line skel-line-sm" style={{ width: 88 }} />
        <span className="skel skel-line skel-line-lg" style={{ width: 260, marginTop: 12 }} />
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
          <span className="skel skel-line skel-line-sm" style={{ width: 150 }} />
          <span className="skel skel-line skel-line-lg" style={{ width: "68%", marginTop: 14 }} />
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
        <span className="skel skel-line skel-line-sm" style={{ width: 96 }} />
        <span className="skel skel-line skel-line-lg" style={{ width: 240, marginTop: 12 }} />
        <span className="skel skel-line" style={{ width: "min(520px, 100%)", marginTop: 12 }} />
      </div>
      <div className="filter-nav capsule-style" aria-hidden="true">
        {[128, 114, 142, 134, 122].map((w, i) => (
          <span key={i} className="skel skel-pill" style={{ width: w }} />
        ))}
      </div>
      <div className="pack-grid">
        {Array.from({ length: 4 }).map((_, i) => (
          <PackCardSkeleton key={i} />
        ))}
      </div>
    </div>
  );
}
