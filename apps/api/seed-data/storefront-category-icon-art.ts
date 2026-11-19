// Source outlines are rasterized to transparent PNGs by the storefront category seed.
// Category records store only the resulting image path in their existing image field.
export const storefrontCategoryIconArt = {
  decor:
    '<circle cx="12" cy="12" r="2"/><path d="M12 10c-3-7-6-7-6-4 0 2 2 4 4 5-5-3-8-1-6 2 1 2 4 2 6 1-4 5-2 8 1 6 2-1 2-4 1-6 3 5 6 5 7 2 1-2-1-4-4-4 7 1 9-2 6-4-2-2-5 0-7 3 3-6 1-9-2-7-2 1-2 4 0 6Z"/>',
  antique: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5h4"/>',
  mugs: '<path d="M4 7h13v8a5 5 0 0 1-5 5H9a5 5 0 0 1-5-5V7Z"/><path d="M17 9h2a3 3 0 0 1 0 6h-2M7 3v2m4-2v2m4-2v2"/>',
  "self-care":
    '<path d="m12 3 1.7 5.3L19 10l-5.3 1.7L12 17l-1.7-5.3L5 10l5.3-1.7L12 3Zm7 13 .8 2.2L22 19l-2.2.8L19 22l-.8-2.2L16 19l2.2-.8L19 16Z"/>',
  gifts:
    '<rect x="3" y="9" width="18" height="12"/><path d="M3 13h18M12 9v12M3 9V6h18v3M12 6c-4 0-6-1-6-3 0-3 6-2 6 3Zm0 0c4 0 6-1 6-3 0-3-6-2-6 3Z"/>',
  "home-tools": '<path d="m3 10 9-7 9 7v10H3V10Z"/><path d="M9 20v-7h6v7"/>',
  "beauty-products":
    '<path d="M7 3h10l5 7-10 11L2 10l5-7ZM2 10h20M7 3l5 18L17 3"/>',
  "printed-goods":
    '<path d="M4 4h12a4 4 0 0 1 4 4v12H8a4 4 0 0 0-4 0V4Zm0 4H2m2 5H2m2 5H2M8 9h8m-8 4h7"/>',
  antiques:
    '<circle cx="12" cy="12" r="8"/><path d="M12 7v5l3 2M8 2h8m-4 0v2"/>',
  "cleaning-supplies":
    '<path d="M8 8h8l2 13H6L8 8Zm2 0V5h4v3M9 5V3h6M9 13h6m-5 4h4"/>',
  "office-supplies":
    '<rect x="4" y="3" width="16" height="18"/><path d="M8 3v18m4-13h5m-5 4h5m-5 4h4"/>',
  accessories: '<path d="M4 8h16l-1 13H5L4 8Zm4 0V6a4 4 0 0 1 8 0v2"/>',
  "electrical-appliances":
    '<path d="M8 3v6m8-6v6M6 9h12v3a6 6 0 0 1-6 6v3m0-3a6 6 0 0 1-6-6V9Z"/>',
  toys: '<path d="M6 7 4 5m14 2 2-2M8 6l-2-3m12 3 2-3M5 11h14a2 2 0 0 1 2 2v3a5 5 0 0 1-5 5h-1l-2-3h-2l-2 3H8a5 5 0 0 1-5-5v-3a2 2 0 0 1 2-2Zm3 3h.01m2 2h.01m5-2h.01m2 2h.01"/>',
} as const;
