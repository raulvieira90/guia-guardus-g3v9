const led = document.getElementById("led");
const gruposContainer = document.getElementById("gruposBotoes");
const btnDescarregarLeitor = document.getElementById("btnDescarregarLeitor");
const pcStatus = document.getElementById("pcStatus");
const barraPc = document.getElementById("barraPc");

let audioCtx = null;
let execucaoAtual = 0;

const NOTAS = {
  Fa_7: 1396.91,
  Sol_7: 1567.98,
  La_7: 1760.00,
  Do_8: 2093.01,
  Fa_8: 2793.83,
  Sol_8: 3135.96,
  La_8: 3520.00,
  Si_8: 3951.07,
  Do_9: 4186.01,
  DoS_9: 4434.92,
  Re_9: 4698.64
};

const SINAIS = [
  {
    grupo: "Inicialização e PC",
    nome: "Conexão da Pilha (2 bips curtíssimos)",
    passos: [
      { freq: 3800, ms: 35, led: true },
      { pausa: 80, led: false },
      { freq: 3800, ms: 35, led: true }
    ]
  },
  {
    grupo: "Inicialização e PC",
    nome: "Inicialização / Fim PC (3 bips curtos)",
    passos: [
      { freq: NOTAS.DoS_9, ciclos: 210, led: true },
      { pausa: 100, led: false },
      { freq: NOTAS.DoS_9, ciclos: 210, led: true },
      { pausa: 100, led: false },
      { freq: NOTAS.DoS_9, ciclos: 210, led: true }
    ]
  },
  {
    grupo: "Inicialização e PC",
    nome: "Programação Concluída no PC",
    passos: [
      { freq: NOTAS.Sol_8, ciclos: 90, led: true },
      { pausa: 100, led: false },
      { freq: NOTAS.Sol_8, ciclos: 90, led: true },
      { pausa: 100, led: false },
      { freq: NOTAS.Re_9, ciclos: 220, led: true }
    ]
  },
  {
    grupo: "Leituras e Rondas",
    nome: "Leitura Confirmada (iButton OK)",
    passos: [
      { freq: NOTAS.Fa_8, ciclos: 180, led: true },
      { pausa: 2, led: false },
      { freq: NOTAS.La_8, ciclos: 255, led: false },
      { pausa: 2, led: false },
      { freq: NOTAS.Do_9, ciclos: 200, led: true },
      { pausa: 2, led: false },
      { freq: NOTAS.Re_9, ciclos: 255, led: false },
      { freq: NOTAS.Re_9, ciclos: 105, led: true }
    ]
  },
  {
    grupo: "Leituras e Rondas",
    nome: "iButton Desconhecido / Rejeitado",
    passos: [
      { freq: NOTAS.La_8, ciclos: 255 * 8, led: false }
    ]
  },
  {
    grupo: "Leituras e Rondas",
    nome: "Chamando para ronda",
    passos: [
      { freq: NOTAS.Do_8, ciclos: 130, led: true },
      { pausa: 2, led: false },
      { freq: NOTAS.Si_8, ciclos: 210, led: false },
      { pausa: 2, led: false },
      { freq: NOTAS.Re_9, ciclos: 255, led: false },
      { pausa: 150, led: false },
      { freq: NOTAS.Do_8, ciclos: 130, led: true },
      { pausa: 2, led: false },
      { freq: NOTAS.Si_8, ciclos: 210, led: false },
      { pausa: 2, led: false },
      { freq: NOTAS.Re_9, ciclos: 255, led: false },
      { pausa: 150, led: false },
      { freq: NOTAS.Do_8, ciclos: 130, led: true },
      { pausa: 2, led: false },
      { freq: NOTAS.Si_8, ciclos: 210, led: false },
      { pausa: 2, led: false },
      { freq: NOTAS.Re_9, ciclos: 255, led: false }
    ]
  },
  {
    grupo: "Leituras e Rondas",
    nome: "Ronda Concluída / Status OK",
    passos: [
      { freq: 2281, ms: 60, led: true },
      { pausa: 100, led: false },
      { freq: 2375, ms: 160, led: false },
      { freq: 2916, ms: 60, led: true },
      { pausa: 100, led: false },
      { freq: 3245, ms: 350, led: false },
      { freq: 2916, ms: 60, led: true },
      { pausa: 100, led: false },
      { freq: 3245, ms: 200, led: false },
      { pausa: 200, led: true }
    ]
  },
  {
    grupo: "Leituras e Rondas",
    nome: "Falha na Ronda / Status Negativo",
    passos: [
      { freq: NOTAS.Sol_8, ciclos: 105 + 210 * 7, led: true },
      { pausa: 250, led: false },
      { freq: NOTAS.Sol_8, ciclos: 105 + 210 * 7, led: true },
      { pausa: 250, led: false },
      { freq: NOTAS.Sol_8, ciclos: 105 + 210 * 7, led: true }
    ]
  },
  {
    grupo: "Modo Aprender",
    nome: "Entrada no Modo Aprender",
    passos: [
      { freq: NOTAS.La_7, ciclos: 100, led: true },
      { pausa: 2, led: false },
      { freq: NOTAS.Fa_8, ciclos: 130, led: false },
      { pausa: 2, led: false },
      { freq: NOTAS.Do_9, ciclos: 130, led: false },
      { freq: NOTAS.Do_9, ciclos: 130, led: true },
      { pausa: 160, led: false },
      { freq: NOTAS.La_7, ciclos: 100, led: true },
      { pausa: 2, led: false },
      { freq: NOTAS.Fa_8, ciclos: 130, led: false },
      { pausa: 2, led: false },
      { freq: NOTAS.Do_9, ciclos: 130, led: false },
      { freq: NOTAS.Do_9, ciclos: 130, led: true },
      { pausa: 160, led: false },
      { freq: NOTAS.La_7, ciclos: 100, led: true },
      { pausa: 2, led: false },
      { freq: NOTAS.Fa_8, ciclos: 130, led: false },
      { pausa: 2, led: false },
      { freq: NOTAS.Do_9, ciclos: 130, led: false },
      { freq: NOTAS.Do_9, ciclos: 130, led: true }
    ]
  },
  {
    grupo: "Modo Aprender",
    nome: "iButton Cadastrado no Modo Aprender",
    passos: [
      { freq: 1174.66, ciclos: 160, led: true },
      { pausa: 2, led: false },
      { freq: NOTAS.Sol_7, ciclos: 255, led: false },
      { pausa: 2, led: false },
      { freq: NOTAS.Sol_8, ciclos: 255, led: true },
      { pausa: 2, led: false },
      { freq: NOTAS.Sol_8, ciclos: 255, led: false },
      { pausa: 2, led: false },
      { freq: NOTAS.Do_9, ciclos: 255, led: false },
      { freq: NOTAS.Do_9, ciclos: 255, led: true }
    ]
  },
  {
    grupo: "Alertas e Erros",
    nome: "Bateria Fraca",
    passos: [
      { freq: NOTAS.Fa_7, ciclos: 54, led: false },
      { pausa: 70, led: false },
      { freq: NOTAS.La_8, ciclos: 105, led: true }
    ]
  },
  {
    grupo: "Alertas e Erros",
    nome: "Curto-circuito na Cabeça Leitora",
    passos: [
      { freq: NOTAS.DoS_9, ciclos: 210, led: true },
      { pausa: 350, led: false },
      { freq: NOTAS.DoS_9, ciclos: 210, led: true },
      { pausa: 350, led: false },
      { freq: NOTAS.DoS_9, ciclos: 210, led: true }
    ]
  },
  {
    grupo: "Alertas e Erros",
    nome: "Erro de Relógio",
    passos: [
      { freq: NOTAS.Fa_7, ciclos: 105, led: true },
      { pausa: 80, led: false },
      { freq: NOTAS.Fa_7, ciclos: 105, led: false },
      { pausa: 80, led: false },
      { freq: NOTAS.Fa_7, ciclos: 105, led: true },
      { pausa: 250, led: false },
      { freq: NOTAS.Fa_7, ciclos: 105, led: true },
      { pausa: 80, led: false },
      { freq: NOTAS.Fa_7, ciclos: 105, led: false },
      { pausa: 80, led: false },
      { freq: NOTAS.Fa_7, ciclos: 105, led: true }
    ]
  },
  {
    grupo: "Alertas e Erros",
    nome: "Erro de Memória / Programação",
    passos: [
      { freq: NOTAS.Si_8, ciclos: 210, led: true },
      { pausa: 75, led: false },
      { freq: NOTAS.Si_8, ciclos: 210, led: false },
      { pausa: 75, led: false },
      { freq: NOTAS.Si_8, ciclos: 210, led: false },
      { pausa: 250, led: false },
      { freq: NOTAS.Si_8, ciclos: 210, led: true },
      { pausa: 75, led: false },
      { freq: NOTAS.Si_8, ciclos: 210, led: false },
      { pausa: 75, led: false },
      { freq: NOTAS.Si_8, ciclos: 210, led: false }
    ]
  }
];

function agendarNota(inicioSeg, freq, duracaoSeg) {
  const osc = audioCtx.createOscillator();
  const gain = audioCtx.createGain();
  const fade = Math.min(0.004, duracaoSeg * 0.2);

  osc.type = "square";
  osc.frequency.setValueAtTime(freq, inicioSeg);

  gain.gain.setValueAtTime(0.0001, inicioSeg);
  gain.gain.linearRampToValueAtTime(0.14, inicioSeg + fade);
  gain.gain.setValueAtTime(0.14, inicioSeg + duracaoSeg - fade);
  gain.gain.linearRampToValueAtTime(0.0001, inicioSeg + duracaoSeg);

  osc.connect(gain);
  gain.connect(audioCtx.destination);

  osc.start(inicioSeg);
  osc.stop(inicioSeg + duracaoSeg + 0.002);
}

const esperar = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

function limparEstadoBotoes() {
  document.querySelectorAll(".btn-sinal.tocando").forEach((b) => {
    b.classList.remove("tocando");
  });
}

async function garantirAudioCtx() {
  if (!audioCtx) {
    audioCtx = new (window.AudioContext || window.webkitAudioContext)();
  }
  if (audioCtx.state === "suspended") {
    await audioCtx.resume();
  }
}

async function executarPassos(passos, idExecucao) {
  let tempoAudio = audioCtx.currentTime + 0.015;
  let atrasoMs = 15;

  for (const passo of passos) {
    const duracaoMs = passo.freq
      ? (passo.ms ?? (passo.ciclos / passo.freq) * 1000)
      : (passo.pausa ?? 0);
    const duracaoSeg = duracaoMs / 1000;

    if (passo.freq) {
      agendarNota(tempoAudio, passo.freq, duracaoSeg);
    }

    const estadoLed = !!passo.led;
    setTimeout(() => {
      if (idExecucao === execucaoAtual) {
        led.classList.toggle("aceso", estadoLed);
      }
    }, atrasoMs);

    tempoAudio += duracaoSeg;
    atrasoMs += duracaoMs;
  }

  await esperar(atrasoMs);

  if (idExecucao === execucaoAtual) {
    led.classList.remove("aceso");
  }
}

async function executarSinal(sinal, btnElemento) {
  const idExecucao = ++execucaoAtual;
  limparEstadoBotoes();
  btnElemento.classList.add("tocando");

  await garantirAudioCtx();
  await executarPassos(sinal.passos, idExecucao);

  if (idExecucao === execucaoAtual) {
    btnElemento.classList.remove("tocando");
  }
}

async function descarregarLeitor() {
  const idExecucao = ++execucaoAtual;
  limparEstadoBotoes();
  btnDescarregarLeitor.disabled = true;
  barraPc.classList.remove("concluido");
  barraPc.style.width = "0%";
  pcStatus.textContent = "Conectando ao leitor...";

  await garantirAudioCtx();
  if (idExecucao !== execucaoAtual) return;

  // 1 bip curto + LED
  pcStatus.textContent = "Bastão encostado no leitor (1 bip + LED)";
  await executarPassos([{ freq: NOTAS.DoS_9, ciclos: 210, led: true }], idExecucao);
  if (idExecucao !== execucaoAtual) return;

  // Barra a encher
  pcStatus.textContent = "Descarregando dados para o PC...";
  const duracaoBarraMs = 1800;
  const inicio = performance.now();

  while (performance.now() - inicio < duracaoBarraMs) {
    if (idExecucao !== execucaoAtual) return;
    const progresso = Math.min(100, ((performance.now() - inicio) / duracaoBarraMs) * 100);
    barraPc.style.width = `${progresso}%`;
    await esperar(40);
  }
  barraPc.style.width = "100%";

  // 3 bips curtos + LED
  pcStatus.textContent = "Finalizando descarga (3 bips + LED)";
  await executarPassos([
    { freq: NOTAS.DoS_9, ciclos: 210, led: true },
    { pausa: 100, led: false },
    { freq: NOTAS.DoS_9, ciclos: 210, led: true },
    { pausa: 100, led: false },
    { freq: NOTAS.DoS_9, ciclos: 210, led: true }
  ], idExecucao);

  if (idExecucao === execucaoAtual) {
    barraPc.classList.add("concluido");
    pcStatus.textContent = "Leitor descarregado com sucesso.";
    await esperar(3500);
  }

  if (idExecucao === execucaoAtual) {
    pcStatus.textContent = "Pronto.";
    btnDescarregarLeitor.disabled = false;
  }
}

function renderizarBotoes() {
  const grupos = [...new Set(SINAIS.map((s) => s.grupo))];

  grupos.forEach((nomeGrupo) => {
    const secao = document.createElement("section");
    secao.className = "grupo";

    const titulo = document.createElement("h2");
    titulo.textContent = nomeGrupo;
    secao.appendChild(titulo);

    const lista = document.createElement("div");
    lista.className = "lista-botoes";

    SINAIS.filter((s) => s.grupo === nomeGrupo).forEach((sinal) => {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "btn-sinal";

      const icone = document.createElement("span");
      icone.className = "icone-play";
      icone.setAttribute("aria-hidden", "true");
      icone.textContent = "▶";

      const texto = document.createElement("span");
      texto.textContent = sinal.nome;

      btn.appendChild(icone);
      btn.appendChild(texto);
      btn.addEventListener("click", () => executarSinal(sinal, btn));
      lista.appendChild(btn);
    });

    secao.appendChild(lista);
    gruposContainer.appendChild(secao);
  });
}

btnDescarregarLeitor.addEventListener("click", descarregarLeitor);
renderizarBotoes();
{ pausa: 100, led: false },
    { freq: NOTAS.DoS_9, ciclos: 210, led: true },
    { pausa: 100, led: false },
    { freq: NOTAS.DoS_9, ciclos: 210, led: true }
  ], idExecucao);

  // Mensagem final estendida na tela (sem alterar a duração dos bips)
  if (idExecucao === execucaoAtual) {
    barraPc.classList.add("concluido");
    pcStatus.textContent = "Leitor descarregado com sucesso.";
    await esperar(3500);
  }

  if (idExecucao === execucaoAtual) {
    pcStatus.textContent = "Pronto.";
    btnDescarregarLeitor.disabled = false;
  }
}

function renderizarBotoes() {
  const grupos = [...new Set(SINAIS.map((s) => s.grupo))];

  grupos.forEach((nomeGrupo) => {
    const secao = document.createElement("section");
    secao.className = "grupo";

    const titulo = document.createElement("h2");
    titulo.textContent = nomeGrupo;
    secao.appendChild(titulo);

    const lista = document.createElement("div");
    lista.className = "lista-botoes";

    SINAIS.filter((s) => s.grupo === nomeGrupo).forEach((sinal) => {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "btn-sinal";
      btn.textContent = sinal.nome;
      btn.addEventListener("click", () => executarSinal(sinal));
      lista.appendChild(btn);
    });

    secao.appendChild(lista);
    gruposContainer.appendChild(secao);
  });
}

btnDescarregarLeitor.addEventListener("click", descarregarLeitor);
renderizarBotoes();
