// Agenda, correos y registro de clientes del portafolio. Corre en la cuenta de Google del dueño (Apps Script).
// Instalación: ver servidor/README.md. Se instala sola en la primera visita.
const CONF = {
  nombre: 'Brian Scott Diaz',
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
  sistema: { m: 'un sistema de gestión', base: 1500000, sem: [6, 10], t: [['un área', 0, 0], ['dos o tres áreas', 900000, 3], ['toda la empresa', 2000000, 6]] }
};
const EXTRAS = { textos: ['ayuda con textos y fotos', 80000, 0], datos: ['pasar datos desde Excel', 150000, 1], conexion: ['conectar un sistema que ya usas', 300000, 1] };
const NECESIDADES = ['una página web', 'reservas en línea', 'un catálogo con pedidos', 'un sistema de gestión', 'automatizar tareas', 'modernizar un sistema antiguo', 'orientación, aún no lo tengo claro'];
const COLUMNAS = ['Fecha', 'Estado', 'Nombre', 'Correo', 'Teléfono', 'Negocio', 'Necesita', 'Reunión', 'Enlace', 'Cotización', 'Recordatorio', 'Notas'];
const ZONA = 'America/Santiago';

function doGet() { return json_(proteger_(() => { lista_(); return { ok: true, horas: horasLibres_() }; })); }

function doPost(e) {
  return json_(proteger_(() => {
    const texto = (e && e.postData && e.postData.contents) || '';
    if (texto.length > 5000) throw falla_('Solicitud demasiado larga.');
    let d; try { d = JSON.parse(texto); } catch (x) { throw falla_('Solicitud inválida.'); }
    if (d.sitio_web) return { ok: true };            // trampa para robots
    lista_();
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
      summary: 'Conversación: ' + p.nombre + ' y ' + CONF.nombre,
      description: 'Necesita: ' + d.necesidad,
      start: { dateTime: ini.toISOString(), timeZone: ZONA }, end: { dateTime: fin.toISOString(), timeZone: ZONA },
      attendees: [{ email: p.correo, displayName: p.nombre }],
      conferenceData: { createRequest: { requestId: Utilities.getUuid(), conferenceSolutionKey: { type: 'hangoutsMeet' } } }
    }, 'primary', { conferenceDataVersion: 1, sendUpdates: 'all' });
    const enlace = ev.hangoutLink || '', cuando = bonita_(ini);
    // La reunión ya existe: si algo de aquí falla, se avisa al dueño y no al cliente.
    const fallos = [], intenta = (que, f) => { try { f(); } catch (e) { console.error(que, e); fallos.push(que); } };
    intenta('anotar en la planilla', () => guardar_({ Estado: 'Reunión agendada', p: p, Necesita: d.necesidad, 'Reunión': ini, Enlace: enlace }));
    intenta('enviar la confirmación', () => correo_(p.correo, 'Nuestra conversación: ' + cuando, 'Hola ' + p.nombre + ':', [
      'Quedamos para conversar 30 minutos sobre lo que necesitas: ' + d.necesidad + '.',
      cuando.charAt(0).toUpperCase() + cuando.slice(1) + ', hora de Chile, por videollamada.',
      'Para aprovecharla, piensa en el proceso que más tiempo te quita y ten a mano un ejemplo.',
      'Si necesitas cambiar la hora, responde este correo.'
    ], enlace && ['Entrar a la videollamada', enlace]));
    intenta('avisarte', () => correo_(yo_(), 'Reunión nueva: ' + p.nombre + ', ' + cuando, p.nombre + ' agendó contigo', ficha_(p).concat(['Necesita: ' + d.necesidad, cuando], fallos.length ? ['Atención, no se pudo: ' + fallos.join(', ') + '.'] : []), enlace && ['Entrar a la videollamada', enlace]));
    return { ok: true, cuando: cuando };
  } finally { candado.releaseLock(); }
}

function cotizar_(p, d) {
  const c = calcular_(d); frenar_(p.correo);
  guardar_({ Estado: 'Cotizó', p: p, Necesita: c.que, 'Cotización': c.rango + ', ' + c.semanas });
  correo_(p.correo, 'Tu cotización referencial', 'Hola ' + p.nombre + ':', [
    'Esta es la referencia que calculaste en mi página.', 'Lo que necesitas: ' + c.que + '.', 'Valor referencial: ' + c.rango + '.', 'Plazo: ' + c.semanas + '.',
    'El valor definitivo, con impuestos, va por escrito antes de empezar. Dominio, alojamiento y servicios de terceros se pagan aparte.',
    'Si quieres afinarla, agenda 30 minutos conmigo. No te compromete a nada.'
  ], ['Agendar una conversación', CONF.sitio + '#contacto']);
  correo_(yo_(), 'Cotización nueva: ' + p.nombre, p.nombre + ' pidió su cotización', ficha_(p).concat(['Necesita: ' + c.que, c.rango, c.semanas]));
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
    correo_(r[c('Correo')], 'Mañana conversamos: ' + bonita_(cuando), 'Hola ' + limpio_(r[c('Nombre')]) + ':', ['Te recuerdo nuestra conversación: ' + bonita_(cuando) + ', hora de Chile.', 'Si no puedes, responde este correo y buscamos otra hora.'], r[c('Enlace')] && ['Entrar a la videollamada', r[c('Enlace')]]);
    h.getRange(i + 1, c('Recordatorio') + 1).setValue(new Date());
  }
}

// Se ejecuta sola cada mañana: tu informe del día.
function informeDiario() {
  const v = hoja_().getDataRange().getValues().slice(1), c = n => COLUMNAS.indexOf(n), f = x => Utilities.formatDate(x, ZONA, 'yyyy-MM-dd'), hoy = f(new Date());
  const linea = r => limpio_(r[c('Nombre')]) + ' (' + limpio_(r[c('Correo')]) + '): ' + limpio_(r[c('Necesita')]);
  const hoyR = v.filter(r => r[c('Reunión')] instanceof Date && f(r[c('Reunión')]) === hoy && r[c('Estado')] === 'Reunión agendada').map(r => bonita_(r[c('Reunión')]) + ' con ' + linea(r));
  const viejo = Date.now() - 3 * 86400000, sigue = v.filter(r => ['Cotizó', 'Propuesta enviada'].indexOf(r[c('Estado')]) >= 0 && r[c('Fecha')] instanceof Date && r[c('Fecha')].getTime() < viejo).map(linea);
  if (!hoyR.length && !sigue.length) return;
  correo_(yo_(), 'Tu día: ' + hoyR.length + ' reuniones, ' + sigue.length + ' por retomar', 'Buenos días', [].concat(hoyR.length ? ['Reuniones de hoy:'].concat(hoyR) : [], sigue.length ? ['Conviene escribirles (más de 3 días sin avance):'].concat(sigue) : []), ['Abrir mi planilla', SpreadsheetApp.openById(prop_('HOJA')).getUrl()]);
}

// Crea la planilla y los avisos automáticos. Se puede repetir sin duplicar nada.
function instalar() {
  const P = PropertiesService.getScriptProperties();
  if (!P.getProperty('HOJA')) P.setProperty('HOJA', SpreadsheetApp.create('Clientes del portafolio').getId());
  const h = hoja_();
  if (h.getLastRow() === 0) { h.appendRow(COLUMNAS); h.setFrozenRows(1); }
  h.getRange(2, 2, 998, 1).setDataValidation(SpreadsheetApp.newDataValidation().requireValueInList(['Cotizó', 'Reunión agendada', 'Propuesta enviada', 'Aceptada', 'En desarrollo', 'Entregado', 'Descartado']).build());
  ScriptApp.getProjectTriggers().forEach(t => { if (['recordatorios', 'informeDiario'].indexOf(t.getHandlerFunction()) >= 0) ScriptApp.deleteTrigger(t); });
  ScriptApp.newTrigger('recordatorios').timeBased().everyHours(1).create();
  ScriptApp.newTrigger('informeDiario').timeBased().everyDays(1).atHour(8).create();
  P.setProperty('LISTO', '1');
  Logger.log('Listo. Horas libres encontradas: ' + horasLibres_().length + '. Planilla: ' + SpreadsheetApp.openById(prop_('HOJA')).getUrl());
}

function persona_(d) {
  const nombre = String(d.nombre || '').replace(/[^\p{L}\p{M}' -]/gu, ' ').replace(/\s+/g, ' ').trim().slice(0, 50), correo = String(d.correo || '').trim().toLowerCase();
  if (nombre.length < 2) throw falla_('Escribe tu nombre.');
  if (correo.length > 120 || !/^[a-z0-9._%+-]+@[a-z0-9-]+(\.[a-z0-9-]+)+$/.test(correo)) throw falla_('Revisa tu correo.');
  if (d.acepta !== true) throw falla_('Necesito tu autorización para usar estos datos.');
  return { nombre: nombre, correo: correo, telefono: String(d.telefono || '').replace(/[^\d+ ]/g, '').slice(0, 20), negocio: String(d.negocio || '').replace(/\s+/g, ' ').trim().slice(0, 80) };
}
function frenar_(correo) {
  const c = CacheService.getScriptCache(), P = PropertiesService.getScriptProperties(), hoy = Utilities.formatDate(new Date(), ZONA, 'yyyy-MM-dd');
  const k = 'c:' + correo, n = Number(c.get(k) || 0), g = String(P.getProperty('TOPE') || '').split('|'), t = g[0] === hoy ? Number(g[1]) : 0;
  if (n >= 3 || t >= CONF.topeDiario) throw falla_('Recibí muchas solicitudes seguidas. Escríbeme por WhatsApp.');
  c.put(k, String(n + 1), 21600); P.setProperty('TOPE', hoy + '|' + (t + 1));
}
function guardar_(x) {
  const celda = v => typeof v === 'string' && /^[=+\-@\t]/.test(v) ? "'" + v : v;   // evita fórmulas en la planilla
  const f = Object.assign({ Fecha: new Date(), Nombre: x.p.nombre, Correo: x.p.correo, 'Teléfono': x.p.telefono, Negocio: x.p.negocio }, x);
  hoja_().appendRow(COLUMNAS.map(n => f[n] === undefined ? '' : celda(f[n])));
}
function correo_(para, asunto, saludo, lineas, boton) {
  const e = s => String(s).replace(/[&<>"']/g, c => '&#' + c.charCodeAt(0) + ';');
  const html = '<div style="background:#fff5f1;padding:28px 16px;font-family:Arial,sans-serif;color:#2a0613"><div style="max-width:540px;margin:auto;background:#fff;border-radius:18px;overflow:hidden"><div style="background:#c81e2c;color:#fff;padding:20px 28px;font-size:18px;font-weight:bold">' + e(CONF.nombre) + '</div><div style="padding:26px 28px;font-size:16px;line-height:1.6"><p style="font-size:20px;font-weight:bold;margin:0 0 12px">' + e(saludo) + '</p>' +
    lineas.map(l => '<p style="margin:0 0 12px">' + e(l) + '</p>').join('') + (boton ? '<p style="margin:22px 0 6px"><a href="' + e(boton[1]) + '" style="background:#3a0a1b;color:#fff;text-decoration:none;font-weight:bold;padding:14px 24px;border-radius:99px;display:inline-block">' + e(boton[0]) + '</a></p>' : '') + '</div></div></div>';
  MailApp.sendEmail({ to: para, subject: asunto, name: CONF.nombre, replyTo: yo_(), htmlBody: html, body: [saludo].concat(lineas, boton ? [boton[0] + ': ' + boton[1]] : []).join('\n\n') });
}
const ficha_ = p => ['Correo: ' + p.correo, 'Teléfono: ' + (p.telefono || 'no lo dejó'), 'Negocio: ' + (p.negocio || 'no lo indicó')];
const limpio_ = v => String(v).replace(/^'/, '');
const min_ = t => { const p = t.split(':').map(Number); return p[0] * 60 + p[1]; };
const fecha_ = h => Utilities.parseDate(h, ZONA, "yyyy-MM-dd'T'HH:mm");
const peso_ = n => '$' + String(n).replace(/\B(?=(\d{3})+$)/g, '.');
const prop_ = k => PropertiesService.getScriptProperties().getProperty(k);
// Si falta instalar, se instala sola en la primera visita.
function lista_() {
  if (prop_('LISTO')) return;
  const candado = LockService.getScriptLock(); candado.waitLock(20000);
  try { if (!prop_('LISTO')) instalar(); }
  catch (e) { console.error('instalar', e); throw falla_('La agenda aún no está lista. Escríbeme por WhatsApp.'); }
  finally { candado.releaseLock(); }
}
const hoja_ = () => SpreadsheetApp.openById(prop_('HOJA')).getSheets()[0];
const yo_ = () => Session.getEffectiveUser().getEmail();
function bonita_(d) {
  const p = Utilities.formatDate(d, ZONA, 'u|d|M|HH:mm').split('|');
  return ['', 'lunes', 'martes', 'miércoles', 'jueves', 'viernes', 'sábado', 'domingo'][p[0]] + ' ' + p[1] + ' de ' + ['', 'enero', 'febrero', 'marzo', 'abril', 'mayo', 'junio', 'julio', 'agosto', 'septiembre', 'octubre', 'noviembre', 'diciembre'][p[2]] + ' a las ' + p[3];
}
function falla_(m, codigo) { const e = new Error(m); e.visible = true; e.codigo = codigo; return e; }
function proteger_(f) { try { return f(); } catch (e) { if (!e.visible) console.error(e); return { ok: false, error: e.visible ? e.message : 'No pude completar la solicitud. Escríbeme por WhatsApp.', codigo: e.codigo }; } }
const json_ = o => ContentService.createTextOutput(JSON.stringify(o)).setMimeType(ContentService.MimeType.JSON);
