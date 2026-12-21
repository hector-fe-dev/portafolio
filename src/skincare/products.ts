// Ferna is an invented skincare brand. Products, prices and claims are fictional and nothing is for sale.
export type Shape = 'pump' | 'dropper' | 'tube' | 'jar' | 'bottle';
export type Category = 'cleanse' | 'treat' | 'moisturise' | 'protect';
export type Skin = 'dry' | 'oily' | 'combination' | 'normal' | 'sensitive';
export type Concern = 'dryness' | 'oiliness' | 'dullness' | 'sensitivity' | 'blemishes' | 'dark-spots';

export interface Product {
  id: string; name: string; category: Category; short: string; text: string;
  sizes: { label: string; price: number }[]; skin: Skin[]; concerns: Concern[];
  key: [string, string][]; use: string; inci: string; tint: string;
  pack: { shape: Shape; body: string; cap: string; label: string; ink: string };
}

export const categories: Record<Category, string> = { cleanse: 'Cleanse', treat: 'Treat', moisturise: 'Moisturise', protect: 'Protect' };
export const skins: Record<Skin, string> = { dry: 'Dry', oily: 'Oily', combination: 'Combination', normal: 'Normal', sensitive: 'Sensitive' };
export const concerns: Record<Concern, string> = { dryness: 'Dryness', oiliness: 'Oiliness', dullness: 'Dullness', sensitivity: 'Sensitivity', blemishes: 'Blemishes', 'dark-spots': 'Dark spots' };
export const FREE_SHIPPING = 900;

const all: Skin[] = ['dry', 'oily', 'combination', 'normal', 'sensitive'];

export const products: Product[] = [
  { id: 'nopal-gel-cleanser', name: 'Nopal Gel Cleanser', category: 'cleanse', tint: '#dfe3d2',
    short: 'A clear gel that lifts oil without the tight feeling.', text: 'A light gel cleanser built around nopal cactus extract, which holds water on the skin while the mild surfactants clear away sunscreen, oil and the day. It rinses clean and leaves skin comfortable rather than squeaky.',
    sizes: [{ label: '150 ml', price: 320 }, { label: '300 ml', price: 520 }], skin: ['oily', 'combination', 'normal'], concerns: ['oiliness', 'blemishes'],
    key: [['Nopal extract', 'Holds moisture while you cleanse.'], ['Coco glucoside', 'A gentle cleanser from coconut and sugar.'], ['Green tea', 'Soothes skin after washing.']],
    use: 'Massage a pump onto damp skin for 30 seconds, morning and evening. Rinse with lukewarm water.',
    inci: 'Aqua, Opuntia Ficus-Indica Stem Extract, Coco-Glucoside, Glycerin, Sodium Lauroyl Methyl Isethionate, Camellia Sinensis Leaf Extract, Panthenol, Citric Acid, Sodium Benzoate.',
    pack: { shape: 'pump', body: '#a9b79a', cap: '#2b2a26', label: '#f4efe6', ink: '#2b2a26' } },
  { id: 'oat-cream-cleanser', name: 'Oat Cream Cleanser', category: 'cleanse', tint: '#efe4d2',
    short: 'A soft milk for skin that dislikes foam.', text: 'A cream cleanser for dry and reactive skin. Colloidal oat and sunflower oil dissolve makeup and dirt, then rinse away or wipe off with a warm cloth, leaving a soft, cushioned finish.',
    sizes: [{ label: '120 ml', price: 290 }], skin: ['dry', 'sensitive', 'normal'], concerns: ['dryness', 'sensitivity'],
    key: [['Colloidal oat', 'Calms skin that stings easily.'], ['Sunflower oil', 'Dissolves makeup without stripping.'], ['Glycerin', 'Keeps water in the skin.']],
    use: 'Smooth over dry or damp skin, then rinse or remove with a warm, damp cloth.',
    inci: 'Aqua, Helianthus Annuus Seed Oil, Glycerin, Avena Sativa Kernel Flour, Cetearyl Alcohol, Glyceryl Stearate, Tocopherol, Xanthan Gum, Phenoxyethanol.',
    pack: { shape: 'tube', body: '#efe2c9', cap: '#c9a878', label: '#efe2c9', ink: '#5a4630' } },
  { id: 'cacao-cleansing-balm', name: 'Cacao Cleansing Balm', category: 'cleanse', tint: '#e8d7c6',
    short: 'Melts long-wear makeup and sunscreen in one pass.', text: 'A solid balm that turns to oil on contact with skin. Cacao butter and jojoba lift waterproof makeup and sunscreen, then emulsify into a milk with water so nothing is left behind.',
    sizes: [{ label: '90 g', price: 410 }], skin: all, concerns: ['dryness', 'dullness'],
    key: [['Cacao butter', 'Rich and melting, from Tabasco cacao.'], ['Jojoba oil', 'Close to the skin’s own oils.'], ['Vitamin E', 'Protects the oils from going stale.']],
    use: 'Warm a scoop between your fingers and massage over dry skin. Add water to emulsify, then rinse.',
    inci: 'Simmondsia Chinensis Seed Oil, Theobroma Cacao Seed Butter, Caprylic/Capric Triglyceride, Polyglyceryl-4 Oleate, Tocopherol.',
    pack: { shape: 'jar', body: '#6b4a3a', cap: '#3d2a20', label: '#e8d7c6', ink: '#3d2a20' } },
  { id: 'hibiscus-aha-serum', name: 'Hibiscus 10% AHA Serum', category: 'treat', tint: '#f0d9d4',
    short: 'Smooths rough texture and brings back glow.', text: 'A weekly-to-nightly exfoliating serum. Lactic and glycolic acids loosen dead cells, while hibiscus flower extract adds gentle antioxidants. Use it in the evening and wear sunscreen the next day.',
    sizes: [{ label: '30 ml', price: 560 }], skin: ['normal', 'oily', 'combination'], concerns: ['dullness', 'blemishes'],
    key: [['Lactic acid 7%', 'Smooths texture, gentle on most skins.'], ['Glycolic acid 3%', 'Brightens uneven tone.'], ['Hibiscus extract', 'A flower rich in antioxidants.']],
    use: 'In the evening, apply 3 to 4 drops to clean, dry skin. Start twice a week and build up. Always use sunscreen the next day.',
    inci: 'Aqua, Lactic Acid, Glycolic Acid, Hibiscus Sabdariffa Flower Extract, Propanediol, Sodium Hydroxide, Sodium Hyaluronate, Phenoxyethanol.',
    pack: { shape: 'dropper', body: '#b4545a', cap: '#2b2a26', label: '#f4e6e2', ink: '#5e1f24' } },
  { id: 'niacinamide-agave-serum', name: 'Niacinamide + Agave Serum', category: 'treat', tint: '#dde4dc',
    short: 'Balances shine and refines the look of pores.', text: 'A water-light serum with 5% niacinamide to keep oil in check and agave extract to keep skin hydrated, so it never feels dry or tight. Layers well under moisturiser and sunscreen.',
    sizes: [{ label: '30 ml', price: 480 }], skin: ['oily', 'combination', 'normal'], concerns: ['oiliness', 'blemishes'],
    key: [['Niacinamide 5%', 'Helps control shine and uneven tone.'], ['Agave extract', 'Lightweight hydration.'], ['Zinc PCA', 'Supports clearer-looking skin.']],
    use: 'Apply 3 drops morning and evening after cleansing, before moisturiser.',
    inci: 'Aqua, Niacinamide, Agave Tequilana Leaf Extract, Glycerin, Zinc PCA, Pentylene Glycol, Xanthan Gum, Phenoxyethanol.',
    pack: { shape: 'dropper', body: '#6f8b7a', cap: '#2b2a26', label: '#eef1ea', ink: '#24382c' } },
  { id: 'vitamin-c-drops', name: 'Vitamin C Brightening Drops', category: 'treat', tint: '#f4e3c8',
    short: 'Evens out dark spots over regular use.', text: 'A stable form of vitamin C with ferulic acid and mandarin oil in a silky base. Used every morning under sunscreen, it helps fade the look of dark spots and gives skin an even, bright tone.',
    sizes: [{ label: '15 ml', price: 520 }, { label: '30 ml', price: 860 }], skin: all, concerns: ['dullness', 'dark-spots'],
    key: [['Ascorbyl glucoside 12%', 'A gentle, stable vitamin C.'], ['Ferulic acid', 'Helps vitamin C work for longer.'], ['Mandarin peel oil', 'A light citrus scent.']],
    use: 'Every morning, apply 3 drops to clean skin, then moisturiser and sunscreen.',
    inci: 'Aqua, Ascorbyl Glucoside, Propanediol, Ferulic Acid, Citrus Reticulata Peel Oil, Sodium Hyaluronate, Sodium Citrate, Phenoxyethanol, Limonene.',
    pack: { shape: 'dropper', body: '#d9934a', cap: '#2b2a26', label: '#fbf1e1', ink: '#6a3a10' } },
  { id: 'aloe-calming-essence', name: 'Calming Aloe Essence', category: 'treat', tint: '#e2e8dc',
    short: 'A watery first layer that takes the heat out of skin.', text: 'A splash-light essence of aloe vera and cucumber for skin that flushes or feels hot. Pat it in after cleansing to calm redness and help the next layers spread.',
    sizes: [{ label: '150 ml', price: 390 }], skin: ['sensitive', 'dry', 'normal'], concerns: ['sensitivity', 'dryness'],
    key: [['Aloe vera', 'Cooling and soothing.'], ['Cucumber', 'Calms the look of redness.'], ['Allantoin', 'Comforts irritated skin.']],
    use: 'Shake a few drops into your palms and press into skin after cleansing.',
    inci: 'Aloe Barbadensis Leaf Juice, Aqua, Cucumis Sativus Fruit Extract, Glycerin, Allantoin, Betaine, Citric Acid, Sodium Benzoate.',
    pack: { shape: 'bottle', body: '#c5d3bb', cap: '#e9e4d8', label: '#f6f4ee', ink: '#34452c' } },
  { id: 'daily-light-moisturiser', name: 'Daily Light Moisturiser', category: 'moisturise', tint: '#ece6dc',
    short: 'A gel-cream that hydrates and sits well under sunscreen.', text: 'A fast-absorbing gel-cream for normal to oily skin. Hyaluronic acid and squalane hydrate without weight, and the finish is soft and matte, so it works under makeup and sunscreen.',
    sizes: [{ label: '50 ml', price: 450 }], skin: ['oily', 'combination', 'normal'], concerns: ['oiliness', 'dryness'],
    key: [['Hyaluronic acid', 'Draws water into the skin.'], ['Squalane', 'Light, non-greasy softness.'], ['Nopal extract', 'Long-lasting hydration.']],
    use: 'Apply morning and evening as the last step before sunscreen.',
    inci: 'Aqua, Squalane, Glycerin, Sodium Hyaluronate, Opuntia Ficus-Indica Stem Extract, Carbomer, Sodium Hydroxide, Phenoxyethanol.',
    pack: { shape: 'pump', body: '#e8e1d4', cap: '#c9bca5', label: '#e8e1d4', ink: '#3a3229' } },
  { id: 'rich-barrier-cream', name: 'Rich Barrier Cream', category: 'moisturise', tint: '#efe0d6',
    short: 'A comforting cream for dry, tight skin.', text: 'A rich, balm-like cream with ceramides, shea butter and oat to rebuild comfort in dry and sensitive skin. Ideal at night or in cold, dry weather.',
    sizes: [{ label: '50 ml', price: 520 }], skin: ['dry', 'sensitive'], concerns: ['dryness', 'sensitivity'],
    key: [['Ceramides', 'Help skin hold on to moisture.'], ['Shea butter', 'Rich and softening.'], ['Colloidal oat', 'Calms tight, itchy skin.']],
    use: 'Warm a small amount between your fingers and press into skin, morning or night.',
    inci: 'Aqua, Butyrospermum Parkii Butter, Glycerin, Cetearyl Alcohol, Ceramide NP, Ceramide AP, Avena Sativa Kernel Flour, Cholesterol, Phenoxyethanol.',
    pack: { shape: 'jar', body: '#d9b8a4', cap: '#f2ebe2', label: '#f2ebe2', ink: '#5a3a2a' } },
  { id: 'overnight-recovery-mask', name: 'Overnight Recovery Mask', category: 'moisturise', tint: '#e6dde8',
    short: 'Wake up to softer, brighter skin.', text: 'A cushiony sleeping mask that seals in your evening routine. Blue agave, panthenol and a little lactic acid soften and brighten while you sleep.',
    sizes: [{ label: '75 ml', price: 590 }], skin: all, concerns: ['dryness', 'dullness'],
    key: [['Blue agave', 'Plumping hydration.'], ['Panthenol', 'Soothes and softens.'], ['Lactic acid 2%', 'A gentle overnight polish.']],
    use: 'Two or three nights a week, apply a generous layer as your last step. Rinse in the morning.',
    inci: 'Aqua, Glycerin, Agave Tequilana Leaf Extract, Panthenol, Caprylic/Capric Triglyceride, Lactic Acid, Sodium Hyaluronate, Phenoxyethanol.',
    pack: { shape: 'jar', body: '#8e86a3', cap: '#2b2a26', label: '#efecf3', ink: '#34304a' } },
  { id: 'mineral-sunscreen-spf50', name: 'Mineral Sunscreen SPF 50', category: 'protect', tint: '#f2ead9',
    short: 'Zinc protection that blends in without a white cast.', text: 'A mineral sunscreen with zinc oxide, tinted just enough to blend into most skin tones. Lightweight, fragrance-free and comfortable for sensitive skin.',
    sizes: [{ label: '50 ml', price: 480 }], skin: all, concerns: ['sensitivity', 'dark-spots'],
    key: [['Zinc oxide', 'Broad mineral protection.'], ['Iron oxides', 'A sheer tint that cancels white cast.'], ['Vitamin E', 'Extra antioxidant care.']],
    use: 'Apply generously as the last morning step. Reapply every two hours outdoors.',
    inci: 'Zinc Oxide, Aqua, Caprylic/Capric Triglyceride, Glycerin, Polyglyceryl-2 Dipolyhydroxystearate, Tocopherol, CI 77491, CI 77492.',
    pack: { shape: 'tube', body: '#f1e7d3', cap: '#d9774b', label: '#f1e7d3', ink: '#3a3229' } },
  { id: 'lip-balm-spf30', name: 'Lip Balm SPF 30', category: 'protect', tint: '#f2dccf',
    short: 'Soft lips with sun protection, in your pocket.', text: 'A cushiony lip balm with mineral SPF 30, shea and a hint of cacao. Clear on the lips, with no taste.',
    sizes: [{ label: '10 g', price: 180 }], skin: all, concerns: ['dryness'],
    key: [['Zinc oxide', 'Protects lips from the sun.'], ['Shea butter', 'Softens dry lips.'], ['Cacao butter', 'Long-lasting comfort.']],
    use: 'Apply to lips as often as needed, and before going outside.',
    inci: 'Ricinus Communis Seed Oil, Zinc Oxide, Butyrospermum Parkii Butter, Theobroma Cacao Seed Butter, Candelilla Cera, Tocopherol.',
    pack: { shape: 'tube', body: '#c97a5c', cap: '#f2dccf', label: '#c97a5c', ink: '#fbf1ea' } },
];

export const byId = Object.fromEntries(products.map((p) => [p.id, p]));
export const from = (p: Product) => Math.min(...p.sizes.map((s) => s.price));
export const money = (n: number) => `$${n.toLocaleString('en-US')} MXN`;
