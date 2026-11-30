const BANCO_PALAVRAS = [
  // Nível 1 - 1º Ano
  { palavra: "BOLA", silabas: ["BO", "LA"], emoji: "⚽", imagem: "assets/imagens/bola.png", dica: "Brinquedo redondo de chutar", nivel: 1 },
  { palavra: "CASA", silabas: ["CA", "SA"], emoji: "🏠", imagem: "assets/imagens/casa.png", dica: "Lugar onde moramos", nivel: 1 },
  { palavra: "GATO", silabas: ["GA", "TO"], emoji: "🐱", imagem: "assets/imagens/gato.png", dica: "Animal que faz miau", nivel: 1 },
  { palavra: "PATO", silabas: ["PA", "TO"], emoji: "🦆", imagem: "assets/imagens/pato.png", dica: "Ave que nada na lagoa", nivel: 1 },
  { palavra: "SAPO", silabas: ["SA", "PO"], emoji: "🐸", imagem: "assets/imagens/sapo.png", dica: "Animal verde que pula", nivel: 1 },
  { palavra: "UVA", silabas: ["U", "VA"], emoji: "🍇", imagem: "assets/imagens/uva.png", dica: "Fruta roxa ou verde em cacho", nivel: 1 },

  // Nível 2 - 2º Ano
  { palavra: "ESCOLA", silabas: ["ES", "CO", "LA"], emoji: "🏫", imagem: "assets/imagens/escola.png", dica: "Onde estudamos com os professores", nivel: 2 },
  { palavra: "ESTRELA", silabas: ["ES", "TRE", "LA"], emoji: "⭐", imagem: "assets/imagens/estrela.png", dica: "Brilha no céu à noite", nivel: 2 },
  { palavra: "BORBOLETA", silabas: ["BOR", "BO", "LE", "TA"], emoji: "🦋", imagem: "assets/imagens/borboleta.png", dica: "Inseto com asas coloridas", nivel: 2 },
  { palavra: "CHAVE", silabas: ["CHA", "VE"], emoji: "🔑", imagem: "assets/imagens/chave.png", dica: "Usada para abrir a porta", nivel: 2 },
  { palavra: "TARTARUGA", silabas: ["TAR", "TA", "RU", "GA"], emoji: "🐢", imagem: "assets/imagens/tartaruga.png", dica: "Animal que carrega o casco", nivel: 2 },
  { palavra: "LIVRO", silabas: ["LI", "VRO"], emoji: "📖", imagem: "assets/imagens/livro.png", dica: "Usamos para ler histórias", nivel: 2 }
];

function obterPalavrasPorNivel(nivel) {
  return BANCO_PALAVRAS.filter(item => item.nivel === Number(nivel));
}