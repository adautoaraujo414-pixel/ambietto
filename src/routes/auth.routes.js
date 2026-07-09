const router = require('express').Router();
const bcrypt = require('bcryptjs');
const { v4: uuidv4 } = require('uuid');
const { Admin } = require('../models');

// Cadastro
router.post('/cadastro', async (req, res) => {
  try {
    const { nome, email, senha, empresa, telefone } = req.body;
    if (!nome || !email || !senha) return res.status(400).json({ erro: 'Nome, email e senha obrigatorios' });
    const existe = await Admin.findOne({ email: email.toLowerCase() });
    if (existe) return res.status(400).json({ erro: 'Email ja cadastrado' });
    const hash = await bcrypt.hash(senha, 10);
    const token = uuidv4();
    const admin = await Admin.create({ nome, email: email.toLowerCase(), senha: hash, token, empresa, telefone });
    res.json({ sucesso: true, token, adminId: admin._id, nome: admin.nome });
  } catch(e) { res.status(500).json({ erro: e.message }); }
});

// Login
router.post('/login', async (req, res) => {
  try {
    const { email, senha } = req.body;
    const admin = await Admin.findOne({ email: email.toLowerCase() });
    if (!admin) return res.status(401).json({ erro: 'Email ou senha invalidos' });
    if (!admin.ativo) return res.status(403).json({ erro: 'Conta desativada' });
    const ok = await bcrypt.compare(senha, admin.senha);
    if (!ok) return res.status(401).json({ erro: 'Email ou senha invalidos' });
    res.json({ sucesso: true, token: admin.token, adminId: admin._id, nome: admin.nome, plano: admin.plano });
  } catch(e) { res.status(500).json({ erro: e.message }); }
});

// Perfil
router.get('/perfil', async (req, res) => {
  try {
    const token = (req.headers.authorization||'').replace('Bearer ','');
    const admin = await Admin.findOne({ token }).select('-senha');
    if (!admin) return res.status(401).json({ erro: 'Token invalido' });
    res.json({ sucesso: true, admin });
  } catch(e) { res.status(500).json({ erro: e.message }); }
});

module.exports = router;
