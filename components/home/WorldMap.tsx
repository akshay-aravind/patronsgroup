import world from "@/content/generated/world.json";
import { outlook } from "@/content/site";

/** Dotted world map with the group's base marked. */
export function WorldMap() {
  const { width: W, height: H, latTop, latBottom, d } = world;
  const x = ((outlook.base.lon + 180) / 360) * W;
  const y = ((latTop - outlook.base.lat) / (latTop - latBottom)) * H;
  return (
    <figure className="world">
      <svg viewBox={`0 0 ${W} ${H}`} role="img" aria-label={`World map marking ${outlook.base.city}, ${outlook.base.country}`}>
        <path d={d} className="world__dots" />
        <g transform={`translate(${x} ${y})`} className="world__pin">
          <circle r="22" className="world__pulse" />
          <circle r="11" className="world__ring" />
          <circle r="4.5" className="world__core" />
        </g>
      </svg>
      <figcaption className="world__caption" style={{ left: `${(x / W) * 100}%`, top: `${(y / H) * 100}%` }}>
        <span className="k">Base</span>
        <span className="v">
          {outlook.base.city}, {outlook.base.country}
        </span>
        <span className="c">
          {outlook.base.lat.toFixed(2)}° N · {outlook.base.lon.toFixed(2)}° E
        </span>
      </figcaption>
    </figure>
  );
}
