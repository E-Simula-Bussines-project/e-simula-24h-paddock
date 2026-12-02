const fs=require('fs'),vm=require('vm'),assert=require('assert');
let code=fs.readFileSync(require('path').join(__dirname,'../js/motor-cliente.js'),'utf8');
// Keep original engine and templates; replace browser startup only for deterministic tests.
let p=code.lastIndexOf('    document.addEventListener(\'click\','); console.log('p',p);
if(p<0)throw Error('event boundary missing');
code=code.slice(0,p)+`globalThis.api={nuevo,initBots,intentaAvanzar,dec,mark,ratios,teamState,pubVisible,visRounds,oblig,renderCore,renderInfo,renderBlock,renderAdmin,get S(){return S},set S(x){S=x}};\n}`;
let data=new Map(),storage={getItem:k=>data.get(k)||null,setItem:(k,v)=>data.set(k,v)};
let elements={};const element=()=>({innerHTML:'',textContent:'',hidden:false,style:{},value:'',querySelectorAll:()=>[],querySelector:()=>element(),addEventListener:()=>{},insertAdjacentHTML:()=>{}});
const ctx={localStorage:storage,sessionStorage:{getItem:k=>k==='paddock-rol'?'admin':null},location:{search:''},URLSearchParams,console,document:{querySelector:s=>elements[s]??(elements[s]=element()),addEventListener:()=>{}},cancelAnimationFrame:()=>{},setInterval:()=>{},Math,Date};
vm.createContext(ctx);vm.runInContext(code,ctx);const a=ctx.api;
function testSeason(mode){a.S=a.nuevo();a.initBots();a.S.teams.forEach(t=>{let d=a.dec(t,1);d.nombre='Equipo '+t.id;d.estrategia='DIFERENCIACION';d.jefe='ESTRATEGA';a.mark(t,1,'estrategia');a.mark(t,1,'rrhh');assert.equal(a.oblig(t,1).length,0);});
 for(let r=1;r<=12;r++){for(const t of a.S.teams){let d=a.dec(t,r);if(mode==='loss'){d.rrhh=35000;d.idi=40000;d.ventas=18000;}if(mode==='profit'){d.rrhh=1000;d.idi=1000;d.compras=1000;d.ventas=1000;d.rscp=0;d.precio='ALTO';d.proveedor='ECONOMICO';d.stock='BAJO';d.hospitality=true;}if(mode==='invest'){d.idi=8000;d.proyecto='AERO';d.prestamo=r===3?30000:0;d.hospitality=true;d.proveedor='PREMIUM';d.stock='ALTO';} }assert(a.intentaAvanzar(),a.S.advErr);for(const t of a.S.teams){let p=t.pub[r],R=a.ratios(p);assert(p.cuadreDiario);assert(Math.abs(R.at-R.pn-R.pex)<1);assert.equal(p.fl.tesFin,p.L.tes);if([2,4,7,12].includes(r)){assert.equal(p.L.ivaRep,0);assert.equal(p.L.ivaSop,0);}if(r===2){assert.equal(a.teamState(t).mode,'EMISION');assert.equal(a.pubVisible(t),t.pub[1]);}if([2,3,4,5,6,9,10,11].includes(r)){assert(a.S.res[r].race.snaps.length===24);t.vis[r]={sec:120,done:true};}}
 }assert(a.S.fin);const t=a.S.teams[0];assert(t.pub[12].L.fx.is);assert.equal(t.pub[12].L.pagosCta,0);if(mode==='loss')assert.equal(t.pub[12].L.fx.is.cuota,0);if(mode==='profit')assert(t.pub[12].L.fx.is.cuota>0);console.log(mode,'12 rounds, 2 teams, bots',a.S.bots.length,'final tes',t.pub[12].tes,'tax',t.pub[12].L.fx.is.cuota,'OK');
}
for(const mode of ['standard','loss','invest','profit'])testSeason(mode);
// Check the original HTML generators for all information tabs and each admin configuration tab.
a.S.who='t1';a.S.view='informacion';let t=a.S.teams[0];for(let tab of 'ABCDEFGHIJKLM'){a.S.infoTab=tab;a.S.infoR=12;a.renderInfo(t,a.teamState(t));assert(elements['#main'].innerHTML.includes('Información'));console.log('info',tab,'OK');}a.S.who='admin';for(let tab of ['partida','plazos','contab','carreras','puntos','params']){a.S.adminTab=tab;a.renderAdmin();assert(elements['#main'].innerHTML.length>100);console.log('admin',tab,'OK');}
