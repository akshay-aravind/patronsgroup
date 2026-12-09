// Source images per brand, six each. Art direction: calm, neutral, object-led photography
// (materials, products, places) so the globe reads as one curated set; people only where
// the garment is the product.
//   • entry 0 is the hero (focused card in the universe, brand page hero)
//   • `globe` marks the four photos on the globe: two "wide" tiles and two "tall" tiles
//   • every entry appears on the brand page
// `unsplash` ids were checked visually on contact sheets before being added.

export const manifest = {
  "patro-pack": [
    { unsplash: "1595246007497-15e0ed4b8d96", globe: "wide", alt: "Two plain kraft boxes on a warm beige background" },
    { unsplash: "1648587456176-4969b0124b12", globe: "wide", alt: "Kraft take-away box, cups and wooden cutlery" },
    { unsplash: "1695245503558-5cdb37f49092", globe: "tall", alt: "Kraft stand-up pouch with a zip seal" },
    { unsplash: "1575833947349-69324d765146", globe: "tall", alt: "Kraft take-away carton with a wire handle" },
    { unsplash: "1782405183431-893f08e24b1a", alt: "Open corrugated shipping carton" },
    { unsplash: "1633414654227-2b5ea828b3ef", alt: "Kraft paper carrier bag on marble" },
  ],
  "patro-build": [
    { unsplash: "1608783424912-392157b94f59", globe: "wide", alt: "Tower crane against a pale sky" },
    { unsplash: "1629608564457-5d74829a9e14", globe: "wide", alt: "Stacked clay bricks" },
    { unsplash: "1517011453931-c30f571a4fab", globe: "tall", alt: "Crane lifting a precast concrete panel" },
    { unsplash: "1549791084-5f78368b208b", globe: "tall", alt: "Concrete building against a blue sky" },
    { unsplash: "1759874036296-408f47302a69", alt: "Structural steel beams" },
    { unsplash: "1780362508232-606e0b8fffa4", alt: "Board-formed concrete ceiling with deep coffers" },
  ],
  "patro-forms": [
    { unsplash: "1542058186993-286fdce0b580", globe: "wide", alt: "Row of white shirts hanging by a window" },
    { unsplash: "1693901257178-b5fcb8f036a8", globe: "wide", alt: "White garments on a rail" },
    { unsplash: "1662309376159-b95fb193d96b", globe: "tall", alt: "Hard hats and high-visibility vests on hooks" },
    { unsplash: "1633655442330-0b44ca0cce9b", globe: "tall", alt: "Suiting fabric swatches" },
    { unsplash: "1759521296047-89338c8e083d", alt: "Chef in a white uniform and toque" },
    { unsplash: "1502217625004-89c03571bcca", alt: "Sewing machine needle and presser foot" },
  ],
  stockeom: [
    { unsplash: "1554757387-fa0367573d09", globe: "wide", alt: "Two open spiral-bound notebooks" },
    { unsplash: "1516409590654-e8d51fc2d25c", globe: "wide", alt: "Edge of a stack of copier paper" },
    { unsplash: "1596983487641-a97ae9d69bc7", globe: "tall", alt: "Sharpened black pencil on black and white" },
    { unsplash: "1642543492366-a92039433543", globe: "tall", alt: "Notebooks and a pen on a desk in window light" },
    { unsplash: "1470790376778-a9fbc86d70e2", alt: "Loose sheets of paper" },
    { unsplash: "1513077202514-c511b41bd4c7", alt: "Pencils, clips and paper samples on white" },
  ],
  inoorah: [
    { unsplash: "1762605135376-ae5af70a5628", globe: "tall", alt: "Two women in tailored abayas beneath an arch" },
    { unsplash: "1686175600613-2093947b8639", globe: "wide", alt: "Folds of black satin" },
    { unsplash: "1772474578035-bebcd90b355d", globe: "tall", alt: "Pearl and bead embellishment on a black abaya" },
    { unsplash: "1682195721373-93bf6c181938", globe: "wide", alt: "Silhouette in a veil at sunset" },
    { unsplash: "1762605135012-56a59a059e60", alt: "Camel abaya on a sunlit staircase" },
    { unsplash: "1762605135326-5c4bcc5ef006", alt: "Navy abaya over a beige dress in a courtyard" },
  ],
  "propannet": [
    { unsplash: "1713078044558-cdb22828cf07", globe: "wide", alt: "Container ship crossing open water, seen from above" },
    { unsplash: "1769355104335-acef3aa4c9b6", globe: "wide", alt: "Cartons and packing supplies in a clean warehouse" },
    { unsplash: "1565793298595-6a879b1d9492", globe: "tall", alt: "Rows of trailers at a logistics depot, seen from above" },
    { unsplash: "1782948603191-065fb15e2e8e", globe: "tall", alt: "Long aisle of high-bay warehouse racking" },
    { unsplash: "1778830355021-7ce744ea3755", alt: "Stacks of wooden pallets" },
    { unsplash: "1710141530542-f792450e736e", alt: "Bagged goods stacked in a warehouse" },
  ],
  kashmirah: [
    { unsplash: "1629200468327-78bdb7e47c85", globe: "tall", alt: "Embroidered cream kaftan in a covered souk" },
    { unsplash: "1680034976848-d9fe95466aba", globe: "wide", alt: "Hand embroidery on natural linen" },
    { unsplash: "1549140600-78c9b8275e9d", globe: "tall", alt: "Arched terracotta colonnade" },
    { unsplash: "1757382603782-839864de55d7", globe: "wide", alt: "Soft folds of natural linen" },
    { unsplash: "1780601247035-e34a7b06d35b", alt: "Traditional white jelabiya in a doorway" },
    { unsplash: "1767469697171-9fca107a9458", alt: "Kaftan with an embroidered neckline" },
  ],
};

export const BRAND_ORDER = ["patro-pack", "patro-build", "patro-forms", "stockeom", "inoorah", "propannet", "kashmirah"];
