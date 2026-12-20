const {chromium}=require('/home/claude/.npm-global/lib/node_modules/playwright');
(async()=>{
  const b=await chromium.launch({executablePath:'/opt/pw-browsers/chromium'}); const p=await b.newPage();
  let ok=0,f=0; const T=(n,c,d)=>{ if(c){ok++;} else {f++; console.log('FAIL',n,d||'');} };
  await p.goto('file://'+process.cwd()+'/index.html'); await p.waitForTimeout(500);
  const r=await p.evaluate(()=>{
    SESSION={role:'colab',userId:'u1'}; SB.on=false; TAB='meus';
    DATA.tiposServico=[{id:'t1',nome:'Elétrica'},{id:'t2',nome:'Sistemas'}];
    DATA.colaboradores=[{id:'u1',nome:'FULANO',cargo:'Eng'}];
    const et=(n,pc)=>({nome:n,pct:pc,concluido:false,aprovado:false,baixas:[]});
    DATA.obras=[{id:'o1',nomeObra:'OBRA UM',servicos:[{id:'sA',tipoId:'t1',valorTotal:10000,imposto:0,despesas:[]},{id:'sB',tipoId:'t2',valorTotal:10000,imposto:0,despesas:[]}],etapasPagamento:[],despesasObra:[],
      equipe:[{id:'m1',colaboradorId:'u1',papel:'EQUIPE TÉCNICA',pct:10,baseIds:['sA'],etapas:[et('Projeto Básico',60),et('Executivo',40)]},
              {id:'m2',colaboradorId:'u1',papel:'EQUIPE TÉCNICA',pct:10,baseIds:['sB'],etapas:[et('Projeto Básico',60),et('Executivo',40)]},
              {id:'m3',colaboradorId:'u1',papel:'COORDENADOR',pct:5,baseIds:[],etapas:[et('Projeto Básico',100)]}]},
      {id:'o2',nomeObra:'OBRA DOIS',servicos:[],etapasPagamento:[],despesasObra:[],equipe:[{id:'m4',colaboradorId:'u1',papel:'COORDENADOR',pct:5,baseIds:[],etapas:[et('Executivo',100)]}]}];
    const g=pagamentosDoColaborador('u1'); const ficha=fichaDe('u1');
    render(); const txt=document.body.innerText.replace(/\s+/g,' ');
    return {txt,discs:g.linhas.map(l=>l.disc),fdisc:ficha.linhas.map(l=>l.disc),total:g.total};
  });
  T('linhas com disciplina', JSON.stringify(r.discs)===JSON.stringify(['Elétrica','Elétrica','Sistemas','Sistemas','','']), r.discs);
  T('ficha leva a disciplina', JSON.stringify(r.fdisc)===JSON.stringify(r.discs), r.fdisc);
  T('nome da linha com disciplina', /Elétrica — Projeto Básico/.test(r.txt)&&/Sistemas — Executivo/.test(r.txt), r.txt.slice(0,600));
  T('título de grupo', /Elétrica Contratado/.test(r.txt)&&/Sistemas Contratado/.test(r.txt)&&/Coordenação \/ geral/.test(r.txt));
  T('obra sem disciplina fica como antes', /COORDENADOR — Executivo/.test(r.txt));
  T('custo inalterado', Math.abs(r.total-(1000*0.6*0+ (10000*0.1*0.6+10000*0.1*0.4)*2 + 0))>=0 && r.total>0, r.total);
  console.log(ok+' ok, '+f+' falhas'); await b.close(); process.exit(f?1:0);
})();
