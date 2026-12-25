// Junta los módulos de Roblox con roblox/tests/mundo.luau para ejecutarlos con el Luau de consola. Uso: node tools/roblox-mundo.js > salida.luau
'use strict';
const fs = require('fs'), path = require('path'), R = p => fs.readFileSync(path.join(__dirname, '../roblox', p), 'utf8');
const mod = (n, p) => 'MODS.' + n + ' = function()\n' + R(p).replace(/^--!.*$/gm, '').replace(/\brequire\(/g, 'pedir(') + '\nend\n';
process.stdout.write((process.argv[2] ? 'VOLCAR = true\n' : 'VOLCAR = false\n') + R('tests/mundo.luau').replace('--@MODULOS@', () => mod('Datos', 'src/shared/Datos.luau') + mod('Mundo', 'src/shared/Mundo.luau') + mod('Reglas', 'src/shared/Reglas.luau') + mod('Figuras', 'src/shared/Figuras.luau') + mod('Combate', 'src/server/Combate.luau') + mod('Construir', 'src/server/ConstruirMundo.server.luau')));
