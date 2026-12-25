/* BRAZALETES DEL PODER · MODA: el aspecto de cada personaje, igual para el 2D, el 3D y Roblox.
   pei = peinado, traje = corte de la ropa. En el jugador y los demás salen del color que eligen: cada color tiene su propio corte. */
var MODA = {
  PEI: ['puas', 'corto', 'melena', 'coleta', 'ola', 'rizos'],
  TRAJE: ['chaqueta', 'gi', 'sudadera', 'deporte', 'abrigo', 'chaleco', 'gi', 'abrigo'],
  NPCL: {
    ren: { skin: '#f5d0a9', shirt: '#e0262f', pants: '#1b1b22', hair: '#1b1b22', bun: 1, pei: 'corto', traje: 'gi', ojo: '#8a1219' },
    tobias: { skin: '#c68642', shirt: '#7a4a2a', pants: '#33333d', hair: '#d6dee9', beard: 1, pei: 'corto', traje: 'delantal', ojo: '#5a3825' },
    kira: { skin: '#e0ac69', shirt: '#0f5c66', pants: '#43372c', hair: '#e0262f', scarf: '#2dffb3', pei: 'coleta', traje: 'chaleco', ojo: '#2dffb3' },
    pip: { skin: '#ffdbac', shirt: '#39c8ff', pants: '#f0b429', hair: '#5a3825', cap: '#e0262f', sc: .82, pei: 'rizos', traje: 'sudadera', ojo: '#0f5c66' },
    heraldo: { skin: '#f5d0a9', shirt: '#f2e8d5', pants: '#d6c9a8', hair: '#f0b429', robe: 1, pei: 'melena', traje: 'toga', ojo: '#39c8ff' },
    vant: { skin: '#e8dcff', shirt: '#1b1b22', pants: '#1b1b22', hair: '#f2e8d5', cape: '#a42cff', crown: 1, sc: 1.15, pei: 'melena', traje: 'abrigo', ojo: '#a42cff' },
    dax: { skin: '#8d5524', shirt: '#ff2fb3', pants: '#1b1b22', hair: '#1b1b22', scarf: '#1b1b22', pei: 'ola', traje: 'chaqueta', ojo: '#f0b429' },
    nima: { skin: '#c68642', shirt: '#fff1a8', pants: '#e8d98a', hair: '#f2e8d5', robe: 1, hood: '#0f5c66', pei: 'melena', traje: 'toga', ojo: '#39c8ff' },
    sol: { skin: '#e0ac69', shirt: '#f0b429', pants: '#0f5c66', hair: '#e0262f', cape: '#e0262f', scarf: '#0f5c66', pei: 'coleta', traje: 'chaqueta', ojo: '#0f5c66' },
    elio: { skin: '#c68642', shirt: '#25693b', pants: '#43372c', hair: '#5a3825', cap: '#3f9a5a', scarf: '#f0b429', pei: 'corto', traje: 'chaleco', ojo: '#3f9a5a' },
    rosa: { skin: '#f5d0a9', shirt: '#ff8fb8', pants: '#7a4a2a', hair: '#f2e8d5', bun: 1, robe: 1, pei: 'corto', traje: 'delantal', ojo: '#5a3825' },
    nadie: { skin: '#c9d2dc', shirt: '#e9eef4', pants: '#aab4c0', hair: '#f4f7fa', cape: '#d6dee9', hood: '#d6dee9', sc: 1.1, pei: 'corto', traje: 'toga', ojo: '#39c8ff' },
    nar: { skin: '#f2e8d5', shirt: '#0b0b0f', pants: '#0b0b0f', hair: '#0b0b0f', pei: 'corto', traje: 'abrigo' }
  }
};
if (typeof module !== 'undefined' && module.exports) module.exports = MODA;
