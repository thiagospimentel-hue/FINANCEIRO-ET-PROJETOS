const { chromium } = require('/home/claude/.npm-global/lib/node_modules/playwright');
(async()=>{
  const b=await chromium.launch({executablePath:'/opt/pw-browsers/chromium'});
  const p=await (await b.newContext({viewport:{width:1100,height:1000}})).newPage(); const errs=[]; p.on('pageerror',e=>errs.push(e.message)); p.on('dialog',d=>d.accept());
  await p.goto('file:///home/claude/financeiro-et-projetos/index.html'); await p.waitForTimeout(500);
  let ok=0,ko=0; const T=(n,c,d)=>{c?ok++:ko++;console.log((c?'PASS ':'FAIL ')+n+(d!==undefined?' '+JSON.stringify(d):''));};
  await p.evaluate(()=>{ SESSION={role:'admin'}; DATA.colaboradores=[{id:'u1',nome:'CHRISTIANO',cargo:'X'},{id:'u2',nome:'GUILHERME',cargo:'Y'}];
    DATA.obras=[{id:'o1',nomeObra:'X',codigo:'C',status:'andamento',empresaId:'',cliente:{nome:'c'},
     servicos:[{id:'s1',tipoId:'t1',valorTotal:114738.22,imposto:18.5,despesas:[],aditivos:[]},{id:'s2',tipoId:'t2',valorTotal:57367.74,imposto:18.5,despesas:[],aditivos:[]},{id:'s3',tipoId:'t3',valorTotal:39503.71,imposto:18.5,despesas:[],aditivos:[]}],
     etapasPagamento:[],despesasObra:[],
     equipe:[{id:'q1',colaboradorId:'u1',papel:'Equipe técnica',pct:10,baseIds:[],etapas:etapasCoordPadrao()},{id:'q2',colaboradorId:'u2',papel:'Coordenador',pct:7.5,baseIds:['s1'],etapas:etapasCoordPadrao()}]}];
    TAB='obras'; OPEN_OBRA='o1'; render(); });
  const w=await p.evaluate(()=>{const t=document.querySelector('.gcell').closest('table'); const sc=t.parentElement; return {sw:sc.scrollWidth,cw:sc.clientWidth};});
  T('tabela da equipe cabe sem rolagem lateral (1100px)', w.sw<=w.cw+1, w);
  T('painel de pagamento por obra existe', await p.locator('.pgo-aplicar').count()===1);
  await p.fill('.pgo-n','3'); await p.fill('.pgo-ret','0'); await p.fill('.pgo-ini','2026-12');
  await p.click('.pgo-aplicar'); await p.waitForTimeout(200);
  const r=await p.evaluate(()=>DATA.obras[0].equipe.map(m=>({mod:m.modelo,n:m.etapas.length,ret:m.etapas.some(e=>e.retencao),soma:Math.round(m.etapas.reduce((a,e)=>a+e.pct,0)*100)/100,ini:m.etapas[0].pagarEm})));
  T('3 parcelas, sem retenção, somando 100% para toda a equipe', r.every(x=>x.mod==='media'&&x.n===3&&!x.ret&&x.soma===100&&x.ini==='2026-12-05'), r);
  T('resumo atual mostra sem retenção final', (await p.content()).includes('sem retenção final'));
  await p.selectOption('.pgo-modo','entrega'); await p.click('.pgo-aplicar'); await p.waitForTimeout(200);
  T('voltar por entrega', await p.evaluate(()=>DATA.obras[0].equipe.every(m=>!m.modelo&&m.etapas.length>=3)));
  T('sem erros JS', errs.filter(e=>!/innerHTML|blur/.test(e)).length===0, errs);
  console.log(ok+' ok, '+ko+' falhas'); await b.close();
})();
