function iniciarLeituraVisualSonora(container, nivel) {
  const lista = obterPalavrasPorNivel(nivel);
  let indiceAtual = 0;
  let timeoutAvanco = null;
  let erros = 0;
  let errosTotais = 0;
  let acertos = 0;
  let pontuacao = 0;
  let rodadaConcluida = false;
  let partidaTravada = false;
  let salvandoResultado = false;
  let resultadoSalvo = false;

  function cancelarRodadaPendente() {
    if (timeoutAvanco) {
      clearTimeout(timeoutAvanco);
      timeoutAvanco = null;
    }
  }

  function embaralhar(array) {
    return [...array].sort(() => Math.random() - 0.5);
  }

  function renderizarRodada() {
    const alvo = lista[indiceAtual % lista.length];
    const distratores = embaralhar(lista.filter(p => p.palavra !== alvo.palavra)).slice(0, 2);
    const opcoes = embaralhar([alvo, ...distratores]);

    container.innerHTML = `
      <h2>🔊 Leitura Visual e Sonora</h2>
      <p>Leia a palavra (ou ouça o som) e clique na figura correspondente:</p>

      <div class="palavra-destaque">${alvo.palavra}</div>

      <div class="silabas">
        ${alvo.silabas.map(s => `<span class="silaba-badge">${s}</span>`).join("")}
      </div>

      <button class="btn-acao btn-som" id="btn-ouvir">🔊 Ouvir Palavra</button>
      <button class="btn-acao" id="btn-finalizar-leitura">Finalizar e salvar</button>

      <div class="opcoes-imagens">
        ${opcoes.map(op => `
          <button class="btn-imagem" data-palavra="${op.palavra}" aria-label="${op.palavra}">
            ${op.emoji}
          </button>
        `).join("")}
      </div>

      <div class="feedback" id="feedback-leitura"></div>
    `;

    document.getElementById("btn-ouvir").addEventListener("click", () => {
      tocarAudioPalavra(alvo);
    });

    const botoes = container.querySelectorAll(".btn-imagem");
    const feedback = document.getElementById("feedback-leitura");

    document.getElementById("btn-finalizar-leitura").addEventListener("click", evento => {
      if (resultadoSalvo || salvandoResultado) return;
      if (acertos === 0 && errosTotais === 0) {
        feedback.style.color = "#b45309";
        feedback.textContent = "Jogue uma rodada antes de finalizar para salvar seu resultado.";
        return;
      }

      partidaTravada = true;
      rodadaConcluida = true;
      cancelarRodadaPendente();
      botoes.forEach(opcao => { opcao.disabled = true; });
      evento.currentTarget.disabled = true;
      salvandoResultado = true;
      const salvo = AlunosApp.salvarResultado({
        jogo: "leitura",
        nivel: Number(nivel),
        pontuacao,
        acertos,
        erros: errosTotais,
        detalhes: { rodadasRespondidas: acertos }
      });
      salvandoResultado = false;
      resultadoSalvo = salvo;
      evento.currentTarget.disabled = salvo;
      feedback.style.color = salvo ? "#16a34a" : "#dc2626";
      feedback.textContent = salvo
        ? `Partida salva! ${acertos} acerto(s), ${pontuacao} pontos.`
        : "Não foi possível salvar. Selecione um aluno e tente novamente.";
    });

    botoes.forEach(btn => {
      btn.addEventListener("click", () => {
        if (partidaTravada || rodadaConcluida) return;
        if (btn.dataset.palavra === alvo.palavra) {
          rodadaConcluida = true;
          acertos++;
          pontuacao += Math.max(0, 10 - erros * 2);
          btn.classList.add("correto");
          botoes.forEach(opcao => { opcao.disabled = true; });
          feedback.style.color = "#16a34a";
          feedback.textContent = `🎉 Muito bem! Você acertou: ${alvo.palavra}!`;
          falarTexto(`Muito bem! ${alvo.palavra}`);

          timeoutAvanco = setTimeout(() => {
            if (!container.contains(btn) || partidaTravada) return;
            indiceAtual++;
            erros = 0;
            rodadaConcluida = false;
            renderizarRodada();
          }, 1400);
        } else {
          if (btn.classList.contains("errado")) return;
          erros++;
          errosTotais++;
          btn.classList.add("errado");
          feedback.style.color = "#dc2626";
          feedback.textContent = "Quase! Tente ler as sílabas novamente.";
          falarTexto("Tente novamente");
        }
      });
    });
  }

  renderizarRodada();
  container.dataset.jogoAtivo = "leitura";
}