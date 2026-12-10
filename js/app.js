
{
const $=s=>document.querySelector(s);
const esc=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const uid=()=>Date.now().toString(36)+Math.random().toString(36).slice(2,8);
const pad=n=>String(n).padStart(2,'0');
const hoje=()=>{const d=new Date();return d.getFullYear()+'-'+pad(d.getMonth()+1)+'-'+pad(d.getDate())};
const agora=()=>{const d=new Date();return pad(d.getHours())+':'+pad(d.getMinutes())};
const toUTC=s=>{const[y,m,d]=s.split('-').map(Number);return Date.UTC(y,m-1,d)};
const diff=(a,b)=>Math.round((toUTC(b)-toUTC(a))/864e5);
const addDias=(s,n)=>{const d=new Date(toUTC(s)+n*864e5);return d.getUTCFullYear()+'-'+pad(d.getUTCMonth()+1)+'-'+pad(d.getUTCDate())};
const br=s=>s?s.split('-').reverse().join('/'):'—';
const ddmm=s=>s.slice(8,10)+'/'+s.slice(5,7);
const AVISO=2;
const ICONS={plus:'<path d="M12 5v14M5 12h14"/>',file:'<path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><path d="M14 2v6h6M16 13H8M16 17H8M10 9H8"/>',
download:'<path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><path d="M7 10l5 5 5-5M12 15V3"/>',upload:'<path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><path d="M17 8l-5-5-5 5M12 3v12"/>',
pill:'<path d="M10.5 20.5 3.5 13.5a4.95 4.95 0 1 1 7-7l7 7a4.95 4.95 0 1 1-7 7Z"/><path d="m8.5 8.5 7 7"/>',calplus:'<rect x="3" y="4" width="18" height="18" rx="2"/><path d="M16 2v4M8 2v4M3 10h18M12 14v4M10 16h4"/>',
pause:'<rect x="6" y="4" width="4" height="16" rx="1"/><rect x="14" y="4" width="4" height="16" rx="1"/>',play:'<path d="M6 4l14 8-14 8z"/>',pencil:'<path d="M17 3a2.85 2.83 0 1 1 4 4L7.5 20.5 2 22l1.5-5.5Z"/>',
done:'<path d="M22 11.08V12a10 10 0 1 1-5.93-9.14"/><path d="M22 4 12 14.01l-3-3"/>',trash:'<path d="M3 6h18M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6M8 6V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2M10 11v6M14 11v6"/>',
restore:'<path d="M3 12a9 9 0 1 0 9-9 9.75 9.75 0 0 0-6.74 2.74L3 8"/><path d="M3 3v5h5"/>',x:'<path d="M18 6 6 18M6 6l12 12"/>',pulse:'<path d="M22 12h-4l-3 9L9 3l-3 9H2"/>',
users:'<path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M22 21v-2a4 4 0 0 0-3-3.87M16 3.13a4 4 0 0 1 0 7.75"/>',clock:'<circle cx="12" cy="12" r="10"/><path d="M12 6v6l4 2"/>',
alert:'<path d="m21.73 18-8-14a2 2 0 0 0-3.48 0l-8 14A2 2 0 0 0 4 21h16a2 2 0 0 0 1.73-3Z"/><path d="M12 9v4M12 17h.01"/>',hist:'<path d="M3 12a9 9 0 1 0 9-9 9.75 9.75 0 0 0-6.74 2.74L3 8"/><path d="M3 3v5h5"/><path d="M12 7v5l4 2"/>',
back:'<path d="m12 19-7-7 7-7M19 12H5"/>',db:'<ellipse cx="12" cy="5" rx="9" ry="3"/><path d="M3 5v14a9 3 0 0 0 18 0V5"/><path d="M3 12a9 3 0 0 0 18 0"/>',save:'<path d="M20 6 9 17l-5-5"/>',
mail:'<rect x="2" y="4" width="20" height="16" rx="2"/><path d="m22 7-10 6L2 7"/>',lock:'<rect x="3" y="11" width="18" height="11" rx="2"/><path d="M7 11V7a5 5 0 0 1 10 0v4"/>',eye:'<path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"/><circle cx="12" cy="12" r="3"/>',eyeoff:'<path d="M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19M1 1l22 22"/><path d="M14.12 14.12a3 3 0 1 1-4.24-4.24"/>',arrow:'<path d="M5 12h14M12 5l7 7-7 7"/>',logout:'<path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4M16 17l5-5-5-5M21 12H9"/>',cal:'<rect x="3" y="4" width="18" height="18" rx="2"/><path d="M16 2v4M8 2v4M3 10h18"/>',bed:'<path d="M2 4v16M2 8h18a2 2 0 0 1 2 2v10M2 17h20M6 8v9"/>'};
const ic=n=>`<svg class="ic" viewBox="0 0 24 24" aria-hidden="true">${ICONS[n]}</svg>`;
const quando=()=>{const d=new Date();return d.getFullYear()+'-'+pad(d.getMonth()+1)+'-'+pad(d.getDate())+' '+pad(d.getHours())+':'+pad(d.getMinutes())};
// O nome e o papel de quem fez a ação são gravados pelo próprio banco.
const reg=(p,txt)=>{(p.hist=p.hist||[]).push({t:quando(),a:txt})};
const qt=t=>br(t.slice(0,10))+' '+t.slice(11,16);
const rotMed=m=>m.nome+(m.pos?' ('+m.pos+')':''); // avisar quando faltar até 2 dias (hoje incluso)

let pacs=[],aba='ativos',downloads=null,perfil=null;
const ROTULO={farmaceutico:'Farmacêutico(a)',tecnico:'Técnico(a)',coordenacao:'Coordenação'};
// Permissões na tela (o banco confere de novo e recusa o que não pode):
//   ver   = todos · edit = farmacêutico e técnico · farm = só farmacêutico
const pode=n=>!!perfil&&(n==='ver'||(n==='edit'&&(perfil.papel==='farmaceutico'||perfil.papel==='tecnico'))||(n==='farm'&&perfil.papel==='farmaceutico'));
const PERM={dose:'edit',dose2:'edit',addmed:'edit',deldose:'edit',estender:'farm',susp:'farm',editmed:'farm',delmed:'farm',liberar:'farm',reativar:'farm',lixeira:'farm',restaurar:'farm',excluir:'farm',verlixo:'farm'};
const toast=m=>{const t=$('#toast');t.textContent=m;t.classList.add('on');clearTimeout(toast.t);toast.t=setTimeout(()=>t.classList.remove('on'),2200)};

function status(m){
  const dia=diff(m.inicio,hoje())+1,rest=m.dias-dia+1;
  if(m.suspenso)return{dia,rest,nv:'susp',txt:'Suspenso'};
  if(dia<1)return{dia,rest,nv:'ok',txt:'Começa '+br(m.inicio)};
  if(rest<=0)return{dia,rest,nv:'fim',txt:'Prazo encerrado há '+(1-rest)+(rest===0?' dia':' dias')};
  if(rest===1)return{dia,rest,nv:'aviso',txt:'Último dia'};
  if(rest<=AVISO)return{dia,rest,nv:'aviso',txt:'Termina amanhã'};
  return{dia,rest,nv:'ok',txt:'Faltam '+rest+' dias'};
}
const nivelPac=p=>{const n=p.meds.map(m=>status(m).nv);return n.includes('fim')?'fim':n.includes('aviso')?'aviso':'ok'};

/* ---------- armazenamento (Supabase) ---------- */
const filas={};
let recargaT=null,recarregando=false,recargaPendente=false;
// Salva na tela na hora e grava no banco em seguida (uma gravação por ficha de cada vez).
function salvar(p){
  const i=pacs.findIndex(x=>x.id===p.id),antigo=i<0?null:pacs[i];
  const novo=JSON.parse(JSON.stringify(p));
  (novo.hist||[]).forEach(x=>{if(x.id==null)x._salvo=true});
  i<0?pacs.push(novo):pacs[i]=novo;render();
  filas[p.id]=(filas[p.id]||Promise.resolve())
    .then(()=>Dados.salvar(p,antigo))
    .then(()=>{agendarRecarga();return true})
    .catch(e=>{toast(e.message||'Não foi possível salvar. Tente de novo.');agendarRecarga(0);return false});
  return filas[p.id];
}
function excluir(id){
  pacs=pacs.filter(p=>p.id!==id);render();
  return Dados.excluir(id).then(()=>agendarRecarga()).catch(e=>{toast(e.message||'Não foi possível excluir.');agendarRecarga(0)});
}
// Busca tudo de novo no banco (depois de salvar ou quando outra pessoa muda algo).
function agendarRecarga(ms=400){clearTimeout(recargaT);recargaT=setTimeout(recarregar,ms)}
async function recarregar(){
  if(!perfil)return;
  if(recarregando){recargaPendente=true;return}
  recarregando=true;
  try{
    pacs=await Dados.carregar();$('#aviso-db').textContent='';
    render();
    if(aberto&&aberto!=='__usr'&&dlg.open&&dlg.classList.contains('wide'))aberto==='__lixo'?dlgLixeira():dlgFicha(aberto,true);
  }catch(e){
    $('#aviso-db').textContent=e.message||'Não foi possível carregar as fichas.';
    if(/sessão expirou/i.test(e.message||''))voltarAoLogin('Sua sessão expirou. Entre de novo.');
  }finally{
    recarregando=false;if(recargaPendente){recargaPendente=false;agendarRecarga(100)}
  }
}
const get=id=>JSON.parse(JSON.stringify(pacs.find(p=>p.id===id)));

/* ---------- lista ---------- */
function medLinha(p,m){
  const s=status(m),pct=Math.max(0,Math.min(100,(Math.min(s.dia,m.dias)/m.dias)*100));
  return `<div class="med lv-${s.nv}"><div><div class="med-n">${esc(m.nome)}${m.pos?` <span class="pos">${esc(m.pos)}</span>`:''}</div><div class="meta">Dia ${Math.max(0,Math.min(s.dia,99))} de ${m.dias} · início ${br(m.inicio)} · ${m.doses.length} dose${m.doses.length===1?'':'s'}</div></div>
  <div class="st"><span class="chip ${s.nv}">${s.nv==='aviso'?ic('clock'):s.nv==='fim'?ic('alert'):s.nv==='susp'?ic('pause'):''}${esc(s.txt)}</span><div class="prog"><i style="width:${pct}%"></i></div></div>
  <div class="med-a">${p.status==='ativo'&&!p.excluidoEm&&(s.nv==='aviso'||s.nv==='fim')?`<button class="so-farm" data-a="estender" data-p="${esc(p.id)}" data-m="${esc(m.id)}">${ic('calplus')}Estender</button>`:''}${p.status==='ativo'&&!p.excluidoEm&&!m.suspenso?`<button class="so-edit" data-a="dose" data-p="${esc(p.id)}" data-m="${esc(m.id)}">${ic('pill')}Registrar dose</button>`:''}</div></div>`;
}
function render(){
  const q=$('#busca').value.trim().toLowerCase();
  const vivos=pacs.filter(p=>!p.excluidoEm),ativos=vivos.filter(p=>p.status==='ativo'),lib=vivos.filter(p=>p.status==='liberado'),lixo=pacs.filter(p=>p.excluidoEm);
  $('#n-ativos').textContent='('+ativos.length+')';$('#n-lib').textContent='('+lib.length+')';$('#n-lixo').textContent=lixo.length||'';$('#n-lixo').hidden=!lixo.length;
  let lista=(aba==='ativos'?ativos:lib).filter(p=>!q||[p.nome,...p.meds.map(m=>m.nome+' '+(m.pos||''))].join(' ').toLowerCase().includes(q));
  const ord={fim:0,aviso:1,ok:2};
  lista.sort(aba==='ativos'?(a,b)=>ord[nivelPac(a)]-ord[nivelPac(b)]||a.nome.localeCompare(b.nome):aba==='lib'?(a,b)=>(b.liberadoEm||'').localeCompare(a.liberadoEm||''):(a,b)=>(b.excluidoEm||'').localeCompare(a.excluidoEm||''));
  // alertas
  let al='';
  if(aba==='ativos'){
    const fim=[],av=[];
    ativos.forEach(p=>p.meds.forEach(m=>{const s=status(m);if(s.nv==='fim')fim.push(p.nome+' — '+m.nome);if(s.nv==='aviso')av.push(p.nome+' — '+m.nome+' ('+s.txt.toLowerCase()+')')}));
    if(fim.length)al+=`<div class="alert bad"><div><b>${fim.length} tratamento${fim.length>1?'s':''} com prazo encerrado.</b> Estenda ou libere: ${esc(fim.join('; '))}</div></div>`;
    if(av.length)al+=`<div class="alert"><div><b>${av.length} perto do fim.</b> ${esc(av.join('; '))}</div></div>`;
  }
  $('#alertas').innerHTML=al;
  let nAv=0,nFim=0,nHoje=0;const hj=hoje();
  ativos.forEach(p=>p.meds.forEach(m=>{const s=status(m);if(s.nv==='aviso')nAv++;if(s.nv==='fim')nFim++;nHoje+=m.doses.filter(x=>x.d===hj).length}));
  $('#resumo').innerHTML=`<div>${ic('users')}<b>${ativos.length}</b><span>Pacientes em tratamento</span></div><div class="r-av">${ic('clock')}<b>${nAv}</b><span>Perto do fim</span></div><div class="r-fim">${ic('alert')}<b>${nFim}</b><span>Prazo encerrado</span></div><div class="r-dose">${ic('pill')}<b>${nHoje}</b><span>Doses registradas hoje</span></div>`;
  if(!lista.length){$('#lista').innerHTML=q?`<div class="empty"><b>Nada encontrado</b>Nenhuma ficha corresponde a “${esc(q)}”.</div>`:aba==='ativos'?`<div class="empty">${ic('users')}<b>Nenhum paciente em tratamento</b>Toque em “Novo paciente” para abrir a primeira ficha.</div>`:aba==='lib'?`<div class="empty">${ic('done')}<b>Nenhum tratamento liberado ainda</b>Os pacientes liberados ficam guardados aqui, com o PDF disponível.</div>`:`<div class="empty"><b>A lixeira está vazia</b>Fichas excluídas ficam aqui e podem ser restauradas.</div>`;return}
  $('#lista').innerHTML=lista.map(p=>`<article class="pac"><div class="pac-h"><div><h2>${esc(p.nome)}</h2><div class="meta">DN ${br(p.dn)} · internado em ${br(p.internamento)}${p.status==='liberado'?' · liberado em '+br(p.liberadoEm):''}${p.excluidoEm?' · na lixeira desde '+qt(p.excluidoEm):''}</div></div>
  <div class="pac-a"><button data-a="pdf" data-p="${esc(p.id)}">${ic('download')}Baixar PDF</button><button data-a="abrir" data-p="${esc(p.id)}">${ic('file')}Abrir ficha</button></div></div>
  <div class="meds">${p.meds.length?p.meds.map(m=>medLinha(p,m)).join(''):'<div class="med"><span class="note">Nenhum medicamento ainda.</span></div>'}</div></article>`).join('');
}

/* ---------- diálogos ---------- */
const dlg=$('#dlg');let aberto=null;
function abrirDlg(html,wide){dlg.className=wide?'wide':'';dlg.innerHTML=html;if(!dlg.open)dlg.showModal();const f=dlg.querySelector('input:not([type=hidden])');if(f&&!wide)f.focus()}
function fechar(){dlg.close();aberto=null}
dlg.addEventListener('close',()=>{aberto=null});
const cab=(t,sub)=>`<div class="dh"><div><h3>${t}</h3>${sub?`<div class="meta">${sub}</div>`:''}</div><button type="button" class="ghost" data-a="fechar" aria-label="Fechar">${ic('x')}Fechar</button></div>`;

function camposMed(m){return `<div class="row2"><div><label for="f-mnome">Medicamento</label><input id="f-mnome" required placeholder="Ex.: Ceftriaxona 1 g" value="${esc(m?.nome)}"></div>
<div><label for="f-mpos">Posologia</label><input id="f-mpos" placeholder="Ex.: EV 12/12h" value="${esc(m?.pos)}"></div></div>
<div class="row2"><div><label for="f-minicio">Início do uso</label><input id="f-minicio" type="date" required value="${esc(m?.inicio||hoje())}"></div>
<div><label for="f-mdias">Tempo de uso (dias)</label><input id="f-mdias" type="number" min="1" max="120" required value="${esc(m?.dias||7)}"></div></div>
<div class="presets">${[5,7,10,14].map(n=>`<button type="button" data-a="preset" data-n="${n}">${n} dias</button>`).join('')}</div>`}
function lerMed(){const pos=$('#f-mpos').value.trim(),nome=$('#f-mnome').value.trim(),inicio=$('#f-minicio').value,dias=parseInt($('#f-mdias').value,10);if(!nome||!inicio||!(dias>0)){toast('Preencha medicamento, início e dias.');return null}return{nome,pos,inicio,dias}}

function dlgNovo(){abrirDlg(`<form id="frm">${cab('Novo paciente')}<div class="db">
<label for="f-nome">Paciente</label><input id="f-nome" required autocomplete="off">
<div class="row2"><div><label for="f-dn">Data de nascimento</label><input id="f-dn" type="date"></div><div><label for="f-int">Data de internamento</label><input id="f-int" type="date" value="${hoje()}"></div></div>
<h4>Primeiro antimicrobiano</h4>${camposMed()}
<p class="note">Dá para adicionar outros medicamentos depois, dentro da ficha.</p></div>
<div class="df"><button type="button" data-a="fechar">Cancelar</button><button class="pri">${ic('save')}Criar ficha</button></div></form>`);
  $('#frm').onsubmit=e=>{e.preventDefault();const nome=$('#f-nome').value.trim();if(!nome)return toast('Informe o nome do paciente.');const m=lerMed();if(!m)return;
    const p={id:uid(),nome,dn:$('#f-dn').value,internamento:$('#f-int').value,status:'ativo',criadoEm:new Date().toISOString(),meds:[{id:uid(),...m,suspenso:false,doses:[]}],hist:[]};
    reg(p,'Ficha criada com '+rotMed(m)+', '+m.dias+' dias a partir de '+br(m.inicio));salvar(p);fechar();toast('Ficha criada');}
}
function dlgMed(pid,mid){const p=get(pid),m=mid?p.meds.find(x=>x.id===mid):null;
  abrirDlg(`<form id="frm">${cab(m?'Editar medicamento':'Adicionar medicamento',esc(p.nome))}<div class="db">${camposMed(m)}</div>
<div class="df">${m?`<button type="button" class="danger" data-a="delmed" data-p="${esc(pid)}" data-m="${esc(mid)}" style="margin-right:auto">Remover</button>`:''}<button type="button" data-a="ficha" data-p="${esc(pid)}">${ic('back')}Voltar</button><button class="pri">${ic('save')}Salvar</button></div></form>`);
  $('#frm').onsubmit=e=>{e.preventDefault();const v=lerMed();if(!v)return;if(m){const mud=[];if(m.nome!==v.nome||(m.pos||'')!==v.pos)mud.push('nome/posologia para '+rotMed(v));if(m.inicio!==v.inicio)mud.push('início de '+br(m.inicio)+' para '+br(v.inicio));if(m.dias!==v.dias)mud.push('tempo de uso de '+m.dias+' para '+v.dias+' dias');if(mud.length)reg(p,'Editou '+rotMed(m)+': '+mud.join('; '));Object.assign(m,v)}else{p.meds.push({id:uid(),...v,suspenso:false,doses:[]});reg(p,'Adicionou '+rotMed(v)+', '+v.dias+' dias a partir de '+br(v.inicio))}salvar(p);dlgFicha(pid,true)}
}
function dlgDose(pid,mid,volta){const p=get(pid),ms=p.meds.filter(m=>!m.suspenso);
  abrirDlg(`<form id="frm">${cab('Registrar dose',esc(p.nome))}<div class="db">
<label for="f-dm">Medicamento</label><select id="f-dm">${ms.map(m=>`<option value="${esc(m.id)}"${m.id===mid?' selected':''}>${esc(m.nome)}${m.pos?' — '+esc(m.pos):''}</option>`).join('')}</select>
<div class="row2"><div><label for="f-dd">Dia</label><input id="f-dd" type="date" required value="${hoje()}"></div><div><label for="f-dh">Horário</label><input id="f-dh" type="time" required value="${agora()}"></div></div>
<p class="note" id="f-dinfo"></p></div>
<div class="df"><button type="button" data-a="${volta?'ficha':'fechar'}" data-p="${esc(pid)}">Cancelar</button><button class="pri">${ic('save')}Marcar como tomado</button></div></form>`);
  const info=()=>{const m=p.meds.find(x=>x.id===$('#f-dm').value),d=$('#f-dd').value;if(!m||!d)return;const n=diff(m.inicio,d)+1;$('#f-dinfo').textContent=n<1?'Atenção: data antes do início do uso.':n>m.dias?`Atenção: dia ${n} passa do tempo de uso (${m.dias} dias).`:`Dia ${n} de ${m.dias} do tratamento.`};
  ['#f-dm','#f-dd'].forEach(s=>$(s).addEventListener('input',info));info();
  $('#frm').onsubmit=e=>{e.preventDefault();const m=p.meds.find(x=>x.id===$('#f-dm').value),d=$('#f-dd').value,h=$('#f-dh').value;if(!m||!d||!h)return;
    m.doses.push({id:uid(),d,h});m.doses.sort((a,b)=>(a.d+a.h).localeCompare(b.d+b.h));reg(p,'Registrou dose de '+rotMed(m)+' em '+br(d)+' às '+h);salvar(p);toast('Dose registrada: '+ddmm(d)+' às '+h);volta?dlgFicha(pid,true):fechar()}
}
function dlgEstender(pid,mid){const p=get(pid),m=p.meds.find(x=>x.id===mid),s=status(m);
  abrirDlg(`<form id="frm">${cab('Estender tratamento',esc(m.nome))}<div class="db">
<p>Hoje é o dia <b>${Math.max(s.dia,0)}</b> de <b>${m.dias}</b>. Termina em <b>${br(addDias(m.inicio,m.dias-1))}</b>.</p>
<label for="f-ext">Dias a mais</label><input id="f-ext" type="number" min="1" max="60" value="3">
<div class="presets">${[1,2,3,5,7].map(n=>`<button type="button" data-a="ext" data-n="${n}">+${n}</button>`).join('')}</div><p class="note" id="f-einfo"></p></div>
<div class="df"><button type="button" data-a="ficha" data-p="${esc(pid)}">Cancelar</button><button class="pri">${ic('calplus')}Estender</button></div></form>`);
  const info=()=>{const n=parseInt($('#f-ext').value,10)||0;$('#f-einfo').textContent=`Novo total: ${m.dias+n} dias, até ${br(addDias(m.inicio,m.dias+n-1))}.`};$('#f-ext').addEventListener('input',info);info();
  $('#frm').onsubmit=e=>{e.preventDefault();const n=parseInt($('#f-ext').value,10);if(!(n>0))return;reg(p,'Estendeu '+rotMed(m)+' de '+m.dias+' para '+(m.dias+n)+' dias'+(m.suspenso?' (e retomou)':''));m.dias+=n;m.suspenso=false;salvar(p);toast('Estendido para '+m.dias+' dias');dlgFicha(pid,true)}
}
function dlgConfirma(titulo,texto,botao,acao,voltaPid){abrirDlg(`${cab(titulo)}<div class="db"><p>${texto}</p></div><div class="df"><button data-a="${voltaPid==='__lixo'?'verlixo':voltaPid==='__usr'?'verusr':voltaPid?'ficha':'fechar'}" data-p="${esc(voltaPid||'')}">Cancelar</button><button class="pri" id="ok">${botao}</button></div>`);$('#ok').onclick=acao}

function dlgLixeira(){aberto='__lixo';
  const lx=pacs.filter(p=>p.excluidoEm).sort((a,b)=>b.excluidoEm.localeCompare(a.excluidoEm));
  abrirDlg(`${cab(ic('trash')+'Lixeira',lx.length?lx.length+' ficha'+(lx.length>1?'s':'')+' excluída'+(lx.length>1?'s':''):'')}<div class="db">
${lx.length?`<p class="note">Fichas excluídas ficam aqui até serem restauradas ou excluídas definitivamente.</p><ul class="lx">${lx.map(p=>`<li><div><b>${esc(p.nome)}</b><span class="meta">${p.meds.length} medicamento${p.meds.length===1?'':'s'} · na lixeira desde ${esc(qt(p.excluidoEm))}</span></div>
<div class="lx-a"><button data-a="abrir" data-p="${esc(p.id)}">${ic('file')}Ver ficha</button><button data-a="restaurar" data-v="lx" data-p="${esc(p.id)}">${ic('restore')}Restaurar</button><button class="danger" data-a="excluir" data-v="lx" data-p="${esc(p.id)}" aria-label="Excluir definitivamente">${ic('trash')}Excluir</button></div></li>`).join('')}</ul>`
:`<div class="empty" style="margin-top:16px">${ic('trash')}<b>A lixeira está vazia</b>Fichas excluídas ficam aqui e podem ser restauradas.</div>`}</div>
<div class="df"><button data-a="fechar">Fechar</button></div>`,true);
}
function gradeMed(p,m){
  const maxD=Math.max(m.dias,...m.doses.map(x=>diff(m.inicio,x.d)+1)),hd=diff(m.inicio,hoje())+1;
  let th='',td='';
  for(let i=1;i<=maxD;i++){const dt=addDias(m.inicio,i-1),cls=(i===hd?'hoje ':'')+(i>m.dias?'fora':'');
    th+=`<th class="${cls}">${i}<span>${ddmm(dt)}</span></th>`;
    td+=`<td class="${cls}">${m.doses.filter(x=>x.d===dt).map(x=>`<button class="t mono" title="Remover registro" data-a="deldose" data-p="${esc(p.id)}" data-m="${esc(m.id)}" data-d="${esc(x.id)}">${esc(x.h)}</button>`).join('')}</td>`}
  return `<div class="grid"><table><tr>${th}</tr><tr>${td}</tr></table></div>`;
}
function dlgFicha(pid,manter){const p=pacs.find(x=>x.id===pid);if(!p){fechar();return}aberto=pid;const lx=!!p.excluidoEm,at=p.status==='ativo'&&!lx;
  const hs=(p.hist||[]).slice().reverse();
  const html=`${cab(esc(p.nome),lx?'Na lixeira desde '+qt(p.excluidoEm):at?'Em tratamento':'Liberado em '+br(p.liberadoEm))}<div class="db">${lx?`<div class="lixo-aviso">${ic('trash')}Esta ficha está na lixeira. Restaure para voltar a editar.</div>`:''}
<div class="info"><div>${ic('cal')}Data de nascimento<b>${br(p.dn)}</b></div><div>${ic('bed')}Internamento<b>${br(p.internamento)}</b></div><div>${ic('pill')}Medicamentos<b>${p.meds.length}</b></div></div>
${p.meds.map(m=>{const s=status(m);return `<section class="fm"><div class="fm-h"><div><b>${esc(m.nome)}</b>${m.pos?` <span class="pos">${esc(m.pos)}</span>`:''} <span class="chip ${s.nv}">${s.nv==='aviso'?ic('clock'):s.nv==='fim'?ic('alert'):s.nv==='susp'?ic('pause'):''}${esc(s.txt)}</span><div class="meta">${m.dias} dias · ${br(m.inicio)} a ${br(addDias(m.inicio,m.dias-1))}</div></div>
${at?`<div class="fm-a">${m.suspenso?'':`<button class="pri so-edit" data-a="dose2" data-p="${esc(p.id)}" data-m="${esc(m.id)}">${ic('pill')}Registrar dose</button>`}<button class="so-farm" data-a="estender" data-p="${esc(p.id)}" data-m="${esc(m.id)}">${ic('calplus')}Estender</button><button class="so-farm" data-a="susp" data-p="${esc(p.id)}" data-m="${esc(m.id)}">${m.suspenso?ic('play')+'Retomar':ic('pause')+'Suspender'}</button><button class="so-farm" data-a="editmed" data-p="${esc(p.id)}" data-m="${esc(m.id)}">${ic('pencil')}Editar</button></div>`:''}</div>${gradeMed(p,m)}</section>`}).join('')}
${at&&pode('edit')?`<p><button data-a="addmed" data-p="${esc(p.id)}">${ic('plus')}Adicionar medicamento</button></p><p class="note">${pode('farm')?'Toque num horário da grade para apagar um registro feito por engano.':'Toque num horário que você registrou para apagar, se foi por engano.'}</p>`:''}
<details class="hist"><summary>${ic('hist')}Histórico de ações (${hs.length})</summary>${hs.length?`<ol>${hs.map(x=>`<li><time>${esc(qt(x.t))}</time><span>${esc(x.a)}</span></li>`).join('')}</ol>`:'<p class="note" style="padding:0 16px 8px">Sem ações registradas. O histórico começa a contar a partir desta versão.</p>'}</details></div>
<div class="df">${!pode('farm')?'':lx?`<button class="danger" data-a="excluir" data-p="${esc(p.id)}" style="margin-right:auto">${ic('trash')}Excluir definitivamente</button><button data-a="restaurar" data-p="${esc(p.id)}">${ic('restore')}Restaurar</button>`:at?`<button class="danger" data-a="lixeira" data-p="${esc(p.id)}" style="margin-right:auto">${ic('trash')}Mover para lixeira</button>`:`<button class="danger" data-a="lixeira" data-p="${esc(p.id)}" style="margin-right:auto">${ic('trash')}Mover para lixeira</button><button data-a="reativar" data-p="${esc(p.id)}">${ic('restore')}Voltar para tratamento</button>`}
<button data-a="pdf" data-p="${esc(p.id)}">${ic('download')}Baixar PDF</button>${at&&pode('farm')?`<button class="pri" data-a="liberar" data-p="${esc(p.id)}">${ic('done')}Liberar tratamento</button>`:''}</div>`;
  const y=dlg.scrollTop;abrirDlg(html,true);if(manter)dlg.scrollTop=y;
}

/* ---------- salvar arquivo ---------- */
async function baixar(nome,blob){
  if(downloads){try{await downloads.save({filename:nome,data:blob});return 'ok'}catch(e){if(e&&e.code==='declined')return 'recusado'}}
  const url=URL.createObjectURL(blob);
  if(window.top===window.self){const a=document.createElement('a');a.href=url;a.download=nome;document.body.appendChild(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),60000);return 'ok'}
  abrirDlg(`${cab('Baixar arquivo')}<div class="db"><p>Esta tela não deixou salvar o arquivo direto. Tente abrir por aqui:</p><p><a class="lnk" href="${url}" target="_blank" rel="noopener">Abrir ${esc(nome)}</a></p></div><div class="df"><button data-a="fechar">Fechar</button></div>`);return 'link'}

/* ---------- PDF no formato da ficha ---------- */
async function pdf(pid){
  const p=pacs.find(x=>x.id===pid);if(!p)return;
  if(!window.jspdf){abrirDlg(`${cab('PDF indisponível')}<div class="db"><p>O gerador de PDF não carregou. Verifique a internet e recarregue a página.</p></div><div class="df"><button data-a="fechar">Ok</button></div>`);return}
  const doc=new window.jspdf.jsPDF({orientation:'landscape',unit:'mm',format:'a4'});
  const W=297,M=12,BOT=192,NAVY=[11,42,107],INK=[20,26,40],GREY=[95,105,125],LINE=[170,180,198];
  const ink=c=>doc.setTextColor(...c),f=(st,sz)=>{doc.setFont('helvetica',st);doc.setFontSize(sz)};
  let y=M;
  // título
  f('bold',15);ink(NAVY);doc.text('FICHA DE CONTROLE DA PRESCRIÇÃO DE MEDICAMENTOS ANTIMICROBIANOS',W/2,y+5,{align:'center'});
  f('normal',9.5);ink(GREY);doc.text('Farmácia · controle de dispensação',W/2,y+10.5,{align:'center'});y+=16;
  // quadro do paciente
  const ds=[...new Set(p.meds.map(m=>m.dias))],tempo=!ds.length?'—':ds.length===1?ds[0]+' dias':'Ver por medicamento';
  const cols=[['PACIENTE',p.nome,118],['DATA DE NASCIMENTO',br(p.dn),45],['DATA DE INTERNAMENTO',br(p.internamento),50],['TEMPO DE USO',tempo,W-2*M-213]];
  doc.setDrawColor(...LINE);doc.setLineWidth(.3);doc.setFillColor(244,247,252);doc.roundedRect(M,y,W-2*M,17,2,2,'FD');
  let x=M;cols.forEach(([l,v,w],i)=>{if(i)doc.line(x,y+2.5,x,y+14.5);f('normal',8);ink(GREY);doc.text(l,x+4,y+5.6);f('bold',12);ink(INK);doc.text(doc.splitTextToSize(String(v),w-8)[0],x+4,y+12.4);x+=w});
  y+=23;
  // tabela: uma semana (7 dias de uso) por bloco
  const POR=7,cwM=50,cwP=38,cw0=cwM+cwP,cw=(W-2*M-cw0)/POR;
  const maxD=Math.max(7,...p.meds.map(m=>Math.max(m.dias,...m.doses.map(x=>diff(m.inicio,x.d)+1))));
  const blocos=Math.ceil(maxD/POR);
  const cabecalho=ini=>{
    doc.setFillColor(...NAVY);doc.rect(M,y,W-2*M,9,'F');f('bold',9.5);ink([255,255,255]);
    doc.text('MEDICAMENTO',M+3,y+6);doc.text('POSOLOGIA',M+cwM+3,y+6);
    for(let i=0;i<POR;i++)doc.text('DIA '+(ini+i),M+cw0+i*cw+cw/2,y+6,{align:'center'});
    y+=9;
  };
  for(let bl=0;bl<blocos;bl++){
    const ini=bl*POR+1;
    if(y+24>BOT){doc.addPage();y=M}
    cabecalho(ini);
    const linhas=p.meds.length?p.meds:[null];
    linhas.forEach((m,ri)=>{
      f('bold',10.5);const nomeL=m?doc.splitTextToSize(m.nome+(m.suspenso?' (suspenso)':''),cwM-6):[''];
      f('normal',10);const posL=m&&m.pos?doc.splitTextToSize(m.pos,cwP-6):[''];
      f('bold',11);const par=doc.getTextWidth('00:00   00:00')<=cw-4?2:1;
      const cel=[];let alt=Math.max(16,nomeL.length*4.6+11,posL.length*4.6+6);
      for(let i=0;i<POR;i++){if(!m){cel.push(null);continue}
        const n=ini+i,dt=addDias(m.inicio,n-1),hs=m.doses.filter(x=>x.d===dt).map(x=>x.h);
        const ls=[];for(let k=0;k<hs.length;k+=par)ls.push(hs.slice(k,k+par).join('   '));
        cel.push({dt,ls,fora:n>m.dias});alt=Math.max(alt,9+ls.length*5+3)}
      if(y+alt>BOT){doc.addPage();y=M;cabecalho(ini)}
      if(ri%2){doc.setFillColor(247,249,253);doc.rect(M,y,W-2*M,alt,'F')}
      cel.forEach((c,i)=>{if(c&&c.fora){doc.setFillColor(228,231,236);doc.rect(M+cw0+i*cw,y,cw,alt,'F')}});
      doc.setDrawColor(...LINE);doc.setLineWidth(.25);doc.rect(M,y,W-2*M,alt);doc.line(M+cwM,y,M+cwM,y+alt);
      f('bold',10.5);ink(INK);doc.text(nomeL,M+3,y+6);if(m){f('normal',8.5);ink(GREY);doc.text(m.dias+' dias · início '+br(m.inicio),M+3,y+6+nomeL.length*4.6+1)}
      f('normal',10);ink(INK);doc.text(posL,M+cwM+3,y+6);
      cel.forEach((c,i)=>{const cx=M+cw0+i*cw;doc.line(cx,y,cx,y+alt);if(!c)return;
        f('normal',8);ink(GREY);doc.text(ddmm(c.dt),cx+cw/2,y+4.8,{align:'center'});if(c.fora&&!c.ls.length){f('normal',7.5);doc.text('fora do prazo',cx+cw/2,y+9.5,{align:'center'})}
        f('bold',11);ink(INK);c.ls.forEach((l,k)=>doc.text(l,cx+cw/2,y+10.5+k*5,{align:'center'}))});
      y+=alt;
    });
    y+=7;
  }
  // legenda e assinatura
  if(y+26>BOT){doc.addPage();y=M}
  f('normal',9);ink(GREY);
  doc.text('Cada coluna é um dia de uso do medicamento, contado a partir do início; os horários são as doses registradas. Colunas em cinza ficam fora do tempo de uso.',M,y);
  y+=12;doc.setDrawColor(...INK);doc.setLineWidth(.3);
  if(p.status==='liberado'){f('bold',11);ink(INK);doc.text('Tratamento liberado em '+br(p.liberadoEm),M,y)}
  doc.line(180,y,W-M,y);f('normal',9.5);ink(GREY);doc.text('Responsável',180,y+5);
  const hs=p.hist||[];
  if(hs.length){
    y+=16;if(y+20>BOT){doc.addPage();y=M}
    f('bold',11);ink(NAVY);doc.text('HISTÓRICO DE AÇÕES',M,y);y+=3;doc.setDrawColor(...LINE);doc.setLineWidth(.25);doc.line(M,y,W-M,y);y+=6;
    hs.forEach(x=>{f('normal',9.5);const ls=doc.splitTextToSize(x.a,W-2*M-40);const alt=ls.length*4.4+2;
      if(y+alt>BOT){doc.addPage();y=M+4}
      ink(GREY);doc.text(qt(x.t),M,y);ink(INK);doc.text(ls,M+40,y);y+=alt});
  }
  // rodapé em todas as páginas
  const tot=doc.getNumberOfPages(),ger='Gerado em '+br(hoje())+' às '+agora();
  for(let i=1;i<=tot;i++){doc.setPage(i);f('normal',8.5);ink(GREY);doc.text(p.nome+' · '+ger,M,203);doc.text('Página '+i+' de '+tot,W-M,203,{align:'right'})}
  const nome='ficha-antimicrobianos-'+(p.nome.normalize('NFD').replace(/[̀-ͯ]/g,'').replace(/[^\w]+/g,'-').replace(/^-|-$/g,'').toLowerCase()||'paciente')+'.pdf';
  if(await baixar(nome,doc.output('blob'))==='ok')toast('PDF baixado');
}

/* ---------- eventos ---------- */
document.addEventListener('submit',e=>{const s=e.submitter;if(s&&!s.classList.contains('pri')){e.preventDefault();e.stopPropagation()}},true);
document.addEventListener('click',e=>{
  const b=e.target.closest('[data-a]');if(!b)return;const a=b.dataset.a,pid=b.dataset.p,mid=b.dataset.m;
  if(a==='fechar')return fechar();
  if(PERM[a]&&!pode(PERM[a]))return toast('Seu perfil não permite essa ação.');
  if(a==='deldose'&&!pode('farm')){const m=(pacs.find(x=>x.id===pid)||{meds:[]}).meds.find(x=>x.id===mid),d=m&&m.doses.find(x=>x.id===b.dataset.d);
    if(d&&d.por&&d.por!==perfil.id)return toast('Só quem registrou essa dose (ou um farmacêutico) pode apagá-la.')}
  if(a==='abrir'||a==='ficha')return dlgFicha(pid);
  if(a==='dose')return dlgDose(pid,mid,false);
  if(a==='dose2')return dlgDose(pid,mid,true);
  if(a==='preset')return $('#f-mdias').value=b.dataset.n;
  if(a==='ext'){$('#f-ext').value=b.dataset.n;$('#f-ext').dispatchEvent(new Event('input'));return}
  if(a==='estender')return dlgEstender(pid,mid);
  if(a==='addmed')return dlgMed(pid);
  if(a==='editmed')return dlgMed(pid,mid);
  if(a==='pdf')return pdf(pid);
  if(a==='susp'){const p=get(pid),m=p.meds.find(x=>x.id===mid);m.suspenso=!m.suspenso;reg(p,(m.suspenso?'Suspendeu ':'Retomou ')+rotMed(m));salvar(p);return dlgFicha(pid,true)}
  if(a==='delmed'){const p=get(pid),m=p.meds.find(x=>x.id===mid);return dlgConfirma('Remover medicamento?',`“${esc(m.nome)}” e todos os seus registros de dose saem da ficha.`,'Remover',()=>{p.meds=p.meds.filter(x=>x.id!==mid);reg(p,'Removeu '+rotMed(m)+' ('+m.doses.length+' doses registradas)');salvar(p);dlgFicha(pid)},pid)}
  if(a==='deldose'){const p=get(pid),m=p.meds.find(x=>x.id===mid),d=m.doses.find(x=>x.id===b.dataset.d);return dlgConfirma('Apagar registro?',`Dose de ${esc(m.nome)} em ${br(d.d)} às ${esc(d.h)}.`,'Apagar',()=>{m.doses=m.doses.filter(x=>x.id!==d.id);reg(p,'Apagou dose de '+rotMed(m)+' de '+br(d.d)+' às '+d.h);salvar(p);dlgFicha(pid)},pid)}
  if(a==='liberar'){const p=get(pid);dlgConfirma('Liberar tratamento?',`${esc(p.nome)} sai da lista de tratamento e vai para “Liberados”, onde o PDF continua disponível. Se quiser, baixe o PDF antes.`,'Liberar',()=>{p.status='liberado';p.liberadoEm=hoje();reg(p,'Liberou o tratamento');salvar(p);fechar();toast('Tratamento liberado')},pid);const bp=document.createElement('button');bp.innerHTML=ic('download')+'Baixar PDF';bp.dataset.a='pdf';bp.dataset.p=pid;$('#ok').before(bp);return}
  if(a==='reativar'){const p=get(pid);p.status='ativo';delete p.liberadoEm;reg(p,'Voltou para tratamento');salvar(p);fechar();toast('Voltou para tratamento');return}
  if(a==='lixeira'){const p=get(pid);return dlgConfirma('Mover para a lixeira?',`A ficha de ${esc(p.nome)} sai da lista e vai para a Lixeira. Dá para restaurar depois.`,'Mover para lixeira',()=>{p.excluidoEm=quando();reg(p,'Moveu para a lixeira');salvar(p);fechar();toast('Ficha movida para a lixeira')},pid)}
  if(a==='verlixo')return dlgLixeira();
  if(a==='restaurar'){const p=get(pid);delete p.excluidoEm;reg(p,'Restaurou da lixeira');salvar(p);toast('Ficha restaurada');if(b.dataset.v==='lx')setTimeout(dlgLixeira,50);else fechar();return}
  if(a==='excluir'){const p=get(pid);return dlgConfirma('Excluir definitivamente?',`A ficha de ${esc(p.nome)} e todo o seu histórico serão apagados e não poderão ser recuperados. Se quiser guardar, baixe o PDF ou exporte um backup antes.`,'Excluir definitivamente',()=>{excluir(pid);toast('Ficha excluída');if(b.dataset.v==='lx')setTimeout(dlgLixeira,50);else fechar()},b.dataset.v==='lx'?'__lixo':pid)}
});
const setAba=x=>{aba=x;['ativos','lib'].forEach(k=>$('#tab-'+k).setAttribute('aria-selected',x===k));render()};
['ativos','lib'].forEach(k=>$('#tab-'+k).onclick=()=>setAba(k));
document.querySelectorAll('.ti').forEach(s=>s.outerHTML=ic(s.dataset.ic));
$('#lixeira').onclick=dlgLixeira;
$('#busca').addEventListener('input',render);$('#novo').onclick=dlgNovo;
$('#exportar').onclick=async()=>{
  if(!pacs.length)return toast('Ainda não há fichas para exportar.');
  const dados={app:'controle-antimicrobianos',versao:1,exportadoEm:new Date().toISOString(),pacientes:pacs};
  if(await baixar('backup-antimicrobianos-'+hoje()+'.json',new Blob([JSON.stringify(dados,null,1)],{type:'application/json'}))==='ok')toast('Backup baixado: '+pacs.length+' fichas');
};
$('#importar').onclick=()=>{if(!pode('farm'))return toast('Só farmacêuticos podem importar.');$('#arq').click()};
const limpa=p=>{const s=v=>typeof v==='string'?v:'';const okd=v=>/^\d{4}-\d{2}-\d{2}$/.test(v)?v:'';
  return{id:s(p.id),nome:s(p.nome).trim(),dn:okd(p.dn),internamento:okd(p.internamento),status:p.status==='liberado'?'liberado':'ativo',...(okd(p.liberadoEm)?{liberadoEm:p.liberadoEm}:{}),...(s(p.excluidoEm)?{excluidoEm:p.excluidoEm}:{}),criadoEm:s(p.criadoEm),
    meds:(Array.isArray(p.meds)?p.meds:[]).filter(m=>m&&okd(m.inicio)&&m.dias>0).map(m=>({id:s(m.id)||uid(),nome:s(m.nome),pos:s(m.pos),inicio:m.inicio,dias:Math.min(365,Math.round(+m.dias)),suspenso:!!m.suspenso,
      doses:(Array.isArray(m.doses)?m.doses:[]).filter(x=>x&&okd(x.d)&&/^\d{2}:\d{2}$/.test(x.h)).map(x=>({id:s(x.id)||uid(),d:x.d,h:x.h}))})),
    hist:(Array.isArray(p.hist)?p.hist:[]).filter(x=>x&&/^\d{4}-\d{2}-\d{2} \d{2}:\d{2}$/.test(x.t)&&typeof x.a==='string'&&x.a.trim()).map(x=>({t:x.t,a:x.a.slice(0,1000),imp:true}))}};
// Envia uma lista de fichas (de um backup ou da versão antiga) para o banco.
async function importarLista(lista,rotulo){
  let n=0,falhas=0;
  for(const p of lista){
    const atual=pacs.find(x=>x.id===p.id);
    if(atual){const ja=new Set(atual.hist.map(x=>x.t+'|'+x.a.replace(/ — [^—]+$/,'')));p.hist=p.hist.filter(x=>!ja.has(x.t+'|'+x.a))}
    reg(p,rotulo);
    if(await salvar(p))n++;else falhas++;
  }
  await recarregar();
  return{n,falhas};
}
$('#arq').onchange=async()=>{
  const f=$('#arq').files[0];$('#arq').value='';if(!f)return;
  let lista;try{const d=JSON.parse(await f.text());lista=(Array.isArray(d)?d:d.pacientes).map(limpa).filter(p=>p.id&&p.nome)}catch(e){lista=null}
  if(!lista||!lista.length){abrirDlg(`${cab('Arquivo inválido')}<div class="db"><p>Esse arquivo não parece um backup desta ferramenta. Use um arquivo baixado em “Exportar backup”.</p></div><div class="df"><button data-a="fechar">Ok</button></div>`);return}
  const ids=new Set(pacs.map(p=>p.id)),sub=lista.filter(p=>ids.has(p.id)).length;
  dlgConfirma('Importar backup?',`O arquivo tem <b>${lista.length}</b> ficha${lista.length>1?'s':''}: ${lista.length-sub} nova${lista.length-sub===1?'':'s'} e ${sub} que já existe${sub===1?'':'m'} aqui e ser${sub===1?'á substituída':'ão substituídas'} pela versão do arquivo. As outras fichas daqui não mudam.`,'Importar',async()=>{
    fechar();toast('Importando '+lista.length+' fichas…');const r=await importarLista(lista,'Restaurada a partir de backup');toast(r.n+' fichas importadas'+(r.falhas?' · '+r.falhas+' com erro':''))});
};
setInterval(render,60000);

/* ---------- usuários (farmacêutico) ---------- */
async function dlgUsuarios(msg){
  aberto='__usr';
  abrirDlg(`${cab(ic('users')+'Usuários')}<div class="db"><p class="note">Carregando…</p></div>`,true);
  let lista;
  try{lista=await Dados.usuarios()}catch(e){abrirDlg(`${cab(ic('users')+'Usuários')}<div class="db"><p class="lg-erro">${esc(e.message)}</p></div><div class="df"><button data-a="fechar">Fechar</button></div>`,true);return}
  const linha=u=>`<li class="${u.ativo?'':'inativo'}"><div class="u-id"><span class="av">${esc(iniciais(u.nome))}</span><div><b>${esc(u.nome)}${u.id===perfil.id?' <span class="chip ok">você</span>':''}</b><span class="meta">${esc(u.email)}${!u.ativo?' · desativado':u.troca_senha?' · ainda não criou a senha':''}</span></div></div>
    <div class="u-a"><label class="sr" for="pp-${esc(u.id)}">Papel de ${esc(u.nome)}</label><select id="pp-${esc(u.id)}" data-u="${esc(u.id)}" class="u-papel"${u.id===perfil.id?' disabled':''}>${Object.keys(ROTULO).map(k=>`<option value="${k}"${u.papel===k?' selected':''}>${ROTULO[k]}</option>`).join('')}</select>
    <button data-ua="redefinir" data-u="${esc(u.id)}" data-n="${esc(u.nome)}">${ic('lock')}Senha padrão</button>
    ${u.id===perfil.id?'':`<button data-ua="${u.ativo?'desativar':'ativar'}" data-u="${esc(u.id)}" data-n="${esc(u.nome)}" class="${u.ativo?'danger':''}">${u.ativo?ic('x')+'Desativar':ic('restore')+'Ativar'}</button>`}</div></li>`;
  abrirDlg(`${cab(ic('users')+'Usuários',lista.length+' pessoa'+(lista.length===1?'':'s'))}<div class="db">
${msg?`<p class="u-msg">${esc(msg)}</p>`:''}
<form id="u-form" class="u-novo" novalidate><h4>${ic('plus')}Novo usuário</h4>
<div class="row3"><div><label for="u-nome-n">Nome</label><input id="u-nome-n" required autocomplete="off"></div><div><label for="u-email-n">E-mail</label><input id="u-email-n" type="email" required autocomplete="off"></div>
<div><label for="u-papel-n">Papel</label><select id="u-papel-n">${Object.keys(ROTULO).map(k=>`<option value="${k}"${k==='tecnico'?' selected':''}>${ROTULO[k]}</option>`).join('')}</select></div></div>
<p class="note">A pessoa entra com a senha padrão e cria uma senha própria no primeiro acesso.</p>
<div style="display:flex;justify-content:flex-end"><button class="pri" id="u-criar">${ic('save')}Criar usuário</button></div></form>
<ul class="usrs">${lista.map(linha).join('')}</ul></div>
<div class="df"><button data-a="fechar">Fechar</button></div>`,true);
  $('#u-form').onsubmit=async e=>{e.preventDefault();const nome=$('#u-nome-n').value.trim(),email=$('#u-email-n').value.trim(),papel=$('#u-papel-n').value;
    if(!nome||!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email))return toast('Preencha nome e um e-mail válido.');
    $('#u-criar').disabled=true;
    try{await Dados.adminUsuarios({acao:'criar',nome,email,papel});dlgUsuarios(nome+' foi criado(a) como '+ROTULO[papel]+'. Passe a senha padrão para essa pessoa.')}
    catch(err){toast(err.message);$('#u-criar').disabled=false}};
  dlg.querySelectorAll('.u-papel').forEach(s=>s.onchange=async()=>{
    try{await Dados.adminUsuarios({acao:'atualizar',id:s.dataset.u,papel:s.value});toast('Papel alterado para '+ROTULO[s.value])}
    catch(err){toast(err.message);dlgUsuarios()}});
  dlg.querySelectorAll('[data-ua]').forEach(bt=>bt.onclick=()=>{
    const ac=bt.dataset.ua,id=bt.dataset.u,nm=bt.dataset.n;
    const txt={redefinir:`A senha de <b>${esc(nm)}</b> volta a ser a senha padrão, e a pessoa vai criar uma nova no próximo acesso.`,
      desativar:`<b>${esc(nm)}</b> não vai mais conseguir entrar. O histórico com o nome da pessoa continua guardado.`,
      ativar:`<b>${esc(nm)}</b> volta a poder entrar com a senha que já tinha.`}[ac];
    dlgConfirma({redefinir:'Voltar para a senha padrão?',desativar:'Desativar usuário?',ativar:'Ativar usuário?'}[ac],txt,{redefinir:'Voltar para a padrão',desativar:'Desativar',ativar:'Ativar'}[ac],async()=>{
      try{await Dados.adminUsuarios(ac==='redefinir'?{acao:'redefinir',id}:{acao:'atualizar',id,ativo:ac==='ativar'});
        dlgUsuarios(ac==='redefinir'?'A senha de '+nm+' voltou a ser a padrão.':nm+(ac==='ativar'?' foi ativado(a).':' foi desativado(a).'))}
      catch(err){toast(err.message);dlgUsuarios()}},'__usr');
  });
}
$('#usuarios').onclick=()=>{if(pode('farm'))dlgUsuarios()};
document.addEventListener('click',e=>{if(e.target.closest('[data-a="verusr"]'))dlgUsuarios()});

/* ---------- migração das fichas salvas no navegador (versão antiga) ---------- */
function verificarMigracao(){
  const box=$('#migrar');box.hidden=true;
  if(!pode('farm'))return;
  let antigas=[];try{if(localStorage.getItem('atm-migrado')!=='1')antigas=JSON.parse(localStorage.getItem('atm-pacs')||'[]')}catch(e){}
  antigas=(Array.isArray(antigas)?antigas:[]).map(limpa).filter(p=>p.id&&p.nome);
  if(!antigas.length)return;
  box.innerHTML=`<div>${ic('upload')}<div><b>${antigas.length} ficha${antigas.length>1?'s':''} salva${antigas.length>1?'s':''} só neste navegador</b><span>São da versão antiga, antes do banco de dados. Envie para o banco para toda a equipe ver.</span></div></div>
  <div><button id="mg-nao">Agora não</button><button class="pri" id="mg-sim">${ic('upload')}Enviar para o banco</button></div>`;
  box.hidden=false;
  $('#mg-nao').onclick=()=>{box.hidden=true};
  $('#mg-sim').onclick=()=>dlgConfirma('Enviar fichas para o banco?',`<b>${antigas.length}</b> ficha${antigas.length>1?'s':''} deste navegador vão para o banco de dados, com doses e histórico. Fichas que já estiverem no banco são atualizadas.`,'Enviar',async()=>{
    fechar();box.hidden=true;toast('Enviando '+antigas.length+' fichas…');
    const r=await importarLista(antigas,'Migrada da versão antiga (salva no navegador)');
    if(!r.falhas){try{localStorage.setItem('atm-migrado','1')}catch(e){}}
    toast(r.n+' fichas enviadas'+(r.falhas?' · '+r.falhas+' com erro, tente de novo':''));if(r.falhas)verificarMigracao()});
}

/* ---------- login ---------- */
const iniciais=n=>String(n||'?').trim().split(/\s+/).map(x=>x[0]).filter(Boolean).slice(0,2).join('').toUpperCase();
let senhaDoLogin='';
function telaLogin(qual){['lg-form','lg-nova','lg-config'].forEach(id=>$('#'+id).hidden=id!==qual);document.body.classList.add('deslogado');document.body.classList.remove('iniciando')}
function erroLogin(id,msg){const e=$('#'+id);e.textContent=msg||'';e.hidden=!msg}
function ocupado(bt,sim,txt){bt.disabled=sim;if(sim){bt.dataset.txt=bt.innerHTML;bt.innerHTML='<span class="spin" aria-hidden="true"></span>'+txt}else if(bt.dataset.txt)bt.innerHTML=bt.dataset.txt}

async function aposLogin(sessao){
  try{perfil=await Dados.perfil(sessao.user.id)}catch(e){perfil=null;await Dados.sair();telaLogin('lg-form');erroLogin('lg-erro',e.message);return}
  if(!perfil){await Dados.sair();telaLogin('lg-form');erroLogin('lg-erro','Seu usuário não tem perfil no sistema. Fale com o farmacêutico responsável.');return}
  if(!perfil.ativo){perfil=null;await Dados.sair();telaLogin('lg-form');erroLogin('lg-erro','Seu usuário está desativado. Fale com o farmacêutico responsável.');return}
  if(perfil.troca_senha){telaLogin('lg-nova');atualizarReq();setTimeout(()=>$('#lg-n1').focus(),50);return}
  entrarNoApp();
}
function entrarNoApp(){
  document.body.dataset.papel=perfil.papel;
  $('#u-nome').textContent=perfil.nome;$('#u-perfil').textContent=ROTULO[perfil.papel]||perfil.papel;$('#u-av').textContent=iniciais(perfil.nome);
  $('#lg-senha').value='';$('#lg-n1').value='';$('#lg-n2').value='';senhaDoLogin='';erroLogin('lg-erro','');
  document.body.classList.remove('deslogado','iniciando');window.scrollTo(0,0);
  $('#lista').innerHTML='<p class="note">Carregando fichas…</p>';
  recarregar().then(verificarMigracao);
  Dados.tempoReal(()=>agendarRecarga());
}
async function voltarAoLogin(msg){
  perfil=null;pacs=[];delete document.body.dataset.papel;
  if(dlg.open)fechar();
  await Dados.sair();
  telaLogin('lg-form');erroLogin('lg-erro',msg||'');window.scrollTo(0,0);
}
$('#sair').onclick=()=>voltarAoLogin();
$('#lg-cancelar').onclick=e=>{e.preventDefault();voltarAoLogin()};

document.querySelectorAll('.olho').forEach(bt=>bt.onclick=()=>{const i=$('#'+bt.dataset.alvo),v=i.type==='password';i.type=v?'text':'password';bt.innerHTML=ic(v?'eyeoff':'eye');bt.setAttribute('aria-label',v?'Ocultar senha':'Mostrar senha')});

$('#lg-form').addEventListener('submit',async e=>{
  e.preventDefault();const em=$('#lg-email').value.trim(),se=$('#lg-senha').value,bt=$('#lg-entrar');
  if(!/^[^@\s]+@[^@\s]+$/.test(em)){erroLogin('lg-erro','Digite um e-mail válido.');$('#lg-email').focus();return}
  if(!se){erroLogin('lg-erro','Digite sua senha.');$('#lg-senha').focus();return}
  erroLogin('lg-erro','');ocupado(bt,true,'Entrando…');
  try{const s=await Dados.entrar(em,se,$('#lg-manter').checked);senhaDoLogin=se;await aposLogin(s)}
  catch(err){erroLogin('lg-erro',err.message);$('#lg-senha').select()}
  finally{ocupado(bt,false)}
});

const REQ={tam:v=>v.length>=8,num:v=>/\d/.test(v),dif:v=>!!v&&v!==senhaDoLogin,igual:(v,w)=>!!v&&v===w};
function atualizarReq(){const v=$('#lg-n1').value,w=$('#lg-n2').value;let tudo=true;
  document.querySelectorAll('#lg-req li').forEach(li=>{const okr=REQ[li.dataset.r](v,w);li.classList.toggle('ok',okr);tudo=tudo&&okr});if(tudo)erroLogin('lg-nova-erro','');return tudo}
['lg-n1','lg-n2'].forEach(id=>$('#'+id).addEventListener('input',atualizarReq));
$('#lg-nova').addEventListener('submit',async e=>{
  e.preventDefault();const bt=$('#lg-salvar');
  if(!atualizarReq()){erroLogin('lg-nova-erro','A senha nova ainda não cumpre todos os itens da lista.');return}
  erroLogin('lg-nova-erro','');ocupado(bt,true,'Salvando…');
  try{await Dados.trocarSenha($('#lg-n1').value);perfil.troca_senha=false;toast('Senha criada. Bem-vindo(a)!');entrarNoApp()}
  catch(err){erroLogin('lg-nova-erro',err.message)}
  finally{ocupado(bt,false)}
});

const avisoLg=(t,txt)=>abrirDlg(`${cab(t)}<div class="db"><p>${txt}</p></div><div class="df"><button data-a="fechar">Ok</button></div>`);
$('#lg-esqueci').onclick=e=>{e.preventDefault();avisoLg('Esqueci minha senha','Peça ao farmacêutico responsável para voltar a sua senha para a senha padrão. No próximo acesso, você entra com ela e cria uma senha nova.')};
$('#lg-acesso').onclick=e=>{e.preventDefault();avisoLg('Pedir acesso','Os usuários são criados pelo farmacêutico responsável, na tela “Usuários”. Peça para ele criar o seu com o seu e-mail.')};

/* ---------- início ---------- */
(async()=>{
  if(!Dados.iniciar()){telaLogin('lg-config');return}
  Dados.aoMudarSessao((ev)=>{if(ev==='SIGNED_OUT'&&perfil)voltarAoLogin('Sua sessão terminou. Entre de novo.')});
  let s=null;try{s=await Dados.sessao()}catch(e){}
  if(s)await aposLogin(s);else telaLogin('lg-form');
})();
}
