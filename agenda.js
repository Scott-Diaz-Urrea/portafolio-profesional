// Dirección /exec de tu Apps Script (ver servidor/README.md). Vacía: la página usa solo WhatsApp.
const AGENDA='https://script.google.com/macros/s/AKfycbw7UMgBhiTR3HF6h4gzdz0s4WG_kRVeTcSM7jhpZU-KszaDNh-LwjQRrNjbdOhz4U7V/exec';
{
// Al abrir el archivo desde tu computador siempre es una prueba que no envía nada.
const prueba=location.protocol==='file:',$=i=>document.getElementById(i);
if((AGENDA||prueba)&&$('cotizador')){
const el=(t,a={},...c)=>{const e=document.createElement(t);for(const k in a){const v=a[k];if(v===false||v==null)continue;if(k.startsWith('on'))e.addEventListener(k.slice(2),v);else e.setAttribute(k,v===true?'':v)}e.append(...c.flat().filter(x=>x!=null&&x!==false));return e};
const DS=['domingo','lunes','martes','miércoles','jueves','viernes','sábado'],ME=['enero','febrero','marzo','abril','mayo','junio','julio','agosto','septiembre','octubre','noviembre','diciembre'];
const partes=h=>{const [y,m,d]=h.slice(0,10).split('-').map(Number),x=new Date(Date.UTC(y,m-1,d));return{s:DS[x.getUTCDay()],d,m:ME[m-1]}},largo=h=>{const p=partes(h);return `${p.s} ${p.d} de ${p.m} a las ${h.slice(11)}`};
const ficticias=()=>{const o=[];for(let i=1;o.length<16;i++){const x=new Date(Date.now()+i*864e5),f=x.toISOString().slice(0,10),w=new Date(f).getUTCDay();if(w&&w<5)for(const t of ['19:00','19:30','20:00','20:30'])o.push(f+'T'+t)}return o};
const pide=async d=>{if(prueba){await new Promise(r=>setTimeout(r,500));return d?{ok:true,cuando:d.hora&&largo(d.hora)}:{ok:true,horas:ficticias()}}
  const c=new AbortController(),t=setTimeout(()=>c.abort(),25000);try{const r=await fetch(AGENDA,d?{method:'POST',body:JSON.stringify(d),signal:c.signal}:{signal:c.signal});return await r.json()}catch{return{ok:false,error:'No hay conexión con la agenda. Escríbeme por WhatsApp.'}}finally{clearTimeout(t)}};
const sel=$('necesidad'),wa=$('mensaje'),caja=el('div',{class:'guia',id:'guia'}),S={paso:1,horas:null,dia:'',hora:'',nombre:'',correo:'',telefono:'',negocio:'',acepta:false,err:'',va:false};
wa.before(caja);wa.hidden=true;document.querySelector('.contacto h2').textContent='Conversemos 30 minutos';document.querySelector('.contacto h2+p').textContent='Sin costo y sin compromiso. Eliges la hora, te llega la invitación a tu correo y hablamos por videollamada.';
document.querySelectorAll('.menu a.boton').forEach(a=>{a.textContent='Agendar'});
const bt=(t,f,a={})=>el('button',{type:'button',onclick:f,...a},t),aviso=()=>S.err&&el('p',{class:'gerr',role:'alert'},S.err);
const cargar=async()=>{S.horas=null;dibuja();const r=await pide();S.horas=r.ok?r.horas:[];S.err=r.ok?'':r.error;if(!S.horas.some(h=>h.startsWith(S.dia||'-')))S.dia=(S.horas[0]||'').slice(0,10);if(S.paso===2)dibuja()};
const ir=n=>{S.paso=n;S.err='';dibuja();const t=caja.querySelector('h3');t.tabIndex=-1;t.focus({preventScroll:true});if(caja.getBoundingClientRect().top<70)caja.scrollIntoView();if(n===2)cargar()};
const campo=(k,t,a={})=>el('label',{},t,el('input',{value:S[k],...a,'data-k':k,oninput:e=>{S[k]=e.target.value}}));
// El ejemplo que le gustó viaja junto al negocio (el servidor acepta 80 caracteres).
const ejemplo=()=>document.body.dataset.ejemplo||'',conEjemplo=()=>{const m=ejemplo()&&'Ejemplo: '+ejemplo();return m?(S.negocio.trim()?S.negocio.trim().slice(0,77-m.length)+' · ':'')+m:S.negocio};
const enviar=async e=>{e.preventDefault();if(S.va)return;S.err='';if(!S.acepta){S.err='Marca la autorización para poder escribirte.';return dibuja()}
  S.va=true;dibuja();const r=await pide({accion:'reservar',hora:S.hora,necesidad:sel.value,nombre:S.nombre,correo:S.correo,telefono:S.telefono,negocio:conEjemplo(),acepta:S.acepta,sitio_web:e.target.elements.sitio_web.value});S.va=false;
  if(r.ok){S.cuando=r.cuando||largo(S.hora);return ir(4)}if(r.codigo==='ocupada'){S.hora='';ir(2);S.err=r.error;return dibuja()}S.err=r.error;dibuja()};
const dibuja=()=>{const foco=document.activeElement?.dataset?.k,p=S.paso,cab=p<4&&el('div',{class:'gpasos'},el('span',{},`Paso ${p} de 3`),el('i',{},el('b',{style:`width:${p/3*100}%`})));let x=[];
  if(p===1)x=[el('h3',{},'¿Qué te gustaría resolver?'),el('div',{class:'gops'},[...sel.options].map((o,i)=>bt(o.text[0].toUpperCase()+o.text.slice(1),()=>{sel.value=o.value;S.eligio=true;ir(2)},{'aria-pressed':String(!!S.eligio&&sel.value===o.value),'data-k':'o'+i})))];
  if(p===2){const dias=[...new Set((S.horas||[]).map(h=>h.slice(0,10)))];x=[el('h3',{},'¿Cuándo te acomoda?'),aviso(),S.horas===null?el('p',{role:'status'},'Buscando horas libres…'):!dias.length?el('p',{},'No me quedan horas en línea por ahora. Escríbeme por WhatsApp y lo coordinamos.'):[
    el('div',{class:'gdias'},dias.map(d=>{const q=partes(d);return bt([q.s.slice(0,3),el('b',{},String(q.d)),q.m.slice(0,3)],()=>{S.dia=d;S.hora='';dibuja()},{'aria-pressed':String(S.dia===d),'aria-label':`${q.s} ${q.d} de ${q.m}`,'data-k':'d'+d})})),
    el('div',{class:'ghoras'},S.horas.filter(h=>h.startsWith(S.dia)).map(h=>bt(h.slice(11),()=>{S.hora=h;ir(3)},{'aria-pressed':String(S.hora===h),'data-k':h}))),el('p',{class:'gmini'},'Hora de Chile. Dura 30 minutos.')],bt('Volver',()=>ir(1),{class:'gvolver'})].flat()}
  if(p===3)x=[el('h3',{},'¿A quién le envío la invitación?'),el('p',{class:'gres'},largo(S.hora)[0].toUpperCase()+largo(S.hora).slice(1),el('br'),'Sobre '+sel.value+(ejemplo()?'. Te gustó '+ejemplo():'')),el('form',{class:'gform',onsubmit:enviar},campo('nombre','Tu nombre',{autocomplete:'name',required:true,maxlength:50}),campo('correo','Tu correo',{type:'email',autocomplete:'email',required:true,maxlength:120}),
    campo('telefono','Teléfono (opcional)',{type:'tel',autocomplete:'tel',maxlength:20}),campo('negocio','Tu empresa o negocio (opcional)',{autocomplete:'organization',maxlength:80}),el('input',{name:'sitio_web',tabindex:'-1',autocomplete:'off','aria-hidden':'true',class:'trampa'}),
    el('div',{class:'gok'},el('input',{type:'checkbox',id:'gacepta',checked:S.acepta,'data-k':'acepta',onchange:e=>{S.acepta=e.target.checked}}),el('label',{for:'gacepta'},'Acepto que use estos datos para contactarme. ',el('a',{href:'privacidad.html',target:'_blank',rel:'noopener'},'Privacidad'))),aviso(),
    el('button',{class:'boton',type:'submit',disabled:S.va},S.va?'Agendando…':'Agendar conversación')),bt('Volver',()=>ir(2),{class:'gvolver'})];
  if(p===4)x=[el('div',{class:'glisto'}),el('h3',{},'Listo, quedó agendada'),el('p',{class:'gres'},S.cuando[0].toUpperCase()+S.cuando.slice(1)),el('p',{},`Te envié la invitación a ${S.correo}. Si no la ves, revisa el correo no deseado.`)];
  caja.replaceChildren(...[prueba&&el('p',{class:'gprueba'},'Vista de prueba: las horas son inventadas y no se envía nada.'),cab,...x.flat(),p<4&&bt('Prefiero escribir por WhatsApp',()=>{caja.hidden=true;wa.hidden=false;$('nombre').focus()},{class:'gwa'})].filter(Boolean));
  if(foco)caja.querySelector(`[data-k="${foco}"]`)?.focus({preventScroll:true})};
wa.append(bt('Volver a la agenda',()=>{wa.hidden=true;caja.hidden=false},{class:'gwa'}));dibuja();
document.addEventListener('click',e=>{const a=e.target.closest('a[href="#contacto"]');if(!a)return;wa.hidden=true;caja.hidden=false;if(S.paso===4){S.paso=1;S.hora=''}if(a.dataset.necesidad){S.eligio=true;ir(2)}else dibuja()});
// Cotización por correo
const SINMAIL=['otro'];
const cot=$('cotizador'),z=el('div',{class:'cmail'}),C={nombre:'',correo:''};
const forma=()=>{const ok=el('input',{type:'checkbox',id:'cacepta'}),msg=el('p',{role:'alert'}),n=el('input',{id:'cnombre',autocomplete:'name',maxlength:50,value:C.nombre}),m=el('input',{id:'ccorreo',type:'email',autocomplete:'email',maxlength:120,value:C.correo});
  const manda=async e=>{const b=e.currentTarget,f=new FormData(cot);if(!n.value.trim()||!m.checkValidity()||!m.value)return msg.textContent='Escribe tu nombre y un correo válido.';if(!ok.checked)return msg.textContent='Marca la autorización para enviártela.';
    b.disabled=true;b.textContent='Enviando…';const r=await pide({accion:'cotizar',tipo:f.get('tipo'),tam:f.get('tam'),extras:f.getAll('extra'),plazo:f.get('plazo'),nombre:n.value,correo:m.value,acepta:true});
    if(r.ok)z.replaceChildren(el('p',{role:'status'},prueba?'Aquí se enviaría la cotización a '+m.value+'.':'Te la envié a '+m.value+'.'),bt('Enviar otra',abre,{class:'gwa'}));else{b.disabled=false;b.textContent='Enviármela';msg.textContent=r.error}};
  const tecla=e=>{if(e.key==='Enter'){e.preventDefault();b.click()}},b=bt('Enviármela',manda,{class:'boton'});n.addEventListener('keydown',tecla);m.addEventListener('keydown',tecla);
  z.replaceChildren(el('label',{for:'cnombre'},'Tu nombre'),n,el('label',{for:'ccorreo'},'Tu correo'),m,el('div',{class:'gok'},ok,el('label',{for:'cacepta'},'Acepto que use estos datos para contactarme. ',el('a',{href:'privacidad.html',target:'_blank',rel:'noopener'},'Privacidad'))),b,msg);n.focus()};
const abre=()=>z.replaceChildren(bt('Recibirla por correo',forma,{class:'gwa'}));
cot.querySelector('.total .nota').before(z);abre();cot.addEventListener('change',e=>{if(!e.target.name)return;z.hidden=SINMAIL.includes(new FormData(cot).get('tipo'));if(z.querySelector('[role=status]'))abre()});
document.addEventListener('click',()=>{z.hidden=SINMAIL.includes(new FormData(cot).get('tipo'))});
}
}
