import Link from "next/link";
import type { ItemView } from "@/lib/content";
import { plural } from "@/lib/plural";
import { LazyThumb } from "./LazyThumb";
import { NewBadge } from "./NewBadge";
import { PixelArrow, PixelPlaceholder, PopCube } from "./pixel";

const hostOf = (url: string) => new URL(url).hostname.replace(/^www\./, "");

export function ItemTile({ item, priority = false }: { item: ItemView; priority?: boolean }) {
  return (
    <div className="cell">
      <span className="pop">
        <PopCube />
      </span>
      <Link className="tile" href={`/item/${item.slug}`}>
        <i className="c" />
        <i className="c" />
        <i className="c" />
        <i className="c" />
        <div className="thumb">
          {item.thumbnail ? (
            <LazyThumb src={item.thumbnail} fill sizes="(max-width: 820px) 100vw, 280px" priority={priority} className="thumb-img" />
          ) : (
            <PixelPlaceholder seed={item.slug} />
          )}
          {item.comingSoon || item.newSince || item.home ? (
            <span className="thumb-badges">
              {item.comingSoon ? <span className="badge soon">COMING SOON</span> : null}
              <NewBadge since={item.newSince} />
              {item.home ? <span className="badge out home">{item.home.name}</span> : null}
            </span>
          ) : null}
        </div>
        <div className="cap">
          <span>
            {item.title}
            <small>{hostOf(item.url)}</small>
          </span>
          <PixelArrow />
        </div>
      </Link>
    </div>
  );
}

/** compact: no description, for the category grid on the home page. */
export function CategoryTile({
  slug,
  name,
  group,
  description,
  count,
  variant = "full",
}: {
  slug: string;
  name: string;
  group: string;
  description: string;
  count: number;
  variant?: "full" | "compact";
}) {
  const compact = variant === "compact";
  return (
    <div className="cell">
      <span className="pop">
        <PopCube />
      </span>
      <Link className={compact ? "tile cat compact" : "tile cat"} href={`/c/${slug}`}>
        <i className="c" />
        <i className="c" />
        <i className="c" />
        <i className="c" />
        <div className="cat-body">
          <span className="label">{group}</span>
          <h3 className="card-title">{name}</h3>
          {compact ? null : <p>{description}</p>}
        </div>
        <div className="cap">
          <span className="mono-count">{plural(count, "link")}</span>
          <PixelArrow />
        </div>
      </Link>
    </div>
  );
}
