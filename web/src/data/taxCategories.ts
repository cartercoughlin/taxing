export interface ConditionValue {
  low: number
  high: number
  typical: number
}

export interface ConditionValueMap {
  excellent: ConditionValue
  good: ConditionValue
  fair: ConditionValue
  poor: ConditionValue
}

export interface ItemType {
  id: string
  subcategoryId: string
  name: string
  description: string
  defaultConditionValues: ConditionValueMap
  keywords: string[]
}

export interface Subcategory {
  id: string
  categoryId: string
  name: string
  description: string
  itemTypes: ItemType[]
}

export interface Category {
  id: string
  name: string
  description: string
  irsFormReference: string
  subcategories: Subcategory[]
}

const createConditionValues = (
  excellentTypical: number,
  goodTypical: number,
  fairTypical: number,
  poorTypical: number
): ConditionValueMap => ({
  excellent: {
    low: excellentTypical * 0.8,
    high: excellentTypical * 1.2,
    typical: excellentTypical,
  },
  good: {
    low: goodTypical * 0.8,
    high: goodTypical * 1.2,
    typical: goodTypical,
  },
  fair: {
    low: fairTypical * 0.8,
    high: fairTypical * 1.2,
    typical: fairTypical,
  },
  poor: {
    low: poorTypical * 0.8,
    high: poorTypical * 1.2,
    typical: poorTypical,
  },
})

export const TAX_CATEGORIES: Category[] = [
  {
    id: 'clothing',
    name: 'Clothing',
    description: 'Donated clothing items',
    irsFormReference: 'Form 8283, Schedule A',
    subcategories: [
      {
        id: 'clothing_mens',
        categoryId: 'clothing',
        name: "Men's Clothing",
        description: "Men's apparel and accessories",
        itemTypes: [
          { id: 'mens_dress_shirt', subcategoryId: 'clothing_mens', name: "Men's Dress Shirt", description: 'Button-up dress shirts', defaultConditionValues: createConditionValues(15, 10, 6, 3), keywords: ['dress shirt', 'button up'] },
          { id: 'mens_casual_shirt', subcategoryId: 'clothing_mens', name: "Men's Casual Shirt", description: 'T-shirts, polos', defaultConditionValues: createConditionValues(8, 5, 3, 1), keywords: ['t-shirt', 'polo'] },
          { id: 'mens_pants', subcategoryId: 'clothing_mens', name: "Men's Pants", description: 'Dress pants, khakis', defaultConditionValues: createConditionValues(18, 12, 7, 4), keywords: ['pants', 'trousers'] },
          { id: 'mens_jeans', subcategoryId: 'clothing_mens', name: "Men's Jeans", description: 'Denim jeans', defaultConditionValues: createConditionValues(20, 14, 8, 4), keywords: ['jeans', 'denim'] },
          { id: 'mens_suit', subcategoryId: 'clothing_mens', name: "Men's Suit", description: 'Complete suit', defaultConditionValues: createConditionValues(75, 50, 30, 15), keywords: ['suit', 'blazer'] },
          { id: 'mens_jacket', subcategoryId: 'clothing_mens', name: "Men's Jacket/Coat", description: 'Outerwear', defaultConditionValues: createConditionValues(35, 25, 15, 8), keywords: ['jacket', 'coat'] },
          { id: 'mens_sweater', subcategoryId: 'clothing_mens', name: "Men's Sweater", description: 'Sweaters', defaultConditionValues: createConditionValues(15, 10, 6, 3), keywords: ['sweater', 'pullover'] },
          { id: 'mens_shoes', subcategoryId: 'clothing_mens', name: "Men's Shoes", description: 'Footwear', defaultConditionValues: createConditionValues(25, 18, 10, 5), keywords: ['shoes', 'boots'] },
        ],
      },
      {
        id: 'clothing_womens',
        categoryId: 'clothing',
        name: "Women's Clothing",
        description: "Women's apparel",
        itemTypes: [
          { id: 'womens_blouse', subcategoryId: 'clothing_womens', name: "Women's Blouse", description: 'Blouses and tops', defaultConditionValues: createConditionValues(12, 8, 5, 2), keywords: ['blouse', 'top'] },
          { id: 'womens_casual_top', subcategoryId: 'clothing_womens', name: "Women's Casual Top", description: 'T-shirts, tank tops', defaultConditionValues: createConditionValues(8, 5, 3, 1), keywords: ['t-shirt', 'tank top'] },
          { id: 'womens_dress', subcategoryId: 'clothing_womens', name: "Women's Dress", description: 'Dresses', defaultConditionValues: createConditionValues(25, 18, 10, 5), keywords: ['dress', 'gown'] },
          { id: 'womens_pants', subcategoryId: 'clothing_womens', name: "Women's Pants", description: 'Pants, leggings', defaultConditionValues: createConditionValues(15, 10, 6, 3), keywords: ['pants', 'leggings'] },
          { id: 'womens_jeans', subcategoryId: 'clothing_womens', name: "Women's Jeans", description: 'Denim jeans', defaultConditionValues: createConditionValues(18, 12, 7, 4), keywords: ['jeans', 'denim'] },
          { id: 'womens_skirt', subcategoryId: 'clothing_womens', name: "Women's Skirt", description: 'Skirts', defaultConditionValues: createConditionValues(12, 8, 5, 2), keywords: ['skirt'] },
          { id: 'womens_suit', subcategoryId: 'clothing_womens', name: "Women's Suit", description: 'Business suits', defaultConditionValues: createConditionValues(60, 40, 25, 12), keywords: ['suit', 'blazer'] },
          { id: 'womens_jacket', subcategoryId: 'clothing_womens', name: "Women's Jacket/Coat", description: 'Outerwear', defaultConditionValues: createConditionValues(30, 22, 12, 6), keywords: ['jacket', 'coat'] },
          { id: 'womens_sweater', subcategoryId: 'clothing_womens', name: "Women's Sweater", description: 'Sweaters', defaultConditionValues: createConditionValues(12, 8, 5, 2), keywords: ['sweater'] },
          { id: 'womens_shoes', subcategoryId: 'clothing_womens', name: "Women's Shoes", description: 'Footwear', defaultConditionValues: createConditionValues(22, 15, 8, 4), keywords: ['shoes', 'heels'] },
        ],
      },
      {
        id: 'clothing_childrens',
        categoryId: 'clothing',
        name: "Children's Clothing",
        description: "Children's apparel",
        itemTypes: [
          { id: 'childrens_shirt', subcategoryId: 'clothing_childrens', name: "Children's Shirt/Top", description: 'Shirts and tops', defaultConditionValues: createConditionValues(5, 3, 2, 1), keywords: ['shirt', 'top'] },
          { id: 'childrens_pants', subcategoryId: 'clothing_childrens', name: "Children's Pants/Jeans", description: 'Pants and jeans', defaultConditionValues: createConditionValues(7, 5, 3, 1), keywords: ['pants', 'jeans'] },
          { id: 'childrens_dress', subcategoryId: 'clothing_childrens', name: "Children's Dress", description: 'Dresses', defaultConditionValues: createConditionValues(10, 7, 4, 2), keywords: ['dress'] },
          { id: 'childrens_jacket', subcategoryId: 'clothing_childrens', name: "Children's Jacket/Coat", description: 'Outerwear', defaultConditionValues: createConditionValues(15, 10, 6, 3), keywords: ['jacket', 'coat'] },
          { id: 'childrens_shoes', subcategoryId: 'clothing_childrens', name: "Children's Shoes", description: 'Footwear', defaultConditionValues: createConditionValues(10, 7, 4, 2), keywords: ['shoes', 'sneakers'] },
        ],
      },
      {
        id: 'clothing_accessories',
        categoryId: 'clothing',
        name: 'Accessories',
        description: 'Belts, ties, scarves',
        itemTypes: [
          { id: 'accessory_belt', subcategoryId: 'clothing_accessories', name: 'Belt', description: 'Belts', defaultConditionValues: createConditionValues(8, 5, 3, 1), keywords: ['belt'] },
          { id: 'accessory_tie', subcategoryId: 'clothing_accessories', name: 'Tie', description: 'Neckties', defaultConditionValues: createConditionValues(6, 4, 2, 1), keywords: ['tie', 'necktie'] },
          { id: 'accessory_scarf', subcategoryId: 'clothing_accessories', name: 'Scarf', description: 'Scarves', defaultConditionValues: createConditionValues(8, 5, 3, 1), keywords: ['scarf'] },
          { id: 'accessory_hat', subcategoryId: 'clothing_accessories', name: 'Hat', description: 'Hats', defaultConditionValues: createConditionValues(6, 4, 2, 1), keywords: ['hat', 'cap'] },
          { id: 'accessory_handbag', subcategoryId: 'clothing_accessories', name: 'Handbag/Purse', description: 'Handbags', defaultConditionValues: createConditionValues(20, 14, 8, 4), keywords: ['handbag', 'purse'] },
        ],
      },
    ],
  },
  {
    id: 'household',
    name: 'Household Items',
    description: 'Home goods and furniture',
    irsFormReference: 'Form 8283, Schedule A',
    subcategories: [
      {
        id: 'household_furniture',
        categoryId: 'household',
        name: 'Furniture',
        description: 'Indoor furniture',
        itemTypes: [
          { id: 'furniture_sofa', subcategoryId: 'household_furniture', name: 'Sofa/Couch', description: 'Sofas and couches', defaultConditionValues: createConditionValues(200, 140, 80, 40), keywords: ['sofa', 'couch'] },
          { id: 'furniture_chair', subcategoryId: 'household_furniture', name: 'Chair', description: 'Chairs', defaultConditionValues: createConditionValues(75, 50, 30, 15), keywords: ['chair', 'armchair'] },
          { id: 'furniture_table', subcategoryId: 'household_furniture', name: 'Table', description: 'Tables', defaultConditionValues: createConditionValues(100, 70, 40, 20), keywords: ['table', 'dining table'] },
          { id: 'furniture_desk', subcategoryId: 'household_furniture', name: 'Desk', description: 'Desks', defaultConditionValues: createConditionValues(80, 55, 30, 15), keywords: ['desk'] },
          { id: 'furniture_bed', subcategoryId: 'household_furniture', name: 'Bed Frame', description: 'Bed frames', defaultConditionValues: createConditionValues(150, 100, 60, 30), keywords: ['bed', 'bed frame'] },
          { id: 'furniture_dresser', subcategoryId: 'household_furniture', name: 'Dresser/Chest', description: 'Dressers', defaultConditionValues: createConditionValues(100, 70, 40, 20), keywords: ['dresser', 'chest'] },
          { id: 'furniture_bookshelf', subcategoryId: 'household_furniture', name: 'Bookshelf', description: 'Bookshelves', defaultConditionValues: createConditionValues(50, 35, 20, 10), keywords: ['bookshelf'] },
        ],
      },
      {
        id: 'household_appliances',
        categoryId: 'household',
        name: 'Appliances',
        description: 'Kitchen appliances',
        itemTypes: [
          { id: 'appliance_microwave', subcategoryId: 'household_appliances', name: 'Microwave', description: 'Microwaves', defaultConditionValues: createConditionValues(40, 28, 16, 8), keywords: ['microwave'] },
          { id: 'appliance_toaster', subcategoryId: 'household_appliances', name: 'Toaster/Toaster Oven', description: 'Toasters', defaultConditionValues: createConditionValues(20, 14, 8, 4), keywords: ['toaster'] },
          { id: 'appliance_blender', subcategoryId: 'household_appliances', name: 'Blender/Food Processor', description: 'Blenders', defaultConditionValues: createConditionValues(25, 18, 10, 5), keywords: ['blender'] },
          { id: 'appliance_coffee_maker', subcategoryId: 'household_appliances', name: 'Coffee Maker', description: 'Coffee makers', defaultConditionValues: createConditionValues(30, 20, 12, 6), keywords: ['coffee maker'] },
          { id: 'appliance_vacuum', subcategoryId: 'household_appliances', name: 'Vacuum Cleaner', description: 'Vacuums', defaultConditionValues: createConditionValues(60, 42, 24, 12), keywords: ['vacuum'] },
        ],
      },
      {
        id: 'household_kitchenware',
        categoryId: 'household',
        name: 'Kitchenware',
        description: 'Kitchen items',
        itemTypes: [
          { id: 'kitchen_pots_pans', subcategoryId: 'household_kitchenware', name: 'Pots/Pans Set', description: 'Cookware', defaultConditionValues: createConditionValues(40, 28, 16, 8), keywords: ['pots', 'pans'] },
          { id: 'kitchen_dishes', subcategoryId: 'household_kitchenware', name: 'Dish Set', description: 'Dinnerware', defaultConditionValues: createConditionValues(30, 20, 12, 6), keywords: ['dishes', 'plates'] },
          { id: 'kitchen_glassware', subcategoryId: 'household_kitchenware', name: 'Glassware Set', description: 'Glasses', defaultConditionValues: createConditionValues(15, 10, 6, 3), keywords: ['glasses', 'glassware'] },
          { id: 'kitchen_utensils', subcategoryId: 'household_kitchenware', name: 'Utensils/Silverware', description: 'Flatware', defaultConditionValues: createConditionValues(20, 14, 8, 4), keywords: ['utensils', 'silverware'] },
        ],
      },
      {
        id: 'household_linens',
        categoryId: 'household',
        name: 'Linens & Bedding',
        description: 'Sheets and towels',
        itemTypes: [
          { id: 'linen_sheets', subcategoryId: 'household_linens', name: 'Sheet Set', description: 'Bed sheets', defaultConditionValues: createConditionValues(20, 14, 8, 4), keywords: ['sheets'] },
          { id: 'linen_towels', subcategoryId: 'household_linens', name: 'Towel Set', description: 'Towels', defaultConditionValues: createConditionValues(12, 8, 5, 2), keywords: ['towels'] },
          { id: 'linen_blanket', subcategoryId: 'household_linens', name: 'Blanket/Comforter', description: 'Blankets', defaultConditionValues: createConditionValues(25, 18, 10, 5), keywords: ['blanket', 'comforter'] },
          { id: 'linen_pillows', subcategoryId: 'household_linens', name: 'Pillows', description: 'Pillows', defaultConditionValues: createConditionValues(10, 7, 4, 2), keywords: ['pillow'] },
        ],
      },
    ],
  },
  {
    id: 'electronics',
    name: 'Electronics',
    description: 'Electronic devices',
    irsFormReference: 'Form 8283, Schedule A',
    subcategories: [
      {
        id: 'electronics_computers',
        categoryId: 'electronics',
        name: 'Computers',
        description: 'Computers and tablets',
        itemTypes: [
          { id: 'computer_laptop', subcategoryId: 'electronics_computers', name: 'Laptop Computer', description: 'Laptops', defaultConditionValues: createConditionValues(200, 140, 80, 40), keywords: ['laptop', 'macbook'] },
          { id: 'computer_desktop', subcategoryId: 'electronics_computers', name: 'Desktop Computer', description: 'Desktops', defaultConditionValues: createConditionValues(150, 105, 60, 30), keywords: ['desktop', 'pc'] },
          { id: 'computer_tablet', subcategoryId: 'electronics_computers', name: 'Tablet', description: 'Tablets', defaultConditionValues: createConditionValues(100, 70, 40, 20), keywords: ['tablet', 'ipad'] },
          { id: 'computer_monitor', subcategoryId: 'electronics_computers', name: 'Computer Monitor', description: 'Monitors', defaultConditionValues: createConditionValues(60, 42, 24, 12), keywords: ['monitor', 'display'] },
        ],
      },
      {
        id: 'electronics_phones',
        categoryId: 'electronics',
        name: 'Phones',
        description: 'Mobile phones',
        itemTypes: [
          { id: 'phone_smartphone', subcategoryId: 'electronics_phones', name: 'Smartphone', description: 'Smartphones', defaultConditionValues: createConditionValues(150, 105, 60, 30), keywords: ['smartphone', 'iphone'] },
        ],
      },
      {
        id: 'electronics_entertainment',
        categoryId: 'electronics',
        name: 'Entertainment',
        description: 'TVs and gaming',
        itemTypes: [
          { id: 'entertainment_tv', subcategoryId: 'electronics_entertainment', name: 'Television', description: 'TVs', defaultConditionValues: createConditionValues(150, 105, 60, 30), keywords: ['tv', 'television'] },
          { id: 'entertainment_gaming', subcategoryId: 'electronics_entertainment', name: 'Gaming Console', description: 'Game consoles', defaultConditionValues: createConditionValues(100, 70, 40, 20), keywords: ['playstation', 'xbox'] },
          { id: 'entertainment_speakers', subcategoryId: 'electronics_entertainment', name: 'Speakers/Sound System', description: 'Audio', defaultConditionValues: createConditionValues(50, 35, 20, 10), keywords: ['speakers', 'soundbar'] },
        ],
      },
    ],
  },
  {
    id: 'sporting_goods',
    name: 'Sporting Goods',
    description: 'Sports equipment',
    irsFormReference: 'Form 8283, Schedule A',
    subcategories: [
      {
        id: 'sports_equipment',
        categoryId: 'sporting_goods',
        name: 'Sports Equipment',
        description: 'Sports gear',
        itemTypes: [
          { id: 'sports_golf', subcategoryId: 'sports_equipment', name: 'Golf Clubs/Bag', description: 'Golf equipment', defaultConditionValues: createConditionValues(100, 70, 40, 20), keywords: ['golf'] },
          { id: 'sports_bicycle', subcategoryId: 'sports_equipment', name: 'Bicycle', description: 'Bikes', defaultConditionValues: createConditionValues(150, 105, 60, 30), keywords: ['bicycle', 'bike'] },
          { id: 'sports_skis', subcategoryId: 'sports_equipment', name: 'Skis/Snowboard', description: 'Ski equipment', defaultConditionValues: createConditionValues(100, 70, 40, 20), keywords: ['skis', 'snowboard'] },
          { id: 'sports_tennis', subcategoryId: 'sports_equipment', name: 'Tennis Racket', description: 'Tennis gear', defaultConditionValues: createConditionValues(30, 20, 12, 6), keywords: ['tennis', 'racket'] },
        ],
      },
      {
        id: 'sports_fitness',
        categoryId: 'sporting_goods',
        name: 'Fitness Equipment',
        description: 'Home gym',
        itemTypes: [
          { id: 'fitness_weights', subcategoryId: 'sports_fitness', name: 'Weights/Dumbbells', description: 'Free weights', defaultConditionValues: createConditionValues(50, 35, 20, 10), keywords: ['weights', 'dumbbells'] },
          { id: 'fitness_treadmill', subcategoryId: 'sports_fitness', name: 'Treadmill', description: 'Treadmills', defaultConditionValues: createConditionValues(200, 140, 80, 40), keywords: ['treadmill'] },
          { id: 'fitness_bike', subcategoryId: 'sports_fitness', name: 'Exercise Bike', description: 'Stationary bikes', defaultConditionValues: createConditionValues(100, 70, 40, 20), keywords: ['exercise bike'] },
        ],
      },
    ],
  },
  {
    id: 'books_media',
    name: 'Books & Media',
    description: 'Books and media',
    irsFormReference: 'Form 8283, Schedule A',
    subcategories: [
      {
        id: 'books',
        categoryId: 'books_media',
        name: 'Books',
        description: 'Books',
        itemTypes: [
          { id: 'book_hardcover', subcategoryId: 'books', name: 'Hardcover Book', description: 'Hardcover books', defaultConditionValues: createConditionValues(8, 5, 3, 1), keywords: ['hardcover', 'book'] },
          { id: 'book_paperback', subcategoryId: 'books', name: 'Paperback Book', description: 'Paperback books', defaultConditionValues: createConditionValues(4, 3, 2, 1), keywords: ['paperback', 'book'] },
          { id: 'book_textbook', subcategoryId: 'books', name: 'Textbook', description: 'Textbooks', defaultConditionValues: createConditionValues(20, 14, 8, 4), keywords: ['textbook'] },
        ],
      },
      {
        id: 'media',
        categoryId: 'books_media',
        name: 'Media',
        description: 'CDs and DVDs',
        itemTypes: [
          { id: 'media_cd', subcategoryId: 'media', name: 'CD', description: 'Music CDs', defaultConditionValues: createConditionValues(3, 2, 1, 0.5), keywords: ['cd', 'music'] },
          { id: 'media_dvd', subcategoryId: 'media', name: 'DVD/Blu-ray', description: 'Movies', defaultConditionValues: createConditionValues(5, 3, 2, 1), keywords: ['dvd', 'blu-ray'] },
          { id: 'media_video_game', subcategoryId: 'media', name: 'Video Game', description: 'Video games', defaultConditionValues: createConditionValues(15, 10, 6, 3), keywords: ['video game'] },
        ],
      },
    ],
  },
  {
    id: 'toys_games',
    name: 'Toys & Games',
    description: 'Toys and games',
    irsFormReference: 'Form 8283, Schedule A',
    subcategories: [
      {
        id: 'toys',
        categoryId: 'toys_games',
        name: 'Toys',
        description: 'Children toys',
        itemTypes: [
          { id: 'toy_action_figure', subcategoryId: 'toys', name: 'Action Figures/Dolls', description: 'Action figures and dolls', defaultConditionValues: createConditionValues(8, 5, 3, 1), keywords: ['action figure', 'doll'] },
          { id: 'toy_building_blocks', subcategoryId: 'toys', name: 'Building Blocks/LEGO', description: 'Building toys', defaultConditionValues: createConditionValues(20, 14, 8, 4), keywords: ['lego', 'blocks'] },
          { id: 'toy_stuffed_animal', subcategoryId: 'toys', name: 'Stuffed Animal', description: 'Plush toys', defaultConditionValues: createConditionValues(5, 3, 2, 1), keywords: ['stuffed animal', 'plush'] },
        ],
      },
      {
        id: 'games_puzzles',
        categoryId: 'toys_games',
        name: 'Games & Puzzles',
        description: 'Board games',
        itemTypes: [
          { id: 'game_board', subcategoryId: 'games_puzzles', name: 'Board Game', description: 'Board games', defaultConditionValues: createConditionValues(10, 7, 4, 2), keywords: ['board game'] },
          { id: 'game_puzzle', subcategoryId: 'games_puzzles', name: 'Puzzle', description: 'Puzzles', defaultConditionValues: createConditionValues(5, 3, 2, 1), keywords: ['puzzle'] },
        ],
      },
    ],
  },
  {
    id: 'vehicles',
    name: 'Vehicles',
    description: 'Cars and boats',
    irsFormReference: 'Form 1098-C, Form 8283',
    subcategories: [
      {
        id: 'vehicles_cars',
        categoryId: 'vehicles',
        name: 'Cars & Trucks',
        description: 'Automobiles',
        itemTypes: [
          { id: 'vehicle_car', subcategoryId: 'vehicles_cars', name: 'Car/Truck', description: 'Vehicles (requires appraisal if over $5,000)', defaultConditionValues: createConditionValues(5000, 3500, 2000, 1000), keywords: ['car', 'truck'] },
        ],
      },
      {
        id: 'vehicles_boats',
        categoryId: 'vehicles',
        name: 'Boats',
        description: 'Watercraft',
        itemTypes: [
          { id: 'vehicle_boat', subcategoryId: 'vehicles_boats', name: 'Boat', description: 'Boats (requires appraisal if over $5,000)', defaultConditionValues: createConditionValues(3000, 2100, 1200, 600), keywords: ['boat'] },
        ],
      },
    ],
  },
  {
    id: 'art_collectibles',
    name: 'Art & Collectibles',
    description: 'Artwork and collectibles',
    irsFormReference: 'Form 8283 Section B',
    subcategories: [
      {
        id: 'art',
        categoryId: 'art_collectibles',
        name: 'Artwork',
        description: 'Art pieces',
        itemTypes: [
          { id: 'art_painting', subcategoryId: 'art', name: 'Painting', description: 'Paintings (requires appraisal if over $5,000)', defaultConditionValues: createConditionValues(100, 70, 40, 20), keywords: ['painting', 'art'] },
          { id: 'art_sculpture', subcategoryId: 'art', name: 'Sculpture', description: 'Sculptures', defaultConditionValues: createConditionValues(75, 52, 30, 15), keywords: ['sculpture'] },
        ],
      },
      {
        id: 'collectibles',
        categoryId: 'art_collectibles',
        name: 'Collectibles',
        description: 'Antiques and collectibles',
        itemTypes: [
          { id: 'collectible_antique', subcategoryId: 'collectibles', name: 'Antique', description: 'Antiques', defaultConditionValues: createConditionValues(200, 140, 80, 40), keywords: ['antique'] },
          { id: 'collectible_coins', subcategoryId: 'collectibles', name: 'Coin Collection', description: 'Coins', defaultConditionValues: createConditionValues(100, 70, 40, 20), keywords: ['coins'] },
        ],
      },
    ],
  },
]

export type Condition = 'excellent' | 'good' | 'fair' | 'poor'

export const getItemValue = (itemType: ItemType, condition: Condition): number => {
  return itemType.defaultConditionValues[condition].typical
}

export const getValueRange = (itemType: ItemType, condition: Condition): { low: number; high: number } => {
  const values = itemType.defaultConditionValues[condition]
  return { low: values.low, high: values.high }
}
