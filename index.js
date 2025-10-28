// Import express
const express = require('express');
// Inisialisasi express app
const app = express();
// Import database (folder models)
const db = require('./models');
// Menentukan port, default 3000 jika tidak ada environment variable
const PORT = process.env.PORT || 3000;

// Middleware untuk parsing JSON
app.use(express.json());
// Middleware untuk parsing data dari form (urlencoded)
app.use(express.urlencoded({extended: false}));

// Menjalankan server (versi pertama, langsung jalan)
app.listen(PORT, async () => {
    console.log(`Server is running on port ${PORT}`);
});

// Sinkronisasi database dengan Sequelize
db.sequelize.sync().then((result) => {
    // Jika sukses, jalankan server (versi kedua — sebenarnya cukup salah satu)
    app.listen(3000, () => {
        console.log('Server Started');
    });
})
// Jika gagal sinkronisasi database
.catch((err) => {
    console.log(err);
});

// Endpoint POST untuk menambah data komik
app.post('/komik', async (req, res) => {
    const data = req.body; // Ambil data dari body request
    try {
        const komik = await db.Komik.create(data); // Buat data komik baru di DB
        res.send(komik); // Kirim hasilnya ke client (seharusnya pakai res.send)
    } catch (error) {
        // Tangani error
        res.status(500).send({message: error.message});
    }
});

// Endpoint GET untuk menampilkan semua data komik
app.get('/komik', async (req, res) => {
    try {
        const komik = await db.Komik.findAll(); // Ambil semua data komik
        res.send(komik); // Kirim data ke client
    } catch (error) {
        res.status(500).send({message: error.message}); // Tangani error
    }
});

// Endpoint PUT untuk update komik berdasarkan ID
app.put('/komik/:id', async (req, res) => {
    const id = req.params.id; // Ambil parameter ID dari URL
    const data = req.body; // Ambil data update dari body
    try {
        const komik = await db.Komik.findByPk(id); // Cari komik berdasarkan ID
        if (!komik) {
            return res.status(404).send({message: "Komik not found"}); // Jika tidak ada
        }
        await komik.update(data); // Update data komik
        res.send({message: "Komik berhasil diupdate"}, komik); // Kirim hasil
    } catch (error) {
        res.status(500).send({message: error.message}); // Tangani error
    }
});

// Endpoint DELETE untuk hapus komik berdasarkan ID
app.delete('/komik/:id', async (req, res) => {
    const id = req.params.id; // Ambil parameter ID dari URL
    try {
        const komik = await db.Komik.findByPk(id); // Cari komik berdasarkan ID
        if (!komik) {
            return res.status(404).send({message: "Komik not found"}); // Jika tidak ada
        }
        await komik.destroy(); // Hapus data komik dari database
        res.send({message: "Komik berhasil dihapus"}, komik); // Kirim hasil
    } catch (error) {
        res.status(500).send({message: error.message}); // Tangani error
    }
});
