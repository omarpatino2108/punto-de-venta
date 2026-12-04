const $=s=>document.querySelector(s);
const load=(k,d)=>{try{return JSON.parse(localStorage.getItem(k))??d}catch{return d}};
const save=(k,v)=>{try{localStorage.setItem(k,JSON.stringify(v))}catch{}};
const el=(tag,text)=>{const e=document.createElement(tag);if(text!==undefined)e.textContent=text;return e};
const hoy=()=>{const d=new Date();return new Date(d-d.getTimezoneOffset()*6e4).toISOString().slice(0,10)};

let productos=load('pos_prod',[{nombre:'Cuaderno',precio:35,stock:20},{nombre:'Pluma',precio:8,stock:50},{nombre:'Folder',precio:6,stock:3}]);
let ventas=load('pos_ventas',[]),ticket=new Map();
const $$=n=>'$'+n.toFixed(2);
const total=()=>[...ticket].reduce((s,[p,c])=>s+p.precio*c,0);
function pintar(){
  $('#productos').replaceChildren(...productos.map(p=>{
    const quedan=p.stock-(ticket.get(p)||0);
    const b=el('button',`${p.nombre} ${$$(p.precio)} (quedan ${quedan}${quedan<=5?', resurtir':''})`);
    b.disabled=quedan<=0;b.onclick=()=>{ticket.set(p,(ticket.get(p)||0)+1);$('#msg').textContent='';pintar()};return b;
  }));
  $('#ticket').replaceChildren(...[...ticket].map(([p,c])=>{const tr=el('tr');tr.append(el('td',`${c} x ${p.nombre}`),el('td',$$(p.precio*c)));return tr}));
  $('#total').textContent='Total: '+$$(total());
  const dia=ventas.filter(v=>v.fecha===hoy());
  $('#corte').textContent=`${dia.length} venta(s), ${$$(dia.reduce((s,v)=>s+v.total,0))}`;
}
$('#cobrar').onclick=()=>{
  if(!ticket.size){$('#msg').textContent='El ticket está vacío.';return}
  const t=total();
  ventas.push({fecha:hoy(),total:t,detalle:[...ticket].map(([p,c])=>`${c} x ${p.nombre}`).join('; ')});
  ticket.forEach((c,p)=>p.stock-=c);ticket.clear();
  save('pos_prod',productos);save('pos_ventas',ventas);$('#msg').textContent='Venta registrada: '+$$(t);pintar();
};
$('#vaciar').onclick=()=>{ticket.clear();pintar()};
$('#alta').onsubmit=e=>{e.preventDefault();const f=Object.fromEntries(new FormData(e.target));
  productos.push({nombre:f.nombre,precio:Number(f.precio),stock:Number(f.stock)});save('pos_prod',productos);e.target.reset();pintar()};
$('#csv').onclick=()=>{
  const q=v=>{let s=String(v);if(/^[=+\-@]/.test(s))s="'"+s;return '"'+s.replaceAll('"','""')+'"'};
  const csv=['fecha,total,detalle',...ventas.map(v=>[v.fecha,v.total,v.detalle].map(q).join(','))].join('\n');
  const a=el('a');a.href=URL.createObjectURL(new Blob(['\ufeff'+csv],{type:'text/csv'}));a.download='ventas.csv';a.click();
};
pintar();
