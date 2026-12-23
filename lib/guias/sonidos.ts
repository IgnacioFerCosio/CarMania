/**
 * Sonidos de fallas típicas: /guias/sonidos. Es a donde llevan los botones
 * "Escuchar" de los ebooks (docs/ebook), porque los lectores de PDF del
 * celular no reproducen audio adentro del archivo.
 *
 * Los `id` están impresos en los PDF ya vendidos: no se cambian ni se borran.
 *
 * Los audios están en /public/sonidos/, a -16 LUFS. Cada uno anota en `fuente`
 * de dónde sale y con qué derecho se usa: licencia libre (CC0) o permiso escrito
 * del autor para uso comercial. Sin una de las dos, no se sube.
 */
export type SonidoFalla = {
  id: string;
  titulo: string;
  cuando: string;
  revisar: string;
  urgente: boolean;
  audio: string;
  fuente: string;
};

export const SONIDOS: readonly SonidoFalla[] = [
  {
    id: 'frenos',
    titulo: 'Chillido al frenar',
    cuando: 'Agudo, cuando pisás el freno.',
    revisar: 'Pastillas gastadas. Si dura dos frenadas, puede ser polvo o humedad.',
    urgente: false,
    audio: '/sonidos/frenos.mp3',
    fuente: 'https://freesound.org/people/WavJunction.com/sounds/456764/ (CC0)',
  },
  {
    id: 'raspado',
    titulo: 'Raspado metálico al frenar',
    cuando: 'Áspero, como metal contra metal, cuando pisás el freno.',
    revisar: 'Pastillas terminadas que ya tocan el disco. No sigas andando.',
    urgente: true,
    audio: '/sonidos/raspado.mp3',
    fuente: 'https://www.youtube.com/watch?v=hT6RsyOBQAo (permiso escrito del autor)',
  },
  {
    id: 'golpeteo',
    titulo: 'Golpeteo del motor',
    cuando: 'Sigue el ritmo del motor y se apura cuando acelerás.',
    revisar: 'Nivel y presión de aceite. Apagá el motor y no sigas andando.',
    urgente: true,
    audio: '/sonidos/golpeteo.mp3',
    fuente: 'https://freesound.org/people/jlstaples/sounds/535073/ (CC0)',
  },
  {
    id: 'correa',
    titulo: 'Chillido al arrancar en frío',
    cuando: 'Agudo, apenas arranca. A veces se va cuando calienta.',
    revisar: 'Correa de accesorios: si patina, está floja o gastada.',
    urgente: false,
    audio: '/sonidos/correa.mp3',
    fuente: 'https://freesound.org/people/unfa/sounds/180031/ (CC0)',
  },
  {
    id: 'suspension',
    titulo: 'Crujido de la suspensión',
    cuando: 'Al pasar un lomo de burro o cuando alguien se sube.',
    revisar: 'Bujes, rótulas o topes de la suspensión.',
    urgente: false,
    audio: '/sonidos/suspension.mp3',
    fuente: 'https://freesound.org/people/nmscher/sounds/86234/ (CC0)',
  },
  {
    id: 'pozos',
    titulo: 'Golpe seco en los pozos',
    cuando: 'Un golpe corto cada vez que agarrás un pozo.',
    revisar: 'Bujes, bieletas y amortiguadores.',
    urgente: false,
    audio: '/sonidos/pozos.mp3',
    fuente: 'https://www.youtube.com/watch?v=8QcJjiGyASQ (permiso escrito del autor)',
  },
  {
    id: 'homocinetica',
    titulo: 'Clac clac al doblar a fondo',
    cuando: 'Se repite mientras doblás con el volante a tope y acelerás.',
    revisar: 'Junta homocinética.',
    urgente: false,
    audio: '/sonidos/homocinetica.mp3',
    fuente: 'https://www.youtube.com/watch?v=-TztOu3E5To (permiso escrito del autor)',
  },
  {
    id: 'ruleman',
    titulo: 'Zumbido que crece con la velocidad',
    cuando: 'Más fuerte cuanto más rápido vas.',
    revisar: 'Rulemán de rueda o cubierta gastada despareja.',
    urgente: false,
    audio: '/sonidos/ruleman.mp3',
    fuente: 'https://www.youtube.com/watch?v=nnqZZ0d-ccQ (permiso escrito del autor)',
  },
  {
    id: 'escape',
    titulo: 'Escape más ruidoso de golpe',
    cuando: 'El motor suena mucho más fuerte de un día para el otro.',
    revisar: 'Caño o silenciador roto.',
    urgente: false,
    audio: '/sonidos/escape.mp3',
    fuente: 'https://freesound.org/people/mcweigert/sounds/390744/ (CC0)',
  },
  {
    id: 'arranque',
    titulo: 'Intenta arrancar y no prende',
    cuando: 'Gira, pero no llega a encender.',
    revisar: 'Batería, motor de arranque o combustible.',
    urgente: false,
    audio: '/sonidos/arranque.mp3',
    fuente: 'https://freesound.org/people/cognito%20perceptu/sounds/17706/ (CC0)',
  },
];
