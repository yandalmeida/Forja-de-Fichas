Object.assign(act, {
  cpSaque() {
    cpSaqueModulo().then(m => m && m.abrir());
  }
});
