import { DatabaseSync } from 'node:sqlite';
import crypto from 'node:crypto';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const DB_PATH = path.join(__dirname, 'tra.db');

export const db = new DatabaseSync(DB_PATH);
db.exec('PRAGMA foreign_keys = ON;');

export function hashPassword(password, salt = crypto.randomBytes(16).toString('hex')) {
  const hash = crypto.scryptSync(password, salt, 64).toString('hex');
  return { salt, hash };
}

export function verifyPassword(password, salt, expectedHash) {
  const actual = crypto.scryptSync(password, salt, 64);
  const expected = Buffer.from(expectedHash, 'hex');
  if (actual.length !== expected.length) return false;
  return crypto.timingSafeEqual(actual, expected);
}

export const CATEGORIES = [
  'Bridal Lehengas',
  'Bridesmaid Lehengas',
  'Designer Gowns',
  'Pre-Wedding Dresses',
  'Maternity Gowns',
  'Party Wear',
  'Ethnic Wear',
  'Blazers',
  'Jewellery'
];

export function initDatabase() {
  db.exec(`
    CREATE TABLE IF NOT EXISTS admins (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      username TEXT NOT NULL UNIQUE COLLATE NOCASE,
      password_hash TEXT NOT NULL,
      salt TEXT NOT NULL,
      display_name TEXT NOT NULL,
      role TEXT NOT NULL DEFAULT 'Owner',
      created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
    );

    CREATE TABLE IF NOT EXISTS products (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT NOT NULL,
      sku TEXT NOT NULL UNIQUE,
      category TEXT NOT NULL,
      description TEXT NOT NULL,
      fabric TEXT NOT NULL DEFAULT 'Pure Silk & Zardozi',
      color TEXT NOT NULL DEFAULT 'Emerald & Gold',
      sizes_json TEXT NOT NULL DEFAULT '["S","M","L"]',
      rental_price INTEGER NOT NULL,
      extra_day_price INTEGER NOT NULL DEFAULT 600,
      security_deposit INTEGER NOT NULL DEFAULT 3000,
      retail_price INTEGER NOT NULL DEFAULT 25000,
      stock_qty INTEGER NOT NULL DEFAULT 1,
      status TEXT NOT NULL DEFAULT 'available',
      image_url TEXT NOT NULL,
      gallery_json TEXT NOT NULL DEFAULT '[]',
      featured INTEGER NOT NULL DEFAULT 0,
      care_instructions TEXT NOT NULL DEFAULT 'Complimentary steam-press & dry-clean included after return.',
      created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
      updated_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
    );

    CREATE TABLE IF NOT EXISTS bookings (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      booking_code TEXT NOT NULL UNIQUE,
      customer_name TEXT NOT NULL,
      customer_phone TEXT NOT NULL,
      customer_email TEXT DEFAULT '',
      city TEXT NOT NULL DEFAULT 'Thane, Maharashtra',
      start_date TEXT NOT NULL,
      end_date TEXT NOT NULL,
      rental_days INTEGER NOT NULL,
      items_json TEXT NOT NULL,
      subtotal_rent INTEGER NOT NULL,
      total_deposit INTEGER NOT NULL,
      total_payable INTEGER NOT NULL,
      delivery_mode TEXT NOT NULL DEFAULT 'Boutique Pickup (Thane)',
      notes TEXT DEFAULT '',
      status TEXT NOT NULL DEFAULT 'confirmed',
      created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
    );

    CREATE TABLE IF NOT EXISTS booking_items (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      booking_id INTEGER NOT NULL REFERENCES bookings(id) ON DELETE CASCADE,
      product_id INTEGER NOT NULL REFERENCES products(id) ON DELETE CASCADE,
      size TEXT NOT NULL,
      quantity INTEGER NOT NULL DEFAULT 1,
      start_date TEXT NOT NULL,
      end_date TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS reviews (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      customer_name TEXT NOT NULL,
      location TEXT NOT NULL,
      outfit_rented TEXT NOT NULL,
      category TEXT NOT NULL,
      rating INTEGER NOT NULL CHECK(rating BETWEEN 1 AND 5),
      comment TEXT NOT NULL,
      verified INTEGER NOT NULL DEFAULT 1,
      created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
    );

    CREATE TABLE IF NOT EXISTS inquiries (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT NOT NULL,
      phone TEXT NOT NULL,
      email TEXT DEFAULT '',
      occasion TEXT NOT NULL,
      preferred_date TEXT DEFAULT '',
      message TEXT NOT NULL,
      created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
    );
  `);

  seedAdmins();
  seedProducts();
  seedReviews();
}

function seedAdmins() {
  const count = db.prepare('SELECT COUNT(*) AS count FROM admins').get().count;
  if (count === 0) {
    const { salt, hash } = hashPassword('TRA@2026');
    db.prepare(`
      INSERT INTO admins (username, password_hash, salt, display_name, role)
      VALUES (?, ?, ?, ?, ?)
    `).run('admin', hash, salt, 'Boutique Owner (Thane)', 'Founder & Admin');
  }
}

function seedProducts() {
  const count = db.prepare('SELECT COUNT(*) AS count FROM products').get().count;
  if (count > 0) return;

  const seedItems = [
    {
      name: 'Maharani Emerald Zardozi Bridal Lehenga',
      sku: 'TRA-BL-101',
      category: 'Bridal Lehengas',
      description:
        'Our signature royal deep-emerald raw silk bridal lehenga hand-embroidered with antique gold zardozi, dabka, and nakshi motifs. Paired with a sculpted sweetheart blouse and twin scalloped organza dupattas.',
      fabric: 'Pure Raw Silk & Organza Dupatta',
      color: 'Royal Emerald & Antique Gold',
      sizes: ['S', 'M', 'L', 'Custom Fit'],
      rental_price: 8500,
      extra_day_price: 1500,
      security_deposit: 8000,
      retail_price: 145000,
      stock_qty: 2,
      featured: 1,
      image_url: '/images/bridal-lehenga.jpg',
      care_instructions: 'Includes complimentary in-boutique Thane custom fitting, latkan styling & post-event dry cleaning.'
    },
    {
      name: 'Noor-e-Sahar Crimson & Gold Bridal Lehenga',
      sku: 'TRA-BL-102',
      category: 'Bridal Lehengas',
      description:
        'Opulent heritage bridal lehenga crafted in velvet and silk panels with architectural dome embroidery and rich gota-patti border detailing for a timeless wedding phera look.',
      fabric: 'Micro Velvet & Silk',
      color: 'Deep Crimson & Champagne Gold',
      sizes: ['S', 'M', 'L'],
      rental_price: 7800,
      extra_day_price: 1400,
      security_deposit: 7500,
      retail_price: 128000,
      stock_qty: 1,
      featured: 1,
      image_url: '/images/bridal-lehenga.jpg',
      care_instructions: 'Complimentary blouse margin adjustment at our Ghodbunder Road, Thane studio.'
    },
    {
      name: 'Chandni Sage & Blush Floral Bridesmaid Lehenga',
      sku: 'TRA-BM-201',
      category: 'Bridesmaid Lehengas',
      description:
        'Feather-light pastel sage and champagne sequin lehenga designed for twirling through sangeet and mehendi celebrations. Features delicate mirror-work bustier and ruffled net dupatta.',
      fabric: 'Georgette & Soft Tulle',
      color: 'Sage Emerald & Champagne Blush',
      sizes: ['XS', 'S', 'M', 'L', 'XL'],
      rental_price: 3200,
      extra_day_price: 650,
      security_deposit: 3000,
      retail_price: 42000,
      stock_qty: 3,
      featured: 1,
      image_url: '/images/bridesmaid-lehenga.jpg',
      care_instructions: 'Includes matching potli pouch option and complimentary steam-finishing before pickup.'
    },
    {
      name: 'Aurelia Champagne Beaded Couture Gown',
      sku: 'TRA-DG-301',
      category: 'Designer Gowns',
      description:
        'Floor-sweeping couture evening gown hand-embellished with champagne crystal beadwork and emerald silk drape accents. Sculpted bodice with subtle mermaid flare for receptions and cocktail galas.',
      fabric: 'Silk Satin & Hand-Beaded Tulle',
      color: 'Champagne Gold & Emerald',
      sizes: ['XS', 'S', 'M', 'L'],
      rental_price: 4500,
      extra_day_price: 900,
      security_deposit: 4500,
      retail_price: 68000,
      stock_qty: 2,
      featured: 1,
      image_url: '/images/designer-gown.jpg',
      care_instructions: 'Custom hemline pinning available during your Thane boutique trial.'
    },
    {
      name: 'Elysian Ivory Cascading Trail Pre-Wedding Gown',
      sku: 'TRA-PW-401',
      category: 'Pre-Wedding Dresses',
      description:
        'Breathtaking 8-foot layered ivory & champagne tulle trail gown engineered for dramatic wind-swept pre-wedding shoots at beaches, forts, or heritage estates.',
      fabric: 'Layered French Tulle & Satin',
      color: 'Ivory Champagne',
      sizes: ['S', 'M', 'L', 'Free Size (Corset Back)'],
      rental_price: 3800,
      extra_day_price: 800,
      security_deposit: 4000,
      retail_price: 54000,
      stock_qty: 2,
      featured: 1,
      image_url: '/images/pre-wedding-dress.jpg',
      care_instructions: 'Packed in an easy-travel garment bag for outstation pre-wedding shoots.'
    },
    {
      name: 'Serene Blush Silk Chiffon Maternity Gown',
      sku: 'TRA-MG-501',
      category: 'Maternity Gowns',
      description:
        'Graceful empire-waist maternity photoshoot gown with dreamy off-shoulder draped sleeves and flowing chiffon skirt that flatters every bump comfortably.',
      fabric: 'Breathable Silk Chiffon & Jersey Lining',
      color: 'Soft Blush Ivory',
      sizes: ['S', 'M', 'L', 'XL', 'Free Size (Elastic Empire)'],
      rental_price: 2400,
      extra_day_price: 500,
      security_deposit: 2500,
      retail_price: 26000,
      stock_qty: 2,
      featured: 0,
      image_url: '/images/maternity-gown.jpg',
      care_instructions: 'Ultra-soft hypoallergenic lining, sanitized and steamed before every rental.'
    },
    {
      name: 'Midnight Emerald Sequined Cocktail Saree Gown',
      sku: 'TRA-PW-601',
      category: 'Party Wear',
      description:
        'Effortless pre-draped cocktail saree gown drenched in tonal emerald and champagne micro-sequins with a sculpted slit silhouette—wear in 60 seconds with zero pleating hassle.',
      fabric: 'Stretch Georgette & Micro-Sequins',
      color: 'Deep Emerald & Champagne',
      sizes: ['XS', 'S', 'M', 'L'],
      rental_price: 2900,
      extra_day_price: 600,
      security_deposit: 3000,
      retail_price: 36000,
      stock_qty: 2,
      featured: 1,
      image_url: '/images/party-wear.jpg',
      care_instructions: 'Pre-stitched pleats for instant drape; dry cleaning included.'
    },
    {
      name: 'Zara Ivory & Emerald Banarasi Anarkali Set',
      sku: 'TRA-EW-701',
      category: 'Ethnic Wear',
      description:
        'Regal floor-length ivory chanderi silk Anarkali adorned with emerald Banarasi brocade borders and a sheer gold-edged organza dupatta—ideal for poojas, engagements, and festive soirées.',
      fabric: 'Chanderi Silk & Banarasi Brocade',
      color: 'Alabaster Ivory & Emerald',
      sizes: ['S', 'M', 'L', 'XL'],
      rental_price: 2600,
      extra_day_price: 550,
      security_deposit: 2500,
      retail_price: 32000,
      stock_qty: 2,
      featured: 0,
      image_url: '/images/ethnic-wear.jpg',
      care_instructions: 'Comes with churidar & dupatta; complimentary minor length tacking.'
    },
    {
      name: 'Savile Ivory & Gold-Crest Tailored Blazer Set',
      sku: 'TRA-BZ-801',
      category: 'Blazers',
      description:
        'Architectural double-breasted ivory wool-silk women’s power blazer paired with high-waisted tailored trousers and antique gold buttons—sharp elegance for corporate galas, cocktail dinners, or haldi-brunch styling.',
      fabric: 'Italian Wool-Silk Blend',
      color: 'Alabaster Ivory & Gold Hardware',
      sizes: ['XS', 'S', 'M', 'L'],
      rental_price: 2100,
      extra_day_price: 450,
      security_deposit: 2000,
      retail_price: 28000,
      stock_qty: 2,
      featured: 0,
      image_url: '/images/blazer.jpg',
      care_instructions: 'Includes matching tailored trousers; crisp steam press guaranteed.'
    },
    {
      name: 'Rajwada Kundan & Emerald Bridal Jewellery Set',
      sku: 'TRA-JW-901',
      category: 'Jewellery',
      description:
        'Heirloom-finish polki kundan choker, matching chandbali earrings, maang tikka, and passaa plated in 22k antique gold tones with emerald drops to complete your rental ensemble.',
      fabric: '22k Gold-Plated Brass & Polki Stones',
      color: 'Antique Gold & Emerald Drops',
      sizes: ['Free Size'],
      rental_price: 1500,
      extra_day_price: 350,
      security_deposit: 2000,
      retail_price: 22000,
      stock_qty: 3,
      featured: 0,
      image_url: '/images/bridal-lehenga.jpg',
      care_instructions: 'Sanitized velvet jewel box provided; keep away from perfume.'
    }
  ];

  const insert = db.prepare(`
    INSERT INTO products (
      name, sku, category, description, fabric, color, sizes_json,
      rental_price, extra_day_price, security_deposit, retail_price,
      stock_qty, status, image_url, featured, care_instructions
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'available', ?, ?, ?)
  `);

  for (const item of seedItems) {
    insert.run(
      item.name,
      item.sku,
      item.category,
      item.description,
      item.fabric,
      item.color,
      JSON.stringify(item.sizes),
      item.rental_price,
      item.extra_day_price,
      item.security_deposit,
      item.retail_price,
      item.stock_qty,
      item.image_url,
      item.featured,
      item.care_instructions
    );
  }
}

function seedReviews() {
  const count = db.prepare('SELECT COUNT(*) AS count FROM reviews').get().count;
  if (count > 0) return;

  const seed = [
    {
      customer_name: 'Aishwarya Deshmukh',
      location: 'Hiranandani Estate, Thane',
      outfit_rented: 'Maharani Emerald Zardozi Bridal Lehenga',
      category: 'Bridal Lehengas',
      rating: 5,
      comment:
        'Saved over ₹1.3 Lakh on my wedding lehenga without compromising a single detail! The Thane boutique team tailored the blouse margins in 24 hours and the embroidery looked brand new.'
    },
    {
      customer_name: 'Rhea Kulkarni',
      location: 'Vasant Vihar, Thane West',
      outfit_rented: 'Elysian Ivory Cascading Trail Pre-Wedding Gown',
      category: 'Pre-Wedding Dresses',
      rating: 5,
      comment:
        'Booked the ivory trail gown for our Lonavala pre-wedding shoot. Super hygienic packaging, smooth WhatsApp coordination, and the deposit was refunded the very afternoon I returned it.'
    },
    {
      customer_name: 'Sneha Nair',
      location: 'Majiwada, Thane',
      outfit_rented: 'Serene Blush Silk Chiffon Maternity Gown',
      category: 'Maternity Gowns',
      rating: 5,
      comment:
        'I didn’t want to spend ₹25k on a gown for a one-day maternity shoot. The Rental Attire had the softest blush chiffon gown, fitted like a dream, and felt so comfortable!'
    },
    {
      customer_name: 'Priya Joshi & Bridesmaids',
      location: 'Pokhran Road 2, Thane',
      outfit_rented: 'Chandni Sage & Blush Floral Bridesmaid Lehenga',
      category: 'Bridesmaid Lehengas',
      rating: 5,
      comment:
        'Four of us rented coordinated bridesmaid lehengas for my sister’s sangeet. Everyone asked which designer we bought them from! Seamless date reservation right from their site.'
    },
    {
      customer_name: 'Meera Shetty',
      location: 'Powai, Mumbai',
      outfit_rented: 'Savile Ivory & Gold-Crest Tailored Blazer Set',
      category: 'Blazers',
      rating: 5,
      comment:
        'Rented the ivory blazer set for an awards night in BKC. Sharp Italian tailoring, zero creases, and super easy pickup from Thane.'
    }
  ];

  const insert = db.prepare(`
    INSERT INTO reviews (customer_name, location, outfit_rented, category, rating, comment, verified)
    VALUES (?, ?, ?, ?, ?, ?, 1)
  `);

  for (const r of seed) {
    insert.run(r.customer_name, r.location, r.outfit_rented, r.category, r.rating, r.comment);
  }
}
