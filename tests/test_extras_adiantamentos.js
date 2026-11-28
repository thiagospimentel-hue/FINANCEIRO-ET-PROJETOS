const { chromium } = require('/home/claude/.npm-global/lib/node_modules/playwright');
(async()=>{
  const b=await chromium.launch({executablePath:'/opt/pw-browsers/chromium'});
  const p=await (await b.newContext({viewport:{width:1300,height:1000}})).newPage(); const errs=[]; p.on('pageerror',e=>errs.push(e.message)); p.on('dialog',d=>d.accept());
  await p.goto('file:///home/claude/financeiro-et-projetos/index.html'); await p.waitForTimeout(500);
  let ok=0,ko=0; const T=(n,c,d)=>{c?ok++:ko++;console.log((c?'PASS ':'FAIL ')+n+(d!==undefined?' '+JSON.stringify(d):''));};
  // ----- visão do colaborador
  await p.evaluate(()=>{ window.__calls=[]; window.sbReq=async(path,opt)=>{ window.__calls.push([path,opt&&opt.body]); return {ok:true,status:200,json:async()=>({})}; };
    window.sbCarregarColab=async()=>{ SB.ficha.extras=[{id:'e1',obra:'Obra X',descricao:'Ajuste extra',valorSolicitado:500,data:'2026-11-28',status:'aprovado',valorAprovado:400,valorPago:100,dataPagto:'2026-11-28',resposta:'ok'}]; render(); };
    SB.on=true; SESSION={role:'colab',userId:'u1'};
    SB.ficha={colaborador:{id:'u1',nome:'ANA',cargo:'Det'},linhas:[{obraId:'o1',obra:'Obra X',tipo:'equipe_etapa',equipeIdx:0,etapaIdx:0,papel:'Det — Etapa 1 de 3',p:33.33,val:1000,pago:0,saldo:0,sit:'pendente',concluido:false,aprovado:false,baixas:[]}],conferencia:[],
      extras:[],adiantamentos:[{id:'a1',tipo:'adiantamento',data:'2026-11-20',valor:1000,obs:'vale'},{id:'a2',tipo:'desconto',data:'2026-11-27',valor:300,obs:''}]};
    DATA.colaboradores=[{id:'u1',nome:'ANA',cargo:'Det'}]; render(); });
  T('cartão de adiantamentos com saldo 700', (await p.innerText('body')).includes('700,00'));
  T('formulário de tarefa extra existe', await p.locator('#xtraEnviar').count()===1);
  await p.fill('#xtraDesc','Revisão extra do projeto'); await p.fill('#xtraValor','400'); await p.click('#xtraEnviar'); await p.waitForTimeout(200);
  const call=await p.evaluate(()=>window.__calls.find(c=>c[0].includes('extra_criar')));
  T('chama extra_criar com os dados', call&&JSON.parse(call[1]).p_desc==='Revisão extra do projeto'&&JSON.parse(call[1]).p_valor===400, call);
  const kp=await p.evaluate(()=>{ const q=comExtras(pagamentosDoColaborador('u1'),'u1'); return {total:q.total,aprovado:q.aprovado,pago:q.pago,saldo:q.saldo}; });
  T('extra aprovado (400, pago 100) entra nos totais do colaborador', kp.total===1400&&kp.aprovado===400&&kp.pago===100&&kp.saldo===300, kp);
  T('recebido da extra aparece em pagamentos recebidos', (await p.innerText('body')).includes('Tarefa extra — Ajuste extra'));
  const cf=await p.evaluate(()=>{ const r=confMensalExtras([{ym:'2026-10',dev:1000,pago:1000,dif:0,acum:0,sis:0,man:1000,pagoEm:''}],[{apr:400,pg:100,dt:'2026-11-28',dtPg:'2026-12-02'}]); return r.map(x=>[x.ym,x.dev,x.pago,x.dif,x.acum]); });
  T('conferência soma extra: devido no mês da tarefa, pago no mês do pagamento', JSON.stringify(cf)==='[["2026-10",1000,1000,0,0],["2026-11",400,0,400,400],["2026-12",0,100,-100,300]]', cf);
  T('conferência na tela do colaborador mostra o devido da extra', (await p.innerText('body')).includes('400,00'));
  T('lista mostra a solicitação aprovada', (await p.innerText('body')).includes('Ajuste extra'));
  // rascunho preservado quando a tela se atualiza sozinha (poll) enquanto digita
  await p.fill('#xtraDesc','texto longo que estava sendo digitado'); await p.focus('#xtraDesc');
  await p.evaluate(()=>{ syncRender(); }); // deferido: campo em foco
  await p.click('#xtraObra'); await p.evaluate(()=>{ render(); });
  T('rascunho da descrição sobrevive a re-render', await p.inputValue('#xtraDesc')==='texto longo que estava sendo digitado');
  await p.evaluate(()=>{ SB.ficha.extras=[]; });
  // ----- visão do admin
  await p.evaluate(()=>{ SESSION={role:'admin'}; DATA.colaboradores=[{id:'u1',nome:'ANA',cargo:'Det'}]; DATA.obras=[]; TAB='colaboradores'; SEL_COLAB='u1';
    SB.xtra['u1']={extras:[{id:'e9',colaborador_id:'u1',obra_nome:'Obra Y',descricao:'Tarefa pendente',valor_solicitado:250,data_tarefa:'2026-11-28',status:'pendente',valor_aprovado:null,valor_pago:0,data_pagto:null,resposta:''}],adi:[{id:'a1',tipo:'adiantamento',data:'2026-11-20',valor:1000,obs:'vale'}]};
    window.__calls=[]; render(); });
  T('admin vê card com pendente e adiantamento', (await p.innerText('body')).includes('Tarefa pendente')&&(await p.innerText('body')).includes('Saldo a descontar'));
  await p.evaluate(()=>{ SB.extrasApr={u1:{apr:900,pago:200}}; const q=comExtras({total:0,aprovado:0,pago:0,saldo:0},'u1'); window.__q=q; SB.extrasPend={u1:1}; TAB='dashboard'; render(); });
  T('admin: extras aprovados somam no total do colaborador', await p.evaluate(()=>window.__q.total===900&&window.__q.pago===200&&window.__q.saldo===700));
  T('banner de pendências no dashboard', (await p.innerText('body')).includes('aguardando sua análise'));
  await p.click('.xtraAbrir'); await p.waitForTimeout(100);
  T('clique no aviso abre o colaborador', await p.evaluate(()=>TAB==='colaboradores'&&SEL_COLAB==='u1'));
  await p.evaluate(()=>{ SB.extrasLista=[{id:'e5',colaborador_id:'u1',status:'aprovado',valor_aprovado:900,valor_pago:0,obra_nome:'Obra Z',descricao:'Saldo extra',data_pagto:null,data_tarefa:'2026-11-28'}]; TAB='colaboradores'; SEL_COLAB='u1'; render(); });
  T('ficha do colaborador (admin) lista a tarefa extra aprovada', (await p.innerText('body')).includes('Saldo extra'));
  const fm=await p.evaluate(()=>{ SB.extrasLista[0].valor_pago=900; SB.extrasLista[0].data_pagto='2026-12-05'; const u=DATA.colaboradores[0]; u.docTipo='recibo'; const m=extrasMesEmp('u1'); const d=dadosDocColab('u1','dez/2026',''); return {keys:Object.keys(m),tot:d&&d.total}; });
  T('extra paga entra no fechamento por mês (recibo) e no documento', fm.keys.length===1&&fm.tot===900, fm);
  await p.evaluate(()=>{ SB.extrasLista[0].valor_pago=0; SB.extrasLista[0].data_pagto=null; DATA.colaboradores[0].docTipo=''; });
  await p.evaluate(()=>{ TAB='contas'; FILTER_CONTAS_MES=''; render(); });
  T('Contas a pagar lista a tarefa extra', (await p.innerText('body')).includes('Tarefa extra — ANA — Saldo extra'));
  await p.evaluate(()=>{ window.__calls=[]; }); await p.click('.extraPago'); await p.waitForTimeout(250);
  const px=await p.evaluate(()=>window.__calls.find(c=>c[0].includes('colab_extras?id=eq.e5')));
  T('marcar pago grava valor_pago = aprovado', px&&JSON.parse(px[1]).valor_pago===900&&!!JSON.parse(px[1]).data_pagto, px);
  await p.evaluate(()=>{ SB.xtra['u1']={extras:[{id:'e9',colaborador_id:'u1',obra_nome:'Obra Y',descricao:'Tarefa pendente',valor_solicitado:250,data_tarefa:'2026-11-28',status:'pendente',valor_aprovado:null,valor_pago:0,data_pagto:null,resposta:''}],adi:[]}; TAB='colaboradores'; SEL_COLAB='u1'; render(); });
  await p.fill('.xtraVal','200'); await p.click('.xtraAprovar'); await p.waitForTimeout(200);
  const pc=await p.evaluate(()=>window.__calls.find(c=>c[0].includes('colab_extras?id=eq.e9')));
  T('aprovar envia PATCH com valor aprovado', pc&&JSON.parse(pc[1]).status==='aprovado'&&JSON.parse(pc[1]).valor_aprovado===200, pc);
  await p.fill('#adiValor','150'); await p.click('#adiAdd'); await p.waitForTimeout(200);
  const ac=await p.evaluate(()=>window.__calls.find(c=>c[0].includes('colab_adiantamentos')&&c[1]));
  T('lançar adiantamento envia POST', ac&&JSON.parse(ac[1]).valor===150&&JSON.parse(ac[1]).colaborador_id==='u1', ac);
  await p.fill('#xaDesc','Projeto extra do Marcos'); await p.fill('#xaValor','800'); await p.click('#xaAdd'); await p.waitForTimeout(200);
  const xa=await p.evaluate(()=>window.__calls.find(c=>c[0]==='/rest/v1/colab_extras'&&c[1]));
  T('admin lança tarefa extra já aprovada (POST)', xa&&JSON.parse(xa[1]).status==='aprovado'&&JSON.parse(xa[1]).valor_aprovado===800&&JSON.parse(xa[1]).colaborador_id==='u1', xa);
  await p.click('.xtraDel'); await p.waitForTimeout(200);
  const dc=await p.evaluate(()=>window.__calls.find(c=>c[0].includes('colab_extras?id=eq.e9')&&c[1]===undefined));
  T('admin exclui solicitação (DELETE)', !!dc, dc);
  T('sem erros JS', errs.filter(e=>!/innerHTML|blur/.test(e)).length===0, errs);
  console.log(ok+' ok, '+ko+' falhas'); await b.close();
})();
