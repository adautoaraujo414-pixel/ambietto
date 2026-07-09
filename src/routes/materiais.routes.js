const router = require('express').Router();
const auth = require('../middlewares/auth');
const { Material } = require('../models');

router.get('/', auth, async (req, res) => {
  try {
    const materiais = await Material.find({ adminId: req.adminId, ativo: true }).sort({ nome: 1 });
    res.json({ sucesso: true, materiais });
  } catch(e) { res.status(500).json({ erro: e.message }); }
});

router.post('/', auth, async (req, res) => {
  try {
    const { nome, espessura, larguraChapa, alturaChapa, precoPorChapa, cor, acabamento } = req.body;
    if (!nome || !espessura || !precoPorChapa) return res.status(400).json({ erro: 'Nome, espessura e preco obrigatorios' });
    const m = await Material.create({ adminId: req.adminId, nome, espessura, larguraChapa, alturaChapa, precoPorChapa, cor, acabamento });
    res.json({ sucesso: true, material: m });
  } catch(e) { res.status(500).json({ erro: e.message }); }
});

router.put('/:id', auth, async (req, res) => {
  try {
    const m = await Material.findOneAndUpdate({ _id: req.params.id, adminId: req.adminId }, req.body, { new: true });
    if (!m) return res.status(404).json({ erro: 'Material nao encontrado' });
    res.json({ sucesso: true, material: m });
  } catch(e) { res.status(500).json({ erro: e.message }); }
});

router.delete('/:id', auth, async (req, res) => {
  try {
    await Material.findOneAndUpdate({ _id: req.params.id, adminId: req.adminId }, { ativo: false });
    res.json({ sucesso: true });
  } catch(e) { res.status(500).json({ erro: e.message }); }
});

module.exports = router;
