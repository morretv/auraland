// Auraland – alle Karten (von Hand gestaltete Kachelkarten, erzeugt mit Werkzeug im Ordner .bau)
// Kachel-Legende und Aufbau stehen in spiel/VERTRAG.md, Abschnitt 4.
window.AL = window.AL || {};
AL.KARTEN = {
  "lindenfurt": {
    "name": "Lindenfurt",
    "biome": "wiese",
    "musik": "dorf",
    "mechanik": null,
    "zeilen": [
      "TTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTT",
      "TTTTTT.....TTTTTTT..TTTT...............T",
      "TTTTTT.....TTTTTTT..TTTT...........TTTTT",
      "TTTTTT.....TTTTTTT..TTTT...........TTTTT",
      "TTTTTT.....TTTTTTT..TTTT...........TTTTT",
      "T..................................TTTTT",
      "T....RRRR....................RRRR..TTTTT",
      "T...RRRRRR..................RRRRRR.TTTTT",
      "T...RRRRRR..................RRRRRR.TTTTT",
      "T...hHHDHH..................hHHDHH.TTTTT",
      "T...HHHDHH..ppppppppppppppppHHHDHH.....T",
      "T......w....pppppppppppppppp...w.......T",
      "T......w....pppLpppKppppLppp...w.......T",
      "T......wwwwwwppppppppppppppwwwwwwwwwwwwT",
      "T...........pppppppppppppppp......,,,,,T",
      "T,,,,,......pppppppppp+ppppp......,,,,,T",
      "T,,,,,......pppppppppppppppp......,,,,,T",
      "T,,,,,......pppppppwpppppppp...........T",
      "T,,,,,.............w...................T",
      "TTTTTTT.......................TTTTTTTTTT",
      "TTTTTTT.......................TTTTTTTTTT",
      "TTTTTTT.......................TTTTTTTTTT",
      "TTTTTTT.......................TTTTTTTTTT",
      "TTTTTTT.......................TTTTTTTTTT",
      "TTTTTTT.......................TTTTTTTTTT",
      "TTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTT"
    ],
    "warps": [
      {
        "x": 38,
        "y": 13,
        "zu": "k1_wild",
        "tx": 3,
        "ty": 22
      }
    ],
    "npcs": [
      {
        "x": 9,
        "y": 11,
        "figur": "oda",
        "blick": "down",
        "name": "Tante Oda",
        "skript": "prolog_oda"
      },
      {
        "x": 32,
        "y": 11,
        "figur": "quirin",
        "blick": "down",
        "name": "Professor Quirin",
        "skript": "prolog_quirin"
      },
      {
        "x": 15,
        "y": 14,
        "figur": "pim",
        "blick": "right",
        "name": "Pim",
        "skript": "prolog_pim"
      },
      {
        "x": 34,
        "y": 12,
        "figur": "mika",
        "blick": "left",
        "name": "Mika",
        "skript": "prolog_mika"
      },
      {
        "x": 24,
        "y": 14,
        "figur": "lieke",
        "blick": "down",
        "name": "Kräuterfrau Lieke",
        "skript": "story_lieke"
      }
    ],
    "trigger": [
      {
        "x": 19,
        "y": 16,
        "skript": "prolog_ankunft",
        "einmal": true
      }
    ]
  },
  "k1_wild": {
    "name": "Blütenhain",
    "biome": "wiese",
    "musik": "wiese",
    "mechanik": "schalter",
    "zeilen": [
      "TTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTT",
      "TTTTTTTT....TTTTTTTTTTTTTTTTT...TTTTTTTTTTTTTT",
      "TTTTTTTT....TTTTTTTTTTTTTTTTT...TTTTTTTTTTTTTT",
      "TTTTTTTT....TTTTTTTTTTTTTTTTT...TTTTTTTTTTTTTT",
      "TTTTTTTT....TTTTTTTTTTTTTTTTT...TTTTTTTTTTTTTT",
      "TTTTTTTT........................TTTTTTTTTTTTTT",
      "TTTTTTTT........................TTTTTTTTTTTTTT",
      "TTTTTTTT......,,,,,,,,,,,,,,.................T",
      "TTTTTTTT......,,,,,,,,,,,,,,..T..............T",
      "T.............,,,,,,,,,,,,,,.F1F.............T",
      "T.............,,,,,,,,,,,,,,..w..............T",
      "T.............................w..............T",
      "T.............................w............F.T",
      "T.........wwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwww2wT",
      "T.........w................................F.T",
      "TTTTTTT...w.............,,,,,....,,,,,,,,....T",
      "TTTTTTT...w..,,,,,,,,,..,,,,,....,,,,,,,,....T",
      "TTTTTTT...w..,,,,,,,,,..,,,,,....,,,~~~~~~...T",
      "TTTTTTT...w..,,,,,,,,,..,,,,,....,,,~~~~~~...T",
      "TTTTTTT...w..,,,,,,,,,..,,,,,....,,,~~~~~~...T",
      "T.........w..,,,,,,,,,...........,,,~~~~~~...T",
      "T.........w..,,,,,,,,,...........,,,~~~~~~...T",
      "Twwwwwwwwwwwwwwwwwwwwwwwwwwwwww..,,,~~~~~~...T",
      "T...................................~~~~~~...T",
      "T...........TTTTTTTTTTTTTTT.........~~~~~~...T",
      "T...........TTTTTTTTTTTTTTT.........~~~~~~...T",
      "T...........TTTTTTTTTTTTTTT..................T",
      "TTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTT"
    ],
    "warps": [
      {
        "x": 1,
        "y": 22,
        "zu": "lindenfurt",
        "tx": 36,
        "ty": 13
      },
      {
        "x": 44,
        "y": 13,
        "zu": "sonnenwacht",
        "tx": 3,
        "ty": 22
      }
    ],
    "npcs": [
      {
        "x": 22,
        "y": 12,
        "figur": "trainer_f",
        "blick": "down",
        "name": "Wanderin Lene",
        "skript": "k1_trainer1"
      },
      {
        "x": 36,
        "y": 14,
        "figur": "trainer_m",
        "blick": "up",
        "name": "Pfadfinder Bo",
        "skript": "k1_trainer2"
      }
    ],
    "trigger": [
      {
        "x": 4,
        "y": 22,
        "skript": "k1_start",
        "einmal": true
      },
      {
        "x": 30,
        "y": 1,
        "skript": "tafel_erinnerung"
      }
    ],
    "gegenstaende": [
      {
        "x": 5,
        "y": 10,
        "name": "Fangkristall",
        "anzahl": 1
      },
      {
        "x": 42,
        "y": 21,
        "name": "Heiltrank",
        "anzahl": 1
      }
    ],
    "begegnung": [
      [
        12,
        4,
        6,
        30
      ],
      [
        14,
        4,
        7,
        25
      ],
      [
        10,
        4,
        6,
        20
      ],
      [
        15,
        4,
        6,
        15
      ],
      [
        17,
        5,
        7,
        10
      ],
      [
        28,
        4,
        6,
        10
      ],
      [
        25,
        5,
        7,
        5
      ],
      [
        41,
        4,
        7,
        5
      ],
      [
        59,
        4,
        7,
        5
      ],
      [
        77,
        4,
        7,
        5
      ],
      [
        95,
        4,
        7,
        5
      ],
      [
        113,
        4,
        7,
        5
      ],
      [
        131,
        4,
        7,
        5
      ],
      [
        149,
        4,
        7,
        5
      ],
      [
        170,
        4,
        7,
        5
      ],
      [
        197,
        4,
        7,
        5
      ],
      [
        224,
        4,
        7,
        5
      ],
      [
        251,
        4,
        7,
        5
      ],
      [
        278,
        4,
        7,
        5
      ],
      [
        305,
        4,
        7,
        5
      ],
      [
        318,
        4,
        7,
        5
      ],
      [
        327,
        4,
        7,
        5
      ],
      [
        336,
        4,
        7,
        5
      ],
      [
        345,
        4,
        7,
        5
      ],
      [
        354,
        4,
        7,
        5
      ],
      [
        363,
        4,
        7,
        5
      ],
      [
        372,
        4,
        7,
        5
      ],
      [
        381,
        4,
        7,
        5
      ],
      [
        390,
        4,
        7,
        5
      ]
    ],
    "begegnungsRate": 0.12,
    "kacheln": [
      ","
    ]
  },
  "sonnenwacht": {
    "name": "Sonnenwacht",
    "biome": "wiese",
    "musik": "dorf",
    "mechanik": null,
    "zeilen": [
      "TTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTT",
      "TTTTTTTT.........TTTTTwTTTTTTTTTTT.........T",
      "TTTTTTTT.........TTTTTwTTTTTTTTTTT......TTTT",
      "T..RRRR.XXXXXXXXX.....w............RRRR.TTTT",
      "T.RRRRRRXXXXXXXXX.....w...........RRRRRRTTTT",
      "T.RRRRRRXXWWWWWXX.....w...........RRRRRRTTTT",
      "T.hHHDHHXWWWWWWWX.....w...........hHHDHHTTTT",
      "T.HHHDHHXWWWWWWWX.....w...........HHHDHHTTTT",
      "T.......XWWWWWWWX.....w..............w..TTTT",
      "T.......XWWWYWWWX.....w..............w..TTTT",
      "T...........ppppppppppwppppppppwwwwwww..TTTT",
      "T...........pppppppppppppppppppp........TTTT",
      "T...........ppppppppppppppKppppp...........T",
      "T...........pppppppppppppppppppwwwwwwwwwwwwT",
      "T...........pppppppppppppppppppp...........T",
      "T...........pppp+ppppppppppppppp...........T",
      "T...........pppppppppppppppppppp...RRRR....T",
      "T...........ppppppppppwppppppppp..RRRRRR...T",
      "T............w........w...........RRRRRR...T",
      "T............w........w...........hHHDHH...T",
      "T............w......TTwTTTTTTTTT..HHHDHH...T",
      "T............w......TTwTTTTTTTTT......TTTTTT",
      "Twwwwwwwwwwwww......TTwTTTTTTTTT......TTTTTT",
      "T...................TTwTTTTTTTTT......TTTTTT",
      "TTTTTTTTTTT.........TTwTTTTTTTTT......TTTTTT",
      "TTTTTTTTTTT.........TTwTTTTTTTTT......TTTTTT",
      "TTTTTTTTTTT.........TTwTTTTTTTTT......TTTTTT",
      "TTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTT"
    ],
    "warps": [
      {
        "x": 1,
        "y": 22,
        "zu": "k1_wild",
        "tx": 42,
        "ty": 13
      },
      {
        "x": 22,
        "y": 1,
        "zu": "k2_wild",
        "tx": 22,
        "ty": 24
      }
    ],
    "npcs": [
      {
        "x": 12,
        "y": 10,
        "figur": "flora",
        "blick": "down",
        "name": "Flora",
        "skript": "arena1_flora"
      },
      {
        "x": 37,
        "y": 8,
        "figur": "haendler",
        "blick": "down",
        "name": "Händler",
        "skript": "laden"
      },
      {
        "x": 18,
        "y": 12,
        "figur": "pim",
        "blick": "right",
        "name": "Pim",
        "skript": "pim_k1"
      },
      {
        "x": 20,
        "y": 14,
        "figur": "dorf_f",
        "blick": "down",
        "name": "Bürgerin Hilde",
        "skript": "k1_dorf1"
      },
      {
        "x": 24,
        "y": 16,
        "figur": "dorf_m",
        "blick": "down",
        "name": "Bäcker Otto",
        "skript": "k1_dorf2"
      },
      {
        "x": 30,
        "y": 14,
        "figur": "finn",
        "blick": "down",
        "name": "Junge Finn",
        "skript": "story_finn"
      },
      {
        "x": 24,
        "y": 13,
        "figur": "lyra",
        "blick": "down",
        "name": "Sängerin Lyra",
        "skript": "lied_lyra"
      }
    ],
    "trigger": [
      {
        "x": 4,
        "y": 22,
        "skript": "k1_ankunft",
        "einmal": true
      }
    ]
  },
  "k2_wild": {
    "name": "Windhügel",
    "biome": "wiese",
    "musik": "wiese",
    "mechanik": "wind",
    "zeilen": [
      "TTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTT",
      "T.....................w......................T",
      "T.TTTTTTT.............w.....TTTTTTTTTTTTTTT..T",
      "T.....................w..................TTTTT",
      "TTT.,,,,,,,,,,,,,.....w.....,,,,,,,,,.~~~~TTTT",
      "TTT.,,,,,,,,,,,,,.....w.....,,,,,,,,,.~~~~TTTT",
      "TTT.,,,,,,,,,,,,,.....w.....,,,,,,,,,.~~~~TTTT",
      "TTT.,,,,,,,,,,,,,.....w.....,,,,,,,,,.~~~~TTTT",
      "TTT.,,,,,,,,,,,,,.....w.....,,,,,,,,,.~~~~TTTT",
      "TTT...................w..................TTTTT",
      "T...................wwwww....................T",
      "T...................w...w....................T",
      "TFFFFFFFFFFFFFFFFFFF^FFFvFFFFFFFFFFFFFFFFFFFFT",
      "TFFFFFFFFFFFFFFFFFFF^FFFvFFFFFFFFFFFFFFFFFFFFT",
      "TFFFFFFFFFFFFFFFFFFF^FFFvFFFFFFFFFFFFFFFFFFFFT",
      "TFFFFFFFFFFFFFFFFFFF^FFFvFFFFFFFFFFFFFFFFFFFFT",
      "T...................wwwww....................T",
      "T.....................w......................T",
      "T...,,,,,,,,,,,,,.....w....,,,,,,,,,,,,,,....T",
      "T...,,,,,,,,,,,,,.....w....,,,,,,,,,,,,,,....T",
      "T...,,,,,,,,,,,,,.....w....,,,,,,,,,,,,,,....T",
      "T...,,,,,,,,,,,,,.....w....,,,,,,,,,,,,,,....T",
      "T...,,,,,,,,,,,,,.....w....,,,,,,,,,,,,,,....T",
      "T...,,,,,,,,,,,,,.....w....,,,,,,,,,,,,,,....T",
      "TTTTTTTTTTTTTTTTT.....w.....TTTTTTTTTTTTTTTTTT",
      "TTTTTTTTTTTTTTTTT.....w.....TTTTTTTTTTTTTTTTTT",
      "T.....................w......................T",
      "TTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTT"
    ],
    "warps": [
      {
        "x": 22,
        "y": 26,
        "zu": "sonnenwacht",
        "tx": 22,
        "ty": 3
      },
      {
        "x": 22,
        "y": 1,
        "zu": "windau",
        "tx": 22,
        "ty": 24
      }
    ],
    "npcs": [
      {
        "x": 26,
        "y": 18,
        "figur": "trainer_m",
        "blick": "left",
        "name": "Windläufer Ede",
        "skript": "k2_trainer1"
      },
      {
        "x": 27,
        "y": 8,
        "figur": "trainer_f",
        "blick": "down",
        "name": "Seglerin Runa",
        "skript": "k2_trainer2"
      }
    ],
    "trigger": [
      {
        "x": 22,
        "y": 23,
        "skript": "k2_start",
        "einmal": true
      },
      {
        "x": 44,
        "y": 1,
        "skript": "geheim_solarix",
        "einmal": false,
        "bedingung": {
          "alle": [
            {
              "orden": 4
            },
            {
              "nichtFlagge": "waechter_solarix"
            }
          ]
        }
      }
    ],
    "gegenstaende": [
      {
        "x": 5,
        "y": 7,
        "name": "Guter Trank",
        "anzahl": 1
      },
      {
        "x": 40,
        "y": 19,
        "name": "Fangkristall",
        "anzahl": 1
      }
    ],
    "begegnung": [
      [
        15,
        9,
        11,
        20
      ],
      [
        17,
        9,
        11,
        20
      ],
      [
        18,
        10,
        12,
        15
      ],
      [
        12,
        9,
        11,
        15
      ],
      [
        14,
        9,
        11,
        10
      ],
      [
        25,
        9,
        11,
        8
      ],
      [
        28,
        9,
        11,
        8
      ],
      [
        32,
        10,
        12,
        7
      ],
      [
        1,
        9,
        10,
        2
      ],
      [
        2,
        9,
        10,
        2
      ],
      [
        3,
        9,
        10,
        2
      ],
      [
        42,
        9,
        12,
        2
      ],
      [
        43,
        9,
        12,
        5
      ],
      [
        60,
        9,
        12,
        2
      ],
      [
        61,
        9,
        12,
        5
      ],
      [
        78,
        9,
        12,
        2
      ],
      [
        79,
        9,
        12,
        5
      ],
      [
        96,
        9,
        12,
        2
      ],
      [
        97,
        9,
        12,
        5
      ],
      [
        114,
        9,
        12,
        2
      ],
      [
        115,
        9,
        12,
        5
      ],
      [
        132,
        9,
        12,
        2
      ],
      [
        133,
        9,
        12,
        5
      ],
      [
        150,
        9,
        12,
        2
      ],
      [
        151,
        9,
        12,
        5
      ],
      [
        171,
        9,
        12,
        2
      ],
      [
        173,
        9,
        12,
        5
      ],
      [
        198,
        9,
        12,
        2
      ],
      [
        200,
        9,
        12,
        5
      ],
      [
        225,
        9,
        12,
        2
      ],
      [
        227,
        9,
        12,
        5
      ],
      [
        252,
        9,
        12,
        2
      ],
      [
        254,
        9,
        12,
        5
      ],
      [
        279,
        9,
        12,
        2
      ],
      [
        281,
        9,
        12,
        5
      ],
      [
        306,
        9,
        12,
        2
      ],
      [
        308,
        9,
        12,
        5
      ],
      [
        319,
        9,
        12,
        5
      ],
      [
        328,
        9,
        12,
        5
      ],
      [
        337,
        9,
        12,
        5
      ],
      [
        346,
        9,
        12,
        5
      ],
      [
        355,
        9,
        12,
        5
      ],
      [
        364,
        9,
        12,
        5
      ],
      [
        373,
        9,
        12,
        5
      ],
      [
        382,
        9,
        12,
        5
      ],
      [
        391,
        9,
        12,
        5
      ]
    ],
    "begegnungsRate": 0.12,
    "kacheln": [
      ","
    ]
  },
  "windau": {
    "name": "Windau",
    "biome": "wiese",
    "musik": "dorf",
    "mechanik": null,
    "zeilen": [
      "TTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTT",
      "TTTTTTTT.........TTTTTwTTTTTTTTTTT.........T",
      "TTTTTTTT.........TTTTTwTTTTTTTTTTT......TTTT",
      "T..RRRR.XXXXXXXXX.....w............RRRR.TTTT",
      "T.RRRRRRXXXXXXXXX.....w...........RRRRRRTTTT",
      "T.RRRRRRXXWWWWWXX.....w...........RRRRRRTTTT",
      "T.hHHDHHXWWWWWWWX.....w...........hHHDHHTTTT",
      "T.HHHDHHXWWWWWWWX.....w...........HHHDHHTTTT",
      "T.......XWWWWWWWX.....w..............w..TTTT",
      "T.......XWWWYWWWX.....w..............w..TTTT",
      "T...........ppppppppppwppppppppwwwwwww..TTTT",
      "T...........pppppppppppppppppppp........TTTT",
      "T...........ppppppppppppppKppppp...........T",
      "T...........pppppppppppppppppppwwwwwwwwwwwwT",
      "T...........pppppppppppppppppppp...........T",
      "T...........pppp+ppppppppppppppp...........T",
      "T...........pppppppppppppppppppp...RRRR....T",
      "T...........ppppppppppwppppppppp..RRRRRR...T",
      "T............w........w...........RRRRRR...T",
      "T............w........w...........hHHDHH...T",
      "T............w......TTwTTTTTTTTT..HHHDHH...T",
      "T............w......TTwTTTTTTTTT......TTTTTT",
      "Twwwwwwwwwwwww......TTwTTTTTTTTT......TTTTTT",
      "T...................TTwTTTTTTTTT......TTTTTT",
      "TTTTTTTTTTT.........TTwTTTTTTTTT......TTTTTT",
      "TTTTTTTTTTT.........TTwTTTTTTTTT......TTTTTT",
      "TTTTTTTTTTT.........TTwTTTTTTTTT......TTTTTT",
      "TTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTT"
    ],
    "warps": [
      {
        "x": 22,
        "y": 26,
        "zu": "k2_wild",
        "tx": 22,
        "ty": 3
      },
      {
        "x": 42,
        "y": 13,
        "zu": "k3_wild",
        "tx": 3,
        "ty": 22
      }
    ],
    "npcs": [
      {
        "x": 12,
        "y": 10,
        "figur": "tobias",
        "blick": "down",
        "name": "Tobias",
        "skript": "arena2_tobias"
      },
      {
        "x": 37,
        "y": 8,
        "figur": "haendler",
        "blick": "down",
        "name": "Händler",
        "skript": "laden"
      },
      {
        "x": 28,
        "y": 14,
        "figur": "mika",
        "blick": "left",
        "name": "Mika",
        "skript": "mika2"
      },
      {
        "x": 18,
        "y": 13,
        "figur": "dorf_m",
        "blick": "down",
        "name": "Windmüller Jan",
        "skript": "k2_dorf1"
      },
      {
        "x": 20,
        "y": 16,
        "figur": "pim",
        "blick": "right",
        "name": "Pim",
        "skript": "pim_k2"
      },
      {
        "x": 30,
        "y": 14,
        "figur": "ria",
        "blick": "down",
        "name": "Wetterkundige Ria",
        "skript": "story_ria"
      },
      {
        "x": 24,
        "y": 13,
        "figur": "timo",
        "blick": "down",
        "name": "Glockenwächter Timo",
        "skript": "lied_timo"
      }
    ],
    "trigger": [
      {
        "x": 22,
        "y": 23,
        "skript": "k2_ankunft",
        "einmal": true
      }
    ]
  },
  "k3_wild": {
    "name": "Kristallküste",
    "biome": "klippe",
    "musik": "klippe",
    "mechanik": "zeit",
    "zeilen": [
      "TTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTT",
      "TTTTTTTT....TTTTTTTTTTTTTTTTT...TTTTTTTTTTTTTT",
      "TTTTTTTT....TTTTTTTTTTTTTTTTT...TTTTTTTTTTTTTT",
      "TTTTTTTT....TTTTTTTTTTTTTTTTT...TTTTTTTTTTTTTT",
      "TTTTTTTT....TTTTTTTTTTTTTTTTT...TTTTTTTTTTTTTT",
      "TTTTTTTT....,,,,,,,,,,,,,,,,,...TTTTTTTTTTTTTT",
      "TTTTTTTT....,,,,,,,,,,,,,,,,,...TTTTTTTTTTTTTT",
      "TTTTTTTT....,,,,,,,,,,,,,,,,,................T",
      "TTTTTTTT....,,,,,,,,,,,,,,,,,................T",
      "T...........,,,,,,,,,,,,,,,,,.........T......T",
      "T...........,,,,,,,,,,,,,,,,,........F3F.....T",
      "T.....................................w......T",
      "T.....................................w....F.T",
      "T.........wwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwww4wT",
      "T.........w................................F.T",
      "T.........w..,,,,,,,,,,,,....................T",
      "T.........w..,,,,,,,,,,,,....................T",
      "T.........w..,,,,,,,,,,,,........~~~~~~~~~...T",
      "T.........w..,,,,,,,,,,,,........~~~~~~~~~...T",
      "T.........w..,,,,,,,,,,,,........~~~~~~~~~ss.T",
      "Tssssssssswssssssssssssssssssssss~~~~~~~~~sssT",
      "Tssssssssswssssssssssssssssssssss~~~~~~~~~sssT",
      "Twwwwwwwwwwssssssssssssssssssssss~~~~~~~~~sssT",
      "Tssssssssssssssssssssssssssssssss~~~~~~~~~sssT",
      "Tssssssssssssssssssssssssssssssss~~~~~~~~~sssT",
      "Tssssssssssssssssssssssssssssssss~~~~~~~~~sssT",
      "TssssssssssssssssssssssssssssssssssssssssssssT",
      "TTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTT"
    ],
    "warps": [
      {
        "x": 1,
        "y": 22,
        "zu": "windau",
        "tx": 40,
        "ty": 13
      },
      {
        "x": 44,
        "y": 13,
        "zu": "moewenhafen",
        "tx": 3,
        "ty": 22
      }
    ],
    "npcs": [
      {
        "x": 18,
        "y": 14,
        "figur": "trainer_f",
        "blick": "up",
        "name": "Küstenwärterin Sanna",
        "skript": "k3_trainer1"
      },
      {
        "x": 28,
        "y": 12,
        "figur": "trainer_m",
        "blick": "down",
        "name": "Fährmann Ole",
        "skript": "k3_trainer2"
      }
    ],
    "trigger": [
      {
        "x": 4,
        "y": 22,
        "skript": "k3_start",
        "einmal": true
      },
      {
        "x": 9,
        "y": 1,
        "skript": "tafel_mut"
      }
    ],
    "gegenstaende": [
      {
        "x": 40,
        "y": 7,
        "name": "Fangkristall",
        "anzahl": 1
      },
      {
        "x": 5,
        "y": 18,
        "name": "Guter Trank",
        "anzahl": 1
      }
    ],
    "begegnung": [
      [
        19,
        13,
        15,
        25
      ],
      [
        20,
        14,
        16,
        10
      ],
      [
        14,
        13,
        15,
        15
      ],
      [
        17,
        13,
        15,
        10
      ],
      [
        18,
        14,
        16,
        10
      ],
      [
        23,
        14,
        16,
        8
      ],
      [
        32,
        13,
        15,
        8
      ],
      [
        33,
        14,
        16,
        5
      ],
      [
        1,
        13,
        14,
        2
      ],
      [
        2,
        13,
        14,
        2
      ],
      [
        3,
        13,
        14,
        2
      ],
      [
        44,
        13,
        16,
        2
      ],
      [
        45,
        13,
        16,
        5
      ],
      [
        62,
        13,
        16,
        2
      ],
      [
        63,
        13,
        16,
        5
      ],
      [
        80,
        13,
        16,
        2
      ],
      [
        81,
        13,
        16,
        5
      ],
      [
        98,
        13,
        16,
        2
      ],
      [
        99,
        13,
        16,
        5
      ],
      [
        116,
        13,
        16,
        2
      ],
      [
        117,
        13,
        16,
        5
      ],
      [
        134,
        13,
        16,
        2
      ],
      [
        135,
        13,
        16,
        5
      ],
      [
        152,
        13,
        16,
        2
      ],
      [
        153,
        13,
        16,
        5
      ],
      [
        174,
        13,
        16,
        2
      ],
      [
        176,
        13,
        16,
        5
      ],
      [
        201,
        13,
        16,
        2
      ],
      [
        203,
        13,
        16,
        5
      ],
      [
        228,
        13,
        16,
        2
      ],
      [
        230,
        13,
        16,
        5
      ],
      [
        255,
        13,
        16,
        2
      ],
      [
        257,
        13,
        16,
        5
      ],
      [
        282,
        13,
        16,
        2
      ],
      [
        284,
        13,
        16,
        5
      ],
      [
        309,
        13,
        16,
        2
      ],
      [
        311,
        13,
        16,
        5
      ],
      [
        320,
        13,
        16,
        5
      ],
      [
        329,
        13,
        16,
        5
      ],
      [
        338,
        13,
        16,
        5
      ],
      [
        347,
        13,
        16,
        5
      ],
      [
        356,
        13,
        16,
        5
      ],
      [
        365,
        13,
        16,
        5
      ],
      [
        374,
        13,
        16,
        5
      ],
      [
        383,
        13,
        16,
        5
      ],
      [
        392,
        13,
        16,
        5
      ]
    ],
    "begegnungsRate": 0.12,
    "kacheln": [
      ","
    ]
  },
  "moewenhafen": {
    "name": "Möwenhafen",
    "biome": "meer",
    "musik": "meer",
    "mechanik": null,
    "zeilen": [
      "TTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTT",
      "TssssssssssssssssssssswssssssssssssssssssssT",
      "TssssssssssssssssssssswssssssssssssssssssssT",
      "Ts.RRRR.XXXXXXXXXssssswsssssssssss.RRRR.sssT",
      "TsRRRRRRXXXXXXXXXssssswsssssssssssRRRRRRsssT",
      "TsRRRRRRXXWWWWWXXssssswsssssssssssRRRRRRsssT",
      "TshHHDHHXWWWWWWWXssssswssssssssssshHHDHHsssT",
      "TsHHHDHHXWWWWWWWXssssswsssssssssssHHHDHHsssT",
      "TsssssssXWWWWWWWXssssswsssssssssssssswsssssT",
      "TsssssssXWWWYWWWXssssswsssssssssssssswsssssT",
      "TsssssssssssppppppppppwppppppppwwwwwwwsssssT",
      "TsssssssssssppppppppppppppppppppsssssssssssT",
      "TsssssssssssppppppppppppppKpppppsssssssssssT",
      "TssssssssssspppppppppppppppppppwwwwwwwwwwwwT",
      "TsssssssssssppppppppppppppppppppsssssssssssT",
      "Tssssssssssspppp+pppppppppppppppsssssssssssT",
      "Tsssssssssssppppppppppppppppppppss.RRRR.sssT",
      "TsssssssssssppppppppppwpppppppppssRRRRRRsssT",
      "TsssssssssssswsssssssswsssssssssssRRRRRRsssT",
      "TsssssssssssswsssssssswssssssssssshHHDHHsssT",
      "TsssssssssssswsssssssswsssssssssssHHHDHHsssT",
      "TsssssssssssswsssssssswssssssssssssssssssssT",
      "Twwwwwwwwwwwwwsssssssswssssssssss~~~~~~~~~~T",
      "Tssssssssssssssssssssswssssssssss~~~~~~~~~~T",
      "Tssssssssssssssssssssswssssssssss~~~~~~~~~~T",
      "Tssssssssssssssssssssswssssssssss~~~~~~~~~~T",
      "Tssssssssssssssssssssswssssssssss~~~~~~~~~~T",
      "TTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTT"
    ],
    "warps": [
      {
        "x": 1,
        "y": 22,
        "zu": "k3_wild",
        "tx": 42,
        "ty": 13
      },
      {
        "x": 22,
        "y": 1,
        "zu": "k4_wild",
        "tx": 22,
        "ty": 24
      }
    ],
    "npcs": [
      {
        "x": 12,
        "y": 10,
        "figur": "maris",
        "blick": "down",
        "name": "Maris",
        "skript": "arena3_maris"
      },
      {
        "x": 37,
        "y": 8,
        "figur": "haendler",
        "blick": "down",
        "name": "Händler",
        "skript": "laden"
      },
      {
        "x": 28,
        "y": 16,
        "figur": "aelter",
        "blick": "left",
        "name": "Alte Leuchtturmwärterin",
        "skript": "lume1"
      },
      {
        "x": 18,
        "y": 12,
        "figur": "dorf_f",
        "blick": "down",
        "name": "Fischerin Mareike",
        "skript": "k3_dorf1"
      },
      {
        "x": 20,
        "y": 15,
        "figur": "pim",
        "blick": "right",
        "name": "Pim",
        "skript": "pim_k3"
      },
      {
        "x": 30,
        "y": 14,
        "figur": "bruno",
        "blick": "down",
        "name": "Fischer Bruno",
        "skript": "story_bruno"
      },
      {
        "x": 24,
        "y": 13,
        "figur": "mare",
        "blick": "down",
        "name": "Netzflechterin Mare",
        "skript": "lied_mare"
      }
    ],
    "trigger": [
      {
        "x": 4,
        "y": 22,
        "skript": "k3_ankunft",
        "einmal": true
      }
    ]
  },
  "k4_wild": {
    "name": "Frostpfad",
    "biome": "schnee",
    "musik": "schnee",
    "mechanik": "schieben",
    "zeilen": [
      "TTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTT",
      "TSSSSSSSSSSSSSSSSSSSSSwSSSSSSSSSSSSSSSSSSSSSST",
      "TSSSSSSSSSSSSSSSSSSSSFQFSSSSSSSSSSSSSSSSSSSSST",
      "TSSSSSSSSSSSSSSSSSSSSSwSSSSSSSSSSSSSSSSSSSSSST",
      "TSSSSSSSSSSSSSSSSSSSSSwSSSSSSSSSSSSSSSSSSSSSST",
      "TSSS,,,,,,,,,,,SSSSSSSwSSSSSSS,,,,,,,,,,,,,SST",
      "TSSS,,,,,,,,,,,SSSSSSSwSSSSSSS,,,,,,,,,,,,,SST",
      "TSSS,,,,,,,,,,,SSSSSSSwSSSSSSS,,,,,,,,,,,,,SST",
      "TSSS,,,,,,,,,,,SwwwOwwPwwwwwwS,,,,,,,,,,,,,SST",
      "TSSS,,,,,,,,,,,SSSSSSSwSSSSSSS,,,,,,,,,,,,,SST",
      "TSSS,,,,,,,,,,,SSSSSSSwSSSSSSS,,,,,,,,,,,,,SST",
      "TSSS,,,,,,,,,,,SSSSSSSwSSSSSSS,,,,,,,,,,,,,SST",
      "TSSSSSSSSSSSSSSSSSSSSSwSSSSSSSSSSSSSSSSSSSSSST",
      "TSSSSSSSSSSSSSSSSSSSSSwSSSSSSSSSSSSSSSSSSSSSST",
      "TSSS,,,,,,,,,,,SSSSSSSwSSSSSSS,,,,,,,,,,,,,SST",
      "TSSS,,,,,,,,,,,SSSSSSSwSSSSSSS,,,,,,,,,,,,,SST",
      "TSSS,,,,,,,,,,,SSSSSSSwSSSSSSS,,,,,,,,,,,,,SST",
      "TSSS,,,,,,,,,,,SSSSSSSwSSSSSSS,,,,,,,,,,,,,SST",
      "TSSS,,,,,,,,,,,SSSSSSSwSSSSSSS,,,,,,,,,,,,,SST",
      "TSSS,,,,,,,,,,,SSSSSSSwSSSSSSSSSSSSSSSSSSSSSST",
      "TSSSSSSSSSSSSSSSSSSSSSwSSSSSSSSEEEEEEEEEEESSST",
      "TSSSSSSSSSSSSSSSSSSSSSwSSSSSSSSEEEEEEEEEEESSST",
      "TSSSSSSSSSSSSSSSSSSSSSwSSSSSSSSEEEEEEEEEEESSST",
      "TSSSSSSSSSSSSSSSSSSSSSwSSSSSSSSEEEEEEEEEEESSST",
      "TSSSSSSSSSSSSSSSSSSSSSwSSSSSSSSEEEEEEEEEEESSST",
      "TSSSSSSSSSSSSSSSSSSSSSwSSSSSSSSSSSSSSSSSSSSSST",
      "TSSSSSSSSSSSSSSSSSSSSSwSSSSSSSSSSSSSSSSSSSSSST",
      "TTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTT"
    ],
    "warps": [
      {
        "x": 22,
        "y": 26,
        "zu": "moewenhafen",
        "tx": 22,
        "ty": 3
      },
      {
        "x": 22,
        "y": 1,
        "zu": "frostpass",
        "tx": 22,
        "ty": 24
      }
    ],
    "npcs": [
      {
        "x": 26,
        "y": 9,
        "figur": "trainer_m",
        "blick": "down",
        "name": "Schneeläufer Tilo",
        "skript": "k4_trainer1"
      },
      {
        "x": 20,
        "y": 12,
        "figur": "trainer_f",
        "blick": "right",
        "name": "Eisfischerin Wenke",
        "skript": "k4_trainer2"
      }
    ],
    "trigger": [
      {
        "x": 22,
        "y": 23,
        "skript": "k4_start",
        "einmal": true
      }
    ],
    "gegenstaende": [
      {
        "x": 38,
        "y": 8,
        "name": "Belebung",
        "anzahl": 1
      },
      {
        "x": 5,
        "y": 8,
        "name": "Heiltrank",
        "anzahl": 1
      }
    ],
    "begegnung": [
      [
        21,
        17,
        19,
        25
      ],
      [
        23,
        17,
        20,
        20
      ],
      [
        24,
        17,
        19,
        15
      ],
      [
        18,
        17,
        19,
        12
      ],
      [
        16,
        18,
        20,
        8
      ],
      [
        33,
        18,
        20,
        8
      ],
      [
        6,
        17,
        19,
        5
      ],
      [
        36,
        18,
        20,
        4
      ],
      [
        46,
        17,
        20,
        2
      ],
      [
        47,
        17,
        20,
        5
      ],
      [
        64,
        17,
        20,
        2
      ],
      [
        65,
        17,
        20,
        5
      ],
      [
        82,
        17,
        20,
        2
      ],
      [
        83,
        17,
        20,
        5
      ],
      [
        100,
        17,
        20,
        2
      ],
      [
        101,
        17,
        20,
        5
      ],
      [
        118,
        17,
        20,
        2
      ],
      [
        119,
        17,
        20,
        5
      ],
      [
        136,
        17,
        20,
        2
      ],
      [
        137,
        17,
        20,
        5
      ],
      [
        154,
        17,
        20,
        2
      ],
      [
        155,
        17,
        20,
        5
      ],
      [
        177,
        17,
        20,
        2
      ],
      [
        179,
        17,
        20,
        5
      ],
      [
        204,
        17,
        20,
        2
      ],
      [
        206,
        17,
        20,
        5
      ],
      [
        231,
        17,
        20,
        2
      ],
      [
        233,
        17,
        20,
        5
      ],
      [
        258,
        17,
        20,
        2
      ],
      [
        260,
        17,
        20,
        5
      ],
      [
        285,
        17,
        20,
        2
      ],
      [
        287,
        17,
        20,
        5
      ],
      [
        312,
        17,
        20,
        5
      ],
      [
        321,
        17,
        20,
        5
      ],
      [
        330,
        17,
        20,
        5
      ],
      [
        339,
        17,
        20,
        5
      ],
      [
        348,
        17,
        20,
        5
      ],
      [
        357,
        17,
        20,
        5
      ],
      [
        366,
        17,
        20,
        5
      ],
      [
        375,
        17,
        20,
        5
      ],
      [
        384,
        17,
        20,
        5
      ],
      [
        393,
        17,
        20,
        5
      ]
    ],
    "begegnungsRate": 0.12,
    "kacheln": [
      ","
    ]
  },
  "frostpass": {
    "name": "Frostpass",
    "biome": "schnee",
    "musik": "schnee",
    "mechanik": null,
    "zeilen": [
      "TTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTT",
      "TSSSSSSSSSSSSSSSSSSSSSwSSSSSSSSSSSSSSSSSSSST",
      "TSSSSSSSSSSSSSSSSSSSSSwSSSSSSSSSSSSSSSSSSSST",
      "TS.RRRR.XXXXXXXXXSSSSSwSSSSSSSSSSS.RRRR.SSST",
      "TSRRRRRRXXXXXXXXXSSSSSwSSSSSSSSSSSRRRRRRSSST",
      "TSRRRRRRXXWWWWWXXSSSSSwSSSSSSSSSSSRRRRRRSSST",
      "TShHHDHHXWWWWWWWXSSSSSwSSSSSSSSSSShHHDHHSSST",
      "TSHHHDHHXWWWWWWWXSSSSSwSSSSSSSSSSSHHHDHHSSST",
      "TSSSSSSSXWWWWWWWXSSSSSwSSSSSSSSSSSSSSwSSSSST",
      "TSSSSSSSXWWWYWWWXSSSSSwSSSSSSSSSSSSSSwSSSSST",
      "TSSSSSSSSSSSppppppppppwppppppppwwwwwwwSSSSST",
      "TSSSSSSSSSSSppppppppppppppppppppSSSSSSSSSSST",
      "TSSSSSSSSSSSppppppppppppppKpppppSSSSSSSSSSST",
      "TSSSSSSSSSSSpppppppppppppppppppwwwwwwwwwwwwT",
      "TSSSSSSSSSSSppppppppppppppppppppSSSSSSSSSSST",
      "TSSSSSSSSSSSpppp+pppppppppppppppSSSSSSSSSSST",
      "TSSSSSSSSSSSppppppppppppppppppppSS.RRRR.SSST",
      "TSSSSSSSSSSSppppppppppwpppppppppSSRRRRRRSSST",
      "TSSSSSSSSSSSSwSSSSSSSSwSSSSSSSSSSSRRRRRRSSST",
      "TSSSSSSSSSSSSwSSSSSSSSwSSSSSSSSSSShHHDHHSSST",
      "TSSSSSSSSSSSSwSSSSSSSSwSSSSSSSSSSSHHHDHHSSST",
      "TSSSSSSSSSSSSwSSSSSSSSwSSSSSSSSSSSSSSSSSSSST",
      "TwwwwwwwwwwwwwSSSSSSSSwSSSSSSSSSSEEEEEEEEEET",
      "TSSSSSSSSSSSSSSSSSSSSSwSSSSSSSSSSEEEEEEEEEET",
      "TSSSSSSSSSSSSSSSSSSSSSwSSSSSSSSSSEEEEEEEEEET",
      "TSSSSSSSSSSSSSSSSSSSSSwSSSSSSSSSSEEEEEEEEEET",
      "TSSSSSSSSSSSSSSSSSSSSSwSSSSSSSSSSSSSSSSSSSST",
      "TTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTT"
    ],
    "warps": [
      {
        "x": 22,
        "y": 26,
        "zu": "k4_wild",
        "tx": 22,
        "ty": 3
      },
      {
        "x": 42,
        "y": 13,
        "zu": "k5_wild",
        "tx": 3,
        "ty": 22
      }
    ],
    "npcs": [
      {
        "x": 12,
        "y": 10,
        "figur": "jorin",
        "blick": "down",
        "name": "Jorin",
        "skript": "arena4_jorin"
      },
      {
        "x": 37,
        "y": 8,
        "figur": "haendler",
        "blick": "down",
        "name": "Händler",
        "skript": "laden"
      },
      {
        "x": 28,
        "y": 14,
        "figur": "mika",
        "blick": "left",
        "name": "Mika",
        "skript": "mika3"
      },
      {
        "x": 20,
        "y": 15,
        "figur": "pim",
        "blick": "right",
        "name": "Pim",
        "skript": "pim_k4"
      },
      {
        "x": 30,
        "y": 14,
        "figur": "torben",
        "blick": "down",
        "name": "Wächter Torben",
        "skript": "story_torben"
      },
      {
        "x": 24,
        "y": 13,
        "figur": "frida",
        "blick": "down",
        "name": "Bergsteigerin Frida",
        "skript": "lied_frida"
      }
    ],
    "trigger": [
      {
        "x": 22,
        "y": 23,
        "skript": "k4_ankunft",
        "einmal": true
      }
    ]
  },
  "k5_wild": {
    "name": "Glutkluft",
    "biome": "glut",
    "musik": "glut",
    "mechanik": "bruecken",
    "zeilen": [
      "VVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVV",
      "VAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAV",
      "VAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAV",
      "VAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAV",
      "VAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAV",
      "VAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA,,,,,,,,AAAAV",
      "VAAAAAAAAAAA,,,,,,,,,,,,,,,,,AAAA,,,,,,,,AAAAV",
      "VAAAAAAAAAAA,,,,,,,,,,,,,,,,,AAAA,,,,,,,,AA~AV",
      "VAAAAAAAAAAA,,,,,,,,,,,,,,,,,AAAA,,,,,,,,AA~AV",
      "VAAAAAAAAAAA,,,,,,,,,,,,,,,,,AAAA,,,,,,,,AA~AV",
      "VAAAAAAAAAAA,,,,,,,,,,,,,,,,,AAAAAAAAAAAAAA~AV",
      "VAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA~AV",
      "VAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA5AA~AV",
      "VAAAAAAAAAwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwww=wV",
      "VAAAAAAAAAwAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA~AV",
      "VAAAAAAAAAwAA,,,,,,,,,,,,AAAAAAAAAAAAAAAAAA~AV",
      "VAAAAAAAAAwAA,,,,,,,,,,,,AAAAAAAAAAAAAAAAAA~AV",
      "VAAAAAAAAAwAA,,,,,,,,,,,,AAAAAAAA~~~~~~~~AA~AV",
      "VAAAAAAAAAwAA,,,,,,,,,,,,AAAAAAAA~~~~~~~~AA~AV",
      "VAAAAAAAAAwAA,,,,,,,,,,,,AAAAAAAA~~~~~~~~AA~AV",
      "VAAAAAAAAAwAAAAAAAAAAAAAAAAAAAAAA~~~~~~~~AA~AV",
      "VAAAAAAAAAwAAAAAAAAAAAAAAAAAAAAAA~~~~~~~~AA~AV",
      "VwwwwwwwwwwAAAAAAAAAAAAAAAAAAAAAA~~~~~~~~AA~AV",
      "VAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA~AV",
      "VAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAV",
      "VAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAV",
      "VAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAV",
      "VVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVV"
    ],
    "warps": [
      {
        "x": 1,
        "y": 22,
        "zu": "frostpass",
        "tx": 40,
        "ty": 13
      },
      {
        "x": 44,
        "y": 13,
        "zu": "glutstatt",
        "tx": 3,
        "ty": 22
      }
    ],
    "npcs": [
      {
        "x": 18,
        "y": 12,
        "figur": "trainer_f",
        "blick": "down",
        "name": "Glutläuferin Ilva",
        "skript": "k5_trainer1"
      },
      {
        "x": 28,
        "y": 14,
        "figur": "trainer_m",
        "blick": "up",
        "name": "Ofenbäcker Bruno",
        "skript": "k5_trainer2"
      }
    ],
    "trigger": [
      {
        "x": 4,
        "y": 22,
        "skript": "k5_start",
        "einmal": true
      },
      {
        "x": 36,
        "y": 26,
        "skript": "tafel_waerme"
      }
    ],
    "gegenstaende": [
      {
        "x": 38,
        "y": 7,
        "name": "Guter Trank",
        "anzahl": 1
      },
      {
        "x": 4,
        "y": 8,
        "name": "Fangkristall",
        "anzahl": 1
      }
    ],
    "begegnung": [
      [
        25,
        21,
        23,
        20
      ],
      [
        26,
        21,
        23,
        10
      ],
      [
        27,
        22,
        24,
        15
      ],
      [
        4,
        21,
        23,
        12
      ],
      [
        30,
        21,
        23,
        8
      ],
      [
        31,
        21,
        23,
        8
      ],
      [
        24,
        21,
        23,
        10
      ],
      [
        36,
        22,
        24,
        6
      ],
      [
        34,
        21,
        23,
        5
      ],
      [
        16,
        22,
        24,
        4
      ],
      [
        48,
        21,
        24,
        2
      ],
      [
        49,
        21,
        24,
        5
      ],
      [
        66,
        21,
        24,
        2
      ],
      [
        67,
        21,
        24,
        5
      ],
      [
        84,
        21,
        24,
        2
      ],
      [
        85,
        21,
        24,
        5
      ],
      [
        102,
        21,
        24,
        2
      ],
      [
        103,
        21,
        24,
        5
      ],
      [
        120,
        21,
        24,
        2
      ],
      [
        121,
        21,
        24,
        5
      ],
      [
        138,
        21,
        24,
        2
      ],
      [
        139,
        21,
        24,
        5
      ],
      [
        156,
        21,
        24,
        2
      ],
      [
        157,
        21,
        24,
        5
      ],
      [
        180,
        21,
        24,
        2
      ],
      [
        182,
        21,
        24,
        5
      ],
      [
        207,
        21,
        24,
        2
      ],
      [
        209,
        21,
        24,
        5
      ],
      [
        234,
        21,
        24,
        2
      ],
      [
        236,
        21,
        24,
        5
      ],
      [
        261,
        21,
        24,
        2
      ],
      [
        263,
        21,
        24,
        5
      ],
      [
        288,
        21,
        24,
        2
      ],
      [
        290,
        21,
        24,
        5
      ],
      [
        313,
        21,
        24,
        5
      ],
      [
        322,
        21,
        24,
        5
      ],
      [
        331,
        21,
        24,
        5
      ],
      [
        340,
        21,
        24,
        5
      ],
      [
        349,
        21,
        24,
        5
      ],
      [
        358,
        21,
        24,
        5
      ],
      [
        367,
        21,
        24,
        5
      ],
      [
        376,
        21,
        24,
        5
      ],
      [
        385,
        21,
        24,
        5
      ],
      [
        394,
        21,
        24,
        5
      ]
    ],
    "begegnungsRate": 0.12,
    "kacheln": [
      ","
    ]
  },
  "glutstatt": {
    "name": "Glutstatt",
    "biome": "glut",
    "musik": "dorf",
    "mechanik": null,
    "zeilen": [
      "TTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTT",
      "TAAAAAAAAAAAAAAAAAAAAAwAAAAAAAAAAAAAAAAAAAAT",
      "TAAAAAAAAAAAAAAAAAAAAAwAAAAAAAAAAAAAAAAAAAAT",
      "TA.RRRR.XXXXXXXXXAAAAAwAAAAAAAAAAA.RRRR.AAAT",
      "TARRRRRRXXXXXXXXXAAAAAwAAAAAAAAAAARRRRRRAAAT",
      "TARRRRRRXXWWWWWXXAAAAAwAAAAAAAAAAARRRRRRAAAT",
      "TAhHHDHHXWWWWWWWXAAAAAwAAAAAAAAAAAhHHDHHAAAT",
      "TAHHHDHHXWWWWWWWXAAAAAwAAAAAAAAAAAHHHDHHAAAT",
      "TAAAAAAAXWWWWWWWXAAAAAwAAAAAAAAAAAAAAwAAAAAT",
      "TAAAAAAAXWWWYWWWXAAAAAwAAAAAAAAAAAAAAwAAAAAT",
      "TAAAAAAAAAAAppppppppppwppppppppwwwwwwwAAAAAT",
      "TAAAAAAAAAAAppppppppppppppppppppAAAAAAAAAAAT",
      "TAAAAAAAAAAAppppppppppppppKpppppAAAAAAAAAAAT",
      "TAAAAAAAAAAApppppppppppppppppppwwwwwwwwwwwwT",
      "TAAAAAAAAAAAppppppppppppppppppppAAAAAAAAAAAT",
      "TAAAAAAAAAAApppp+pppppppppppppppAAAAAAAAAAAT",
      "TAAAAAAAAAAAppppppppppppppppppppAA.RRRR.AAAT",
      "TAAAAAAAAAAAppppppppppwpppppppppAARRRRRRAAAT",
      "TAAAAAAAAAAAAwAAAAAAAAwAAAAAAAAAAARRRRRRAAAT",
      "TAAAAAAAAAAAAwAAAAAAAAwAAAAAAAAAAAhHHDHHAAAT",
      "TAAAAAAAAAAAAwAAAAAAAAwAAAAAAAAAAAHHHDHHAAAT",
      "TAAAAAAAAAAAAwAAAAAAAAwAAAAAAAAAAAAAAAAAAAAT",
      "TwwwwwwwwwwwwwAAAAAAAAwAAAAAAAAAA~~~~~~~~~~T",
      "TAAAAAAAAAAAAAAAAAAAAAwAAAAAAAAAA~~~~~~~~~~T",
      "TAAAAAAAAAAAAAAAAAAAAAwAAAAAAAAAA~~~~~~~~~~T",
      "TAAAAAAAAAAAAAAAAAAAAAwAAAAAAAAAA~~~~~~~~~~T",
      "TAAAAAAAAAAAAAAAAAAAAAwAAAAAAAAAAAAAAAAAAAAT",
      "TTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTT"
    ],
    "warps": [
      {
        "x": 1,
        "y": 22,
        "zu": "k5_wild",
        "tx": 42,
        "ty": 13
      },
      {
        "x": 22,
        "y": 1,
        "zu": "k6_wild",
        "tx": 22,
        "ty": 24
      }
    ],
    "npcs": [
      {
        "x": 12,
        "y": 10,
        "figur": "bri",
        "blick": "down",
        "name": "Bri",
        "skript": "arena5_bri"
      },
      {
        "x": 37,
        "y": 8,
        "figur": "haendler",
        "blick": "down",
        "name": "Händler",
        "skript": "laden"
      },
      {
        "x": 29,
        "y": 15,
        "figur": "ordnung",
        "blick": "left",
        "name": "Reisender Chronist",
        "skript": "lume2"
      },
      {
        "x": 17,
        "y": 13,
        "figur": "dorf_m",
        "blick": "down",
        "name": "Schmied Ragnar",
        "skript": "k5_dorf1"
      },
      {
        "x": 20,
        "y": 15,
        "figur": "pim",
        "blick": "right",
        "name": "Pim",
        "skript": "pim_k5"
      },
      {
        "x": 30,
        "y": 14,
        "figur": "oskar",
        "blick": "down",
        "name": "Schmied Oskar",
        "skript": "story_oskar"
      }
    ],
    "trigger": [
      {
        "x": 4,
        "y": 22,
        "skript": "k5_ankunft",
        "einmal": true
      }
    ]
  },
  "k6_wild": {
    "name": "Steinbruch",
    "biome": "fels",
    "musik": "fels",
    "mechanik": "aura",
    "zeilen": [
      "TTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTT",
      "TmmmmmmmmmmmmmmmmmmmmmwmmmmmmmmmmmmmmmmmmmmmmT",
      "TmmmmmmmmmmmmmmmmmmmmmwmmmmmmmmmmmmmmmmmmmmmmT",
      "TmmmmmmmmmmmmmmmmmmmmmwmmmmmmmmmmmmmmmmmmmmmmT",
      "Tmmm,,,,,,,,,,,,,mmmmmwmmmmm,,,,,,,,,,,,,,,mmT",
      "Tmmm,,,,,,,,,,,,,mmmmmwmmmmm,,,,,,,,,,,,,,,mmT",
      "Tmmm,,,,,,,,,,,,,mmmmmwmmmmm,,,,,,,,,,,,,,,mmT",
      "Tmmm,,,,,,,,,,,,,mmmmmwmmmmm,,,,,,,,,,,,,,,mmT",
      "Tmmm,,,,,,,,,,,,,mmmmmwmmmmm,,,,,,,,,,,,,,,mmT",
      "Tmmmmmmmmmmmmmmmmmmm*mwm*mmmmmmmmmmmmmmmmmmmmT",
      "T~~~~~~~~~~~~~~~~~~~~~?~~~~~~~~~~~~~~~~~~~~~~T",
      "T~~~~~~~~~~~~~~~~~~~~~?~~~~~~~~~~~~~~~~~~~~~~T",
      "Tmmmmmmmmmmmmmmmmmmm*mwm*mmmmmmmmmmmmmmmmmmmmT",
      "TmmmmmmmmmmmmmmmmmmmmmwmmmmmmmmmmmmmmmmmmmmmmT",
      "Tmmm,,,,,,,,,,,,,mmmmmwmmmmm,,,,,,,,,,,,,,,mmT",
      "Tmmm,,,,,,,,,,,,,mmmmmwmmmmm,,,,,,,,,,,,,,,mmT",
      "Tmmm,,,,,,,,,,,,,mmmmmwmmmmm,,,,,,,,,,,,,,,mmT",
      "Tmmm,,,,,,,,,,,,,mmmmmwmmmmm,,,,,,,,,,,,,,,mmT",
      "Tmmm,,,,,,,,,,,,,mmmmmwmmmmm,,,,,,,,,,,,,,,mmT",
      "Tmmm,,,,,,,,,,,,,mmmmmwmmmmm,,,,,,,,,,,,,,,mmT",
      "Tmmm,,,,,,,,,,,,,mmmmmwmmmmm,,,,,,,,,,,,,,,mmT",
      "Tmmm,,,,,,,,,,,,,mmmmmwmmmmm,,,,,,,,,,,,,,,mmT",
      "TmmmmmmmmmmmmmmmmmmmmmwmmmmmmmmmmmmmmmmmmmmmmT",
      "TmmmmmmmmmmmmmmmmmmmmmwmmmmmmmmmmmmmmmmmmmmmmT",
      "TmmmmmmmmmmmmmmmmmmmmmwmmmmmmmmmmmmmmmmmmmmmmT",
      "TmmmmmmmmmmmmmmmmmmmmmwmmmmmmmmmmmmmmmmmmmmmmT",
      "TmmmmmmmmmmmmmmmmmmmmmwmmmmmmmmmmmmmmmmmmmmmmT",
      "TTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTT"
    ],
    "warps": [
      {
        "x": 22,
        "y": 26,
        "zu": "glutstatt",
        "tx": 22,
        "ty": 3
      },
      {
        "x": 22,
        "y": 1,
        "zu": "steinfurt",
        "tx": 22,
        "ty": 24
      }
    ],
    "npcs": [
      {
        "x": 20,
        "y": 18,
        "figur": "trainer_m",
        "blick": "right",
        "name": "Steinklopfer Rudi",
        "skript": "k6_trainer1"
      },
      {
        "x": 24,
        "y": 15,
        "figur": "trainer_f",
        "blick": "left",
        "name": "Kristallsucherin Bea",
        "skript": "k6_trainer2"
      }
    ],
    "trigger": [
      {
        "x": 22,
        "y": 23,
        "skript": "k6_start",
        "einmal": true
      }
    ],
    "gegenstaende": [
      {
        "x": 5,
        "y": 7,
        "name": "Guter Trank",
        "anzahl": 1
      },
      {
        "x": 40,
        "y": 18,
        "name": "Fangkristall",
        "anzahl": 1
      }
    ],
    "begegnung": [
      [
        28,
        25,
        27,
        20
      ],
      [
        29,
        25,
        27,
        8
      ],
      [
        30,
        26,
        28,
        12
      ],
      [
        31,
        25,
        27,
        10
      ],
      [
        26,
        26,
        28,
        10
      ],
      [
        22,
        25,
        27,
        8
      ],
      [
        34,
        26,
        28,
        6
      ],
      [
        33,
        26,
        28,
        8
      ],
      [
        11,
        25,
        27,
        10
      ],
      [
        18,
        26,
        28,
        6
      ],
      [
        50,
        25,
        28,
        2
      ],
      [
        51,
        25,
        28,
        5
      ],
      [
        68,
        25,
        28,
        2
      ],
      [
        69,
        25,
        28,
        5
      ],
      [
        86,
        25,
        28,
        2
      ],
      [
        87,
        25,
        28,
        5
      ],
      [
        104,
        25,
        28,
        2
      ],
      [
        105,
        25,
        28,
        5
      ],
      [
        122,
        25,
        28,
        2
      ],
      [
        123,
        25,
        28,
        5
      ],
      [
        140,
        25,
        28,
        2
      ],
      [
        141,
        25,
        28,
        5
      ],
      [
        158,
        25,
        28,
        2
      ],
      [
        159,
        25,
        28,
        5
      ],
      [
        183,
        25,
        28,
        2
      ],
      [
        185,
        25,
        28,
        5
      ],
      [
        210,
        25,
        28,
        2
      ],
      [
        212,
        25,
        28,
        5
      ],
      [
        237,
        25,
        28,
        2
      ],
      [
        239,
        25,
        28,
        5
      ],
      [
        264,
        25,
        28,
        2
      ],
      [
        266,
        25,
        28,
        5
      ],
      [
        291,
        25,
        28,
        2
      ],
      [
        293,
        25,
        28,
        5
      ],
      [
        314,
        25,
        28,
        5
      ],
      [
        323,
        25,
        28,
        5
      ],
      [
        332,
        25,
        28,
        5
      ],
      [
        341,
        25,
        28,
        5
      ],
      [
        350,
        25,
        28,
        5
      ],
      [
        359,
        25,
        28,
        5
      ],
      [
        368,
        25,
        28,
        5
      ],
      [
        377,
        25,
        28,
        5
      ],
      [
        386,
        25,
        28,
        5
      ],
      [
        395,
        25,
        28,
        5
      ]
    ],
    "begegnungsRate": 0.12,
    "kacheln": [
      ","
    ]
  },
  "steinfurt": {
    "name": "Steinfurt",
    "biome": "fels",
    "musik": "dorf",
    "mechanik": null,
    "zeilen": [
      "TTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTT",
      "TTTTTTTT.........TTTTTwTTTTTTTTTTT.........T",
      "TTTTTTTT.........TTTTTwTTTTTTTTTTT......TTTT",
      "T..RRRR.XXXXXXXXX.....w............RRRR.TTTT",
      "T.RRRRRRXXXXXXXXX.....w...........RRRRRRTTTT",
      "T.RRRRRRXXWWWWWXX.....w...........RRRRRRTTTT",
      "T.hHHDHHXWWWWWWWX.....w...........hHHDHHTTTT",
      "T.HHHDHHXWWWWWWWX.....w...........HHHDHHTTTT",
      "T.......XWWWWWWWX.....w..............w..TTTT",
      "T.......XWWWYWWWX.....w..............w..TTTT",
      "T...........ppppppppppwppppppppwwwwwww..TTTT",
      "T...........pppppppppppppppppppp........TTTT",
      "T...........ppppppppppppppKppppp...........T",
      "T...........pppppppppppppppppppwwwwwwwwwwwwT",
      "T...........pppppppppppppppppppp...........T",
      "T...........pppp+ppppppppppppppp...........T",
      "T...........pppppppppppppppppppp...RRRR....T",
      "T...........ppppppppppwppppppppp..RRRRRR...T",
      "T............w........w...........RRRRRR...T",
      "T............w........w...........hHHDHH...T",
      "T............w......TTwTTTTTTTTT..HHHDHH...T",
      "T............w......TTwTTTTTTTTT......TTTTTT",
      "Twwwwwwwwwwwww......TTwTTTTTTTTT......TTTTTT",
      "T...................TTwTTTTTTTTT......TTTTTT",
      "TTTTTTTTTTT.........TTwTTTTTTTTT......TTTTTT",
      "TTTTTTTTTTT.........TTwTTTTTTTTT......TTTTTT",
      "TTTTTTTTTTT.........TTwTTTTTTTTT......TTTTTT",
      "TTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTT"
    ],
    "warps": [
      {
        "x": 22,
        "y": 26,
        "zu": "k6_wild",
        "tx": 22,
        "ty": 3
      },
      {
        "x": 42,
        "y": 13,
        "zu": "k7_wild",
        "tx": 3,
        "ty": 22
      }
    ],
    "npcs": [
      {
        "x": 12,
        "y": 10,
        "figur": "gneis",
        "blick": "down",
        "name": "Gneis",
        "skript": "arena6_gneis"
      },
      {
        "x": 37,
        "y": 8,
        "figur": "haendler",
        "blick": "down",
        "name": "Händler",
        "skript": "laden"
      },
      {
        "x": 28,
        "y": 14,
        "figur": "oda",
        "blick": "left",
        "name": "Tante Oda",
        "skript": "k6_oda"
      },
      {
        "x": 24,
        "y": 16,
        "figur": "dorf_f",
        "blick": "up",
        "name": "Steinmetzwitwe",
        "skript": "lume3"
      },
      {
        "x": 20,
        "y": 15,
        "figur": "pim",
        "blick": "right",
        "name": "Pim",
        "skript": "pim_k6"
      },
      {
        "x": 30,
        "y": 14,
        "figur": "mira",
        "blick": "down",
        "name": "Geologin Mira",
        "skript": "story_mira"
      }
    ],
    "trigger": [
      {
        "x": 22,
        "y": 23,
        "skript": "k6_ankunft",
        "einmal": true
      }
    ]
  },
  "k7_wild": {
    "name": "Schattenkamm",
    "biome": "schatten",
    "musik": "schatten",
    "mechanik": "bruecken",
    "nebel": true,
    "zeilen": [
      "TTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTT",
      "TddddddddddddddddddddddddddddddddddddddddddddT",
      "TddddddddddddddddddddddddddddddddddddddddddddT",
      "TddddddddddddddddddddddddddddddddddddddddddddT",
      "TddddddddddddddddddddddddddddddddddddddddddddT",
      "TddddddddddddddddddddddddddddddddddddddddddddT",
      "Tddddddddddd,,,,,,,,,,,,,,,,,ddddddddddddddddT",
      "Tddddddddddd,,,,,,,,,,,,,,,,,dddddddddddddd~dT",
      "Tddddddddddd,,,,,,,,,,,,,,,,,dddddddddddddd~dT",
      "Tddddddddddd,,,,,,,,,,,,,,,,,dddddddddddddd~dT",
      "Tddddddddddd,,,,,,,,,,,,,,,,,dddddddddddddd~dT",
      "Tdddddddddddddddddddddddddddddddddddddddddd~dT",
      "Tddddddddddddddddddddddddddddddddddddddd5dd~dT",
      "Tdddddddddwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwww=wT",
      "Tdddddddddwdddddddddddddddddddddddddddddddd~dT",
      "Tdddddddddwdd,,,,,,,,,,,,dddddddddddddddddd~dT",
      "Tdddddddddwdd,,,,,,,,,,,,dddddddddddddddddd~dT",
      "Tdddddddddwdd,,,,,,,,,,,,dddddddddd,,,,,,,d~dT",
      "Tdddddddddwdd,,,,,,,,,,,,dddddddddd,,,,,,,d~dT",
      "Tdddddddddwdd,,,,,,,,,,,,dddddddddd,,,,,,,d~dT",
      "Tdddddddddwdddddddddddddddddddddddd,,,,,,,d~dT",
      "Tdddddddddwdddddddddddddddddddddddd,,,,,,,d~dT",
      "Twwwwwwwwwwdddddddddddddddddddddddd,,,,,,,d~dT",
      "Tdddddddddddddddddddddddddddddddddd,,,,,,,d~dT",
      "TddddddddddddddddddddddddddddddddddddddddddddT",
      "TddddddddddddddddddddddddddddddddddddddddddddT",
      "TddddddddddddddddddddddddddddddddddddddddddddT",
      "TTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTT"
    ],
    "warps": [
      {
        "x": 1,
        "y": 22,
        "zu": "steinfurt",
        "tx": 40,
        "ty": 13
      },
      {
        "x": 44,
        "y": 13,
        "zu": "dunkelstatt",
        "tx": 3,
        "ty": 22
      }
    ],
    "npcs": [
      {
        "x": 18,
        "y": 12,
        "figur": "trainer_f",
        "blick": "down",
        "name": "Schleierläuferin Nika",
        "skript": "k7_trainer1"
      },
      {
        "x": 28,
        "y": 14,
        "figur": "trainer_m",
        "blick": "up",
        "name": "Nachtwächter Emo",
        "skript": "k7_trainer2"
      }
    ],
    "trigger": [
      {
        "x": 4,
        "y": 22,
        "skript": "k7_start",
        "einmal": true
      },
      {
        "x": 35,
        "y": 1,
        "skript": "tafel_stille"
      },
      {
        "x": 1,
        "y": 1,
        "skript": "geheim_nocturnis",
        "einmal": false,
        "bedingung": {
          "alle": [
            {
              "orden": 6
            },
            {
              "nichtFlagge": "waechter_nocturnis"
            }
          ]
        }
      }
    ],
    "gegenstaende": [
      {
        "x": 38,
        "y": 20,
        "name": "Belebung",
        "anzahl": 1
      },
      {
        "x": 5,
        "y": 7,
        "name": "Fangkristall",
        "anzahl": 1
      }
    ],
    "begegnung": [
      [
        35,
        29,
        31,
        25
      ],
      [
        36,
        29,
        31,
        15
      ],
      [
        37,
        30,
        32,
        15
      ],
      [
        31,
        29,
        31,
        10
      ],
      [
        29,
        29,
        31,
        8
      ],
      [
        22,
        30,
        32,
        8
      ],
      [
        5,
        30,
        32,
        5
      ],
      [
        7,
        30,
        32,
        3
      ],
      [
        16,
        29,
        31,
        6
      ],
      [
        34,
        29,
        31,
        5
      ],
      [
        30,
        29,
        31,
        8
      ],
      [
        52,
        29,
        32,
        2
      ],
      [
        53,
        29,
        32,
        5
      ],
      [
        70,
        29,
        32,
        2
      ],
      [
        71,
        29,
        32,
        5
      ],
      [
        88,
        29,
        32,
        2
      ],
      [
        89,
        29,
        32,
        5
      ],
      [
        106,
        29,
        32,
        2
      ],
      [
        107,
        29,
        32,
        5
      ],
      [
        124,
        29,
        32,
        2
      ],
      [
        125,
        29,
        32,
        5
      ],
      [
        142,
        29,
        32,
        2
      ],
      [
        143,
        29,
        32,
        5
      ],
      [
        160,
        29,
        32,
        2
      ],
      [
        161,
        29,
        32,
        5
      ],
      [
        186,
        29,
        32,
        2
      ],
      [
        188,
        29,
        32,
        5
      ],
      [
        213,
        29,
        32,
        2
      ],
      [
        215,
        29,
        32,
        5
      ],
      [
        240,
        29,
        32,
        2
      ],
      [
        242,
        29,
        32,
        5
      ],
      [
        267,
        29,
        32,
        2
      ],
      [
        269,
        29,
        32,
        5
      ],
      [
        294,
        29,
        32,
        2
      ],
      [
        296,
        29,
        32,
        5
      ],
      [
        315,
        29,
        32,
        5
      ],
      [
        324,
        29,
        32,
        5
      ],
      [
        333,
        29,
        32,
        5
      ],
      [
        342,
        29,
        32,
        5
      ],
      [
        351,
        29,
        32,
        5
      ],
      [
        360,
        29,
        32,
        5
      ],
      [
        369,
        29,
        32,
        5
      ],
      [
        378,
        29,
        32,
        5
      ],
      [
        387,
        29,
        32,
        5
      ],
      [
        396,
        29,
        32,
        5
      ]
    ],
    "begegnungsRate": 0.12,
    "kacheln": [
      ","
    ]
  },
  "dunkelstatt": {
    "name": "Dunkelstatt",
    "biome": "schatten",
    "musik": "dorf",
    "mechanik": null,
    "zeilen": [
      "TTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTT",
      "TdddddddddddddddddddddwddddddddddddddddddddT",
      "TdddddddddddddddddddddwddddddddddddddddddddT",
      "Td.RRRR.XXXXXXXXXdddddwddddddddddd.RRRR.dddT",
      "TdRRRRRRXXXXXXXXXdddddwdddddddddddRRRRRRdddT",
      "TdRRRRRRXXWWWWWXXdddddwdddddddddddRRRRRRdddT",
      "TdhHHDHHXWWWWWWWXdddddwdddddddddddhHHDHHdddT",
      "TdHHHDHHXWWWWWWWXdddddwdddddddddddHHHDHHdddT",
      "TdddddddXWWWWWWWXdddddwddddddddddddddwdddddT",
      "TdddddddXWWWYWWWXdddddwddddddddddddddwdddddT",
      "TdddddddddddppppppppppwppppppppwwwwwwwdddddT",
      "TdddddddddddppppppppppppppppppppdddddddddddT",
      "TdddddddddddppppppppppppppKpppppdddddddddddT",
      "TdddddddddddpppppppppppppppppppwwwwwwwwwwwwT",
      "TdddddddddddppppppppppppppppppppdddddddddddT",
      "Tdddddddddddpppp+pppppppppppppppdddddddddddT",
      "Tdddddddddddppppppppppppppppppppdd.RRRR.dddT",
      "TdddddddddddppppppppppwpppppppppddRRRRRRdddT",
      "TddddddddddddwddddddddwdddddddddddRRRRRRdddT",
      "TddddddddddddwddddddddwdddddddddddhHHDHHdddT",
      "TddddddddddddwddddddddwdddddddddddHHHDHHdddT",
      "TddddddddddddwddddddddwddddddddddddddddddddT",
      "TwwwwwwwwwwwwwddddddddwddddddddddddddddddddT",
      "TdddddddddddddddddddddwddddddddddddddddddddT",
      "TdddddddddddddddddddddwddddddddddddddddddddT",
      "TdddddddddddddddddddddwddddddddddddddddddddT",
      "TdddddddddddddddddddddwddddddddddddddddddddT",
      "TTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTT"
    ],
    "warps": [
      {
        "x": 1,
        "y": 22,
        "zu": "k7_wild",
        "tx": 42,
        "ty": 13
      },
      {
        "x": 22,
        "y": 1,
        "zu": "k8_wild",
        "tx": 22,
        "ty": 28
      }
    ],
    "npcs": [
      {
        "x": 12,
        "y": 10,
        "figur": "nyx",
        "blick": "down",
        "name": "Nyx",
        "skript": "arena7_nyx"
      },
      {
        "x": 37,
        "y": 8,
        "figur": "haendler",
        "blick": "down",
        "name": "Händler",
        "skript": "laden"
      },
      {
        "x": 28,
        "y": 14,
        "figur": "mika",
        "blick": "left",
        "name": "Mika",
        "skript": "k7_mika"
      },
      {
        "x": 20,
        "y": 15,
        "figur": "pim",
        "blick": "right",
        "name": "Pim",
        "skript": "pim_k7"
      },
      {
        "x": 30,
        "y": 14,
        "figur": "ela",
        "blick": "down",
        "name": "Schattenläuferin Ela",
        "skript": "story_ela"
      }
    ],
    "trigger": [
      {
        "x": 4,
        "y": 22,
        "skript": "k7_ankunft",
        "einmal": true
      }
    ]
  },
  "k8_wild": {
    "name": "Himmelsstufen",
    "biome": "himmel",
    "musik": "himmel",
    "mechanik": "alles",
    "zeilen": [
      "TTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTT",
      "T.....................w..........................T",
      "TTTTTTTTTTTTTTTTTTT...w...TTTTTTTTTTTTTTTTTTTTTTTT",
      "TTTTTTTTTTTTTTTTTTT...w...TTTTTTTTTTTTTTTTTTTTTTTT",
      "TTTTTTTTTTTTTTTTTTT...w...TTTTTTTTTTTTTTTTTTTTTTTT",
      "TTT...................w.......................TTTT",
      "T~~~~~~~~~~~~~~~~~~~~~?~~~~~~~~~~~~~~~~~~~~~~~~~~T",
      "T~~~~~~~~~~~~~~~~~~~~~?~~~~~~~~~~~~~~~~~~~~~~~~~~T",
      "T...................*.wwww5......................T",
      "T~~~~~~~~~~~~~~~~~~~~~=~~~~~~~~~~~~~~~~~~~~~~~~~~T",
      "T.....................w..........................T",
      "T...............ww3wwwwwww5......................T",
      "T.....................w..........................T",
      "TFFFFFFFFFFFFFFFFFFFFF4FFFFFFFFFFFFFFFFFFFFFFFFFFT",
      "T..,,,,,,,,,,,........w.......,,,,,,,,,,,,,,,,,..T",
      "T..,,,,,,,,,,,........w.......,,,,,,,,,,,,,,,,,..T",
      "T..,,,,,,,,,,,..1w3wwwwwwwww..,,,,,,,,,,,,,,,,,..T",
      "T..,,,,,,,,,,,........w.......,,,,,,,,,,,,,,,,,..T",
      "T..,,,,,,,,,,,........w.......,,,,,,,,,,,,,,,,,..T",
      "T..,,,,,,,,,,,........w.......,,,,,,,,,,,,,,,,,..T",
      "TFFFFFFFFFFFFFFFFFFFFF2FFFFFFFFFFFFFFFFFFFFFFFFFFT",
      "T..,,,,,,,,,,,........w.......,,,,,,,,,,,,,,,,,..T",
      "T..,,,,,,,,,,,........w.......,,,,,,,,,,,,,,,,,..T",
      "T..,,,,,,,,,,,........w.......,,,,,,,,,,,,,,,,,..T",
      "T..,,,,,,,,,,,..1wwwwwwwwwww..,,,,,,,,,,,,,,,,,..T",
      "T..,,,,,,,,,,,........w.......,,,,,,,,,,,,,,,,,..T",
      "T..,,,,,,,,,,,........w.......,,,,,,,,,,,,,,,,,..T",
      "T..,,,,,,,,,,,........w.......,,,,,,,,,,,,,,,,,..T",
      "T.....................w..........................T",
      "T.....................w..........................T",
      "T.....................w..........................T",
      "TTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTT"
    ],
    "warps": [
      {
        "x": 22,
        "y": 30,
        "zu": "dunkelstatt",
        "tx": 22,
        "ty": 3
      },
      {
        "x": 22,
        "y": 1,
        "zu": "himmelsstadt",
        "tx": 22,
        "ty": 26
      }
    ],
    "npcs": [
      {
        "x": 26,
        "y": 17,
        "figur": "trainer_m",
        "blick": "up",
        "name": "Wolkenläufer Sven",
        "skript": "k8_trainer1"
      },
      {
        "x": 26,
        "y": 23,
        "figur": "trainer_f",
        "blick": "up",
        "name": "Sternendeuterin Alia",
        "skript": "k8_trainer2"
      }
    ],
    "trigger": [
      {
        "x": 22,
        "y": 27,
        "skript": "k8_start",
        "einmal": true
      },
      {
        "x": 48,
        "y": 1,
        "skript": "geheim_zephyron",
        "einmal": false,
        "bedingung": {
          "alle": [
            {
              "orden": 7
            },
            {
              "nichtFlagge": "waechter_zephyron"
            }
          ]
        }
      }
    ],
    "gegenstaende": [
      {
        "x": 42,
        "y": 17,
        "name": "Belebung",
        "anzahl": 1
      },
      {
        "x": 5,
        "y": 16,
        "name": "Guter Trank",
        "anzahl": 1
      }
    ],
    "begegnung": [
      [
        35,
        33,
        36,
        20
      ],
      [
        36,
        34,
        37,
        12
      ],
      [
        37,
        34,
        37,
        10
      ],
      [
        13,
        34,
        36,
        10
      ],
      [
        38,
        34,
        37,
        8
      ],
      [
        39,
        35,
        37,
        4
      ],
      [
        34,
        33,
        36,
        8
      ],
      [
        5,
        35,
        37,
        5
      ],
      [
        7,
        35,
        37,
        4
      ],
      [
        9,
        35,
        37,
        3
      ],
      [
        33,
        33,
        36,
        8
      ],
      [
        24,
        33,
        36,
        8
      ],
      [
        54,
        33,
        37,
        2
      ],
      [
        55,
        33,
        37,
        5
      ],
      [
        72,
        33,
        37,
        2
      ],
      [
        73,
        33,
        37,
        5
      ],
      [
        90,
        33,
        37,
        2
      ],
      [
        91,
        33,
        37,
        5
      ],
      [
        108,
        33,
        37,
        2
      ],
      [
        109,
        33,
        37,
        5
      ],
      [
        126,
        33,
        37,
        2
      ],
      [
        127,
        33,
        37,
        5
      ],
      [
        144,
        33,
        37,
        2
      ],
      [
        145,
        33,
        37,
        5
      ],
      [
        162,
        33,
        37,
        2
      ],
      [
        164,
        33,
        37,
        5
      ],
      [
        189,
        33,
        37,
        2
      ],
      [
        191,
        33,
        37,
        5
      ],
      [
        216,
        33,
        37,
        2
      ],
      [
        218,
        33,
        37,
        5
      ],
      [
        243,
        33,
        37,
        2
      ],
      [
        245,
        33,
        37,
        5
      ],
      [
        270,
        33,
        37,
        2
      ],
      [
        272,
        33,
        37,
        5
      ],
      [
        297,
        33,
        37,
        2
      ],
      [
        299,
        33,
        37,
        5
      ],
      [
        316,
        33,
        37,
        5
      ],
      [
        325,
        33,
        37,
        5
      ],
      [
        334,
        33,
        37,
        5
      ],
      [
        343,
        33,
        37,
        5
      ],
      [
        352,
        33,
        37,
        5
      ],
      [
        361,
        33,
        37,
        5
      ],
      [
        370,
        33,
        37,
        5
      ],
      [
        379,
        33,
        37,
        5
      ],
      [
        388,
        33,
        37,
        5
      ],
      [
        397,
        33,
        37,
        5
      ]
    ],
    "begegnungsRate": 0.12,
    "kacheln": [
      ","
    ]
  },
  "himmelsstadt": {
    "name": "Himmelsstadt",
    "biome": "himmel",
    "musik": "dorf",
    "mechanik": null,
    "zeilen": [
      "TTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTT",
      "TTTTTTTT.........TTTTTwTTTTTTTTTTTT..........T",
      "TTTTTTTT.........TTTTTwTTTTTTTTTTTT.......TTTT",
      "TTTTTTTT.........TTTTTwTTTTTTTTTTTT.......TTTT",
      "T..RRRR.XXXXXXXXX.....w.............RRRR..TTTT",
      "T.RRRRRRXXXXXXXXX.....w............RRRRRR.TTTT",
      "T.RRRRRRXXWWWWWXX.....w............RRRRRR.TTTT",
      "T.hHHDHHXWWWWWWWX.....w............hHHDHH.TTTT",
      "T.HHHDHHXWWWWWWWX.....w............HHHDHH.TTTT",
      "T.......XWWWWWWWX.....w...............w...TTTT",
      "T.......XWWWYWWWX.....w...............w......T",
      "T...........ppppppppppwppppppppppwwwwww......T",
      "T...........pppppppppppppppKpppppp...........T",
      "T...........pppppppppppppppppppppp...........T",
      "T...........pppppppppppppppppppppp...........T",
      "T...........pppppppppppppppppppppp...........T",
      "T...........ppppp+pppppppppppppppp...........T",
      "T...........pppppppppppppppppppppp..RRRR.....T",
      "T...........ppppppppppwppppppppppp.RRRRRR....T",
      "T.....................w............RRRRRR....T",
      "T.....................w............hHHDHH....T",
      "T.....................w............HHHDHH....T",
      "T.....................w......................T",
      "T.TTTTTTTTTTTTTTTTTT..w...TTTTTTTTTTTTTTTTTTTT",
      "T.TTTTTTTTTTTTTTTTTT..w...TTTTTTTTTTTTTTTTTTTT",
      "T.TTTTTTTTTTTTTTTTTT..w...TTTTTTTTTTTTTTTTTTTT",
      "T.TTTTTTTTTTTTTTTTTT..w...TTTTTTTTTTTTTTTTTTTT",
      "T.TTTTTTTTTTTTTTTTTT..w...TTTTTTTTTTTTTTTTTTTT",
      "T.TTTTTTTTTTTTTTTTTT..w...TTTTTTTTTTTTTTTTTTTT",
      "TTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTT"
    ],
    "warps": [
      {
        "x": 22,
        "y": 28,
        "zu": "k8_wild",
        "tx": 22,
        "ty": 28
      },
      {
        "x": 22,
        "y": 1,
        "zu": "himmelsturm",
        "tx": 22,
        "ty": 34
      }
    ],
    "npcs": [
      {
        "x": 12,
        "y": 11,
        "figur": "aurel",
        "blick": "down",
        "name": "Aurel",
        "skript": "arena8_aurel"
      },
      {
        "x": 38,
        "y": 9,
        "figur": "haendler",
        "blick": "down",
        "name": "Händler",
        "skript": "laden"
      },
      {
        "x": 29,
        "y": 15,
        "figur": "mika",
        "blick": "left",
        "name": "Mika",
        "skript": "mika5"
      },
      {
        "x": 19,
        "y": 15,
        "figur": "pim",
        "blick": "right",
        "name": "Pim",
        "skript": "pim_k8"
      },
      {
        "x": 30,
        "y": 13,
        "figur": "alva",
        "blick": "down",
        "name": "Chronistin Alva",
        "skript": "chronik_alva"
      }
    ],
    "trigger": [
      {
        "x": 22,
        "y": 25,
        "skript": "k8_ankunft",
        "einmal": true
      }
    ]
  },
  "himmelsturm": {
    "name": "Himmelsturm",
    "biome": "himmel",
    "musik": "himmel",
    "mechanik": "alles",
    "zeilen": [
      "TTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTT",
      "T...I.....w....I.......................T",
      "T.........w............................T",
      "T...I.....w....I.......................T",
      "TFFFFFFFFFwFFFFFFFFFFFFFFFFFFFFFFFFFFFFT",
      "T...,,,,,.w.......~.,,,,,..............T",
      "T...,,,,,.w.......~.,,,,,..............T",
      "T...,,,,,.w.......~.,,,,,..............T",
      "T.........wwwwwwww=wwwwwww5wwww........T",
      "T.................~...........w........T",
      "T.................~.........*.w.*......T",
      "T.................~...........w........T",
      "T~~~~~~~~~~~~~~~~~~~~~~~~~~~~~?~~~~~~~~T",
      "T.........w...................w........T",
      "T...,,,,,.w.................*.w.*......T",
      "T...,,,,,.w...................w..,,,,..T",
      "T...,,,,,.w...................w..,,,,..T",
      "T...,,,,,.wwwwwwwwwwwwwwwwwwwww..,,,,..T",
      "T...,,,,,.w......................,,,,..T",
      "T.........w............................T",
      "TFFFFFFFFF2FFFFFFFFFFFFFFFFFFFFFFFFFFFFT",
      "T.........w...........w................T",
      "T.........wwwwwwwwwwwwwwwwww1..........T",
      "T...,,,,,.............w................T",
      "T...,,,,,.............w.,,,,,,,,,,,,,..T",
      "T...,,,,,...........3.w.,,,,,,,,,,,,,..T",
      "T...,,,,,.............w.,,,,,,,,,,,,,..T",
      "TFFFFFFFFFFFFFFFFFFFFF4FFFFFFFFFFFFFFFFT",
      "T.....................w................T",
      "T.....,,,,,,,,,,,.....w.......,,,,,,,..T",
      "T.....,,,,,,,,,,,.....wwwwww3.,,,,,,,..T",
      "T.....,,,,,,,,,,,.....w.......,,,,,,,..T",
      "T.....,,,,,,,,,,,.....w.......,,,,,,,..T",
      "T.....,,,,,,,,,,,.....w.......,,,,,,,..T",
      "T.....,,,,,,,,,,,.....w.......,,,,,,,..T",
      "T.....................w................T",
      "T.....................w................T",
      "TTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTT"
    ],
    "warps": [
      {
        "x": 22,
        "y": 36,
        "zu": "himmelsstadt",
        "tx": 22,
        "ty": 3
      }
    ],
    "npcs": [
      {
        "x": 20,
        "y": 31,
        "figur": "mika",
        "blick": "right",
        "name": "Mika",
        "skript": "turm_mika"
      },
      {
        "x": 24,
        "y": 31,
        "figur": "oda",
        "blick": "left",
        "name": "Tante Oda",
        "skript": "turm_oda"
      },
      {
        "x": 24,
        "y": 33,
        "figur": "jule",
        "blick": "left",
        "name": "Kapitänin Jule",
        "skript": "turm_jule"
      },
      {
        "x": 10,
        "y": 2,
        "figur": "veyr",
        "blick": "down",
        "name": "Veyr",
        "skript": "finale_veyr"
      }
    ],
    "trigger": [
      {
        "x": 22,
        "y": 33,
        "skript": "turm_start",
        "einmal": true
      }
    ],
    "gegenstaende": [
      {
        "x": 4,
        "y": 34,
        "name": "Belebung",
        "anzahl": 1
      },
      {
        "x": 5,
        "y": 6,
        "name": "Guter Trank",
        "anzahl": 1
      }
    ],
    "begegnung": [
      [
        37,
        38,
        41,
        20
      ],
      [
        36,
        38,
        41,
        12
      ],
      [
        38,
        39,
        42,
        12
      ],
      [
        39,
        39,
        42,
        8
      ],
      [
        13,
        38,
        41,
        8
      ],
      [
        34,
        38,
        41,
        10
      ],
      [
        9,
        39,
        42,
        8
      ],
      [
        5,
        40,
        42,
        5
      ],
      [
        7,
        40,
        42,
        5
      ],
      [
        35,
        38,
        41,
        12
      ],
      [
        56,
        38,
        42,
        2
      ],
      [
        57,
        38,
        42,
        5
      ],
      [
        58,
        38,
        42,
        2
      ],
      [
        74,
        38,
        42,
        2
      ],
      [
        75,
        38,
        42,
        5
      ],
      [
        76,
        38,
        42,
        2
      ],
      [
        92,
        38,
        42,
        2
      ],
      [
        93,
        38,
        42,
        5
      ],
      [
        94,
        38,
        42,
        2
      ],
      [
        110,
        38,
        42,
        2
      ],
      [
        111,
        38,
        42,
        5
      ],
      [
        112,
        38,
        42,
        2
      ],
      [
        128,
        38,
        42,
        2
      ],
      [
        129,
        38,
        42,
        5
      ],
      [
        130,
        38,
        42,
        2
      ],
      [
        146,
        38,
        42,
        2
      ],
      [
        147,
        38,
        42,
        5
      ],
      [
        148,
        38,
        42,
        2
      ],
      [
        165,
        38,
        42,
        2
      ],
      [
        167,
        38,
        42,
        5
      ],
      [
        168,
        38,
        42,
        2
      ],
      [
        192,
        38,
        42,
        2
      ],
      [
        194,
        38,
        42,
        5
      ],
      [
        195,
        38,
        42,
        2
      ],
      [
        219,
        38,
        42,
        2
      ],
      [
        221,
        38,
        42,
        5
      ],
      [
        222,
        38,
        42,
        2
      ],
      [
        246,
        38,
        42,
        2
      ],
      [
        248,
        38,
        42,
        5
      ],
      [
        249,
        38,
        42,
        2
      ],
      [
        273,
        38,
        42,
        2
      ],
      [
        275,
        38,
        42,
        5
      ],
      [
        276,
        38,
        42,
        2
      ],
      [
        300,
        38,
        42,
        2
      ],
      [
        302,
        38,
        42,
        5
      ],
      [
        303,
        38,
        42,
        2
      ],
      [
        317,
        38,
        42,
        5
      ],
      [
        326,
        38,
        42,
        5
      ],
      [
        335,
        38,
        42,
        5
      ],
      [
        344,
        38,
        42,
        5
      ],
      [
        353,
        38,
        42,
        5
      ],
      [
        362,
        38,
        42,
        5
      ],
      [
        371,
        38,
        42,
        5
      ],
      [
        380,
        38,
        42,
        5
      ],
      [
        389,
        38,
        42,
        5
      ]
    ],
    "begegnungsRate": 0.12,
    "kacheln": [
      ","
    ]
  }
};
