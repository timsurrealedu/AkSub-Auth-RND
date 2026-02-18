const jwt = require('jsonwebtoken');

const JWT_SECRET = process.env.JWT_SECRET || 'your_super_secret_key_change_this';

// Middleware untuk memverifikasi token JWT
const authMiddleware = (req, res, next) => {
    // Ambil token dari header Authorization
    const token = req.header('Authorization')?.replace('Bearer ', '');

    if (!token) {
        return res.status(401).json({ message: 'Akses ditolak, token tidak ditemukan' });
    }

    try {
        // Verifikasi token
        const decoded = jwt.verify(token, JWT_SECRET);
        req.user = decoded; // Simpan data user di request object
        next(); // Lanjutkan ke middleware berikutnya
    } catch (error) {
        res.status(400).json({ message: 'Token tidak valid' });
    }
};

module.exports = authMiddleware;
