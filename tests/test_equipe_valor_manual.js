const { chromium } = require('/home/claude/.npm-global/lib/node_modules/playwright');
(async()=>{
  const b=await chromium.launch({executablePath:'/opt/pw-browsers/chromium'});
  const p=await (await b.newContext({viewport:{width:1400,height:1000}})).newPage(); const errs=[]; p.on('pageerror',e=>errs.push(e.message)); p.on('dialog',d=>d.accept());
  await p.goto('file:///home/claude/financeiro-et-projetos/index.html'); await p.waitForTimeout(500);
  let ok=0,ko=0; const T=(n,c,d)=>{c?ok++:ko++;console.log((c?'PASS ':'FAIL ')+n+(d!==undefined?' '+JSON.stringify(d):''));};
  await p.evaluate(()=>{ SESSION={role:'admin'}; DATA.colaboradores=[{id:'u1',nome:'Renner',cargo:'Coordenador'}];
    DATA.obras=[{id:'o1',nomeObra:'X',codigo:'C',status:'andamento',empresaId:'',cliente:{nome:'c'},
     servicos:[{id:'s1',tipoId:'t1',valorTotal:114738.22,imposto:18.5,despesas:[],aditivos:[]}],
     etapasPagamento:[],despesasObra:[],equipe:[{id:'q1',colaboradorId:'u1',papel:'Coordenador',pct:5,baseIds:['s1'],etapas:etapasCoordPadrao()}]}];
    TAB='obras'; OPEN_OBRA='o1'; render(); });
  T('campo R$ existe na grade', await p.locator('.gcellv').count()>0);
  await p.fill('.gcellv[data-c="u1"][data-b="s1"]','2852.50'); await p.dispatchEvent('.gcellv[data-c="u1"][data-b="s1"]','change'); await p.waitForTimeout(150);
  const r=await p.evaluate(()=>{const m=DATA.obras[0].equipe[0]; return {pct:m.pct,val:Math.round(equipeMembroValor(DATA.obras[0],m)*100)/100};});
  T('valor digitado 2.852,50 vira pct reverso e mantém o valor', r.val===2852.5 && Math.abs(r.pct-3.0502)<0.01, r);
  T('campos refletem', await p.inputValue('.gcellv[data-c="u1"][data-b="s1"]')==='2852.5');
  await p.fill('.gcell[data-c="u1"][data-b="s1"]','5'); await p.dispatchEvent('.gcell[data-c="u1"][data-b="s1"]','change'); await p.waitForTimeout(150);
  T('digitar % continua funcionando', await p.evaluate(()=>DATA.obras[0].equipe[0].pct)===5);
  await p.fill('.gcellv[data-c="u1"][data-b="s1"]','0'); await p.dispatchEvent('.gcellv[data-c="u1"][data-b="s1"]','change'); await p.waitForTimeout(150);
  T('valor 0 remove vínculo', await p.evaluate(()=>DATA.obras[0].equipe.length)===0);
  T('sem erros JS', errs.filter(e=>!/innerHTML|blur/.test(e)).length===0, errs);
  console.log(ok+' ok, '+ko+' falhas'); await b.close();
})();
