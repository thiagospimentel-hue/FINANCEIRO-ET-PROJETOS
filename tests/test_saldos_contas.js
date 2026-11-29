const {chromium}=require('/home/claude/.npm-global/lib/node_modules/playwright');
(async()=>{
  const b=await chromium.launch({executablePath:'/opt/pw-browsers/chromium'}); const p=await b.newPage();
  let ok=0,f=0; const T=(n,c,d)=>{ if(c){ok++;} else {f++; console.log('FAIL',n,d||'');} };
  await p.goto('file://'+process.cwd()+'/index.html'); await p.waitForTimeout(500);
  const r=await p.evaluate(async()=>{
    SESSION.role='admin';
    DATA.minhasEmpresas=[{id:'e1',nome:'ET Eng',contas:[{id:'c1',banco:'Itaú',apelido:'Principal',saldoInicial:1000},{id:'c2',banco:'Inter'}]},{id:'e2',nome:'Pimentel',contas:[{id:'c3',banco:'BB'}]}];
    DATA.caixa=[{id:'m1',tipo:'entrada',valor:500,contaId:'c1',data:'2026-11-01'},{id:'m2',tipo:'saida',valor:200,contaId:'c1',data:'2026-11-02'},{id:'m3',tipo:'entrada',valor:50,contaId:'c3',data:'2026-11-02'},{id:'m4',tipo:'saida',valor:30,data:'2026-11-03'}];
    FILTER_EMPRESA='e2';
    const s=saldosPorConta();
    render(); const btn=!!document.getElementById('btnSaldos'); const antes=!!document.getElementById('sdDrawer');
    document.getElementById('btnSaldos').click();
    const txt=document.getElementById('sdDrawer')?document.getElementById('sdDrawer').innerText:'';
    const inp=document.querySelector('.sdIni[data-c="c2"]'); inp.value='250,50'; inp.dispatchEvent(new Event('change',{bubbles:true}));
    const ini=DATA.minhasEmpresas[0].contas[1].saldoInicial;
    const s2=saldosPorConta();
    document.getElementById('sdFechar').click();
    return {c1:s.emps[0].cs[0].saldo,tot1:s.emps[0].total,tot2:s.emps[1].total,geral:s.geral,sem:s.sem,btn,antes,aberto:txt.includes('ET Eng')&&txt.includes('Pimentel'),ini,geral2:s2.geral,fechou:!document.getElementById('sdDrawer')};
  });
  T('saldo c1 = 1000+500-200', r.c1===1300, r);
  T('totais por empresa e geral ignoram filtro de empresa', r.tot1===1300&&r.tot2===50&&r.geral===1350, r);
  T('lançamentos sem conta separados', r.sem.n===1&&r.sem.saldo===-30, r.sem);
  T('botão, abre e fecha', r.btn&&!r.antes&&r.aberto&&r.fechou, r);
  T('saldo inicial editável soma', r.ini===250.5&&r.geral2===1600.5, r);
  console.log(ok+' ok, '+f+' falhas'); await b.close(); process.exit(f?1:0);
})();
