const {chromium}=require('/home/claude/.npm-global/lib/node_modules/playwright');
(async()=>{
  const b=await chromium.launch({executablePath:'/opt/pw-browsers/chromium'}); const p=await b.newPage();
  let ok=0,f=0; const T=(n,c,d)=>{ if(c){ok++;} else {f++; console.log('FAIL',n,d||'');} };
  await p.goto('file://'+process.cwd()+'/index.html'); await p.waitForTimeout(500);
  const r=await p.evaluate(async()=>{
    SESSION.role='admin';
    DATA.minhasEmpresas=[{id:'e1',nome:'ET Eng',contas:[{id:'c1',banco:'Itaú',apelido:'Principal',saldoInicial:1000},{id:'c2',banco:'Inter'}]},{id:'e2',nome:'Pimentel',contas:[{id:'c3',banco:'BB'}]}];
    DATA.caixa=[{id:'m1',tipo:'entrada',valor:500,contaId:'c1',data:'2026-11-01'},{id:'m2',tipo:'saida',valor:200,contaId:'c1',data:'2026-11-02'},{id:'m5',tipo:'entrada',valor:100,contaId:'c1',data:'2026-11-20'},{id:'m3',tipo:'entrada',valor:50,contaId:'c3',data:'2026-11-02'},{id:'m4',tipo:'saida',valor:30,data:'2026-11-03'}];
    FILTER_EMPRESA='e2'; TAB='saldos'; render();
    const menu=!!document.querySelector('[data-tab="saldos"]'); const tela=document.body.innerText.includes('Saldos reais x caixa');
    const set=(c,f,v)=>{ const i=document.querySelector('.sdCampo[data-c="'+c+'"][data-f="'+f+'"]'); i.value=v; i.dispatchEvent(new Event('change',{bubbles:true})); };
    set('c1','saldoReal','1.300,00'); set('c1','saldoRealData','10/11/2026'); set('c1','limite','5000');
    const k=saldosPorConta().emps[0].cs[0];
    set('c1','saldoReal','1250'); const k2=saldosPorConta().emps[0].cs[0];
    return {menu,tela,k,k2,persist:DATA.minhasEmpresas[0].contas[0].limite,txt:document.body.innerText.includes('Diferença')};
  });
  T('aba no menu e tela', r.menu&&r.tela&&r.txt, r);
  T('caixa até a data = 1000+500-200', r.k.caixaAte===1300&&r.k.caixa===1400, r.k);
  T('diferença zero e disponível com limite', r.k.dif===0&&r.k.disp===6300&&r.k.lim===5000, r.k);
  T('projeção soma lançamentos após a data', r.k.proj===1400, r.k);
  T('diferença -50 quando real 1250', r.k2.dif===-50, r.k2);
  T('salva limite', r.persist===5000);
  console.log(ok+' ok, '+f+' falhas'); await b.close(); process.exit(f?1:0);
})();
