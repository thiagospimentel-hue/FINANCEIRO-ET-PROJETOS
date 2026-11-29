const {chromium}=require('/home/claude/.npm-global/lib/node_modules/playwright');
(async()=>{
  const b=await chromium.launch({executablePath:'/opt/pw-browsers/chromium'}); const p=await b.newPage();
  let ok=0,f=0; const T=(n,c,d)=>{ if(c){ok++;} else {f++; console.log('FAIL',n,d||'');} };
  await p.goto('file://'+process.cwd()+'/index.html'); await p.waitForTimeout(500);
  const r=await p.evaluate(()=>{
    SESSION={role:'colab',userId:'u1'}; SB.on=false; TAB='meus';
    DATA.colaboradores=[{id:'u1',nome:'FULANO DE TAL',cargo:'Eng'}];
    const et=(n,conc,apr,v,pg)=>({nome:n,pct:25,valorFixo:v,concluido:conc,aprovado:apr,baixas:pg?[{id:'b'+n,data:'2026-11-10',valor:pg}]:[]});
    DATA.obras=[{id:'o1',nomeObra:'OBRA UM',servicos:[],equipe:[{id:'m1',colaboradorId:'u1',papel:'Elétrica',pct:0,modelo:'etapas',etapas:[et('E1',true,false,1000,0),et('E2',true,true,2000,500),et('E3',false,false,4000,0)]}]}];
    const l=pagamentosDoColaborador('u1').linhas.map(x=>[x.sit,Math.round(x.val),Math.round(x.saldo||0),Math.round(x.pago||0)]);
    render(); const txt=document.body.innerText;
    return {l,tem:/tarefas conclu[ií]das/i.test(txt),txt:txt.replace(/\s+/g,' ').slice(0,900)};
  });
  console.log(JSON.stringify(r.l)); console.log(r.txt);
  T('KPI aparece', r.tem, r);
  console.log(ok+' ok, '+f+' falhas'); await b.close(); process.exit(f?1:0);
})();
