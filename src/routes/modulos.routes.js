const router = require('express').Router();
const auth = require('../middlewares/auth');
const { Modulo, Material } = require('../models');

// Listar módulos
router.get('/', auth, async (req, res) => {
  try {
    const { categoria } = req.query;
    const filtro = { adminId: req.adminId, ativo: true };
    if (categoria) filtro.categoria = categoria;
    const modulos = await Modulo.find(filtro).sort({ categoria: 1, nome: 1 });
    res.json({ sucesso: true, modulos });
  } catch(e) { res.status(500).json({ erro: e.message }); }
});

// Buscar um módulo
router.get('/:id', auth, async (req, res) => {
  try {
    const m = await Modulo.findOne({ _id: req.params.id, adminId: req.adminId });
    if (!m) return res.status(404).json({ erro: 'Modulo nao encontrado' });
    res.json({ sucesso: true, modulo: m });
  } catch(e) { res.status(500).json({ erro: e.message }); }
});

// Criar módulo
router.post('/', auth, async (req, res) => {
  try {
    const { nome, categoria, largura, altura, profundidade, materialId, pecas, ferragens, maoDeObra, descricao } = req.body;
    if (!nome || !categoria || !largura || !altura || !profundidade) {
      return res.status(400).json({ erro: 'Nome, categoria e dimensoes obrigatorios' });
    }
    const m = await Modulo.create({ adminId: req.adminId, nome, categoria, largura, altura, profundidade, materialId, pecas: pecas||[], ferragens: ferragens||[], maoDeObra: maoDeObra||0, descricao });
    res.json({ sucesso: true, modulo: m });
  } catch(e) { res.status(500).json({ erro: e.message }); }
});

// Editar módulo
router.put('/:id', auth, async (req, res) => {
  try {
    const m = await Modulo.findOneAndUpdate({ _id: req.params.id, adminId: req.adminId }, req.body, { new: true });
    if (!m) return res.status(404).json({ erro: 'Modulo nao encontrado' });
    res.json({ sucesso: true, modulo: m });
  } catch(e) { res.status(500).json({ erro: e.message }); }
});

// Deletar módulo
router.delete('/:id', auth, async (req, res) => {
  try {
    await Modulo.findOneAndUpdate({ _id: req.params.id, adminId: req.adminId }, { ativo: false });
    res.json({ sucesso: true });
  } catch(e) { res.status(500).json({ erro: e.message }); }
});

// Calcular preço do módulo
router.post('/:id/calcular', auth, async (req, res) => {
  try {
    const modulo = await Modulo.findOne({ _id: req.params.id, adminId: req.adminId });
    if (!modulo) return res.status(404).json({ erro: 'Modulo nao encontrado' });

    let totalMaterial = 0;
    let totalFerragem = 0;
    const detalhes = [];

    for (const peca of modulo.pecas) {
      const matId = peca.materialId || modulo.materialId;
      if (!matId) continue;
      const mat = await Material.findById(matId);
      if (!mat) continue;
      const areaChapa = (mat.larguraChapa * mat.alturaChapa) / 1000000; // m²
      const areaPeca = (peca.largura * peca.altura) / 1000000 * peca.quantidade;
      const custoPeca = (areaPeca / areaChapa) * mat.precoPorChapa;
      totalMaterial += custoPeca;
      detalhes.push({ peca: peca.nome, area: areaPeca.toFixed(4), custo: custoPeca.toFixed(2) });
    }

    const total = totalMaterial + totalFerragem + (modulo.maoDeObra || 0);

    res.json({
      sucesso: true,
      calculo: {
        material: totalMaterial.toFixed(2),
        ferragem: totalFerragem.toFixed(2),
        maoDeObra: (modulo.maoDeObra||0).toFixed(2),
        total: total.toFixed(2),
        detalhes
      }
    });
  } catch(e) { res.status(500).json({ erro: e.message }); }
});

module.exports = router;
