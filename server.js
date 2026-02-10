const express = require('express');
const { connectDB } = require('./config/db');
require('dotenv').config();
const cors = require('cors');




const userRoutes = require('./routes/userRoutes');
const authRoutes = require('./routes/authRoutes');
const clientRoutes = require('./routes/clientRoutes');
const hscodeRoutes = require('./routes/hscodeRoutes');
const regimeRoutes =  require('./routes/regimeRoutes');
const folderRoutes =  require('./routes/folderRoutes');
const conversions =  require('./routes/conversionRoutes');
const taux =  require('./routes/tauxRoutes');

const app = express();
app.use(cors());
const PORT = process.env.PORT || 3000;

app.use(express.json());
connectDB();

app.get('/', (req, res) => {
    res.send('API SFX_PreDouane4 est en cours d\'exécution.');
});

app.use('/api/users', userRoutes);
app.use('/api/auth', authRoutes);
app.use('/api/me', authRoutes);
app.use('/api/client', clientRoutes);
app.use('/api/hsCodes', hscodeRoutes);
app.use('/api/regimes', regimeRoutes);
app.use('/api/folder', folderRoutes);
app.use('/api/conversions', conversions);
app.use('/api/taux', taux);
app.listen(PORT, () => {
    console.log(`Serveur Node.js en cours d'exécution sur le port ${PORT}`);
});