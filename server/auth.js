import jwt from 'jsonwebtoken';

const JWT_SECRET = process.env.JWT_SECRET || 'tra-thane-boutique-secret-key-2026';

export function signAdminToken(admin) {
  return jwt.sign(
    {
      id: admin.id,
      username: admin.username,
      displayName: admin.display_name,
      role: admin.role
    },
    JWT_SECRET,
    { expiresIn: '24h' }
  );
}

export function requireAdmin(req, res, next) {
  const header = req.headers.authorization || '';
  const token = header.startsWith('Bearer ') ? header.slice(7) : null;

  if (!token) {
    return res.status(401).json({ error: 'Authentication required. Please log in as admin.' });
  }

  try {
    const decoded = jwt.verify(token, JWT_SECRET);
    req.admin = decoded;
    next();
  } catch {
    return res.status(401).json({ error: 'Session expired or invalid. Please log in again.' });
  }
}
