const BANCO_PALAVRAS = [
  // Nível 1 - 1º Ano
  { palavra: "BOLA", silabas: ["BO", "LA"], emoji: "⚽", imagem: "assets/imagens/bola.png", dica: "Brinquedo redondo de chutar", nivel: 1 },
  { palavra: "CASA", silabas: ["CA", "SA"], emoji: "🏠", imagem: "assets/imagens/casa.png", dica: "Lugar onde moramos", nivel: 1 },
  { palavra: "GATO", silabas: ["GA", "TO"], emoji: "🐱", imagem: "assets/imagens/gato.png", dica: "Animal que faz miau", nivel: 1 },
  { palavra: "PATO", silabas: ["PA", "TO"], emoji: "🦆", imagem: "assets/imagens/pato.png", dica: "Ave que nada na lagoa", nivel: 1 },
  { palavra: "SAPO", silabas: ["SA", "PO"], emoji: "🐸", imagem: "assets/imagens/sapo.png", dica: "Animal verde que pula", nivel: 1 },
  { palavra: "UVA", silabas: ["U", "VA"], emoji: "🍇", imagem: "assets/imagens/uva.png", dica: "Fruta roxa ou verde em cacho", nivel: 1 },
  { palavra: "MALA", silabas: ["MA", "LA"], emoji: "🧳", imagem: "assets/imagens/mala.png", dica: "Usada para carregar roupas em uma viagem", nivel: 1 },
  { palavra: "MOTO", silabas: ["MO", "TO"], emoji: "🏍️", imagem: "assets/imagens/moto.png", dica: "Veículo de duas rodas", nivel: 1 },
  { palavra: "DADO", silabas: ["DA", "DO"], emoji: "🎲", imagem: "assets/imagens/dado.png", dica: "Objeto com números usado em jogos", nivel: 1 },
  { palavra: "VELA", silabas: ["VE", "LA"], emoji: "🕯️", imagem: "assets/imagens/vela.png", dica: "Objeto que ilumina quando está acesa", nivel: 1 },

  // Nível 2 - 2º Ano
  { palavra: "ESCOLA", silabas: ["ES", "CO", "LA"], emoji: "🏫", imagem: "assets/imagens/escola.png", dica: "Onde estudamos com os professores", nivel: 2 },
  { palavra: "ESTRELA", silabas: ["ES", "TRE", "LA"], emoji: "⭐", imagem: "assets/imagens/estrela.png", dica: "Brilha no céu à noite", nivel: 2 },
  { palavra: "BORBOLETA", silabas: ["BOR", "BO", "LE", "TA"], emoji: "🦋", imagem: "assets/imagens/borboleta.png", dica: "Inseto com asas coloridas", nivel: 2 },
  { palavra: "CHAVE", silabas: ["CHA", "VE"], emoji: "🔑", imagem: "assets/imagens/chave.png", dica: "Usada para abrir a porta", nivel: 2 },
  { palavra: "TARTARUGA", silabas: ["TAR", "TA", "RU", "GA"], emoji: "🐢", imagem: "assets/imagens/tartaruga.png", dica: "Animal que carrega o casco", nivel: 2 },
  { palavra: "LIVRO", silabas: ["LI", "VRO"], emoji: "📖", imagem: "assets/imagens/livro.png", dica: "Usamos para ler histórias", nivel: 2 },
  { palavra: "PRATO", silabas: ["PRA", "TO"], emoji: "🍽️", imagem: "assets/imagens/prato.png", dica: "Usamos para servir a comida", nivel: 2 },
  { palavra: "FLOR", silabas: ["FLOR"], emoji: "🌷", imagem: "assets/imagens/flor.png", dica: "Parte colorida de muitas plantas", nivel: 2 },
  { palavra: "BRINCO", silabas: ["BRIN", "CO"], emoji: "💎", imagem: "assets/imagens/brinco.png", dica: "Acessório usado na orelha", nivel: 2 },
  { palavra: "CHUVEIRO", silabas: ["CHU", "VEI", "RO"], emoji: "🚿", imagem: "assets/imagens/chuveiro.png", dica: "Usamos para tomar banho", nivel: 2 }
];

function obterPalavrasPorNivel(nivel) {
  return BANCO_PALAVRAS.filter(item => item.nivel === Number(nivel));
}