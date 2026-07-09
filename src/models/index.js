const mongoose = require('mongoose');
const { Schema } = mongoose;

// ── Admin (cada marcenaria tem uma conta) ──────────────────────────
const AdminSchema = new Schema({
  nome: { type: String, required: true },
  email: { type: String, required: true, unique: true },
  senha: { type: String, required: true },
  token: { type: String },
  plano: { type: String, default: 'trial' },
  ativo: { type: Boolean, default: true },
  trialExpira: { type: Date, default: () => new Date(Date.now() + 15*24*60*60*1000) },
  empresa: { type: String },
  telefone: { type: String },
  logo: { type: String },
  createdAt: { type: Date, default: Date.now }
});

// ── Material (MDF 15mm, MDF 18mm, etc) ────────────────────────────
const MaterialSchema = new Schema({
  adminId: { type: Schema.Types.ObjectId, required: true, index: true },
  nome: { type: String, required: true },
  espessura: { type: Number, required: true }, // mm
  larguraChapa: { type: Number, default: 2750 }, // mm
  alturaChapa: { type: Number, default: 1830 }, // mm
  precoPorChapa: { type: Number, required: true }, // R$
  cor: { type: String },
  acabamento: { type: String, enum: ['liso','texturizado','brilho','fosco'], default: 'liso' },
  ativo: { type: Boolean, default: true },
  createdAt: { type: Date, default: Date.now }
});

// ── Ferragem ───────────────────────────────────────────────────────
const FerragemSchema = new Schema({
  adminId: { type: Schema.Types.ObjectId, required: true, index: true },
  nome: { type: String, required: true }, // ex: Dobradica 35mm, Corredicao 450mm
  tipo: { type: String, enum: ['dobradica','corredicao','puxador','parafuso','cam','outro'], required: true },
  preco: { type: Number, required: true },
  unidade: { type: String, default: 'un' },
  ativo: { type: Boolean, default: true },
  createdAt: { type: Date, default: Date.now }
});

// ── Módulo ─────────────────────────────────────────────────────────
const PecaSchema = new Schema({
  nome: { type: String, required: true }, // ex: Lateral Esquerda
  tipo: { type: String, enum: ['lateral','fundo','topo','base','prateleira','tampo','porta','gaveta-frente','gaveta-fundo','gaveta-lateral','divisoria','pe'], required: true },
  largura: { type: Number, required: true },  // mm (formula ex: "altura - 3")
  altura: { type: Number, required: true },   // mm
  quantidade: { type: Number, default: 1 },
  materialId: { type: Schema.Types.ObjectId }, // se null usa material do modulo
  fio: { type: Boolean, default: false }, // tem fita de borda?
  fioLados: { type: [String], default: [] } // quais lados: ['topo','base','esquerda','direita']
}, { _id: false });

const FerragemModuloSchema = new Schema({
  ferragemId: { type: Schema.Types.ObjectId },
  nome: { type: String },
  quantidade: { type: Number, default: 1 }
}, { _id: false });

const ModuloSchema = new Schema({
  adminId: { type: Schema.Types.ObjectId, required: true, index: true },
  nome: { type: String, required: true }, // ex: Armário 2 Portas 80cm
  categoria: { type: String, enum: ['armario','balcao','aereo','nicho','estante','gaveta','especial'], required: true },
  largura: { type: Number, required: true },  // mm
  altura: { type: Number, required: true },   // mm
  profundidade: { type: Number, required: true }, // mm
  materialId: { type: Schema.Types.ObjectId }, // material padrão
  pecas: [PecaSchema],
  ferragens: [FerragemModuloSchema],
  maoDeObra: { type: Number, default: 0 }, // R$
  foto: { type: String },
  descricao: { type: String },
  ativo: { type: Boolean, default: true },
  createdAt: { type: Date, default: Date.now }
});

module.exports = {
  Admin: mongoose.models.Admin || mongoose.model('Admin', AdminSchema),
  Material: mongoose.models.Material || mongoose.model('Material', MaterialSchema),
  Ferragem: mongoose.models.Ferragem || mongoose.model('Ferragem', FerragemSchema),
  Modulo: mongoose.models.Modulo || mongoose.model('Modulo', ModuloSchema),
};
