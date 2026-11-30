const {chromium}=require('/home/claude/.npm-global/lib/node_modules/playwright');
(async()=>{
  const b=await chromium.launch({executablePath:'/opt/pw-browsers/chromium'}); const p=await b.newPage();
  let ok=0,f=0; const T=(n,c,d)=>{ if(c){ok++;} else {f++; console.log('FAIL',n,d||'');} };
  await p.goto('file://'+process.cwd()+'/index.html'); await p.waitForTimeout(500);
  const r=await p.evaluate(()=>{
    SESSION.role='admin'; let avisos=0; window.alert=()=>{avisos++;}; window.confirm=()=>true;
    DATA.minhasEmpresas=[{id:'e1',nome:'ET',contas:[{id:'c1',banco:'Itaú',saldoReal:1000,saldoRealData:'2026-11-01'},{id:'c2',banco:'XP',saldoReal:500,saldoRealData:'2026-11-01'}]}];
    DATA.obras=[]; DATA.caixa=[]; DATA.contas=[{id:'k1',desc:'Contador',valor:300,vencimento:'2026-11-30',empresaId:'e1',baixas:[]},{id:'k2',desc:'Aluguel',valor:200,vencimento:'2026-11-30',empresaId:'e1',baixas:[]}];
    CONTA_SAIDA=''; FILTER_CONTAS_MES=''; TAB='contas'; render();
    const barra=!!document.getElementById('contaSaida');
    const cb=document.querySelector('.contaPago[data-id="k1"]'); cb.checked=true; cb.dispatchEvent(new Event('change',{bubbles:true}));
    const bloqueado=DATA.caixa.length===0&&avisos===1&&!DATA.contas[0].baixas.length;
    const sel=document.getElementById('contaSaida'); sel.value='c1'; sel.dispatchEvent(new Event('change',{bubbles:true}));
    const cb1=document.querySelector('.contaPago[data-id="k1"]'); cb1.checked=true; cb1.dispatchEvent(new Event('change',{bubbles:true}));
    const m1=DATA.caixa[0];
    const sel2=document.getElementById('contaSaida'); sel2.value='c2'; sel2.dispatchEvent(new Event('change',{bubbles:true}));
    const cb2=document.querySelector('.contaPago[data-id="k2"]'); cb2.checked=true; cb2.dispatchEvent(new Event('change',{bubbles:true}));
    const m2=DATA.caixa[1]; const s=saldosPorConta().emps[0].cs;
    return {barra,bloqueado,c1:m1&&m1.contaId,c2:m2&&m2.contaId,dataMov:m1&&m1.data,atual1:s[0].atual,atual2:s[1].atual};
  });
  T('barra de conta aparece', r.barra, r);
  T('sem conta escolhida o pagamento é bloqueado com aviso', r.bloqueado, r);
  T('pagamentos gravam a conta escolhida', r.c1==='c1'&&r.c2==='c2', r);
  console.log(ok+' ok, '+f+' falhas'); await b.close(); process.exit(f?1:0);
})();
