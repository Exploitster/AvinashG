/* Live products - things a visitor can actually open and use.
   Logos are loaded from each site's own favicon at view time, because this
   build environment cannot reach them; a wordmark shows if that fails. */
export var SITES = [
  {
    id: "tragenie",
    name: "Tragenie",
    url: "https://tragenie.lovable.app",
    logo: "images/logos/tragenie.webp",
    kind: "Travel product",
    blurb: "Travel discovery that pulls trustworthy signal out of Instagram, Reddit and Google Reviews.",
    related: "#/lab"
  },
  {
    id: "noshhouse",
    name: "Nosh House",
    url: "https://noshhouse.lovable.app",
    logo: "images/logos/nosh-house.webp",
    kind: "Cafe I founded",
    blurb: "The digital front of the cafe: menu, QR ordering and the loyalty loop behind it.",
    related: "#/work/nosh-house"
  },
  {
    id: "blankstore",
    name: "BlankStore",
    url: "https://blankstore.lovable.app",
    logo: "images/logos/blankstore.webp",
    kind: "Dropshipping brand",
    blurb: "A dropshipping storefront built end to end: brand, catalogue, checkout and fulfilment.",
    related: null
  }
];

export function siteById(id) {
  for (var i = 0; i < SITES.length; i++) if (SITES[i].id === id) return SITES[i];
  return null;
}
