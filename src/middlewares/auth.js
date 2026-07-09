const { Admin } = require('../models');

async function auth(req, res, next) {
  try {
    const token = (req.headers.authorization||'').replace('Bearer ','').trim();
    if (!token) return res.status(401).json({ erro: 'Token ausente' });
    const admin = await Admin.findOne({ token, ativo: true });
    if (!admin) return res.status(401).json({ erro: 'Token invalido' });
    req.admin = admin;
    req.adminId = admin._id;
    next();
  } catch(e) { res.status(500).json({ erro: e.message }); }
}

module.exports = auth;
