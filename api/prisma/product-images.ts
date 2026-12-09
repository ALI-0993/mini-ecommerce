// Unsplash photo IDs (free under the Unsplash License), keyed by product slug
export const UNSPLASH_PHOTOS: Record<string, string> = {
  'aurora-wireless-headphones': 'photo-1737291937135-3a0fcb5e0c44',
  'pulse-true-wireless-earbuds': 'photo-1722448113450-f6860b7fbfe5',
  'echo-mini-bluetooth-speaker': 'photo-1511499271651-073325718d90',
  'studio-monitor-earphones': 'photo-1515010137531-66995c7f40e6',
  'orbit-smartwatch': 'photo-1722153105551-cfea928e80de',
  'stride-fitness-band': 'photo-1557935728-e6d1eaabe558',
  'lumen-smart-ring': 'photo-1758577515333-e71b713059f1',
  'classic-leather-watch-strap': 'photo-1524805444758-089113d48a6d',
  'nordic-ceramic-mug-set': 'photo-1542556398-95fb5b9f9b48',
  'halo-desk-lamp': 'photo-1510074468346-504b4d8a8630',
  'linen-throw-blanket': 'photo-1531877025030-f7696a50770f',
  'aroma-diffuser': 'photo-1766984702326-1340e8dd38f0',
  'transit-everyday-backpack': 'photo-1655303219938-3a771279c801',
  'weekender-duffel-bag': 'photo-1448582649076-3981753123b5',
  'minimal-laptop-sleeve': 'photo-1675668409598-1d32f37a8104',
  'canvas-tote-bag': 'photo-1548863227-3af567fc3b27',
  'slim-rfid-wallet': 'photo-1579014134953-1580d7f123f3',
  'polarized-sunglasses': 'photo-1504205018232-cc789a59df70',
  'magsafe-phone-stand': 'photo-1698314440355-eaf5ff14899c',
  'travel-cable-organizer': 'photo-1634839763563-97d93f8131c6',
};
export const unsplash = (id: string) =>
  `https://images.unsplash.com/${id}?auto=format&fit=crop&w=800&h=800&q=80`;
