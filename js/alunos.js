const AlunosApp = (() => {
  const CHAVE_ARMAZENAMENTO = "jogos-letramento:v1";
  const seletor = document.getElementById("aluno-atual");
  const formulario = document.getElementById("form-aluno");
  const campoNome = document.getElementById("nome-aluno");
  const status = document.getElementById("status-banco");
  const resultados = document.getElementById("resultados-aluno");
  const botaoPlacares = document.getElementById("alternar-placares");
  const nomesJogos = {
    leitura: "Leitura Visual/Sonora",
    caca: "Caça-Palavras",
    forca: "Jogo da Forca",
    serpente: "Serpente das Palavras",
    espaco: "Espaço",
    "mapa-brasil": "Mapa do Brasil"
  };
  let estado = null;
  let alunoId = null;
  let placaresOcultos = false;

  function atualizarStatus(mensagem, tipo) {
    status.textContent = mensagem;
    status.dataset.tipo = tipo || "";
  }

  function lerEstado() {
    const salvo = window.localStorage.getItem(CHAVE_ARMAZENAMENTO);
    if (!salvo) {
      return { alunos: [], resultados: [], alunoSelecionadoId: null };
    }

    const dados = JSON.parse(salvo);
    if (!dados || !Array.isArray(dados.alunos) || !Array.isArray(dados.resultados)) {
      throw new Error("Os dados locais estão em formato inválido.");
    }
    return {
      alunos: dados.alunos,
      resultados: dados.resultados,
      alunoSelecionadoId: typeof dados.alunoSelecionadoId === "string"
        ? dados.alunoSelecionadoId
        : null,
      placaresOcultos: Boolean(dados.placaresOcultos)
    };
  }

  function salvarEstado(novoEstado) {
    window.localStorage.setItem(CHAVE_ARMAZENAMENTO, JSON.stringify(novoEstado));
    estado = novoEstado;
    alunoId = novoEstado.alunoSelecionadoId;
  }

  function criarId() {
    if (window.crypto && typeof window.crypto.randomUUID === "function") {
      return window.crypto.randomUUID();
    }
    return `${Date.now().toString(36)}-${Math.random().toString(36).slice(2)}`;
  }

  function criarCelula(linha, texto, cabecalho) {
    const celula = document.createElement(cabecalho ? "th" : "td");
    celula.textContent = texto;
    linha.appendChild(celula);
  }

  function mostrarResultados(id) {
    resultados.replaceChildren();
    if (!id) {
      resultados.textContent = "Cadastre ou selecione um aluno para consultar os resultados.";
      return;
    }

    const registros = estado.resultados
      .filter(registro => registro.alunoId === id)
      .sort((a, b) => new Date(b.criadoEm) - new Date(a.criadoEm))
      .slice(0, 50);

    if (registros.length === 0) {
      resultados.textContent = "Este aluno ainda não tem resultados registrados.";
      return;
    }

    const tabela = document.createElement("table");
    tabela.className = "tabela-resultados";
    const cabecalho = document.createElement("thead");
    const linhaCabecalho = document.createElement("tr");
    ["Jogo", "Nível", "Pontos", "Acertos", "Erros", "Data"].forEach(titulo => {
      criarCelula(linhaCabecalho, titulo, true);
    });
    cabecalho.appendChild(linhaCabecalho);
    tabela.appendChild(cabecalho);

    const corpo = document.createElement("tbody");
    registros.forEach(registro => {
      const linha = document.createElement("tr");
      criarCelula(linha, nomesJogos[registro.jogo] || "Jogo", false);
      criarCelula(linha, `${registro.nivel}º ano`, false);
      criarCelula(linha, String(registro.pontuacao), false);
      criarCelula(linha, String(registro.acertos), false);
      criarCelula(linha, String(registro.erros), false);
      criarCelula(linha, new Date(registro.criadoEm).toLocaleString("pt-BR"), false);
      corpo.appendChild(linha);
    });
    tabela.appendChild(corpo);
    resultados.appendChild(tabela);
  }

  function atualizarAlunos(alunoParaSelecionar) {
    const alunoAnterior = alunoParaSelecionar || alunoId || estado.alunoSelecionadoId;
    seletor.replaceChildren(new Option("Selecione um aluno", ""));
    estado.alunos.forEach(aluno => seletor.add(new Option(aluno.nome, aluno.id)));
    seletor.disabled = false;

    if (alunoAnterior && estado.alunos.some(aluno => aluno.id === alunoAnterior)) {
      seletor.value = alunoAnterior;
    }
    alunoId = seletor.value || null;
    mostrarResultados(alunoId);
  }

  function inicializar() {
    try {
      estado = lerEstado();
      placaresOcultos = estado.placaresOcultos;
      aplicarVisibilidadePlacares();
      atualizarAlunos(estado.alunoSelecionadoId);
      atualizarStatus("Salvamento local ativo", "sucesso");
    } catch (erro) {
      seletor.replaceChildren(new Option("Armazenamento indisponível", ""));
      seletor.disabled = true;
      resultados.textContent = "Não foi possível carregar os dados deste navegador.";
      atualizarStatus(`Falha no armazenamento local: ${erro.message}`, "erro");
    }
  }

  formulario.addEventListener("submit", evento => {
    evento.preventDefault();
    const nome = campoNome.value.trim();
    if (!nome) return;
    if (!estado) {
      atualizarStatus("O armazenamento local não está disponível.", "erro");
      return;
    }

    const aluno = { id: criarId(), nome, criadoEm: new Date().toISOString() };
    const novoEstado = {
      ...estado,
      alunos: [...estado.alunos, aluno],
      alunoSelecionadoId: aluno.id
    };

    try {
      salvarEstado(novoEstado);
      campoNome.value = "";
      atualizarAlunos(aluno.id);
      atualizarStatus("Aluno salvo neste navegador", "sucesso");
    } catch (erro) {
      atualizarStatus(`Não foi possível salvar o aluno: ${erro.message}`, "erro");
    }
  });

  seletor.addEventListener("change", () => {
    if (!estado) return;
    const novoEstado = { ...estado, alunoSelecionadoId: seletor.value || null };
    try {
      salvarEstado(novoEstado);
      mostrarResultados(alunoId);
      atualizarStatus("Salvamento local ativo", "sucesso");
    } catch (erro) {
      atualizarStatus(`Não foi possível salvar a seleção: ${erro.message}`, "erro");
    }
  });

  function aplicarVisibilidadePlacares() {
    resultados.hidden = placaresOcultos;
    botaoPlacares.textContent = placaresOcultos ? "Mostrar placares" : "Esconder placares";
    botaoPlacares.setAttribute("aria-expanded", String(!placaresOcultos));
  }

  botaoPlacares.addEventListener("click", () => {
    if (!estado) return;
    const novoEstado = { ...estado, placaresOcultos: !placaresOcultos };
    try {
      salvarEstado(novoEstado);
      placaresOcultos = novoEstado.placaresOcultos;
      aplicarVisibilidadePlacares();
    } catch (erro) {
      atualizarStatus(`Não foi possível alterar a exibição dos placares: ${erro.message}`, "erro");
    }
  });

  window.addEventListener("storage", evento => {
    if (evento.key !== CHAVE_ARMAZENAMENTO) return;
    try {
      estado = lerEstado();
      alunoId = estado.alunoSelecionadoId;
      placaresOcultos = estado.placaresOcultos;
      aplicarVisibilidadePlacares();
      atualizarAlunos(alunoId);
      atualizarStatus("Dados atualizados neste navegador", "sucesso");
    } catch (erro) {
      atualizarStatus(`Falha ao atualizar os dados locais: ${erro.message}`, "erro");
    }
  });

  function salvarResultado(registro) {
    if (!estado || !alunoId) {
      atualizarStatus("Selecione um aluno antes de jogar para salvar o resultado.", "erro");
      return false;
    }
    if (!Object.prototype.hasOwnProperty.call(nomesJogos, registro.jogo)) {
      atualizarStatus("Não foi possível salvar: jogo inválido.", "erro");
      return false;
    }

    const resultado = {
      id: criarId(),
      alunoId,
      jogo: registro.jogo,
      nivel: registro.nivel,
      pontuacao: registro.pontuacao,
      acertos: registro.acertos,
      erros: registro.erros,
      detalhes: registro.detalhes || {},
      criadoEm: new Date().toISOString()
    };

    if (
      ![1, 2].includes(resultado.nivel) ||
      !Number.isSafeInteger(resultado.pontuacao) || resultado.pontuacao < 0 ||
      !Number.isSafeInteger(resultado.acertos) || resultado.acertos < 0 ||
      !Number.isSafeInteger(resultado.erros) || resultado.erros < 0
    ) {
      atualizarStatus("Não foi possível salvar: resultado inválido.", "erro");
      return false;
    }

    try {
      salvarEstado({ ...estado, resultados: [resultado, ...estado.resultados] });
      mostrarResultados(alunoId);
      atualizarStatus("Resultado salvo neste navegador", "sucesso");
      return true;
    } catch (erro) {
      atualizarStatus(`Falha ao salvar resultado localmente: ${erro.message}`, "erro");
      return false;
    }
  }

  inicializar();
  return { salvarResultado };
})();
