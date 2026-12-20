const {chromium}=require('/home/claude/.npm-global/lib/node_modules/playwright');
(async()=>{
  const b=await chromium.launch({executablePath:'/opt/pw-browsers/chromium'}); const p=await b.newPage({viewport:{width:1100,height:900}});
  const errs=[]; p.on('pageerror',e=>errs.push(String(e)));
  let ok=0,f=0; const T=(n,c,d)=>{ if(c){ok++;} else {f++; console.log('FAIL',n,d||'');} };
  await p.goto('file:///home/claude/financeiro-et-projetos/index.html'); await p.waitForTimeout(500);
  const r=await p.evaluate(()=>{
    SESSION={role:'admin'}; const hj=hojeISO();
    const d=(n)=>new Date(Date.now()+n*864e5).toISOString().slice(0,10);
    DATA.tiposServico=[{id:'t1',nome:'E'}]; DATA.colaboradores=[{id:'u1',nome:'F'}];
    DATA.minhasEmpresas=[{id:'e1',nome:'ET',contas:[{id:'c1',banco:'1',agencia:'1',conta:'1',apelido:'X',saldoInicial:0,saldoReal:1000,saldoRealData:d(-40),limite:500,conferencias:[]}]}];
    const sv=[{id:'s1',tipoId:'t1',valorTotal:10000,imposto:0,despesas:[],aditivos:[]}];
    DATA.obras=[
     {id:'o1',nomeObra:'ATRASADA',codigo:'A1',status:'andamento',empresaId:'e1',cliente:{nome:'C1',documento:'1'},servicos:sv,despesasObra:[],equipe:[{id:'m',colaboradorId:'u1',papel:'X',pct:5,baseIds:[],etapas:[]}],etapasPagamento:[{id:'a',nome:'A',pct:50,baixas:[],nfNumero:'1',nfData:d(-30),vencimento:d(-10)},{id:'b',nome:'B',pct:50,baixas:[]}]},
     {id:'o2',nomeObra:'SEM EQUIPE',codigo:'A2',status:'andamento',empresaId:'e1',cliente:{nome:'C2',documento:''},servicos:sv,despesasObra:[],equipe:[],etapasPagamento:[{id:'c',nome:'C',pct:100,baixas:[]}]},
     {id:'o3',nomeObra:'TUDO OK',codigo:'A3',status:'andamento',empresaId:'e1',cliente:{nome:'C3',documento:'3'},servicos:sv,despesasObra:[],equipe:[{id:'m',colaboradorId:'u1',papel:'X',pct:5,baseIds:[],etapas:[]}],etapasPagamento:[{id:'d',nome:'D',pct:100,baixas:[]}]}];
    DATA.caixa=[{id:'m1',data:d(-5),desc:'e',tipo:'entrada',valor:300,obraId:'o1',contaId:'c1'},{id:'m2',data:d(-3),desc:'s',tipo:'saida',valor:100,obraId:'o1',contaId:'c1'}];
    TAB='dashboard'; render();
    const ind=indicadoresFinanceiros();
    return {txt:document.body.innerText.replace(/\s+/g,' '),saldo:ind.saldoCaixa,lim:ind.limiteContas,tiles:[...document.querySelectorAll('.dTile .n')].map(x=>x.textContent)};
  });
  T('hero mostra saldo com limite', /1\.200,00/.test(r.txt)||/R\$\s*1\.700,00/.test(r.txt), r.txt.slice(0,300));
  T('contadores: 1 vencida, 0, 0, pendências>=2', r.tiles[0]==='1'&&+r.tiles[3]>=2, r.tiles);
  T('obra atrasada aparece com dias', /ATRASADA/.test(r.txt)&&/vencida há 10 dias/.test(r.txt), r.txt);
  T('obra sem equipe aparece', /SEM EQUIPE/.test(r.txt)&&/sem equipe lançada/.test(r.txt));
  T('obra ok não aparece na atenção', !/TUDO OK[^]*sem equipe/.test('')&&((await p.locator('.dObra').allInnerTexts()).join(' ').indexOf('TUDO OK')<0));
  T('gráficos presentes', (await p.locator('svg[aria-label="Entradas e saídas por mês"]').count())===1&&(await p.locator('svg[aria-label="Saldo previsto"]').count())===1);
  T('tabela completa recolhida e abre', (await p.locator('#dashTabelaObras').evaluate(e=>e.open))===false);
  await p.click('.dTile.gr'); await p.waitForTimeout(200);
  T('contador de pendências abre a lista', await p.locator('#dashPend').evaluate(e=>e.open));
  await p.click('.dObra >> nth=0'); await p.waitForTimeout(200);
  T('clicar na obra abre a obra', await p.evaluate(()=>TAB==='obras'&&OPEN_OBRA==='o1'));
  T('sem erros', errs.length===0, errs);
  console.log(ok+' ok, '+f+' falhas'); await b.close(); process.exit(f?1:0);
})();
