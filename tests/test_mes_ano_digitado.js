const { chromium } = require('/home/claude/.npm-global/lib/node_modules/playwright');
(async()=>{
  const b=await chromium.launch({executablePath:'/opt/pw-browsers/chromium'});
  const p=await (await b.newContext({viewport:{width:1400,height:1200}})).newPage(); const errs=[]; p.on('pageerror',e=>errs.push(e.message)); p.on('dialog',d=>d.accept());
  await p.goto('file:///home/claude/financeiro-et-projetos/index.html'); await p.waitForTimeout(500);
  let ok=0,ko=0; const T=(n,c,d)=>{c?ok++:ko++;console.log((c?'PASS ':'FAIL ')+n+(d!==undefined?' '+JSON.stringify(d):''));};
  await p.evaluate(()=>{ SESSION={role:'admin'}; DATA.colaboradores=[{id:'u1',nome:'Renner',cargo:'C'}];
    const mk=(id,nome)=>({id,nomeObra:nome,codigo:id,status:'andamento',empresaId:'',cliente:{nome:'c'},servicos:[{id:'s'+id,tipoId:'t1',valorTotal:100000,imposto:0,despesas:[],aditivos:[]}],etapasPagamento:[],despesasObra:[],
      equipe:[{id:'q'+id,colaboradorId:'u1',papel:'Coord',pct:10,baseIds:[],etapas:etapasCoordPadrao()}]});
    DATA.obras=[mk('o1','A')]; TAB='colaboradores'; SEL_COLAB='u1'; render(); });
  await p.check('.mcOb[data-o="o1"]'); await p.waitForTimeout(100);
  const ano=new Date().getFullYear();
  const box='.mesAno:has(.mcCfg[data-f="fim"])';
  await p.selectOption(box+' .maAno',String(ano+1)); await p.waitForTimeout(150);
  await p.selectOption(box+' .maMes','04'); await p.waitForTimeout(150);
  const v=await p.evaluate(()=>mediaColabEstado('u1').cfg.fim);
  T('troca de ano e mês na finalização', v===(ano+1)+'-04', v);
  T('seletores refletem o valor após redesenhar', await p.inputValue(box+' .maAno')===String(ano+1)&&await p.inputValue(box+' .maMes')==='04');
  const ini=await p.evaluate(()=>mediaColabEstado('u1').cfg.inicio);
  await p.selectOption('.mesAno:has(.mcCfg[data-f="inicio"]) .maAno',String(ano+2)); await p.waitForTimeout(150);
  const ini2=await p.evaluate(()=>mediaColabEstado('u1').cfg.inicio);
  T('trocar o ano do início muda só o ano', ini2.slice(0,4)===String(ano+2)&&ini2.slice(5)===ini.slice(5), [ini,ini2]);
  T('sem erros JS', errs.filter(e=>!/innerHTML|blur/.test(e)).length===0, errs);
  console.log(ok+' ok, '+ko+' falhas'); await b.close();
})();
