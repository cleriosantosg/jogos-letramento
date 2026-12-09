function iniciarCacaPalavras(container, nivel) {
  const palavrasNivel = obterPalavrasPorNivel(nivel);
  const tamanhoGrade = Number(nivel) === 1 ? 8 : 9;
  const disponiveis = palavrasNivel.filter(item => item.palavra.length <= tamanhoGrade);
  const selecionadas = embaralhar(disponiveis).slice(0, 4).map(item => item.palavra);

  let grade = [];
  let posicoesPalavras = {};
  let encontradas = new Set();
  let selecionando = [];
  let errosSelecao = 0;
  let resultadoSalvo = false;
  let salvandoResultado = false;
  let partidaEncerrada = false;

  function embaralhar(array) {
    const embaralhado = [...array];
    for (let i = embaralhado.length - 1; i > 0; i--) {
      const indice = Math.floor(Math.random() * (i + 1));
      [embaralhado[i], embaralhado[indice]] = [embaralhado[indice], embaralhado[i]];
    }
    return embaralhado;
  }

  function gerarGrade() {
    grade = Array.from({ length: tamanhoGrade }, () =>
      Array.from({ length: tamanhoGrade }, () => "")
    );
    posicoesPalavras = {};

    const direcoes = [
      { dr: 0, dc: 1 }, // horizontal
      { dr: 1, dc: 0 }  // vertical
    ];

    selecionadas.forEach(palavra => {
      let posicionada = false;
      let tentativas = 0;

      while (!posicionada && tentativas < 100) {
        tentativas++;
        const dir = direcoes[Math.floor(Math.random() * direcoes.length)];
        const maxLinha = dir.dr === 1 ? tamanhoGrade - palavra.length : tamanhoGrade - 1;
        const maxColuna = dir.dc === 1 ? tamanhoGrade - palavra.length : tamanhoGrade - 1;

        if (maxLinha < 0 || maxColuna < 0) continue;

        const rInicial = Math.floor(Math.random() * (maxLinha + 1));
        const cInicial = Math.floor(Math.random() * (maxColuna + 1));

        let cabe = true;
        const coords = [];

        for (let i = 0; i < palavra.length; i++) {
          const r = rInicial + dir.dr * i;
          const c = cInicial + dir.dc * i;
          const atual = grade[r][c];
          if (atual !== "" && atual !== palavra[i]) {
            cabe = false;
            break;
          }
          coords.push({ r, c, letra: palavra[i] });
        }

        if (cabe) {
          coords.forEach(({ r, c, letra }) => {
            grade[r][c] = letra;
          });
          posicoesPalavras[palavra] = coords;
          posicionada = true;
        }
      }
    });

    const alfabeto = "ABCDEFGHIJKLMNOPQRSTUVWXYZ";
    for (let r = 0; r < tamanhoGrade; r++) {
      for (let c = 0; c < tamanhoGrade; c++) {
        if (grade[r][c] === "") {
          grade[r][c] = alfabeto[Math.floor(Math.random() * alfabeto.length)];
        }
      }
    }
  }

  function verificarSelecao() {
    const palavraFormada = selecionando.map(el => el.dataset.letra).join("");
    const match = selecionadas.find(palavra => {
      if (encontradas.has(palavra) || selecionando.length !== palavra.length) return false;

      const coords = posicoesPalavras[palavra];
      if (!coords) return false;

      const rotaDireta = coords.every((coord, indice) =>
        Number(selecionando[indice].dataset.r) === coord.r &&
        Number(selecionando[indice].dataset.c) === coord.c
      );
      const rotaReversa = [...coords].reverse().every((coord, indice) =>
        Number(selecionando[indice].dataset.r) === coord.r &&
        Number(selecionando[indice].dataset.c) === coord.c
      );

      return rotaDireta || rotaReversa;
    });

    if (match) {
      encontradas.add(match);
      selecionando.forEach(el => {
        el.classList.remove("selecionada");
        el.classList.add("acertada");
      });
      selecionando = [];
      atualizarListaPalavras();
      falarTexto(match);

      const feedback = document.getElementById("feedback-caca");
      if (encontradas.size === selecionadas.length) {
        feedback.style.color = "#16a34a";
        feedback.textContent = "🎉 Parabéns! Você encontrou todas as palavras!";
        falarTexto("Parabéns! Você encontrou todas as palavras!");
        if (!salvarResultado()) {
          feedback.style.color = "#dc2626";
          feedback.textContent = "Você encontrou todas! Selecione um aluno e clique em Salvar e finalizar.";
        }
      } else {
        feedback.style.color = "#16a34a";
        feedback.textContent = `Muito bem! Você achou a palavra ${match}.`;
      }
    } else if (selecionando.length >= 9) {
      errosSelecao++;
      limparSelecao();
    }
  }

  function salvarResultado() {
    if (resultadoSalvo) return true;
    if (salvandoResultado) return false;

    salvandoResultado = true;
    const salvo = AlunosApp.salvarResultado({
      jogo: "caca",
      nivel: Number(nivel),
      pontuacao: Math.max(0, encontradas.size * 10 - errosSelecao * 2),
      acertos: encontradas.size,
      erros: errosSelecao,
      detalhes: { palavras: selecionadas }
    });
    salvandoResultado = false;
    resultadoSalvo = salvo;
    return salvo;
  }

  function finalizarPartida() {
    if (partidaEncerrada || salvandoResultado) return;

    const feedback = document.getElementById("feedback-caca");
    if (encontradas.size === 0 && errosSelecao === 0 && selecionando.length === 0) {
      feedback.style.color = "#b45309";
      feedback.textContent = "Jogue um pouco antes de finalizar para salvar seu resultado.";
      return;
    }

    if (!salvarResultado()) {
      feedback.style.color = "#dc2626";
      feedback.textContent = "Não foi possível salvar. Selecione um aluno e tente novamente.";
      return;
    }

    partidaEncerrada = true;
    container.querySelectorAll(".celula-caca, #btn-limpar-caca, #btn-novo-caca, #btn-finalizar-caca").forEach(botao => {
      botao.disabled = true;
    });
    feedback.style.color = "#16a34a";
    feedback.textContent = `Partida salva! ${encontradas.size} palavra(s) encontrada(s), ${Math.max(0, encontradas.size * 10 - errosSelecao * 2)} pontos.`;
  }

  function limparSelecao() {
    selecionando.forEach(el => el.classList.remove("selecionada"));
    selecionando = [];
  }

  function atualizarListaPalavras() {
    const listaEl = document.getElementById("caca-alvos");
    if (!listaEl) return;
    listaEl.innerHTML = selecionadas
      .map(p => `<span class="tag-palavra ${encontradas.has(p) ? "encontrada" : ""}">${p}</span>`)
      .join("");
  }

  function renderizar() {
    gerarGrade();
    encontradas.clear();
    selecionando = [];
    errosSelecao = 0;
    resultadoSalvo = false;
    salvandoResultado = false;
    partidaEncerrada = false;

    container.innerHTML = `
      <h2>🔍 Caça-Palavras</h2>
      <p>Clique nas letras na ordem para formar cada palavra escondida:</p>
      <div class="caca-layout">
        <div class="caca-alvos" id="caca-alvos"></div>
        <div class="grade-caca" id="grade-caca" style="grid-template-columns: repeat(${tamanhoGrade}, auto);"></div>
        <div>
          <button class="btn-acao" id="btn-limpar-caca">Limpar Seleção</button>
          <button class="btn-acao btn-som" id="btn-novo-caca">Novo Tabuleiro</button>
          <button class="btn-acao" id="btn-finalizar-caca">Salvar e finalizar</button>
        </div>
        <div class="feedback" id="feedback-caca"></div>
      </div>
    `;

    atualizarListaPalavras();

    const gradeEl = document.getElementById("grade-caca");
    for (let r = 0; r < tamanhoGrade; r++) {
      for (let c = 0; c < tamanhoGrade; c++) {
        const btn = document.createElement("button");
        btn.type = "button";
        btn.className = "celula-caca";
        btn.textContent = grade[r][c];
        btn.dataset.letra = grade[r][c];
        btn.dataset.r = r;
        btn.dataset.c = c;

        btn.addEventListener("click", () => {
          if (partidaEncerrada || salvandoResultado) return;
          if (btn.classList.contains("acertada")) return;
          if (btn.classList.contains("selecionada")) {
            btn.classList.remove("selecionada");
            selecionando = selecionando.filter(item => item !== btn);
            return;
          }
          btn.classList.add("selecionada");
          selecionando.push(btn);
          verificarSelecao();
        });

        gradeEl.appendChild(btn);
      }
    }

    document.getElementById("btn-limpar-caca").addEventListener("click", limparSelecao);
    document.getElementById("btn-novo-caca").addEventListener("click", renderizar);
    document.getElementById("btn-finalizar-caca").addEventListener("click", finalizarPartida);
  }

  renderizar();
}