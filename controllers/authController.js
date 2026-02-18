const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const { PrismaClient } = require('@prisma/client');

const prisma = new PrismaClient();
const JWT_SECRET = process.env.JWT_SECRET || 'your_super_secret_key_change_this';

// Fungsi untuk registrasi user
exports.register = async (req, res) => {
    const { name, username, email, password } = req.body;

    try {
        // Cek apakah email atau username sudah terdaftar
        const existingUser = await prisma.user.findFirst({
            where: {
                OR: [
                    { email },
                    { username }
                ]
            },
        });

        if (existingUser) {
            return res.status(400).json({ message: 'Email atau Username sudah digunakan' });
        }

        // Hash password sebelum disimpan ke database
        const hashedPassword = await bcrypt.hash(password, 10);

        // Buat user baru di database
        const user = await prisma.user.create({
            data: {
                name,
                username,
                email,
                password: hashedPassword,
            },
        });

        // Buat token JWT
        const token = jwt.sign({ userId: user.id }, JWT_SECRET, { expiresIn: '1h' });

        res.status(201).json({ message: 'User berhasil didaftarkan', token, user });
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: 'Terjadi kesalahan pada server' });
    }
};

// Fungsi untuk login user
exports.login = async (req, res) => {
    const { identifier, password } = req.body; // identifier bisa berupa email atau username

    try {
        // Cari user berdasarkan email atau username
        const user = await prisma.user.findFirst({
            where: {
                OR: [
                    { email: identifier },
                    { username: identifier }
                ]
            },
        });

        if (!user) {
            return res.status(400).json({ message: 'Email/Username atau password salah' });
        }

        // Bandingkan password yang dimasukkan dengan password di database
        const isPasswordValid = await bcrypt.compare(password, user.password);

        if (!isPasswordValid) {
            return res.status(400).json({ message: 'Email/Username atau password salah' });
        }

        // Buat token JWT jika login berhasil
        const token = jwt.sign({ userId: user.id }, JWT_SECRET, { expiresIn: '1h' });

        res.json({ message: 'Login berhasil', token, user });
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: 'Terjadi kesalahan pada server' });
    }
};
