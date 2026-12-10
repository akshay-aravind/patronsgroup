import type { Brand } from "@/content/brands";

/**
 * Typographic wordmark for a brand, set in that brand's own type style.
 * Replace with the approved logo artwork when it is supplied (see README).
 */
export function Wordmark({ brand, className = "", as: Tag = "span" }: { brand: Pick<Brand, "name" | "wordmark">; className?: string; as?: "span" | "h1" | "h2" | "h3" | "p" }) {
  const parts = brand.name.split(" ");
  return (
    <Tag className={`wordmark wordmark--${brand.wordmark} ${className}`} aria-label={brand.name}>
      {brand.wordmark === "grotesk" || brand.wordmark === "display-serif" ? (
        <span aria-hidden>
          {parts[0]}
          {/* Invisible space: the mark reads "PatroPack", but its text (for search engines and copy-paste) stays "Patro Pack". */}
          {parts[1] && <span className="wordmark__gap"> </span>}
          {parts[1] && <em>{parts[1]}</em>}
        </span>
      ) : (
        <span aria-hidden>{brand.name}</span>
      )}
    </Tag>
  );
}
