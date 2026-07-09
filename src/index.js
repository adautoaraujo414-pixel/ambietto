require('dotenv').config();
const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
const helmet = require('helmet');
const path = require('path');

const app = express();
app.use(cors());
app.use(helmet({ contentSecurityPolicy: false }));
app.use(express.json({ limit: '10mb' }));
app.use(express.static(path.join(__dirname, 'public')));

// Rotas
app.use('/api/auth', require('./routes/auth.routes'));
app.use('/api/modulos', require('./routes/modulos.routes'));
app.use('/api/materiais', require('./routes/materiais.routes'));

// Health check
app.get('/health', (req, res) => res.json({ ok: true, sistema: 'Ambietto v1.0' }));

mongoose.connect(process.env.MONGODB_URI)
  .then(() => {
    console.log('✅ MongoDB conectado!');
    app.listen(process.env.PORT || 3000, () => {
      console.log('🚀 Ambietto rodando na porta', process.env.PORT || 3000);
    });
  })
  .catch(e => { console.error('❌ MongoDB erro:', e.message); process.exit(1); });
