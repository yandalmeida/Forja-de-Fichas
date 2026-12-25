const regraMarcada = k => (k === 'pvp' ? pvpLigado() : k === 'rec' || k === 'grp' || k === 'flq' ? configDoCombate()[k] === true : regraLigada(k));
