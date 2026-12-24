# Estúdio BPMN · Fluxos de Início

Plataforma web para desenho de fluxos de início BPMN, sem dependência de CDN externa.

## Recursos do MVP
- Modelador visual com 4 raias (Solicitante, Automação / IA, Triagem e Diretoria), inspirado no [bpmn.io](https://bpmn.io/).
- **Timer de tempo nos objetos** (Boundary Timer acoplado com alerta ou interrupção) e evento de Timer isolado.
- **Todos os 5 Gateways BPMN 2.0**: Exclusivo (XOR), Paralelo (AND), Inclusivo (OR), Baseado em Eventos e Complexo (*).
- **Tarefa de E-mail** (envio e recebimento) e **Tarefa de Agente de IA** com configuração de plataforma, ação e prompt.
- **Notas e anotações** vinculadas aos elementos do diagrama, com filtro e marcação de resolvida.
- **Construtor de campos de formulário**, responsável e SLA por etapa, com prévia validada do formulário.
- **Simulação animada** com detecção automática de handoffs, retrabalho e gargalos de SLA.
- **Exportação**: A4, A3, A2, A1, A0 ou tamanho personalizado (PDF/Imprimir, SVG vetorial e PNG alta resolução), além de BPMN 2.0 XML (`.bpmn`) e backup/restauração `.json`.
- **Salvamento local automático** no navegador (`localStorage`).

## Estrutura
- `index.html`: estrutura semântica e modais nativos.
- `styles.css`: estilos isolados em `#vale-bpmn-app` (padrão visual Vale).
- `app.js`: lógica de modelagem, simulação, persistência e exportação.
