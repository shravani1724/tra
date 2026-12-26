// Local browser persistence engine used automatically when deployed statically
// (e.g. Cloudflare Pages preview) without a connected backend API.

const KEYS = {
  PRODUCTS: 'tra_local_products_v1',
  BOOKINGS: 'tra_local_bookings_v1',
  REVIEWS: 'tra_local_reviews_v1',
  INQUIRIES: 'tra_local_inquiries_v1',
  ADMIN_SESSION: 'tra_local_admin_session_v1'
};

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

const SEED_PRODUCTS = [
  {
    id: 1,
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
    status: 'available',
    image_url: '/images/bridal-lehenga.jpg',
    gallery: [],
    featured: true,
    care_instructions:
      'Includes complimentary in-boutique Thane custom fitting, latkan styling & post-event dry cleaning.'
  },
  {
    id: 2,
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
    status: 'available',
    image_url: '/images/bridal-lehenga.jpg',
    gallery: [],
    featured: true,
    care_instructions: 'Complimentary blouse margin adjustment at our Ghodbunder Road, Thane studio.'
  },
  {
    id: 3,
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
    status: 'available',
    image_url: '/images/bridesmaid-lehenga.jpg',
    gallery: [],
    featured: true,
    care_instructions: 'Includes matching potli pouch option and complimentary steam-finishing before pickup.'
  },
  {
    id: 4,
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
    status: 'available',
    image_url: '/images/designer-gown.jpg',
    gallery: [],
    featured: true,
    care_instructions: 'Custom hemline pinning available during your Thane boutique trial.'
  },
  {
    id: 5,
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
    status: 'available',
    image_url: '/images/pre-wedding-dress.jpg',
    gallery: [],
    featured: true,
    care_instructions: 'Packed in an easy-travel garment bag for outstation pre-wedding shoots.'
  },
  {
    id: 6,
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
    status: 'available',
    image_url: '/images/maternity-gown.jpg',
    gallery: [],
    featured: false,
    care_instructions: 'Ultra-soft hypoallergenic lining, sanitized and steamed before every rental.'
  },
  {
    id: 7,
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
    status: 'available',
    image_url: '/images/party-wear.jpg',
    gallery: [],
    featured: true,
    care_instructions: 'Pre-stitched pleats for instant drape; dry cleaning included.'
  },
  {
    id: 8,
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
    status: 'available',
    image_url: '/images/ethnic-wear.jpg',
    gallery: [],
    featured: false,
    care_instructions: 'Comes with churidar & dupatta; complimentary minor length tacking.'
  },
  {
    id: 9,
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
    status: 'available',
    image_url: '/images/blazer.jpg',
    gallery: [],
    featured: false,
    care_instructions: 'Includes matching tailored trousers; crisp steam press guaranteed.'
  },
  {
    id: 10,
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
    status: 'available',
    image_url: '/images/bridal-lehenga.jpg',
    gallery: [],
    featured: false,
    care_instructions: 'Sanitized velvet jewel box provided; keep away from perfume.'
  }
];

const SEED_REVIEWS = [
  {
    id: 1,
    customer_name: 'Aishwarya Deshmukh',
    location: 'Hiranandani Estate, Thane',
    outfit_rented: 'Maharani Emerald Zardozi Bridal Lehenga',
    category: 'Bridal Lehengas',
    rating: 5,
    comment:
      'Saved over ₹1.3 Lakh on my wedding lehenga without compromising a single detail! The Thane boutique team tailored the blouse margins in 24 hours and the embroidery looked brand new.'
  },
  {
    id: 2,
    customer_name: 'Rhea Kulkarni',
    location: 'Vasant Vihar, Thane West',
    outfit_rented: 'Elysian Ivory Cascading Trail Pre-Wedding Gown',
    category: 'Pre-Wedding Dresses',
    rating: 5,
    comment:
      'Booked the ivory trail gown for our Lonavala pre-wedding shoot. Super hygienic packaging, smooth WhatsApp coordination, and the deposit was refunded the very afternoon I returned it.'
  },
  {
    id: 3,
    customer_name: 'Sneha Nair',
    location: 'Majiwada, Thane',
    outfit_rented: 'Serene Blush Silk Chiffon Maternity Gown',
    category: 'Maternity Gowns',
    rating: 5,
    comment:
      'I didn’t want to spend ₹25k on a gown for a one-day maternity shoot. The Rental Attire had the softest blush chiffon gown, fitted like a dream, and felt so comfortable!'
  },
  {
    id: 4,
    customer_name: 'Priya Joshi & Bridesmaids',
    location: 'Pokhran Road 2, Thane',
    outfit_rented: 'Chandni Sage & Blush Floral Bridesmaid Lehenga',
    category: 'Bridesmaid Lehengas',
    rating: 5,
    comment:
      'Four of us rented coordinated bridesmaid lehengas for my sister’s sangeet. Everyone asked which designer we bought them from! Seamless date reservation right from their site.'
  },
  {
    id: 5,
    customer_name: 'Meera Shetty',
    location: 'Powai, Mumbai',
    outfit_rented: 'Savile Ivory & Gold-Crest Tailored Blazer Set',
    category: 'Blazers',
    rating: 5,
    comment:
      'Rented the ivory blazer set for an awards night in BKC. Sharp Italian tailoring, zero creases, and super easy pickup from Thane.'
  }
];

function readList(key, seed = null) {
  try {
    const raw = localStorage.getItem(key);
    if (raw) return JSON.parse(raw);
  } catch {
    // ignore
  }
  if (seed !== null) {
    localStorage.setItem(key, JSON.stringify(seed));
    return seed;
  }
  return [];
}

function writeList(key, data) {
  localStorage.setItem(key, JSON.stringify(data));
}

function getBookedQty(productId, startDate, endDate, bookings) {
  const today = new Date().toISOString().slice(0, 10);
  let total = 0;
  for (const b of bookings) {
    if (!['pending', 'confirmed', 'picked_up'].includes(b.status)) continue;
    const overlaps =
      startDate && endDate ? b.start_date <= endDate && b.end_date >= startDate : b.end_date >= today;
    if (!overlaps) continue;
    for (const it of b.items || []) {
      if (Number(it.product_id) === Number(productId)) {
        total += Number(it.quantity || 1);
      }
    }
  }
  return total;
}

function enrichProduct(prod, startDate, endDate, bookings) {
  const booked_qty = getBookedQty(prod.id, startDate, endDate, bookings);
  const available_qty = prod.status === 'available' ? Math.max(0, Number(prod.stock_qty) - booked_qty) : 0;
  return {
    ...prod,
    booked_qty,
    available_qty,
    in_stock: prod.status === 'available' && available_qty > 0
  };
}

function calculateDays(startDate, endDate) {
  const s = new Date(`${startDate}T00:00:00Z`);
  const e = new Date(`${endDate}T00:00:00Z`);
  if (Number.isNaN(s.getTime()) || Number.isNaN(e.getTime()) || e < s) return null;
  return Math.floor((e - s) / 86400000) + 1;
}

function requireLocalAdmin() {
  const token = localStorage.getItem('tra_admin_token');
  if (!token || !token.startsWith('local-admin-')) {
    throw new Error('Authentication required. Please log in as admin.');
  }
}

export const localStore = {
  getCategories() {
    const products = readList(KEYS.PRODUCTS, SEED_PRODUCTS);
    return {
      categories: CATEGORIES.map((name) => ({
        name,
        count: products.filter((p) => p.category === name && p.status === 'available' && p.stock_qty > 0).length
      }))
    };
  },

  getProducts(params = {}) {
    const products = readList(KEYS.PRODUCTS, SEED_PRODUCTS);
    const bookings = readList(KEYS.BOOKINGS, []);
    const { category, search, featured, startDate, endDate, availableOnly } = params;

    let list = products.map((p) => enrichProduct(p, startDate, endDate, bookings));
    if (category && category !== 'All') {
      list = list.filter((p) => p.category === category);
    }
    if (featured === 'true') {
      list = list.filter((p) => Boolean(p.featured));
    }
    if (search) {
      const q = String(search).toLowerCase();
      list = list.filter(
        (p) =>
          p.name.toLowerCase().includes(q) ||
          p.description.toLowerCase().includes(q) ||
          p.color.toLowerCase().includes(q) ||
          p.category.toLowerCase().includes(q)
      );
    }
    if (availableOnly === 'true') {
      list = list.filter((p) => p.in_stock);
    }
    list.sort((a, b) => Number(b.featured) - Number(a.featured) || b.id - a.id);
    return { products: list };
  },

  getProduct(id, params = {}) {
    const products = readList(KEYS.PRODUCTS, SEED_PRODUCTS);
    const bookings = readList(KEYS.BOOKINGS, []);
    const found = products.find((p) => Number(p.id) === Number(id));
    if (!found) throw new Error('Outfit not found in our boutique inventory.');

    const { startDate, endDate } = params;
    const product = enrichProduct(found, startDate, endDate, bookings);
    const today = new Date().toISOString().slice(0, 10);

    const upcomingBookings = bookings
      .filter(
        (b) =>
          ['pending', 'confirmed', 'picked_up'].includes(b.status) &&
          b.end_date >= today &&
          (b.items || []).some((it) => Number(it.product_id) === Number(id))
      )
      .map((b) => ({
        start_date: b.start_date,
        end_date: b.end_date
      }));

    return { product, upcomingBookings, quote: null };
  },

  createBooking(payload) {
    const {
      customer_name,
      customer_phone,
      customer_email = '',
      city = 'Thane, Maharashtra',
      start_date,
      end_date,
      delivery_mode = 'Boutique Pickup (Thane)',
      notes = '',
      items = []
    } = payload || {};

    if (!customer_name || !customer_phone || !start_date || !end_date) {
      throw new Error('Customer name, phone number, and rental dates are required.');
    }
    if (!items.length) {
      throw new Error('Your rental bag is empty. Please add outfits from our inventory.');
    }
    const rentalDays = calculateDays(start_date, end_date);
    if (!rentalDays || rentalDays < 1 || rentalDays > 30) {
      throw new Error('Please choose a valid rental window between 1 and 30 days.');
    }

    const products = readList(KEYS.PRODUCTS, SEED_PRODUCTS);
    const bookings = readList(KEYS.BOOKINGS, []);

    const qtyByProduct = new Map();
    for (const it of items) {
      const pid = Number(it.product_id);
      qtyByProduct.set(pid, (qtyByProduct.get(pid) || 0) + Math.max(1, Number(it.quantity || 1)));
    }

    for (const [pid, reqQty] of qtyByProduct.entries()) {
      const prod = products.find((p) => Number(p.id) === pid);
      if (!prod) throw new Error('One of the selected outfits no longer exists in inventory.');
      if (prod.status !== 'available' || prod.stock_qty <= 0) {
        throw new Error(`"${prod.name}" is currently unavailable in our inventory.`);
      }
      const booked = getBookedQty(pid, start_date, end_date, bookings);
      const avail = prod.stock_qty - booked;
      if (reqQty > avail) {
        throw new Error(
          avail <= 0
            ? `"${prod.name}" is already booked for ${start_date} to ${end_date}.`
            : `Only ${avail} piece(s) of "${prod.name}" available for ${start_date} to ${end_date}.`
        );
      }
    }

    let subtotalRent = 0;
    let totalDeposit = 0;
    const verifiedItems = items.map((it) => {
      const prod = products.find((p) => Number(p.id) === Number(it.product_id));
      const qty = Math.max(1, Number(it.quantity || 1));
      const extraDays = Math.max(0, rentalDays - 3);
      const lineRent = (prod.rental_price + extraDays * prod.extra_day_price) * qty;
      const lineDeposit = prod.security_deposit * qty;
      subtotalRent += lineRent;
      totalDeposit += lineDeposit;
      return {
        product_id: prod.id,
        product_name: prod.name,
        sku: prod.sku,
        image_url: prod.image_url,
        size: it.size || prod.sizes?.[0] || 'Free Size',
        quantity: qty,
        rental_price: prod.rental_price,
        extra_day_price: prod.extra_day_price,
        security_deposit: prod.security_deposit,
        line_rent: lineRent,
        line_deposit: lineDeposit
      };
    });

    const newBooking = {
      id: Date.now(),
      booking_code: `TRA-${new Date().getFullYear()}-${Math.floor(1000 + Math.random() * 9000)}`,
      customer_name: customer_name.trim(),
      customer_phone: customer_phone.trim(),
      customer_email: customer_email.trim(),
      city: city.trim(),
      start_date,
      end_date,
      rental_days: rentalDays,
      items: verifiedItems,
      subtotal_rent: subtotalRent,
      total_deposit: totalDeposit,
      total_payable: subtotalRent + totalDeposit,
      delivery_mode,
      notes: notes.trim(),
      status: 'confirmed',
      created_at: new Date().toISOString()
    };

    writeList(KEYS.BOOKINGS, [newBooking, ...bookings]);
    return {
      message: 'Reservation confirmed from our Thane boutique inventory!',
      booking: newBooking
    };
  },

  getReviews() {
    const reviews = readList(KEYS.REVIEWS, SEED_REVIEWS);
    const avg =
      reviews.length > 0
        ? Number((reviews.reduce((s, r) => s + Number(r.rating), 0) / reviews.length).toFixed(1))
        : 5.0;
    return { reviews, averageRating: avg, totalReviews: reviews.length };
  },

  createReview(payload) {
    const reviews = readList(KEYS.REVIEWS, SEED_REVIEWS);
    const created = {
      id: Date.now(),
      customer_name: payload.customer_name.trim(),
      location: (payload.location || 'Thane, Maharashtra').trim(),
      outfit_rented: (payload.outfit_rented || 'Boutique Ensemble').trim(),
      category: payload.category || 'Bridal Lehengas',
      rating: Math.min(5, Math.max(1, Number(payload.rating))),
      comment: payload.comment.trim(),
      verified: 1,
      created_at: new Date().toISOString()
    };
    writeList(KEYS.REVIEWS, [created, ...reviews]);
    return { review: created };
  },

  createInquiry(payload) {
    const inquiries = readList(KEYS.INQUIRIES, []);
    const created = {
      id: Date.now(),
      ...payload,
      created_at: new Date().toISOString()
    };
    writeList(KEYS.INQUIRIES, [created, ...inquiries]);
    return {
      message: 'Your inquiry has been received by our Thane boutique stylists!',
      inquiry: created
    };
  },

  adminLogin(username, password) {
    if (String(username).trim().toLowerCase() !== 'admin' || password !== 'TRA@2026') {
      throw new Error('Invalid admin name or password.');
    }
    const admin = {
      id: 1,
      username: 'admin',
      displayName: 'Boutique Owner (Thane)',
      role: 'Founder & Admin'
    };
    return { token: `local-admin-${Date.now()}`, admin };
  },

  adminMe() {
    requireLocalAdmin();
    return {
      admin: {
        id: 1,
        username: 'admin',
        displayName: 'Boutique Owner (Thane)',
        role: 'Founder & Admin'
      }
    };
  },

  adminUploadImage(file) {
    requireLocalAdmin();
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = () => resolve({ imageUrl: reader.result });
      reader.onerror = () => reject(new Error('Failed to read image file.'));
      reader.readAsDataURL(file);
    });
  },

  adminGetProducts() {
    requireLocalAdmin();
    const products = readList(KEYS.PRODUCTS, SEED_PRODUCTS);
    const bookings = readList(KEYS.BOOKINGS, []);
    return {
      products: products
        .map((p) => enrichProduct(p, null, null, bookings))
        .sort((a, b) => b.id - a.id)
    };
  },

  adminCreateProduct(payload) {
    requireLocalAdmin();
    const products = readList(KEYS.PRODUCTS, SEED_PRODUCTS);
    const newProd = {
      id: Date.now(),
      name: payload.name.trim(),
      sku: (payload.sku && payload.sku.trim()) || `TRA-${Date.now().toString().slice(-6)}`,
      category: payload.category,
      description: payload.description || `${payload.name.trim()} available for rent in Thane.`,
      fabric: payload.fabric || 'Pure Silk & Zardozi',
      color: payload.color || 'Emerald & Gold',
      sizes: Array.isArray(payload.sizes) ? payload.sizes : ['S', 'M', 'L'],
      rental_price: Number(payload.rental_price),
      extra_day_price: Number(payload.extra_day_price) || 600,
      security_deposit: Number(payload.security_deposit) || 3000,
      retail_price: Number(payload.retail_price) || 25000,
      stock_qty: Math.max(0, Number(payload.stock_qty) || 1),
      status: payload.status || 'available',
      image_url: payload.image_url,
      gallery: [],
      featured: Boolean(payload.featured),
      care_instructions:
        payload.care_instructions || 'Complimentary steam-press & dry-clean included after return.'
    };
    writeList(KEYS.PRODUCTS, [newProd, ...products]);
    return { product: enrichProduct(newProd, null, null, []) };
  },

  adminUpdateProduct(id, payload) {
    requireLocalAdmin();
    const products = readList(KEYS.PRODUCTS, SEED_PRODUCTS);
    const idx = products.findIndex((p) => Number(p.id) === Number(id));
    if (idx < 0) throw new Error('Product not found.');
    const updated = {
      ...products[idx],
      ...payload,
      id: products[idx].id
    };
    products[idx] = updated;
    writeList(KEYS.PRODUCTS, products);
    return { product: enrichProduct(updated, null, null, readList(KEYS.BOOKINGS, [])) };
  },

  adminDeleteProduct(id) {
    requireLocalAdmin();
    const products = readList(KEYS.PRODUCTS, SEED_PRODUCTS);
    writeList(
      KEYS.PRODUCTS,
      products.filter((p) => Number(p.id) !== Number(id))
    );
    return { deleted: true, id };
  },

  adminGetBookings() {
    requireLocalAdmin();
    return { bookings: readList(KEYS.BOOKINGS, []) };
  },

  adminUpdateBookingStatus(id, status) {
    requireLocalAdmin();
    const bookings = readList(KEYS.BOOKINGS, []);
    const idx = bookings.findIndex((b) => Number(b.id) === Number(id));
    if (idx < 0) throw new Error('Booking not found.');
    bookings[idx] = { ...bookings[idx], status };
    writeList(KEYS.BOOKINGS, bookings);
    return { booking: bookings[idx] };
  },

  adminGetInquiries() {
    requireLocalAdmin();
    return { inquiries: readList(KEYS.INQUIRIES, []) };
  }
};
