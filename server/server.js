import express from 'express';
import cors from 'cors';
import multer from 'multer';
import path from 'node:path';
import fs from 'node:fs';
import { fileURLToPath } from 'node:url';
import { db, initDatabase, verifyPassword, CATEGORIES } from './db.js';
import { signAdminToken, requireAdmin } from './auth.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

initDatabase();

const app = express();
const PORT = process.env.PORT || 5000;

const uploadsDir = path.join(__dirname, 'uploads');
if (!fs.existsSync(uploadsDir)) {
  fs.mkdirSync(uploadsDir, { recursive: true });
}

app.use(cors());
app.use(express.json({ limit: '10mb' }));
app.use('/uploads', express.static(uploadsDir));

// Also serve client/public/images during standalone server runs
const publicImagesDir = path.join(__dirname, '..', 'client', 'public', 'images');
if (fs.existsSync(publicImagesDir)) {
  app.use('/images', express.static(publicImagesDir));
}

const storage = multer.diskStorage({
  destination: (_req, _file, cb) => cb(null, uploadsDir),
  filename: (_req, file, cb) => {
    const ext = path.extname(file.originalname).toLowerCase() || '.jpg';
    const base = path
      .basename(file.originalname, ext)
      .replace(/[^a-zA-Z0-9-_]/g, '-')
      .slice(0, 40);
    cb(null, `${Date.now()}-${base}${ext}`);
  }
});

const upload = multer({
  storage,
  limits: { fileSize: 8 * 1024 * 1024 },
  fileFilter: (_req, file, cb) => {
    const allowed = ['image/jpeg', 'image/png', 'image/webp', 'image/jpg'];
    if (allowed.includes(file.mimetype)) {
      cb(null, true);
    } else {
      cb(new Error('Only JPG, PNG, and WebP images are allowed.'));
    }
  }
});

function parseProductRow(row, bookedQty = 0) {
  let sizes = [];
  let gallery = [];
  try {
    sizes = JSON.parse(row.sizes_json || '[]');
  } catch {
    sizes = [];
  }
  try {
    gallery = JSON.parse(row.gallery_json || '[]');
  } catch {
    gallery = [];
  }
  const availableQty = row.status === 'available' ? Math.max(0, row.stock_qty - bookedQty) : 0;
  return {
    id: row.id,
    name: row.name,
    sku: row.sku,
    category: row.category,
    description: row.description,
    fabric: row.fabric,
    color: row.color,
    sizes,
    rental_price: row.rental_price,
    extra_day_price: row.extra_day_price,
    security_deposit: row.security_deposit,
    retail_price: row.retail_price,
    stock_qty: row.stock_qty,
    booked_qty: bookedQty,
    available_qty: availableQty,
    in_stock: row.status === 'available' && availableQty > 0,
    status: row.status,
    image_url: row.image_url,
    gallery,
    featured: Boolean(row.featured),
    care_instructions: row.care_instructions,
    created_at: row.created_at,
    updated_at: row.updated_at
  };
}

function getBookedQtyForRange(productId, startDate, endDate) {
  if (!startDate || !endDate) {
    const today = new Date().toISOString().slice(0, 10);
    const row = db
      .prepare(
        `SELECT COALESCE(SUM(bi.quantity), 0) AS qty
         FROM booking_items bi
         JOIN bookings b ON b.id = bi.booking_id
         WHERE bi.product_id = ?
           AND b.status IN ('pending', 'confirmed', 'picked_up')
           AND bi.end_date >= ?`
      )
      .get(productId, today);
    return row?.qty || 0;
  }

  const row = db
    .prepare(
      `SELECT COALESCE(SUM(bi.quantity), 0) AS qty
       FROM booking_items bi
       JOIN bookings b ON b.id = bi.booking_id
       WHERE bi.product_id = ?
         AND b.status IN ('pending', 'confirmed', 'picked_up')
         AND bi.start_date <= ?
         AND bi.end_date >= ?`
    )
    .get(productId, endDate, startDate);

  return row?.qty || 0;
}

function calculateRentalDays(startDate, endDate) {
  const s = new Date(`${startDate}T00:00:00Z`);
  const e = new Date(`${endDate}T00:00:00Z`);
  if (Number.isNaN(s.getTime()) || Number.isNaN(e.getTime()) || e < s) {
    return null;
  }
  const diffMs = e.getTime() - s.getTime();
  return Math.floor(diffMs / (1000 * 60 * 60 * 24)) + 1;
}

function calculateItemRent(product, rentalDays, quantity = 1) {
  const extraDays = Math.max(0, rentalDays - 3);
  const unitRent = product.rental_price + extraDays * product.extra_day_price;
  return unitRent * quantity;
}

// Health & Categories
app.get('/api/health', (_req, res) => {
  res.json({ ok: true, service: 'The Rental Attire API', city: 'Thane, Maharashtra' });
});

app.get('/api/categories', (_req, res) => {
  const counts = db
    .prepare(
      `SELECT category, COUNT(*) AS count
       FROM products
       WHERE status = 'available' AND stock_qty > 0
       GROUP BY category`
    )
    .all();
  const countMap = Object.fromEntries(counts.map((c) => [c.category, c.count]));
  res.json({
    categories: CATEGORIES.map((name) => ({ name, count: countMap[name] || 0 }))
  });
});

// Public Product Listing (supports category, search, featured, date-range availability)
app.get('/api/products', (req, res) => {
  const { category, search, featured, startDate, endDate, availableOnly } = req.query;
  let sql = 'SELECT * FROM products WHERE 1=1';
  const params = [];

  if (category && category !== 'All') {
    sql += ' AND category = ?';
    params.push(category);
  }
  if (featured === 'true') {
    sql += ' AND featured = 1';
  }
  if (search) {
    sql += ' AND (LOWER(name) LIKE ? OR LOWER(description) LIKE ? OR LOWER(color) LIKE ? OR LOWER(category) LIKE ?)';
    const q = `%${String(search).toLowerCase()}%`;
    params.push(q, q, q, q);
  }
  if (availableOnly === 'true') {
    sql += " AND status = 'available' AND stock_qty > 0";
  }

  sql += ' ORDER BY featured DESC, id DESC';
  const rows = db.prepare(sql).all(...params);
  let products = rows.map((row) => parseProductRow(row, getBookedQtyForRange(row.id, startDate, endDate)));

  if (availableOnly === 'true') {
    products = products.filter((p) => p.in_stock);
  }

  res.json({ products });
});

// Product Details + Live Availability & Booked Date Ranges
app.get('/api/products/:id', (req, res) => {
  const id = Number(req.params.id);
  const { startDate, endDate } = req.query;
  const row = db.prepare('SELECT * FROM products WHERE id = ?').get(id);
  if (!row) {
    return res.status(404).json({ error: 'Outfit not found in our boutique inventory.' });
  }

  const bookedQty = getBookedQtyForRange(id, startDate, endDate);
  const product = parseProductRow(row, bookedQty);

  const upcomingBookings = db
    .prepare(
      `SELECT bi.start_date, bi.end_date, bi.quantity
       FROM booking_items bi
       JOIN bookings b ON b.id = bi.booking_id
       WHERE bi.product_id = ?
         AND b.status IN ('pending', 'confirmed', 'picked_up')
         AND bi.end_date >= date('now')
       ORDER BY bi.start_date ASC`
    )
    .all(id);

  let quote = null;
  if (startDate && endDate) {
    const days = calculateRentalDays(startDate, endDate);
    if (days) {
      quote = {
        rentalDays: days,
        baseDaysIncluded: 3,
        extraDays: Math.max(0, days - 3),
        rentalAmount: calculateItemRent(row, days, 1),
        securityDeposit: row.security_deposit,
        totalPayable: calculateItemRent(row, days, 1) + row.security_deposit
      };
    }
  }

  res.json({ product, upcomingBookings, quote });
});

// Inventory-Enforced Checkout Endpoint
app.post('/api/bookings', (req, res) => {
  const {
    customer_name,
    customer_phone,
    customer_email = '',
    city = 'Thane, Maharashtra',
    start_date,
    end_date,
    delivery_mode = 'Boutique Pickup (Thane)',
    notes = '',
    items
  } = req.body || {};

  if (!customer_name || !customer_phone || !start_date || !end_date) {
    return res.status(400).json({ error: 'Customer name, phone number, and rental dates are required.' });
  }
  if (!Array.isArray(items) || items.length === 0) {
    return res.status(400).json({ error: 'Your rental bag is empty. Please add outfits from our inventory.' });
  }

  const rentalDays = calculateRentalDays(start_date, end_date);
  if (!rentalDays || rentalDays < 1 || rentalDays > 30) {
    return res.status(400).json({ error: 'Please choose a valid rental window between 1 and 30 days.' });
  }

  const todayStr = new Date().toISOString().slice(0, 10);
  if (start_date < todayStr) {
    return res.status(400).json({ error: 'Rental start date cannot be in the past.' });
  }

  try {
    db.exec('BEGIN IMMEDIATE');

    const verifiedItems = [];
    let subtotalRent = 0;
    let totalDeposit = 0;

    // Aggregate quantities per product_id in case same outfit is added in multiple sizes
    const qtyByProduct = new Map();
    for (const item of items) {
      const pid = Number(item.product_id);
      const qty = Math.max(1, Number(item.quantity || 1));
      qtyByProduct.set(pid, (qtyByProduct.get(pid) || 0) + qty);
    }

    for (const [pid, totalRequestedQty] of qtyByProduct.entries()) {
      const productRow = db.prepare('SELECT * FROM products WHERE id = ?').get(pid);
      if (!productRow) {
        throw { status: 404, message: 'One of the selected outfits no longer exists in our inventory.' };
      }
      if (productRow.status !== 'available' || productRow.stock_qty <= 0) {
        throw {
          status: 409,
          message: `"${productRow.name}" is currently unavailable in our inventory.`
        };
      }
      const bookedQty = getBookedQtyForRange(pid, start_date, end_date);
      const availableQty = productRow.stock_qty - bookedQty;
      if (totalRequestedQty > availableQty) {
        throw {
          status: 409,
          message:
            availableQty <= 0
              ? `"${productRow.name}" is already booked for ${start_date} to ${end_date}. Please choose different dates or another outfit.`
              : `Only ${availableQty} piece(s) of "${productRow.name}" available for ${start_date} to ${end_date}.`
        };
      }
    }

    for (const item of items) {
      const pid = Number(item.product_id);
      const qty = Math.max(1, Number(item.quantity || 1));
      const productRow = db.prepare('SELECT * FROM products WHERE id = ?').get(pid);
      const allowedSizes = JSON.parse(productRow.sizes_json || '[]');
      const size = item.size || allowedSizes[0] || 'Free Size';

      if (allowedSizes.length > 0 && !allowedSizes.includes(size)) {
        throw {
          status: 400,
          message: `Size "${size}" is not available in inventory for "${productRow.name}".`
        };
      }

      const lineRent = calculateItemRent(productRow, rentalDays, qty);
      const lineDeposit = productRow.security_deposit * qty;
      subtotalRent += lineRent;
      totalDeposit += lineDeposit;

      verifiedItems.push({
        product_id: productRow.id,
        product_name: productRow.name,
        sku: productRow.sku,
        image_url: productRow.image_url,
        size,
        quantity: qty,
        rental_price: productRow.rental_price,
        extra_day_price: productRow.extra_day_price,
        security_deposit: productRow.security_deposit,
        line_rent: lineRent,
        line_deposit: lineDeposit
      });
    }

    const totalPayable = subtotalRent + totalDeposit;
    const bookingCode = `TRA-${new Date().getFullYear()}-${Math.floor(1000 + Math.random() * 9000)}`;

    const result = db
      .prepare(
        `INSERT INTO bookings (
          booking_code, customer_name, customer_phone, customer_email, city,
          start_date, end_date, rental_days, items_json,
          subtotal_rent, total_deposit, total_payable, delivery_mode, notes, status
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'confirmed')`
      )
      .run(
        bookingCode,
        customer_name.trim(),
        customer_phone.trim(),
        customer_email.trim(),
        city.trim(),
        start_date,
        end_date,
        rentalDays,
        JSON.stringify(verifiedItems),
        subtotalRent,
        totalDeposit,
        totalPayable,
        delivery_mode,
        notes.trim()
      );

    const bookingId = result.lastInsertRowid;
    const insertBookingItem = db.prepare(`
      INSERT INTO booking_items (booking_id, product_id, size, quantity, start_date, end_date)
      VALUES (?, ?, ?, ?, ?, ?)
    `);

    for (const vi of verifiedItems) {
      insertBookingItem.run(bookingId, vi.product_id, vi.size, vi.quantity, start_date, end_date);
    }

    db.exec('COMMIT');

    const created = db.prepare('SELECT * FROM bookings WHERE id = ?').get(bookingId);
    res.status(201).json({
      message: 'Reservation confirmed from our Thane boutique inventory!',
      booking: {
        ...created,
        items: verifiedItems
      }
    });
  } catch (err) {
    try {
      db.exec('ROLLBACK');
    } catch {
      // ignore rollback errors
    }
    if (err && err.status) {
      return res.status(err.status).json({ error: err.message });
    }
    console.error('Booking error:', err);
    return res.status(500).json({ error: 'Unable to process reservation right now.' });
  }
});

// Reviews
app.get('/api/reviews', (_req, res) => {
  const reviews = db.prepare('SELECT * FROM reviews ORDER BY id DESC').all();
  const stats = db
    .prepare('SELECT COUNT(*) AS total, COALESCE(AVG(rating), 5) AS average FROM reviews')
    .get();
  res.json({
    reviews,
    averageRating: Number((stats.average || 5).toFixed(1)),
    totalReviews: stats.total
  });
});

app.post('/api/reviews', (req, res) => {
  const { customer_name, location, outfit_rented, category, rating, comment } = req.body || {};
  if (!customer_name || !comment || !rating) {
    return res.status(400).json({ error: 'Name, rating, and review comment are required.' });
  }
  const numRating = Math.min(5, Math.max(1, Number(rating)));
  const info = db
    .prepare(
      `INSERT INTO reviews (customer_name, location, outfit_rented, category, rating, comment, verified)
       VALUES (?, ?, ?, ?, ?, ?, 1)`
    )
    .run(
      customer_name.trim(),
      (location || 'Thane, Maharashtra').trim(),
      (outfit_rented || 'Boutique Ensemble').trim(),
      (category || 'Bridal Lehengas').trim(),
      numRating,
      comment.trim()
    );

  const created = db.prepare('SELECT * FROM reviews WHERE id = ?').get(info.lastInsertRowid);
  res.status(201).json({ review: created });
});

// Contact / Trial Appointment Inquiries
app.post('/api/inquiries', (req, res) => {
  const { name, phone, email = '', occasion = 'Bridal Trial', preferred_date = '', message } = req.body || {};
  if (!name || !phone || !message) {
    return res.status(400).json({ error: 'Name, phone number, and message are required.' });
  }
  const info = db
    .prepare(
      `INSERT INTO inquiries (name, phone, email, occasion, preferred_date, message)
       VALUES (?, ?, ?, ?, ?, ?)`
    )
    .run(name.trim(), phone.trim(), email.trim(), occasion.trim(), preferred_date, message.trim());

  const created = db.prepare('SELECT * FROM inquiries WHERE id = ?').get(info.lastInsertRowid);
  res.status(201).json({
    message: 'Your inquiry has been received by our Thane boutique stylists!',
    inquiry: created
  });
});

// Admin Auth Routes
app.post('/api/admin/login', (req, res) => {
  const { username, password } = req.body || {};
  if (!username || !password) {
    return res.status(400).json({ error: 'Please enter both admin name and password.' });
  }

  const admin = db.prepare('SELECT * FROM admins WHERE username = ?').get(username.trim());
  if (!admin || !verifyPassword(password, admin.salt, admin.password_hash)) {
    return res.status(401).json({ error: 'Invalid admin name or password.' });
  }

  const token = signAdminToken(admin);
  res.json({
    token,
    admin: {
      id: admin.id,
      username: admin.username,
      displayName: admin.display_name,
      role: admin.role
    }
  });
});

app.get('/api/admin/me', requireAdmin, (req, res) => {
  res.json({ admin: req.admin });
});

// Admin Image Upload
app.post('/api/admin/upload', requireAdmin, upload.single('image'), (req, res) => {
  if (!req.file) {
    return res.status(400).json({ error: 'Please select an image file to upload.' });
  }
  res.json({ imageUrl: `/uploads/${req.file.filename}` });
});

// Admin Inventory CRUD
app.get('/api/admin/products', requireAdmin, (_req, res) => {
  const rows = db.prepare('SELECT * FROM products ORDER BY id DESC').all();
  const products = rows.map((row) => parseProductRow(row, getBookedQtyForRange(row.id)));
  res.json({ products });
});

app.post('/api/admin/products', requireAdmin, (req, res) => {
  const {
    name,
    sku,
    category,
    description,
    fabric = 'Pure Silk & Zardozi',
    color = 'Emerald & Gold',
    sizes = ['S', 'M', 'L'],
    rental_price,
    extra_day_price = 600,
    security_deposit = 3000,
    retail_price = 25000,
    stock_qty = 1,
    status = 'available',
    image_url,
    featured = false,
    care_instructions = 'Complimentary steam-press & dry-clean included after return.'
  } = req.body || {};

  if (!name || !category || !rental_price || !image_url) {
    return res.status(400).json({
      error: 'Outfit name, category, rental price, and product image are required.'
    });
  }

  const finalSku = (sku && sku.trim()) || `TRA-${Date.now().toString().slice(-6)}`;
  const sizesArray = Array.isArray(sizes)
    ? sizes
    : String(sizes)
        .split(',')
        .map((s) => s.trim())
        .filter(Boolean);

  try {
    const info = db
      .prepare(
        `INSERT INTO products (
          name, sku, category, description, fabric, color, sizes_json,
          rental_price, extra_day_price, security_deposit, retail_price,
          stock_qty, status, image_url, featured, care_instructions
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`
      )
      .run(
        name.trim(),
        finalSku,
        category.trim(),
        (description || `${name.trim()} available for rent at The Rental Attire, Thane.`).trim(),
        fabric.trim(),
        color.trim(),
        JSON.stringify(sizesArray.length ? sizesArray : ['S', 'M', 'L']),
        Number(rental_price),
        Number(extra_day_price) || 0,
        Number(security_deposit) || 0,
        Number(retail_price) || 0,
        Math.max(0, Number(stock_qty) || 0),
        status,
        image_url.trim(),
        featured ? 1 : 0,
        care_instructions.trim()
      );

    const row = db.prepare('SELECT * FROM products WHERE id = ?').get(info.lastInsertRowid);
    res.status(201).json({ product: parseProductRow(row, 0) });
  } catch (err) {
    if (String(err.message).includes('UNIQUE')) {
      return res.status(409).json({ error: 'An outfit with this SKU already exists.' });
    }
    res.status(500).json({ error: 'Failed to add outfit to inventory.' });
  }
});

app.put('/api/admin/products/:id', requireAdmin, (req, res) => {
  const id = Number(req.params.id);
  const existing = db.prepare('SELECT * FROM products WHERE id = ?').get(id);
  if (!existing) {
    return res.status(404).json({ error: 'Product not found.' });
  }

  const body = req.body || {};
  const sizesArray =
    body.sizes !== undefined
      ? Array.isArray(body.sizes)
        ? body.sizes
        : String(body.sizes)
            .split(',')
            .map((s) => s.trim())
            .filter(Boolean)
      : JSON.parse(existing.sizes_json || '[]');

  try {
    db.prepare(
      `UPDATE products SET
        name = ?,
        sku = ?,
        category = ?,
        description = ?,
        fabric = ?,
        color = ?,
        sizes_json = ?,
        rental_price = ?,
        extra_day_price = ?,
        security_deposit = ?,
        retail_price = ?,
        stock_qty = ?,
        status = ?,
        image_url = ?,
        featured = ?,
        care_instructions = ?,
        updated_at = CURRENT_TIMESTAMP
       WHERE id = ?`
    ).run(
      (body.name ?? existing.name).trim(),
      (body.sku ?? existing.sku).trim(),
      (body.category ?? existing.category).trim(),
      (body.description ?? existing.description).trim(),
      (body.fabric ?? existing.fabric).trim(),
      (body.color ?? existing.color).trim(),
      JSON.stringify(sizesArray),
      Number(body.rental_price ?? existing.rental_price),
      Number(body.extra_day_price ?? existing.extra_day_price),
      Number(body.security_deposit ?? existing.security_deposit),
      Number(body.retail_price ?? existing.retail_price),
      Math.max(0, Number(body.stock_qty ?? existing.stock_qty)),
      body.status ?? existing.status,
      (body.image_url ?? existing.image_url).trim(),
      body.featured !== undefined ? (body.featured ? 1 : 0) : existing.featured,
      (body.care_instructions ?? existing.care_instructions).trim(),
      id
    );

    const updated = db.prepare('SELECT * FROM products WHERE id = ?').get(id);
    res.json({ product: parseProductRow(updated, getBookedQtyForRange(id)) });
  } catch (err) {
    if (String(err.message).includes('UNIQUE')) {
      return res.status(409).json({ error: 'SKU already belongs to another outfit.' });
    }
    res.status(500).json({ error: 'Failed to update product.' });
  }
});

app.delete('/api/admin/products/:id', requireAdmin, (req, res) => {
  const id = Number(req.params.id);
  const existing = db.prepare('SELECT * FROM products WHERE id = ?').get(id);
  if (!existing) {
    return res.status(404).json({ error: 'Product not found.' });
  }
  db.prepare('DELETE FROM products WHERE id = ?').run(id);
  res.json({ deleted: true, id });
});

// Admin Bookings & Inquiries Management
app.get('/api/admin/bookings', requireAdmin, (_req, res) => {
  const rows = db.prepare('SELECT * FROM bookings ORDER BY id DESC').all();
  const bookings = rows.map((b) => ({
    ...b,
    items: JSON.parse(b.items_json || '[]')
  }));
  res.json({ bookings });
});

app.patch('/api/admin/bookings/:id', requireAdmin, (req, res) => {
  const id = Number(req.params.id);
  const { status } = req.body || {};
  const allowed = ['pending', 'confirmed', 'picked_up', 'returned', 'cancelled'];
  if (!allowed.includes(status)) {
    return res.status(400).json({ error: 'Invalid booking status.' });
  }
  const existing = db.prepare('SELECT * FROM bookings WHERE id = ?').get(id);
  if (!existing) {
    return res.status(404).json({ error: 'Booking not found.' });
  }
  db.prepare('UPDATE bookings SET status = ? WHERE id = ?').run(status, id);
  const updated = db.prepare('SELECT * FROM bookings WHERE id = ?').get(id);
  res.json({ booking: { ...updated, items: JSON.parse(updated.items_json || '[]') } });
});

app.get('/api/admin/inquiries', requireAdmin, (_req, res) => {
  const inquiries = db.prepare('SELECT * FROM inquiries ORDER BY id DESC').all();
  res.json({ inquiries });
});

// Production static client serving
const clientDist = path.join(__dirname, '..', 'client', 'dist');
if (fs.existsSync(clientDist)) {
  app.use(express.static(clientDist));
  app.get('*', (req, res, next) => {
    if (req.path.startsWith('/api') || req.path.startsWith('/uploads')) {
      return next();
    }
    res.sendFile(path.join(clientDist, 'index.html'));
  });
}

// Multer / general error handler
app.use((err, _req, res, _next) => {
  if (err) {
    return res.status(400).json({ error: err.message || 'Bad request' });
  }
});

app.listen(PORT, () => {
  console.log(`The Rental Attire server running on http://localhost:${PORT}`);
});
