const {chromium}=require('/home/claude/.npm-global/lib/node_modules/playwright');
(async()=>{
  const b=await chromium.launch({executablePath:'/opt/pw-browsers/chromium'}); const p=await b.newPage();
  let ok=0,f=0; const T=(n,c,d)=>{ if(c){ok++;} else {f++; console.log('FAIL',n,d||'');} };
  await p.goto('file://'+process.cwd()+'/index.html'); await p.waitForTimeout(500);
  const r=await p.evaluate(()=>{
    SESSION.role='admin'; window.alert=()=>{}; window.confirm=()=>true;
    DATA.minhasEmpresas=[{id:'e1',nome:'ET',contas:[{id:'c1',banco:'Itaú',saldoReal:1000,saldoRealData:'2026-11-01'}]}]; DATA.obras=[]; DATA.caixa=[]; DATA.contas=[]; CONTA_SAIDA='';
    TAB='contas'; FILTER_CONTAS_MES=''; render();
    const set=(id,v)=>{ document.getElementById(id).value=v; };
    set('ncDesc','Contrato antigo X'); set('ncValor','2.500,00'); set('ncVenc','05/12/2026'); set('ncEmp','e1'); document.getElementById('ncAdd').click();
    const c=DATA.contas[0]; const aparece=document.body.innerText.includes('Contrato antigo X');
    const ind=indicadoresFinanceiros().aPagarContas;
    document.getElementById('contaSaida').value='c1'; document.getElementById('contaSaida').dispatchEvent(new Event('change',{bubbles:true}));
    const cb=document.querySelector('.contaPago[data-id="'+c.id+'"]'); cb.checked=true; cb.dispatchEvent(new Event('change',{bubbles:true}));
    const mv=DATA.caixa[0];
    document.getElementById('ncAdd')&&(document.getElementById('ncDesc').value='');
    document.getElementById('ncAdd').click(); const semDesc=DATA.contas.length;
    return {c:{v:c.valor,venc:c.vencimento,emp:c.empresaId},aparece,ind,mv:mv&&{t:mv.tipo,v:mv.valor,c:mv.contaId},semDesc};
  });
  T('cria conta avulsa', r.c.v===2500&&r.c.venc==='2026-12-05'&&r.c.emp==='e1', r);
  T('aparece na lista e no a pagar', r.aparece&&r.ind>=2500, r);
  T('pagamento sai da conta escolhida', r.mv&&r.mv.t==='saida'&&r.mv.v===2500&&r.mv.c==='c1', r);
  T('exige descrição', r.semDesc===1, r);
  console.log(ok+' ok, '+f+' falhas'); await b.close(); process.exit(f?1:0);
})();
