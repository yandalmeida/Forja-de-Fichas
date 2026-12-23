const cpy = v => (v === undefined ? undefined : JSON.parse(JSON.stringify(v)));
const OBH = { L: [], g: null, sid: null },
  obLe = () => {
    if (!SES) return [];
    if (OBH.sid !== SES.id) {
      OBH.sid = SES.id;
      OBH.L = [];
    }
    return OBH.L;
  };
const iniObj = () => SES && MO.m.get('ini-' + SES.id);
const iniLigada = () => !!(iniObj() && iniObj().dados && iniObj().dados.on);
const CB = { reac: false, go: null, passe: false };
const cbCfg = () => {
  const o = SES && MO.m.get('cfg-' + SES.id);
  return (o && o.dados) || {};
};
const cbTrava = () => !!SES && !MO.off && cbCfg().trava !== false;
const cbMeuTok = t => !!(t && (t.membro === SBuser.id || (!t.membro && t.dono === SBuser.id)));
function cbMinhaVez() {
  const I = iniObj();
  if (!I || !I.dados || !I.dados.on) return false;
  const e = MO.m.get(I.dados.vez);
  if (!e || !e.dados) return false;
  if (e.dados.u === SBuser.id) return true;
  return [e.dados.tok, ...(e.dados.toks || [])].some(id => cbMeuTok(id && MP.toks.get(id)));
}
const iniEnts = () =>
  [...MO.m.values()]
    .filter(o => o.tipo === 'ie')
    .sort(
      (a, b) => (+b.dados.v || 0) - (+a.dados.v || 0) || (+b.dados.d || 0) - (+a.dados.d || 0) || String(a.dados.n || '').localeCompare(String(b.dados.n || ''))
    );
/* uma entrada pode valer por um grupo: dados.toks */
const entTem = (e, t) => !!(e && e.dados && t) && (e.dados.tok === t.id || (e.dados.toks || []).includes(t.id) || (!!e.dados.u && t.membro === e.dados.u));
function iniVezTok(t) {
  const I = iniObj();
  if (!I || !I.dados.on) return false;
  const e = MO.m.get(I.dados.vez);
  return entTem(e, t);
}
const cbLig = k => (k === 'pvp' ? pvpOn() : k === 'rec' || k === 'grp' || k === 'flq' ? cbCfg()[k] === true : cbOn(k));
/* barra de vida e reação de quem está na ordem; jogador só vê a vida de quem tem a vida pública */
const tokDePe = t => !condDe(t).includes('morto') && !(+(t.dados || {}).max > 0 && +(t.dados || {}).hp === 0);
