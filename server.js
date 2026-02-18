const express = require('express');
const dotenv = require('dotenv');
const authRoutes = require('./routes/authRoutes');

dotenv.config();

const app = express();
const PORT = process.env.PORT || 3000;

// Middleware untuk memproses JSON
app.use(express.json());

// Serve static files (HTML, CSS, JS)
app.use(express.static('public'));

// Rute autentikasi
app.use('/auth', authRoutes);

// Jalankan server
app.listen(PORT, () => {
    console.log(`Server berjalan di http://localhost:${PORT}`);
});
