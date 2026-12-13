/* ====== A PASSAGE TO INDIA · SECUENCIA ======
   Los textos de las tarjetas están en tarjetas.md (build.py los convierte en tarjetas.js).
   Aquí va el orden de la historia: {card:'nombre'} · {video:'archivo de media/video'} · {game:'archivo de juegos'}. */
window.VERSION='v3.3';
window.HISTORIA_SONG='s4';   // la canción de la portada y las tarjetas
window.GIFT_NAMES=['Matteo','Lenú','Juan','María','Juliette'];   // en el orden en que se consiguen
window.SECUENCIA=[
 {card:'intro'},
 {card:'puerta1'},
 {card:'l1'},
 {game:'01-propinas'},
 {card:'w1'},
 {card:'l2'},
 {video:'musicos'},
 {game:'02-ritmo'},
 {card:'w2'},
 {card:'l3'},
 {video:'bangles'},
 {game:'03-pulseras'},
 {card:'w3'},
 {card:'l4'},
 {video:'juguetes'},
 {game:'04-cruzar'},
 {card:'cruzado'},
 {card:'l5'},
 {video:'callejon'},
 {game:'05-seguir'},
 {card:'w5'},
 {card:'l6'},
 {card:'amir'},
 {game:'06-regateo'},
 {card:'w6'},
 {card:'l7'},
 {video:'tuktuk'},
 {game:'07-tuktuk'},
 {card:'puerta2'},
 {card:'l8'},
 {game:'08-empacar'},
 {card:'final'},
 {finale:true},
 {card:'creditos'},
 {card:'bonus_unlock'},
 {card:'bonus'},
 {card:'bonus_2242'},
 {card:'bonus_2243'},
 {card:'bonus_2252'},
 {card:'bonus_2253'},
 {card:'bonus_2254'},
 {card:'bonus_2255'},
 {card:'bonus_2256'},
 {card:'bonus_2257'},
 {card:'bonus_aeropuerto'},
 {card:'bonus_fin'},
 {ending:true},
];
// al rendirse (I give up o SKIP): título y frase de abajo. Si te saltas el último juego (la maleta), sale SHAME_ULTIMO, sin frase.
window.SHAME_TITULO='Shame on you';
window.SHAME_SUB="You don't deserve to be in India.";
window.SHAME_ULTIMO='Put@ quien lea esto';
