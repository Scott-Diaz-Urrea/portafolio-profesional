// Agenda, correos y registro de clientes del portafolio. Corre en la cuenta de Google del dueño (Apps Script).
// Instalación: ver servidor/README.md. Se instala sola en la primera visita.
const CONF = {
  marca: 'BrainCore',  // aparece en los correos
  nombre: 'Brian Scott Diaz',
  telefono: '+56 9 3614 7926',
  sitio: 'https://scott-diaz-urrea.github.io/portafolio-profesional/',
  // Bloques en que aceptas reuniones, por día (0 domingo ... 6 sábado).
  horario: { 1: [['19:00', '21:00']], 2: [['19:00', '21:00']], 3: [['19:00', '21:00']], 4: [['19:00', '21:00']], 5: [], 6: [['10:00', '13:00']] },
  minutos: 30,
  avisoHoras: 20,      // anticipación mínima para agendar
  dias: 14,            // hasta cuántos días adelante
  topeDiario: 25       // máximo de solicitudes al día, contra abusos
};
// Mismos precios que el cotizador de la página: si cambias uno, cambia el otro.
const PRECIOS = {
  pagina: { m: 'una página web', base: 250000, sem: [1, 2], t: [['una sola página', 0, 0], ['de 2 a 5 páginas', 150000, 1], ['de 6 a 10 páginas', 300000, 2]] },
  catalogo: { m: 'un catálogo con pedidos', base: 450000, sem: [2, 4], t: [['hasta 50 productos', 0, 0], ['de 51 a 200 productos', 150000, 1], ['más de 200 productos', 300000, 2]] },
  reservas: { m: 'reservas en línea', base: 600000, sem: [3, 5], t: [['una o dos personas atienden', 0, 0], ['de 3 a 6 personas atienden', 200000, 1], ['más de 6 personas atienden', 400000, 2]] },
  parcelas: { m: 'una página para vender parcelas', base: 900000, sem: [3, 5], t: [['un proyecto', 0, 0], ['dos o tres proyectos', 150000, 1], ['cuatro o más proyectos', 300000, 2]] },
  sistema: { m: 'un sistema de gestión', base: 1500000, sem: [6, 10], t: [['un área', 0, 0], ['dos o tres áreas', 900000, 3], ['toda la empresa', 2000000, 6]] }
};
const EXTRAS = { textos: ['ayuda con textos y fotos', 80000, 0], datos: ['pasar datos desde Excel', 150000, 1], conexion: ['conectar un sistema que ya usas', 300000, 1] };
const PLAZOS = ['lo antes posible', 'en los próximos tres meses', 'sin apuro, estoy viendo opciones'];
const NECESIDADES = ['una página web', 'reservas en línea', 'un catálogo con pedidos', 'un sistema de gestión', 'automatizar tareas', 'modernizar un sistema antiguo', 'orientación, aún no lo tengo claro'];
// Qué conviene tener a mano en la reunión, según lo que pidió.
const PREPARA = {
  'una página web': ['Qué quieres que haga quien la visite: escribirte, llamarte o comprar', 'Una o dos páginas que te gusten', 'Si ya tienes dominio, logo, fotos o textos'],
  'reservas en línea': ['Cómo tomas las horas hoy', 'Cuántas personas atienden y en qué horario', 'Tus servicios y cuánto dura cada uno'],
  'un catálogo con pedidos': ['Cuántos productos vendes, más o menos', 'Cómo recibes los pedidos hoy', 'Si haces despacho, retiro o ambos'],
  'un sistema de gestión': ['El proceso que más tiempo te quita', 'Las planillas o programas que usas hoy', 'Cuántas personas lo usarían'],
  'automatizar tareas': ['La tarea que más repites y cada cuánto', 'Los programas o planillas que usas en ella', 'Un ejemplo real, sin datos privados'],
  'modernizar un sistema antiguo': ['Qué sistema es y desde cuándo lo usas', 'Qué funciona bien y qué te complica', 'Si tienes acceso a sus datos y a quien lo hizo'],
  'orientación, aún no lo tengo claro': ['Qué parte de tu negocio te quita más tiempo', 'Un ejemplo reciente de ese problema', 'Qué te gustaría lograr']
};
const TEMARIO = ['Primero me cuentas cómo trabajas hoy y qué necesitas', 'Después vemos opciones y resolvemos tus dudas', 'Al final acordamos el siguiente paso; si te sirve, preparo una propuesta escrita'];
const COLUMNAS = ['Fecha', 'Estado', 'Nombre', 'Correo', 'Teléfono', 'Negocio', 'Necesita', 'Reunión', 'Enlace', 'Cotización', 'Recordatorio', 'Notas'];
const ESTADOS = ['Cotizó', 'Reunión agendada', 'Preparar propuesta', 'Propuesta enviada', 'Aceptada', 'En desarrollo', 'Entregado', 'Descartado'];
// Pestaña de propuestas. En Estado, «Ver antes» y «Enviar» son órdenes; el resto son situaciones.
const PROP = ['Estado', 'Cliente', 'Correo', 'Título', 'Qué resuelve', 'Incluye', 'No incluye', 'Valor total', 'Forma de pago', 'Plazo', 'Válida hasta', 'Aviso', 'Enlace', 'Aceptada el', 'Aceptada por', 'Copia enviada', 'Clave'];
const ESTADOS_PROP = ['Borrador', 'Ver antes', 'Enviar', 'Enviada', 'Aceptada', 'Anulada'];
// Punto de partida de cada borrador: lo mismo que promete el cotizador.
const BORRADOR = {
  pagina: ['Tu página web', ['Diseño a la medida para celular y computador', 'Botón de WhatsApp y datos de contacto', 'Una ronda de correcciones', 'La dejo publicada en internet']],
  catalogo: ['Tu catálogo con pedidos', ['Productos por categoría, con fotos y precios', 'Carro que arma el pedido en tu WhatsApp', 'Despacho o retiro', 'Dos rondas de correcciones', 'Lo dejo publicado en internet']],
  reservas: ['Tus reservas en línea', ['Página donde tus clientes eligen día y hora', 'Agenda por persona, con bloqueos', 'Ficha e historial de cada cliente', 'Dos rondas de correcciones', 'Capacitación y puesta en marcha']],
  parcelas: ['Tu página para vender parcelas', ['Maqueta 3D para armar la parcela', 'Ficha de cada proyecto, con fotos y precios', 'Visitas y diseños que llegan a tu WhatsApp', 'Dos rondas de correcciones', 'La dejo publicada en internet']],
  sistema: ['Tu sistema de gestión', ['Clientes, ventas, inventario o cobros, según tu caso', 'Usuarios con permisos', 'Informes', 'Dos rondas de correcciones por etapa', 'Entregas por etapas y capacitación']]
};
const VERSION = '2';   // súbela si cambia la instalación: se vuelve a instalar sola
const ZONA = 'America/Santiago';

function doGet() { return json_(proteger_(() => { lista_(); return { ok: true, horas: horasLibres_() }; })); }

function doPost(e) {
  return json_(proteger_(() => {
    const texto = (e && e.postData && e.postData.contents) || '';
    if (texto.length > 5000) throw falla_('Solicitud demasiado larga.');
    let d; try { d = JSON.parse(texto); } catch (x) { throw falla_('Solicitud inválida.'); }
    if (d.sitio_web) return { ok: true };            // trampa para robots
    lista_();
    if (d.accion === 'verPropuesta') return verPropuesta_(d);
    if (d.accion === 'aceptarPropuesta') return aceptarPropuesta_(d);
    if (d.accion === 'preguntarPropuesta') return preguntarPropuesta_(d);
    const p = persona_(d);
    if (d.accion === 'reservar') return reservar_(p, d);
    if (d.accion === 'cotizar') return cotizar_(p, d);
    throw falla_('Solicitud desconocida.');
  }));
}

function reservar_(p, d) {
  if (NECESIDADES.indexOf(d.necesidad) < 0) throw falla_('Elige qué necesitas.');
  const candado = LockService.getScriptLock(); candado.waitLock(15000);
  try {
    const hora = String(d.hora || '');
    if (horasLibres_().indexOf(hora) < 0) throw falla_('Esa hora se acaba de ocupar. Elige otra.', 'ocupada');
    frenar_(p.correo);
    const ini = fecha_(hora), fin = new Date(ini.getTime() + CONF.minutos * 60000);
    const ev = Calendar.Events.insert({
      summary: 'Conversación sobre ' + tema_(d.necesidad) + ': ' + p.nombre + ' y ' + CONF.nombre,
      description: ['Videollamada de ' + CONF.minutos + ' minutos, sin costo ni compromiso.', 'Tema: ' + d.necesidad + '.',
        'QUÉ VEREMOS\n' + TEMARIO.map(x => '• ' + x).join('\n'), 'TEN A MANO, SI PUEDES\n' + PREPARA[d.necesidad].map(x => '• ' + x).join('\n'),
        'PARA ENTRAR\nUsa el enlace de Google Meet de esta invitación, desde el celular o el computador.', 'SI NECESITAS CAMBIAR LA HORA\nEscríbeme a ' + yo_() + ' o por WhatsApp al ' + CONF.telefono + '.', CONF.sitio].join('\n\n'),
      start: { dateTime: ini.toISOString(), timeZone: ZONA }, end: { dateTime: fin.toISOString(), timeZone: ZONA },
      attendees: [{ email: p.correo, displayName: p.nombre }],
      conferenceData: { createRequest: { requestId: Utilities.getUuid(), conferenceSolutionKey: { type: 'hangoutsMeet' } } }
    }, 'primary', { conferenceDataVersion: 1, sendUpdates: 'all' });
    const enlace = ev.hangoutLink || '', cuando = bonita_(ini);
    // La reunión ya existe: si algo de aquí falla, se avisa al dueño y no al cliente.
    const fallos = [], intenta = (que, f) => { try { f(); } catch (e) { console.error(que, e); fallos.push(que); } };
    intenta('anotar en la planilla', () => guardar_({ Estado: 'Reunión agendada', p: p, Necesita: d.necesidad, 'Reunión': ini, Enlace: enlace }));
    intenta('enviar la confirmación', () => correo_(p.correo, 'Nuestra conversación: ' + cuando, 'Hola ' + p.nombre + ':', [
      'Tu reunión quedó confirmada. Estos son los detalles:'
    ].concat(detalle_(ini, d.necesidad), [   // sin el negocio: es texto libre y serviría para enviar publicidad a terceros
      { titulo: 'Qué veremos', lista: TEMARIO }, { titulo: 'Ten a mano, si puedes', lista: PREPARA[d.necesidad] },
      { titulo: 'Si necesitas cambiar la hora', texto: 'Responde este correo o escríbeme por WhatsApp al ' + CONF.telefono + '. También te llegará la invitación de Google Calendar para que quede en tu agenda.' }
    ]), enlace && ['Entrar a la videollamada', enlace]));
    intenta('avisarte', () => correo_(yo_(), 'Reunión nueva: ' + p.nombre + ', ' + cuando, p.nombre + ' agendó contigo', detalle_(ini, d.necesidad, p.negocio || 'no lo indicó').concat([['Correo', p.correo], ['Teléfono', p.telefono || 'no lo dejó']], fallos.length ? ['Atención, no se pudo: ' + fallos.join(', ') + '.'] : []), enlace && ['Entrar a la videollamada', enlace]));
    return { ok: true, cuando: cuando };
  } finally { candado.releaseLock(); }
}

function cotizar_(p, d) {
  const c = calcular_(d), plazo = PLAZOS.indexOf(d.plazo) < 0 ? '' : 'Para cuándo: ' + d.plazo; frenar_(p.correo);
  guardar_({ Estado: 'Cotizó', p: p, Necesita: c.que, 'Cotización': c.rango + ', ' + c.semanas, Notas: plazo });
  correo_(p.correo, 'Tu cotización referencial', 'Hola ' + p.nombre + ':', [
    'Esta es la referencia que calculaste en mi página.', 'Lo que necesitas: ' + c.que + '.', 'Valor referencial: ' + c.rango + '.', 'Plazo: ' + c.semanas + '.',
    'Es un pago único, con impuestos incluidos: 50% al empezar y 50% al entregar. Los sistemas se pagan por etapas.', 'El precio final va por escrito antes de empezar. Dominio, alojamiento y servicios de terceros se pagan aparte, a tu nombre.', 'Durante 30 días después de la entrega corrijo sin costo cualquier falla de lo acordado.',
    'Si quieres afinarla, agenda 30 minutos conmigo. No te compromete a nada.'
  ], ['Agendar una conversación', CONF.sitio + '#contacto']);
  correo_(yo_(), 'Cotización nueva: ' + p.nombre, p.nombre + ' pidió su cotización', ficha_(p).concat(['Necesita: ' + c.que, c.rango, c.semanas], plazo ? [plazo] : []));
  return { ok: true };
}

// El precio se calcula aquí: nunca se confía en el monto que envía el navegador.
function calcular_(d) {
  const c = Object.prototype.hasOwnProperty.call(PRECIOS, d.tipo) && PRECIOS[d.tipo], t = c && c.t[Number(d.tam)];
  if (!t) throw falla_('Elige qué quieres cotizar.');
  const ex = (Array.isArray(d.extras) ? d.extras : []).filter((x, i, a) => Object.prototype.hasOwnProperty.call(EXTRAS, x) && a.indexOf(x) === i).map(x => EXTRAS[x]);
  const bajo = c.base + t[1] + ex.reduce((s, x) => s + x[1], 0), alto = Math.round(bajo * 1.4 / 10000) * 10000, s = t[2] + ex.reduce((a, x) => a + x[2], 0);
  return { que: [c.m + ' (' + t[0] + ')'].concat(ex.map(x => x[0])).join(', '), rango: 'entre ' + peso_(bajo) + ' y ' + peso_(alto), semanas: 'unas ' + (c.sem[0] + s) + ' a ' + (c.sem[1] + s) + ' semanas' };
}

function horasLibres_() {
  const ahora = Date.now(), min = ahora + CONF.avisoHoras * 3600000, base = Utilities.formatDate(new Date(ahora), ZONA, 'yyyy-MM-dd').split('-').map(Number), sale = [];
  const hasta = new Date(ahora + (CONF.dias + 1) * 86400000);
  const r = Calendar.Freebusy.query({ timeMin: new Date(ahora).toISOString(), timeMax: hasta.toISOString(), items: [{ id: 'primary' }] }).calendars.primary;
  if (!r || (r.errors && r.errors.length)) throw new Error('No se pudo leer el calendario');
  const ocupado = (r.busy || []).map(b => [new Date(b.start).getTime(), new Date(b.end).getTime()]);
  for (let i = 0; i <= CONF.dias; i++) {
    const dia = new Date(Date.UTC(base[0], base[1] - 1, base[2] + i)), f = dia.toISOString().slice(0, 10);
    (CONF.horario[dia.getUTCDay()] || []).forEach(b => {
      for (let m = min_(b[0]); m + CONF.minutos <= min_(b[1]); m += CONF.minutos) {
        const h = f + 'T' + ('0' + Math.floor(m / 60)).slice(-2) + ':' + ('0' + m % 60).slice(-2), a = fecha_(h).getTime(), z = a + CONF.minutos * 60000;
        if (a >= min && z <= hasta.getTime() && !ocupado.some(o => o[0] < z && a < o[1])) sale.push(h);
      }
    });
  }
  return sale;
}

// Se ejecuta sola cada hora: recuerda la reunión el día anterior.
function recordatorios() {
  const h = hoja_(), v = h.getDataRange().getValues(), c = n => COLUMNAS.indexOf(n), ahora = Date.now();
  for (let i = 1; i < v.length; i++) {
    const r = v[i], cuando = r[c('Reunión')], falta = cuando instanceof Date ? cuando.getTime() - ahora : -1;
    if (r[c('Estado')] !== 'Reunión agendada' || r[c('Recordatorio')] || falta <= 0 || falta > 86400000) continue;
    correo_(r[c('Correo')], 'Mañana conversamos: ' + bonita_(cuando), 'Hola ' + limpio_(r[c('Nombre')]) + ':', ['Te recuerdo nuestra reunión:'].concat(detalle_(cuando, limpio_(r[c('Necesita')])), PREPARA[r[c('Necesita')]] ? [{ titulo: 'Ten a mano, si puedes', lista: PREPARA[r[c('Necesita')]] }] : [], [{ titulo: 'Si no puedes', texto: 'Responde este correo o escríbeme por WhatsApp al ' + CONF.telefono + ' y buscamos otra hora.' }]), r[c('Enlace')] && ['Entrar a la videollamada', r[c('Enlace')]]);
    h.getRange(i + 1, c('Recordatorio') + 1).setValue(new Date());
  }
}

// Se ejecuta sola cada mañana: tu informe del día.
function informeDiario() {
  const v = hoja_().getDataRange().getValues().slice(1), c = n => COLUMNAS.indexOf(n), f = x => Utilities.formatDate(x, ZONA, 'yyyy-MM-dd'), hoy = f(new Date());
  const linea = r => limpio_(r[c('Nombre')]) + ' (' + limpio_(r[c('Correo')]) + '): ' + limpio_(r[c('Necesita')]);
  const hoyR = v.filter(r => r[c('Reunión')] instanceof Date && f(r[c('Reunión')]) === hoy && r[c('Estado')] === 'Reunión agendada').map(r => bonita_(r[c('Reunión')]) + ' con ' + linea(r));
  const viejo = Date.now() - 3 * 86400000, sigue = v.filter(r => ['Cotizó', 'Propuesta enviada'].indexOf(r[c('Estado')]) >= 0 && r[c('Fecha')] instanceof Date && r[c('Fecha')].getTime() < viejo).map(linea);
  const P = hojaP_(), pronto = f(new Date(Date.now() + 2 * 86400000));
  const vencen = (P ? P.getDataRange().getValues().slice(1) : []).map(x => ({ x: x, c: copia_({ 'Copia enviada': x[PROP.indexOf('Copia enviada')] }) })).filter(o => o.x[0] === 'Enviada' && o.c && o.c.vence >= hoy && o.c.vence <= pronto).map(o => o.c.cliente + ': ' + o.c.titulo + ', hasta el ' + dia_(o.c.vence));
  if (!hoyR.length && !sigue.length && !vencen.length) return;
  correo_(yo_(), 'Tu día: ' + hoyR.length + ' reuniones, ' + sigue.length + ' por retomar', 'Buenos días', [].concat(hoyR.length ? ['Reuniones de hoy:'].concat(hoyR) : [], sigue.length ? ['Conviene escribirles (más de 3 días sin avance):'].concat(sigue) : [], vencen.length ? ['Propuestas por vencer:'].concat(vencen) : []), ['Abrir mi planilla', SpreadsheetApp.openById(prop_('HOJA')).getUrl()]);
}

// ---------- Propuestas ----------

// Se ejecuta sola cuando cambias una celda de la planilla.
function alEditar(e) {
  const r = e && e.range;
  if (!r || r.getNumRows() !== 1 || r.getNumColumns() !== 1 || r.getRow() < 2 || r.getColumn() > 2) return;
  const h = r.getSheet(), id = h.getSheetId(), fila = r.getRow(), v = r.getValue();
  if (id === hoja_().getSheetId()) { if (r.getColumn() === 2 && v === 'Preparar propuesta') conCandado_(() => borrador_(h, fila)); }
  else if (id === hojaP_().getSheetId() && r.getColumn() === 1) conCandado_(() => ordenar_(h, fila, v));
}

// Crea el borrador con lo que ya se sabe del cliente. No inventa valor ni forma de pago.
function borrador_(h, fila) {
  const v = h.getRange(fila, 1, 1, COLUMNAS.length).getValues()[0], c = n => limpio_(v[COLUMNAS.indexOf(n)]), P = hojaP_(), correo = c('Correo');
  const hay = P.getDataRange().getValues().slice(1).some(x => x[0] === 'Borrador' && limpio_(x[2]) === correo);
  if (hay) return;
  const k = Object.keys(PRECIOS).filter(x => c('Necesita').indexOf(PRECIOS[x].m) === 0)[0], b = BORRADOR[k] || ['', []], sem = c('Cotización').match(/unas (\d+ a \d+ semanas)/);
  const f = { Estado: 'Borrador', Cliente: c('Nombre'), Correo: correo, 'Título': b[0], Incluye: b[1].concat('30 días de corrección de fallas, sin costo').join('\n'), 'No incluye': 'Dominio y alojamiento\nServicios de terceros\nCambios fuera de lo acordado', 'Forma de pago': k === 'sistema' ? 'Por etapas, según lo acordado' : '50% al empezar\n50% al entregar', Plazo: sem ? sem[1] : '', 'Válida hasta': new Date(Date.now() + 15 * 86400000), Aviso: 'Completa la fila y elige «Ver antes» en Estado.' };
  P.appendRow(PROP.map(n => f[n] === undefined ? '' : celda_(f[n])));
}

function ordenar_(h, fila, orden) {
  const p = leer_(h, fila), copia = copia_(p);
  if (p['Aceptada el']) return poner_(h, fila, { Estado: 'Aceptada', Aviso: 'Ya fue aceptada. Para cambiar algo, crea otra fila.' });
  if (orden !== 'Ver antes' && orden !== 'Enviar') return;
  const antes = copia ? 'Enviada' : 'Borrador', c = contenido_(p);
  if (c.faltan.length) return poner_(h, fila, { Estado: antes, Aviso: 'Revisa: ' + c.faltan.join(', ') + '.' });
  const claves = p.Clave ? String(p.Clave).split('|') : [clave_(), clave_()], url = CONF.sitio + 'propuesta.html#';
  if (orden === 'Ver antes') return poner_(h, fila, { Clave: claves.join('|'), Estado: antes, Enlace: url + claves[1], Aviso: 'Abre el enlace para verla como tu cliente. Esta versión no se ha enviado.' });
  c.datos.version = (copia ? copia.version : 0) + 1;
  poner_(h, fila, { Clave: claves.join('|'), 'Copia enviada': JSON.stringify(c.datos), Enlace: url + claves[0] });
  try {
    correo_(limpio_(p.Correo).trim(), (c.datos.version > 1 ? 'Propuesta actualizada: ' : 'Tu propuesta: ') + c.datos.titulo, 'Hola ' + c.datos.cliente + ':', [
      'Preparé tu propuesta. Ahí ves qué incluye, cuánto cuesta y cuándo estaría lista.', 'Puedes aceptarla o hacerme preguntas desde la misma página.', 'Es válida hasta el ' + dia_(c.datos.vence) + '. El enlace es personal: compártelo solo con quien deba decidir.'
    ], ['Ver mi propuesta', url + claves[0]]);
  } catch (e) { console.error(e); return poner_(h, fila, { Estado: antes, 'Copia enviada': copia ? JSON.stringify(copia) : '', Aviso: 'No se pudo enviar el correo. Inténtalo otra vez.' }); }
  poner_(h, fila, { Estado: 'Enviada', Aviso: 'Enviada el ' + bonita_(new Date()) + (c.datos.version > 1 ? ' (versión ' + c.datos.version + ')' : '') });
  estadoCliente_(limpio_(p.Correo), 'Propuesta enviada');
}

// Valida la fila y la deja lista para mostrar.
function contenido_(p) {
  const t = (n, m) => limpio_(p[n]).trim().slice(0, m), lista = n => limpio_(p[n]).split('\n').map(x => x.replace(/^[-•*\s]+/, '').trim().slice(0, 300)).filter(Boolean).slice(0, 30);
  const crudo = p['Valor total'], valor = typeof crudo === 'number' ? crudo : Number(String(crudo).replace(/[$.\s]/g, '')), v = p['Válida hasta'], vence = v instanceof Date ? iso_(v) : '';
  const datos = { cliente: t('Cliente', 80), titulo: t('Título', 120), resumen: t('Qué resuelve', 1200), incluye: lista('Incluye'), noIncluye: lista('No incluye'), valor: valor, pago: t('Forma de pago', 500), plazo: t('Plazo', 200), vence: vence }, faltan = [];
  if (!datos.cliente) faltan.push('falta el cliente');
  if (!CORREO.test(t('Correo', 121).toLowerCase())) faltan.push('el correo no es válido');
  if (!datos.titulo) faltan.push('falta el título');
  if (!datos.incluye.length) faltan.push('falta qué incluye');
  if (!(Number.isInteger(valor) && valor >= 10000)) faltan.push('escribe el valor completo sin puntos, por ejemplo 600000');
  if (!datos.pago) faltan.push('falta la forma de pago');
  if (!datos.plazo) faltan.push('falta el plazo');
  if (!vence) faltan.push('falta la fecha de vencimiento'); else if (vence < iso_(new Date())) faltan.push('la fecha de vencimiento ya pasó');
  return { datos: datos, faltan: faltan };
}

function buscar_(clave) {
  clave = String(clave || '');
  if (/^[a-f0-9]{32}$/.test(clave)) {
    const h = hojaP_(), v = h.getDataRange().getValues(), k = PROP.indexOf('Clave');
    for (let i = 1; i < v.length; i++) {
      const c = String(v[i][k]).split('|'), n = c.indexOf(clave);
      if (n >= 0) return { h: h, fila: i + 1, p: leer_(h, i + 1), previa: n === 1 };
    }
  }
  throw falla_('No encontré esta propuesta. Revisa que el enlace esté completo.');
}
function vista_(x) {
  if (x.previa) return { ok: true, previa: true, estado: 'enviada', propuesta: contenido_(x.p).datos };
  const c = copia_(x.p), lista = !!x.p['Aceptada el'];
  if (!c || (!lista && x.p.Estado !== 'Enviada')) throw falla_('Esta propuesta no está disponible. Escríbeme y la vemos.');
  return { ok: true, estado: lista ? 'aceptada' : c.vence < iso_(new Date()) ? 'vencida' : 'enviada', propuesta: c, aceptada: lista ? { por: limpio_(x.p['Aceptada por']), el: bonita_(x.p['Aceptada el']) } : null };
}
function verPropuesta_(d) { return vista_(buscar_(d.clave)); }

function aceptarPropuesta_(d) {
  return conCandado_(() => {
    const x = buscar_(d.clave), v = vista_(x), c = v.propuesta;
    if (v.previa) throw falla_('Es una vista previa: no se puede aceptar.');
    if (v.estado === 'aceptada') return v;                       // repetir no la acepta dos veces
    if (v.estado === 'vencida') throw falla_('Esta propuesta venció. Escríbeme y la actualizo.');
    if (Number(d.version) !== c.version) throw falla_('La propuesta cambió. Vuelve a cargar la página para ver la versión actual.', 'cambio');
    const nombre = nombre_(d.nombre);
    if (nombre.length < 5 || nombre.indexOf(' ') < 0) throw falla_('Escribe tu nombre y apellido.');
    if (d.acepta !== true) throw falla_('Marca que leíste y aceptas la propuesta.');
    const cuando = new Date(), correo = limpio_(x.p.Correo).trim();
    poner_(x.h, x.fila, { 'Aceptada el': cuando, 'Aceptada por': nombre, Estado: 'Aceptada', Aviso: 'Aceptó la versión ' + c.version + '.' });
    SpreadsheetApp.flush();
    // Ya quedó aceptada: un problema con los correos no se le muestra al cliente.
    const intenta = f => { try { f(); } catch (e) { console.error('aceptación', e); poner_(x.h, x.fila, { Aviso: 'Aceptada, pero falló un correo o el estado del cliente. Escríbele tú.' }); } };
    intenta(() => estadoCliente_(correo, 'Aceptada'));
    const detalle = ['Propuesta: ' + c.titulo + ' (versión ' + c.version + ').'].concat(c.resumen ? [c.resumen] : [], ['Incluye: ' + c.incluye.join('; ') + '.'], c.noIncluye.length ? ['No incluye: ' + c.noIncluye.join('; ') + '.'] : [], ['Valor total, con impuestos: ' + peso_(c.valor) + '.', 'Forma de pago: ' + c.pago, 'Plazo: ' + c.plazo, 'Aceptada por ' + nombre + ', ' + bonita_(cuando) + ', hora de Chile.']);
    intenta(() => correo_(correo, 'Propuesta aceptada: ' + c.titulo, 'Gracias, ' + nombre + ':', ['Recibí tu aceptación. Esta es tu copia.'].concat(detalle, ['Te escribiré para coordinar el inicio.'])));
    intenta(() => correo_(yo_(), 'Aceptaron tu propuesta: ' + c.titulo, nombre + ' aceptó', ['Correo: ' + correo].concat(detalle), ['Abrir mi planilla', libro_().getUrl()], correo));
    return { ok: true, estado: 'aceptada', propuesta: c, aceptada: { por: nombre, el: bonita_(cuando) } };
  });
}

function preguntarPropuesta_(d) {
  const x = buscar_(d.clave), v = vista_(x), texto = String(d.mensaje || '').trim().slice(0, 1500), correo = limpio_(x.p.Correo).trim();
  if (v.previa) throw falla_('Es una vista previa: no se envían preguntas.');
  if (texto.length < 5) throw falla_('Escribe tu pregunta.');
  const C = CacheService.getScriptCache(), k = 'q:' + d.clave, n = Number(C.get(k) || 0);
  if (n >= 5) throw falla_('Ya recibí varias preguntas tuyas. Te respondo pronto.');
  C.put(k, String(n + 1), 21600);
  correo_(yo_(), 'Pregunta sobre: ' + v.propuesta.titulo, v.propuesta.cliente + ' pregunta', texto.split('\n').filter(Boolean).concat(['Responde este correo y le llegará a ' + correo + '.']), null, correo);
  return { ok: true };
}

function estadoCliente_(correo, estado) {
  const h = hoja_(), v = h.getDataRange().getValues();
  for (let i = v.length - 1; i > 0; i--) if (limpio_(v[i][3]).toLowerCase() === correo.trim().toLowerCase()) return h.getRange(i + 1, 2).setValue(estado);
}
function leer_(h, fila) { const v = h.getRange(fila, 1, 1, PROP.length).getValues()[0], o = {}; PROP.forEach((n, i) => { o[n] = v[i]; }); return o; }
function poner_(h, fila, o) { Object.keys(o).forEach(n => h.getRange(fila, PROP.indexOf(n) + 1).setValue(celda_(o[n]))); }
function copia_(p) { try { return p['Copia enviada'] ? JSON.parse(p['Copia enviada']) : null; } catch (e) { return null; } }
function conCandado_(f) { const c = LockService.getScriptLock(); c.waitLock(20000); try { return f(); } finally { SpreadsheetApp.flush(); c.releaseLock(); } }
const clave_ = () => Utilities.getUuid().replace(/-/g, '');
const iso_ = d => Utilities.formatDate(d, ZONA, 'yyyy-MM-dd');
const dia_ = f => bonita_(fecha_(f + 'T12:00')).replace(/ a las .*/, '');

// Crea la planilla y los avisos automáticos. Se puede repetir sin duplicar nada.
function instalar() {
  const P = PropertiesService.getScriptProperties();
  if (!P.getProperty('HOJA')) P.setProperty('HOJA', SpreadsheetApp.create('Clientes del portafolio').getId());
  const L = libro_(), h = hoja_(), opciones = o => SpreadsheetApp.newDataValidation().requireValueInList(o).build();
  L.setSpreadsheetTimeZone(ZONA);
  if (h.getLastRow() === 0) { h.appendRow(COLUMNAS); h.setFrozenRows(1); }
  if (h.getName() !== 'Clientes') h.setName('Clientes');
  h.getRange(2, 2, 998, 1).setDataValidation(opciones(ESTADOS));
  let q = L.getSheetByName('Propuestas');
  if (!q) { q = L.insertSheet('Propuestas', 1); q.appendRow(PROP); q.setFrozenRows(1); q.hideColumns(PROP.indexOf('Copia enviada') + 1, 2); }
  q.getRange(2, 1, 990, 1).setDataValidation(opciones(ESTADOS_PROP));
  q.getRange(2, PROP.indexOf('Valor total') + 1, 990, 1).setNumberFormat('0');
  q.getRange(2, PROP.indexOf('Válida hasta') + 1, 990, 1).setNumberFormat('dd-mm-yyyy');
  ScriptApp.getProjectTriggers().forEach(t => { if (['recordatorios', 'informeDiario', 'alEditar'].indexOf(t.getHandlerFunction()) >= 0) ScriptApp.deleteTrigger(t); });
  ScriptApp.newTrigger('recordatorios').timeBased().everyHours(1).create();
  ScriptApp.newTrigger('informeDiario').timeBased().everyDays(1).atHour(8).create();
  ScriptApp.newTrigger('alEditar').forSpreadsheet(L).onEdit().create();
  P.setProperty('LISTO', VERSION);
  Logger.log('Listo. Horas libres encontradas: ' + horasLibres_().length + '. Planilla: ' + L.getUrl());
}

const CORREO = /^[a-z0-9._%+-]+@[a-z0-9-]+(\.[a-z0-9-]+)+$/;
const nombre_ = n => String(n || '').replace(/[^\p{L}\p{M}' -]/gu, ' ').replace(/\s+/g, ' ').trim().slice(0, 50);
function persona_(d) {
  const nombre = nombre_(d.nombre), correo = String(d.correo || '').trim().toLowerCase();
  if (nombre.length < 2) throw falla_('Escribe tu nombre.');
  if (correo.length > 120 || !CORREO.test(correo)) throw falla_('Revisa tu correo.');
  if (d.acepta !== true) throw falla_('Necesito tu autorización para usar estos datos.');
  return { nombre: nombre, correo: correo, telefono: String(d.telefono || '').replace(/[^\d+ ]/g, '').slice(0, 20), negocio: String(d.negocio || '').replace(/\s+/g, ' ').trim().slice(0, 80) };
}
function frenar_(correo) {
  const c = CacheService.getScriptCache(), P = PropertiesService.getScriptProperties(), hoy = Utilities.formatDate(new Date(), ZONA, 'yyyy-MM-dd');
  const k = 'c:' + correo, n = Number(c.get(k) || 0), g = String(P.getProperty('TOPE') || '').split('|'), t = g[0] === hoy ? Number(g[1]) : 0;
  if (n >= 3 || t >= CONF.topeDiario) throw falla_('Recibí muchas solicitudes seguidas. Escríbeme por WhatsApp.');
  c.put(k, String(n + 1), 21600); P.setProperty('TOPE', hoy + '|' + (t + 1));
}
const celda_ = v => typeof v === 'string' && /^[=+\-@\t]/.test(v) ? "'" + v : v;   // evita fórmulas en la planilla
function guardar_(x) {
  const f = Object.assign({ Fecha: new Date(), Nombre: x.p.nombre, Correo: x.p.correo, 'Teléfono': x.p.telefono, Negocio: x.p.negocio }, x);
  hoja_().appendRow(COLUMNAS.map(n => f[n] === undefined ? '' : celda_(f[n])));
}
function correo_(para, asunto, saludo, lineas, boton, responder) {
  const e = s => String(s).replace(/[&<>"']/g, c => '&#' + c.charCodeAt(0) + ';');
  // Una línea puede ser texto, un dato [rótulo, valor] o un bloque { titulo, lista | texto }.
  const parte = l => typeof l === 'string' ? '<p style="margin:0 0 12px">' + e(l) + '</p>'
    : Array.isArray(l) ? '<p style="margin:0;padding:9px 0;border-bottom:1px solid #d6e3f7"><span style="color:#3d5475;font-size:14px">' + e(l[0]) + '</span><br><b>' + e(l[1]) + '</b></p>'
    : '<p style="margin:24px 0 6px;font-weight:bold;font-size:17px">' + e(l.titulo) + '</p>' + (l.lista ? '<ul style="margin:0;padding-left:20px">' + l.lista.map(x => '<li style="margin:0 0 6px">' + e(x) + '</li>').join('') + '</ul>' : '<p style="margin:0 0 12px">' + e(l.texto) + '</p>');
  const html = '<div style="background:#f4f8ff;padding:28px 16px;font-family:Arial,sans-serif;color:#0a1b32"><div style="max-width:540px;margin:auto;background:#fff;border-radius:18px;overflow:hidden"><div style="background:#0057e6;color:#fff;padding:20px 28px;font-size:18px;font-weight:bold">' + e(CONF.marca) + '</div><div style="padding:26px 28px;font-size:16px;line-height:1.6"><p style="font-size:20px;font-weight:bold;margin:0 0 12px">' + e(saludo) + '</p>' +
    lineas.map(parte).join('') + (boton ? '<p style="margin:22px 0 6px"><a href="' + e(boton[1]) + '" style="background:#0c2445;color:#fff;text-decoration:none;font-weight:bold;padding:14px 24px;border-radius:99px;display:inline-block">' + e(boton[0]) + '</a></p>' : '') + '</div></div></div>';
  const plano = l => typeof l === 'string' ? l : Array.isArray(l) ? l[0] + ': ' + l[1] : l.titulo + '\n' + (l.lista ? l.lista.map(x => '- ' + x).join('\n') : l.texto);
  MailApp.sendEmail({ to: para, subject: asunto, name: CONF.nombre + ' · ' + CONF.marca, replyTo: responder || yo_(), htmlBody: html, body: [saludo].concat(lineas.map(plano), boton ? [boton[0] + ': ' + boton[1]] : []).join('\n\n') });
}
const tema_ = n => n.split(',')[0];
function detalle_(ini, necesidad, negocio) {
  const b = bonita_(ini).split(' a las '), fin = bonita_(new Date(ini.getTime() + CONF.minutos * 60000)).split(' a las ')[1];
  return [['Día', b[0].charAt(0).toUpperCase() + b[0].slice(1) + ' de ' + iso_(ini).slice(0, 4)], ['Hora', 'De ' + b[1] + ' a ' + fin + ', hora de Chile (' + CONF.minutos + ' minutos)'], ['Dónde', 'Videollamada por Google Meet'], ['Tema', necesidad.charAt(0).toUpperCase() + necesidad.slice(1)]].concat(negocio ? [['Negocio', negocio]] : [], [['Costo', 'Sin costo ni compromiso']]);
}
const ficha_ = p => ['Correo: ' + p.correo, 'Teléfono: ' + (p.telefono || 'no lo dejó'), 'Negocio: ' + (p.negocio || 'no lo indicó')];
const limpio_ = v => String(v).replace(/^'/, '');
const min_ = t => { const p = t.split(':').map(Number); return p[0] * 60 + p[1]; };
const fecha_ = h => Utilities.parseDate(h, ZONA, "yyyy-MM-dd'T'HH:mm");
const peso_ = n => '$' + String(n).replace(/\B(?=(\d{3})+$)/g, '.');
const prop_ = k => PropertiesService.getScriptProperties().getProperty(k);
// Si falta instalar, se instala sola en la primera visita.
function lista_() {
  if (prop_('LISTO') === VERSION) return;
  const candado = LockService.getScriptLock(); candado.waitLock(20000);
  try { if (prop_('LISTO') !== VERSION) instalar(); }
  catch (e) { console.error('instalar', e); throw falla_('La agenda aún no está lista. Escríbeme por WhatsApp.'); }
  finally { candado.releaseLock(); }
}
const libro_ = () => SpreadsheetApp.openById(prop_('HOJA'));
const hoja_ = () => { const l = libro_(); return l.getSheetByName('Clientes') || l.getSheets()[0]; };
const hojaP_ = () => libro_().getSheetByName('Propuestas');
const yo_ = () => Session.getEffectiveUser().getEmail();
function bonita_(d) {
  const p = Utilities.formatDate(d, ZONA, 'u|d|M|HH:mm').split('|');
  return ['', 'lunes', 'martes', 'miércoles', 'jueves', 'viernes', 'sábado', 'domingo'][p[0]] + ' ' + p[1] + ' de ' + ['', 'enero', 'febrero', 'marzo', 'abril', 'mayo', 'junio', 'julio', 'agosto', 'septiembre', 'octubre', 'noviembre', 'diciembre'][p[2]] + ' a las ' + p[3];
}
function falla_(m, codigo) { const e = new Error(m); e.visible = true; e.codigo = codigo; return e; }
function proteger_(f) { try { return f(); } catch (e) { if (!e.visible) console.error(e); return { ok: false, error: e.visible ? e.message : 'No pude completar la solicitud. Escríbeme por WhatsApp.', codigo: e.codigo }; } }
const json_ = o => ContentService.createTextOutput(JSON.stringify(o)).setMimeType(ContentService.MimeType.JSON);
