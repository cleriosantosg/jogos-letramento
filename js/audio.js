function falarTexto(texto) {
  if (!("speechSynthesis" in window)) return;
  window.speechSynthesis.cancel();
  const fala = new SpeechSynthesisUtterance(texto.toLowerCase());
  fala.lang = "pt-BR";
  fala.rate = 1;
  fala.pitch = 1.65;
  window.speechSynthesis.speak(fala);
}

function tocarAudioPalavra(item) {
  if (!item || !item.audio) {
    falarTexto(item?.palavra || "");
    return;
  }

  const som = new Audio(item.audio);
  som.play().catch(() => {
    // Se o arquivo .mp3 ainda não existir em assets/sons/, usa a fala do navegador
    falarTexto(item.palavra);
  });
}