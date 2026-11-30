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
  T('diferença zero e disponível com limite', r.k.dif===0&&r.k.disp===6400&&r.k.lim===5000, r.k);
  T('projeção soma lançamentos após a data', r.k.proj===1400, r.k);
  T('diferença -50 quando real 1250', r.k2.dif===-50, r.k2);
  T('salva limite', r.persist===5000);
  const r2=await p.evaluate(()=>{ window.confirm=()=>true;
    const antes=DATA.caixa.length; const btn=document.querySelector('.sdAjuste[data-c="c1"]'); const tinha=!!btn; btn.click();
    const mv=DATA.caixa[DATA.caixa.length-1]; const k=saldosPorConta().emps[0].cs[0];
    return {tinha,novo:DATA.caixa.length-antes,mv,dif:k.dif,hist:(DATA.minhasEmpresas[0].contas[0].conferencias||[]).length,ajHist:(DATA.minhasEmpresas[0].contas[0].conferencias||[]).slice(-1)[0],tela:/histórico de conferências/i.test(document.body.innerText),semBtn:!document.querySelector('.sdAjuste[data-c="c1"]')}; });
  T('botão de ajuste aparece com diferença', r2.tinha, r2);
  T('ajuste de -50 vira saída de 50 na conta, na data do saldo', r2.novo===1&&r2.mv.tipo==='saida'&&r2.mv.valor===50&&r2.mv.contaId==='c1'&&r2.mv.data==='2026-11-10'&&r2.mv.ajuste===true, r2.mv);
  T('depois do ajuste a diferença zera e o botão some', r2.dif===0&&r2.semBtn, r2);
  T('histórico registrado e marcado com ajuste', r2.hist>=2&&r2.ajHist&&r2.ajHist.ajuste===50&&r2.tela, r2);
  const r3=await p.evaluate(()=>{ 
    DATA.obras=[{id:'o9',nomeObra:'X',empresaId:'e1',servicos:[],equipe:[],etapasPagamento:[
      {id:'a1',nome:'E1',pct:0,valorFixo:10000,nfNumero:'123',nfData:'2026-11-20',contaId:'c1',baixas:[]},
      {id:'a2',nome:'E2',pct:0,valorFixo:4000,nfNumero:'124',nfData:'2026-11-21',contaId:'c1',baixas:[{id:'b',data:'2026-11-25',valor:1000}]},
      {id:'a3',nome:'E3',pct:0,valorFixo:5000,nfNumero:'',contaId:'c1',baixas:[]},
      {id:'a4',nome:'E4',pct:0,valorFixo:2000,nfNumero:'125',nfData:'2026-11-22',baixas:[]}]}];
    render(); const s=saldosPorConta(); const k=s.emps[0].cs[0];
    return {nfN:k.nfN,nfLiq:k.nfLiq,prev:k.prev,real:k.real,proj:k.proj,sem:s.nfSem,txt:document.body.innerText.includes('Saldo previsto')}; });
  T('NFs a receber líquido na conta (sem NF e sem conta ficam de fora)', r3.nfN===2&&Math.abs(r3.nfLiq-(liq=>liq)(9385+2815.5))<0.02, r3);
  T('saldo previsto = real + NFs líquidas', Math.abs(r3.prev-(r3.proj+r3.nfLiq))<0.011, r3);
  T('NF sem conta avisada', r3.sem.n===1&&r3.txt, r3);
  const r4=await p.evaluate(()=>{ DATA.obras=[]; DATA.minhasEmpresas[0].contas[0].saldoReal=1000; DATA.minhasEmpresas[0].contas[0].limite=200; DATA.minhasEmpresas[0].contas[1].saldoReal=300; DATA.minhasEmpresas[1].contas[0].limite=500; render(); return document.querySelector('.kpis').innerText.replace(/\s+/g,' '); });
  T('totais gerais com e sem limite', /1\.400,00/.test(r4)&&/700,00/.test(r4)&&/2\.100,00/.test(r4), r4);
  const r5=await p.evaluate(()=>{ FILTER_EMPRESA=''; DATA.caixa=[{id:'z1',tipo:'entrada',valor:900,contaId:'c1',data:'2026-11-01'},{id:'z2',tipo:'entrada',valor:100,contaId:'c1',data:'2026-11-25'},{id:'z3',tipo:'saida',valor:40,contaId:'c3',data:'2026-11-26'}];
    const c1=DATA.minhasEmpresas[0].contas[0], c2=DATA.minhasEmpresas[0].contas[1], c3=DATA.minhasEmpresas[1].contas[0]; c1.saldoReal=1000; c1.saldoRealData='2026-11-10'; c1.saldoInicial=0; c1.limite=200; c2.saldoReal=300; c2.saldoRealData='2026-11-10'; c3.saldoReal=500; c3.saldoRealData='2026-11-10'; c3.limite=500; delete c3.saldoInicial;
    const i=indicadoresFinanceiros(); return {saldo:i.saldoCaixa,lim:i.limiteContas}; });
  T('dashboard: saldo em contas = saldo real + movimentos após a data (1000+100 + 300 + 500-40)', r5.saldo===1860&&r5.lim===700, r5);
  const r6=await p.evaluate(()=>{ DATA.caixa=[{id:'f1',tipo:'entrada',valor:300,contaId:'c1',data:'2026-12-20'}]; const c=DATA.minhasEmpresas[0].contas[0]; c.saldoReal=1000; c.saldoRealData='2026-11-10'; c.saldoInicial=0;
    const a=saldosPorConta().emps[0].cs[0].atual; DATA.caixa.push({id:'f2',tipo:'saida',valor:300,contaId:'c1',data:'2026-11-30',estornoDe:'f1'}); const b2=saldosPorConta().emps[0].cs[0].atual; return {a,b2}; });
  T('estorno de lançamento futuro desfaz o efeito no saldo', r6.a===1300&&r6.b2===1000, r6);
  console.log(ok+' ok, '+f+' falhas'); await b.close(); process.exit(f?1:0);
})();
