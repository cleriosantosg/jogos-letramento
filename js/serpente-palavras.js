function iniciarSerpentePalavras(container, nivel) {
  if (typeof window.encerrarSerpentePalavras === "function") {
    window.encerrarSerpentePalavras();
  }

  const lista = obterPalavrasPorNivel(nivel);
  const tamanho = 10;
  let indicePalavra = 0;
  let pontos = 0;
  let direcao = { r: 0, c: 1 };
  let cobra = [{ r: 4, c: 2 }];
  let letrasNoTabuleiro = [];
  let indiceLetraAlvo = 0;
  let loopId = null;
  let timeoutProximaRodada = null;
  let tratarTeclado = null;
  let palavrasConcluidas = 0;
  let erros = 0;
  let jogoEncerrado = false;
  let salvandoResultado = false;

  function limparLoop() {
    if (loopId) {
      clearInterval(loopId);
      loopId = null;
    }
    if (timeoutProximaRodada) {
      clearTimeout(timeoutProximaRodada);
      timeoutProximaRodada = null;
    }
  }

  function encerrarControles() {
    limparLoop();
    if (tratarTeclado) {
      document.removeEventListener("keydown", tratarTeclado);
      tratarTeclado = null;
    }
    if (window.encerrarSerpentePalavras === encerrarControles) {
      delete window.encerrarSerpentePalavras;
    }
  }

  function gerarLetrasAlvo(palavra) {
    const posicoesOcupadas = new Set(cobra.map(p => `${p.r},${p.c}`));
    letrasNoTabuleiro = [];

    palavra.split("").forEach((letra, idx) => {
      let r, c, chave;
      do {
        r = Math.floor(Math.random() * tamanho);
        c = Math.floor(Math.random() * tamanho);
        chave = `${r},${c}`;
      } while (posicoesOcupadas.has(chave));

      posicoesOcupadas.add(chave);
      letrasNoTabuleiro.push({ r, c, letra, ordem: idx });
    });
  }

  function prepararPalavra() {
    const item = lista[indicePalavra % lista.length];
    cobra = [{ r: 4, c: 2 }];
    direcao = { r: 0, c: 1 };
    indiceLetraAlvo = 0;
    gerarLetrasAlvo(item.palavra.toUpperCase());
    return item;
  }

  function mudarDirecao(novaDir) {
    if (novaDir.r === -direcao.r && novaDir.c === -direcao.c) return;
    direcao = novaDir;
  }

  function renderizarEstrutura(item) {
    container.innerHTML = `
      <h2>🐍 Serpente das Palavras</h2>
      <p>Leve a serpente até as letras na sequência correta para formar a palavra:</p>

      <div class="serpente-topo">
        <div class="alvo-palavra" id="alvo-palavra"></div>
        <div class="pontuacao-serpente" id="pontuacao-serpente">Pontos: ${pontos}</div>
      </div>

      <div class="tabuleiro-serpente" id="tabuleiro-serpente" role="grid" aria-label="Tabuleiro da serpente"></div>

      <div>
        <button class="btn-acao btn-som" id="btn-falar-serpente">🔊 Ouvir Palavra</button>
        <button class="btn-acao" id="btn-reiniciar-serpente">Reiniciar</button>
        <button class="btn-acao btn-finalizar-serpente" id="btn-finalizar-serpente">Salvar e finalizar</button>
      </div>

      <div class="controles-direcao">
        <p class="instrucao-controles">Use as setas ou W A S D. No celular, toque nos controles.</p>
        <button type="button" class="btn-dir" data-dir="cima" aria-label="Mover para cima" aria-keyshortcuts="ArrowUp W">▲</button>
        <div class="linha-direcao">
          <button type="button" class="btn-dir" data-dir="esquerda" aria-label="Mover para a esquerda" aria-keyshortcuts="ArrowLeft A">◀</button>
          <button type="button" class="btn-dir" data-dir="baixo" aria-label="Mover para baixo" aria-keyshortcuts="ArrowDown S">▼</button>
          <button type="button" class="btn-dir" data-dir="direita" aria-label="Mover para a direita" aria-keyshortcuts="ArrowRight D">▶</button>
        </div>
      </div>

      <div class="feedback" id="feedback-serpente"></div>
    `;

    document.getElementById("btn-falar-serpente").addEventListener("click", () => {
      tocarAudioPalavra(item);
    });

    document.getElementById("btn-reiniciar-serpente").addEventListener("click", () => {
      limparLoop();
      iniciarSerpentePalavras(container, nivel);
    });

    document.getElementById("btn-finalizar-serpente").addEventListener("click", async evento => {
      if (jogoEncerrado || salvandoResultado) return;
      if (pontos === 0 && palavrasConcluidas === 0 && erros === 0) {
        const feedback = document.getElementById("feedback-serpente");
        feedback.textContent = "Jogue um pouco antes de finalizar para salvar seu resultado.";
        feedback.style.color = "#b45309";
        return;
      }

      const botaoFinalizar = evento.currentTarget;
      salvandoResultado = true;
      encerrarControles();
      botaoFinalizar.disabled = true;
      const feedback = document.getElementById("feedback-serpente");
      feedback.textContent = "Salvando seu resultado...";
      feedback.style.color = "#1e293b";
      const salvo = await AlunosApp.salvarResultado({
        jogo: "serpente",
        nivel: Number(nivel),
        pontuacao: pontos,
        acertos: palavrasConcluidas,
        erros,
        detalhes: { palavrasConcluidas }
      });
      salvandoResultado = false;
      jogoEncerrado = salvo;
      if (salvo) {
        container.querySelectorAll("button").forEach(botao => { botao.disabled = true; });
      }
      feedback.textContent = salvo
        ? `Partida salva! ${palavrasConcluidas} palavra(s) concluída(s), ${pontos} pontos.`
        : "Não foi possível salvar. Verifique a conexão, selecione um aluno e tente novamente.";
      feedback.style.color = salvo ? "#16a34a" : "#dc2626";
    });

    const mapaDirecoes = {
      cima: { r: -1, c: 0 },
      baixo: { r: 1, c: 0 },
      esquerda: { r: 0, c: -1 },
      direita: { r: 0, c: 1 }
    };

    container.querySelectorAll(".btn-dir").forEach(btn => {
      btn.addEventListener("click", () => mudarDirecao(mapaDirecoes[btn.dataset.dir]));
    });
  }

  function atualizarTela(palavraAtual) {
    const alvoEl = document.getElementById("alvo-palavra");
    const pontosEl = document.getElementById("pontuacao-serpente");
    const tabEl = document.getElementById("tabuleiro-serpente");
    if (!alvoEl || !pontosEl || !tabEl) return;

    const formadas = palavraAtual
      .split("")
      .map((ch, idx) => (idx < indiceLetraAlvo ? ch : "_"))
      .join(" ");

    alvoEl.textContent = formadas;
    pontosEl.textContent = `Pontos: ${pontos}`;

    tabEl.innerHTML = "";
    for (let r = 0; r < tamanho; r++) {
      for (let c = 0; c < tamanho; c++) {
        const div = document.createElement("div");
        div.className = "celula-serpente";
        div.setAttribute("role", "gridcell");

        const ehCabeca = cobra[0].r === r && cobra[0].c === c;
        const ehCorpo = cobra.slice(1).some(parte => parte.r === r && parte.c === c);
        const letraItem = letrasNoTabuleiro.find(l => l.r === r && l.c === c);

        if (ehCabeca) {
          div.classList.add("cabeca");
          div.setAttribute("aria-label", "Cabeça da serpente");
          const angulo = direcao.r === -1 ? 0 : direcao.c === 1 ? 90 : direcao.r === 1 ? 180 : 270;
          div.style.setProperty("--angulo-cabeca", `${angulo}deg`);
          div.innerHTML = `
            <svg class="icone-cabeca-serpente" viewBox="0 0 64 64" aria-hidden="true">
              <defs>
                <linearGradient id="cor-cabeca-serpente" x1="0" y1="0" x2="1" y2="1">
                  <stop offset="0" stop-color="#86efac"></stop>
                  <stop offset="1" stop-color="#16a34a"></stop>
                </linearGradient>
              </defs>
              <path d="M32 5C19 5 9 15 9 28v5c0 10 5 17 14 21l9 5 9-5c9-4 14-11 14-21v-5C55 15 45 5 32 5Z"
                fill="url(#cor-cabeca-serpente)" stroke="#14532d" stroke-width="3" stroke-linejoin="round"></path>
              <path d="M15 38c4 5 10 8 17 8s13-3 17-8" fill="#bbf7d0" stroke="#15803d" stroke-width="2"></path>
              <ellipse cx="22" cy="25" rx="7" ry="8" fill="#fff"></ellipse>
              <ellipse cx="42" cy="25" rx="7" ry="8" fill="#fff"></ellipse>
              <circle cx="24" cy="27" r="3.5" fill="#172554"></circle>
              <circle cx="40" cy="27" r="3.5" fill="#172554"></circle>
              <circle cx="25" cy="26" r="1.2" fill="#fff"></circle>
              <circle cx="41" cy="26" r="1.2" fill="#fff"></circle>
              <path d="M25 37c4 3 10 3 14 0" fill="none" stroke="#14532d" stroke-width="2" stroke-linecap="round"></path>
              <path d="M32 48v8m0-3-4 4m4-4 4 4" fill="none" stroke="#ef4444" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"></path>
            </svg>
          `;
        } else if (ehCorpo) {
          div.classList.add("corpo");
          div.textContent = "●";
          div.setAttribute("aria-label", "Corpo da serpente");
        } else if (letraItem) {
          div.classList.add("letra-alvo");
          div.textContent = letraItem.letra;
          div.setAttribute("aria-label", `Letra ${letraItem.letra}`);
        } else {
          div.setAttribute("aria-label", "Espaço vazio");
        }

        tabEl.appendChild(div);
      }
    }
  }

  function iniciarRodada() {
    limparLoop();
    const item = prepararPalavra();
    const palavraAtual = item.palavra.toUpperCase();
    renderizarEstrutura(item);
    atualizarTela(palavraAtual);

    const feedback = document.getElementById("feedback-serpente");
    if (feedback) {
      feedback.style.color = "#1e293b";
      feedback.textContent = `Próxima letra: ${palavraAtual[indiceLetraAlvo]}`;
    }

    const velocidadeMs = Number(nivel) === 1 ? 420 : 340;

    loopId = setInterval(() => {
      if (!document.getElementById("tabuleiro-serpente")) {
        limparLoop();
        return;
      }

      const cabecaAtual = cobra[0];
      let novoR = cabecaAtual.r + direcao.r;
      let novoC = cabecaAtual.c + direcao.c;

      // Mantém dentro da grade (atravessa borda para facilitar o jogo infantil)
      if (novoR < 0) novoR = tamanho - 1;
      if (novoR >= tamanho) novoR = 0;
      if (novoC < 0) novoC = tamanho - 1;
      if (novoC >= tamanho) novoC = 0;

      const novaCabeca = { r: novoR, c: novoC };
      cobra.unshift(novaCabeca);

      const idxLetra = letrasNoTabuleiro.findIndex(l => l.r === novoR && l.c === novoC);
      let cresceu = false;

      if (idxLetra !== -1) {
        const tocada = letrasNoTabuleiro[idxLetra];
        const letraEsperada = palavraAtual[indiceLetraAlvo];

        if (tocada.letra === letraEsperada) {
          letrasNoTabuleiro.splice(idxLetra, 1);
          indiceLetraAlvo++;
          pontos += 10;
          cresceu = true;
          falarTexto(tocada.letra);

          if (feedback) {
            feedback.style.color = "#16a34a";
            if (indiceLetraAlvo < palavraAtual.length) {
              feedback.textContent = `Boa! Agora pegue a letra ${palavraAtual[indiceLetraAlvo]}.`;
            } else {
              feedback.textContent = `🎉 Palavra formada: ${palavraAtual} ${item.emoji}!`;
            }
          }

          if (indiceLetraAlvo >= palavraAtual.length) {
            palavrasConcluidas++;
            limparLoop();
            tocarAudioPalavra(item);
            atualizarTela(palavraAtual);
            timeoutProximaRodada = setTimeout(() => {
              if (!document.getElementById("tabuleiro-serpente")) return;
              indicePalavra++;
              iniciarRodada();
            }, 1500);
            return;
          }
        } else if (feedback) {
          erros++;
          feedback.style.color = "#d97706";
          feedback.textContent = `Ops! A próxima letra é ${letraEsperada}.`;
        }
      }

      if (!cresceu) {
        cobra.pop();
      }

      atualizarTela(palavraAtual);
    }, velocidadeMs);
  }

  tratarTeclado = function (e) {
    if (!document.getElementById("tabuleiro-serpente")) return;
    if (e.target instanceof HTMLElement && e.target.closest("input, select, textarea, [contenteditable='true']")) return;

    const mapaTeclas = {
      ArrowUp: { r: -1, c: 0 },
      w: { r: -1, c: 0 },
      W: { r: -1, c: 0 },
      ArrowDown: { r: 1, c: 0 },
      s: { r: 1, c: 0 },
      S: { r: 1, c: 0 },
      ArrowLeft: { r: 0, c: -1 },
      a: { r: 0, c: -1 },
      A: { r: 0, c: -1 },
      ArrowRight: { r: 0, c: 1 },
      d: { r: 0, c: 1 },
      D: { r: 0, c: 1 }
    };
    const novaDirecao = mapaTeclas[e.key];
    if (!novaDirecao) return;
    e.preventDefault();
    mudarDirecao(novaDirecao);
  }

  iniciarRodada();
  document.addEventListener("keydown", tratarTeclado);
  window.encerrarSerpentePalavras = encerrarControles;
}