--!nonstrict
-- ARCHIVO GENERADO por tools/gen-roblox.js desde src/core.js — NO EDITAR A MANO.
-- Índices: BLD[i].i y STI son base 0 (igual que en la versión HTML) para que las partidas sean compatibles.
return {
	VERSION = "2.1.0",
	SAVE_KEY = "bdp.save.v1",
	M = "@m",
	EL = {
		fuego = {
			n = "Fuego",
			ic = "🔥",
			c = "#ff4d2e",
			sk = "Puño Ígneo",
			d = "Proyectil de fuego. Daño ×2.4",
			cd = 4,
			cost = 30,
			x = 2.4
		},
		agua = {
			n = "Agua",
			ic = "💧",
			c = "#2fb8ff",
			sk = "Marea Viva",
			d = "Cura 30% y empuja a todos",
			cd = 9,
			cost = 40,
			x = 1
		},
		rayo = {
			n = "Rayo",
			ic = "⚡",
			c = "#ffd23a",
			sk = "Destello",
			d = "Embestida que atraviesa. Daño ×1.8",
			cd = 3.5,
			cost = 25,
			x = 1.8
		},
		tierra = {
			n = "Tierra",
			ic = "⛰️",
			c = "#d08a3c",
			sk = "Muralla",
			d = "Escudo −60% daño 4 s + temblor ×1.3",
			cd = 9,
			cost = 40,
			x = 1.3
		},
		viento = {
			n = "Viento",
			ic = "🌀",
			c = "#6dffd0",
			sk = "Ciclón",
			d = "Torbellino en área ×1.6 que atrae",
			cd = 6,
			cost = 35,
			x = 1.6
		},
		sombra = {
			n = "Sombra",
			ic = "🌑",
			c = "#a42cff",
			sk = "Eclipse",
			d = "Golpe ×2.2 que roba 50% como vida",
			cd = 6,
			cost = 35,
			x = 2.2,
			lock = "act2"
		},
		luz = {
			n = "Luz",
			ic = "✨",
			c = "#fff1a8",
			sk = "Aurora",
			d = "Estallido ×2.2 en área y cura 15%",
			cd = 10,
			cost = 50,
			x = 2.2,
			lock = "act3"
		}
	},
	ELK5 = {"fuego", "agua", "rayo", "tierra", "viento"},
	TIERS = {{
			n = "Bronce",
			m = 1,
			c = "#c87f4a"
		}, {
			n = "Plata",
			m = 1.4,
			c = "#d6dee9"
		}, {
			n = "Oro",
			m = 2,
			c = "#ffc23a"
		}, {
			n = "Mítico",
			m = 3,
			c = "#ff2fb3"
		}, {
			n = "Origen",
			m = 4.5,
			c = "#ffffff"
		}},
	RANKS = {{0, "Novato"}, {60, "Aprendiz"}, {300, "Luchador"}, {1500, "Guerrero"}, {8000, "Élite"}, {40000, "Maestro"}, {200000, "Campeón"}, {1000000, "Leyenda"}},
	ORIG = {
		discipulo = {
			n = "Discípulo",
			ic = "🥋",
			z = "dojo",
			m = "ren",
			st = {
				fue = 6,
				tec = 5,
				esp = 4
			},
			oro = 20,
			d = "Creciste en el Dojo de la Cumbre. Tu fuerza nace de la disciplina."
		},
		mercader = {
			n = "Mercader",
			ic = "⚒️",
			z = "forja",
			m = "tobias",
			st = {
				fue = 4,
				tec = 5,
				esp = 6
			},
			oro = 60,
			d = "Creciste entre yunques y monedas. Sabes que la magia también se trabaja."
		},
		superviviente = {
			n = "Superviviente",
			ic = "🗡️",
			z = "tierras",
			m = "kira",
			st = {
				fue = 6,
				tec = 6,
				esp = 3
			},
			oro = 10,
			d = "Creciste en las Tierras Rotas. Nadie te regaló nada."
		}
	},
	NPC = {
		ren = {
			n = "Maestra Ren",
			c = "#e0262f"
		},
		tobias = {
			n = "Don Tobías",
			c = "#f0b429"
		},
		kira = {
			n = "Kira",
			c = "#2dffb3"
		},
		pip = {
			n = "Pip",
			c = "#39c8ff"
		},
		heraldo = {
			n = "El Heraldo",
			c = "#d6dee9"
		},
		vant = {
			n = "Vant, el Anfitrión",
			c = "#a42cff"
		},
		dax = {
			n = "Dax",
			c = "#ff2fb3"
		},
		nima = {
			n = "Oráculo Nima",
			c = "#fff1a8"
		},
		sol = {
			n = "Capitana Sol",
			c = "#f0b429"
		},
		elio = {
			n = "Guardabosques Elio",
			c = "#2dffb3"
		},
		rosa = {
			n = "Abuela Rosa",
			c = "#ff8fb8"
		},
		nadie = {
			n = "El Sin Nombre",
			c = "#d6dee9"
		},
		nar = {
			n = "Narración",
			c = "#f0b429"
		}
	},
	ZONES = {
		plaza = {
			n = "Plaza Ágora",
			k = "Social · Paz"
		},
		dojo = {
			n = "Dojo de la Cumbre",
			k = "Entrenamiento"
		},
		forja = {
			n = "Ciudad Forja",
			k = "Tycoon · Paz"
		},
		tierras = {
			n = "Tierras Rotas",
			k = "Farmeo · Peligro"
		},
		coliseo = {
			n = "Coliseo del Eclipse",
			k = "Torneo Mundial"
		},
		bosque = {
			n = "Bosque de la Niebla",
			k = "Terror · Supervivencia"
		},
		huertos = {
			n = "Huertos del Valle",
			k = "Tycoon · Granja"
		},
		villa = {
			n = "Villa Serena",
			k = "Roleplay · Hogar"
		}
	},
	FOES = {
		eco = {
			n = "Eco",
			hp = 0.35,
			dm = 0.45,
			sp = 70,
			x = 1,
			o = 2,
			ch = 0.08,
			r = 13,
			rng = 34,
			wind = 0.5,
			cd = 1.3
		},
		lobo = {
			n = "Lobo de Ceniza",
			hp = 0.6,
			dm = 0.55,
			sp = 125,
			x = 1.8,
			o = 4,
			ch = 0.12,
			r = 15,
			rng = 36,
			wind = 0.4,
			cd = 1.1
		},
		bandido = {
			n = "Bandido",
			hp = 1,
			dm = 0.75,
			sp = 95,
			x = 3,
			o = 9,
			ch = 0.18,
			r = 14,
			rng = 40,
			wind = 0.45,
			cd = 1.2
		},
		golem = {
			n = "Gólem de Obsidiana",
			hp = 7,
			dm = 1.5,
			sp = 55,
			x = 22,
			o = 80,
			ch = 1,
			chn = 6,
			r = 30,
			rng = 74,
			wind = 0.9,
			cd = 2.4,
			boss = 1,
			aoe = 1
		},
		reyeco = {
			n = "Rey Eco",
			hp = 5,
			dm = 1.1,
			sp = 60,
			x = 12,
			o = 40,
			ch = 1,
			chn = 3,
			r = 24,
			rng = 62,
			wind = 0.75,
			cd = 2,
			boss = 1,
			aoe = 1
		},
		alfa = {
			n = "Alfa de Ceniza",
			hp = 5.5,
			dm = 1.3,
			sp = 150,
			x = 16,
			o = 60,
			ch = 1,
			chn = 4,
			r = 22,
			rng = 230,
			wind = 0.6,
			cd = 1.8,
			boss = 1
		},
		rival = {
			n = "Rival",
			hp = 1.4,
			dm = 0.85,
			sp = 140,
			x = 5,
			o = 15,
			ch = 0.3,
			r = 14,
			rng = 44,
			wind = 0.35,
			cd = 0.9,
			pvp = 1
		},
		duelo = {
			n = "Duelista",
			hp = 3,
			dm = 1.3,
			sp = 150,
			x = 0,
			o = 0,
			ch = 0,
			r = 14,
			rng = 46,
			wind = 0.3,
			cd = 0.55,
			pvp = 1
		},
		vant = {
			n = "Vant",
			hp = 6,
			dm = 1.1,
			sp = 150,
			x = 0,
			o = 0,
			ch = 0,
			r = 16,
			rng = 50,
			wind = 0.36,
			cd = 0.6,
			pvp = 1,
			boss = 1
		},
		sombra = {
			n = "Sombra Cazadora",
			hp = 0.5,
			dm = 0,
			sp = 85,
			x = 0,
			o = 0,
			ch = 0,
			r = 14,
			rng = 26,
			wind = 0,
			cd = 1
		}
	},
	RINGS = {{
			min = 15,
			f = 0.45,
			rec = 0
		}, {
			min = 120,
			f = 0.8,
			rec = 100
		}, {
			min = 450,
			f = 1.15,
			rec = 400
		}},
	BLD = {{
			id = "pan",
			n = "Puesto de Pan",
			ic = "🥖",
			b = 0.5,
			c = 15,
			i = 0
		}, {
			id = "herr",
			n = "Herrería",
			ic = "⚒️",
			b = 2,
			c = 110,
			i = 1
		}, {
			id = "runa",
			n = "Taller de Runas",
			ic = "🔮",
			b = 8,
			c = 700,
			i = 2
		}, {
			id = "merc",
			n = "Mercado",
			ic = "🏪",
			b = 30,
			c = 4200,
			i = 3
		}, {
			id = "banco",
			n = "Banco Arcano",
			ic = "🏦",
			b = 110,
			c = 26000,
			i = 4
		}, {
			id = "acad",
			n = "Academia",
			ic = "🎓",
			b = 420,
			c = 160000,
			i = 5
		}},
	ACT = {
		saco = {
			st = "fue",
			k = 1,
			en = 0.8
		},
		kata = {
			st = "tec",
			k = 4.5,
			en = 2
		},
		medita = {
			st = "esp",
			k = 28,
			en = -12
		}
	},
	GEAR = {
		fue = "Saco de Arena Pesado",
		tec = "Postes de Kata Rúnicos",
		esp = "Cascada Serena"
	},
	SHOP = {{
			id = "plata",
			n = "Brazalete de Plata",
			g = 150,
			d = "Poder ×1.4 permanente del elemento que elijas. Nunca se pierde en el torneo."
		}, {
			id = "oro",
			n = "Brazalete de Oro",
			g = 400,
			d = "Poder ×2 permanente. Nunca se pierde en el torneo."
		}, {
			id = "aura",
			n = "Aura de Tinta",
			g = 40,
			d = "Cosmético: trazos de cómic al moverte."
		}, {
			id = "capa",
			n = "Capa del Eclipse",
			g = 60,
			d = "Cosmético: capa ondeante."
		}, {
			id = "caja",
			n = "Caja fuerte +1 h",
			g = 30,
			d = "Tu negocio guarda 1 hora más de ganancias mientras no juegas."
		}},
	TOUR = {
		req = 120,
		nightT = 75,
		cut = 32,
		firstCap = 25,
		legado = 0.25,
		duelHp = 3,
		cercoT = 60,
		cut2 = 16
	},
	LOOK = {
		skin = {"#f5d0a9", "#e0ac69", "#c68642", "#8d5524", "#ffdbac", "#a0e0ff"},
		shirt = {"#e0262f", "#f0b429", "#0f5c66", "#39c8ff", "#a42cff", "#2dffb3", "#f2e8d5", "#1b1b22"},
		hair = {"#1b1b22", "#5a3825", "#f0b429", "#e0262f", "#f2e8d5", "#a42cff"}
	},
	CHAT = {"¡Hola! 👋", "¿Vamos al torneo?", "GG", "¿Me enseñas a forjar?", "¡Al Dojo!", "Cuidado con los Ecos", "Gracias 💛", "¡Qué combo!", "¿Amigos?", "Tú puedes 💪"},
	BOTCHAT = {
		plaza = {"¿alguien al torneo?", "hola :D", "mi brazalete es de plata!!", "Pip sabe todo xd", "quién vende pan", "gg ayer en el coliseo", "busco amigos 👋"},
		dojo = {"respira... 🧘", "100 golpes más", "la maestra Ren da miedo jaja", "combo x20!!", "mis katas mejoran"},
		forja = {"ya tengo banco 🏦", "compren pan 🥖", "el yunque da oro si lo golpeas", "subí la herrería a 25"},
		tierras = {"cuidado lobos", "ayuda en el anillo 2", "el gólem me tumbó 😭", "farmeando chispas", "alguien pvp?"},
		coliseo = {"me da miedo la Noche", "quedé puesto 12!", "no mires a las sombras... o sí?", "el Anfitrión es raro"}
	},
	REPLY = {"¡hola!", "jaja sí", "vamos!!", "gracias :)", "gg", "de una", "tú también 💪", "amigos ✋"},
	STORY = {{
			id = "p0",
			act = 1,
			t = "Despertar",
			o = {
				k = "talk",
				who = "@m"
			},
			r = {
				oro = 20
			},
			d = {
				discipulo = {{"ren", "Llegas tarde, pero llegas. Eso ya dice algo de ti."}, {"ren", "Ese brazalete en tu muñeca no es un adorno. Responde a lo que entrenas, no a lo que deseas."}, {"ren", "Golpea el saco treinta veces. Con ritmo, no con rabia."}},
				mercader = {{"tobias", "¡Por fin llegas! Aquí no importa de dónde vienes: importa lo que construyes."}, {"tobias", "En Ánima el poder es magia. Y la magia que no da de comer es puro ruido."}, {"tobias", "Construye tu primer Puesto de Pan en la mesa del Tycoon. Un negocio pequeño alimenta sueños grandes."}},
				superviviente = {{"kira", "Shh. Agáchate. En las Tierras Rotas el ruido atrae Ecos."}, {"kira", "Tu brazalete brilla poco. Eso cambia peleando… y sobreviviendo."}, {"kira", "Derrota tres Ecos. Si te tumban, te levantas. Así se aprende aquí."}}
			}
		}, {
			id = "p1",
			act = 1,
			t = "Primer paso",
			r = {
				oro = 40,
				gemas = 5
			},
			o = {
				discipulo = {
					k = "train",
					st = "fue",
					n = 30
				},
				mercader = {
					k = "build",
					n = 1
				},
				superviviente = {
					k = "kill",
					type = "eco",
					n = 3
				}
			},
			h = {
				discipulo = "Golpea el saco 30 veces (Dojo)",
				mercader = "Compra 1 edificio en la mesa del Tycoon (Forja)",
				superviviente = "Derrota 3 Ecos (Tierras Rotas)"
			}
		}, {
			id = "p2",
			act = 1,
			t = "La Plaza Ágora",
			o = {
				k = "talk",
				who = "pip"
			},
			r = {
				gemas = 5
			},
			h = "Ve a la Plaza Ágora y habla con Pip",
			i = {{"nar", "Todos los caminos de Ánima se cruzan en la Plaza Ágora. Busca el portal."}},
			d = {{"pip", "¡Hola! Soy Pip, guía de la Plaza. Bueno, no oficial… pero conozco todo."}, {"pip", "Hay tres sendas para crecer: el Dojo entrena tu cuerpo, la Ciudad Forja convierte magia en oro, y en las Tierras Rotas… se pelea."}, {"pip", "Al norte está el Coliseo del Eclipse. Todos sueñan con su torneo. Yo prefiero mirarlo de lejos."}, {"pip", "Toma, mi amuleto de la suerte: en tu primer torneo no perderás más del 25% de tu poder. ¡No le digas a nadie!"}}
		}, {
			id = "a1",
			act = 1,
			t = "Tres sendas",
			o = {
				k = "power",
				n = 60
			},
			r = {
				oro = 80
			},
			h = "Alcanza 60 de Poder (rango Aprendiz)",
			i = {{"pip", "Entrena, pelea o invierte: cualquiera suma. Yo probé las tres y en las tres me caí."}}
		}, {
			id = "a2",
			act = 1,
			t = "Respira",
			o = {
				k = "train",
				st = "esp",
				n = 3
			},
			r = {
				gemas = 5
			},
			h = "Completa 3 respiraciones en la Cascada (Dojo)",
			i = {{"ren", "El poder sin calma se desborda. Ven a la cascada y respira conmigo."}, {"ren", "Inhala cuatro segundos. Exhala cuatro. Sirve también cuando el miedo no es de una sombra."}}
		}, {
			id = "a3",
			act = 1,
			t = "Oro con propósito",
			o = {
				k = "oro",
				n = 300
			},
			r = {
				gemas = 5
			},
			h = "Gana 300 de oro",
			i = {{"tobias", "Tu Espíritu hace que tus negocios produzcan más. Magia tangible, ¿ves? Gana 300 de oro."}}
		}, {
			id = "a4",
			act = 1,
			t = "Ecos en el polvo",
			o = {
				k = "kill",
				n = 10
			},
			r = {
				oro = 100,
				gemas = 5
			},
			h = "Derrota 10 enemigos en las Tierras Rotas",
			i = {{"kira", "Los Ecos son restos de poder sin dueño. Limpia diez y vuelve con vida."}}
		}, {
			id = "a5",
			act = 1,
			t = "La invitación",
			o = {
				k = "talk",
				who = "heraldo"
			},
			r = {
				gemas = 10
			},
			h = "Visita el Coliseo y habla con el Heraldo",
			d = {{"heraldo", "¡Bienvenida, bienvenido, al Coliseo del Eclipse!"}, {"vant", "Cien entran. Uno gana. Todos aprenden lo que valen."}, {"vant", "No temas perder. El poder que pierdas… encontrará un buen hogar."}, {"heraldo", "Para inscribirte necesitas 120 de Poder. El valor no lo medimos: se nota solo."}}
		}, {
			id = "a6",
			act = 1,
			t = "Listo para el Eclipse",
			o = {
				k = "power",
				n = 120
			},
			r = {
				oro = 150
			},
			h = "Alcanza 120 de Poder"
		}, {
			id = "a7",
			act = 1,
			t = "El Torneo Mundial",
			o = {
				k = "tourney",
				r = 100
			},
			r = {
				gemas = 15
			},
			h = "Participa en el Torneo Mundial (Coliseo)",
			i = {{"heraldo", "Las inscripciones están abiertas. La primera prueba es la Noche: sobrevive a las sombras."}},
			e = {{"vant", "Interesante. Volverás. Todos vuelven."}, {"nar", "FIN DEL ACTO I · LA CHISPA"}}
		}, {
			id = "b1",
			act = 2,
			t = "Un rival roto",
			o = {
				k = "talk",
				who = "dax"
			},
			r = {
				gemas = 5
			},
			h = "Busca a Dax en las Tierras Rotas",
			i = {{"nar", "ACTO II · LA SOMBRA DEL TORNEO"}, {"kira", "Hay alguien nuevo cerca del portal de las Tierras. Dicen que fue del Top 10."}},
			d = {{"dax", "¿Qué miras? Hace un mes yo estaba en el Top 10."}, {"dax", "Quedé en el puesto 97. Perdí casi todo. Dicen que el poder perdido se esfuma."}, {"dax", "Mentira. Lo vi: un hilo de luz salió de mí y voló hacia el palco del Anfitrión."}}
		}, {
			id = "b2",
			act = 2,
			t = "El gólem que no duerme",
			o = {
				k = "kill",
				type = "golem",
				n = 1
			},
			r = {
				chispas = 10,
				gemas = 10
			},
			h = "Derrota al Gólem de Obsidiana (anillo 3)",
			i = {{"kira", "Si Dax tiene razón, el Gólem del fondo guarda restos de ese poder. Ve con cuidado: recomiendo 400 de Poder."}}
		}, {
			id = "b3",
			act = 2,
			t = "Un fragmento",
			o = {
				k = "talk",
				who = "@m"
			},
			r = {
				oro = 500
			},
			h = "Lleva el fragmento a tu mentor",
			d = {
				discipulo = {{"ren", "Un fragmento del Brazalete del Origen. Mi maestra me habló de él: hace siglos repartió el poder entre todos."}, {"ren", "Si alguien junta los fragmentos con la fuerza de cien derrotas por torneo, tendrá la de todos."}, {"ren", "Entrena con calma. Quien pega con miedo pega dos veces y no acierta ninguna."}},
				mercader = {{"tobias", "Déjame verlo a la luz… Es del Brazalete del Origen. El que repartía el poder cuando nadie cobraba por eso."}, {"tobias", "Haz la cuenta: cien derrotas por torneo, un torneo tras otro. Alguien lleva años llenando una bodega que no es suya."}, {"tobias", "Guarda fuerzas, que esa cuenta la vamos a cobrar completa. Y a cada quien se le devuelve lo suyo."}},
				superviviente = {{"kira", "Baja la voz. Eso es del Brazalete del Origen, el que repartía el poder entre todos."}, {"kira", "Cien caen en cada torneo. El que recoge lo que sueltan no es un anfitrión: es un cazador."}, {"kira", "Pega fuerte. Y cuando caiga uno, no pases de largo."}}
			}
		}, {
			id = "b4",
			act = 2,
			t = "Forja tu voluntad",
			o = {
				k = "forge",
				t = 1
			},
			r = {
				gemas = 10
			},
			h = "Consigue un brazalete de Plata o mejor (Forja)",
			i = {{"tobias", "Un brazalete de Plata multiplica tu poder y nunca se pierde. Forjarlo cuesta oro y chispas."}}
		}, {
			id = "b5",
			act = 2,
			t = "Guerrero",
			o = {
				k = "power",
				n = 1500
			},
			r = {
				oro = 2000
			},
			h = "Alcanza 1.500 de Poder (rango Guerrero)"
		}, {
			id = "b6",
			act = 2,
			t = "Sobrevivir a la Noche",
			o = {
				k = "tourney",
				r = 32
			},
			r = {
				gemas = 20
			},
			u = "act2",
			h = "Queda entre los 32 mejores del torneo",
			e = {{"vant", "Sobreviviste a mis sombras. ¿Sabes de dónde salen? De ustedes."}, {"nar", "Desbloqueado: elemento SOMBRA en la Forja."}, {"nar", "FIN DEL ACTO II"}}
		}, {
			id = "c1",
			act = 3,
			t = "La oráculo",
			o = {
				k = "talk",
				who = "nima"
			},
			r = {
				gemas = 10
			},
			h = "Habla con el Oráculo Nima (Plaza)",
			i = {{"nar", "ACTO III · EL BRAZALETE DEL ORIGEN"}},
			d = {{"nima", "Te contaré de Vant. Nació sin brazalete, en un mundo donde el poder lo era todo."}, {"nima", "Se rieron de él. Juró que nunca más sería “el que no vale nada”."}, {"nima", "Le quitó el torneo a su primer dueño y lo hizo suyo. De ese dueño nadie recuerda ni el nombre."}, {"nima", "Vant tiene el poder de miles y todavía mira la grada, a ver quién se ríe."}}
		}, {
			id = "c2",
			act = 3,
			t = "Una mano",
			o = {
				k = "give",
				who = "dax",
				oro = 500
			},
			r = {
				gemas = 15
			},
			h = "Ayuda a Dax con 500 de oro (Tierras Rotas)",
			d = {{"dax", "Quinientos de oro. ¿Y qué quieres a cambio? …¿Nada? Eso me asusta más."}, {"dax", "Voy a reconstruir mi taller. Esta vez para enseñar, no para presumir."}}
		}, {
			id = "c3",
			act = 3,
			t = "Élite",
			o = {
				k = "power",
				n = 8000
			},
			r = {
				oro = 20000
			},
			h = "Alcanza 8.000 de Poder (rango Élite)"
		}, {
			id = "c4",
			act = 3,
			t = "Los diez mejores",
			o = {
				k = "tourney",
				r = 10
			},
			r = {
				gemas = 25
			},
			u = "act3",
			h = "Queda en el Top 10 del torneo",
			e = {{"nar", "Desbloqueado: elemento LUZ en la Forja."}, {"vant", "Diez. La próxima vez que llegues hasta aquí, sube a mi palco. Arriba no cabe nadie más."}}
		}, {
			id = "c5",
			act = 3,
			t = "El campeón del Eclipse",
			o = {
				k = "boss",
				who = "vant"
			},
			r = {
				gemas = 50
			},
			h = "Llega al Top 10 del torneo y vence a Vant en duelo",
			e = {{"vant", "¿Cómo…? Tenía el poder de miles…"}, {"vant", "Tómalo. Toma el Brazalete del Origen. Ahora tú decides quién vale."}}
		}, {
			id = "c6",
			act = 3,
			t = "La decisión",
			o = {
				k = "choice"
			},
			r = {
				gemas = 30
			},
			h = "Decide qué hacer con el Brazalete del Origen"
		}, {
			id = "d1",
			act = 4,
			t = "Luces sin dueño",
			o = {
				k = "talk",
				who = "nima"
			},
			r = {
				gemas = 10
			},
			h = "Habla con el Oráculo Nima (Plaza)",
			i = {{"nar", "ACTO IV · LAS LUCES SIN DUEÑO"}, {"nar", "Semanas después, algo extraño ocurre en Ánima: de noche, pequeñas luces flotan sin rumbo."}},
			d = {
				compartir = {{"nima", "Rompiste el Brazalete y el poder volvió a la gente… pero no todo encontró su camino."}, {"nima", "Los frascos del palco guardaban luces de personas que ya no viven en Ánima. Esas luces no tienen a dónde volver."}},
				corona = {{"nima", "Llevas el Brazalete del Origen. ¿Sientes su peso? Son miles de luces ajenas."}, {"nima", "Algunas ya no tienen dueño a quien volver. Vagan. Y si nadie las cuida, se vuelven Ecos."}}
			}
		}, {
			id = "d2",
			act = 4,
			t = "El palco vacío",
			o = {
				k = "talk",
				who = "vant"
			},
			r = {
				gemas = 10
			},
			h = "Busca a Vant en el Coliseo",
			d = {
				compartir = {{"vant", "Viniste. Pensé que nadie volvería a hablarme."}, {"vant", "Cada luz de esos frascos tenía un nombre. Me los sé todos. Los repito de noche."}, {"vant", "No me perdones. Sostén este frasco, que me tiemblan las manos."}},
				corona = {{"vant", "Anfitrión. Suena raro decírselo a otra persona."}, {"vant", "Dejé frascos llenos en el palco que ahora es tuyo. Cada luz tiene un nombre y me los sé todos."}, {"vant", "Tú tienes las llaves y yo tengo la lista. Ábreme la puerta una noche. Solo una."}}
			}
		}, {
			id = "d3",
			act = 4,
			t = "Reyes de lo perdido",
			o = {
				k = "kill",
				type = "reyeco",
				n = 2
			},
			r = {
				chispas = 15
			},
			h = "Libera a 2 Reyes Eco (Tierras Rotas, anillo 1)",
			i = {{"kira", "Los Reyes Eco son luces que se cansaron de buscar. Liberarlos no es destruirlos: es dejarlos descansar."}}
		}, {
			id = "d4",
			act = 4,
			t = "Luces en el agua",
			o = {
				k = "fish",
				n = 5
			},
			r = {
				oro = 3000,
				gemas = 10
			},
			h = "Pesca 5 peces en la fuente de la Plaza",
			i = {{"nima", "Las luces más tímidas se esconden en el agua. Pescarlas con paciencia las calma."}, {"pip", "¡Yo te enseño a pescar! Lanza, espera la picada y no tires demasiado fuerte."}}
		}, {
			id = "d5",
			act = 4,
			t = "Lo que no se olvida",
			o = {
				k = "talk",
				who = "@m"
			},
			r = {
				gemas = 10
			},
			h = "Habla con tu mentor sobre el perdón",
			d = {
				discipulo = {{"ren", "¿A Vant? Olvidar, no he olvidado. Igual hoy le guardé un plato."}, {"ren", "Un golpe se para dos veces: con el brazo y después con la cabeza. La segunda cuesta más."}, {"ren", "No te pido que lo quieras. Te pido que no termines pareciéndote a lo que te hizo."}},
				mercader = {{"tobias", "Hay deudas que no se cobran porque el que debe ya no tiene con qué."}, {"tobias", "A Vant le anoté la suya. Al lado escribí: «paga con trabajo». Empezó ayer, barriendo."}, {"tobias", "Perdonar no es romper la cuenta. Es dejar que la pague."}},
				superviviente = {{"kira", "Ese torneo se llevó a tres amigos míos. No me pidas que sonría."}, {"kira", "Pero anoche vi a Vant en las Tierras, soltando luces de una en una. Sin nadie. Con miedo."}, {"kira", "No lo perdoné. Le presté mi linterna. Creo que se empieza por ahí."}}
			}
		}, {
			id = "d6",
			act = 4,
			t = "Maestría",
			o = {
				k = "power",
				n = 40000
			},
			r = {
				oro = 50000
			},
			h = "Alcanza 40.000 de Poder (rango Maestro)"
		}, {
			id = "d7",
			act = 4,
			t = "El Festival del Origen",
			o = {
				k = "tourney",
				r = 16
			},
			r = {
				gemas = 40
			},
			h = "Queda entre los 16 mejores del torneo (Festival del Origen)",
			i = {
				compartir = {{"heraldo", "Este año el torneo lo organiza el pueblo. Se llama Festival del Origen. Y el palco… está abierto para todos."}},
				corona = {{"heraldo", "El pueblo pidió un torneo sin palco. Lo llaman Festival del Origen. Quieren ver si su nuevo Anfitrión lo prohíbe."}, {"pip", "No lo vas a prohibir… ¿verdad? Ya colgamos las guirnaldas."}}
			}
		}, {
			id = "d8",
			act = 4,
			t = "Un nombre nuevo",
			o = {
				k = "talk",
				who = "vant"
			},
			r = {
				gemas = 50
			},
			h = "Habla con Vant después del Festival",
			d = {
				compartir = {{"vant", "Te vi pelear. No le quitaste nada a nadie. No sabía que se podía."}, {"vant", "Devolví la última luz esta mañana. Era de una niña que me sonrió una vez, cuando nadie lo hacía."}, {"vant", "Ya no quiero que me llamen Anfitrión. Llámame Vant. Solo Vant."}, {"nar", "FIN DEL ACTO IV · Esa noche, en el Códice, una letra empezó a borrarse."}},
				corona = {{"vant", "Te vi en la arena, con la gente. La silla del Anfitrión se quedó vacía todo el día."}, {"vant", "Con tus llaves devolví la última luz esta mañana. Era de una niña que me sonrió una vez, cuando nadie lo hacía."}, {"vant", "El Brazalete pesa, ¿verdad? El día que quieras soltarlo, yo te ayudo a cargarlo. Llámame Vant. Solo Vant."}, {"nar", "FIN DEL ACTO IV · Esa noche, en el Códice, una letra empezó a borrarse."}}
			}
		}, {
			id = "e1",
			act = 5,
			t = "La página que falta",
			o = {
				k = "talk",
				who = "nima"
			},
			r = {
				gemas = 10
			},
			h = "Habla con el Oráculo Nima (Plaza)",
			i = {{"nar", "ACTO V · LA CENTÉSIMA PÁGINA"}, {"pip", "Oye… ¿cómo me decían de pequeño? Lo tenía en la punta de la lengua. Y ya no está."}},
			d = {{"nima", "Al Códice le falta una página. No la arrancaron: se fue borrando sola."}, {"nima", "Lo que estaba escrito ahí, la gente lo olvida. Hoy fue un apodo. Mañana puede ser un nombre."}, {"nima", "Un poder se puede devolver. Una historia que nadie recuerda, no. Hay que volver a contarla."}}
		}, {
			id = "e2",
			act = 5,
			t = "Voces que se apagan",
			o = {
				k = "cron",
				n = 2
			},
			r = {
				gemas = 15,
				chispas = 10
			},
			h = "Termina 2 Crónicas de Ánima",
			i = {{"nima", "Vive historias nuevas y escríbelas en tus Anales. Cada una es una luz contra el olvido."}},
			e = {{"pip", "¡Pulga! ¡Me decían Pulga! Acabo de acordarme. Lo escribiste tú y volvió."}}
		}, {
			id = "e3",
			act = 5,
			t = "El Eco que dice tu nombre",
			o = {
				k = "chest",
				n = 3
			},
			r = {
				gemas = 15,
				chispas = 10
			},
			h = "Saca 3 cofres del Bosque de la Niebla",
			i = {{"elio", "En la niebla hay un Eco distinto. No ataca. Solo repite un nombre: el tuyo."}, {"elio", "Busca los cofres viejos. Dicen que guardan páginas en blanco."}},
			e = {{"nadie", "…tú… todavía… te acuerdas… de mí…"}, {"nar", "El Eco se deshace en papel. En tu mano queda una página vacía. Está tibia."}}
		}, {
			id = "e4",
			act = 5,
			t = "Un taller lleno",
			o = {
				k = "talk",
				who = "dax"
			},
			r = {
				oro = 80000
			},
			h = "Visita a Dax en las Tierras Rotas",
			d = {{"dax", "Mira esto: doce aprendices. Y yo que pensaba que nadie iba a venir."}, {"dax", "Ayer uno olvidó cómo se llamaba su abuela. Lloró sin saber por qué."}, {"dax", "Hay algo comiéndose las historias. Y Vant sabe quién es: se le nota en la cara."}}
		}, {
			id = "e5",
			act = 5,
			t = "El peso de una historia",
			o = {
				k = "nivel",
				n = 40
			},
			r = {
				gemas = 30
			},
			h = "Alcanza el nivel 40 de tu Ruta",
			i = {{"@m", "Para enfrentar al olvido hace falta una vida difícil de olvidar. Sigue escribiendo la tuya."}}
		}, {
			id = "e6",
			act = 5,
			t = "El primer Anfitrión",
			o = {
				k = "talk",
				who = "vant"
			},
			r = {
				gemas = 20
			},
			h = "Pregúntale a Vant quién hubo antes que él (Coliseo)",
			d = {{"vant", "Antes de mí hubo otro Anfitrión. El primero. Tenía tanto miedo de perder que borró su propio nombre."}, {"vant", "Pensó: «si nadie sabe quién soy, nadie puede quitarme nada». Y funcionó. Lo perdió todo él solo."}, {"vant", "Yo robé poder para que me miraran. Él roba historias para que nadie exista más que él. Le decimos el Sin Nombre."}, {"vant", "Vendrá a la final del torneo. Siempre viene. Nadie se acuerda después."}}
		}, {
			id = "e7",
			act = 5,
			t = "El Sin Nombre",
			o = {
				k = "boss",
				who = "nadie"
			},
			r = {
				gemas = 60,
				chispas = 40
			},
			h = "Llega al Top 10 del torneo y enfrenta al Sin Nombre",
			e = {{"nadie", "No… no puedes ganarme. Nadie puede ganarle a nadie."}, {"nar", "Le tiendes la página vacía. Él la mira mucho rato. Le tiemblan las manos."}, {"nadie", "¿Y si no me acuerdo de cómo me llamaba?"}, {"nar", "Entonces empieza por lo que hiciste hoy. Los nombres vienen después."}}
		}, {
			id = "e8",
			act = 5,
			t = "La centésima página",
			o = {
				k = "cron",
				n = 1
			},
			r = {
				gemas = 100
			},
			h = "Termina 1 Crónica más: será la centésima página",
			i = {{"nima", "La página volvió al Códice, pero sigue en blanco. No la escribe quien más puede: la escribe quien vivió algo más y vuelve a contarlo."}},
			e = {{"nima", "Queda escrito. Escucha… ¿Los oyes? Están contando tu historia en la Plaza."}, {"nadie", "Hoy ayudé a un niño a cargar agua. Creo que… me llamo Aurel."}, {"nar", "FIN DEL ACTO V · Un Códice nunca se termina. Se presta."}}
		}, {
			id = "ep",
			act = 6,
			t = "Epílogo: Ánima libre",
			o = {
				k = "none"
			},
			r = {},
			h = "Juego libre: sigue mejorando, el torneo continúa"
		}},
	SIDE = {{
			id = "gato",
			who = "pip",
			t = "El gato de Pip",
			req = "a1",
			o = {
				k = "find",
				id = "gato",
				n = 1
			},
			r = {
				gemas = 10
			},
			h = "Busca a Bigotes en la Plaza (escucha los maullidos)",
			d = {{"pip", "¿Has visto a Bigotes? Es mi gato. Se escapó cuando sonaron las trompetas del Coliseo…"}, {"pip", "Le dan miedo los ruidos fuertes. Igual que a mí, la verdad."}},
			e = {{"pip", "¡BIGOTES! Gracias, gracias…"}, {"pip", "¿Sabes? A veces pienso que sin poder no sirvo para nada."}, {"pip", "Pero tú volviste con él. Eso no lo hace un brazalete. Lo hace una buena persona."}}
		}, {
			id = "disciplina",
			who = "ren",
			t = "Disciplina",
			req = "a2",
			o = {
				k = "perf",
				st = "tec",
				n = 10
			},
			r = {
				oro = 300,
				gemas = 5
			},
			h = "Logra 10 katas PERFECTAS (Dojo)",
			d = {{"ren", "La fuerza se gana en un día. La técnica, en mil. Haz diez katas perfectas."}, {"ren", "Si fallas, respira y vuelve a empezar. Nadie te apura."}},
			e = {{"ren", "Bien. ¿Notas que la paciencia también es un poder?"}}
		}, {
			id = "pedido",
			who = "tobias",
			t = "Pedido urgente",
			req = "a3",
			o = {
				k = "anvil",
				n = 40
			},
			r = {
				oro = 500,
				gemas = 5
			},
			h = "Golpea el yunque 40 veces (Forja)",
			d = {{"tobias", "¡Un pedido de herraduras para la Plaza y mi ayudante se fue al torneo!"}, {"tobias", "Cuarenta martillazos. Trabajo honesto, paga honesta."}},
			e = {{"tobias", "¡Perfecto! El oro que se gana trabajando pesa distinto en el bolsillo."}}
		}, {
			id = "patrulla",
			who = "kira",
			t = "Patrulla del anillo 2",
			req = "a4",
			o = {
				k = "kill",
				type = "lobo",
				n = 8
			},
			r = {
				chispas = 8,
				gemas = 5
			},
			h = "Derrota 8 Lobos de Ceniza (Tierras Rotas)",
			d = {{"kira", "Los lobos se están acercando a la Plaza. Si llegan, los niños no podrán jugar afuera."}, {"kira", "Ocho lobos. Ve con amigos si puedes: en grupo es más fácil."}},
			e = {{"kira", "Buen trabajo. Proteger a otros: para eso sirve la fuerza."}}
		}, {
			id = "leyendas",
			who = "heraldo",
			t = "Leyendas del Coliseo",
			req = "b1",
			o = {
				k = "tourney",
				r = 50,
				n = 1
			},
			r = {
				gemas = 10
			},
			h = "Queda en el Top 50 de un torneo",
			d = {{"heraldo", "Psst… ¿Sabías que ningún campeón antiguo volvió a pelear? Ni uno."}, {"heraldo", "Dicen que suben al palco del Anfitrión… y bajan distintos. Queda entre los 50 mejores y te cuento más."}},
			e = {{"heraldo", "Te lo cuento: bajan sin brillo en los ojos. Como si les faltara algo."}, {"heraldo", "Yo solo anuncio los combates. Pero no me gusta lo que veo."}}
		}, {
			id = "herramientas",
			who = "dax",
			t = "Herramientas para Dax",
			req = "c3",
			o = {
				k = "giveCh",
				n = 15
			},
			r = {
				gemas = 15
			},
			h = "Lleva 15 chispas a Dax (Tierras Rotas)",
			d = {{"dax", "El taller ya tiene techo. Me faltan chispas para la fragua de los aprendices."}, {"dax", "Quince chispas. Sé que cuestan… por eso te lo pido con respeto."}},
			e = {{"dax", "Mira: tres chicos aprendiendo a forjar. Hace un mes yo solo pensaba en mí."}}
		}, {
			id = "espejo",
			who = "nima",
			t = "El espejo del agua",
			req = "c1",
			o = {
				k = "perf",
				st = "esp",
				n = 5
			},
			r = {
				gemas = 15
			},
			title = "Alma Serena",
			h = "Logra 5 respiraciones PERFECTAS (Dojo)",
			d = {{"nima", "Mira tu reflejo en la cascada del Dojo. ¿Qué ves? ¿Un número? ¿O a alguien?"}, {"nima", "Respira cinco veces, perfecto. Luego vuelve."}},
			e = {{"nima", "El agua no refleja tu poder. Refleja tu calma."}, {"nima", "Te doy un nombre: Alma Serena. Úsalo cuando lo necesites."}}
		}, {
			id = "alfa",
			who = "kira",
			t = "El Alfa de Ceniza",
			req = "b1",
			o = {
				k = "kill",
				type = "alfa",
				n = 1
			},
			r = {
				chispas = 10,
				gemas = 10
			},
			h = "Derrota al Alfa de Ceniza (anillo 2)",
			d = {{"kira", "Hay un lobo enorme guiando a la manada. Le dicen el Alfa de Ceniza."}, {"kira", "Cuando baje la cabeza, va a embestir en línea recta. No te quedes delante: esquiva hacia un lado."}},
			e = {{"kira", "Lo lograste. Sin él, la manada se dispersa y deja de atacar a la gente."}, {"kira", "A veces el valor no es pelear más fuerte. Es leer al otro y moverse a tiempo."}}
		}, {
			id = "cosecha",
			who = "rosa",
			t = "La primera cosecha",
			req = "a3",
			o = {
				k = "harvest",
				n = 20
			},
			r = {
				oro = 800,
				gemas = 5
			},
			h = "Cosecha 20 veces en los Huertos del Valle",
			d = {{"rosa", "¡Ay, qué alegría ver gente joven en el valle! Mis rodillas ya no me dejan agacharme."}, {"rosa", "La tierra responde a la paciencia, igual que tu brazalete. Riega, espera y cosecha veinte veces."}},
			e = {{"rosa", "¡Mira qué canasta! Lo que siembras con cariño alimenta a muchos."}, {"rosa", "Vuelve cuando quieras. Aquí siempre hay sopa caliente."}}
		}, {
			id = "niebla",
			who = "elio",
			t = "Lo que guarda la niebla",
			req = "a5",
			o = {
				k = "chest",
				n = 3
			},
			r = {
				gemas = 15,
				chispas = 10
			},
			h = "Saca 3 cofres del Bosque de la Niebla y sal con vida",
			d = {{"elio", "Ese bosque no siempre fue así. La niebla son luces que perdieron la esperanza."}, {"elio", "Dentro hay cofres que dejaron los viajeros. Si te alcanzan las sombras, pierdes lo que llevas. Si sales, es tuyo."}, {"elio", "Regla del guardabosques: el miedo avisa, pero no manda."}},
			e = {{"elio", "Saliste. Y con las manos llenas."}, {"elio", "No es que no tuvieras miedo. Es que caminaste igual. Eso es valentía."}}
		}},
	DQ = {{
			k = "perf",
			st = "tec",
			n = 5,
			t = "Logra 5 katas perfectas"
		}, {
			k = "anvil",
			n = 30,
			t = "Golpea el yunque 30 veces"
		}, {
			k = "train",
			st = "fue",
			n = 80,
			t = "Golpea el saco 80 veces"
		}, {
			k = "train",
			st = "tec",
			n = 15,
			t = "Logra 15 katas"
		}, {
			k = "train",
			st = "esp",
			n = 5,
			t = "Completa 5 respiraciones"
		}, {
			k = "kill",
			n = 15,
			t = "Derrota 15 enemigos"
		}, {
			k = "oro",
			n = 0,
			t = "Gana oro"
		}, {
			k = "fish",
			n = 4,
			t = "Pesca 4 peces"
		}, {
			k = "harvest",
			n = 10,
			t = "Cosecha 10 veces"
		}, {
			k = "chest",
			n = 2,
			t = "Saca 2 cofres del Bosque"
		}, {
			k = "cook",
			n = 6,
			t = "Completa 6 rondas de cocina"
		}, {
			k = "visit",
			z = "coliseo",
			n = 1,
			t = "Visita el Coliseo"
		}, {
			k = "build",
			n = 3,
			t = "Mejora 3 edificios"
		}},
	FORGE = {{
			o = 2500,
			ch = 20
		}, {
			o = 25000,
			ch = 80
		}, {
			o = 250000,
			ch = 300
		}},
	NEWB = {
		o = 800,
		ch = 10
	},
	NA = {"Neo", "Kai", "Luna", "Dragon", "Sofi", "Mati", "Zero", "Nova", "Pixel", "Rex", "Mia", "Leo", "Vale", "Juli", "Thiago", "Emi", "Lucas", "Sami", "Ghost", "Blaze", "Storm", "Frost", "Ninja", "Crystal", "Moon", "Star", "Turbo", "Mega", "Cami", "Nico", "Isa", "Bruno", "Ari", "Dani", "Ozzy", "Kira", "Yuki", "Toto", "Pau", "Gabo"},
	NB = {"", "Pro", "YT", "_x", "XD", "Gamer", "777", "_RBX", "Kun", "Chan", "Master", "99", "Crack", "Real", "Sama", "2014", "_Oficial", "Dark", "Kid", "Max"},
	BAD = {"mierda", "idiota", "estupid", "fuck", "pendej", "hitler", "caralho", "putain", "nigger", "faggot", "хуй", "пизд", "бляд", "操你", "傻逼", "死ね"},
	BADW = {"puta", "putas", "puto", "putos", "marica", "maricas", "maricon", "culo", "culos", "verga", "vergas", "nazi", "nazis", "sex", "sexo", "sexy", "porra", "merde", "shit", "bitch", "porn", "porno"},
	LEET = {
		["0"] = "o",
		["1"] = "i",
		["3"] = "e",
		["4"] = "a",
		["5"] = "s",
		["7"] = "t",
		["á"] = "a",
		["à"] = "a",
		["ä"] = "a",
		["â"] = "a",
		["é"] = "e",
		["è"] = "e",
		["ë"] = "e",
		["ê"] = "e",
		["í"] = "i",
		["ì"] = "i",
		["ï"] = "i",
		["î"] = "i",
		["ó"] = "o",
		["ò"] = "o",
		["ö"] = "o",
		["ô"] = "o",
		["ú"] = "u",
		["ù"] = "u",
		["ü"] = "u",
		["û"] = "u"
	},
	CYCLE = {"fuego", "viento", "tierra", "rayo", "agua"},
	FOE_EL = {
		eco = "sombra",
		lobo = "fuego",
		bandido = "tierra",
		golem = "tierra",
		sombra = "sombra",
		vant = "sombra",
		reyeco = "sombra",
		alfa = "fuego"
	},
	FRAG = {{
			id = "f1",
			z = "plaza",
			x = 2,
			y = 26,
			t = "El reparto",
			p = {"Hace mil años, el Brazalete del Origen se rompió en mil luces.", "Cada recién nacido de Ánima recibió una. Nadie recibió más que nadie.", "Por eso los brazaletes responden a lo que haces, no a quién eres."}
		}, {
			id = "f2",
			z = "dojo",
			x = 28,
			y = 4,
			t = "La primera competencia",
			p = {"Los primeros torneos eran fiestas en la cumbre.", "Se peleaba por honor y, al final, ganadores y perdedores comían juntos.", "Nadie perdía nada. Solo se aprendía."}
		}, {
			id = "f3",
			z = "forja",
			x = 31,
			y = 24,
			t = "El oro y la magia",
			p = {"Un día alguien descubrió que la magia podía volverse pan, herramientas y oro.", "Fue un gran invento. Hubo comida para todos.", "Pero algunos empezaron a guardar más de lo que necesitaban."}
		}, {
			id = "f4",
			z = "tierras",
			x = 9,
			y = 33,
			t = "Los Ecos",
			p = {"Cuando alguien abandona su poder por miedo o tristeza, queda un Eco.", "Los Ecos no son malos: están perdidos. Buscan a quien eran.", "Derrotarlos los libera. Por eso brillan al desaparecer."}
		}, {
			id = "f5",
			z = "tierras",
			x = 24,
			y = 3,
			t = "El niño sin luz",
			p = {"Una noche nació un bebé sin brazalete. Se llamaba Vant.", "Las otras familias apartaban a sus hijos de él, como si fuera contagioso.", "Vant aprendió a sonreír sin que la sonrisa le llegara a los ojos."}
		}, {
			id = "f6",
			z = "tierras",
			x = 42,
			y = 32,
			t = "La regla del cien",
			p = {"Ya adulto, Vant se quedó con el torneo de otro hombre y le puso una regla nueva: cien entran, uno gana.", "El Consejo aplaudió. Nadie leyó la letra pequeña:", "“El poder perdido será custodiado por el Anfitrión”."}
		}, {
			id = "f7",
			z = "coliseo",
			x = 27,
			y = 21,
			t = "Lo que no se cuenta",
			p = {"En el palco, Vant guarda frascos de luz con nombres escritos a mano.", "Cada frasco es un pedazo de alguien que confió en él.", "A veces, de noche, les habla. Les pide perdón. Y vuelve a empezar."}
		}},
	CLANS = {{
			id = "llama",
			n = "Clan Llama Roja",
			ic = "🔥",
			c = "#e0262f",
			st = "fue",
			d = "Fuerza y coraje. +5% al entrenar Fuerza.",
			i = 0
		}, {
			id = "viento",
			n = "Clan Viento Verde",
			ic = "🍃",
			c = "#2dffb3",
			st = "tec",
			d = "Técnica y exploración. +5% al entrenar Técnica.",
			i = 1
		}, {
			id = "marea",
			n = "Clan Marea Azul",
			ic = "🌊",
			c = "#39c8ff",
			st = "esp",
			d = "Espíritu y comercio. +5% al entrenar Espíritu y +5% de oro del negocio.",
			i = 2
		}},
	CLANPTS = {
		kill = 1,
		train = 0.2,
		perf = 0.5,
		anvil = 0.05,
		build = 1,
		frag = 10,
		find = 5,
		fish = 0.5,
		cook = 0.5,
		harvest = 0.5,
		chest = 3
	},
	EVENTS = {{
			id = "dojo",
			n = "Semana del Dojo",
			ic = "🥋",
			d = "Entrenar rinde +25%.",
			train = 1.25
		}, {
			id = "feria",
			n = "Feria de la Forja",
			ic = "⚒️",
			d = "Tu negocio produce +25% de oro.",
			oro = 1.25
		}, {
			id = "ecos",
			n = "Luna de los Ecos",
			ic = "🌕",
			d = "Derrotar enemigos da +25% de poder y chispas dobles.",
			kill = 1.25,
			ch = 2
		}, {
			id = "amistad",
			n = "Semana de la Amistad",
			ic = "🤝",
			d = "La amistad crece el doble y los puntos de clan valen doble.",
			friend = 2,
			clan = 2
		}},
	ACH = {{
			id = "golpes",
			t = "Puño de hierro",
			d = "Entrena 500 veces",
			v = "taps",
			n = 500,
			g = 5
		}, {
			id = "caza",
			t = "Cazador de Ecos",
			d = "Derrota 100 enemigos",
			v = "kills",
			n = 100,
			g = 5
		}, {
			id = "mil",
			t = "Mil batallas",
			d = "Derrota 1.000 enemigos",
			v = "kills",
			n = 1000,
			g = 15
		}, {
			id = "noche",
			t = "Primera Noche",
			d = "Juega tu primer torneo",
			v = "tours",
			n = 1,
			g = 5
		}, {
			id = "veterano",
			t = "Veterano del Eclipse",
			d = "Juega 10 torneos",
			v = "tours",
			n = 10,
			g = 10
		}, {
			id = "campeon",
			t = "Campeón",
			d = "Gana un torneo",
			v = "wins",
			n = 1,
			g = 20
		}, {
			id = "millon",
			t = "Primer millón",
			d = "Gana 1 M de oro en total",
			v = "oroTot",
			n = 1000000,
			g = 15
		}, {
			id = "amigos",
			t = "Buena compañía",
			d = "Ten 5 amigos",
			v = "friends",
			n = 5,
			g = 5
		}, {
			id = "arqueo",
			t = "Arqueología",
			d = "Encuentra 3 fragmentos",
			v = "frag",
			n = 3,
			g = 5
		}, {
			id = "guardian",
			t = "Guardián",
			d = "Completa el Códice",
			v = "frag",
			n = 7,
			g = 15
		}, {
			id = "bondad",
			t = "Buena persona",
			d = "Completa 4 misiones secundarias",
			v = "side",
			n = 4,
			g = 10
		}, {
			id = "colec",
			t = "Coleccionista",
			d = "Ten 4 brazaletes",
			v = "brz",
			n = 4,
			g = 10
		}, {
			id = "guerrero",
			t = "Guerrero",
			d = "Alcanza 1.500 de Poder",
			v = "poder",
			n = 1500,
			g = 10
		}, {
			id = "leyenda",
			t = "Leyenda viva",
			d = "Alcanza 1 M de Poder",
			v = "poder",
			n = 1000000,
			g = 30
		}, {
			id = "clan",
			t = "Espíritu de equipo",
			d = "Aporta 200 puntos a tu clan en una semana",
			v = "clan",
			n = 200,
			g = 10
		}, {
			id = "final",
			t = "Fin del viaje",
			d = "Elige un final",
			v = "ending",
			n = 1,
			g = 20
		}, {
			id = "pesca",
			t = "Paciencia de agua",
			d = "Pesca las 8 especies",
			v = "fish",
			n = 8,
			g = 20
		}, {
			id = "chef",
			t = "Manos de panadero",
			d = "Completa 50 rondas de cocina",
			v = "cook",
			n = 50,
			g = 10
		}, {
			id = "granjero",
			t = "Manos de tierra",
			d = "Cosecha 200 veces",
			v = "harvest",
			n = 200,
			g = 15
		}, {
			id = "valiente",
			t = "El miedo avisa",
			d = "Saca 25 cofres del Bosque de la Niebla",
			v = "chest",
			n = 25,
			g = 20
		}, {
			id = "hogar",
			t = "Hogar, dulce hogar",
			d = "Compra 5 muebles para tu casa",
			v = "furn",
			n = 5,
			g = 10
		}, {
			id = "maestria",
			t = "Uno con el brazalete",
			d = "Llega a maestría 5 con un brazalete",
			v = "mast",
			n = 5,
			g = 10
		}, {
			id = "mejores",
			t = "Entre los mejores",
			d = "Compite en la Liga de Oro",
			v = "lgoro",
			n = 1,
			g = 15
		}, {
			id = "artes",
			t = "Artista marcial",
			d = "Aprende los 3 estilos de combate",
			v = "styles",
			n = 3,
			g = 15
		}, {
			id = "cronica",
			t = "Primera crónica",
			d = "Termina una Crónica de Ánima",
			v = "cron",
			n = 1,
			g = 5
		}, {
			id = "cronista",
			t = "Cronista",
			d = "Termina 10 Crónicas de Ánima",
			v = "cron",
			n = 10,
			g = 15
		}, {
			id = "paz",
			t = "De rival a amigo",
			d = "Dale la mano a tu rival en una crónica",
			v = "paz",
			n = 1,
			g = 10
		}, {
			id = "niv50",
			t = "Media página",
			d = "Llega al nivel 50 de la Ruta",
			v = "nivel",
			n = 50,
			g = 15
		}, {
			id = "niv100",
			t = "La centésima",
			d = "Llega al nivel 100 de la Ruta",
			v = "nivel",
			n = 100,
			g = 50
		}, {
			id = "equipo",
			t = "Mejor en compañía",
			d = "Completa un reto en compañía",
			v = "reto",
			n = 1,
			g = 10
		}, {
			id = "contra",
			t = "Ni un rasguño",
			d = "Haz 50 contras perfectas",
			v = "contra",
			n = 50,
			g = 15
		}, {
			id = "jardin",
			t = "Jardín de tinta",
			d = "Planta 10 semillas de tinta",
			v = "semilla",
			n = 10,
			g = 15
		}, {
			id = "tira",
			t = "De viñeta en viñeta",
			d = "Avanza 500 viñetas en La Tira",
			v = "tira",
			n = 500,
			g = 15
		}, {
			id = "bichos",
			t = "Signos vivos",
			d = "Reúne los 12 bichos de tinta",
			v = "bich",
			n = 12,
			g = 30
		}},
	FISH = {{
			id = "linterna",
			n = "Pez Linterna",
			ic = "🐟",
			w = 40,
			v = 8,
			sp = 1,
			i = 0
		}, {
			id = "tinta",
			n = "Carpa de Tinta",
			ic = "🐠",
			w = 25,
			v = 14,
			sp = 1.2,
			i = 1
		}, {
			id = "arcoiris",
			n = "Trucha Arcoíris",
			ic = "🌈",
			w = 14,
			v = 25,
			sp = 1.4,
			i = 2
		}, {
			id = "brazalete",
			n = "Pez Brazalete",
			ic = "💍",
			w = 9,
			v = 45,
			sp = 1.6,
			i = 3
		}, {
			id = "anguila",
			n = "Anguila Rayo",
			ic = "⚡",
			w = 6,
			v = 80,
			sp = 1.9,
			i = 4
		}, {
			id = "koi",
			n = "Koi del Eclipse",
			ic = "🎏",
			w = 3.5,
			v = 150,
			sp = 2.1,
			i = 5
		}, {
			id = "fantasma",
			n = "Pez Fantasma",
			ic = "👻",
			w = 2,
			v = 260,
			sp = 2.4,
			i = 6
		}, {
			id = "leviatan",
			n = "Leviatán Bebé",
			ic = "🐉",
			w = 0.5,
			v = 900,
			sp = 2.8,
			i = 7
		}},
	LEAGUES = {{
			id = "bronce",
			n = "Liga de Bronce",
			ic = "🥉",
			req = 120,
			pw = 1,
			rw = 1,
			gm = 1,
			night = 75,
			title = "Campeón del Eclipse",
			i = 0
		}, {
			id = "plata",
			n = "Liga de Plata",
			ic = "🥈",
			req = 1500,
			pw = 1.1,
			rw = 2.5,
			gm = 1.5,
			night = 85,
			title = "Campeón de Plata",
			i = 1
		}, {
			id = "oro",
			n = "Liga de Oro",
			ic = "🥇",
			req = 8000,
			pw = 1.2,
			rw = 6,
			gm = 2,
			night = 95,
			title = "Campeón de Oro",
			i = 2
		}, {
			id = "leyenda",
			n = "Liga de Leyendas",
			ic = "👑",
			req = 40000,
			pw = 1.3,
			rw = 15,
			gm = 3,
			night = 105,
			title = "Leyenda del Eclipse",
			i = 3
		}},
	FURN = {{
			id = "planta",
			n = "Planta feliz",
			ic = "🪴",
			c = 150,
			cf = 1,
			i = 0
		}, {
			id = "cama",
			n = "Cama mullida",
			ic = "🛏️",
			c = 300,
			cf = 3,
			i = 1
		}, {
			id = "lampara",
			n = "Lámpara cálida",
			ic = "💡",
			c = 400,
			cf = 2,
			i = 2
		}, {
			id = "mesa",
			n = "Mesa de té",
			ic = "🍵",
			c = 600,
			cf = 2,
			i = 3
		}, {
			id = "alfombra",
			n = "Alfombra de cómic",
			ic = "🟥",
			c = 900,
			cf = 2,
			i = 4
		}, {
			id = "estante",
			n = "Estante de trofeos",
			ic = "🏆",
			c = 2500,
			cf = 4,
			i = 5
		}, {
			id = "sofa",
			n = "Sofá para amigos",
			ic = "🛋️",
			c = 5000,
			cf = 5,
			i = 6
		}, {
			id = "acuario",
			n = "Acuario",
			ic = "🐠",
			c = 12000,
			cf = 6,
			i = 7
		}},
	PETS = {{
			id = "gato",
			n = "Bigotes Jr.",
			ic = "🐱",
			q = "gato",
			how = "Completa «El gato de Pip»"
		}, {
			id = "zorro",
			n = "Zorrito del Valle",
			ic = "🦊",
			q = "cosecha",
			how = "Completa «La primera cosecha»"
		}, {
			id = "luci",
			n = "Luciérnaga",
			ic = "✨",
			q = "niebla",
			how = "Completa «Lo que guarda la niebla»"
		}},
	STYLES = {
		tigre = {
			n = "Estilo Tigre",
			ic = "🐯",
			c = 500,
			d = "Golpes pesados: el tercer golpe del combo hace ×2.2 (normal ×1.7)."
		},
		grulla = {
			n = "Estilo Grulla",
			ic = "🕊️",
			c = 2500,
			d = "Golpes veloces: 12% menos de espera entre golpes y +5% de crítico."
		},
		dragon = {
			n = "Estilo Dragón",
			ic = "🐉",
			c = 9000,
			d = "El aura fluye: +50% de aura por golpe y poder especial +10%."
		}
	},
	TEMPS = {{
			id = "marea",
			n = "La Marea de Ecos",
			ic = "🌊",
			hilo = "amenaza",
			c = "#39c8ff",
			d = "Los Ecos se juntan en las Tierras Rotas. Las crónicas de peligro llegan más seguido.",
			it = {"Rastro de Espuma", "Aura de Marea", "Capa de Marea"},
			i = 0
		}, {
			id = "brasas",
			n = "Brasas de la Forja",
			ic = "⚒️",
			hilo = "encargo",
			c = "#ff7a2e",
			d = "Llueven pedidos raros en la Forja. Las crónicas de encargos llegan más seguido.",
			it = {"Rastro de Chispas", "Aura de Brasa", "Capa de Herrero"},
			i = 1
		}, {
			id = "niebla",
			n = "La Niebla Larga",
			ic = "🌫️",
			hilo = "perdido",
			c = "#9fb3c8",
			d = "La niebla baja del bosque y alguien siempre se pierde.",
			it = {"Rastro de Bruma", "Aura de Linterna", "Capa de Niebla"},
			i = 2
		}, {
			id = "cosecha",
			n = "Cosecha de Luces",
			ic = "🌾",
			hilo = "fiesta",
			c = "#f0b429",
			d = "Tiempo de fiestas en el valle. Todos quieren una mano.",
			it = {"Rastro de Pétalos", "Aura de Trigo", "Capa de la Cosecha"},
			i = 3
		}, {
			id = "eclipse",
			n = "El Eco del Coliseo",
			ic = "🌑",
			hilo = "rival",
			c = "#a42cff",
			d = "Los rivales vuelven a buscarte. Las crónicas de duelo llegan más seguido.",
			it = {"Rastro de Sombra", "Aura de Eclipse", "Capa del Retador"},
			i = 4
		}, {
			id = "cumbre",
			n = "Vientos de la Cumbre",
			ic = "🏔️",
			hilo = "rumor",
			c = "#2dffb3",
			d = "El viento trae rumores del Códice. Las crónicas de misterio llegan más seguido.",
			it = {"Rastro de Hojas", "Aura de Viento", "Capa del Cronista"},
			i = 5
		}},
	TEMPSEL = {2, 4, 6},
	ZOBJ = {
		tierras = {{
				k = "kill",
				type = "eco",
				n = 12
			}, {
				k = "kill",
				type = "lobo",
				n = 6
			}, {
				k = "kill",
				type = "bandido",
				n = 5
			}, {
				k = "kill",
				n = 15
			}},
		dojo = {{
				k = "train",
				st = "fue",
				n = 60
			}, {
				k = "perf",
				st = "tec",
				n = 6
			}, {
				k = "train",
				st = "esp",
				n = 4
			}},
		forja = {{
				k = "anvil",
				n = 30
			}, {
				k = "build",
				n = 2
			}, {
				k = "cook",
				n = 4
			}},
		plaza = {{
				k = "fish",
				n = 3
			}},
		huertos = {{
				k = "harvest",
				n = 12
			}},
		bosque = {{
				k = "chest",
				n = 2
			}},
		villa = {{
				k = "cook",
				n = 4
			}, {
				k = "visit",
				z = "villa",
				n = 1
			}},
		coliseo = {{
				k = "tourney",
				r = 60,
				n = 1
			}}
	},
	COSAS = {"una campana de tinta", "un farol que no se apaga", "una pluma de grulla", "un mapa dibujado a mano", "una semilla de luz", "un brazalete sin elemento", "una flauta de hueso", "una piedra que canta", "un tambor del Festival", "una cometa roja"},
	FALL = {"Tico, el aprendiz", "Mara, la de la panadería", "el pequeño Ilo", "Nube, la cartera"},
	HILOS = {{
			id = "amenaza",
			t = "La marea de Ecos",
			m = "v",
			w = {"kira", "elio", "sol", "dax"},
			z = {{"tierras", "bosque"}, {"dojo", "forja"}, {"tierras"}},
			lab = "la marea de {lugar}",
			cap = {{{{"{quien}", "{yo}, algo está mal en {lugar}: los Ecos se juntan como si alguien los llamara."}, {"{quien}", "Ve y calma a los más cercanos. Quiero ver si vuelven."}}, {{"{quien}", "Anoche vi brillar {cosa} entre los Ecos de {lugar}. No es normal."}, {"{quien}", "Despeja la zona y mira de cerca. Con cuidado."}}}, {{{"{quien}", "Vuelven. Y cada vez son más. Hay que estar listos."}, {"{quien}", "Prepárate en {lugar}: lo que viene no se gana a la carrera."}}, {{"{quien}", "{amigo} dice que se puede pelear sin miedo si uno se prepara bien."}, {"{quien}", "Ve a {lugar}. Yo vigilo mientras tanto."}}}, {{{"{quien}", "Ahí está: el corazón de la marea, en {lugar}."}, {"{quien}", "Si lo calmas, los Ecos descansarán. Si no… volverán más fuertes."}}, {{"{quien}", "Todo apunta a {lugar}. Es ahora o nunca."}, {"{quien}", "No estás sola ni solo: mira a tu alrededor."}}}},
			op = {{
					t = "Liberar a los Ecos con calma",
					m = "b",
					an = "{yo} calmó la marea de Ecos de {lugar}, con {quien} vigilando. Los Ecos por fin descansaron."
				}, {
					t = "Romper la marea de un golpe",
					m = "v",
					an = "{yo} rompió la marea de Ecos de {lugar} de un solo golpe. {quien} todavía lo cuenta en las fogatas."
				}},
			i = 0
		}, {
			id = "perdido",
			t = "Alguien no ha vuelto",
			m = "b",
			w = {"pip", "rosa", "nima", "elio"},
			z = {{"plaza", "villa"}, {"bosque", "huertos"}, {"bosque", "tierras"}},
			lab = "la búsqueda de {amigo}",
			cap = {{{{"{quien}", "¿Has visto a {amigo}? Salió hacia {lugar} y no ha vuelto."}, {"{quien}", "Pregunta por ahí y ayuda a quien te encuentres. La gente habla más cuando le das una mano."}}, {{"{quien}", "{amigo} perdió {cosa}. Dice que no importa, pero lleva dos días sin sonreír."}, {"{quien}", "Empieza por {lugar}. Alguien tuvo que verlo."}}}, {{{"{quien}", "Encontraron huellas cerca de {lugar}. Pequeñas, como de alguien con prisa."}, {"{quien}", "Sigue el rastro. Sin hacer ruido."}}, {{"{quien}", "Una pista: {cosa} brilla de noche. Por eso lo buscan los Ecos."}, {"{quien}", "Ve a {lugar}. Si está ahí, lo verás."}}}, {{{"{quien}", "¡Ya sé dónde está! {amigo} está en {lugar} y no encuentra la salida."}, {"{quien}", "Ve por {amigo}. Yo preparo algo caliente para cuando vuelvan."}}, {{"{quien}", "{amigo} mandó una señal desde {lugar}. Está bien, pero tiene miedo."}, {"{quien}", "Una voz amiga vale más que cualquier brazalete. Ve."}}}},
			op = {{
					t = "Acompañar a {amigo} hasta su casa",
					m = "b",
					an = "{yo} encontró a {amigo} en {lugar} y caminó a su lado hasta la casa. {quien} lloró de alegría."
				}, {
					t = "Enseñarle a {amigo} el camino de vuelta",
					m = "i",
					an = "{yo} encontró a {amigo} en {lugar} y le enseñó a leer las estrellas para no perderse nunca más."
				}},
			i = 1
		}, {
			id = "encargo",
			t = "Un encargo imposible",
			m = "i",
			w = {"tobias", "rosa", "dax", "ren"},
			z = {{"forja", "huertos"}, {"tierras", "plaza"}, {"forja", "dojo"}},
			lab = "el encargo de {cosa}",
			cap = {{{{"{quien}", "Me llegó un pedido raro: {cosa} para el Festival. Nadie en Ánima lo ha hecho nunca."}, {"{quien}", "Empecemos por lo básico en {lugar}. Las manos aprenden antes que la cabeza."}}, {{"{quien}", "{amigo} quiere {cosa} y yo ya no tengo la fuerza de antes."}, {"{quien}", "Ven a {lugar} y trabajemos juntos."}}}, {{{"{quien}", "Falta un material que solo se consigue en {lugar}."}, {"{quien}", "Tráelo y no le digas a nadie para qué es: es sorpresa."}}, {{"{quien}", "El encargo necesita algo de valor. Y el valor se gana en {lugar}."}, {"{quien}", "Ve con calma. Yo sigo con lo mío."}}}, {{{"{quien}", "Último paso: terminarlo en {lugar}. Tú das los golpes finales."}, {"{quien}", "Un trabajo bien hecho lleva el nombre de quien lo hizo."}}, {{"{quien}", "Casi está. Lo terminamos en {lugar}, con paciencia."}, {"{quien}", "Lo que se hace con cariño se nota de lejos."}}}},
			op = {{
					t = "Firmar la obra con tu nombre",
					m = "v",
					an = "{yo} terminó {cosa} en {lugar} y firmó la obra con su nombre. Hoy se exhibe en la Plaza."
				}, {
					t = "Dejar la firma de {quien}",
					m = "b",
					an = "{yo} terminó {cosa} en {lugar} y le dejó la firma a {quien}. Nadie supo quién lo hizo… salvo {quien}."
				}},
			i = 2
		}, {
			id = "fiesta",
			t = "Una fiesta para todos",
			m = "b",
			w = {"rosa", "pip", "sol", "tobias"},
			z = {{"huertos", "plaza"}, {"forja", "plaza"}, {"villa"}},
			lab = "la fiesta de {lugar}",
			cap = {{{{"{quien}", "¡Se viene la fiesta de {lugar}! Y como siempre, falta de todo."}, {"{quien}", "¿Me ayudas? Empezamos aquí mismo."}}, {{"{quien}", "{amigo} cumple años y quiere una fiesta sencilla en {lugar}. Sencilla… dice."}, {"{quien}", "Manos a la obra."}}}, {{{"{quien}", "Falta lo más importante: comida para todos."}, {"{quien}", "En {lugar} se consigue. ¡Corre!"}}, {{"{quien}", "La música ya está. Falta {cosa} para la mesa principal."}, {"{quien}", "Búscalo en {lugar}."}}}, {{{"{quien}", "Ya casi. Solo queda lo último en {lugar}."}, {"{quien}", "Y luego… ¡a bailar!"}}, {{"{quien}", "Los invitados ya vienen en camino a {lugar}."}, {"{quien}", "Un empujón más y será la mejor fiesta del año."}}}},
			op = {{
					t = "Invitar a todo Ánima",
					m = "b",
					an = "{yo} ayudó a {quien} con la fiesta de {lugar}. Vino todo Ánima, incluso quien nunca va a ninguna parte."
				}, {
					t = "Organizar un concurso de talentos",
					m = "i",
					an = "{yo} organizó un concurso de talentos en la fiesta de {lugar}. {amigo} ganó con un baile que nadie olvidará."
				}},
			i = 3
		}, {
			id = "rival",
			t = "El rival que recuerda",
			m = "v",
			w = {"heraldo", "ren", "kira", "vant"},
			z = {{"coliseo", "tierras"}, {"dojo"}, {"coliseo"}},
			lab = "tu duelo con {rival}",
			cap = {{{{"{quien}", "Alguien pregunta por ti: {rival}. Dice que te vio en el torneo y que no le impresionaste."}, {"{quien}", "Si quieres que cambie de opinión, empieza en {lugar}."}}, {{"{quien}", "{rival} dejó un mensaje en el muro del Coliseo: «{yo}, te espero»."}, {"{quien}", "No tienes que aceptar. Pero si aceptas, prepárate en {lugar}."}}}, {{{"{quien}", "{rival} entrena día y noche en {lugar}."}, {"{quien}", "Haz lo mismo y veremos quién llega mejor."}}, {{"{quien}", "Me dicen que {rival} pelea con {el}, como tú."}, {"{quien}", "Aprende a pelear contra tu reflejo. El sitio para eso es {lugar}."}}}, {{{"{quien}", "Llegó el día. {rival} te espera en {lugar}."}, {"{quien}", "Ganes o pierdas, termina con la cabeza en alto."}}, {{"{quien}", "Todo {lugar} sabe que {rival} y tú se van a ver las caras."}, {"{quien}", "Respira. El miedo avisa, pero no manda."}}}},
			op = {{
					t = "Darle la mano a {rival}",
					m = "b",
					an = "{yo} y {rival} se enfrentaron en {lugar}. Al final se dieron la mano: hoy entrenan juntos."
				}, {
					t = "Prometer la revancha",
					m = "v",
					an = "{yo} y {rival} se enfrentaron en {lugar} y se prometieron revancha. Esta historia no ha terminado."
				}},
			i = 4
		}, {
			id = "rumor",
			t = "Un rumor en la noche",
			m = "i",
			w = {"nima", "heraldo", "pip", "ren"},
			z = {{"plaza", "dojo"}, {"bosque", "huertos"}, {"tierras", "bosque"}},
			lab = "el secreto de {cosa}",
			cap = {{{{"{quien}", "Hay una página del Códice que nadie ha leído. Habla de {cosa}."}, {"{quien}", "Dicen que la pista empieza en {lugar}."}}, {{"{quien}", "Escuché un rumor: en {lugar} se oye cantar a alguien de noche. Ahí no vive nadie."}, {"{quien}", "¿Me ayudas a averiguarlo?"}}}, {{{"{quien}", "La pista dice: «donde el agua no se mueve y el viento no habla»."}, {"{quien}", "Creo que es {lugar}. Ve a ver."}}, {{"{quien}", "Otra pista: {cosa} aparece en un dibujo antiguo… de {lugar}."}, {"{quien}", "Revisa bien. Lo pequeño importa."}}}, {{{"{quien}", "Ya entiendo: el secreto está en {lugar}."}, {"{quien}", "Lo que encuentres ahí, decide tú qué hacer con ello."}}, {{"{quien}", "Todas las pistas llevan a {lugar}."}, {"{quien}", "Hay secretos que pesan y secretos que alivian. Ya verás cuál es este."}}}},
			op = {{
					t = "Contarlo en la Plaza",
					m = "i",
					an = "{yo} descubrió el secreto de {cosa} en {lugar} y lo contó en la Plaza. Desde entonces lo cantan los niños."
				}, {
					t = "Guardar el secreto",
					m = "b",
					an = "{yo} descubrió el secreto de {cosa} en {lugar} y lo guardó. {quien} dice que fue lo más sabio."
				}},
			i = 5
		}},
	CRONLV = {
		b = "Sé que eres de las personas que ayudan. Aquí eso vale más que el poder.",
		v = "Dicen que no te echas para atrás. Hoy lo vamos a necesitar.",
		i = "Siempre encuentras otra forma. Úsala."
	},
	COSM = {{
			id = "aura",
			cat = "aura",
			n = "Aura de Tinta",
			c = "",
			g = 40,
			rbx = 99,
			i = 0
		}, {
			id = "capa",
			cat = "capa",
			n = "Capa del Eclipse",
			c = "#a42cff",
			g = 60,
			rbx = 149,
			i = 1
		}, {
			id = "capa_tinta",
			cat = "capa",
			n = "Capa de Tinta Roja",
			c = "#e0262f",
			g = 120,
			rbx = 149,
			i = 2
		}, {
			id = "rastro_tinta",
			cat = "rastro",
			n = "Rastro de Tinta",
			c = "#0b0b0f",
			g = 30,
			rbx = 49,
			i = 3
		}, {
			id = "aura_oro",
			cat = "aura",
			n = "Aura de Campeón",
			c = "#f0b429",
			ach = "campeon",
			rbx = 0,
			i = 4
		}, {
			id = "capa_cronista",
			cat = "capa",
			n = "Capa de Papel Viejo",
			c = "#f2e8d5",
			ach = "cronista",
			rbx = 0,
			i = 5
		}, {
			id = "rastro_marea",
			cat = "rastro",
			n = "Rastro de Espuma",
			c = "#39c8ff",
			t = "marea",
			s = 2,
			rbx = 49,
			i = 6
		}, {
			id = "aura_marea",
			cat = "aura",
			n = "Aura de Marea",
			c = "#39c8ff",
			t = "marea",
			s = 4,
			rbx = 99,
			i = 7
		}, {
			id = "capa_marea",
			cat = "capa",
			n = "Capa de Marea",
			c = "#39c8ff",
			t = "marea",
			s = 6,
			rbx = 149,
			i = 8
		}, {
			id = "rastro_brasas",
			cat = "rastro",
			n = "Rastro de Chispas",
			c = "#ff7a2e",
			t = "brasas",
			s = 2,
			rbx = 49,
			i = 9
		}, {
			id = "aura_brasas",
			cat = "aura",
			n = "Aura de Brasa",
			c = "#ff7a2e",
			t = "brasas",
			s = 4,
			rbx = 99,
			i = 10
		}, {
			id = "capa_brasas",
			cat = "capa",
			n = "Capa de Herrero",
			c = "#ff7a2e",
			t = "brasas",
			s = 6,
			rbx = 149,
			i = 11
		}, {
			id = "rastro_niebla",
			cat = "rastro",
			n = "Rastro de Bruma",
			c = "#9fb3c8",
			t = "niebla",
			s = 2,
			rbx = 49,
			i = 12
		}, {
			id = "aura_niebla",
			cat = "aura",
			n = "Aura de Linterna",
			c = "#9fb3c8",
			t = "niebla",
			s = 4,
			rbx = 99,
			i = 13
		}, {
			id = "capa_niebla",
			cat = "capa",
			n = "Capa de Niebla",
			c = "#9fb3c8",
			t = "niebla",
			s = 6,
			rbx = 149,
			i = 14
		}, {
			id = "rastro_cosecha",
			cat = "rastro",
			n = "Rastro de Pétalos",
			c = "#f0b429",
			t = "cosecha",
			s = 2,
			rbx = 49,
			i = 15
		}, {
			id = "aura_cosecha",
			cat = "aura",
			n = "Aura de Trigo",
			c = "#f0b429",
			t = "cosecha",
			s = 4,
			rbx = 99,
			i = 16
		}, {
			id = "capa_cosecha",
			cat = "capa",
			n = "Capa de la Cosecha",
			c = "#f0b429",
			t = "cosecha",
			s = 6,
			rbx = 149,
			i = 17
		}, {
			id = "rastro_eclipse",
			cat = "rastro",
			n = "Rastro de Sombra",
			c = "#a42cff",
			t = "eclipse",
			s = 2,
			rbx = 49,
			i = 18
		}, {
			id = "aura_eclipse",
			cat = "aura",
			n = "Aura de Eclipse",
			c = "#a42cff",
			t = "eclipse",
			s = 4,
			rbx = 99,
			i = 19
		}, {
			id = "capa_eclipse",
			cat = "capa",
			n = "Capa del Retador",
			c = "#a42cff",
			t = "eclipse",
			s = 6,
			rbx = 149,
			i = 20
		}, {
			id = "rastro_cumbre",
			cat = "rastro",
			n = "Rastro de Hojas",
			c = "#2dffb3",
			t = "cumbre",
			s = 2,
			rbx = 49,
			i = 21
		}, {
			id = "aura_cumbre",
			cat = "aura",
			n = "Aura de Viento",
			c = "#2dffb3",
			t = "cumbre",
			s = 4,
			rbx = 99,
			i = 22
		}, {
			id = "capa_cumbre",
			cat = "capa",
			n = "Capa del Cronista",
			c = "#2dffb3",
			t = "cumbre",
			s = 6,
			rbx = 149,
			i = 23
		}, {
			id = "g_cinta",
			cat = "gorro",
			n = "Cinta del Dojo",
			c = "#e0262f",
			lv = 3,
			h = "Maestra Ren se la da a quien vuelve al día siguiente. Nada más. Y nada menos.",
			rbx = 99,
			g = 30,
			i = 24
		}, {
			id = "r_polvo",
			cat = "rastro",
			n = "Rastro de Polvo",
			c = "#c68642",
			lv = 4,
			h = "El polvo del camino que hiciste a pie, cuando nadie te conocía.",
			rbx = 49,
			g = 25,
			i = 25
		}, {
			id = "k_tinta",
			cat = "golpe",
			n = "Golpe de Tinta",
			c = "#f2e8d5",
			lv = 5,
			h = "Dicen que Ánima fue dibujada. Tus golpes dejan mancha.",
			rbx = 49,
			g = 25,
			i = 26
		}, {
			id = "m_vendas",
			cat = "mascara",
			n = "Vendas de Eco",
			c = "#f2e8d5",
			lv = 7,
			h = "Un Eco se las quitó para verte mejor. Te las dejó de recuerdo.",
			rbx = 99,
			g = 30,
			i = 27
		}, {
			id = "c_cumbre",
			cat = "capa",
			n = "Capa de la Cumbre",
			c = "#e8eef5",
			lv = 9,
			h = "La tejen en silencio los que suben la montaña del Dojo.",
			rbx = 149,
			g = 50,
			i = 28
		}, {
			id = "t_negra",
			cat = "tinta",
			n = "Novela Negra",
			c = "",
			lv = 10,
			h = "Así veía Ánima el primer cronista: en blanco, negro y dudas.",
			rbx = 99,
			g = 35,
			i = 29
		}, {
			id = "a_calma",
			cat = "aura",
			n = "Aura de Calma",
			c = "#2fb8ff",
			lv = 11,
			h = "Inhala cuatro. Exhala cuatro. Un día empezó a verse.",
			rbx = 99,
			g = 35,
			i = 30
		}, {
			id = "u_brasa",
			cat = "marco",
			n = "Marco de Brasa",
			c = "#ff7a2e",
			lv = 12,
			h = "Don Tobías lo templó con el carbón de su primera fragua.",
			rbx = 49,
			g = 20,
			i = 31
		}, {
			id = "g_paja",
			cat = "gorro",
			n = "Sombrero de Paja",
			c = "#f0b429",
			lv = 14,
			h = "Abuela Rosa lo trenzó el verano en que volvieron las lluvias.",
			rbx = 99,
			g = 30,
			i = 32
		}, {
			id = "k_brasa",
			cat = "golpe",
			n = "Golpe Brasa",
			c = "#ff4d2e",
			lv = 16,
			h = "Lo aprendiste en el yunque: el metal también se defiende.",
			rbx = 49,
			g = 25,
			i = 33
		}, {
			id = "m_panuelo",
			cat = "mascara",
			n = "Pañuelo del Camino",
			c = "#0f5c66",
			lv = 18,
			h = "Kira lo usaba cuando cruzó las Tierras Rotas con ocho años.",
			rbx = 99,
			g = 30,
			i = 34
		}, {
			id = "t_papel",
			cat = "tinta",
			n = "Papel Viejo",
			c = "",
			lv = 20,
			h = "El color de los cuadernos que Pip guarda debajo de la cama.",
			rbx = 99,
			g = 35,
			i = 35
		}, {
			id = "c_hollin",
			cat = "capa",
			n = "Capa de Hollín",
			c = "#4a4a55",
			lv = 21,
			h = "Nadie la lava. Cada mancha es un pedido entregado a tiempo.",
			rbx = 149,
			g = 50,
			i = 36
		}, {
			id = "g_visera",
			cat = "gorro",
			n = "Visera de Herrero",
			c = "#c87f4a",
			lv = 23,
			h = "Para mirar de frente lo que brilla demasiado.",
			rbx = 99,
			g = 30,
			i = 37
		}, {
			id = "u_marea",
			cat = "marco",
			n = "Marco de Marea",
			c = "#39c8ff",
			lv = 25,
			h = "La fuente de la Plaza lo dejó en la orilla una mañana.",
			rbx = 49,
			g = 20,
			i = 38
		}, {
			id = "r_paginas",
			cat = "rastro",
			n = "Rastro de Páginas",
			c = "#f2e8d5",
			lv = 26,
			h = "Páginas sueltas del Códice. Te siguen porque les caes bien.",
			rbx = 49,
			g = 25,
			i = 39
		}, {
			id = "k_trueno",
			cat = "golpe",
			n = "Golpe Trueno",
			c = "#ffd23a",
			lv = 27,
			h = "El primer trueno del año cayó en el Coliseo vacío. Tú estabas ahí.",
			rbx = 49,
			g = 25,
			i = 40
		}, {
			id = "m_zorro",
			cat = "mascara",
			n = "Máscara de Zorro",
			c = "#ff7a2e",
			lv = 29,
			h = "En el Bosque de la Niebla los zorros guían a quien no presume.",
			rbx = 99,
			g = 30,
			i = 41
		}, {
			id = "t_azul",
			cat = "tinta",
			n = "Azul de Imprenta",
			c = "",
			lv = 30,
			h = "La primera edición del Códice salió azul por error. Fue la más querida.",
			rbx = 99,
			g = 35,
			i = 42
		}, {
			id = "g_capucha",
			cat = "gorro",
			n = "Capucha de Kira",
			c = "#1f8f6a",
			lv = 32,
			h = "Te la prestó «hasta mañana». Ya no la va a pedir.",
			rbx = 99,
			g = 30,
			i = 43
		}, {
			id = "a_furia",
			cat = "aura",
			n = "Aura de Furia",
			c = "#ff4d2e",
			lv = 33,
			h = "Sale cuando defiendes a alguien. Cuando no, se apaga sola.",
			rbx = 99,
			g = 35,
			i = 44
		}, {
			id = "u_jade",
			cat = "marco",
			n = "Marco de Jade",
			c = "#2dffb3",
			lv = 35,
			h = "Elio lo encontró creciendo en un árbol. No hace preguntas.",
			rbx = 49,
			g = 20,
			i = 45
		}, {
			id = "c_rota",
			cat = "capa",
			n = "Capa Rota",
			c = "#8a1219",
			lv = 36,
			h = "La de tu primer torneo. Remendada, pesa menos.",
			rbx = 149,
			g = 50,
			i = 46
		}, {
			id = "k_petalo",
			cat = "golpe",
			n = "Golpe Pétalo",
			c = "#ff8fb8",
			lv = 38,
			h = "Ren tiene un estilo que no enseña. Solo lo deja ver.",
			rbx = 49,
			g = 25,
			i = 47
		}, {
			id = "g_orejas",
			cat = "gorro",
			n = "Orejas de Zorro",
			c = "#ff7a2e",
			lv = 41,
			h = "El zorro del bosque insiste en que te quedan bien.",
			rbx = 99,
			g = 30,
			i = 48
		}, {
			id = "t_neon",
			cat = "tinta",
			n = "Neón",
			c = "",
			lv = 45,
			h = "Así se ve la Plaza la noche del torneo, cuando nadie quiere irse a dormir.",
			rbx = 99,
			g = 35,
			i = 49
		}, {
			id = "m_guardian",
			cat = "mascara",
			n = "Máscara del Guardián",
			c = "#e0262f",
			lv = 47,
			h = "Los guardianes del Origen la usaban para dar miedo sin hacer daño.",
			rbx = 99,
			g = 30,
			i = 50
		}, {
			id = "c_noche",
			cat = "capa",
			n = "Capa de la Noche",
			c = "#1c1c3a",
			lv = 49,
			h = "Un retazo de la Noche del torneo. Ya no susurra.",
			rbx = 149,
			g = 50,
			i = 51
		}, {
			id = "u_neon",
			cat = "marco",
			n = "Marco Neón",
			c = "#ff2fb3",
			lv = 50,
			h = "La mitad del camino se celebra con ruido.",
			rbx = 49,
			g = 20,
			i = 52
		}, {
			id = "g_cuernos",
			cat = "gorro",
			n = "Cuernos de Obsidiana",
			c = "#5a5a66",
			lv = 52,
			h = "El Gólem los dejó caer. Le vuelven a crecer, no te preocupes.",
			rbx = 99,
			g = 30,
			i = 53
		}, {
			id = "a_eco",
			cat = "aura",
			n = "Aura de Eco",
			c = "#a42cff",
			lv = 54,
			h = "Los Ecos que liberaste te acompañan un rato antes de descansar.",
			rbx = 99,
			g = 35,
			i = 54
		}, {
			id = "k_vacio",
			cat = "golpe",
			n = "Golpe Vacío",
			c = "#a42cff",
			lv = 55,
			h = "Vant te enseñó cómo se hace. Tú decidiste para qué.",
			rbx = 49,
			g = 25,
			i = 55
		}, {
			id = "m_luna",
			cat = "mascara",
			n = "Media Luna",
			c = "#d6dee9",
			lv = 58,
			h = "La otra mitad la tiene alguien que aún no conoces.",
			rbx = 99,
			g = 30,
			i = 56
		}, {
			id = "t_riso",
			cat = "tinta",
			n = "Risografía",
			c = "",
			lv = 60,
			h = "Los afiches del Festival del Origen se imprimen con dos tintas y mucho amor.",
			rbx = 99,
			g = 35,
			i = 57
		}, {
			id = "g_farol",
			cat = "gorro",
			n = "Casco Farol",
			c = "#fff1a8",
			lv = 63,
			h = "Elio lo encendió para buscar a un niño perdido. Lo encontró.",
			rbx = 99,
			g = 30,
			i = 58
		}, {
			id = "u_luna",
			cat = "marco",
			n = "Marco de Luna",
			c = "#d6dee9",
			lv = 66,
			h = "Solo se ve entero cuando dejas de mirar el marcador.",
			rbx = 49,
			g = 20,
			i = 59
		}, {
			id = "c_capitana",
			cat = "capa",
			n = "Capa de la Capitana",
			c = "#f0b429",
			lv = 68,
			h = "Sol la regala una vez por generación. Esta vez no lo pensó mucho.",
			rbx = 149,
			g = 50,
			i = 60
		}, {
			id = "r_luces",
			cat = "rastro",
			n = "Rastro de Luces",
			c = "#fff1a8",
			lv = 70,
			h = "Las luces sin dueño ya saben a dónde ir. Algunas te eligieron a ti.",
			rbx = 49,
			g = 25,
			i = 61
		}, {
			id = "m_visor",
			cat = "mascara",
			n = "Visor de Rayo",
			c = "#39c8ff",
			lv = 72,
			h = "Dax lo construyó en su taller nuevo. Es el primero que firma.",
			rbx = 99,
			g = 30,
			i = 62
		}, {
			id = "k_campana",
			cat = "golpe",
			n = "Golpe de Campana",
			c = "#f0b429",
			lv = 74,
			h = "La campana del Coliseo sonó sola la noche en que Vant dejó de llamarse Anfitrión.",
			rbx = 49,
			g = 25,
			i = 63
		}, {
			id = "g_corona",
			cat = "gorro",
			n = "Corona de Papel",
			c = "#f0b429",
			lv = 77,
			h = "La hicieron los aprendices de Dax. Vale más que la de verdad.",
			rbx = 99,
			g = 30,
			i = 64
		}, {
			id = "t_acuarela",
			cat = "tinta",
			n = "Acuarela",
			c = "",
			lv = 80,
			h = "Nima pinta así los recuerdos que no quiere que duelan.",
			rbx = 99,
			g = 35,
			i = 65
		}, {
			id = "u_origen",
			cat = "marco",
			n = "Marco del Origen",
			c = "#ffffff",
			lv = 84,
			h = "Hecho con lo que quedó del Brazalete del Origen.",
			rbx = 49,
			g = 20,
			i = 66
		}, {
			id = "m_anfitrion",
			cat = "mascara",
			n = "Máscara del Anfitrión",
			c = "#a42cff",
			lv = 88,
			h = "Vant te la dio en la mano. Dijo que ya no la necesita.",
			rbx = 99,
			g = 30,
			i = 67
		}, {
			id = "a_libre",
			cat = "aura",
			n = "Aura Libre",
			c = "",
			lv = 90,
			h = "Cambia con tu brazalete, porque ya sabes que el poder no eres tú.",
			rbx = 99,
			g = 35,
			i = 68
		}, {
			id = "k_origen",
			cat = "golpe",
			n = "Golpe del Origen",
			c = "#ffffff",
			lv = 92,
			h = "No suena fuerte. Suena cierto.",
			rbx = 49,
			g = 25,
			i = 69
		}, {
			id = "r_origen",
			cat = "rastro",
			n = "Rastro del Origen",
			c = "#ffffff",
			lv = 94,
			h = "Por donde pasas, alguien recuerda algo bonito.",
			rbx = 49,
			g = 25,
			i = 70
		}, {
			id = "g_halo",
			cat = "gorro",
			n = "Halo del Origen",
			c = "#fff1a8",
			lv = 96,
			h = "Nadie sabe quién lo puso ahí. Todos dicen que fue otro.",
			rbx = 99,
			g = 30,
			i = 71
		}, {
			id = "c_origen",
			cat = "capa",
			n = "Capa del Origen",
			c = "#ffffff",
			lv = 98,
			h = "Tejida con un hilo de cada persona a la que ayudaste.",
			rbx = 149,
			g = 50,
			i = 72
		}, {
			id = "t_eclipse",
			cat = "tinta",
			n = "Eclipse",
			c = "",
			lv = 100,
			h = "La última página, vista del otro lado.",
			rbx = 99,
			g = 35,
			i = 73
		}},
	VISK = {"capa", "aura", "rastro", "gorro", "mascara", "golpe", "tinta", "marco"},
	KPL = {
		eco = "Ecos",
		lobo = "Lobos de Ceniza",
		bandido = "Bandidos"
	},
	COM = {
		vent = 0.26,
		contraCd = 1.2,
		contraAura = 22,
		aturde = 1.2,
		contraX = 1.6,
		contraT = 2,
		carga0 = 0.22,
		carga1 = 0.75,
		cargaX = 2.4,
		cargaAura = 10,
		des = 8,
		desAtk = 1.35,
		desVel = 1.15,
		desSk = 0.5
	},
	BICH = {{
			id = "borron",
			n = "Borrón",
			g = "●",
			c = "#8f7bd6",
			w = 10,
			ef = "cof",
			d = "Se comió una mancha y le gustó.",
			i = 0
		}, {
			id = "tildin",
			n = "Tildín",
			g = "´",
			c = "#39c8ff",
			w = 10,
			ef = "gol",
			d = "Siempre cae sobre la vocal fuerte.",
			i = 1
		}, {
			id = "comita",
			n = "Comita",
			g = ",",
			c = "#2dffb3",
			w = 10,
			ef = "oro",
			d = "Pide una pausa. Pequeña, pero la pide.",
			i = 2
		}, {
			id = "rayita",
			n = "Rayita",
			g = "—",
			c = "#f0b429",
			w = 10,
			ef = "chi",
			d = "Quiere hablar en todos los diálogos.",
			i = 3
		}, {
			id = "corchete",
			n = "Corchete",
			g = "[ ]",
			c = "#ff7a2e",
			w = 6,
			ef = "gol",
			d = "Camina de lado, como los cangrejos.",
			i = 4
		}, {
			id = "virgulilla",
			n = "Virgulilla",
			g = "~",
			c = "#ff2fb3",
			w = 6,
			ef = "oro",
			d = "Vive encima de la eñe y no la presta.",
			i = 5
		}, {
			id = "asterisco",
			n = "Asterisco",
			g = "*",
			c = "#ffd23a",
			w = 6,
			ef = "chi",
			d = "Guarda aclaraciones al pie.",
			i = 6
		}, {
			id = "dospuntos",
			n = "Dos Puntos",
			g = ":",
			c = "#6fd3c7",
			w = 6,
			ef = "cof",
			d = "Son gemelos y siempre anuncian algo.",
			i = 7
		}, {
			id = "arroba",
			n = "Arroba",
			g = "@",
			c = "#c68642",
			w = 3,
			ef = "oro",
			d = "Un caracol que sabe dónde vive todo el mundo.",
			i = 8
		}, {
			id = "interrogon",
			n = "Interrogón",
			g = "?",
			c = "#a42cff",
			w = 3,
			ef = "chi",
			d = "Contesta cada pregunta con otra.",
			i = 9
		}, {
			id = "exclamito",
			n = "Exclamito",
			g = "!",
			c = "#e0262f",
			w = 3,
			ef = "gol",
			d = "No grita: así habla.",
			i = 10
		}, {
			id = "puntofinal",
			n = "Punto Final",
			g = ".",
			c = "#f2e8d5",
			w = 1,
			ef = "cof",
			d = "Cuando se sienta, la historia descansa.",
			i = 11
		}},
	SEM = {
		cada = 150,
		espera = 60,
		etapa = 9,
		max = 4,
		peso = 0.07
	},
	TIRA = {
		ritmo = 1200,
		auto = 10,
		toque = 10,
		gran = 40,
		racha = 8,
		aviso = 60,
		cof = 5,
		cofMax = 6,
		tope = 28800000,
		fresca = 400,
		resto = 0.2,
		cofDia = 40
	},
	NIVMAX = 100,
	SEAS = {{
			n = "La Chispa",
			a = 1,
			b = 20,
			c = "#e0262f",
			ic = "🔥",
			tt = "Portador de la Chispa",
			d = "Aprendes a caer y a levantarte. Papel rojo, trazo grueso, manos temblando."
		}, {
			n = "La Sombra",
			a = 21,
			b = 40,
			c = "#a42cff",
			ic = "🌑",
			tt = "Caminante de Sombras",
			d = "Descubres a dónde va el poder perdido. Más negro que color."
		}, {
			n = "El Origen",
			a = 41,
			b = 60,
			c = "#f0b429",
			ic = "👑",
			tt = "Voz del Origen",
			d = "Subes al palco. Lo que decidas ahí te va a acompañar."
		}, {
			n = "Las Luces",
			a = 61,
			b = 80,
			c = "#39c8ff",
			ic = "🕯️",
			tt = "Guía de Luces",
			d = "Reparar es más difícil que ganar. Tinta azul, noches largas."
		}, {
			n = "La Página",
			a = 81,
			b = 100,
			c = "#2dffb3",
			ic = "📖",
			tt = "Leyenda de Ánima",
			d = "Alguien borra las historias. La última te toca escribirla a ti."
		}},
	XPT = {
		fue = 1,
		tec = 3,
		esp = 14
	},
	XPE = {
		kill = 7,
		perf = 2,
		anvil = 0.3,
		fish = 12,
		cook = 8,
		harvest = 2,
		chest = 30,
		build = 5,
		frag = 120,
		find = 60
	},
	DEC = {
		p2 = {
			w = "pip",
			q = "Oye, una pregunta seria. Si un día ganas el torneo… ¿qué vas a hacer?",
			at = "a5",
			en = "d",
			op = {{
					t = "Ayudar a quien se quede atrás",
					m = "b",
					a = "prometió volver por los que se quedaran atrás",
					e = "El niño de la Plaza dice que tú vas a volver por los demás. No lo hagas quedar mal.",
					w = "heraldo"
				}, {
					t = "Ser la leyenda más grande de Ánima",
					m = "v",
					a = "prometió ser la leyenda más grande de Ánima",
					e = "¿Leyenda? Eso me contó Pip. Las leyendas también se inscriben en esta fila.",
					w = "heraldo"
				}, {
					t = "Averiguar quién inventó todo esto",
					m = "i",
					a = "prometió averiguar quién inventó el torneo",
					e = "Pip dice que haces preguntas. Aquí las preguntas incómodas las contesta el Anfitrión.",
					w = "heraldo"
				}}
		},
		a4 = {
			w = "kira",
			q = "Espera. Ese último Eco no pelea. Está temblando. ¿Qué hacemos?",
			at = "b1",
			en = "i",
			op = {{
					t = "Dejarlo ir",
					m = "b",
					a = "dejó ir a un Eco que temblaba",
					e = "El Eco que soltaste volvió. Trajo a otros dos. Ninguno atacó. No entiendo nada."
				}, {
					t = "Terminar lo que empezamos",
					m = "v",
					a = "no dudó, ni siquiera ante un Eco que temblaba",
					e = "Desde aquel día los Ecos te rehúyen. Yo dormiría tranquila… pero no duermo."
				}, {
					t = "Seguirlo en silencio",
					m = "i",
					a = "siguió a un Eco en silencio hasta el muro del Coliseo",
					e = "El Eco que seguiste iba siempre al mismo muro: el del palco del Coliseo. Anótalo."
				}}
		},
		a7 = {
			w = "vant",
			q = "Puedo devolverte lo que perdiste. Solo tendrías que trabajar para mí.",
			at = "c5",
			en = "i",
			op = {{
					t = "No, gracias. Lo recupero yo",
					m = "b",
					a = "rechazó con calma el trato de Vant",
					e = "Una vez me dijiste que no, sin gritar. Nadie me había dicho que no así."
				}, {
					t = "Retarlo delante de todos",
					m = "v",
					a = "retó a Vant delante de todo el Coliseo",
					e = "Me retaste el primer día, delante de todos. Sube. Hoy te contesto."
				}, {
					t = "Fingir que lo vas a pensar",
					m = "i",
					a = "le hizo creer a Vant que aceptaría su trato",
					e = "¿Todavía lo estás pensando? Me engañaste. Me gustó."
				}}
		},
		b1 = {
			w = "dax",
			q = "Ya sé cómo suena. ¿Me crees o piensas que perdí la cabeza?",
			at = "c2",
			en = "d",
			op = {{
					t = "Te creo",
					m = "b",
					a = "le creyó a Dax cuando nadie lo hacía",
					e = "Me creíste sin una sola prueba. Eso valió más que el oro."
				}, {
					t = "Demuéstramelo",
					m = "v",
					a = "le exigió pruebas a Dax, y él las encontró",
					e = "Me pediste que lo demostrara. Me hiciste levantarme de la cama."
				}, {
					t = "Busquemos pruebas juntos",
					m = "i",
					a = "buscó pruebas codo a codo con Dax",
					e = "Dijiste «juntos». Todavía tengo el cuaderno donde anotamos todo."
				}}
		},
		b3 = {
			w = "@m",
			q = "Este fragmento es peligroso. ¿Quién debería guardarlo?",
			at = "c1",
			en = "d",
			op = {{
					t = "Tú. Confío en ti",
					m = "b",
					a = "le confió el fragmento a su mentor",
					e = "Le confiaste el fragmento a otra persona. Vant jamás pudo hacer eso.",
					w = "nima"
				}, {
					t = "Yo. Que venga quien quiera",
					m = "v",
					a = "cargó con el fragmento a la vista de todos",
					e = "Cargas el fragmento a la vista. Es valiente. También es lo que haría él.",
					w = "nima"
				}, {
					t = "Nadie. Enterrémoslo",
					m = "i",
					a = "enterró el fragmento donde nadie buscaría",
					e = "Enterraste el fragmento. Los secretos bien guardados también pesan, ¿sabes?",
					w = "nima"
				}}
		},
		b6 = {
			w = "nar",
			q = "La Noche terminó. Junto a la salida, un chico con la linterna apagada no se atreve a moverse.",
			at = "c4",
			en = "i",
			op = {{
					t = "Darle tu luz",
					m = "b",
					a = "le regaló su luz a un desconocido al terminar la Noche",
					e = "Hay un chico en la grada con tu linterna. Trajo a toda su familia a verte.",
					w = "heraldo"
				}, {
					t = "Caminar delante para que te siga",
					m = "v",
					a = "abrió camino para que otro pudiera salir de la Noche",
					e = "Hay un chico en la grada que camina igual que tú. Dice que así se sale de la Noche.",
					w = "heraldo"
				}, {
					t = "Enseñarle a recargarla",
					m = "i",
					a = "le enseñó a un desconocido a encender su propia luz",
					e = "Hay un chico en la grada vendiendo linternas. Dice que tú le enseñaste.",
					w = "heraldo"
				}}
		},
		c2 = {
			w = "dax",
			q = "Mi taller va a abrir. ¿Qué enseño primero?",
			at = "e4",
			en = "d",
			op = {{
					t = "A cuidar a los demás",
					m = "b",
					a = "hizo que el taller de Dax enseñara a cuidar",
					e = "Los puse a cuidarse entre ellos, como dijiste. Cuando el niño lloró, once fueron a abrazarlo."
				}, {
					t = "A no rendirse",
					m = "v",
					a = "hizo que el taller de Dax enseñara a no rendirse",
					e = "Les enseño a no rendirse, como dijiste. El niño ya se inventó otro nombre para la abuela, por si acaso."
				}, {
					t = "A hacer buenas preguntas",
					m = "i",
					a = "hizo que el taller de Dax enseñara a preguntar",
					e = "Les enseño a preguntar, como dijiste. Fue el niño quien notó primero que faltaban recuerdos."
				}}
		},
		c4 = {
			w = "vant",
			q = "Antes de la última pelea, cena conmigo. Sin público. ¿Vienes?",
			at = "d2",
			en = "d",
			op = {{
					t = "Ir y escucharlo",
					m = "b",
					a = "cenó con Vant y lo escuchó hasta el final",
					e = "Aquella cena fue la primera vez en años que alguien me preguntó cómo estaba."
				}, {
					t = "Ir y decirle la verdad en la cara",
					m = "v",
					a = "le dijo a Vant la verdad en su propia mesa",
					e = "En aquella cena me dijiste lo que nadie se atrevía. Dormí mal. Me hizo bien."
				}, {
					t = "Ir y mirar qué hay en el palco",
					m = "i",
					a = "contó los frascos del palco mientras Vant servía la cena",
					e = "Sé que en aquella cena contaste los frascos. Eran trescientos doce. Yo también los contaba."
				}}
		},
		d2 = {
			w = "vant",
			q = "Tengo que decírselo a la gente. ¿Cómo lo hago?",
			at = "d7",
			en = "i",
			op = {{
					t = "Pide perdón a cada uno",
					m = "b",
					a = "le aconsejó a Vant pedir perdón puerta por puerta",
					e = "Vant fue casa por casa. Le cerraron muchas puertas. Volvió a tocar todas.",
					w = "heraldo"
				}, {
					t = "En la Plaza, delante de todos",
					m = "v",
					a = "le aconsejó a Vant dar la cara en la Plaza",
					e = "Vant habló en la Plaza, sin máscara. Nadie aplaudió. Nadie se fue.",
					w = "heraldo"
				}, {
					t = "Que hable lo que hagas",
					m = "i",
					a = "le aconsejó a Vant hablar con hechos",
					e = "Vant no dijo nada. Arregló el techo de la escuela. Al tercer día alguien le llevó sopa.",
					w = "heraldo"
				}}
		},
		d5 = {
			w = "@m",
			q = "Entonces dime: ¿tú qué vas a hacer con él?",
			at = "d8",
			en = "d",
			op = {{
					t = "Perdonarlo",
					m = "b",
					a = "perdonó a Vant",
					e = "Me perdonaste antes de que yo pudiera hacerlo. Todavía estoy aprendiendo.",
					w = "vant"
				}, {
					t = "Todavía no puedo",
					m = "v",
					a = "le dijo a Vant que todavía no podía perdonarlo",
					e = "Me dijiste «todavía no». Me quedé con el «todavía». Con eso me alcanza.",
					w = "vant"
				}, {
					t = "Primero, que repare",
					m = "i",
					a = "le pidió a Vant reparar antes de hablar de perdón",
					e = "Me pediste reparar primero. Llevo una lista. La tuya es la última línea.",
					w = "vant"
				}}
		},
		e3 = {
			w = "nar",
			q = "La página tibia tiembla en tu mano. ¿Qué escribes en ella?",
			at = "e6",
			en = "d",
			op = {{
					t = "El nombre de alguien a quien quieres",
					m = "b",
					a = "escribió en la página el nombre de alguien a quien quiere",
					e = "Escribiste un nombre que no era el tuyo. Contra eso, él no sabe pelear.",
					w = "vant"
				}, {
					t = "El tuyo, bien grande",
					m = "v",
					a = "escribió su propio nombre bien grande en la página",
					e = "Pusiste tu nombre en la página. Va a venir directo hacia ti. Eso querías, ¿no?",
					w = "vant"
				}, {
					t = "Nada. Falta la pregunta",
					m = "i",
					a = "dejó la página en blanco hasta tener la pregunta",
					e = "No escribiste nada. Él tampoco escribió nunca. Quizá seas quien mejor lo entienda.",
					w = "vant"
				}}
		},
		e8 = {
			w = "nima",
			q = "Cien páginas. Las leí todas. Ninguna habla de cuánto poder tenías: todas hablan de lo que hiciste con él. La última es tuya. ¿Qué pones?",
			at = "",
			en = "",
			op = {{
					t = "Dejarla en blanco para quien venga después",
					m = "b",
					a = "dejó la última página en blanco para quien viniera después",
					e = ""
				}, {
					t = "Firmarla con tu nombre",
					m = "v",
					a = "firmó la última página con su nombre",
					e = ""
				}, {
					t = "Escribir una pregunta",
					m = "i",
					a = "escribió una pregunta en la última página: «¿y tú, qué harías?»",
					e = ""
				}}
		}
	},
	DECK = {"p2", "a4", "a7", "b1", "b3", "b6", "c2", "c4", "d2", "d5", "e3", "e8"},
	RETOS = {{
			id = "ecos",
			ic = "👻",
			t = "Noche de Ecos",
			d = "Derroten 40 enemigos entre todos",
			k = "kill",
			n = 40
		}, {
			id = "coloso",
			ic = "🗿",
			t = "El Coloso",
			d = "Derroten 3 veces al Gólem de Obsidiana",
			k = "kill",
			type = "golem",
			n = 3
		}, {
			id = "saco",
			ic = "🥊",
			t = "Mil golpes",
			d = "Den 300 golpes al saco",
			k = "train",
			st = "fue",
			n = 300
		}, {
			id = "calma",
			ic = "🧘",
			t = "Respirar a la par",
			d = "Completen 12 respiraciones",
			k = "train",
			st = "esp",
			n = 12
		}, {
			id = "cosecha",
			ic = "🌾",
			t = "La gran cosecha",
			d = "Cosechen 60 veces",
			k = "harvest",
			n = 60
		}, {
			id = "cena",
			ic = "🥖",
			t = "Cena para todos",
			d = "Completen 15 rondas de cocina",
			k = "cook",
			n = 15
		}, {
			id = "pesca",
			ic = "🎣",
			t = "Tarde de pesca",
			d = "Pesquen 12 peces",
			k = "fish",
			n = 12
		}, {
			id = "cofres",
			ic = "🌫️",
			t = "Nadie se pierde",
			d = "Saquen 8 cofres del Bosque",
			k = "chest",
			n = 8
		}},
	MODA = {
		ren = {
			s = "cicatriz arrugas",
			skin = "#f5d0a9",
			shirt = "#e0262f",
			pants = "#1b1b22",
			hair = "#1b1b22",
			bun = 1,
			pei = "corto",
			traje = "gi",
			ojo = "#8a1219"
		},
		tobias = {
			s = "gafas arrugas",
			skin = "#c68642",
			shirt = "#7a4a2a",
			pants = "#33333d",
			hair = "#d6dee9",
			beard = 1,
			pei = "corto",
			traje = "delantal",
			ojo = "#5a3825"
		},
		kira = {
			s = "pintura arete",
			pc = "#2dffb3",
			skin = "#e0ac69",
			shirt = "#0f5c66",
			pants = "#43372c",
			hair = "#e0262f",
			scarf = "#2dffb3",
			pei = "coleta",
			traje = "chaleco",
			ojo = "#2dffb3"
		},
		pip = {
			s = "pecas diente curita",
			skin = "#ffdbac",
			shirt = "#39c8ff",
			pants = "#f0b429",
			hair = "#5a3825",
			cap = "#e0262f",
			sc = 0.82,
			pei = "rizos",
			traje = "sudadera",
			ojo = "#0f5c66"
		},
		heraldo = {
			s = "sol arete",
			skin = "#f5d0a9",
			shirt = "#f2e8d5",
			pants = "#d6c9a8",
			hair = "#f0b429",
			robe = 1,
			pei = "melena",
			traje = "toga",
			ojo = "#39c8ff"
		},
		vant = {
			s = "cicatriz ojeras",
			skin = "#e8dcff",
			shirt = "#1b1b22",
			pants = "#1b1b22",
			hair = "#f2e8d5",
			cape = "#a42cff",
			crown = 1,
			sc = 1.15,
			pei = "melena",
			traje = "abrigo",
			ojo = "#a42cff"
		},
		dax = {
			s = "bigote arete",
			skin = "#8d5524",
			shirt = "#ff2fb3",
			pants = "#1b1b22",
			hair = "#1b1b22",
			scarf = "#1b1b22",
			pei = "ola",
			traje = "chaqueta",
			ojo = "#f0b429"
		},
		nima = {
			s = "pintura lunar",
			pc = "#fff1a8",
			skin = "#c68642",
			shirt = "#fff1a8",
			pants = "#e8d98a",
			hair = "#f2e8d5",
			robe = 1,
			hood = "#0f5c66",
			pei = "melena",
			traje = "toga",
			ojo = "#39c8ff"
		},
		sol = {
			s = "pecas cicatriz",
			skin = "#e0ac69",
			shirt = "#f0b429",
			pants = "#0f5c66",
			hair = "#e0262f",
			cape = "#e0262f",
			scarf = "#0f5c66",
			pei = "coleta",
			traje = "chaqueta",
			ojo = "#0f5c66"
		},
		elio = {
			s = "pecas bigote",
			skin = "#c68642",
			shirt = "#25693b",
			pants = "#43372c",
			hair = "#5a3825",
			cap = "#3f9a5a",
			scarf = "#f0b429",
			pei = "corto",
			traje = "chaleco",
			ojo = "#3f9a5a"
		},
		rosa = {
			s = "gafas arrugas lunar",
			skin = "#f5d0a9",
			shirt = "#ff8fb8",
			pants = "#7a4a2a",
			hair = "#f2e8d5",
			bun = 1,
			robe = 1,
			pei = "corto",
			traje = "delantal",
			ojo = "#5a3825"
		},
		nadie = {
			s = "sol ojeras",
			skin = "#c9d2dc",
			shirt = "#e9eef4",
			pants = "#aab4c0",
			hair = "#f4f7fa",
			cape = "#d6dee9",
			hood = "#d6dee9",
			sc = 1.1,
			pei = "corto",
			traje = "toga",
			ojo = "#39c8ff"
		},
		nar = {
			skin = "#f2e8d5",
			shirt = "#0b0b0f",
			pants = "#0b0b0f",
			hair = "#0b0b0f",
			pei = "corto",
			traje = "abrigo"
		}
	},
	PEI = {"puas", "corto", "melena", "coleta", "ola", "rizos"},
	TRAJE = {"chaqueta", "gi", "sudadera", "deporte", "abrigo", "chaleco", "gi", "abrigo"}
}
