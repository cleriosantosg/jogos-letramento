function iniciarForca(container, nivel) {
  const lista = obterPalavrasPorNivel(nivel);
  let indiceAtual = 0;

  function renderizarRodada() {
    const alvo = lista[indiceAtual % lista.length];
    const palavra = alvo.palavra.toUpperCase();
    const letrasCertas = new Set();
    const letrasErradas = new Set();
    const maxErros = 6;
    const alfabeto = "ABCDEFGHIJKLMNOPQRSTUVWXYZ".split("");
    let resultadoSalvo = false;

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
        resultadoSalvo = true;
        AlunosApp.salvarResultado({
          jogo: "forca",
          nivel: Number(nivel),
          pontuacao: venceu ? Math.max(0, 10 - erros) : 0,
          acertos: letrasCertas.size,
          erros,
          detalhes: { palavra }
        });
      }

      document.getElementById("btn-dica-som").addEventListener("click", () => {
        falarTexto(alvo.dica);
      });

      const btnProxima = document.getElementById("btn-proxima-forca");
      if (btnProxima) {
        btnProxima.addEventListener("click", () => {
          indiceAtual++;
          renderizarRodada();
        });
      }

      container.querySelectorAll(".btn-letra").forEach(btn => {
        btn.addEventListener("click", () => {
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