const {chromium}=require('/home/claude/.npm-global/lib/node_modules/playwright');
(async()=>{
  const b=await chromium.launch({executablePath:'/opt/pw-browsers/chromium'}); const p=await b.newPage();
  let ok=0,f=0; const T=(n,c,d)=>{ if(c){ok++;} else {f++; console.log('FAIL',n,d||'');} };
  await p.goto('file://'+process.cwd()+'/index.html'); await p.waitForTimeout(500);
  const r=await p.evaluate(async()=>{
    SESSION.role='admin'; TAB='fixas'; window.confirm=()=>true; window.alert=()=>{};
    DATA.minhasEmpresas=[{id:'e1',nome:'ET',contas:[]}]; DATA.colaboradores=[{id:'t1',nome:'THIAGO PIMENTEL'},{id:'a1',nome:'ALINE GRACIELE LEME PIMENTEL'},{id:'x1',nome:'BRUNO'}]; DATA.despesasFixas=[]; DATA.obras=[]; DATA.caixa=[];
    render(); const cartao=document.body.innerText.toLowerCase().includes('salário / pró-labore dos sócios'); const nCriar=document.querySelectorAll('.fxSalCriar').length;
    const set=(sel,v)=>{ const i=document.querySelector(sel); i.value=v; i.dispatchEvent(new Event('change',{bubbles:true})); };
    set('.fxSalEmp[data-c="t1"]','e1'); document.querySelector('.fxSalVal[data-c="t1"]').value='12.000,00'; document.querySelector('.fxSalCriar[data-c="t1"]').click();
    const fx=DATA.despesasFixas[0]; const nCriar2=document.querySelectorAll('.fxSalCriar').length;
    const mes=hojeISO().slice(0,7);
    set('.fxValMes[data-f="'+fx.id+'"]','13.500,00');
    const v1=fixaValorMes(fx,mes), padrao=fx.valor;
    const prox=mesDeslocar(mes,1); const v2=fixaValorMes(fx,prox);
    set('.fxValMes[data-f="'+fx.id+'"]','12.000,00'); const v3=fixaValorMes(fx,mes), limpo=!(fx.meses&&fx.meses[mes]);
    return {cartao,nCriar,fx:{nome:fx.nome,cat:fx.categoria,v:fx.valor,sal:fx.salarioDe},nCriar2,v1,padrao,v2,v3,limpo};
  });
  T('cartão dos sócios com Thiago e Aline', r.cartao&&r.nCriar===2, r);
  T('cadastra salário como despesa fixa', r.fx.nome==='Salário — THIAGO PIMENTEL'&&r.fx.cat==='Salário / pró-labore'&&r.fx.v===12000&&r.fx.sal==='t1'&&r.nCriar2===1, r);
  T('valor de um mês não altera o padrão nem outros meses', r.v1===13500&&r.padrao===12000&&r.v2===12000, r);
  T('voltar ao padrão limpa a exceção', r.v3===12000&&r.limpo, r);
  console.log(ok+' ok, '+f+' falhas'); await b.close(); process.exit(f?1:0);
})();
