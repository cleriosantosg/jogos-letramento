const PLANETAS_ESPACO = [
  { id: "mercurio", nome: "Mercúrio", emoji: "🪨", imagem: "assets/imagens/mercurio.svg", dica: "É o planeta mais próximo do Sol e também o menor." },
  { id: "venus", nome: "Vênus", emoji: "🟡", dica: "Seu nome lembra a deusa romana do amor; é o planeta mais quente." },
  { id: "terra", nome: "Terra", emoji: "🌍", dica: "É o planeta onde vivemos." },
  { id: "marte", nome: "Marte", emoji: "🔴", dica: "É conhecido como o planeta vermelho." },
  { id: "jupiter", nome: "Júpiter", emoji: "🟤", dica: "É o maior planeta do Sistema Solar." },
  { id: "saturno", nome: "Saturno", emoji: "🪐", dica: "Tem anéis muito visíveis ao seu redor." },
  { id: "urano", nome: "Urano", emoji: "🧊", dica: "É azul-esverdeado e gira inclinado, quase de lado." },
  { id: "netuno", nome: "Netuno", emoji: "🔵", dica: "É o planeta mais distante do Sol e tem ventos muito fortes." }
];

function iniciarEspaco(container, nivel) {
  const planetasDisponiveis = embaralharPlanetas(PLANETAS_ESPACO);
  const orbitas = Array(PLANETAS_ESPACO.length).fill(null);
  let orbitaSelecionada = null;
  let planetaSelecionado = null;
  let acertos = 0;
  let erros = 0;
  let pontuacao = 0;
  let resultadoSalvo = false;
  let salvandoResultado = false;
  let partidaEncerrada = false;

  function atualizarIcone(elemento, planeta) {
    elemento.replaceChildren();
    if (!planeta) {
      elemento.textContent = "?";
      return;
    }

    if (planeta.imagem) {
      const imagem = document.createElement("img");
      imagem.className = "ilustracao-planeta-espaco";
      imagem.src = planeta.imagem;
      imagem.alt = "";
      elemento.appendChild(imagem);
      return;
    }

    elemento.textContent = planeta.emoji;
  }

  function salvarResultado() {
    if (resultadoSalvo) return true;
    if (salvandoResultado) return false;

    salvandoResultado = true;
    const salvo = AlunosApp.salvarResultado({
      jogo: "espaco",
      nivel: Number(nivel),
      pontuacao,
      acertos,
      erros,
      detalhes: {
        planetasNaOrdem: orbitas.map(id => PLANETAS_ESPACO.find(planeta => planeta.id === id)?.nome || null)
      }
    });
    salvandoResultado = false;
    resultadoSalvo = salvo;
    return salvo;
  }

  function atualizarInterface() {
    const slots = container.querySelectorAll(".slot-orbita-espaco");
    slots.forEach((slot, indice) => {
      const planeta = PLANETAS_ESPACO.find(item => item.id === orbitas[indice]);
      slot.classList.toggle("ocupada", Boolean(planeta));
      slot.classList.toggle("selecionada", orbitaSelecionada === indice);
      slot.setAttribute("aria-label", planeta
        ? `Órbita ${indice + 1}: ${planeta.nome}`
        : `Órbita ${indice + 1}, vazia`);
      atualizarIcone(slot.querySelector(".slot-icone-espaco"), planeta);
      slot.disabled = Boolean(planeta) || partidaEncerrada;
    });

    container.querySelectorAll(".planeta-opcao-espaco").forEach(botao => {
      const jaPosicionado = orbitas.includes(botao.dataset.planeta);
      botao.disabled = jaPosicionado || partidaEncerrada;
      botao.classList.toggle("selecionado", planetaSelecionado === botao.dataset.planeta);
      botao.setAttribute("aria-pressed", String(planetaSelecionado === botao.dataset.planeta));
    });

    const dicaBotao = document.getElementById("btn-dica-espaco");
    dicaBotao.disabled = orbitaSelecionada === null || partidaEncerrada;
    dicaBotao.textContent = orbitaSelecionada === null
      ? "Selecione uma órbita para ver a dica"
      : `Ver dica da órbita ${orbitaSelecionada + 1}`;

    document.getElementById("pontuacao-espaco").textContent = `Pontos: ${pontuacao}`;
  }

  function exibirFeedback(mensagem, tipo) {
    const feedback = document.getElementById("feedback-espaco");
    feedback.textContent = mensagem;
    feedback.dataset.tipo = tipo || "";
  }

  function posicionarPlaneta(id) {
    if (partidaEncerrada || orbitaSelecionada === null) return;

    const planeta = PLANETAS_ESPACO.find(item => item.id === id);
    if (!planeta) return;

    const esperado = PLANETAS_ESPACO[orbitaSelecionada];
    if (planeta.id !== esperado.id) {
      erros++;
      planetaSelecionado = null;
      atualizarInterface();
      exibirFeedback(`${planeta.nome} não pertence à órbita ${orbitaSelecionada + 1}. Use a dica e tente outra vez.`, "erro");
      return;
    }

    orbitas[orbitaSelecionada] = planeta.id;
    acertos++;
    pontuacao = Math.max(0, acertos * 10 - erros * 2);
    planetaSelecionado = null;
    orbitaSelecionada = null;
    document.getElementById("texto-dica-espaco").textContent =
      acertos === PLANETAS_ESPACO.length
        ? "Todos os planetas estão posicionados."
        : "Selecione outra órbita para continuar.";
    atualizarInterface();

    if (acertos === PLANETAS_ESPACO.length) {
      if (salvarResultado()) {
        exibirFeedback("Excelente! Você organizou todos os planetas e o resultado foi salvo. Salve e finalize para encerrar.", "sucesso");
      } else {
        exibirFeedback("Sistema Solar completo! Selecione um aluno e clique em Salvar e finalizar para registrar o resultado.", "erro");
      }
      return;
    }

    exibirFeedback(`Isso mesmo! ${planeta.nome} ocupa a órbita ${PLANETAS_ESPACO.indexOf(esperado) + 1}. Escolha a próxima órbita.`, "sucesso");
  }

  function renderizar() {
    container.innerHTML = `
      <h2>🪐 Espaço: Sistema Solar</h2>
      <p class="instrucoes-espaco">Posicione os planetas em ordem, começando pela órbita mais próxima do Sol. Escolha uma órbita, leia a dica e selecione o planeta.</p>

      <div class="espaco-layout">
        <div class="sistema-solar" role="group" aria-label="Órbitas dos planetas ao redor do Sol">
          ${PLANETAS_ESPACO.map((planeta, indice) => {
            const diametro = 30 + indice * 8;
            const angulo = (-90 + indice * 137.5) * Math.PI / 180;
            const x = 50 + Math.cos(angulo) * 50;
            const y = 50 + Math.sin(angulo) * 50;
            return `
              <div class="orbita-espaco" style="width:${diametro}%;">
                <button type="button" class="slot-orbita-espaco" data-orbita="${indice}"
                  style="left:${x}%;top:${y}%;" aria-label="Órbita ${indice + 1}, vazia">
                  <span class="slot-icone-espaco">?</span>
                  <span class="slot-numero-espaco">${indice + 1}</span>
                </button>
              </div>
            `;
          }).join("")}
          <div class="sol-espaco" aria-label="Sol"><span aria-hidden="true">☀️</span><small>Sol</small></div>
        </div>

        <div class="painel-espaco">
          <p id="pontuacao-espaco" aria-live="polite">Pontos: 0</p>
          <h3>Planetas disponíveis</h3>
          <div class="planetas-espaco" role="group" aria-label="Escolha um planeta">
            ${planetasDisponiveis.map(planeta => `
              <button type="button" class="planeta-opcao-espaco" data-planeta="${planeta.id}" aria-pressed="false">
                <span class="planeta-icone-espaco" aria-hidden="true"></span>
                <span>${planeta.nome}</span>
              </button>
            `).join("")}
          </div>
          <div class="acoes-espaco">
            <button type="button" class="btn-acao btn-som" id="btn-dica-espaco" disabled>Selecione uma órbita para ver a dica</button>
            <button type="button" class="btn-acao" id="btn-finalizar-espaco">Salvar e finalizar</button>
          </div>
          <p class="dica-espaco" id="texto-dica-espaco" aria-live="polite">Selecione uma órbita para consultar a dica.</p>
          <p class="feedback-espaco" id="feedback-espaco" role="status">Clique em uma órbita numerada para começar.</p>
        </div>
      </div>
    `;

    container.querySelectorAll(".planeta-opcao-espaco").forEach(botao => {
      const planeta = PLANETAS_ESPACO.find(item => item.id === botao.dataset.planeta);
      atualizarIcone(botao.querySelector(".planeta-icone-espaco"), planeta);
    });

    container.querySelectorAll(".slot-orbita-espaco").forEach(slot => {
      slot.addEventListener("click", () => {
        if (partidaEncerrada) return;
        const indice = Number(slot.dataset.orbita);
        if (orbitas[indice]) return;

        orbitaSelecionada = indice;
        document.getElementById("texto-dica-espaco").textContent = "Selecione Ver dica para receber uma pista sobre este planeta.";
        if (planetaSelecionado) {
          posicionarPlaneta(planetaSelecionado);
        } else {
          atualizarInterface();
          exibirFeedback(`Órbita ${indice + 1} selecionada. Consulte a dica ou escolha um planeta.`, "");
        }
      });
    });

    container.querySelectorAll(".planeta-opcao-espaco").forEach(botao => {
      botao.addEventListener("click", () => {
        if (partidaEncerrada || botao.disabled) return;
        const id = botao.dataset.planeta;
        if (orbitaSelecionada !== null) {
          posicionarPlaneta(id);
          return;
        }

        planetaSelecionado = planetaSelecionado === id ? null : id;
        atualizarInterface();
        exibirFeedback(planetaSelecionado
          ? `${botao.querySelector("span:last-child").textContent} selecionado. Agora escolha uma órbita.`
          : "Seleção de planeta cancelada.", "");
      });
    });

    document.getElementById("btn-dica-espaco").addEventListener("click", () => {
      if (orbitaSelecionada === null || partidaEncerrada) return;
      document.getElementById("texto-dica-espaco").textContent =
        `Dica da órbita ${orbitaSelecionada + 1}: ${PLANETAS_ESPACO[orbitaSelecionada].dica}`;
    });

    document.getElementById("btn-finalizar-espaco").addEventListener("click", () => {
      if (partidaEncerrada || salvandoResultado) return;
      if (acertos === 0 && erros === 0) {
        exibirFeedback("Posicione pelo menos um planeta antes de finalizar.", "aviso");
        return;
      }

      const salvo = salvarResultado();
      if (!salvo) {
        exibirFeedback("Não foi possível salvar. Selecione um aluno e tente novamente.", "erro");
        return;
      }

      partidaEncerrada = true;
      container.querySelectorAll("button").forEach(botao => { botao.disabled = true; });
      exibirFeedback(`Partida salva! ${acertos} planeta(s) correto(s), ${pontuacao} pontos.`, "sucesso");
    });

    atualizarInterface();
  }

  renderizar();
}

function embaralharPlanetas(planetas) {
  const embaralhados = [...planetas];
  for (let indice = embaralhados.length - 1; indice > 0; indice--) {
    const outroIndice = Math.floor(Math.random() * (indice + 1));
    [embaralhados[indice], embaralhados[outroIndice]] = [embaralhados[outroIndice], embaralhados[indice]];
  }
  return embaralhados;
}