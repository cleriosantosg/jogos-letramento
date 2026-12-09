function iniciarForca(container, nivel) {
  const lista = obterPalavrasPorNivel(nivel);
  let indiceAtual = 0;
  let rodadasSalvas = 0;
  let jogoEncerrado = false;

  function renderizarRodada() {
    const alvo = lista[indiceAtual % lista.length];
    const palavra = alvo.palavra.toUpperCase();
    const letrasCertas = new Set();
    const letrasErradas = new Set();
    const maxErros = 6;
    const alfabeto = "ABCDEFGHIJKLMNOPQRSTUVWXYZ".split("");
    let resultadoSalvo = false;

    function salvarRodada({ parcial, venceu, erros }) {
      if (resultadoSalvo) return true;

      const salvo = AlunosApp.salvarResultado({
        jogo: "forca",
        nivel: Number(nivel),
        pontuacao: venceu ? Math.max(0, 10 - erros) : 0,
        acertos: letrasCertas.size,
        erros,
        detalhes: { palavra, parcial }
      });
      resultadoSalvo = salvo;
      if (salvo) rodadasSalvas++;
      return salvo;
    }

    function desenharEstado() {
      const erros = letrasErradas.size;
      const venceu = palavra.split("").every(ch => letrasCertas.has(ch));
      const perdeu = erros >= maxErros;

      container.innerHTML = `
        <h2>🎯 Jogo da Forca</h2>
        <div class="forca-dica">💡 Dica: ${alvo.dica}</div>
        <div class="forca-status">Tentativas restantes: ${maxErros - erros} de ${maxErros}</div>

        <div class="forca-palavra">
          ${palavra.split("").map(ch => `
            <span class="slot-letra">${(letrasCertas.has(ch) || perdeu) ? ch : ""}</span>
          `).join("")}
        </div>

        <div class="teclado-forca" id="teclado-forca">
          ${alfabeto.map(letra => {
            const jaUsada = letrasCertas.has(letra) || letrasErradas.has(letra);
            const classeExtra = letrasCertas.has(letra)
              ? "certa"
              : letrasErradas.has(letra)
              ? "errada"
              : "";
            return `
              <button
                type="button"
                class="btn-letra ${classeExtra}"
                data-letra="${letra}"
                ${(jaUsada || venceu || perdeu) ? "disabled" : ""}
              >
                ${letra}
              </button>
            `;
          }).join("")}
        </div>

        <div>
          <button class="btn-acao btn-som" id="btn-dica-som">🔊 Ouvir Dica</button>
          ${(venceu || perdeu) ? `<button class="btn-acao" id="btn-proxima-forca">Próxima Palavra</button>` : ""}
          <button class="btn-acao" id="btn-finalizar-forca">Salvar e finalizar</button>
        </div>

        <div class="feedback" id="feedback-forca"></div>
      `;

      const feedback = document.getElementById("feedback-forca");

      if (venceu) {
        feedback.style.color = "#16a34a";
        feedback.textContent = `🎉 Parabéns! Você descobriu a palavra ${palavra} ${alvo.emoji}!`;
        tocarAudioPalavra(alvo);
      } else if (perdeu) {
        feedback.style.color = "#dc2626";
        feedback.textContent = `A palavra era ${palavra} ${alvo.emoji}. Vamos para a próxima!`;
      }

      if ((venceu || perdeu) && !resultadoSalvo) {
        salvarRodada({ parcial: false, venceu, erros });
      }

      document.getElementById("btn-dica-som").addEventListener("click", () => {
        falarTexto(alvo.dica);
      });

      document.getElementById("btn-finalizar-forca").addEventListener("click", () => {
        if (jogoEncerrado) return;

        const feedbackFinal = document.getElementById("feedback-forca");
        const jogouRodada = letrasCertas.size > 0 || letrasErradas.size > 0;
        if (!resultadoSalvo && jogouRodada && !salvarRodada({
          parcial: !venceu && !perdeu,
          venceu,
          erros
        })) {
          feedbackFinal.style.color = "#dc2626";
          feedbackFinal.textContent = "Não foi possível salvar. Selecione um aluno e tente novamente.";
          return;
        }
        if (!resultadoSalvo && rodadasSalvas === 0) {
          feedbackFinal.style.color = "#b45309";
          feedbackFinal.textContent = "Jogue uma rodada antes de finalizar para salvar seu resultado.";
          return;
        }

        jogoEncerrado = true;
        container.querySelectorAll("button").forEach(botao => { botao.disabled = true; });
        feedbackFinal.style.color = "#16a34a";
        feedbackFinal.textContent = resultadoSalvo
          ? `Partida finalizada. Resultado da palavra ${palavra} salvo.`
          : "Partida finalizada. Os resultados das rodadas concluídas já foram salvos.";
      });

      const btnProxima = document.getElementById("btn-proxima-forca");
      if (btnProxima) {
        btnProxima.addEventListener("click", () => {
          if (jogoEncerrado) return;
          indiceAtual++;
          renderizarRodada();
        });
      }

      container.querySelectorAll(".btn-letra").forEach(btn => {
        btn.addEventListener("click", () => {
          if (jogoEncerrado) return;
          const letra = btn.dataset.letra;
          if (palavra.includes(letra)) {
            letrasCertas.add(letra);
            falarTexto(letra);
          } else {
            letrasErradas.add(letra);
          }
          desenharEstado();
        });
      });
    }

    desenharEstado();
  }

  renderizarRodada();
}