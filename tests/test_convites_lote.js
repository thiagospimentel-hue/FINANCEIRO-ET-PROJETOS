const {chromium}=require('/home/claude/.npm-global/lib/node_modules/playwright');
(async()=>{
  const b=await chromium.launch({executablePath:'/opt/pw-browsers/chromium'}); const p=await b.newPage();
  let ok=0,f=0; const T=(n,c,d)=>{ if(c){ok++;} else {f++; console.log('FAIL',n,d||'');} };
  await p.goto('file://'+process.cwd()+'/index.html'); await p.waitForTimeout(500);
  const r=await p.evaluate(async()=>{
    SB.on=true; SESSION.role='admin'; TAB='colaboradores';
    DATA.colaboradores=[{id:'a',nome:'ANA SILVA',email:'ana@x.com',telefone:'(11) 98888-7777'},{id:'b',nome:'BETO',email:'beto@x.com'},{id:'c',nome:'CAIO SEM EMAIL',email:''},{id:'d',nome:'DAN JA TEM',email:'dan@x.com'},{id:'e',nome:'ADMIN',email:'adm@x.com'}];
    SB.acessos=[{colaborador_id:'d',email:'dan@x.com'},{colaborador_id:null,email:'adm@x.com'}];
    const falta=semAcessoLista().map(c=>c.id);
    const chamadas=[]; window.sbAcesso=async(ac,em,ex)=>{ chamadas.push([ac,em,ex.colaboradorId,(ex.senha||'').length]); if(em==='beto@x.com') throw new Error('falhou'); };
    window.sbRecarregarAcessos=async()=>{}; window.confirm=()=>true;
    render(); const temBotao=!!document.getElementById('clGerar');
    document.getElementById('clGerar').click(); await new Promise(r=>setTimeout(r,300));
    const txt=document.body.innerText; 
    return {falta,chamadas,temBotao,tit:txt.includes('Convites gerados (2)'),erro:txt.includes('falhou'),msg:conviteTexto(CONVITE_LOTE[0])};
  });
  T('lista só quem tem e-mail e não tem acesso', JSON.stringify(r.falta)==='["a","b"]', r.falta);
  T('botão aparece', r.temBotao);
  T('cria acesso com senha de 10 caracteres', r.chamadas.length===2&&r.chamadas[0][0]==='criar'&&r.chamadas[0][3]===10, r.chamadas);
  T('mostra resultado e erro de um', r.tit&&r.erro, r);
  T('mensagem com link e e-mail', r.msg.includes('Acesse: ')&&r.msg.includes('ana@x.com')&&r.msg.includes('Senha inicial:'), r.msg);
  console.log(ok+' ok, '+f+' falhas'); await b.close(); process.exit(f?1:0);
})();
