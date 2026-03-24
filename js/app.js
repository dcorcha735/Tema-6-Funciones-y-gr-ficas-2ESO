const STATE_KEY = 'funciones_graficas_attempts_v1';
const TOTAL_QUESTIONS = 12;

const answers = {
  q1: '-3,4',
  q2: 'III',
  q3: '(-4,3)',
  q4: '(3,-2)',
  q5: 'b',
  q6: 'no',
  q7: 5,
  q8: '(0,-1)',
  q9: 'no',
  q10: 'todos los numeros reales',
  q11: 'crece',
  q12: 'si'
};

const explanations = {
  q1: 'En P(-3,4), la abscisa es -3 y la ordenada es 4.',
  q2: 'Tiene x negativa e y negativa, así que está en el tercer cuadrante.',
  q3: 'El punto A está 4 unidades a la izquierda y 3 hacia arriba: (-4,3).',
  q4: 'El punto C está 3 unidades a la derecha y 2 hacia abajo: (3,-2).',
  q5: 'A cada hora del día le corresponde una única temperatura.',
  q6: 'No existe imagen para x=0 porque se dividiría entre 0.',
  q7: 'f(3)=2·3-1=5.',
  q8: 'El corte con el eje Y ocurre cuando x=0: f(0)=-1.',
  q9: 'Los límites laterales en x=1 valen 3 y 5, por tanto no coincide y no es continua.',
  q10: 'La función está definida para cualquier número real.',
  q11: 'En ese tramo la curva asciende.',
  q12: 'La gráfica sí presenta al menos un máximo relativo.'
};

function normalize(text) {
  return String(text)
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/\s+/g, '')
    .toLowerCase();
}

function normalizeLoose(text) {
  return String(text)
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase();
}

function getState() {
  return JSON.parse(localStorage.getItem(STATE_KEY) || '{"attempts":[],"currentAttempt":1}');
}

function setState(state) {
  localStorage.setItem(STATE_KEY, JSON.stringify(state));
}

function currentStudent() {
  return {
    name: document.getElementById('studentName').value.trim() || 'Sin nombre',
    group: document.getElementById('studentGroup').value.trim() || 'Sin grupo'
  };
}

function updateAttemptInfo() {
  const state = getState();
  document.getElementById('attemptInfo').textContent = `Intento actual: ${state.currentAttempt}`;
  renderHistory();
}

function showBox(el, type, message) {
  el.className = `feedback ${type}`;
  el.textContent = message;
}

function isCorrect(questionEl) {
  const type = questionEl.dataset.type;
  const id = questionEl.dataset.id;
  if (type === 'single') {
    const checked = questionEl.querySelector('input[type="radio"]:checked');
    return checked && checked.value === answers[id];
  }
  const input = questionEl.querySelector('input');
  if (!input) return false;
  if (type === 'numeric') {
    return Math.abs(Number(input.value) - Number(answers[id])) < 1e-9;
  }
  if (type === 'text-exact') {
    return normalize(input.value) === normalize(answers[id]);
  }
  if (type === 'text-contains') {
    return normalizeLoose(input.value).includes(answers[id]);
  }
  return false;
}

function gradeQuiz(showSolutions = false) {
  const questions = [...document.querySelectorAll('.question')];
  let correct = 0;
  let answered = 0;

  questions.forEach(q => {
    const type = q.dataset.type;
    const id = q.dataset.id;
    const feedback = q.querySelector('.feedback');
    let hasAnswer = false;
    if (type === 'single') {
      hasAnswer = !!q.querySelector('input[type="radio"]:checked');
    } else {
      hasAnswer = q.querySelector('input').value.trim() !== '';
    }
    if (hasAnswer) answered++;

    const ok = isCorrect(q);
    if (ok) {
      correct++;
      showBox(feedback, 'ok', `Correcto. ${explanations[id]}`);
    } else if (showSolutions || hasAnswer) {
      showBox(feedback, 'bad', `Incorrecto. ${explanations[id]} Solución: ${answers[id]}.`);
    } else {
      showBox(feedback, 'warn', 'Sin responder todavía.');
    }
  });

  const percent = Math.round((correct / TOTAL_QUESTIONS) * 100);
  document.getElementById('scoreText').textContent = `${correct} / ${TOTAL_QUESTIONS}`;
  document.getElementById('percentText').textContent = `${percent} %`;
  document.getElementById('statusText').textContent = percent >= 70 ? 'Superado' : 'En proceso';

  const global = document.getElementById('globalFeedback');
  showBox(global, percent >= 70 ? 'ok' : 'warn', `Has respondido ${answered} de ${TOTAL_QUESTIONS} preguntas. Puntuación: ${correct}/${TOTAL_QUESTIONS}.`);

  const state = getState();
  const student = currentStudent();
  const attempt = {
    student,
    attemptNumber: state.currentAttempt,
    score: correct,
    total: TOTAL_QUESTIONS,
    percent,
    answered,
    date: new Date().toLocaleString('es-ES')
  };

  const idx = state.attempts.findIndex(a => a.attemptNumber === state.currentAttempt);
  if (idx >= 0) state.attempts[idx] = attempt;
  else state.attempts.push(attempt);
  setState(state);
  renderHistory();
  return attempt;
}

function renderHistory() {
  const box = document.getElementById('history');
  const state = getState();
  if (!state.attempts.length) {
    box.innerHTML = '<p class="muted">Aún no hay intentos guardados.</p>';
    return;
  }
  box.innerHTML = state.attempts
    .slice()
    .reverse()
    .map(a => `
      <div class="history-item">
        <strong>Intento ${a.attemptNumber}</strong><br>
        <span>${a.student.name} · ${a.student.group}</span><br>
        <span>${a.score}/${a.total} · ${a.percent}% · ${a.date}</span>
      </div>
    `)
    .join('');
}

function clearAnswers() {
  document.querySelectorAll('input[type="text"], input[type="number"]').forEach(i => {
    if (i.id !== 'studentName' && i.id !== 'studentGroup') i.value = '';
  });
  document.querySelectorAll('input[type="radio"]').forEach(r => { r.checked = false; });
  document.querySelectorAll('.feedback').forEach(f => {
    f.className = 'feedback';
    f.textContent = '';
  });
  const global = document.getElementById('globalFeedback');
  global.className = 'feedback-global';
  global.textContent = '';
  document.getElementById('scoreText').textContent = '0 / 12';
  document.getElementById('percentText').textContent = '0 %';
  document.getElementById('statusText').textContent = 'Pendiente';
}

function newAttempt() {
  const state = getState();
  state.currentAttempt += 1;
  setState(state);
  clearAnswers();
  updateAttemptInfo();
}

function downloadResults() {
  const state = getState();
  const blob = new Blob([JSON.stringify(state, null, 2)], { type: 'application/json' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = 'resultados_funciones_graficas.json';
  a.click();
  URL.revokeObjectURL(url);
}

async function sendEmail() {
  const attempt = gradeQuiz(false);
  const global = document.getElementById('globalFeedback');

  if (!window.emailjs || window.EMAILJS_PUBLIC_KEY === 'TU_PUBLIC_KEY') {
    showBox(global, 'warn', 'EmailJS no está configurado. Revisa README.md y sustituye las claves de ejemplo.');
    return;
  }

  const templateParams = {
    student_name: attempt.student.name,
    student_group: attempt.student.group,
    attempt_number: attempt.attemptNumber,
    score_text: `${attempt.score}/${attempt.total}`,
    percent: `${attempt.percent}%`,
    date: attempt.date,
    message: `Resultado de ${attempt.student.name} (${attempt.student.group}) · intento ${attempt.attemptNumber} · ${attempt.score}/${attempt.total}`
  };

  try {
    await emailjs.send('TU_SERVICE_ID', 'TU_TEMPLATE_ID', templateParams);
    showBox(global, 'ok', 'Resultados enviados por correo correctamente.');
  } catch (err) {
    console.error(err);
    showBox(global, 'bad', 'No se pudo enviar el correo. Revisa la configuración de EmailJS.');
  }
}

function createSvg(width = 720, height = 360) {
  const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
  svg.setAttribute('viewBox', `0 0 ${width} ${height}`);
  svg.setAttribute('aria-hidden', 'true');
  return svg;
}

function drawGrid(svg, opts) {
  const { width, height, xmin, xmax, ymin, ymax } = opts;
  const mapX = x => ((x - xmin) / (xmax - xmin)) * width;
  const mapY = y => height - ((y - ymin) / (ymax - ymin)) * height;

  for (let x = Math.ceil(xmin); x <= Math.floor(xmax); x++) {
    const line = document.createElementNS(svg.namespaceURI, 'line');
    line.setAttribute('x1', mapX(x));
    line.setAttribute('x2', mapX(x));
    line.setAttribute('y1', 0);
    line.setAttribute('y2', height);
    line.setAttribute('stroke', '#d7e3fb');
    line.setAttribute('stroke-width', x === 0 ? 2 : 1);
    svg.appendChild(line);
  }
  for (let y = Math.ceil(ymin); y <= Math.floor(ymax); y++) {
    const line = document.createElementNS(svg.namespaceURI, 'line');
    line.setAttribute('x1', 0);
    line.setAttribute('x2', width);
    line.setAttribute('y1', mapY(y));
    line.setAttribute('y2', mapY(y));
    line.setAttribute('stroke', '#d7e3fb');
    line.setAttribute('stroke-width', y === 0 ? 2 : 1);
    svg.appendChild(line);
  }

  return { mapX, mapY };
}

function addText(svg, x, y, text, anchor = 'start', fill = '#1d2433', size = 16, weight = 600) {
  const t = document.createElementNS(svg.namespaceURI, 'text');
  t.setAttribute('x', x);
  t.setAttribute('y', y);
  t.setAttribute('fill', fill);
  t.setAttribute('font-size', size);
  t.setAttribute('font-weight', weight);
  t.setAttribute('text-anchor', anchor);
  t.textContent = text;
  svg.appendChild(t);
}

function renderPointsGraph() {
  const host = document.getElementById('graph-points');
  const width = 720, height = 360;
  const svg = createSvg(width, height);
  const coords = drawGrid(svg, { width, height, xmin: -6, xmax: 6, ymin: -4, ymax: 5 });
  const points = [
    { label: 'A', x: -4, y: 3 },
    { label: 'B', x: 0, y: 4 },
    { label: 'C', x: 3, y: -2 },
    { label: 'D', x: 5, y: 1 }
  ];
  points.forEach(p => {
    const c = document.createElementNS(svg.namespaceURI, 'circle');
    c.setAttribute('cx', coords.mapX(p.x));
    c.setAttribute('cy', coords.mapY(p.y));
    c.setAttribute('r', 6);
    c.setAttribute('fill', '#ff7a00');
    svg.appendChild(c);
    addText(svg, coords.mapX(p.x) + 10, coords.mapY(p.y) - 10, p.label, 'start', '#344054', 18, 700);
  });
  addText(svg, width - 18, coords.mapY(0) - 10, 'X', 'end');
  addText(svg, coords.mapX(0) + 12, 18, 'Y');
  host.innerHTML = '';
  host.appendChild(svg);
}

function plotFunction(hostId, fn, options = {}) {
  const host = document.getElementById(hostId);
  const width = 720, height = 360;
  const svg = createSvg(width, height);
  const opts = { width, height, xmin: -6, xmax: 6, ymin: -6, ymax: 6, ...options };
  const { mapX, mapY } = drawGrid(svg, opts);
  let d = '';
  const step = (opts.xmax - opts.xmin) / 500;
  for (let x = opts.xmin; x <= opts.xmax; x += step) {
    const y = fn(x);
    if (!Number.isFinite(y)) continue;
    const px = mapX(x), py = mapY(y);
    d += d ? ` L ${px} ${py}` : `M ${px} ${py}`;
  }
  const path = document.createElementNS(svg.namespaceURI, 'path');
  path.setAttribute('d', d);
  path.setAttribute('fill', 'none');
  path.setAttribute('stroke', '#ff7a00');
  path.setAttribute('stroke-width', 3);
  path.setAttribute('stroke-linecap', 'round');
  svg.appendChild(path);
  addText(svg, width - 18, mapY(0) - 10, 'X', 'end');
  addText(svg, mapX(0) + 12, 18, 'Y');
  host.innerHTML = '';
  host.appendChild(svg);
}

function init() {
  renderPointsGraph();
  plotFunction('graph-line', x => 2 * x - 1, { xmin: -4, xmax: 4, ymin: -5, ymax: 7 });
  plotFunction('graph-cubic', x => 0.2 * (x + 3) * (x - 0.2) * (x - 3), { xmin: -5, xmax: 5, ymin: -6, ymax: 6 });

  document.getElementById('startBtn').addEventListener('click', () => {
    const student = currentStudent();
    const global = document.getElementById('globalFeedback');
    if (!student.name.trim()) {
      showBox(global, 'warn', 'Escribe al menos el nombre antes de continuar.');
      return;
    }
    showBox(global, 'ok', `Datos guardados para ${student.name}.`);
  });
  document.getElementById('newAttemptBtn').addEventListener('click', newAttempt);
  document.getElementById('gradeBtn').addEventListener('click', () => gradeQuiz(false));
  document.getElementById('showBtn').addEventListener('click', () => gradeQuiz(true));
  document.getElementById('downloadBtn').addEventListener('click', downloadResults);
  document.getElementById('sendBtn').addEventListener('click', sendEmail);
  updateAttemptInfo();
}

window.addEventListener('DOMContentLoaded', init);
