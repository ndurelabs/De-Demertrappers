import './style.css';
import * as XLSX from 'xlsx';
import { Capacitor } from '@capacitor/core';
import { Filesystem, Directory } from '@capacitor/filesystem';
import { Share } from '@capacitor/share';

const KEY='demertrappers_data_v1';
const thisYear=new Date().getFullYear();
const empty=()=>({club:'De Demertrappers',year:thisYear,years:[thisYear],members:[],rides:[]});
let data=load(), screen='home', editing=null, notice='';
function load(){try{return {...empty(),...JSON.parse(localStorage.getItem(KEY)||'{}')}}catch{return empty()}}
function save(){localStorage.setItem(KEY,JSON.stringify(data));}
function id(date){return date}
function fmt(n){return Number(n||0).toLocaleString('nl-BE',{maximumFractionDigits:1})}
function dateFmt(s){return new Date(s+'T12:00:00').toLocaleDateString('nl-BE')}
function esc(s){return String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]))}
function members(){return data.members.filter(m=>m.active).sort((a,b)=>a.name.localeCompare(b.name,'nl'))}
function rides(){return data.rides.filter(r=>Number(r.year)===Number(data.year)).sort((a,b)=>a.date.localeCompare(b.date))}
function stats(){return data.members.map(m=>{let rs=rides().filter(r=>r.present.includes(m.name));return {...m,rides:rs.length,km:rs.reduce((s,r)=>s+Number(r.km),0)}})}
function ranking(field){return stats().sort((a,b)=>b[field]-a[field]||a.name.localeCompare(b.name,'nl'))}
function podium(list,field){return `<div class="podium">${list.slice(0,3).map((m,i)=>`<div class="pod p${i}"><div>${['🥇','🥈','🥉'][i]}</div><b>${esc(m.name)}</b><strong>${fmt(m[field])}${field==='km'?' km':' ritten'}</strong></div>`).join('')}</div>`}
function table(list,field,label){return `<div class="tablewrap"><table><thead><tr><th>#</th><th>Naam</th><th>${label}</th></tr></thead><tbody>${list.map((m,i)=>`<tr><td>${i+1}</td><td>${esc(m.name)}</td><td>${fmt(m[field])}${field==='km'?' km':''}</td></tr>`).join('')||'<tr><td colspan="3">Nog geen leden of resultaten.</td></tr>'}</tbody></table></div>`}
function header(){return `<header><div><div class="brand">${esc(data.club)}</div><small>Fietsjaar ${data.year}</small></div><button class="yearbtn" data-action="year">Jaar wijzigen</button></header>`}
function home(){return `<h2>Wat wil je doen?</h2><div class="homegrid">
<button class="tile green" data-action="new">＋<span>Nieuwe rit</span></button>
<button class="tile blue" data-action="rank">🏆<span>Klassementen</span></button>
<button class="tile teal" data-action="members">👥<span>Ploegleden</span></button>
<button class="tile navy" data-action="overview">📋<span>Overzicht</span></button></div>
<div class="quick"><b>${rides().length}</b> ritten dit jaar <span>•</span> <b>${fmt(rides().reduce((s,r)=>s+Number(r.km),0))}</b> clubkilometers</div>
<button class="btn outline" data-action="export">Excel-back-up maken</button>`}
function rideForm(){let r=editing?data.rides.find(x=>x.date===editing&&x.year===data.year):null;let date=r?.date||new Date().toISOString().slice(0,10);return `<h2>${r?'Rit wijzigen':'Nieuwe rit'}</h2><form id="rideform"><label>Datum<input name="date" type="date" required value="${date}"></label><label>Afstand in kilometer<input name="km" type="number" min=".1" max="1000" step=".1" inputmode="decimal" placeholder="Bijvoorbeeld 65" required value="${r?.km??''}"></label><div class="subhead">Wie was aanwezig?</div><div class="actions"><button type="button" class="mini" data-action="all">Iedereen</button><button type="button" class="mini" data-action="none">Niemand</button></div><div class="checks">${members().map(m=>`<label class="check"><input type="checkbox" name="present" value="${esc(m.name)}" ${r?.present.includes(m.name)?'checked':''}><span>${esc(m.name)}</span></label>`).join('')||'<p>Voeg eerst ploegleden toe.</p>'}</div><button class="btn green" type="submit">Rit opslaan</button></form><button class="btn outline" data-action="home">Terug</button>`}
function ranks(){let km=ranking('km'),nr=ranking('rides');return `<h2>Klassement ${data.year}</h2><section class="panel"><h3>Meeste kilometers</h3>${podium(km,'km')}${table(km,'km','Kilometers')}</section><section class="panel"><h3>Meeste ritten</h3>${podium(nr,'rides')}${table(nr,'rides','Ritten')}</section><button class="btn outline" data-action="home">Terug</button>`}
function memberScreen(){return `<h2>Ploegleden</h2><form id="memberform" class="add"><input name="name" maxlength="40" placeholder="Naam nieuw ploeglid" required><button class="btn green">Toevoegen</button></form>${data.members.slice().sort((a,b)=>a.name.localeCompare(b.name,'nl')).map(m=>`<div class="member ${m.active?'':'inactive'}"><span>${esc(m.name)} ${m.active?'':'(inactief)'}</span><button class="mini" data-action="rename" data-name="${esc(m.name)}">Naam</button><button class="mini" data-action="toggle" data-name="${esc(m.name)}">${m.active?'Pauzeren':'Activeren'}</button></div>`).join('')}<button class="btn outline" data-action="home">Terug</button>`}
function overview(){let rs=rides().slice().reverse();return `<h2>Overzicht ${data.year}</h2><div class="quick"><b>${rs.length}</b> ritten <span>•</span> <b>${fmt(rs.reduce((s,r)=>s+Number(r.km),0))}</b> km</div>${rs.map(r=>`<article class="ride"><div><b>${dateFmt(r.date)}</b><strong>${fmt(r.km)} km</strong></div><p>${r.present.map(esc).join(', ')}</p><div class="actions"><button class="mini" data-action="edit" data-date="${r.date}">Wijzigen</button><button class="mini danger" data-action="delete" data-date="${r.date}">Verwijderen</button></div></article>`).join('')||'<p class="empty">Nog geen ritten geregistreerd.</p>'}<button class="btn outline" data-action="export">Excel-back-up maken</button><button class="btn outline" data-action="home">Terug</button>`}
function render(){document.querySelector('#app').innerHTML=header()+`<main>${notice?`<div class="notice">${esc(notice)}</div>`:''}${screen==='home'?home():screen==='ride'?rideForm():screen==='rank'?ranks():screen==='members'?memberScreen():overview()}</main>`;bind()}
function say(t){notice=t;render();setTimeout(()=>{notice='';render()},3500)}
function bind(){
 document.querySelectorAll('[data-action]').forEach(b=>b.onclick=()=>action(b.dataset));
 const rf=document.querySelector('#rideform');if(rf)rf.onsubmit=e=>{e.preventDefault();let fd=new FormData(rf),date=fd.get('date'),km=Number(String(fd.get('km')).replace(',','.')),present=fd.getAll('present');if(!date||!km||km<=0||!present.length)return say('Vul datum, kilometer en minstens één aanwezig lid in.');if(Number(date.slice(0,4))!==Number(data.year))return say('De datum moet in het gekozen fietsjaar vallen.');let old=data.rides.find(x=>x.date===date&&x.year===data.year);if(old&&date!==editing)return say('Er bestaat al een rit op deze datum.');let idx=data.rides.findIndex(x=>x.year===data.year&&x.date===editing);let obj={year:data.year,date,km,present};if(idx>=0)data.rides[idx]=obj;else data.rides.push(obj);save();editing=null;screen='overview';say('De rit is opgeslagen.');};
 const mf=document.querySelector('#memberform');if(mf)mf.onsubmit=e=>{e.preventDefault();let name=new FormData(mf).get('name').trim();if(!name)return;if(data.members.some(m=>m.name.toLowerCase()===name.toLowerCase()))return say('Deze naam bestaat al.');data.members.push({name,active:true});save();say('Ploeglid toegevoegd.');};
}
async function action(d){switch(d.action){
 case'home':screen='home';break;case'new':editing=null;screen='ride';break;case'rank':screen='rank';break;case'members':screen='members';break;case'overview':screen='overview';break;
 case'all':document.querySelectorAll('input[name=present]').forEach(x=>x.checked=true);break;case'none':document.querySelectorAll('input[name=present]').forEach(x=>x.checked=false);break;
 case'edit':editing=d.date;screen='ride';break;
 case'delete':if(confirm('Deze rit verwijderen?')){data.rides=data.rides.filter(r=>!(r.year===data.year&&r.date===d.date));save();say('Rit verwijderd.');return;}break;
 case'rename':{let n=prompt('Nieuwe naam:',d.name)?.trim();if(n&&n!==d.name&&!data.members.some(m=>m.name.toLowerCase()===n.toLowerCase())){data.members.find(m=>m.name===d.name).name=n;data.rides.forEach(r=>r.present=r.present.map(x=>x===d.name?n:x));save();say('Naam aangepast.');return;}break;}
 case'toggle':{let m=data.members.find(m=>m.name===d.name);m.active=!m.active;save();say('Lidstatus aangepast.');return;}
 case'year':{let y=prompt('Welk fietsjaar?',String(data.year));if(y&&/^\d{4}$/.test(y)&&Number(y)>=2000&&Number(y)<=2100){data.year=Number(y);if(!data.years.includes(data.year))data.years.push(data.year);save();}break;}
 case'export':await exportExcel();return;
 }render()}
async function exportExcel(){
 const allRides=data.rides.slice().sort((a,b)=>a.date.localeCompare(b.date));
 const memberRows=data.members.map(m=>{let rs=allRides.filter(r=>r.present.includes(m.name));return {Naam:m.name,Status:m.active?'Actief':'Inactief',Ritten:rs.length,Kilometers:rs.reduce((s,r)=>s+Number(r.km),0)}});
 const kmRank=ranking('km').map((m,i)=>({Plaats:i+1,Naam:m.name,Kilometers:m.km}));
 const rideRank=ranking('rides').map((m,i)=>({Plaats:i+1,Naam:m.name,Ritten:m.rides}));
 const rideRows=allRides.map(r=>({Jaar:r.year,Datum:r.date,Kilometers:r.km,Aanwezigen:r.present.join(', ')}));
 const wb=XLSX.utils.book_new();
 for(const [name,rows] of [['Ploegleden',memberRows],['Alle ritten',rideRows],['Klassement kilometers',kmRank],['Klassement ritten',rideRank]])XLSX.utils.book_append_sheet(wb,XLSX.utils.json_to_sheet(rows),name);
 const out=XLSX.write(wb,{bookType:'xlsx',type:'base64'}),fileName=`Demertrappers-back-up-${new Date().toISOString().slice(0,10)}.xlsx`;
 try{
  if(Capacitor.isNativePlatform()){let saved=await Filesystem.writeFile({path:fileName,data:out,directory:Directory.Cache});await Share.share({title:'Excel-back-up De Demertrappers',url:saved.uri,dialogTitle:'Bewaar je Excel-back-up'});}
  else {let blob=new Blob([XLSX.write(wb,{bookType:'xlsx',type:'array'})],{type:'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'});let a=document.createElement('a');a.href=URL.createObjectURL(blob);a.download=fileName;a.click();URL.revokeObjectURL(a.href);}
  say('Excel-back-up is aangemaakt.');
 }catch(e){say('Export lukte niet. Probeer opnieuw.');}
}
render();
