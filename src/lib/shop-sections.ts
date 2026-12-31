/** The parts of a shop, in the order they are listed in a cart. */
export const SHOP_SECTIONS = [
  "Fresh",
  "Pantry",
  "Frozen",
  "Household",
  "Other",
] as const;

export type ShopSection = (typeof SHOP_SECTIONS)[number];

/**
 * Words that give a section away. The first list with a match wins, so words
 * for the kind of product come before ingredients: "fish curry masala" is in
 * the pantry, while "fish" is fresh.
 */
const RULES: [ShopSection, RegExp][] = [
  [
    "Frozen",
    words(`frozen, ice, ice cream, ice lolly, ice lollies, popsicle, nugget,
      french fries, fries, fish finger, spring roll, samosa, singara, paratha,
      porota, dumpling, momo, dim sum`),
  ],
  [
    "Household",
    words(`toothpaste, tooth paste, toothbrush, tooth brush, tooth pick,
      toothpick, mouthwash, floss, soap, shampoo, conditioner, body wash,
      face wash, hand wash, handwash, facewash, lotion, face cream, hand cream,
      body cream, shaving cream, shaving foam, razor, blade, deodorant, perfume,
      sunscreen, vaseline, lip balm, hair oil, baby oil, baby powder, tissue,
      toilet, toilet paper, toilet roll, kitchen roll, kitchen towel,
      paper towel, wipe, napkin, sanitary, pad, tampon, cotton bud, diaper,
      nappy, nappies, detergent, washing powder, washing liquid,
      dishwashing liquid, washing up liquid, dish wash, dishwasher, softener,
      bleach, cleaner, disinfectant, sanitizer, sanitiser, sponge, scrubber,
      mop, broom, brush, bucket, garbage, trash, bin bag, bin liner, foil,
      cling film, baking paper, battery, batteries, bulb, light bulb, candle,
      matches, lighter, air freshener, mosquito, insect, aerosol, medicine,
      paracetamol, bandage, plaster, vitamin, cat food, dog food, pet food,
      cat litter`),
  ],
  [
    "Pantry",
    words(`masala, spice, powder, powdered, sauce, ketchup, mayo, mayonnaise,
      mustard, vinegar, paste, pickle, achar, chutney, jam, jelly, honey, syrup,
      peanut butter, nutella, stock, broth, soup, canned, can, tin, tinned,
      dried, dry, oil, ghee, juice, soda, cola, coke, pepsi, sprite, drink,
      water, coconut water, coconut milk, condensed milk, evaporated milk,
      electrolyte, saline, tea, coffee, sugar, sweetener, sweetner, salt,
      black pepper, white pepper, peppercorn, rice, chal, polao, flour, atta,
      maida, suji, semolina, dal, daal, lentil, chickpea, chola, bean, pasta,
      macaroni, spaghetti, noodle, vermicelli, semai, cereal, oat, cornflake,
      muesli, granola, biscuit, cookie, cracker, rusk, toast biscuit, chip,
      crisp, chanachur, muri, chira, popcorn, snack, chocolate, candy, candies,
      sweet, nut, almond, cashew, peanut, pistachio, raisin, date, cumin, jeera,
      turmeric, holud, cinnamon, cardamom, clove, bay leaf, bay leaves, yeast,
      baking soda, custard, corn flour, cornflour, ramen`),
  ],
  [
    "Fresh",
    words(`fruit, vegetable, veg, veggie, salad, lemon, lime, apple, banana,
      orange, mango, mangoes, grape, melon, watermelon, papaya, pineapple, guava,
      pear, peach, plum, kiwi, avocado, pomegranate, lychee, coconut, berry,
      berries, strawberry, strawberries, blueberry, blueberries, potato,
      potatoes, aloo, alu, tomato, tomatoes, onion, peyaj, garlic, roshun,
      ginger, ada, chilli, chili, chillies, morich, carrot, cucumber, shosha,
      cabbage, cauliflower, broccoli, spinach, shak, lettuce, celery, corn, pea,
      pepper, capsicum, okra, eggplant, aubergine, brinjal, begun, pumpkin,
      gourd, radish, beetroot, zucchini, courgette, mushroom, coriander,
      cilantro, dhonia, mint, parsley, basil, herb, curry leaf, curry leaves,
      fish, mach, salmon, tuna, prawn, shrimp, chingri, ilish, hilsa, rui,
      seafood, meat, beef, mutton, lamb, chicken, murgi, turkey, duck, mince,
      keema, sausage, steak, egg, dim, milk, dudh, yogurt, yoghurt, curd, doi,
      cheese, paneer, butter, cream, tofu, bread, bun, pita, naan, tortilla,
      cake, croissant, bagel`),
  ],
];

function words(list: string): RegExp {
  const options = list
    .split(",")
    .map((word) => word.trim().replace(/\s+/g, " "));

  return new RegExp(`(?:^| )(?:${options.join("|")})(?:e?s)?(?: |$)`);
}

export function guessSection(name: string): ShopSection {
  const text = name
    .toLowerCase()
    .replace(/[^\p{L}\p{M}]+/gu, " ")
    .trim();

  return RULES.find(([, pattern]) => pattern.test(text))?.[0] ?? "Other";
}

/** The section someone picked for an item, if they did. */
export function getChosenSection(
  category: string | undefined,
): ShopSection | undefined {
  return SHOP_SECTIONS.find((section) => section === category);
}

/** Groups items by section, leaving out empty ones and keeping their order. */
export function groupBySection<T extends { name: string; category?: string }>(
  items: T[],
): { section: ShopSection; items: T[] }[] {
  const sectionOf = (item: T) =>
    getChosenSection(item.category) ?? guessSection(item.name);

  return SHOP_SECTIONS.map((section) => ({
    section,
    items: items.filter((item) => sectionOf(item) === section),
  })).filter((group) => group.items.length > 0);
}
