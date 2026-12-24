(function () {
  "use strict";

  const STORAGE_KEY = "estudio_bpmn_vale_v2";

  const LANES = [
    { id: "lane_sol", name: "Solicitante", y: 0, h: 145, bg: "#FFFFFF" },
    { id: "lane_ia", name: "Automação / IA", y: 145, h: 150, bg: "#F4FBFB" },
    { id: "lane_tri", name: "Triagem", y: 295, h: 155, bg: "#FFFFFF" },
    { id: "lane_dir", name: "Diretoria", y: 450, h: 150, bg: "#FAFDFD" }
  ];

  const PAPER_SIZES = {
    A4: { w: 210, h: 297 },
    A3: { w: 297, h: 420 },
    A2: { w: 420, h: 594 },
    A1: { w: 594, h: 841 },
    A0: { w: 841, h: 1189 }
  };

  const GATEWAY_TYPES = [
    "gatewayExclusive",
    "gatewayParallel",
    "gatewayInclusive",
    "gatewayEventBased",
    "gatewayComplex"
  ];

  const isGateway = (type) => GATEWAY_TYPES.includes(type);

  function createDefaultModel() {
    return {
      id: "flow_demanda",
      title: "Abertura de Demanda Corporativa",
      area: "Planejamento Integrado",
      updated: new Date().toLocaleDateString("pt-BR"),
      nodes: [
        {
          id: "n_start", type: "start", name: "Nova demanda", laneId: "lane_sol",
          x: 108, y: 72, desc: "Dispara o fluxo quando o solicitante envia o formulário inicial.",
          owner: "Solicitante", email: "solicitante@vale.com",
          sla: 1, execTime: 0.2, queueTime: 0, capacity: 10,
          timer: { enabled: false, value: 2, unit: "h", action: "Enviar e-mail de alerta", interrupt: false },
          fields: [
            { id: "f1", label: "Título da demanda", type: "texto", required: true },
            { id: "f2", label: "Área solicitante", type: "selecao", required: true, options: ["Operações", "Planejamento", "TI", "Engenharia"] },
            { id: "f3", label: "Data desejada de início", type: "data", required: true },
            { id: "f4", label: "Justificativa", type: "paragrafo", required: true }
          ]
        },
        {
          id: "n_form", type: "userTask", name: "Completar escopo", laneId: "lane_sol",
          x: 278, y: 72, desc: "Inclusão de centro de custo, valor e anexos técnicos.",
          owner: "Solicitante", email: "solicitante@vale.com",
          sla: 4, execTime: 1.0, queueTime: 0.5, capacity: 8,
          timer: { enabled: true, value: 4, unit: "h", action: "Enviar e-mail de alerta", interrupt: false },
          fields: [
            { id: "f5", label: "Centro de custo", type: "texto", required: true },
            { id: "f6", label: "Valor estimado (R$)", type: "numero", required: true },
            { id: "f7", label: "Anexos técnicos", type: "anexo", required: false }
          ]
        },
        {
          id: "n_ai", type: "aiAgentTask", name: "Triagem Agente de IA", laneId: "lane_ia",
          x: 278, y: 220, desc: "Agente confere completude dos anexos, classifica prioridade e sugere SLA.",
          owner: "Agente BPM IA", email: "agente.bpm@vale.com",
          sla: 0.5, execTime: 0.1, queueTime: 0, capacity: 20,
          ai: { model: "Copilot Studio", action: "Validar anexos e escopo", prompt: "Verifique centro de custo, justificativa e anexos obrigatórios. Classifique prioridade como Crítica, Alta ou Média." },
          timer: { enabled: true, value: 15, unit: "min", action: "Escalonar gestor", interrupt: false },
          fields: []
        },
        {
          id: "n_gw1", type: "gatewayExclusive", name: "Completo?", laneId: "lane_ia",
          x: 472, y: 220, desc: "Se o agente detectar lacuna, devolve para ajuste do solicitante.",
          owner: "Regra automática", email: "bpm@vale.com",
          sla: 0.2, execTime: 0.1, queueTime: 0, capacity: 10,
          timer: { enabled: false, value: 1, unit: "h", action: "Enviar e-mail de alerta", interrupt: false },
          fields: []
        },
        {
          id: "n_tri", type: "userTask", name: "Validar escopo e SLA", laneId: "lane_tri",
          x: 642, y: 372, desc: "Validação humana final pela equipe de planejamento.",
          owner: "Ana Paula Lima", email: "ana.lima@vale.com",
          sla: 8, execTime: 2.0, queueTime: 9.0, capacity: 2,
          timer: { enabled: true, value: 8, unit: "h", action: "Escalonar gestor", interrupt: false },
          fields: [
            { id: "f8", label: "Escopo aprovado?", type: "booleano", required: true },
            { id: "f9", label: "Parecer técnico", type: "paragrafo", required: true }
          ]
        },
        {
          id: "n_gw2", type: "gatewayParallel", name: "Disparo paralelo", laneId: "lane_tri",
          x: 822, y: 372, desc: "Dispara simultaneamente a notificação por e-mail e a verificação de alçada executiva.",
          owner: "Regra paralela", email: "bpm@vale.com",
          sla: 0.2, execTime: 0.1, queueTime: 0, capacity: 10,
          timer: { enabled: false, value: 1, unit: "h", action: "Enviar e-mail de alerta", interrupt: false },
          fields: []
        },
        {
          id: "n_mail", type: "emailTask", name: "Enviar e-mail início", laneId: "lane_ia",
          x: 998, y: 220, desc: "Envia e-mail automático com protocolo, prazo SLA e responsável.",
          owner: "Automação de E-mail", email: "notificacoes@vale.com",
          emailCfg: { dir: "send", to: "solicitante@vale.com", subject: "[Estúdio BPMN] Protocolo criado com sucesso", body: "Sua demanda foi validada e entrou na fila oficial." },
          sla: 0.5, execTime: 0.1, queueTime: 0, capacity: 20,
          timer: { enabled: false, value: 30, unit: "min", action: "Enviar e-mail de alerta", interrupt: false },
          fields: []
        },
        {
          id: "n_dir", type: "userTask", name: "Aprovar alçada", laneId: "lane_dir",
          x: 998, y: 525, desc: "Aprovação executiva quando a demanda supera o limite da área.",
          owner: "Marina Costa (Diretoria)", email: "marina.costa@vale.com",
          sla: 12, execTime: 1.5, queueTime: 13.5, capacity: 1,
          timer: { enabled: true, value: 2, unit: "d", action: "Escalonar gestor", interrupt: true },
          fields: [
            { id: "f10", label: "Decisão", type: "selecao", required: true, options: ["Aprovada", "Com ressalva", "Devolvida"] }
          ]
        },
        {
          id: "n_gw3", type: "gatewayInclusive", name: "Consolidar", laneId: "lane_tri",
          x: 1146, y: 372, desc: "Reúne confirmação de e-mail e decisão da diretoria.",
          owner: "Regra inclusiva", email: "bpm@vale.com",
          sla: 0.2, execTime: 0.1, queueTime: 0, capacity: 10,
          timer: { enabled: false, value: 1, unit: "h", action: "Enviar e-mail de alerta", interrupt: false },
          fields: []
        },
        {
          id: "n_end", type: "end", name: "Início concluído", laneId: "lane_tri",
          x: 1254, y: 372, desc: "Fluxo de início encerrado e encaminhado para execução.",
          owner: "Sistema", email: "fluxos@vale.com",
          sla: 0, execTime: 0, queueTime: 0, capacity: 10,
          timer: { enabled: false, value: 1, unit: "h", action: "Enviar e-mail de alerta", interrupt: false },
          fields: []
        }
      ],
      edges: [
        { id: "e1", from: "n_start", to: "n_form", label: "" },
        { id: "e2", from: "n_form", to: "n_ai", label: "Enviar" },
        { id: "e3", from: "n_ai", to: "n_gw1", label: "" },
        { id: "e4", from: "n_gw1", to: "n_form", label: "Não (25%)", kind: "rework" },
        { id: "e5", from: "n_gw1", to: "n_tri", label: "Sim (75%)" },
        { id: "e6", from: "n_tri", to: "n_gw2", label: "" },
        { id: "e7", from: "n_gw2", to: "n_mail", label: "E-mail" },
        { id: "e8", from: "n_gw2", to: "n_dir", label: "Alçada" },
        { id: "e9", from: "n_mail", to: "n_gw3", label: "" },
        { id: "e10", from: "n_dir", to: "n_gw3", label: "" },
        { id: "e11", from: "n_gw3", to: "n_end", label: "" }
      ],
      notes: [
        { id: "nt1", targetId: "n_ai", x: 58, y: 342, category: "Melhoria", text: "IA reduz triagem manual antes do analista.", resolved: false },
        { id: "nt2", targetId: "n_tri", x: 342, y: 342, category: "Alerta", text: "Fila alta: timer 8h escala para gestor.", resolved: false },
        { id: "nt3", targetId: "n_dir", x: 640, y: 495, category: "Dúvida", text: "Timer 2d: definir substituto de férias.", resolved: false }
      ]
    };
  }

  function createSimpleFlow(id, title, area) {
    return {
      id, title, area, updated: new Date().toLocaleDateString("pt-BR"),
      nodes: [
        { id: "n_s", type: "start", name: "Início", laneId: "lane_sol", x: 140, y: 72, desc: "Abertura do fluxo", owner: area, email: "", sla: 1, execTime: 0.2, queueTime: 0, capacity: 5, timer: { enabled: false, value: 1, unit: "h", action: "Enviar e-mail de alerta", interrupt: false }, fields: [{ id: "f1", label: "Descrição inicial", type: "paragrafo", required: true }] },
        { id: "n_ai0", type: "aiAgentTask", name: "Triagem IA", laneId: "lane_ia", x: 400, y: 220, desc: "Análise inicial por agente", owner: "Agente BPM IA", email: "", sla: 0.5, execTime: 0.1, queueTime: 0, capacity: 10, ai: { model: "Copilot Studio", action: "Validar anexos e escopo", prompt: "" }, timer: { enabled: false, value: 15, unit: "min", action: "Escalonar gestor", interrupt: false }, fields: [] },
        { id: "n_t0", type: "userTask", name: "Aprovação inicial", laneId: "lane_tri", x: 670, y: 372, desc: "Conferência pelo responsável", owner: "Definir responsável", email: "", sla: 8, execTime: 2, queueTime: 1, capacity: 2, timer: { enabled: true, value: 8, unit: "h", action: "Escalonar gestor", interrupt: false }, fields: [] },
        { id: "n_e", type: "end", name: "Fim", laneId: "lane_tri", x: 920, y: 372, desc: "Conclusão", owner: "Sistema", email: "", sla: 0, execTime: 0, queueTime: 0, capacity: 5, timer: { enabled: false, value: 1, unit: "h", action: "Enviar e-mail de alerta", interrupt: false }, fields: [] }
      ],
      edges: [
        { id: "e1", from: "n_s", to: "n_ai0", label: "" },
        { id: "e2", from: "n_ai0", to: "n_t0", label: "" },
        { id: "e3", from: "n_t0", to: "n_e", label: "" }
      ],
      notes: []
    };
  }

  function loadStore() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (Array.isArray(parsed.flows) && parsed.flows.length > 0) {
          return parsed;
        }
      }
    } catch { /* fallback to default */ }
    const def = createDefaultModel();
    return {
      activeFlowId: def.id,
      flows: [
        def,
        createSimpleFlow("flow_ferias", "Solicitação de Férias (Início)", "Gente e Gestão"),
        createSimpleFlow("flow_acesso", "Requisição de Acesso TI", "Tecnologia da Informação")
      ]
    };
  }

  let store = loadStore();
  let model = store.flows.find((f) => f.id === store.activeFlowId) || store.flows[0];
  let selectedId = model.nodes[4]?.id || model.nodes[0]?.id;
  let selectedKind = "node";
  let activeTool = "select";
  let connectFromId = null;
  let zoom = window.innerWidth < 1500 ? 0.65 : 0.85;
  let simRunning = false;
  let simTimer = null;
  let tokens = [];
  let simCompleted = 0;
  let simTotal = 30;
  let simReworkPct = 25;
  let simHandoffCost = 4.0;
  let catalogFilter = "todos";
  let dragState = null;

  const $ = (s) => document.querySelector(s);
  const $$ = (s) => Array.from(document.querySelectorAll(s));

  function persist() {
    try {
      model.updated = new Date().toLocaleDateString("pt-BR");
      store.activeFlowId = model.id;
      localStorage.setItem(STORAGE_KEY, JSON.stringify(store));
      const ind = $("#save-indicator");
      if (ind) ind.textContent = "Salvo localmente";
    } catch {
      const ind = $("#save-indicator");
      if (ind) ind.textContent = "Sem espaço local";
    }
  }

  const notify = (msg) => { $("#live-status-text").textContent = msg; $("#live-status").classList.remove("hidden"); };
  const getLane = (id) => LANES.find((l) => l.id === id) || LANES[0];
  const getNode = (id) => model.nodes.find((n) => n.id === id);
  const getNote = (id) => model.notes.find((n) => n.id === id);
  const fmtH = (h) => h.toFixed(1).replace(".", ",") + " h";
  const escXml = (s) => String(s || "").replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");

  function typeLabel(type) {
    const m = {
      start: "Evento de início",
      end: "Evento de fim",
      timerEvent: "Evento de Timer",
      userTask: "Tarefa de usuário",
      serviceTask: "Tarefa de sistema",
      aiAgentTask: "Tarefa de Agente de IA",
      emailTask: "Tarefa de E-mail",
      gatewayExclusive: "Gateway Exclusivo (XOR)",
      gatewayParallel: "Gateway Paralelo (AND)",
      gatewayInclusive: "Gateway Inclusivo (OR)",
      gatewayEventBased: "Gateway por Eventos",
      gatewayComplex: "Gateway Complexo (*)"
    };
    return m[type] || "Elemento BPMN";
  }

  function nodeSize(n) {
    if (n.type === "start" || n.type === "end" || n.type === "timerEvent") return { w: 46, h: 46 };
    if (isGateway(n.type)) return { w: 54, h: 54 };
    return { w: 148, h: 72 };
  }

  function computeAnalytics(targetModel = model) {
    const volume = Number($("#scenario-volume")?.value || $("#sim-volume")?.value || 30);
    const reworkRate = simReworkPct / 100;
    const findNode = (id) => targetModel.nodes.find((n) => n.id === id);

    const handoffs = targetModel.edges.map((e) => {
      const from = findNode(e.from);
      const to = findNode(e.to);
      if (!from || !to) return null;
      const isHandoff = from.laneId !== to.laneId;
      const isRework = e.kind === "rework";
      const estVol = isRework ? Math.round(volume * reworkRate) : volume;
      const wait = isHandoff ? (isRework ? simHandoffCost * 1.4 : simHandoffCost + to.queueTime * 0.35) : to.queueTime * 0.15;
      const status = isRework && reworkRate >= 0.2 ? "Gargalo" : (isHandoff && wait >= 6 ? "Gargalo" : (isHandoff ? "Atenção" : "Normal"));
      return { edge: e, from, to, fromLane: getLane(from.laneId).name, toLane: getLane(to.laneId).name, isHandoff, isRework, estVol, wait, status };
    }).filter(Boolean);

    const taskMetrics = targetModel.nodes
      .filter((n) => ["userTask", "serviceTask", "aiAgentTask", "emailTask"].includes(n.type))
      .map((n) => {
        const loadFactor = (volume / 30) * (1 + (n.id === "n_form" || n.id === "n_tri" ? reworkRate : 0));
        const effExec = n.execTime;
        const effQueue = (n.queueTime * loadFactor) / Math.min(2, Math.max(0.5, n.capacity) / 1.5);
        const totalTime = effExec + effQueue;
        const sla = Math.max(0.2, n.sla);
        const util = Math.min(100, Math.round((totalTime / sla) * 65));
        const risk = totalTime > sla ? "Gargalo" : (totalTime > sla * 0.78 ? "Atenção" : "Ok");
        return { node: n, effExec, effQueue, totalTime, sla, util, risk };
      });

    const criticalTasks = taskMetrics.filter((m) => m.risk === "Gargalo");
    const handoffCount = handoffs.filter((h) => h.isHandoff).length;
    const avgLeadTime = taskMetrics.reduce((acc, m) => acc + m.totalTime, 0) + handoffCount * (simHandoffCost * 0.2);
    const slaCompliance = Math.max(24, Math.min(99, Math.round(100 - criticalTasks.length * 14 - reworkRate * 32)));
    return { handoffs, taskMetrics, criticalTasks, handoffCount, avgLeadTime, slaCompliance, volume };
  }

  function svgEl(tag, attrs = {}) {
    const el = document.createElementNS("http://www.w3.org/2000/svg", tag);
    Object.entries(attrs).forEach(([k, v]) => el.setAttribute(k, v));
    return el;
  }

  function drawClockIcon(parent, cx, cy, r, strokeCol) {
    parent.appendChild(svgEl("circle", { cx, cy, r, fill: "none", stroke: strokeCol, "stroke-width": 1.3 }));
    parent.appendChild(svgEl("path", { d: `M ${cx} ${cy - r * 0.65} L ${cx} ${cy} L ${cx + r * 0.48} ${cy + r * 0.3}`, fill: "none", stroke: strokeCol, "stroke-width": 1.4, "stroke-linecap": "round" }));
  }

  function renderCanvas() {
    const analytics = computeAnalytics();
    const showHandoffs = $("#toggle-handoffs").checked;
    const showHeatmap = $("#toggle-heatmap").checked;
    const showTimers = $("#toggle-timers").checked;
    const showNotes = $("#toggle-notes").checked;

    const svg = $("#bpmn-svg");
    svg.setAttribute("width", String(Math.round(1320 * zoom)));
    svg.setAttribute("height", String(Math.round(600 * zoom)));

    const layerLanes = $("#layer-lanes");
    const layerEdges = $("#layer-edges");
    const layerAssoc = $("#layer-associations");
    const layerNodes = $("#layer-nodes");
    const layerNotes = $("#layer-notes");
    layerLanes.innerHTML = ""; layerEdges.innerHTML = ""; layerAssoc.innerHTML = ""; layerNodes.innerHTML = ""; layerNotes.innerHTML = "";

    LANES.forEach((l) => {
      const g = svgEl("g");
      g.appendChild(svgEl("rect", { x: 0, y: l.y, width: 1320, height: l.h, fill: l.bg, stroke: "#D5DFDF", "stroke-width": 1 }));
      g.appendChild(svgEl("rect", { x: 0, y: l.y, width: 42, height: l.h, fill: "#EDF3F3", stroke: "#D5DFDF", "stroke-width": 1 }));
      const t = svgEl("text", { x: 21, y: l.y + l.h / 2, "text-anchor": "middle", "dominant-baseline": "middle", fill: "#033E3D", "font-size": "12", "font-weight": "700", transform: `rotate(-90 21 ${l.y + l.h / 2})` });
      t.textContent = l.name;
      g.appendChild(t);
      layerLanes.appendChild(g);
    });

    analytics.handoffs.forEach((h) => {
      const { edge, from, to, isHandoff, isRework, wait } = h;
      const fs = nodeSize(from); const ts = nodeSize(to);
      let pathD = ""; let lx = (from.x + to.x) / 2; let ly = (from.y + to.y) / 2 - 8;

      if (isRework) {
        const sy = from.y - fs.h / 2; const ey = to.y - ts.h / 2; const my = Math.min(sy, ey) - 24;
        pathD = `M ${from.x} ${sy} L ${from.x} ${my} L ${to.x} ${my} L ${to.x} ${ey}`;
        lx = (from.x + to.x) / 2; ly = my - 4;
      } else if (Math.abs(from.x - to.x) < 25) {
        const dir = to.y > from.y ? 1 : -1;
        const sy = from.y + dir * (fs.h / 2); const ey = to.y - dir * (ts.h / 2);
        pathD = `M ${from.x} ${sy} L ${to.x} ${ey}`;
        lx = from.x + 12; ly = (sy + ey) / 2;
      } else {
        const sx = from.x + fs.w / 2; const ex = to.x - ts.w / 2; const mx = sx + (ex - sx) * 0.5;
        if (Math.abs(from.y - to.y) < 12) {
          pathD = `M ${sx} ${from.y} L ${ex} ${to.y}`;
          lx = (sx + ex) / 2; ly = from.y - 11;
        } else {
          pathD = `M ${sx} ${from.y} L ${mx} ${from.y} L ${mx} ${to.y} L ${ex} ${to.y}`;
          lx = mx; ly = (from.y + to.y) / 2 - 6;
        }
      }

      const stroke = isRework ? "#B3261E" : (showHandoffs && isHandoff ? "#C48A00" : "#444E4E");
      const marker = isRework ? "url(#arrow-rework)" : (showHandoffs && isHandoff ? "url(#arrow-handoff)" : "url(#arrow-normal)");
      layerEdges.appendChild(svgEl("path", {
        d: pathD, fill: "none", stroke, "stroke-width": showHandoffs && (isHandoff || isRework) ? 2.4 : 1.6,
        "marker-end": marker, "stroke-dasharray": simRunning ? "8 4" : (isRework ? "6 4" : "none"),
        class: simRunning ? "edge-simulating" : ""
      }));

      if (edge.label || (showHandoffs && isHandoff)) {
        const txtStr = showHandoffs && isHandoff ? (isRework ? `Retrabalho · ${fmtH(wait)}` : `Handoff · ${fmtH(wait)}`) : edge.label;
        const w = Math.max(58, txtStr.length * 6.8 + 14);
        const gB = svgEl("g");
        gB.appendChild(svgEl("rect", {
          x: lx - w / 2, y: ly - 10, width: w, height: 19, rx: 9.5,
          fill: isRework ? "#FCE8E6" : (showHandoffs && isHandoff ? "#FDF4D8" : "#FFFFFF"),
          stroke: isRework ? "#B3261E" : (showHandoffs && isHandoff ? "#E0B94D" : "#E2E8E8"), "stroke-width": 1
        }));
        const t = svgEl("text", {
          x: lx, y: ly, "text-anchor": "middle", "dominant-baseline": "middle",
          "font-size": "12", "font-weight": "600",
          fill: isRework ? "#B3261E" : (showHandoffs && isHandoff ? "#7A5700" : "#3E4A4A")
        });
        t.textContent = txtStr;
        gB.appendChild(t);
        layerEdges.appendChild(gB);
      }
    });

    if (showNotes) {
      model.notes.forEach((nt) => {
        const target = getNode(nt.targetId);
        if (!target) return;
        layerAssoc.appendChild(svgEl("line", { x1: target.x, y1: target.y, x2: nt.x + 96, y2: nt.y + 30, stroke: "#C48A00", "stroke-width": 1.3, "stroke-dasharray": "4 4" }));
      });
    }

    model.nodes.forEach((node) => {
      const g = svgEl("g", { class: "bpmn-node" + (selectedKind === "node" && selectedId === node.id ? " selected" : ""), "data-id": node.id, "data-kind": "node" });
      const metric = analytics.taskMetrics.find((m) => m.node.id === node.id);
      const s = nodeSize(node);

      if (selectedKind === "node" && selectedId === node.id) {
        g.appendChild(svgEl("rect", { x: node.x - s.w / 2 - 5, y: node.y - s.h / 2 - 5, width: s.w + 10, height: s.h + 10, rx: 12, fill: "none", class: "node-ring" }));
      }

      if (node.type === "start") {
        g.appendChild(svgEl("circle", { cx: node.x, cy: node.y, r: 22, fill: "#E0F2F1", stroke: "#047E7D", "stroke-width": 2.4 }));
        g.appendChild(svgEl("polygon", { points: `${node.x - 5},${node.y - 7} ${node.x + 8},${node.y} ${node.x - 5},${node.y + 7}`, fill: "#047E7D" }));
        const lbl = svgEl("text", { x: node.x, y: node.y + 36, "text-anchor": "middle", "font-size": "12", "font-weight": "600", fill: "#1F2A2A" });
        lbl.textContent = node.name;
        g.appendChild(lbl);
      } else if (node.type === "end") {
        g.appendChild(svgEl("circle", { cx: node.x, cy: node.y, r: 22, fill: "#F1F3F3", stroke: "#033E3D", "stroke-width": 4.2 }));
        const lbl = svgEl("text", { x: node.x, y: node.y + 36, "text-anchor": "middle", "font-size": "12", "font-weight": "600", fill: "#033E3D" });
        lbl.textContent = node.name;
        g.appendChild(lbl);
      } else if (node.type === "timerEvent") {
        g.appendChild(svgEl("circle", { cx: node.x, cy: node.y, r: 22, fill: "#FDF4D8", stroke: "#7A5700", "stroke-width": 2 }));
        g.appendChild(svgEl("circle", { cx: node.x, cy: node.y, r: 17.5, fill: "none", stroke: "#7A5700", "stroke-width": 1.3 }));
        drawClockIcon(g, node.x, node.y, 10, "#7A5700");
        const lbl = svgEl("text", { x: node.x, y: node.y + 36, "text-anchor": "middle", "font-size": "12", "font-weight": "600", fill: "#7A5700" });
        lbl.textContent = node.name + (node.timer?.enabled ? ` (${node.timer.value}${node.timer.unit})` : "");
        g.appendChild(lbl);
      } else if (isGateway(node.type)) {
        g.appendChild(svgEl("polygon", {
          points: `${node.x},${node.y - 27} ${node.x + 27},${node.y} ${node.x},${node.y + 27} ${node.x - 27},${node.y}`,
          fill: "#FDF4D8", stroke: "#C48A00", "stroke-width": 2
        }));
        if (node.type === "gatewayExclusive") {
          g.appendChild(svgEl("path", { d: `M ${node.x - 7} ${node.y - 7} L ${node.x + 7} ${node.y + 7} M ${node.x + 7} ${node.y - 7} L ${node.x - 7} ${node.y + 7}`, stroke: "#7A5700", "stroke-width": 2.4, "stroke-linecap": "round" }));
        } else if (node.type === "gatewayParallel") {
          g.appendChild(svgEl("path", { d: `M ${node.x} ${node.y - 9} L ${node.x} ${node.y + 9} M ${node.x - 9} ${node.y} L ${node.x + 9} ${node.y}`, stroke: "#7A5700", "stroke-width": 2.8, "stroke-linecap": "round" }));
        } else if (node.type === "gatewayInclusive") {
          g.appendChild(svgEl("circle", { cx: node.x, cy: node.y, r: 9, fill: "none", stroke: "#7A5700", "stroke-width": 2.6 }));
        } else if (node.type === "gatewayEventBased") {
          g.appendChild(svgEl("circle", { cx: node.x, cy: node.y, r: 10.5, fill: "none", stroke: "#7A5700", "stroke-width": 1.6 }));
          g.appendChild(svgEl("circle", { cx: node.x, cy: node.y, r: 7.5, fill: "none", stroke: "#7A5700", "stroke-width": 1.4 }));
          g.appendChild(svgEl("polygon", { points: `${node.x},${node.y - 4.5} ${node.x + 4.3},${node.y - 1.3} ${node.x + 2.6},${node.y + 3.8} ${node.x - 2.6},${node.y + 3.8} ${node.x - 4.3},${node.y - 1.3}`, fill: "none", stroke: "#7A5700", "stroke-width": 1.4 }));
        } else {
          g.appendChild(svgEl("path", { d: `M ${node.x} ${node.y - 9} L ${node.x} ${node.y + 9} M ${node.x - 9} ${node.y} L ${node.x + 9} ${node.y} M ${node.x - 6.5} ${node.y - 6.5} L ${node.x + 6.5} ${node.y + 6.5} M ${node.x + 6.5} ${node.y - 6.5} L ${node.x - 6.5} ${node.y + 6.5}`, stroke: "#7A5700", "stroke-width": 1.9, "stroke-linecap": "round" }));
        }
        const lbl = svgEl("text", { x: node.x, y: node.y + 42, "text-anchor": "middle", "font-size": "12", "font-weight": "600", fill: "#1F2A2A" });
        lbl.textContent = node.name;
        g.appendChild(lbl);
      } else {
        let borderCol = node.type === "aiAgentTask" ? "#033E3D" : "#047E7D";
        let bgCol = node.type === "aiAgentTask" ? "#F0F9F8" : "#FFFFFF";
        if (showHeatmap && metric && node.type !== "aiAgentTask") {
          if (metric.risk === "Gargalo") { borderCol = "#B3261E"; bgCol = "#FFF8F7"; }
          else if (metric.risk === "Atenção") { borderCol = "#C48A00"; bgCol = "#FFFDF4"; }
        }

        g.appendChild(svgEl("rect", { x: node.x - s.w / 2, y: node.y - s.h / 2, width: s.w, height: s.h, rx: 10, fill: bgCol, stroke: borderCol, "stroke-width": node.type === "aiAgentTask" ? 2.4 : 2 }));
        if (node.type === "aiAgentTask") {
          g.appendChild(svgEl("rect", { x: node.x - s.w / 2, y: node.y - s.h / 2 + 10, width: 5, height: s.h - 20, rx: 2, fill: "#EDB111" }));
        }

        const ix = node.x - s.w / 2 + 17; const iy = node.y - s.h / 2 + 15;
        if (node.type === "userTask") {
          g.appendChild(svgEl("circle", { cx: ix, cy: iy - 2, r: 3.4, fill: "none", stroke: "#047E7D", "stroke-width": 1.6 }));
          g.appendChild(svgEl("path", { d: `M ${ix - 5} ${iy + 5.5} Q ${ix} ${iy + 0.5} ${ix + 5} ${iy + 5.5}`, fill: "none", stroke: "#047E7D", "stroke-width": 1.6 }));
        } else if (node.type === "serviceTask") {
          g.appendChild(svgEl("circle", { cx: ix, cy: iy, r: 4.5, fill: "none", stroke: "#033E3D", "stroke-width": 1.6, "stroke-dasharray": "2 1.5" }));
        } else if (node.type === "aiAgentTask") {
          g.appendChild(svgEl("path", { d: `M ${ix} ${iy - 6} L ${ix + 2} ${iy - 2} L ${ix + 6} ${iy} L ${ix + 2} ${iy + 2} L ${ix} ${iy + 6} L ${ix - 2} ${iy + 2} L ${ix - 6} ${iy} L ${ix - 2} ${iy - 2} Z`, fill: "#EDB111", stroke: "#033E3D", "stroke-width": 1 }));
        } else if (node.type === "emailTask") {
          const isSend = (node.emailCfg?.dir || "send") === "send";
          g.appendChild(svgEl("rect", { x: ix - 6.5, y: iy - 4.5, width: 13, height: 9, rx: 1, fill: isSend ? "#047E7D" : "none", stroke: "#047E7D", "stroke-width": 1.4 }));
          g.appendChild(svgEl("path", { d: `M ${ix - 6.5} ${iy - 4} L ${ix} ${iy + 0.6} L ${ix + 6.5} ${iy - 4}`, fill: "none", stroke: isSend ? "#FFFFFF" : "#047E7D", "stroke-width": 1.3 }));
        }

        const slaLabel = node.type === "aiAgentTask" ? "IA" : (node.sla > 0 ? `${node.sla}h` : "");
        if (slaLabel) {
          const isCrit = showHeatmap && metric && metric.risk === "Gargalo";
          const isWarn = showHeatmap && metric && metric.risk === "Atenção";
          const bFill = node.type === "aiAgentTask" ? "#033E3D" : (isCrit ? "#FCE8E6" : (isWarn ? "#FDF4D8" : "#E0F2F1"));
          const bTxt = node.type === "aiAgentTask" ? "#FFFFFF" : (isCrit ? "#B3261E" : (isWarn ? "#7A5700" : "#00605D"));
          const bw = node.type === "aiAgentTask" ? 36 : 46;
          g.appendChild(svgEl("rect", { x: node.x + s.w / 2 - bw - 6, y: node.y - s.h / 2 + 6, width: bw, height: 17, rx: 8.5, fill: bFill }));
          const st = svgEl("text", { x: node.x + s.w / 2 - bw / 2 - 6, y: node.y - s.h / 2 + 14.5, "text-anchor": "middle", "dominant-baseline": "middle", "font-size": "12", "font-weight": "700", fill: bTxt });
          st.textContent = slaLabel;
          g.appendChild(st);
        }

        const words = node.name.split(" ");
        let l1 = ""; let l2 = "";
        words.forEach((w) => { if ((l1 + " " + w).trim().length <= 18) l1 = (l1 + " " + w).trim(); else l2 = (l2 + " " + w).trim(); });
        const t1 = svgEl("text", { x: node.x, y: l2 ? node.y + 4 : node.y + 11, "text-anchor": "middle", "font-size": "12", "font-weight": "700", fill: "#1F2A2A" });
        t1.textContent = l1;
        g.appendChild(t1);
        if (l2) {
          const t2 = svgEl("text", { x: node.x, y: node.y + 20, "text-anchor": "middle", "font-size": "12", "font-weight": "700", fill: "#1F2A2A" });
          t2.textContent = l2.length > 20 ? l2.slice(0, 18) + "…" : l2;
          g.appendChild(t2);
        }

        if (node.fields && node.fields.length > 0) {
          g.appendChild(svgEl("rect", { x: node.x - s.w / 2 + 6, y: node.y + s.h / 2 - 11, width: 66, height: 18, rx: 9, fill: "#047E7D" }));
          const ft = svgEl("text", { x: node.x - s.w / 2 + 39, y: node.y + s.h / 2 - 2, "text-anchor": "middle", "dominant-baseline": "middle", "font-size": "12", "font-weight": "600", fill: "#FFFFFF" });
          ft.textContent = `${node.fields.length} campos`;
          g.appendChild(ft);
        }

        if (showTimers && node.timer && node.timer.enabled) {
          const tx = node.x + s.w / 2 - 6; const ty = node.y + s.h / 2 - 2;
          const isInt = Boolean(node.timer.interrupt);
          g.appendChild(svgEl("circle", { cx: tx, cy: ty, r: 13.5, fill: isInt ? "#FCE8E6" : "#FDF4D8", stroke: isInt ? "#B3261E" : "#7A5700", "stroke-width": 1.6, "stroke-dasharray": isInt ? "none" : "3 2" }));
          g.appendChild(svgEl("circle", { cx: tx, cy: ty, r: 10.5, fill: "none", stroke: isInt ? "#B3261E" : "#7A5700", "stroke-width": 1.1 }));
          drawClockIcon(g, tx, ty, 6.2, isInt ? "#B3261E" : "#7A5700");
          const tLbl = svgEl("text", { x: tx + 16, y: ty + 4, "font-size": "12", "font-weight": "700", fill: isInt ? "#B3261E" : "#7A5700" });
          tLbl.textContent = `${node.timer.value}${node.timer.unit}`;
          g.appendChild(tLbl);
        }
      }
      layerNodes.appendChild(g);
    });

    if (showNotes) {
      model.notes.forEach((nt) => {
        const g = svgEl("g", { class: "bpmn-node" + (selectedKind === "note" && selectedId === nt.id ? " selected" : ""), "data-id": nt.id, "data-kind": "note" });
        const isRes = nt.resolved;
        const w = 192;
        const words = nt.text.split(/\s+/).filter(Boolean);
        const lines = [];
        let cur = "";
        words.forEach((wd) => {
          if ((cur + " " + wd).trim().length <= 27) cur = (cur + " " + wd).trim();
          else { if (cur) lines.push(cur); cur = wd; }
        });
        if (cur) lines.push(cur);
        const shown = lines.slice(0, 3);
        const h = Math.max(60, 26 + shown.length * 16);
        g.appendChild(svgEl("rect", { x: nt.x, y: nt.y, width: w, height: h, rx: 6, fill: isRes ? "#F1F3F3" : "#FFFBEA", stroke: selectedKind === "note" && selectedId === nt.id ? "#047E7D" : (isRes ? "#B0BABA" : "#D1A21D"), "stroke-width": 1.5 }));
        g.appendChild(svgEl("path", { d: `M ${nt.x + 12} ${nt.y} L ${nt.x} ${nt.y} L ${nt.x} ${nt.y + h} L ${nt.x + 12} ${nt.y + h}`, fill: "none", stroke: isRes ? "#5F6B6B" : "#7A5700", "stroke-width": 2.4 }));
        const tag = svgEl("text", { x: nt.x + 10, y: nt.y + 16, "font-size": "12", "font-weight": "700", fill: isRes ? "#5F6B6B" : (nt.category === "Alerta" ? "#B3261E" : "#7A5700") });
        tag.textContent = nt.category + (isRes ? " ✓" : "");
        g.appendChild(tag);
        shown.forEach((ln, idx) => {
          const tx = svgEl("text", { x: nt.x + 10, y: nt.y + 34 + idx * 16, "font-size": "12", fill: "#3E4A4A" });
          tx.textContent = (idx === 2 && lines.length > 3) ? ln.slice(0, 24) + "…" : ln;
          g.appendChild(tx);
        });
        layerNotes.appendChild(g);
      });
    }

    $("#zoom-readout").textContent = Math.round(zoom * 100) + "%";
    $("#nav-bottleneck-badge").textContent = String(analytics.criticalTasks.length);
    $("#nav-notes-badge").textContent = String(model.notes.filter((n) => !n.resolved).length);
    $("#sim-leadtime").textContent = fmtH(analytics.avgLeadTime);
    $("#sim-handoff-chip").textContent = `${analytics.handoffCount} handoffs`;
    attachPointerHandlers();
  }

  function getSvgPoint(evt) {
    const svg = $("#bpmn-svg");
    const pt = svg.createSVGPoint(); pt.x = evt.clientX; pt.y = evt.clientY;
    return pt.matrixTransform(svg.getScreenCTM().inverse());
  }

  function attachPointerHandlers() {
    $$(".bpmn-node").forEach((el) => {
      el.addEventListener("pointerdown", (e) => {
        e.stopPropagation();
        const id = el.getAttribute("data-id");
        const kind = el.getAttribute("data-kind");
        if (activeTool === "connect" && kind === "node") {
          if (!connectFromId) {
            connectFromId = id;
            notify(`Origem selecionada: "${getNode(id)?.name}". Clique agora no destino.`);
          } else if (connectFromId !== id) {
            if (!model.edges.some((ed) => ed.from === connectFromId && ed.to === id)) {
              model.edges.push({ id: "e_" + Date.now(), from: connectFromId, to: id, label: "" });
              persist();
              notify("Conexão criada. Se cruzar raias, o handoff aparece automaticamente.");
            }
            connectFromId = null; setTool("select"); renderAll();
          }
          return;
        }
        selectedId = id; selectedKind = kind;
        const p = getSvgPoint(e);
        const obj = kind === "node" ? getNode(id) : getNote(id);
        dragState = { id, kind, startX: p.x, startY: p.y, origX: obj.x, origY: obj.y };
        renderInspector(); renderCanvas();
      });
    });
  }

  $("#bpmn-svg").addEventListener("pointerdown", (e) => {
    if (activeTool === "select" || activeTool === "connect") return;
    const p = getSvgPoint(e);
    const lane = LANES.find((l) => p.y >= l.y && p.y <= l.y + l.h) || LANES[0];

    if (activeTool === "note") {
      const targetFallback = model.nodes[0]?.id || "";
      const nt = { id: "nt_" + Date.now(), targetId: selectedKind === "node" ? selectedId : targetFallback, x: Math.max(50, Math.min(1120, p.x - 86)), y: Math.max(10, Math.min(520, p.y - 30)), category: "Regra", text: "Nova anotação do processo.", resolved: false };
      model.notes.push(nt); selectedId = nt.id; selectedKind = "note";
      notify("Nota adicionada ao diagrama.");
    } else {
      const defaults = {
        start: "Início", end: "Fim", timerEvent: "Aguardar prazo", userTask: "Nova tarefa",
        serviceTask: "Automação", aiAgentTask: "Agente de IA", emailTask: "Enviar e-mail",
        gatewayExclusive: "Decisão XOR?", gatewayParallel: "Paralelo AND", gatewayInclusive: "Inclusivo OR",
        gatewayEventBased: "Aguardar evento", gatewayComplex: "Regra complexa"
      };
      const newNode = {
        id: "n_" + Date.now(), type: activeTool, name: defaults[activeTool] || "Etapa",
        laneId: lane.id, x: Math.max(75, Math.min(1250, p.x)), y: Math.max(40, Math.min(560, p.y)),
        desc: "Descreva o objetivo desta etapa.", owner: activeTool === "aiAgentTask" ? "Agente BPM IA" : "Definir responsável", email: "",
        sla: activeTool === "aiAgentTask" || activeTool === "emailTask" ? 0.5 : 8,
        execTime: activeTool === "aiAgentTask" || activeTool === "emailTask" ? 0.1 : 1.5,
        queueTime: activeTool === "userTask" ? 1 : 0, capacity: 2,
        timer: { enabled: activeTool === "timerEvent", value: activeTool === "timerEvent" ? 24 : 8, unit: "h", action: "Enviar e-mail de alerta", interrupt: false },
        emailCfg: { dir: "send", to: "", subject: "", body: "" },
        ai: { model: "Copilot Studio", action: "Validar anexos e escopo", prompt: "" },
        fields: []
      };
      model.nodes.push(newNode); selectedId = newNode.id; selectedKind = "node";
      notify(`${typeLabel(activeTool)} adicionado na raia ${lane.name}.`);
    }
    persist(); setTool("select"); renderAll();
  });

  window.addEventListener("pointermove", (e) => {
    if (!dragState) return;
    const p = getSvgPoint(e);
    const obj = dragState.kind === "node" ? getNode(dragState.id) : getNote(dragState.id);
    if (!obj) return;
    obj.x = Math.max(54, Math.min(dragState.kind === "note" ? 1138 : 1265, dragState.origX + (p.x - dragState.startX)));
    obj.y = Math.max(22, Math.min(dragState.kind === "note" ? 530 : 566, dragState.origY + (p.y - dragState.startY)));
    if (dragState.kind === "node") {
      const lane = LANES.find((l) => obj.y >= l.y && obj.y <= l.y + l.h);
      if (lane) obj.laneId = lane.id;
    }
    renderCanvas();
  });
  window.addEventListener("pointerup", () => { if (dragState) { dragState = null; persist(); renderInspector(); } });

  /* Simulação animada */
  function stepSimulation() {
    const layerTokens = $("#layer-tokens");
    if (!simRunning) return;
    const speed = Number($("#sim-speed").value || 2);
    if (simCompleted + tokens.length < simTotal && Math.random() < 0.25 * speed) {
      const startNode = model.nodes.find((n) => n.type === "start");
      const first = startNode ? model.edges.find((e) => e.from === startNode.id) : model.edges[0];
      if (first) tokens.push({ edge: first, t: 0, reworkDone: false, color: "#047E7D" });
    }
    layerTokens.innerHTML = "";
    const next = [];
    tokens.forEach((tk) => {
      const f = getNode(tk.edge.from); const t = getNode(tk.edge.to);
      if (!f || !t) return;
      tk.t += 0.032 * speed;
      if (tk.t >= 1) {
        if (t.type === "end") { simCompleted++; return; }
        const outs = model.edges.filter((e) => e.from === t.id);
        if (!outs.length) { simCompleted++; return; }
        let chosen = outs[0];
        if (t.type === "gatewayParallel" && outs.length > 1) {
          outs.slice(1).forEach((extra) => next.push({ edge: extra, t: 0, reworkDone: tk.reworkDone, color: "#EDB111" }));
          chosen = outs[0];
        } else if (t.id === "n_gw1") {
          const rw = outs.find((e) => e.kind === "rework");
          const ok = outs.find((e) => e.kind !== "rework");
          if (!tk.reworkDone && rw && Math.random() < simReworkPct / 100) { chosen = rw; tk.reworkDone = true; tk.color = "#B3261E"; }
          else chosen = ok || outs[0];
        } else if (outs.length > 1) {
          chosen = outs[Math.floor(Math.random() * outs.length)];
        }
        tk.edge = chosen; tk.t = 0;
      }
      const f2 = getNode(tk.edge.from); const t2 = getNode(tk.edge.to);
      const x = f2.x + (t2.x - f2.x) * tk.t;
      const y = f2.y + (t2.y - f2.y) * tk.t + (tk.edge.kind === "rework" ? -Math.sin(tk.t * Math.PI) * 58 : 0);
      layerTokens.appendChild(svgEl("circle", { cx: x, cy: y, r: 7, fill: tk.color, stroke: "#FFFFFF", "stroke-width": 2 }));
      next.push(tk);
    });
    tokens = next;
    $("#sim-progress").textContent = `${simCompleted}/${simTotal}`;
    if (simCompleted >= simTotal) { stopSimulation(false); notify(`Simulação concluída: ${simTotal} casos processados.`); return; }
    simTimer = requestAnimationFrame(stepSimulation);
  }

  function startSimulation() {
    simTotal = Number($("#sim-volume").value || 30);
    if (simCompleted >= simTotal) simCompleted = 0;
    simRunning = true; $("#sim-play-text").textContent = "Pausar"; $("#btn-header-sim-label").textContent = "Pausar";
    renderCanvas(); simTimer = requestAnimationFrame(stepSimulation);
  }
  function stopSimulation(reset = false) {
    simRunning = false; if (simTimer) cancelAnimationFrame(simTimer);
    $("#sim-play-text").textContent = "Iniciar simulação"; $("#btn-header-sim-label").textContent = "Simular";
    if (reset) { tokens = []; simCompleted = 0; $("#layer-tokens").innerHTML = ""; $("#sim-progress").textContent = `0/${Number($("#sim-volume").value || 30)}`; }
    renderCanvas();
  }

  /* Inspetor direito */
  function renderInspector() {
    const laneSel = $("#prop-lane");
    laneSel.innerHTML = LANES.map((l) => `<option value="${l.id}">${l.name}</option>`).join("");
    const isNote = selectedKind === "note";

    $("#prop-common-top").classList.toggle("hidden", isNote);
    $("#prop-node-metrics-box").classList.toggle("hidden", isNote);
    $("#prop-node-note-panel").classList.toggle("hidden", !isNote);
    $("#btn-add-note-to-node").classList.toggle("hidden", isNote);
    ["#tab-btn-form", "#tab-btn-notes", "#tab-btn-handoff"].forEach((s) => $(s).classList.toggle("hidden", isNote));

    if (isNote) {
      const nt = getNote(selectedId); if (!nt) return;
      $("#prop-gateway-box").classList.add("hidden");
      $("#prop-email-box").classList.add("hidden");
      $("#prop-ai-box").classList.add("hidden");
      $("#inspector-type-label").textContent = "Nota / Anotação BPMN";
      $("#inspector-title").textContent = nt.category;
      $("#inspector-status-pill").textContent = nt.resolved ? "Resolvida" : "Aberta";
      $("#prop-note-category").value = nt.category;
      $("#prop-note-text").value = nt.text;
      $("#prop-note-resolved").checked = Boolean(nt.resolved);
      switchInspectorTab("general");
      return;
    }

    const node = getNode(selectedId) || model.nodes[0]; if (!node) return;
    selectedId = node.id;
    const analytics = computeAnalytics();
    const metric = analytics.taskMetrics.find((m) => m.node.id === node.id);

    $("#inspector-type-label").textContent = typeLabel(node.type);
    $("#inspector-title").textContent = node.name;
    const pill = $("#inspector-status-pill");
    if (metric?.risk === "Gargalo") { pill.textContent = "Gargalo"; pill.style.background = "#FCE8E6"; pill.style.color = "#B3261E"; }
    else if (metric?.risk === "Atenção") { pill.textContent = "Atenção"; pill.style.background = "#FDF4D8"; pill.style.color = "#7A5700"; }
    else { pill.textContent = node.type === "aiAgentTask" ? "Agente IA" : "No SLA"; pill.style.background = "#E0F2F1"; pill.style.color = "#00605D"; }

    $("#prop-name").value = node.name;
    $("#prop-desc").value = node.desc || "";
    laneSel.value = node.laneId;
    $("#prop-owner-name").value = node.owner || "";
    $("#prop-owner-email").value = node.email || "";
    $("#prop-sla").value = node.sla;
    $("#prop-exec-time").value = node.execTime;
    $("#prop-queue-time").value = node.queueTime;
    $("#prop-capacity").value = node.capacity;

    node.timer = node.timer || { enabled: false, value: 8, unit: "h", action: "Escalonar gestor", interrupt: false };
    $("#prop-timer-enabled").checked = Boolean(node.timer.enabled);
    $("#prop-timer-fields").classList.toggle("hidden", !node.timer.enabled);
    $("#prop-timer-value").value = node.timer.value;
    $("#prop-timer-unit").value = node.timer.unit;
    $("#prop-timer-action").value = node.timer.action;
    $("#prop-timer-interrupt").checked = Boolean(node.timer.interrupt);

    const showGw = isGateway(node.type);
    $("#prop-gateway-box").classList.toggle("hidden", !showGw);
    if (showGw) $("#prop-gw-type").value = node.type;

    const showEmail = node.type === "emailTask";
    $("#prop-email-box").classList.toggle("hidden", !showEmail);
    if (showEmail) {
      node.emailCfg = node.emailCfg || { dir: "send", to: "", subject: "", body: "" };
      $("#prop-email-dir").value = node.emailCfg.dir;
      $("#prop-email-to").value = node.emailCfg.to;
      $("#prop-email-subject").value = node.emailCfg.subject;
      $("#prop-email-body").value = node.emailCfg.body;
    }

    const showAi = node.type === "aiAgentTask";
    $("#prop-ai-box").classList.toggle("hidden", !showAi);
    if (showAi) {
      node.ai = node.ai || { model: "Copilot Studio", action: "Validar anexos e escopo", prompt: "" };
      $("#prop-ai-model").value = node.ai.model;
      $("#prop-ai-action").value = node.ai.action;
      $("#prop-ai-prompt").value = node.ai.prompt;
    }

    $("#tab-form-count").textContent = `(${(node.fields || []).length})`;
    $("#form-fields-list").innerHTML = (node.fields && node.fields.length)
      ? node.fields.map((f, i) => `<div class="p-2.5 rounded-lg border flex items-center justify-between gap-2"><div class="min-w-0"><div class="text-xs font-bold truncate">${f.label}${f.required ? ' <span style="color: var(--err);">*</span>' : ""}</div><div class="text-xs" style="color: var(--mut);">Tipo: ${f.type}</div></div><button type="button" class="btn btn-ghost btn-del-field" data-idx="${i}" style="padding: 3px 6px; color: var(--err);">✕</button></div>`).join("")
      : `<div class="p-3 rounded-lg text-xs border border-dashed" style="border-color: var(--bdr-in); color: var(--mut);">Nenhum campo configurado ainda.</div>`;
    $$(".btn-del-field").forEach((b) => b.addEventListener("click", () => { node.fields.splice(Number(b.getAttribute("data-idx")), 1); persist(); renderAll(); }));

    const ln = model.notes.filter((nt) => nt.targetId === node.id);
    $("#tab-notes-count").textContent = `(${ln.length})`;
    $("#inspector-notes-list").innerHTML = ln.length
      ? ln.map((nt) => `<div class="p-2.5 rounded-lg border space-y-1" style="background: ${nt.resolved ? "#F1F3F3" : "#FFFBEA"}; border-color: ${nt.resolved ? "#CBD4D4" : "#EBD48B"};"><div class="flex items-center justify-between"><span class="pill ${nt.category === "Alerta" ? "pill-err" : "pill-warn"}">${nt.category}</span><button type="button" class="btn btn-ghost btn-toggle-note" data-note-id="${nt.id}" style="padding: 2px 6px; font-size: 12px;">${nt.resolved ? "Reabrir" : "Resolver"}</button></div><p class="text-xs">${nt.text}</p></div>`).join("")
      : `<div class="text-xs p-3 rounded-lg border border-dashed" style="border-color: var(--bdr-in); color: var(--mut);">Sem notas vinculadas a esta etapa.</div>`;
    $$(".btn-toggle-note").forEach((b) => b.addEventListener("click", () => { const nt = getNote(b.getAttribute("data-note-id")); if (nt) nt.resolved = !nt.resolved; persist(); renderAll(); }));

    const inH = analytics.handoffs.filter((h) => h.to.id === node.id);
    const outH = analytics.handoffs.filter((h) => h.from.id === node.id);
    $("#inspector-handoff-content").innerHTML = `
      <div class="p-3 rounded-xl border text-xs space-y-1" style="background: var(--bg);">
        <div class="font-bold" style="color: var(--vale-d);">Resumo de SLA e Timer</div>
        <div>Execução: <strong>${fmtH(metric ? metric.effExec : node.execTime)}</strong> · Fila: <strong>${fmtH(metric ? metric.effQueue : node.queueTime)}</strong></div>
        <div>SLA: <strong>${fmtH(node.sla)}</strong> · Timer: <strong>${node.timer.enabled ? `${node.timer.value}${node.timer.unit} (${node.timer.action})` : "Desativado"}</strong></div>
      </div>
      <div class="space-y-1.5"><div class="text-xs font-bold" style="color: var(--vale-d);">Entradas (${inH.length})</div>${inH.map((h) => `<div class="p-2 rounded-lg border text-xs flex justify-between"><span>${h.from.name}</span><span class="pill ${h.isHandoff ? "pill-warn" : "pill-ok"}">${h.isHandoff ? "Handoff" : "Interno"}</span></div>`).join("") || '<div class="text-xs" style="color: var(--mut);">Nenhuma.</div>'}</div>
      <div class="space-y-1.5"><div class="text-xs font-bold" style="color: var(--vale-d);">Saídas (${outH.length})</div>${outH.map((h) => `<div class="p-2 rounded-lg border text-xs flex justify-between"><span>${h.to.name}</span><span class="pill ${h.isRework ? "pill-err" : (h.isHandoff ? "pill-warn" : "pill-ok")}">${h.isRework ? "Retrabalho" : (h.isHandoff ? "Handoff" : "Direto")}</span></div>`).join("") || '<div class="text-xs" style="color: var(--mut);">Nenhuma.</div>'}</div>`;
  }

  /* Catálogo real multi-fluxo */
  function renderCatalog() {
    const q = ($("#catalog-search").value || "").toLowerCase();
    const cards = store.flows.map((fl) => {
      const a = computeAnalytics(fl);
      const status = a.criticalTasks.length > 0 ? "Gargalo" : (fl.notes.some((n) => !n.resolved) ? "Ativo" : "Validado");
      return { flow: fl, a, status };
    }).filter((item) => (catalogFilter === "todos" || item.status === catalogFilter) && (!q || item.flow.title.toLowerCase().includes(q) || (item.flow.area || "").toLowerCase().includes(q)));

    $("#catalog-grid").innerHTML = cards.map(({ flow, a, status }) => `
      <article class="p-4 rounded-xl border bg-white flex flex-col gap-3">
        <div class="flex items-start justify-between gap-2">
          <div class="w-10 h-10 rounded-lg flex items-center justify-center" style="background: var(--gl); color: var(--vale-d);">
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="6" cy="12" r="2.5"></circle><rect x="11" y="9" width="6" height="6" rx="1"></rect><path d="M8.5 12H11M17 12h3"></path></svg>
          </div>
          <span class="pill ${status === "Gargalo" ? "pill-err" : (status === "Validado" ? "pill-ok" : "pill-warn")}">${status}</span>
        </div>
        <div><h2 class="text-sm font-bold" style="color: var(--vale-d);">${flow.title}</h2><p class="text-xs" style="color: var(--mut);">${flow.area || "Sem área"} · ${flow.updated || "Hoje"}</p></div>
        <div class="grid grid-cols-3 gap-2 p-2.5 rounded-lg text-xs" style="background: var(--bg);"><div><div style="color: var(--mut);">Etapas</div><strong>${flow.nodes.length}</strong></div><div><div style="color: var(--mut);">Handoffs</div><strong>${a.handoffCount}</strong></div><div><div style="color: var(--mut);">Lead time</div><strong>${fmtH(a.avgLeadTime)}</strong></div></div>
        <div class="flex gap-2">
          <button type="button" class="btn btn-primary flex-1 btn-open-flow" data-id="${flow.id}">Abrir no modelador</button>
          ${store.flows.length > 1 ? `<button type="button" class="btn btn-danger btn-del-flow" data-id="${flow.id}" title="Excluir fluxo">✕</button>` : ""}
        </div>
      </article>`).join("");

    $$(".btn-open-flow").forEach((b) => b.addEventListener("click", () => {
      const target = store.flows.find((f) => f.id === b.getAttribute("data-id"));
      if (!target) return;
      stopSimulation(true);
      model = target;
      store.activeFlowId = model.id;
      selectedId = model.nodes[0]?.id;
      selectedKind = "node";
      $("#process-title-input").value = model.title;
      persist(); switchView("modeler"); renderAll();
      notify(`Fluxo "${model.title}" aberto.`);
    }));

    $$(".btn-del-flow").forEach((b) => b.addEventListener("click", () => {
      const id = b.getAttribute("data-id");
      if (store.flows.length <= 1) return;
      store.flows = store.flows.filter((f) => f.id !== id);
      if (model.id === id) {
        model = store.flows[0];
        selectedId = model.nodes[0]?.id;
        $("#process-title-input").value = model.title;
      }
      persist(); renderAll();
    }));
  }

  function renderSimulationView() {
    const a = computeAnalytics();
    $("#sim-kpis-grid").innerHTML = `
      <div class="kpi-card kpi-primary"><div class="text-xs opacity-90">Lead time médio</div><div class="text-2xl font-bold mt-1 tabular-nums">${fmtH(a.avgLeadTime)}</div><div class="text-xs opacity-85 mt-1">${a.volume} demandas / sem.</div></div>
      <div class="kpi-card"><div class="flex items-center gap-1.5 text-xs" style="color: var(--mut);"><span class="w-2 h-2 rounded-full" style="background: var(--gold);"></span>Handoffs</div><div class="text-2xl font-bold mt-1 tabular-nums" style="color: var(--vale-d);">${a.handoffCount}</div><div class="text-xs mt-1" style="color: var(--mut);">Trocas entre raias</div></div>
      <div class="kpi-card"><div class="flex items-center gap-1.5 text-xs" style="color: var(--mut);"><span class="w-2 h-2 rounded-full" style="background: var(--err);"></span>Gargalos</div><div class="text-2xl font-bold mt-1 tabular-nums" style="color: var(--err);">${a.criticalTasks.length}</div><div class="text-xs mt-1" style="color: var(--mut);">Acima do SLA</div></div>
      <div class="kpi-card"><div class="flex items-center gap-1.5 text-xs" style="color: var(--mut);"><span class="w-2 h-2 rounded-full" style="background: var(--vale);"></span>Aderência SLA</div><div class="text-2xl font-bold mt-1 tabular-nums" style="color: var(--vale-d);">${a.slaCompliance}%</div><div class="text-xs mt-1" style="color: var(--mut);">Meta: 90%</div></div>`;

    const maxT = Math.max(1, ...a.taskMetrics.map((m) => m.totalTime));
    $("#sim-bars-chart").innerHTML = a.taskMetrics.map((m) => `
      <div class="space-y-1">
        <div class="flex justify-between text-xs"><span class="font-semibold">${m.node.name}</span><span class="tabular-nums" style="color: ${m.risk === "Gargalo" ? "var(--err)" : "var(--mut)"};">${fmtH(m.totalTime)} / SLA ${m.sla}h</span></div>
        <div class="h-4 w-full rounded-full overflow-hidden flex" style="background: var(--neu);">
          <div style="width: ${(m.effExec / maxT) * 100}%; background: var(--vale);"></div>
          <div style="width: ${(m.effQueue / maxT) * 100}%; background: ${m.risk === "Gargalo" ? "var(--err)" : "var(--gold)"};"></div>
        </div>
      </div>`).join("");

    const recs = a.criticalTasks.map((m) => `<div class="p-3 rounded-lg border text-xs" style="background: var(--err-bg); border-color: #F2C8C4;"><strong style="color: var(--err);">Gargalo em "${m.node.name}"</strong><p class="mt-1">Tempo ${fmtH(m.totalTime)} vs. SLA ${m.sla}h. Timer configurado: ${m.node.timer?.enabled ? m.node.timer.value + m.node.timer.unit : "nenhum"}.</p></div>`);
    if (model.nodes.some((n) => n.type === "aiAgentTask")) {
      recs.push(`<div class="p-3 rounded-lg border text-xs" style="background: var(--gl); border-color: #B6DFDC;"><strong style="color: var(--ok);">Ganho com Agente de IA</strong><p class="mt-1">A triagem automática com IA reduz a fila humana inicial e evita devoluções por anexo incompleto.</p></div>`);
    }
    $("#sim-recommendations").innerHTML = recs.join("") || `<div class="p-3 rounded-lg border text-xs" style="background: var(--gl);">Fluxo equilibrado dentro do SLA.</div>`;

    $("#handoffs-table-body").innerHTML = a.handoffs.map((h) => `
      <tr style="border-bottom: 1px solid var(--bdr-lt); background: ${h.status === "Gargalo" ? "#FFF9F8" : "#FFFFFF"};">
        <td class="py-2.5 px-4 font-semibold">${h.from.name}</td>
        <td class="py-2.5 px-4 font-semibold">${h.to.name}</td>
        <td class="py-2.5 px-4" style="color: var(--mut);">${h.fromLane} → ${h.toLane}</td>
        <td class="py-2.5 px-4">${h.isRework ? "Retrabalho" : (h.isHandoff ? "Handoff" : "Interno")}</td>
        <td class="py-2.5 px-4 tabular-nums">${h.estVol} casos</td>
        <td class="py-2.5 px-4 tabular-nums font-semibold">${fmtH(h.wait)}</td>
        <td class="py-2.5 px-4"><span class="pill ${h.status === "Gargalo" ? "pill-err" : (h.status === "Atenção" ? "pill-warn" : "pill-ok")}">${h.status}</span></td>
      </tr>`).join("");
  }

  function renderAllNotesView() {
    const cat = $("#notes-filter-cat").value;
    const notes = model.notes.filter((nt) => cat === "todas" || nt.category === cat);
    $("#all-notes-grid").innerHTML = notes.map((nt) => `
      <article class="p-4 rounded-xl border space-y-2" style="background: ${nt.resolved ? "#F1F3F3" : "#FFFBEA"}; border-color: ${nt.resolved ? "var(--bdr)" : "#EBD48B"};">
        <div class="flex justify-between"><span class="pill ${nt.category === "Alerta" ? "pill-err" : "pill-warn"}">${nt.category}</span><span class="text-xs" style="color: var(--mut);">${nt.resolved ? "Resolvida" : "Aberta"}</span></div>
        <p class="text-sm">${nt.text}</p>
        <div class="text-xs" style="color: var(--mut);">Etapa: <strong>${getNode(nt.targetId)?.name || "Processo"}</strong></div>
        <button type="button" class="btn btn-secondary btn-focus-note" data-id="${nt.id}" style="font-size: 12px;">Ver no diagrama</button>
      </article>`).join("") || `<div class="col-span-full text-sm" style="color: var(--mut);">Nenhuma nota cadastrada neste filtro.</div>`;
    $$(".btn-focus-note").forEach((b) => b.addEventListener("click", () => { selectedId = b.getAttribute("data-id"); selectedKind = "note"; switchView("modeler"); renderAll(); }));
  }

  /* Exportação A4, A3, A2, A1, A0 */
  function getPaperDims() {
    const fmt = $("#exp-paper").value;
    const orient = $("#exp-orient").value;
    let w = 420; let h = 297; let label = fmt;
    if (fmt === "custom") {
      w = Math.max(100, Number($("#exp-custom-w").value) || 500);
      h = Math.max(100, Number($("#exp-custom-h").value) || 350);
      label = "Personalizado";
    } else {
      const p = PAPER_SIZES[fmt];
      if (orient === "landscape") { w = Math.max(p.w, p.h); h = Math.min(p.w, p.h); }
      else { w = Math.min(p.w, p.h); h = Math.max(p.w, p.h); }
    }
    return { fmt, orient, w, h, label };
  }

  function updateExportPreview() {
    const d = getPaperDims();
    $("#exp-custom-size").classList.toggle("hidden", d.fmt !== "custom");
    $("#exp-spec-summary").innerHTML = `Saída configurada: <strong>${d.label} ${d.fmt === "custom" ? "" : (d.orient === "landscape" ? "Paisagem" : "Retrato")} (${d.w} × ${d.h} mm)</strong>`;
    $("#exp-sheet-preview").style.aspectRatio = `${d.w} / ${d.h}`;
    $("#prev-sheet-title").textContent = model.title;
    $("#prev-sheet-dim").textContent = `${d.label} · ${d.w}×${d.h}mm`;
    $("#prev-sheet-head").classList.toggle("hidden", !$("#exp-inc-header").checked);
    $("#prev-sheet-foot").classList.toggle("hidden", !$("#exp-inc-legend").checked && !$("#exp-inc-metrics").checked);
    const a = computeAnalytics();
    $("#prev-sheet-kpi").textContent = `Lead time: ${fmtH(a.avgLeadTime)} · ${a.handoffCount} handoffs`;
    const clone = $("#bpmn-svg").cloneNode(true);
    clone.removeAttribute("width"); clone.removeAttribute("height");
    clone.style.width = "100%"; clone.style.height = "100%"; clone.style.maxHeight = "200px";
    $("#prev-sheet-svg-slot").innerHTML = "";
    $("#prev-sheet-svg-slot").appendChild(clone);
  }

  function buildPrintSvgMarkup() {
    const clone = $("#bpmn-svg").cloneNode(true);
    clone.setAttribute("xmlns", "http://www.w3.org/2000/svg");
    clone.setAttribute("width", "1320");
    clone.setAttribute("height", "600");
    return new XMLSerializer().serializeToString(clone);
  }

  function triggerPrintA() {
    const d = getPaperDims();
    const a = computeAnalytics();
    $("#dynamic-print-style").textContent = d.fmt === "custom"
      ? `@page { size: ${d.w}mm ${d.h}mm; margin: 10mm; }`
      : `@page { size: ${d.fmt} ${d.orient}; margin: 10mm; }`;

    const headerHtml = $("#exp-inc-header").checked
      ? `<div style="display:flex;justify-content:space-between;align-items:center;border-bottom:4px solid #047E7D;padding-bottom:8px;margin-bottom:12px;"><div><div style="font-size:11px;color:#047E7D;font-weight:700;text-transform:uppercase;">Estúdio BPMN · Fluxo de Início</div><div style="font-size:20px;font-weight:700;color:#033E3D;">${model.title}</div></div><div style="text-align:right;font-size:12px;color:#5F6B6B;"><div>Formato: <strong>${d.label} (${d.w} × ${d.h} mm)</strong></div><div>Data: ${new Date().toLocaleDateString("pt-BR")}</div></div></div>` : "";
    const metricsHtml = $("#exp-inc-metrics").checked
      ? `<div style="display:flex;gap:12px;margin-top:12px;font-size:12px;"><div style="padding:8px 12px;border:1px solid #E2E8E8;border-radius:6px;background:#F0F9F8;"><strong>Lead time:</strong> ${fmtH(a.avgLeadTime)}</div><div style="padding:8px 12px;border:1px solid #E2E8E8;border-radius:6px;"><strong>Handoffs:</strong> ${a.handoffCount}</div><div style="padding:8px 12px;border:1px solid #E2E8E8;border-radius:6px;background:#FCE8E6;color:#B3261E;"><strong>Gargalos:</strong> ${a.criticalTasks.length}</div><div style="padding:8px 12px;border:1px solid #E2E8E8;border-radius:6px;"><strong>Aderência SLA:</strong> ${a.slaCompliance}%</div></div>` : "";
    const notesHtml = $("#exp-inc-notes").checked && model.notes.length
      ? `<div style="margin-top:12px;font-size:11px;"><strong>Notas e anotações:</strong><ul style="margin:4px 0 0 18px;">${model.notes.map((n) => `<li><strong>[${n.category}]</strong> ${n.text} (${getNode(n.targetId)?.name || "Processo"})</li>`).join("")}</ul></div>` : "";
    const legendHtml = $("#exp-inc-legend").checked
      ? `<div style="margin-top:10px;font-size:11px;color:#5F6B6B;">Legenda: Tarefa IA (faixa dourada) · Timer acoplado (tracejado = alerta, contínuo = interrompente) · Handoff (amarelo) · Retrabalho/Gargalo (vermelho).</div>` : "";

    $("#print-area").innerHTML = `${headerHtml}${buildPrintSvgMarkup()}${metricsHtml}${legendHtml}${notesHtml}`;
    window.print();
  }

  function downloadSvg() {
    const d = getPaperDims();
    const blob = new Blob([buildPrintSvgMarkup()], { type: "image/svg+xml;charset=utf-8" });
    const a = document.createElement("a"); a.href = URL.createObjectURL(blob); a.download = `fluxo-bpmn-${d.label.toLowerCase()}.svg`; a.click(); URL.revokeObjectURL(a.href);
    notify(`SVG vetorial (${d.label}) baixado.`);
  }

  function downloadPng() {
    const d = getPaperDims();
    const scale = Number($("#exp-dpi").value || 2.5);
    const img = new Image();
    img.onload = () => {
      const canvas = document.createElement("canvas");
      canvas.width = Math.round(1320 * scale); canvas.height = Math.round(600 * scale);
      const ctx = canvas.getContext("2d");
      ctx.fillStyle = "#FFFFFF"; ctx.fillRect(0, 0, canvas.width, canvas.height);
      ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
      const link = document.createElement("a");
      link.download = `fluxo-bpmn-${d.label.toLowerCase()}.png`;
      link.href = canvas.toDataURL("image/png"); link.click();
      notify(`PNG em alta resolução (${canvas.width} × ${canvas.height} px) exportado.`);
    };
    img.src = "data:image/svg+xml;charset=utf-8," + encodeURIComponent(buildPrintSvgMarkup());
  }

  function generateBpmnXml() {
    const laneXml = LANES.map((l) => `      <bpmn:lane id="${l.id}" name="${escXml(l.name)}">\n${model.nodes.filter((n) => n.laneId === l.id).map((n) => `        <bpmn:flowNodeRef>${n.id}</bpmn:flowNodeRef>`).join("\n")}\n      </bpmn:lane>`).join("\n");
    const tagMap = {
      start: "bpmn:startEvent", end: "bpmn:endEvent", timerEvent: "bpmn:intermediateCatchEvent",
      userTask: "bpmn:userTask", serviceTask: "bpmn:serviceTask", aiAgentTask: "bpmn:serviceTask", emailTask: "bpmn:sendTask",
      gatewayExclusive: "bpmn:exclusiveGateway", gatewayParallel: "bpmn:parallelGateway", gatewayInclusive: "bpmn:inclusiveGateway",
      gatewayEventBased: "bpmn:eventBasedGateway", gatewayComplex: "bpmn:complexGateway"
    };
    const nodesXml = model.nodes.map((n) => {
      const tag = tagMap[n.type] || "bpmn:task";
      const aiAttr = n.type === "aiAgentTask" ? ` vale:tipo="agenteIA" vale:modelo="${escXml(n.ai?.model)}"` : "";
      const timerXml = n.timer?.enabled ? `\n    <bpmn:boundaryEvent id="timer_${n.id}" attachedToRef="${n.id}" cancelActivity="${Boolean(n.timer.interrupt)}">\n      <bpmn:timerEventDefinition><bpmn:timeDuration>${n.timer.value}${n.timer.unit}</bpmn:timeDuration></bpmn:timerEventDefinition>\n    </bpmn:boundaryEvent>` : "";
      return `    <${tag} id="${n.id}" name="${escXml(n.name)}"${aiAttr} vale:responsavel="${escXml(n.owner)}" vale:slaHoras="${n.sla}" />${timerXml}`;
    }).join("\n");
    const edgesXml = model.edges.map((e) => `    <bpmn:sequenceFlow id="${e.id}" sourceRef="${e.from}" targetRef="${e.to}" name="${escXml(e.label)}" />`).join("\n");
    const notesXml = model.notes.map((nt) => `    <bpmn:textAnnotation id="${nt.id}"><bpmn:text>[${escXml(nt.category)}] ${escXml(nt.text)}</bpmn:text></bpmn:textAnnotation>`).join("\n");
    return `<?xml version="1.0" encoding="UTF-8"?>\n<bpmn:definitions xmlns:bpmn="http://www.omg.org/spec/BPMN/20100524/MODEL" xmlns:vale="http://vale.com/schema/bpmn-inicio">\n  <bpmn:process id="Process_Inicio" name="${escXml(model.title)}">\n    <bpmn:laneSet id="LaneSet_1">\n${laneXml}\n    </bpmn:laneSet>\n${nodesXml}\n${edgesXml}\n${notesXml}\n  </bpmn:process>\n</bpmn:definitions>`;
  }

  function switchView(view) {
    $$(".nav-tab").forEach((b) => b.setAttribute("aria-selected", String(b.getAttribute("data-view") === view)));
    ["modeler", "catalog", "simulation", "notes"].forEach((v) => $(`#view-${v}`).classList.toggle("hidden", v !== view));
    if (view === "simulation") renderSimulationView();
    if (view === "notes") renderAllNotesView();
    if (view === "catalog") renderCatalog();
  }
  function switchInspectorTab(tab) {
    $$(".inspector-tab").forEach((b) => b.setAttribute("aria-selected", String(b.getAttribute("data-tab") === tab)));
    ["general", "form", "notes", "handoff"].forEach((t) => $(`#panel-${t}`).hidden = t !== tab);
  }
  function setTool(tool) {
    activeTool = tool; connectFromId = null;
    $$(".tool-btn").forEach((b) => b.setAttribute("aria-pressed", String(b.getAttribute("data-tool") === tool || (b.id === "btn-gateway-menu" && isGateway(tool)))));
    const txt = tool === "select" ? "Modo: Selecionar e mover" : (tool === "connect" ? "Clique na origem e depois no destino" : `Clique no diagrama para inserir: ${typeLabel(tool)}`);
    $("#pill-mode-indicator").textContent = txt;
    $("#tool-hint-banner").textContent = txt;
    $("#tool-hint-banner").classList.toggle("hidden", tool === "select");
  }

  function renderAll() {
    $("#process-title-input").value = model.title;
    renderCanvas(); renderInspector(); renderCatalog();
    if (!$("#view-simulation").classList.contains("hidden")) renderSimulationView();
    if (!$("#view-notes").classList.contains("hidden")) renderAllNotesView();
  }

  /* Eventos */
  $$(".nav-tab").forEach((b) => b.addEventListener("click", () => switchView(b.getAttribute("data-view"))));
  $$(".inspector-tab").forEach((b) => b.addEventListener("click", () => switchInspectorTab(b.getAttribute("data-tab"))));
  $$(".tool-btn[data-tool]").forEach((b) => b.addEventListener("click", () => { $("#gateway-popover").classList.add("hidden"); setTool(b.getAttribute("data-tool")); }));

  $("#btn-gateway-menu").addEventListener("click", (e) => {
    e.stopPropagation();
    const pop = $("#gateway-popover");
    const rect = e.currentTarget.getBoundingClientRect();
    pop.style.left = Math.min(window.innerWidth - 268, rect.right + 8) + "px";
    pop.style.top = Math.min(window.innerHeight - 280, rect.top) + "px";
    const isHidden = pop.classList.toggle("hidden");
    e.currentTarget.setAttribute("aria-expanded", String(!isHidden));
  });
  $$(".gateway-option").forEach((opt) => opt.addEventListener("click", () => {
    $("#gateway-popover").classList.add("hidden");
    $("#btn-gateway-menu").setAttribute("aria-expanded", "false");
    setTool(opt.getAttribute("data-gw"));
  }));
  document.addEventListener("click", (e) => {
    if (!e.target.closest("#gateway-popover") && !e.target.closest("#btn-gateway-menu")) $("#gateway-popover").classList.add("hidden");
  });

  $("#live-status-close").addEventListener("click", () => $("#live-status").classList.add("hidden"));
  $("#process-title-input").addEventListener("input", (e) => { model.title = e.target.value; persist(); });
  ["#toggle-handoffs", "#toggle-heatmap", "#toggle-timers", "#toggle-notes"].forEach((s) => $(s).addEventListener("change", renderCanvas));

  $("#btn-zoom-in").addEventListener("click", () => { zoom = Math.min(1.4, Number((zoom + 0.1).toFixed(1))); $("#zoom-readout").textContent = Math.round(zoom * 100) + "%"; renderCanvas(); });
  $("#btn-zoom-out").addEventListener("click", () => { zoom = Math.max(0.6, Number((zoom - 0.1).toFixed(1))); $("#zoom-readout").textContent = Math.round(zoom * 100) + "%"; renderCanvas(); });
  $("#btn-reset-layout").addEventListener("click", () => {
    zoom = 1; $("#zoom-readout").textContent = "100%";
    const def = createDefaultModel();
    const idx = store.flows.findIndex((f) => f.id === model.id);
    if (idx >= 0) store.flows[idx] = def; else store.flows.unshift(def);
    model = def; selectedId = "n_tri"; selectedKind = "node";
    persist(); renderAll(); notify("Fluxo de exemplo restaurado.");
  });

  // Backup e restauração JSON
  $("#btn-save-json").addEventListener("click", () => {
    const blob = new Blob([JSON.stringify(store, null, 2)], { type: "application/json" });
    const a = document.createElement("a");
    a.href = URL.createObjectURL(blob);
    a.download = "estudio-bpmn-fluxos.json";
    a.click();
    URL.revokeObjectURL(a.href);
    notify("Backup JSON baixado com todos os seus fluxos.");
  });
  $("#input-import-json").addEventListener("change", (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      try {
        const parsed = JSON.parse(String(reader.result));
        if (!Array.isArray(parsed.flows) || !parsed.flows.length) throw new Error("inválido");
        store = parsed;
        model = store.flows.find((f) => f.id === store.activeFlowId) || store.flows[0];
        selectedId = model.nodes[0]?.id; selectedKind = "node";
        persist(); renderAll();
        notify(`Importados ${store.flows.length} fluxos com sucesso.`);
      } catch {
        notify("Arquivo JSON inválido. Selecione um backup exportado pelo Estúdio BPMN.");
      }
      e.target.value = "";
    };
    reader.readAsText(file);
  });

  const bindProp = (sel, fn) => $(sel).addEventListener("input", (e) => { fn(e.target); persist(); renderCanvas(); const n = getNode(selectedId); if (selectedKind === "node" && n) $("#inspector-title").textContent = n.name; });
  bindProp("#prop-name", (el) => { const n = getNode(selectedId); if (n) n.name = el.value; });
  bindProp("#prop-desc", (el) => { const n = getNode(selectedId); if (n) n.desc = el.value; });
  bindProp("#prop-lane", (el) => { const n = getNode(selectedId); if (n) { n.laneId = el.value; const l = getLane(el.value); n.y = l.y + l.h / 2; } });
  bindProp("#prop-gw-type", (el) => { const n = getNode(selectedId); if (n) { n.type = el.value; $("#inspector-type-label").textContent = typeLabel(n.type); } });
  bindProp("#prop-owner-name", (el) => { const n = getNode(selectedId); if (n) n.owner = el.value; });
  bindProp("#prop-owner-email", (el) => { const n = getNode(selectedId); if (n) n.email = el.value; });
  bindProp("#prop-sla", (el) => { const n = getNode(selectedId); if (n) n.sla = Number(el.value) || 0; });
  bindProp("#prop-exec-time", (el) => { const n = getNode(selectedId); if (n) n.execTime = Number(el.value) || 0; });
  bindProp("#prop-queue-time", (el) => { const n = getNode(selectedId); if (n) n.queueTime = Number(el.value) || 0; });
  bindProp("#prop-capacity", (el) => { const n = getNode(selectedId); if (n) n.capacity = Math.max(1, Number(el.value) || 1); });

  $("#prop-timer-enabled").addEventListener("change", (e) => { const n = getNode(selectedId); if (!n) return; n.timer = n.timer || {}; n.timer.enabled = e.target.checked; $("#prop-timer-fields").classList.toggle("hidden", !e.target.checked); persist(); renderCanvas(); });
  bindProp("#prop-timer-value", (el) => { const n = getNode(selectedId); if (n && n.timer) n.timer.value = Math.max(1, Number(el.value) || 1); });
  bindProp("#prop-timer-unit", (el) => { const n = getNode(selectedId); if (n && n.timer) n.timer.unit = el.value; });
  bindProp("#prop-timer-action", (el) => { const n = getNode(selectedId); if (n && n.timer) n.timer.action = el.value; });
  $("#prop-timer-interrupt").addEventListener("change", (e) => { const n = getNode(selectedId); if (n && n.timer) n.timer.interrupt = e.target.checked; persist(); renderCanvas(); });

  bindProp("#prop-email-dir", (el) => { const n = getNode(selectedId); if (n && n.emailCfg) n.emailCfg.dir = el.value; });
  bindProp("#prop-email-to", (el) => { const n = getNode(selectedId); if (n && n.emailCfg) n.emailCfg.to = el.value; });
  bindProp("#prop-email-subject", (el) => { const n = getNode(selectedId); if (n && n.emailCfg) n.emailCfg.subject = el.value; });
  bindProp("#prop-email-body", (el) => { const n = getNode(selectedId); if (n && n.emailCfg) n.emailCfg.body = el.value; });
  bindProp("#prop-ai-model", (el) => { const n = getNode(selectedId); if (n && n.ai) n.ai.model = el.value; });
  bindProp("#prop-ai-action", (el) => { const n = getNode(selectedId); if (n && n.ai) n.ai.action = el.value; });
  bindProp("#prop-ai-prompt", (el) => { const n = getNode(selectedId); if (n && n.ai) n.ai.prompt = el.value; });

  bindProp("#prop-note-category", (el) => { const nt = getNote(selectedId); if (nt) { nt.category = el.value; $("#inspector-title").textContent = el.value; } });
  bindProp("#prop-note-text", (el) => { const nt = getNote(selectedId); if (nt) nt.text = el.value; });
  $("#prop-note-resolved").addEventListener("change", (e) => { const nt = getNote(selectedId); if (nt) nt.resolved = e.target.checked; persist(); renderAll(); });

  $("#btn-add-form-field").addEventListener("click", () => {
    const n = getNode(selectedId); if (!n) return;
    const lbl = $("#new-field-label").value.trim(); if (!lbl) { $("#new-field-label").focus(); return; }
    n.fields = n.fields || []; n.fields.push({ id: "f_" + Date.now(), label: lbl, type: $("#new-field-type").value, required: $("#new-field-req").checked, options: ["Opção A", "Opção B"] });
    $("#new-field-label").value = ""; persist(); renderAll();
  });
  $("#btn-create-linked-note").addEventListener("click", () => {
    const n = getNode(selectedId); if (!n) return;
    const txt = $("#new-note-text").value.trim(); if (!txt) { $("#new-note-text").focus(); return; }
    model.notes.push({ id: "nt_" + Date.now(), targetId: n.id, x: Math.min(1120, n.x + 24), y: Math.min(520, n.y + 42), category: $("#new-note-cat").value, text: txt, resolved: false });
    $("#new-note-text").value = ""; persist(); renderAll();
  });
  $("#btn-add-note-to-node").addEventListener("click", () => switchInspectorTab("notes"));
  $("#btn-delete-selected").addEventListener("click", () => {
    if (selectedKind === "note") { model.notes = model.notes.filter((x) => x.id !== selectedId); selectedKind = "node"; selectedId = model.nodes[0]?.id; }
    else if (model.nodes.length > 1) { model.nodes = model.nodes.filter((x) => x.id !== selectedId); model.edges = model.edges.filter((e) => e.from !== selectedId && e.to !== selectedId); model.notes = model.notes.filter((nt) => nt.targetId !== selectedId); selectedId = model.nodes[0]?.id; }
    persist(); renderAll();
  });

  $("#btn-sim-play").addEventListener("click", () => simRunning ? stopSimulation(false) : startSimulation());
  $("#btn-header-sim").addEventListener("click", () => { switchView("modeler"); simRunning ? stopSimulation(false) : startSimulation(); });
  $("#btn-sim-stop").addEventListener("click", () => stopSimulation(true));
  $("#sim-volume").addEventListener("change", (e) => { simTotal = Number(e.target.value); $("#sim-progress").textContent = `${simCompleted}/${simTotal}`; renderCanvas(); });
  $("#scenario-volume").addEventListener("input", (e) => { $("#lbl-scenario-volume").textContent = e.target.value; $("#sim-volume").value = e.target.value; renderSimulationView(); renderCanvas(); });
  $("#scenario-rework").addEventListener("input", (e) => { simReworkPct = Number(e.target.value); $("#lbl-scenario-rework").textContent = e.target.value + "%"; renderSimulationView(); renderCanvas(); });
  $("#scenario-handoff-cost").addEventListener("input", (e) => { simHandoffCost = Number(e.target.value); $("#lbl-scenario-handoff-cost").textContent = fmtH(simHandoffCost); renderSimulationView(); renderCanvas(); });
  $("#btn-apply-optimized").addEventListener("click", () => {
    simReworkPct = 5; simHandoffCost = 1.5;
    const tri = getNode("n_tri"); if (tri) tri.capacity = 4;
    const dir = getNode("n_dir"); if (dir) dir.queueTime = 3.5;
    $("#scenario-rework").value = "5"; $("#lbl-scenario-rework").textContent = "5%";
    $("#scenario-handoff-cost").value = "1.5"; $("#lbl-scenario-handoff-cost").textContent = "1,5 h";
    persist(); renderAll(); notify("Cenário otimizado aplicado.");
  });
  $("#btn-go-animate").addEventListener("click", () => { switchView("modeler"); startSimulation(); });

  $("#catalog-search").addEventListener("input", renderCatalog);
  $$("#catalog-chips button").forEach((btn) => btn.addEventListener("click", () => { catalogFilter = btn.getAttribute("data-filter"); $$("#catalog-chips button").forEach((b) => b.className = b === btn ? "btn btn-primary" : "btn btn-secondary"); renderCatalog(); }));
  $("#notes-filter-cat").addEventListener("change", renderAllNotesView);
  $("#btn-notes-new-shortcut").addEventListener("click", () => { switchView("modeler"); setTool("note"); });

  $("#btn-export-print").addEventListener("click", () => { updateExportPreview(); $("#dialog-export-print").showModal(); });
  ["#exp-paper", "#exp-orient", "#exp-custom-w", "#exp-custom-h", "#exp-inc-header", "#exp-inc-legend", "#exp-inc-metrics", "#exp-inc-notes"].forEach((s) => $(s).addEventListener("input", updateExportPreview));
  $("#btn-do-print").addEventListener("click", triggerPrintA);
  $("#btn-do-svg").addEventListener("click", downloadSvg);
  $("#btn-do-png").addEventListener("click", downloadPng);

  function openFormPreview() {
    const node = (selectedKind === "node" ? getNode(selectedId) : null) || model.nodes.find((n) => n.fields?.length) || model.nodes[0];
    $("#dlg-form-title").textContent = `Formulário · ${node.name}`;
    $("#preview-form-error").classList.add("hidden"); $("#preview-form-success").classList.add("hidden");
    $("#preview-form-fields").innerHTML = (node.fields || []).map((f, i) => {
      const fid = `pf_${i}`; const req = f.required ? "required" : ""; const mk = f.required ? ' <span style="color:var(--err);">*</span>' : "";
      const inp = f.type === "paragrafo" ? `<textarea id="${fid}" class="field-textarea" rows="2" ${req}></textarea>`
        : f.type === "selecao" ? `<select id="${fid}" class="field-select" ${req}><option value="">Selecione...</option>${(f.options || ["Opção 1", "Opção 2"]).map((o) => `<option>${o}</option>`).join("")}</select>`
          : f.type === "booleano" ? `<div class="flex gap-4 pt-2 text-sm"><label><input type="radio" name="${fid}" ${req} /> Sim</label><label><input type="radio" name="${fid}" ${req} /> Não</label></div>`
            : `<input id="${fid}" type="${f.type === "data" ? "date" : f.type === "numero" ? "number" : f.type === "pessoa" ? "email" : f.type === "anexo" ? "file" : "text"}" class="field-input" ${req} />`;
      return `<div class="${f.type === "paragrafo" ? "sm-col-span-2" : ""}"><label class="field-label" for="${fid}">${f.label}:${mk}</label>${inp}</div>`;
    }).join("") || `<div class="col-span-full text-sm" style="color: var(--mut);">Esta etapa não possui campos configurados.</div>`;
    $("#dialog-form-preview").showModal();
  }
  $("#btn-open-form-preview").addEventListener("click", openFormPreview);
  $("#btn-preview-node-form").addEventListener("click", openFormPreview);
  $("#preview-dynamic-form").addEventListener("submit", (e) => {
    e.preventDefault();
    const inv = e.target.querySelector(":invalid");
    if (inv) { $("#preview-form-error").textContent = "Preencha os campos obrigatórios marcados com *."; $("#preview-form-error").classList.remove("hidden"); inv.focus(); return; }
    $("#preview-form-error").classList.add("hidden");
    $("#preview-form-success").textContent = "Formulário validado com sucesso.";
    $("#preview-form-success").classList.remove("hidden");
  });

  $("#btn-export-xml").addEventListener("click", () => { $("#xml-output").value = generateBpmnXml(); $("#dialog-export-xml").showModal(); });
  $("#btn-copy-xml").addEventListener("click", async () => { try { await navigator.clipboard.writeText($("#xml-output").value); notify("XML BPMN copiado."); } catch { notify("Selecione o texto e use Ctrl+C."); } });
  $("#btn-download-xml").addEventListener("click", () => { const b = new Blob([$("#xml-output").value], { type: "application/xml" }); const a = document.createElement("a"); a.href = URL.createObjectURL(b); a.download = "fluxo-inicio-vale.bpmn"; a.click(); URL.revokeObjectURL(a.href); });

  $("#btn-new-flow").addEventListener("click", () => $("#dialog-new-flow").showModal());
  $("#form-new-flow").addEventListener("submit", (e) => {
    e.preventDefault();
    const name = $("#new-flow-name").value.trim(); const area = $("#new-flow-area").value.trim(); if (!name || !area) return;
    const nf = createSimpleFlow("flow_" + Date.now(), name, area);
    store.flows.unshift(nf);
    model = nf; selectedId = nf.nodes[0].id; selectedKind = "node";
    $("#new-flow-name").value = ""; $("#new-flow-area").value = "";
    persist(); $("#dialog-new-flow").close(); switchView("modeler"); renderAll();
    notify(`Novo fluxo "${name}" criado.`);
  });

  $$("[data-close-dialog]").forEach((b) => b.addEventListener("click", () => $(`#${b.getAttribute("data-close-dialog")}`).close()));

  if (!("closedBy" in HTMLDialogElement.prototype)) {
    const outside = (e, d) => { const r = d.getBoundingClientRect(); return e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom; };
    $$("dialog[closedby='any']").forEach((d) => {
      let downOut = false;
      d.addEventListener("pointerdown", (e) => { downOut = outside(e, d); });
      d.addEventListener("pointerup", (e) => { if (downOut && outside(e, d)) d.close(); });
    });
  }

  renderAll();
})();
