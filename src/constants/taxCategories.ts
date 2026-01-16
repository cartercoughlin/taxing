import { WriteOffCategory, ConditionValueMap } from '@/types';

// IRS Publication 561 - Determining the Value of Donated Property
// These values are based on thrift store pricing and fair market value guidelines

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
});

export const TAX_WRITE_OFF_CATEGORIES: WriteOffCategory[] = [
  {
    id: 'clothing',
    name: 'Clothing',
    description: 'Donated clothing items including everyday wear, formal attire, and accessories',
    irsFormReference: 'Form 8283, Schedule A',
    subcategories: [
      {
        id: 'clothing_mens',
        categoryId: 'clothing',
        name: "Men's Clothing",
        description: "Men's apparel and accessories",
        itemTypes: [
          {
            id: 'mens_dress_shirt',
            subcategoryId: 'clothing_mens',
            name: "Men's Dress Shirt",
            description: 'Button-up dress shirts for formal or business wear',
            defaultConditionValues: createConditionValues(15, 10, 6, 3),
            keywords: ['dress shirt', 'button up', 'oxford', 'formal shirt'],
          },
          {
            id: 'mens_casual_shirt',
            subcategoryId: 'clothing_mens',
            name: "Men's Casual Shirt",
            description: 'T-shirts, polos, and casual tops',
            defaultConditionValues: createConditionValues(8, 5, 3, 1),
            keywords: ['t-shirt', 'polo', 'casual', 'henley'],
          },
          {
            id: 'mens_pants',
            subcategoryId: 'clothing_mens',
            name: "Men's Pants",
            description: 'Dress pants, khakis, and casual trousers',
            defaultConditionValues: createConditionValues(18, 12, 7, 4),
            keywords: ['pants', 'trousers', 'khakis', 'slacks'],
          },
          {
            id: 'mens_jeans',
            subcategoryId: 'clothing_mens',
            name: "Men's Jeans",
            description: 'Denim jeans of various styles',
            defaultConditionValues: createConditionValues(20, 14, 8, 4),
            keywords: ['jeans', 'denim', 'levis'],
          },
          {
            id: 'mens_suit',
            subcategoryId: 'clothing_mens',
            name: "Men's Suit",
            description: 'Complete suit including jacket and pants',
            defaultConditionValues: createConditionValues(75, 50, 30, 15),
            keywords: ['suit', 'blazer', 'sport coat', 'formal'],
          },
          {
            id: 'mens_jacket',
            subcategoryId: 'clothing_mens',
            name: "Men's Jacket/Coat",
            description: 'Outerwear including jackets and coats',
            defaultConditionValues: createConditionValues(35, 25, 15, 8),
            keywords: ['jacket', 'coat', 'outerwear', 'windbreaker'],
          },
          {
            id: 'mens_sweater',
            subcategoryId: 'clothing_mens',
            name: "Men's Sweater",
            description: 'Pullover and cardigan sweaters',
            defaultConditionValues: createConditionValues(15, 10, 6, 3),
            keywords: ['sweater', 'pullover', 'cardigan', 'knit'],
          },
          {
            id: 'mens_shoes',
            subcategoryId: 'clothing_mens',
            name: "Men's Shoes",
            description: 'Dress shoes, casual shoes, and boots',
            defaultConditionValues: createConditionValues(25, 18, 10, 5),
            keywords: ['shoes', 'boots', 'loafers', 'oxfords', 'sneakers'],
          },
        ],
      },
      {
        id: 'clothing_womens',
        categoryId: 'clothing',
        name: "Women's Clothing",
        description: "Women's apparel and accessories",
        itemTypes: [
          {
            id: 'womens_blouse',
            subcategoryId: 'clothing_womens',
            name: "Women's Blouse",
            description: 'Formal and casual blouses and tops',
            defaultConditionValues: createConditionValues(12, 8, 5, 2),
            keywords: ['blouse', 'top', 'button up', 'formal top'],
          },
          {
            id: 'womens_casual_top',
            subcategoryId: 'clothing_womens',
            name: "Women's Casual Top",
            description: 'T-shirts, tank tops, and casual wear',
            defaultConditionValues: createConditionValues(8, 5, 3, 1),
            keywords: ['t-shirt', 'tank top', 'casual', 'cami'],
          },
          {
            id: 'womens_dress',
            subcategoryId: 'clothing_womens',
            name: "Women's Dress",
            description: 'Casual, formal, and cocktail dresses',
            defaultConditionValues: createConditionValues(25, 18, 10, 5),
            keywords: ['dress', 'gown', 'sundress', 'cocktail dress'],
          },
          {
            id: 'womens_pants',
            subcategoryId: 'clothing_womens',
            name: "Women's Pants",
            description: 'Dress pants, casual pants, and leggings',
            defaultConditionValues: createConditionValues(15, 10, 6, 3),
            keywords: ['pants', 'trousers', 'leggings', 'slacks'],
          },
          {
            id: 'womens_jeans',
            subcategoryId: 'clothing_womens',
            name: "Women's Jeans",
            description: 'Denim jeans of various styles',
            defaultConditionValues: createConditionValues(18, 12, 7, 4),
            keywords: ['jeans', 'denim'],
          },
          {
            id: 'womens_skirt',
            subcategoryId: 'clothing_womens',
            name: "Women's Skirt",
            description: 'Casual and formal skirts',
            defaultConditionValues: createConditionValues(12, 8, 5, 2),
            keywords: ['skirt', 'midi', 'mini', 'maxi'],
          },
          {
            id: 'womens_suit',
            subcategoryId: 'clothing_womens',
            name: "Women's Suit",
            description: 'Business suits and blazer sets',
            defaultConditionValues: createConditionValues(60, 40, 25, 12),
            keywords: ['suit', 'blazer', 'business suit'],
          },
          {
            id: 'womens_jacket',
            subcategoryId: 'clothing_womens',
            name: "Women's Jacket/Coat",
            description: 'Outerwear including jackets and coats',
            defaultConditionValues: createConditionValues(30, 22, 12, 6),
            keywords: ['jacket', 'coat', 'outerwear', 'blazer'],
          },
          {
            id: 'womens_sweater',
            subcategoryId: 'clothing_womens',
            name: "Women's Sweater",
            description: 'Pullover and cardigan sweaters',
            defaultConditionValues: createConditionValues(12, 8, 5, 2),
            keywords: ['sweater', 'pullover', 'cardigan', 'knit'],
          },
          {
            id: 'womens_shoes',
            subcategoryId: 'clothing_womens',
            name: "Women's Shoes",
            description: 'Heels, flats, boots, and casual shoes',
            defaultConditionValues: createConditionValues(22, 15, 8, 4),
            keywords: ['shoes', 'heels', 'flats', 'boots', 'sneakers'],
          },
        ],
      },
      {
        id: 'clothing_childrens',
        categoryId: 'clothing',
        name: "Children's Clothing",
        description: "Children's apparel for all ages",
        itemTypes: [
          {
            id: 'childrens_shirt',
            subcategoryId: 'clothing_childrens',
            name: "Children's Shirt/Top",
            description: 'T-shirts, blouses, and casual tops',
            defaultConditionValues: createConditionValues(5, 3, 2, 1),
            keywords: ['shirt', 'top', 't-shirt', 'blouse'],
          },
          {
            id: 'childrens_pants',
            subcategoryId: 'clothing_childrens',
            name: "Children's Pants/Jeans",
            description: 'Pants, jeans, and shorts',
            defaultConditionValues: createConditionValues(7, 5, 3, 1),
            keywords: ['pants', 'jeans', 'shorts'],
          },
          {
            id: 'childrens_dress',
            subcategoryId: 'clothing_childrens',
            name: "Children's Dress",
            description: "Girls' dresses for casual and formal occasions",
            defaultConditionValues: createConditionValues(10, 7, 4, 2),
            keywords: ['dress', 'gown'],
          },
          {
            id: 'childrens_jacket',
            subcategoryId: 'clothing_childrens',
            name: "Children's Jacket/Coat",
            description: 'Outerwear for children',
            defaultConditionValues: createConditionValues(15, 10, 6, 3),
            keywords: ['jacket', 'coat', 'outerwear'],
          },
          {
            id: 'childrens_shoes',
            subcategoryId: 'clothing_childrens',
            name: "Children's Shoes",
            description: 'All types of children footwear',
            defaultConditionValues: createConditionValues(10, 7, 4, 2),
            keywords: ['shoes', 'sneakers', 'boots', 'sandals'],
          },
        ],
      },
      {
        id: 'clothing_accessories',
        categoryId: 'clothing',
        name: 'Accessories',
        description: 'Belts, ties, scarves, and other accessories',
        itemTypes: [
          {
            id: 'accessory_belt',
            subcategoryId: 'clothing_accessories',
            name: 'Belt',
            description: 'Leather, fabric, and fashion belts',
            defaultConditionValues: createConditionValues(8, 5, 3, 1),
            keywords: ['belt', 'leather belt'],
          },
          {
            id: 'accessory_tie',
            subcategoryId: 'clothing_accessories',
            name: 'Tie',
            description: 'Neckties and bow ties',
            defaultConditionValues: createConditionValues(6, 4, 2, 1),
            keywords: ['tie', 'necktie', 'bow tie'],
          },
          {
            id: 'accessory_scarf',
            subcategoryId: 'clothing_accessories',
            name: 'Scarf',
            description: 'Fashion and winter scarves',
            defaultConditionValues: createConditionValues(8, 5, 3, 1),
            keywords: ['scarf', 'shawl', 'wrap'],
          },
          {
            id: 'accessory_hat',
            subcategoryId: 'clothing_accessories',
            name: 'Hat',
            description: 'Casual and formal hats',
            defaultConditionValues: createConditionValues(6, 4, 2, 1),
            keywords: ['hat', 'cap', 'beanie'],
          },
          {
            id: 'accessory_handbag',
            subcategoryId: 'clothing_accessories',
            name: 'Handbag/Purse',
            description: 'Handbags, purses, and clutches',
            defaultConditionValues: createConditionValues(20, 14, 8, 4),
            keywords: ['handbag', 'purse', 'clutch', 'bag'],
          },
        ],
      },
    ],
  },
  {
    id: 'household',
    name: 'Household Items',
    description: 'Home goods, furniture, and household appliances',
    irsFormReference: 'Form 8283, Schedule A',
    subcategories: [
      {
        id: 'household_furniture',
        categoryId: 'household',
        name: 'Furniture',
        description: 'Indoor and outdoor furniture',
        itemTypes: [
          {
            id: 'furniture_sofa',
            subcategoryId: 'household_furniture',
            name: 'Sofa/Couch',
            description: 'Sofas, couches, and loveseats',
            defaultConditionValues: createConditionValues(200, 140, 80, 40),
            keywords: ['sofa', 'couch', 'loveseat', 'sectional'],
          },
          {
            id: 'furniture_chair',
            subcategoryId: 'household_furniture',
            name: 'Chair',
            description: 'Armchairs, recliners, and accent chairs',
            defaultConditionValues: createConditionValues(75, 50, 30, 15),
            keywords: ['chair', 'armchair', 'recliner', 'accent chair'],
          },
          {
            id: 'furniture_table',
            subcategoryId: 'household_furniture',
            name: 'Table',
            description: 'Dining tables, coffee tables, and end tables',
            defaultConditionValues: createConditionValues(100, 70, 40, 20),
            keywords: ['table', 'dining table', 'coffee table', 'end table'],
          },
          {
            id: 'furniture_desk',
            subcategoryId: 'household_furniture',
            name: 'Desk',
            description: 'Office and home desks',
            defaultConditionValues: createConditionValues(80, 55, 30, 15),
            keywords: ['desk', 'writing desk', 'computer desk'],
          },
          {
            id: 'furniture_bed',
            subcategoryId: 'household_furniture',
            name: 'Bed Frame',
            description: 'Bed frames and headboards',
            defaultConditionValues: createConditionValues(150, 100, 60, 30),
            keywords: ['bed', 'bed frame', 'headboard'],
          },
          {
            id: 'furniture_dresser',
            subcategoryId: 'household_furniture',
            name: 'Dresser/Chest',
            description: 'Dressers, chests, and wardrobes',
            defaultConditionValues: createConditionValues(100, 70, 40, 20),
            keywords: ['dresser', 'chest', 'wardrobe', 'armoire'],
          },
          {
            id: 'furniture_bookshelf',
            subcategoryId: 'household_furniture',
            name: 'Bookshelf',
            description: 'Bookshelves and display cases',
            defaultConditionValues: createConditionValues(50, 35, 20, 10),
            keywords: ['bookshelf', 'bookcase', 'shelving', 'display case'],
          },
        ],
      },
      {
        id: 'household_appliances',
        categoryId: 'household',
        name: 'Appliances',
        description: 'Kitchen and household appliances',
        itemTypes: [
          {
            id: 'appliance_microwave',
            subcategoryId: 'household_appliances',
            name: 'Microwave',
            description: 'Countertop and built-in microwaves',
            defaultConditionValues: createConditionValues(40, 28, 16, 8),
            keywords: ['microwave', 'microwave oven'],
          },
          {
            id: 'appliance_toaster',
            subcategoryId: 'household_appliances',
            name: 'Toaster/Toaster Oven',
            description: 'Toasters and toaster ovens',
            defaultConditionValues: createConditionValues(20, 14, 8, 4),
            keywords: ['toaster', 'toaster oven'],
          },
          {
            id: 'appliance_blender',
            subcategoryId: 'household_appliances',
            name: 'Blender/Food Processor',
            description: 'Blenders and food processors',
            defaultConditionValues: createConditionValues(25, 18, 10, 5),
            keywords: ['blender', 'food processor', 'mixer'],
          },
          {
            id: 'appliance_coffee_maker',
            subcategoryId: 'household_appliances',
            name: 'Coffee Maker',
            description: 'Drip coffee makers and espresso machines',
            defaultConditionValues: createConditionValues(30, 20, 12, 6),
            keywords: ['coffee maker', 'espresso', 'keurig'],
          },
          {
            id: 'appliance_vacuum',
            subcategoryId: 'household_appliances',
            name: 'Vacuum Cleaner',
            description: 'Upright, canister, and robotic vacuums',
            defaultConditionValues: createConditionValues(60, 42, 24, 12),
            keywords: ['vacuum', 'vacuum cleaner', 'roomba'],
          },
        ],
      },
      {
        id: 'household_kitchenware',
        categoryId: 'household',
        name: 'Kitchenware',
        description: 'Pots, pans, dishes, and kitchen items',
        itemTypes: [
          {
            id: 'kitchen_pots_pans',
            subcategoryId: 'household_kitchenware',
            name: 'Pots/Pans Set',
            description: 'Cookware sets and individual pieces',
            defaultConditionValues: createConditionValues(40, 28, 16, 8),
            keywords: ['pots', 'pans', 'cookware', 'skillet'],
          },
          {
            id: 'kitchen_dishes',
            subcategoryId: 'household_kitchenware',
            name: 'Dish Set',
            description: 'Plates, bowls, and dinnerware sets',
            defaultConditionValues: createConditionValues(30, 20, 12, 6),
            keywords: ['dishes', 'plates', 'dinnerware', 'china'],
          },
          {
            id: 'kitchen_glassware',
            subcategoryId: 'household_kitchenware',
            name: 'Glassware Set',
            description: 'Drinking glasses and stemware',
            defaultConditionValues: createConditionValues(15, 10, 6, 3),
            keywords: ['glasses', 'glassware', 'stemware', 'wine glasses'],
          },
          {
            id: 'kitchen_utensils',
            subcategoryId: 'household_kitchenware',
            name: 'Utensils/Silverware',
            description: 'Flatware and kitchen utensils',
            defaultConditionValues: createConditionValues(20, 14, 8, 4),
            keywords: ['utensils', 'silverware', 'flatware', 'cutlery'],
          },
        ],
      },
      {
        id: 'household_linens',
        categoryId: 'household',
        name: 'Linens & Bedding',
        description: 'Sheets, towels, blankets, and bedding',
        itemTypes: [
          {
            id: 'linen_sheets',
            subcategoryId: 'household_linens',
            name: 'Sheet Set',
            description: 'Bed sheet sets including fitted and flat sheets',
            defaultConditionValues: createConditionValues(20, 14, 8, 4),
            keywords: ['sheets', 'bed sheets', 'sheet set'],
          },
          {
            id: 'linen_towels',
            subcategoryId: 'household_linens',
            name: 'Towel Set',
            description: 'Bath towels and hand towels',
            defaultConditionValues: createConditionValues(12, 8, 5, 2),
            keywords: ['towels', 'bath towels', 'hand towels'],
          },
          {
            id: 'linen_blanket',
            subcategoryId: 'household_linens',
            name: 'Blanket/Comforter',
            description: 'Blankets, comforters, and quilts',
            defaultConditionValues: createConditionValues(25, 18, 10, 5),
            keywords: ['blanket', 'comforter', 'quilt', 'duvet'],
          },
          {
            id: 'linen_pillows',
            subcategoryId: 'household_linens',
            name: 'Pillows',
            description: 'Bed and decorative pillows',
            defaultConditionValues: createConditionValues(10, 7, 4, 2),
            keywords: ['pillow', 'pillows', 'throw pillow'],
          },
        ],
      },
    ],
  },
  {
    id: 'electronics',
    name: 'Electronics',
    description: 'Computers, phones, TVs, and electronic devices',
    irsFormReference: 'Form 8283, Schedule A',
    subcategories: [
      {
        id: 'electronics_computers',
        categoryId: 'electronics',
        name: 'Computers',
        description: 'Desktop and laptop computers',
        itemTypes: [
          {
            id: 'computer_laptop',
            subcategoryId: 'electronics_computers',
            name: 'Laptop Computer',
            description: 'Portable laptop computers',
            defaultConditionValues: createConditionValues(200, 140, 80, 40),
            keywords: ['laptop', 'notebook', 'macbook'],
          },
          {
            id: 'computer_desktop',
            subcategoryId: 'electronics_computers',
            name: 'Desktop Computer',
            description: 'Desktop computer systems',
            defaultConditionValues: createConditionValues(150, 105, 60, 30),
            keywords: ['desktop', 'pc', 'imac', 'computer'],
          },
          {
            id: 'computer_tablet',
            subcategoryId: 'electronics_computers',
            name: 'Tablet',
            description: 'iPads and Android tablets',
            defaultConditionValues: createConditionValues(100, 70, 40, 20),
            keywords: ['tablet', 'ipad', 'android tablet'],
          },
          {
            id: 'computer_monitor',
            subcategoryId: 'electronics_computers',
            name: 'Computer Monitor',
            description: 'Computer displays and monitors',
            defaultConditionValues: createConditionValues(60, 42, 24, 12),
            keywords: ['monitor', 'display', 'screen'],
          },
        ],
      },
      {
        id: 'electronics_phones',
        categoryId: 'electronics',
        name: 'Phones',
        description: 'Cell phones and smartphones',
        itemTypes: [
          {
            id: 'phone_smartphone',
            subcategoryId: 'electronics_phones',
            name: 'Smartphone',
            description: 'iPhones and Android smartphones',
            defaultConditionValues: createConditionValues(150, 105, 60, 30),
            keywords: ['smartphone', 'iphone', 'android', 'cell phone'],
          },
        ],
      },
      {
        id: 'electronics_entertainment',
        categoryId: 'electronics',
        name: 'Entertainment',
        description: 'TVs, gaming systems, and audio equipment',
        itemTypes: [
          {
            id: 'entertainment_tv',
            subcategoryId: 'electronics_entertainment',
            name: 'Television',
            description: 'LED, LCD, and Smart TVs',
            defaultConditionValues: createConditionValues(150, 105, 60, 30),
            keywords: ['tv', 'television', 'smart tv', 'led tv'],
          },
          {
            id: 'entertainment_gaming',
            subcategoryId: 'electronics_entertainment',
            name: 'Gaming Console',
            description: 'PlayStation, Xbox, and Nintendo systems',
            defaultConditionValues: createConditionValues(100, 70, 40, 20),
            keywords: ['gaming', 'playstation', 'xbox', 'nintendo', 'console'],
          },
          {
            id: 'entertainment_speakers',
            subcategoryId: 'electronics_entertainment',
            name: 'Speakers/Sound System',
            description: 'Speakers, soundbars, and audio systems',
            defaultConditionValues: createConditionValues(50, 35, 20, 10),
            keywords: ['speakers', 'soundbar', 'audio', 'stereo'],
          },
        ],
      },
    ],
  },
  {
    id: 'sporting_goods',
    name: 'Sporting Goods',
    description: 'Sports equipment and outdoor gear',
    irsFormReference: 'Form 8283, Schedule A',
    subcategories: [
      {
        id: 'sports_equipment',
        categoryId: 'sporting_goods',
        name: 'Sports Equipment',
        description: 'Equipment for various sports',
        itemTypes: [
          {
            id: 'sports_golf',
            subcategoryId: 'sports_equipment',
            name: 'Golf Clubs/Bag',
            description: 'Golf clubs, bags, and accessories',
            defaultConditionValues: createConditionValues(100, 70, 40, 20),
            keywords: ['golf', 'golf clubs', 'golf bag'],
          },
          {
            id: 'sports_bicycle',
            subcategoryId: 'sports_equipment',
            name: 'Bicycle',
            description: 'Road, mountain, and hybrid bikes',
            defaultConditionValues: createConditionValues(150, 105, 60, 30),
            keywords: ['bicycle', 'bike', 'cycling'],
          },
          {
            id: 'sports_skis',
            subcategoryId: 'sports_equipment',
            name: 'Skis/Snowboard',
            description: 'Skiing and snowboarding equipment',
            defaultConditionValues: createConditionValues(100, 70, 40, 20),
            keywords: ['skis', 'snowboard', 'skiing'],
          },
          {
            id: 'sports_tennis',
            subcategoryId: 'sports_equipment',
            name: 'Tennis Racket',
            description: 'Tennis rackets and equipment',
            defaultConditionValues: createConditionValues(30, 20, 12, 6),
            keywords: ['tennis', 'racket', 'racquet'],
          },
        ],
      },
      {
        id: 'sports_fitness',
        categoryId: 'sporting_goods',
        name: 'Fitness Equipment',
        description: 'Home gym and fitness equipment',
        itemTypes: [
          {
            id: 'fitness_weights',
            subcategoryId: 'sports_fitness',
            name: 'Weights/Dumbbells',
            description: 'Free weights and weight sets',
            defaultConditionValues: createConditionValues(50, 35, 20, 10),
            keywords: ['weights', 'dumbbells', 'barbells'],
          },
          {
            id: 'fitness_treadmill',
            subcategoryId: 'sports_fitness',
            name: 'Treadmill',
            description: 'Treadmills and running machines',
            defaultConditionValues: createConditionValues(200, 140, 80, 40),
            keywords: ['treadmill', 'running machine'],
          },
          {
            id: 'fitness_bike',
            subcategoryId: 'sports_fitness',
            name: 'Exercise Bike',
            description: 'Stationary and spin bikes',
            defaultConditionValues: createConditionValues(100, 70, 40, 20),
            keywords: ['exercise bike', 'stationary bike', 'spin bike'],
          },
        ],
      },
    ],
  },
  {
    id: 'books_media',
    name: 'Books & Media',
    description: 'Books, CDs, DVDs, and other media',
    irsFormReference: 'Form 8283, Schedule A',
    subcategories: [
      {
        id: 'books',
        categoryId: 'books_media',
        name: 'Books',
        description: 'Hardcover, paperback, and textbooks',
        itemTypes: [
          {
            id: 'book_hardcover',
            subcategoryId: 'books',
            name: 'Hardcover Book',
            description: 'Hardcover fiction and non-fiction books',
            defaultConditionValues: createConditionValues(8, 5, 3, 1),
            keywords: ['hardcover', 'book', 'novel'],
          },
          {
            id: 'book_paperback',
            subcategoryId: 'books',
            name: 'Paperback Book',
            description: 'Paperback fiction and non-fiction books',
            defaultConditionValues: createConditionValues(4, 3, 2, 1),
            keywords: ['paperback', 'book', 'novel'],
          },
          {
            id: 'book_textbook',
            subcategoryId: 'books',
            name: 'Textbook',
            description: 'Educational and academic textbooks',
            defaultConditionValues: createConditionValues(20, 14, 8, 4),
            keywords: ['textbook', 'educational', 'academic'],
          },
        ],
      },
      {
        id: 'media',
        categoryId: 'books_media',
        name: 'Media',
        description: 'CDs, DVDs, and video games',
        itemTypes: [
          {
            id: 'media_cd',
            subcategoryId: 'media',
            name: 'CD',
            description: 'Music CDs',
            defaultConditionValues: createConditionValues(3, 2, 1, 0.5),
            keywords: ['cd', 'music cd', 'album'],
          },
          {
            id: 'media_dvd',
            subcategoryId: 'media',
            name: 'DVD/Blu-ray',
            description: 'Movies and TV shows on disc',
            defaultConditionValues: createConditionValues(5, 3, 2, 1),
            keywords: ['dvd', 'blu-ray', 'movie', 'disc'],
          },
          {
            id: 'media_video_game',
            subcategoryId: 'media',
            name: 'Video Game',
            description: 'Video games for various platforms',
            defaultConditionValues: createConditionValues(15, 10, 6, 3),
            keywords: ['video game', 'game', 'ps5', 'xbox', 'nintendo'],
          },
        ],
      },
    ],
  },
  {
    id: 'toys_games',
    name: 'Toys & Games',
    description: 'Toys, games, and puzzles',
    irsFormReference: 'Form 8283, Schedule A',
    subcategories: [
      {
        id: 'toys',
        categoryId: 'toys_games',
        name: 'Toys',
        description: 'Children toys and playsets',
        itemTypes: [
          {
            id: 'toy_action_figure',
            subcategoryId: 'toys',
            name: 'Action Figures/Dolls',
            description: 'Action figures, dolls, and collectibles',
            defaultConditionValues: createConditionValues(8, 5, 3, 1),
            keywords: ['action figure', 'doll', 'barbie', 'toy'],
          },
          {
            id: 'toy_building_blocks',
            subcategoryId: 'toys',
            name: 'Building Blocks/LEGO',
            description: 'Building sets and construction toys',
            defaultConditionValues: createConditionValues(20, 14, 8, 4),
            keywords: ['lego', 'building blocks', 'construction'],
          },
          {
            id: 'toy_stuffed_animal',
            subcategoryId: 'toys',
            name: 'Stuffed Animal',
            description: 'Plush toys and stuffed animals',
            defaultConditionValues: createConditionValues(5, 3, 2, 1),
            keywords: ['stuffed animal', 'plush', 'teddy bear'],
          },
        ],
      },
      {
        id: 'games_puzzles',
        categoryId: 'toys_games',
        name: 'Games & Puzzles',
        description: 'Board games, card games, and puzzles',
        itemTypes: [
          {
            id: 'game_board',
            subcategoryId: 'games_puzzles',
            name: 'Board Game',
            description: 'Board games for all ages',
            defaultConditionValues: createConditionValues(10, 7, 4, 2),
            keywords: ['board game', 'game', 'monopoly'],
          },
          {
            id: 'game_puzzle',
            subcategoryId: 'games_puzzles',
            name: 'Puzzle',
            description: 'Jigsaw puzzles and brain teasers',
            defaultConditionValues: createConditionValues(5, 3, 2, 1),
            keywords: ['puzzle', 'jigsaw'],
          },
        ],
      },
    ],
  },
  {
    id: 'vehicles',
    name: 'Vehicles',
    description: 'Cars, boats, and other vehicles (special valuation rules apply)',
    irsFormReference: 'Form 1098-C, Form 8283',
    subcategories: [
      {
        id: 'vehicles_cars',
        categoryId: 'vehicles',
        name: 'Cars & Trucks',
        description: 'Automobiles and trucks',
        itemTypes: [
          {
            id: 'vehicle_car',
            subcategoryId: 'vehicles_cars',
            name: 'Car/Truck',
            description: 'Passenger vehicles (requires qualified appraisal if over $5,000)',
            defaultConditionValues: createConditionValues(5000, 3500, 2000, 1000),
            keywords: ['car', 'truck', 'vehicle', 'automobile'],
          },
        ],
      },
      {
        id: 'vehicles_boats',
        categoryId: 'vehicles',
        name: 'Boats',
        description: 'Boats and watercraft',
        itemTypes: [
          {
            id: 'vehicle_boat',
            subcategoryId: 'vehicles_boats',
            name: 'Boat',
            description: 'Boats and watercraft (requires qualified appraisal if over $5,000)',
            defaultConditionValues: createConditionValues(3000, 2100, 1200, 600),
            keywords: ['boat', 'watercraft', 'yacht'],
          },
        ],
      },
    ],
  },
  {
    id: 'art_collectibles',
    name: 'Art & Collectibles',
    description: 'Artwork, antiques, and collectible items (special valuation rules apply)',
    irsFormReference: 'Form 8283 Section B',
    subcategories: [
      {
        id: 'art',
        categoryId: 'art_collectibles',
        name: 'Artwork',
        description: 'Paintings, sculptures, and art pieces',
        itemTypes: [
          {
            id: 'art_painting',
            subcategoryId: 'art',
            name: 'Painting',
            description: 'Original paintings and prints (requires appraisal if over $5,000)',
            defaultConditionValues: createConditionValues(100, 70, 40, 20),
            keywords: ['painting', 'art', 'canvas', 'print'],
          },
          {
            id: 'art_sculpture',
            subcategoryId: 'art',
            name: 'Sculpture',
            description: 'Sculptures and 3D art (requires appraisal if over $5,000)',
            defaultConditionValues: createConditionValues(75, 52, 30, 15),
            keywords: ['sculpture', 'statue', '3d art'],
          },
        ],
      },
      {
        id: 'collectibles',
        categoryId: 'art_collectibles',
        name: 'Collectibles',
        description: 'Antiques, coins, and memorabilia',
        itemTypes: [
          {
            id: 'collectible_antique',
            subcategoryId: 'collectibles',
            name: 'Antique',
            description: 'Antique furniture and items (requires appraisal if over $5,000)',
            defaultConditionValues: createConditionValues(200, 140, 80, 40),
            keywords: ['antique', 'vintage', 'heirloom'],
          },
          {
            id: 'collectible_coins',
            subcategoryId: 'collectibles',
            name: 'Coin Collection',
            description: 'Collectible coins (requires appraisal if over $5,000)',
            defaultConditionValues: createConditionValues(100, 70, 40, 20),
            keywords: ['coins', 'numismatic', 'currency'],
          },
        ],
      },
    ],
  },
];

// Helper functions for working with categories
export const getCategoryById = (categoryId: string): WriteOffCategory | undefined =>
  TAX_WRITE_OFF_CATEGORIES.find((cat) => cat.id === categoryId);

export const getSubcategoryById = (
  categoryId: string,
  subcategoryId: string
) => {
  const category = getCategoryById(categoryId);
  return category?.subcategories.find((sub) => sub.id === subcategoryId);
};

export const getItemTypeById = (
  categoryId: string,
  subcategoryId: string,
  itemTypeId: string
) => {
  const subcategory = getSubcategoryById(categoryId, subcategoryId);
  return subcategory?.itemTypes.find((item) => item.id === itemTypeId);
};

export const getAllItemTypes = () => {
  const itemTypes: Array<{
    category: WriteOffCategory;
    subcategory: typeof TAX_WRITE_OFF_CATEGORIES[0]['subcategories'][0];
    itemType: typeof TAX_WRITE_OFF_CATEGORIES[0]['subcategories'][0]['itemTypes'][0];
  }> = [];

  TAX_WRITE_OFF_CATEGORIES.forEach((category) => {
    category.subcategories.forEach((subcategory) => {
      subcategory.itemTypes.forEach((itemType) => {
        itemTypes.push({ category, subcategory, itemType });
      });
    });
  });

  return itemTypes;
};

export const searchItemTypes = (query: string) => {
  const lowerQuery = query.toLowerCase();
  return getAllItemTypes().filter(
    ({ category, subcategory, itemType }) =>
      itemType.name.toLowerCase().includes(lowerQuery) ||
      itemType.keywords.some((kw) => kw.toLowerCase().includes(lowerQuery)) ||
      subcategory.name.toLowerCase().includes(lowerQuery) ||
      category.name.toLowerCase().includes(lowerQuery)
  );
};
