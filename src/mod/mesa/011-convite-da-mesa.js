/* tela de Sessões para quem ainda não tem conta ou mesa: explica o que é a mesa virtual, com um desenho simples do mapa.
   As cores vêm do tema do sistema aberto. */
function desenhoDaMesaHTML() {
  const token = (x, y, letra, cor) =>
    `<g><circle cx="${x}" cy="${y}" r="17" fill="${cor}" stroke="var(--panel)" stroke-width="3"/>` +
    `<text x="${x}" y="${y + 5}" text-anchor="middle" font-size="15" font-weight="800" fill="var(--panel)">${letra}</text>` +
    `</g>`;
  const linhas = [40, 80, 120, 160, 200, 240, 280, 320].map(x => `M${x} 0V240`).join('') + [40, 80, 120, 160, 200].map(y => `M0 ${y}H360`).join('');
  return (
    `<svg class="mesaDesenho" viewBox="0 0 360 240" role="img"` +
    ` aria-label="Mapa com três personagens, uma sala na névoa e a ordem do combate">` +
    `<rect width="360" height="240" fill="var(--panel2)"/><path d="${linhas}" stroke="var(--line)"/>` +
    `<path d="M200 0V80M200 120V240" stroke="var(--mute)" stroke-width="6" stroke-linecap="round"/>` +
    `<rect x="203" y="120" width="157" height="120" fill="var(--bg)" opacity=".86"/>` +
    `<circle cx="100" cy="140" r="52" fill="var(--sup)"` +
    ` opacity=".16"/>${token(100, 140, 'L', 'var(--sup)')}${token(60, 60, 'K', 'var(--gold)')}${token(260, 60, 'O', 'var(--acc)')}` +
    `<path d="M120 128 238 70" stroke="var(--acc)" stroke-width="3" stroke-dasharray="7 6" stroke-linecap="round"/></svg>`
  );
}
function conviteDaMesaHTML(botoes) {
  const passos = [
    ['O mestre cria a mesa', 'e manda o código ou o link para o grupo.'],
    ['Cada um escolhe a ficha', 'e aparece como token no mapa.'],
    ['O site cuida do combate:', 'iniciativa, ataques, dano e condições já entram nas fichas.']
  ];
  return (
    `<div class="card mesaConvite"><div><h2>Jogue na mesa virtual</h2><ol>` +
    passos.map(([titulo, texto]) => `<li><b>${titulo}</b> ${texto}</li>`).join('') +
    `</ol>${botoes}</div>${desenhoDaMesaHTML()}</div>`
  );
}
