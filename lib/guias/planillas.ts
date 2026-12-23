/**
 * Planillas para completar en el celular: /guias/planillas/<guia>. Es a donde
 * llevan los botones "Completala en el celular" de los ebooks (docs/ebook).
 *
 * Los `id` de cada planilla y las tres rutas están impresos en los PDF ya
 * vendidos: no se cambian ni se borran. Los `id` de los campos son la clave de
 * lo que cada cliente tiene guardado en su celular: cambiarlos le borra datos.
 *
 * Lo que escribe el cliente nunca sale del celular por su cuenta. Nada de esto
 * va a un servidor, a los pixels ni a la URL.
 */
export type Campo = { id: string; label: string; plata?: true };
export type Cuenta = 'comparables' | 'precios' | 'arreglos' | 'gastado' | 'presupuesto' | 'costoReal';

type Base = { id: string; titulo: string; ayuda: string };
export type Ficha = Base & {
  tipo: 'ficha';
  campos: readonly Campo[];
  /** Nombre de cada copia ("Auto" → Auto 1, Auto 2...). Sin esto, hay una sola. */
  copia?: string;
  /** Copias que se ven al entrar. */
  copias?: number;
  cuenta?: Cuenta;
};
export type Checklist = Base & {
  tipo: 'checklist';
  opciones: readonly string[];
  grupos: readonly { titulo: string; puntos: readonly string[] }[];
  /** Qué hacer con lo que no dio OK, del más grave al más leve. */
  resultado: readonly { puntos: readonly number[]; texto: string }[];
  resto: string;
};
export type Planilla = Ficha | Checklist;
export type GuiaPlanillas = { id: string; libro: string; planillas: readonly Planilla[] };

export const PLANILLAS_VENDER: GuiaPlanillas = {
  id: 'vender',
  libro: 'No regales tu auto',
  planillas: [
    {
      tipo: 'ficha',
      id: 'comparables',
      titulo: 'Avisos comparables',
      ayuda: 'Misma versión, mismo año y kilómetros parecidos. Todos en la misma moneda.',
      copia: 'Aviso',
      copias: 3,
      cuenta: 'comparables',
      campos: [
        { id: 'precio', label: 'Precio', plata: true },
        { id: 'km', label: 'Km' },
        { id: 'vende', label: 'Particular o agencia' },
        { id: 'estado', label: 'Estado' },
        { id: 'fecha', label: 'Fecha en que lo vi' },
      ],
    },
    {
      tipo: 'ficha',
      id: 'precios',
      titulo: 'Mis tres números',
      ayuda: 'Escribilos antes de recibir a nadie.',
      cuenta: 'precios',
      campos: [
        { id: 'publicacion', label: 'Publicación', plata: true },
        { id: 'objetivo', label: 'Objetivo', plata: true },
        { id: 'minimo', label: 'Mínimo', plata: true },
        { id: 'agencia', label: 'Mejor cotización de agencia', plata: true },
      ],
    },
    {
      tipo: 'ficha',
      id: 'arreglos',
      titulo: 'Arreglar o avisar',
      ayuda: 'La cuenta de los dos números, trabajo por trabajo.',
      copia: 'Trabajo',
      copias: 2,
      cuenta: 'arreglos',
      campos: [
        { id: 'que', label: 'Qué hay que arreglar' },
        { id: 'cuesta', label: 'Cuesta arreglarlo', plata: true },
        { id: 'descuentan', label: 'Me descuentan si lo dejo', plata: true },
      ],
    },
    {
      tipo: 'checklist',
      id: 'checklist',
      titulo: 'Checklist de 30 puntos',
      ayuda: 'Con el auto frío, de día y en un lugar plano.',
      opciones: ['OK', 'Arreglar', 'Avisar'],
      grupos: [
      { titulo: 'Exterior', puntos: [
        'Paragolpes firmes y sin partes sueltas',
        'Bollos y rayones anotados y fotografiados',
        'Pintura sin zonas peladas ni manchas de óxido',
        'Puertas, capó y baúl abren, cierran y quedan parejos',
        'Vidrios y parabrisas sin roturas',
        'Faros transparentes y todas las luces funcionando',
        'Escobillas y lavaparabrisas en condiciones',
      ] },
      { titulo: 'Ruedas', puntos: [
        'Cubiertas sin cortes ni globos y por encima del indicador de desgaste',
        'Desgaste parejo en todo el ancho de cada cubierta',
        'Rueda de auxilio, crique y llave en su lugar',
      ] },
      { titulo: 'Interior', puntos: [
        'Sin olor a humedad ni a cigarrillo',
        'Tablero y plásticos limpios, con las marcas anotadas',
        'Butacas limpias y regulaciones funcionando',
        'Los cinturones traban y se enrollan bien',
        'Levantavidrios, cierre, espejos y bocina funcionando',
        'Aire acondicionado y calefacción funcionando',
        'Pantalla, audio y cámara funcionando, si tiene',
      ] },
      { titulo: 'Mecánica', puntos: [
        'Nivel de aceite correcto, medido como indica el manual',
        'Refrigerante en nivel (con el motor frío: nunca abras el circuito en caliente)',
        'Sin manchas en el piso después de una noche estacionado',
        'Arranca en frío sin dificultad',
        'Los testigos se encienden al dar contacto y se apagan al arrancar',
        'Frena derecho, sin ruidos ni vibraciones',
        'La dirección no tira y los cambios entran bien',
      ] },
      { titulo: 'Papeles', puntos: [
        'Título, cédulas y DNI de los titulares a mano',
        'Informe de dominio reciente, sin prendas ni embargos',
        'Patente y multas consultadas',
        'Revisión técnica y, si tiene, GNC al día',
        'Carpeta de services y hoja resumen listas',
        'Segunda llave y manual ubicados',
      ] },
      ],
      resultado: [
        { puntos: [5, 6, 8, 14, 23, 24], texto: 'Es seguridad. Va primero, antes que cualquier estética.' },
        { puntos: [25, 26, 27, 28], texto: 'No publiques todavía.' },
      ],
      resto: 'Pasalo por la cuenta de "Arreglar o avisar".',
    },
    {
      tipo: 'ficha',
      id: 'auto',
      titulo: 'Datos del auto',
      ayuda: 'Se completa una sola vez.',
      campos: [
        { id: 'modelo', label: 'Marca y modelo' },
        { id: 'version', label: 'Versión' },
        { id: 'anio', label: 'Año' },
        { id: 'patente', label: 'Patente' },
        { id: 'motor', label: 'Motor' },
      ],
    },
    {
      tipo: 'ficha',
      id: 'services',
      titulo: 'Planilla de services',
      ayuda: 'Una ficha por trabajo, siempre con kilómetros.',
      copia: 'Service',
      copias: 1,
      cuenta: 'gastado',
      campos: [
        { id: 'fecha', label: 'Fecha' },
        { id: 'km', label: 'Km' },
        { id: 'trabajo', label: 'Trabajo realizado' },
        { id: 'repuestos', label: 'Repuestos (marca y especificación)' },
        { id: 'taller', label: 'Taller' },
        { id: 'costo', label: 'Costo', plata: true },
        { id: 'proximo', label: 'Próximo (fecha o km)' },
        { id: 'comprobante', label: 'Comprobante guardado' },
      ],
    },
    {
      tipo: 'ficha',
      id: 'vencimientos',
      titulo: 'Vencimientos',
      ayuda: 'Anotá la fecha y poné un aviso en el calendario un mes antes.',
      campos: [
        { id: 'vtv', label: 'Revisión técnica' },
        { id: 'seguro', label: 'Seguro' },
        { id: 'patente', label: 'Patente' },
        { id: 'licencia', label: 'Licencia de conducir' },
        { id: 'matafuego', label: 'Matafuego' },
        { id: 'gnc', label: 'GNC, si tiene' },
        { id: 'distribucion', label: 'Distribución (años y km)' },
      ],
    },
  ],
};

export const PLANILLAS_MECANICO: GuiaPlanillas = {
  id: 'mecanico',
  libro: 'Que no te versee el mecánico',
  planillas: [
    {
      tipo: 'ficha',
      id: 'auto',
      titulo: 'Mi auto',
      ayuda: 'Se completa una sola vez y te sirve en cada taller.',
      campos: [
        { id: 'modelo', label: 'Marca, modelo y versión' },
        { id: 'motor', label: 'Año y motor' },
        { id: 'patente', label: 'Patente' },
        { id: 'aceite', label: 'Aceite (especificación)' },
        { id: 'presion', label: 'Presión adelante y atrás' },
        { id: 'correa', label: 'Correa o cadena' },
        { id: 'distUltima', label: 'Distribución: última vez' },
        { id: 'distProxima', label: 'Distribución: próxima' },
        { id: 'bateria', label: 'Batería: fecha' },
        { id: 'cubiertas', label: 'Cubiertas: fecha' },
        { id: 'taller', label: 'Taller y teléfono' },
        { id: 'grua', label: 'Grúa: teléfono y nº de póliza' },
      ],
    },
    {
      tipo: 'ficha',
      id: 'sintoma',
      titulo: 'Mi síntoma',
      ayuda: 'Completala y mandásela al taller con el pedido de turno.',
      campos: [
        { id: 'que', label: 'Qué pasa' },
        { id: 'donde', label: 'Dónde' },
        { id: 'cuando', label: 'Cuándo' },
        { id: 'desde', label: 'Desde cuándo' },
        { id: 'antes', label: 'Qué pasó antes' },
        { id: 'siempre', label: '¿Siempre o a veces?' },
        { id: 'video', label: '¿Hay video?' },
      ],
    },
    {
      tipo: 'ficha',
      id: 'autorizado',
      titulo: 'Lo que autoricé',
      ayuda: 'Una ficha por cada vez que dejás el auto.',
      copia: 'Autorización',
      copias: 1,
      campos: [
        { id: 'fecha', label: 'Fecha y km' },
        { id: 'taller', label: 'Taller' },
        { id: 'trabajo', label: 'Trabajo autorizado' },
        { id: 'maximo', label: 'Precio máximo', plata: true },
        { id: 'entrega', label: 'Fecha de entrega' },
        { id: 'garantia', label: 'Garantía' },
      ],
    },
    {
      tipo: 'checklist',
      id: 'checklist',
      titulo: 'Checklist de 30 puntos',
      ayuda: 'Con el motor frío y en un lugar plano. Lo que falla es tu próxima tarea.',
      opciones: ['OK', 'Falla'],
      grupos: [
      { titulo: 'Lo que sé de mi auto', puntos: [
        'Tengo el manual, en papel o en el celular',
        'Sé qué especificación de aceite lleva',
        'Sé si tiene correa o cadena de distribución',
        'Tengo la fecha y los kilómetros del último cambio de distribución',
        'Sé cuándo toca el próximo service',
        'Sé qué presión llevan las cubiertas',
      ] },
      { titulo: 'Bajo el capó', puntos: [
        'Nivel de aceite entre las dos marcas',
        'Refrigerante entre mínimo y máximo, mirado en frío',
        'Líquido de frenos entre mínimo y máximo',
        'Batería firme y sin sulfato en los bornes',
        'Sin manchas ni humedad nuevas en el motor',
        'Agua en el lavaparabrisas',
      ] },
      { titulo: 'Ruedas', puntos: [
        'Presión correcta en las cuatro',
        'Auxilio inflado',
        'Dibujo por encima del indicador de desgaste',
        'Desgaste parejo en todo el ancho',
        'Sin globos, cortes ni alambres a la vista',
        'Crique, llave y tuerca de seguridad en el auto',
      ] },
      { titulo: 'Al arrancar y andar', puntos: [
        'Todos los testigos se prenden al dar contacto',
        'Todos se apagan al arrancar',
        'El motor arranca sin esfuerzo',
        'El pedal de freno está firme',
        'Frena derecho y sin ruidos',
        'El volante no vibra ni tira para un lado',
        'Sin golpes en los pozos',
      ] },
      { titulo: 'Mi plan B', puntos: [
        'Tengo un taller elegido',
        'Tengo el teléfono de la grúa guardado',
        'Tengo una carpeta con las facturas',
        'Balizas, chaleco y matafuego vigente en el auto',
        'Tengo un ahorro, aunque sea chico, para el auto',
      ] },
      ],
      resultado: [
        { puntos: [9, 15, 17, 22, 23], texto: 'Es seguridad. No uses el auto hasta que lo revisen.' },
        { puntos: [20], texto: 'Buscá qué luz es en el capítulo 2. Si es roja, no sigas.' },
        { puntos: [7, 8, 13], texto: 'Corregilo hoy y controlá si vuelve a bajar.' },
        { puntos: [11, 19, 21, 24, 25], texto: 'Pedí turno en estos días.' },
        { puntos: [4], texto: 'Averigualo esta semana. Es una de las roturas más caras.' },
      ],
      resto: 'Resolvé dos puntos por mes.',
    },
    {
      tipo: 'ficha',
      id: 'trabajos',
      titulo: 'Mis trabajos',
      ayuda: 'Una ficha por cada trabajo que le hacen al auto.',
      copia: 'Trabajo',
      copias: 1,
      cuenta: 'gastado',
      campos: [
        { id: 'fecha', label: 'Fecha y km' },
        { id: 'que', label: 'Qué se hizo' },
        { id: 'repuestos', label: 'Repuestos y marca' },
        { id: 'taller', label: 'Taller' },
        { id: 'costo', label: 'Costo', plata: true },
        { id: 'proximo', label: 'Próximo control' },
      ],
    },
  ],
};

export const PLANILLAS_COMPRAR: GuiaPlanillas = {
  id: 'comprar',
  libro: 'No compres un problema',
  planillas: [
    {
      tipo: 'ficha',
      id: 'presupuesto',
      titulo: 'Cuánto puedo gastar',
      ayuda: 'Completala antes de mirar un solo aviso.',
      cuenta: 'presupuesto',
      campos: [
        { id: 'total', label: 'Plata total disponible', plata: true },
        { id: 'transferencia', label: 'Transferencia, sellos e informes', plata: true },
        { id: 'seguro', label: 'Seguro del primer mes', plata: true },
        { id: 'patente', label: 'Patente', plata: true },
        { id: 'revision', label: 'Revisión previa del mecánico', plata: true },
        { id: 'puesta', label: 'Puesta a punto', plata: true },
        { id: 'reserva', label: 'Reserva para imprevistos', plata: true },
      ],
    },
    {
      tipo: 'ficha',
      id: 'autos',
      titulo: 'Comparar autos',
      ayuda: 'Una ficha por auto. El costo total real se suma solo.',
      copia: 'Auto',
      copias: 3,
      cuenta: 'costoReal',
      campos: [
        { id: 'modelo', label: 'Modelo, versión y año' },
        { id: 'km', label: 'Km' },
        { id: 'patente', label: 'Patente' },
        { id: 'precio', label: 'Precio pedido', plata: true },
        { id: 'duenos', label: 'Dueños' },
        { id: 'distribucion', label: 'Distribución: fecha y factura' },
        { id: 'hacerle', label: 'Hay que hacerle' },
        { id: 'arreglos', label: 'Costo de arreglos', plata: true },
        { id: 'transferencia', label: 'Transferencia', plata: true },
        { id: 'seguro', label: 'Seguro por mes', plata: true },
        { id: 'nocierra', label: 'Lo que no me cierra' },
      ],
    },
    {
      tipo: 'checklist',
      id: 'checklist',
      titulo: 'Checklist de 30 puntos',
      ayuda: 'De día, sin lluvia y con el motor frío. Antes de ver otro auto, mandate la planilla y empezá de nuevo.',
      opciones: ['OK', 'Falla'],
      grupos: [
      { titulo: 'Por fuera', puntos: [
        'Separaciones parejas entre puertas, capó y baúl',
        'Mismo tono de pintura en todas las piezas',
        'Tornillos de capó y puertas sin marcas',
        'Sin burbujas de óxido en zócalos y guardabarros',
        'Faros, vidrios y cristales grabados con la patente',
        'Hueco del auxilio sin chapa arrugada ni agua',
        'Cubiertas parejas, con dibujo y fecha razonable',
      ] },
      { titulo: 'Por dentro', puntos: [
        'Volante, pedales y butaca coinciden con los kilómetros',
        'Sin olor a humedad ni barro bajo las alfombras',
        'Testigos que prenden y apagan, incluido el de airbag',
        'Vidrios, espejos, cierre y luces funcionando',
        'Aire frío y calefacción',
        'Cinturones que traban y se enrollan',
        'Dos llaves, manual y auxilio',
      ] },
      { titulo: 'Motor', puntos: [
        'Estaba frío cuando llegué',
        'Aceite en nivel y sin grumos',
        'Refrigerante en nivel, limpio y con color',
        'Sin pérdidas en el motor ni en el piso',
        'Arranca rápido y queda parejo',
        'Sin humo azul, negro ni blanco persistente',
      ] },
      { titulo: 'Manejo', puntos: [
        'Embrague y cambios suaves, incluida la reversa',
        'Frena derecho, sin vibrar',
        'Sin golpes en los pozos ni clac al doblar',
        'El volante no vibra ni tira',
        'Temperatura estable al volver',
      ] },
      { titulo: 'Papeles', puntos: [
        'Firma el titular, con DNI, o alguien con un poder verificado',
        'Informe de dominio pedido por mí, sin prendas ni embargos',
        'Números de motor y chasis iguales a los papeles',
        'Multas y patente consultadas',
        'Facturas que respaldan kilómetros y distribución',
      ] },
      ],
      resultado: [
        { puntos: [26, 28], texto: 'No lo compres.' },
        { puntos: [27], texto: 'No señes hasta que esté resuelto y verificado por vos.' },
        { puntos: [1, 6, 8, 9, 10, 16, 17, 20, 22, 25], texto: 'No avances sin la opinión de tu mecánico.' },
      ],
      resto: 'Ponele un precio y restalo de tu oferta.',
    },
  ],
};

export const GUIAS_PLANILLAS = [PLANILLAS_VENDER, PLANILLAS_MECANICO, PLANILLAS_COMPRAR] as const;
