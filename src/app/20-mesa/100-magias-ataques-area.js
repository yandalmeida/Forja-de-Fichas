function aoeMeuTok() {
  return [...MP.toks.values()].find(t => t.membro === SBuser.id) || null;
}
const RX_CANTO = /^(bola de fogo|chuva de meteoro)/i;
