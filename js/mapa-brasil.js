const ESTADOS_BRASIL = [
  { codigo: "11", uf: "RO", nome: "Rondônia", capital: "Porto Velho" },
  { codigo: "12", uf: "AC", nome: "Acre", capital: "Rio Branco" },
  { codigo: "13", uf: "AM", nome: "Amazonas", capital: "Manaus" },
  { codigo: "14", uf: "RR", nome: "Roraima", capital: "Boa Vista" },
  { codigo: "15", uf: "PA", nome: "Pará", capital: "Belém" },
  { codigo: "16", uf: "AP", nome: "Amapá", capital: "Macapá" },
  { codigo: "17", uf: "TO", nome: "Tocantins", capital: "Palmas" },
  { codigo: "21", uf: "MA", nome: "Maranhão", capital: "São Luís" },
  { codigo: "22", uf: "PI", nome: "Piauí", capital: "Teresina" },
  { codigo: "23", uf: "CE", nome: "Ceará", capital: "Fortaleza" },
  { codigo: "24", uf: "RN", nome: "Rio Grande do Norte", capital: "Natal" },
  { codigo: "25", uf: "PB", nome: "Paraíba", capital: "João Pessoa" },
  { codigo: "26", uf: "PE", nome: "Pernambuco", capital: "Recife" },
  { codigo: "27", uf: "AL", nome: "Alagoas", capital: "Maceió" },
  { codigo: "28", uf: "SE", nome: "Sergipe", capital: "Aracaju" },
  { codigo: "29", uf: "BA", nome: "Bahia", capital: "Salvador" },
  { codigo: "31", uf: "MG", nome: "Minas Gerais", capital: "Belo Horizonte" },
  { codigo: "32", uf: "ES", nome: "Espírito Santo", capital: "Vitória" },
  { codigo: "33", uf: "RJ", nome: "Rio de Janeiro", capital: "Rio de Janeiro" },
  { codigo: "35", uf: "SP", nome: "São Paulo", capital: "São Paulo" },
  { codigo: "41", uf: "PR", nome: "Paraná", capital: "Curitiba" },
  { codigo: "42", uf: "SC", nome: "Santa Catarina", capital: "Florianópolis" },
  { codigo: "43", uf: "RS", nome: "Rio Grande do Sul", capital: "Porto Alegre" },
  { codigo: "50", uf: "MS", nome: "Mato Grosso do Sul", capital: "Campo Grande" },
  { codigo: "51", uf: "MT", nome: "Mato Grosso", capital: "Cuiabá" },
  { codigo: "52", uf: "GO", nome: "Goiás", capital: "Goiânia" },
  { codigo: "53", uf: "DF", nome: "Distrito Federal", capital: "Brasília" }
];

function iniciarMapaBrasil(container, nivel) {
  const geometria = window.GEOMETRIA_ESTADOS_BRASIL;
  if (
    !geometria ||
    Object.keys(geometria).length !== ESTADOS_BRASIL.length ||
    ESTADOS_BRASIL.some(estado => !geometria[estado.codigo]?.d || !geometria[estado.codigo]?.label)
  ) {
    container.textContent = "Não foi possível carregar o mapa do Brasil. Atualize a página e tente novamente.";
    throw new Error("A geometria local do mapa do Brasil está incompleta.");
  }

  const estadosOrdenados = [...ESTADOS_BRASIL].sort((a, b) => a.nome.localeCompare(b.nome, "pt-BR"));
  const estadosConcluidos = new Set();
  let estadoAtual = null;
  let acertos = 0;
  let erros = 0;
  let pontuacao = 0;
  let resultadoSalvo = false;
  let partidaEncerrada = false;

  container.innerHTML = `
    <h2>🗺️ Mapa do Brasil: Capitais</h2>
    <p class="instrucoes-mapa-brasil">Escolha um estado no mapa ou na lista e descubra qual é a sua capital.</p>
    <div class="mapa-brasil-layout">
      <div class="visual-mapa-brasil">
        <svg id="mapa-estados-brasil" class="mapa-estados-brasil" viewBox="0 0 700 700"
          role="group" aria-label="Mapa interativo dos estados do Brasil e do Distrito Federal"></svg>
        <p class="fonte-mapa-brasil">Contornos estaduais: IBGE, API de Malhas (qualidade mínima).</p>
      </div>
      <section class="painel-mapa-brasil" aria-labelledby="pergunta-mapa-brasil">
        <p class="progresso-mapa-brasil" id="progresso-mapa-brasil" aria-live="polite"></p>
        <p class="pontuacao-mapa-brasil" id="pontuacao-mapa-brasil"></p>
        <h3 id="pergunta-mapa-brasil">Escolha um estado para começar.</h3>
        <div class="opcoes-capitais-brasil" id="opcoes-capitais-brasil" role="group" aria-label="Opções de capital"></div>
        <p class="feedback-mapa-brasil" id="feedback-mapa-brasil" role="status" aria-live="polite">
          Clique em uma parte do mapa ou escolha o nome de um estado abaixo.
        </p>
        <button type="button" class="btn-acao" id="btn-finalizar-mapa-brasil">Salvar e finalizar</button>
      </section>
    </div>
    <section class="lista-mapa-brasil" aria-labelledby="titulo-lista-mapa-brasil">
      <h3 id="titulo-lista-mapa-brasil">Estados do Brasil</h3>
      <div class="botoes-estados-brasil" id="botoes-estados-brasil"></div>
    </section>
  `;

  const svg = container.querySelector("#mapa-estados-brasil");
  const mapaEstados = new Map();
  const namespaceSvg = "http://www.w3.org/2000/svg";

  ESTADOS_BRASIL.forEach(estado => {
    const forma = document.createElementNS(namespaceSvg, "path");
    forma.classList.add("estado-mapa-brasil");
    forma.setAttribute("d", geometria[estado.codigo].d);
    forma.setAttribute("data-codigo", estado.codigo);
    forma.setAttribute("role", "button");
    forma.setAttribute("tabindex", "0");
    forma.setAttribute("aria-label", estado.nome);
    forma.setAttribute("aria-pressed", "false");
    const titulo = document.createElementNS(namespaceSvg, "title");
    titulo.textContent = estado.nome;
    forma.appendChild(titulo);
    forma.addEventListener("click", () => selecionarEstado(estado.codigo));
    forma.addEventListener("keydown", evento => {
      if (evento.key === "Enter" || evento.key === " ") {
        evento.preventDefault();
        selecionarEstado(estado.codigo);
      }
    });
    svg.appendChild(forma);
    mapaEstados.set(estado.codigo, forma);

    const rotulo = document.createElementNS(namespaceSvg, "text");
    rotulo.classList.add("rotulo-uf-mapa-brasil");
    rotulo.setAttribute("x", geometria[estado.codigo].label[0]);
    rotulo.setAttribute("y", geometria[estado.codigo].label[1]);
    rotulo.setAttribute("aria-hidden", "true");
    rotulo.textContent = estado.uf;
    svg.appendChild(rotulo);
  });

  const listaEstados = container.querySelector("#botoes-estados-brasil");
  estadosOrdenados.forEach(estado => {
    const botao = document.createElement("button");
    botao.type = "button";
    botao.className = "botao-estado-brasil";
    botao.dataset.codigo = estado.codigo;
    botao.setAttribute("aria-pressed", "false");
    botao.innerHTML = `<span class="sigla-estado-brasil">${estado.uf}</span><span>${estado.nome}</span>`;
    botao.addEventListener("click", () => selecionarEstado(estado.codigo));
    listaEstados.appendChild(botao);
  });

  function atualizarInterface() {
    container.querySelector("#progresso-mapa-brasil").textContent =
      `Capitais descobertas: ${estadosConcluidos.size} de ${ESTADOS_BRASIL.length}`;
    container.querySelector("#pontuacao-mapa-brasil").textContent =
      `Pontos: ${pontuacao} · Acertos: ${acertos} · Erros: ${erros}`;

    ESTADOS_BRASIL.forEach(estado => {
      const selecionado = estadoAtual?.codigo === estado.codigo;
      const concluido = estadosConcluidos.has(estado.codigo);
      const forma = mapaEstados.get(estado.codigo);
      forma.classList.toggle("selecionado", selecionado);
      forma.classList.toggle("concluido", concluido);
      forma.setAttribute("aria-pressed", String(selecionado));
      forma.setAttribute("aria-label", concluido ? `${estado.nome}, capital descoberta` : estado.nome);
      forma.setAttribute("aria-disabled", String(concluido || partidaEncerrada));
      forma.setAttribute("tabindex", concluido || partidaEncerrada ? "-1" : "0");

      const botao = listaEstados.querySelector(`[data-codigo="${estado.codigo}"]`);
      botao.disabled = concluido || partidaEncerrada;
      botao.classList.toggle("concluido", concluido);
      botao.classList.toggle("selecionado", selecionado);
      botao.setAttribute("aria-pressed", String(selecionado));
    });

    if (estadosConcluidos.size === ESTADOS_BRASIL.length) {
      container.querySelector("#pergunta-mapa-brasil").textContent = "Parabéns! Você descobriu todas as capitais.";
      container.querySelector("#opcoes-capitais-brasil").replaceChildren();
    }

    container.querySelector("#btn-finalizar-mapa-brasil").disabled = partidaEncerrada;
  }

  function selecionarEstado(codigo) {
    if (partidaEncerrada || estadosConcluidos.has(codigo)) return;
    estadoAtual = ESTADOS_BRASIL.find(estado => estado.codigo === codigo);
    const pergunta = container.querySelector("#pergunta-mapa-brasil");
    pergunta.textContent = `Qual é a capital de ${estadoAtual.nome}?`;

    const opcoes = embaralharCapitais(estadoAtual.capital);
    const painelOpcoes = container.querySelector("#opcoes-capitais-brasil");
    painelOpcoes.replaceChildren();
    opcoes.forEach(capital => {
      const botao = document.createElement("button");
      botao.type = "button";
      botao.className = "opcao-capital-brasil";
      botao.textContent = capital;
      botao.addEventListener("click", () => conferirCapital(capital, botao));
      painelOpcoes.appendChild(botao);
    });

    container.querySelector("#feedback-mapa-brasil").textContent = "Escolha a capital correta.";
    atualizarInterface();
  }

  function conferirCapital(capital, botao) {
    if (!estadoAtual || partidaEncerrada || botao.disabled) return;

    if (capital !== estadoAtual.capital) {
      erros++;
      botao.disabled = true;
      container.querySelector("#feedback-mapa-brasil").textContent = "Essa não é a capital deste estado. Tente outra opção.";
      atualizarInterface();
      return;
    }

    acertos++;
    pontuacao += 10;
    estadosConcluidos.add(estadoAtual.codigo);
    estadoAtual = null;
    container.querySelector("#opcoes-capitais-brasil").replaceChildren();
    container.querySelector("#pergunta-mapa-brasil").textContent = "Qual capital você vai descobrir agora?";
    container.querySelector("#feedback-mapa-brasil").textContent =
      estadosConcluidos.size === ESTADOS_BRASIL.length
        ? "Você descobriu todas as capitais! Salve e finalize para registrar o resultado."
        : "Muito bem! Capital correta. Escolha outro estado para continuar.";
    atualizarInterface();
  }

  function salvarResultado() {
    if (resultadoSalvo) return true;
    if (acertos === 0 && erros === 0) {
      container.querySelector("#feedback-mapa-brasil").textContent =
        "Descubra pelo menos uma capital antes de salvar e finalizar.";
      return false;
    }

    const salvo = AlunosApp.salvarResultado({
      jogo: "mapa-brasil",
      nivel: Number(nivel),
      pontuacao,
      acertos,
      erros,
      detalhes: {
        estadosConcluidos: [...estadosConcluidos]
      }
    });
    resultadoSalvo = salvo;
    return salvo;
  }

  container.querySelector("#btn-finalizar-mapa-brasil").addEventListener("click", () => {
    if (partidaEncerrada) return;
    if (!salvarResultado()) {
      container.querySelector("#feedback-mapa-brasil").textContent =
        "Não foi possível salvar. Selecione um aluno e tente novamente.";
      return;
    }

    partidaEncerrada = true;
    atualizarInterface();
    container.querySelector("#feedback-mapa-brasil").textContent =
      `Resultado salvo! ${acertos} capital(is) descoberta(s) e ${pontuacao} pontos.`;
  });

  atualizarInterface();
}

function embaralharCapitais(capitalCorreta) {
  const outrasCapitais = ESTADOS_BRASIL
    .map(estado => estado.capital)
    .filter(capital => capital !== capitalCorreta);
  const opcoes = [capitalCorreta];
  while (opcoes.length < 4) {
    const indice = Math.floor(Math.random() * outrasCapitais.length);
    const [capital] = outrasCapitais.splice(indice, 1);
    opcoes.push(capital);
  }

  for (let indice = opcoes.length - 1; indice > 0; indice--) {
    const outroIndice = Math.floor(Math.random() * (indice + 1));
    [opcoes[indice], opcoes[outroIndice]] = [opcoes[outroIndice], opcoes[indice]];
  }
  return opcoes;
}
