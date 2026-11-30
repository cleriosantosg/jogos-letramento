# Jogos Web para Letramento

## Executar

Os nomes dos alunos e os resultados são salvos no `localStorage` do navegador.
Abra `index.html` diretamente ou, com Node.js 22.13 ou superior, execute:

```powershell
npm start
```

Depois abra `http://localhost:3000`. Os dados permanecem nesse navegador e
nessa origem; não são sincronizados entre computadores. Limpar os dados do
navegador também apaga os cadastros e resultados salvos.

O salvamento é feito automaticamente ao acertar na Leitura Visual/Sonora,
concluir o Caça-Palavras ou terminar uma rodada da Forca. Na Serpente, use
“Finalizar e salvar” para registrar a partida.
