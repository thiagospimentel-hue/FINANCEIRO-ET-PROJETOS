const { chromium } = require('/home/claude/.npm-global/lib/node_modules/playwright');
(async()=>{
  const b=await chromium.launch({executablePath:'/opt/pw-browsers/chromium'});
  const p=await (await b.newContext({viewport:{width:1100,height:1000}})).newPage(); const errs=[]; p.on('pageerror',e=>errs.push(e.message)); p.on('dialog',d=>d.accept());
  await p.goto('file:///home/claude/financeiro-et-projetos/index.html'); await p.waitForTimeout(500);
  let ok=0,ko=0; const T=(n,c,d)=>{c?ok++:ko++;console.log((c?'PASS ':'FAIL ')+n+(d!==undefined?' '+JSON.stringify(d):''));};
  await p.evaluate(()=>{ SESSION={role:'admin'}; DATA.colaboradores=[{id:'u1',nome:'CHRISTIANO',cargo:'X'},{id:'u2',nome:'GUILHERME',cargo:'Y'},{id:'u3',nome:'WILLIAN',cargo:'Z'}];
    DATA.obras=[{id:'o1',nomeObra:'X',codigo:'C',status:'andamento',empresaId:'',cliente:{nome:'c'},
     servicos:[{id:'s1',tipoId:'t1',valorTotal:114738.22,imposto:18.5,despesas:[],aditivos:[]},{id:'s2',tipoId:'t2',valorTotal:57367.74,imposto:18.5,despesas:[],aditivos:[]}],
     etapasPagamento:[],despesasObra:[],
     equipe:[{id:'q1',colaboradorId:'u1',papel:'Equipe técnica',pct:10,baseIds:[],etapas:etapasCoordPadrao()},{id:'q2',colaboradorId:'u2',papel:'Coordenador',pct:7.5,baseIds:['s1'],etapas:etapasCoordPadrao()},{id:'q3',colaboradorId:'u3',papel:'Det',pct:5,baseIds:['s1'],etapas:etapasCoordPadrao()}]}];
    TAB='obras'; OPEN_OBRA='o1'; render(); });
  T('3 checkboxes de colaborador', await p.locator('.pgo-col').count()===3);
  // só u1 e u3
  await p.uncheck('.pgo-col[value="u2"]');
  await p.fill('.pgo-ne','3'); await p.click('.pgo-aplicar'); await p.waitForTimeout(200);
  const r=await p.evaluate(()=>DATA.obras[0].equipe.map(m=>({c:m.colaboradorId,mod:m.modelo||'',n:m.etapas.length,soma:Math.round(m.etapas.reduce((a,e)=>a+e.pct,0)*1e4)/1e4,p:m.etapas.map(e=>e.pct).join('/')})));
  T('u1 e u3: 3 etapas iguais somando 100; u2 inalterado (4 etapas)', r[0].n===3&&r[2].n===3&&r[0].soma===100&&r[0].p==='33.3333/33.3333/33.3334'&&r[1].n===4&&!r[0].mod, r);
  T('resumo mostra etapas iguais', (await p.content()).includes('3 etapas iguais'));
  // ajuste de cargo não desfaz
  await p.evaluate(()=>{ ajustaEtapasPapel(DATA.obras[0].equipe[0]); });
  T('ajuste de papel não desfaz as etapas', await p.evaluate(()=>DATA.obras[0].equipe[0].etapas.length)===3);
  // modo mensal só u2
  await p.selectOption('.pgo-modo','media'); await p.dispatchEvent('.pgo-modo','change');
  await p.uncheck('.pgo-col[value="u1"]'); await p.uncheck('.pgo-col[value="u3"]'); await p.check('.pgo-col[value="u2"]');
  await p.fill('.pgo-n','3'); await p.fill('.pgo-ret','0'); await p.click('.pgo-aplicar'); await p.waitForTimeout(200);
  const r2=await p.evaluate(()=>DATA.obras[0].equipe.map(m=>m.modelo||''));
  T('u2 em parcelas mensais, demais intactos', JSON.stringify(r2)==='["","media",""]', r2);
  await p.selectOption('.pgo-modo','entrega'); await p.dispatchEvent('.pgo-modo','change'); await p.check('.pgo-col[value="u2"]'); await p.click('.pgo-aplicar'); await p.waitForTimeout(200);
  T('voltar por entrega (u2)', await p.evaluate(()=>!DATA.obras[0].equipe[1].modelo&&DATA.obras[0].equipe[1].etapas.length===4));
  T('sem erros JS', errs.filter(e=>!/innerHTML|blur/.test(e)).length===0, errs);
  console.log(ok+' ok, '+ko+' falhas'); await b.close();
})();
