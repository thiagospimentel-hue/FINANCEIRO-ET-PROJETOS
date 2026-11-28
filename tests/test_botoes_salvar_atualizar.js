const {chromium}=require('/home/claude/.npm-global/lib/node_modules/playwright');
const fs=require('fs');
(async()=>{
  const b=await chromium.launch({executablePath:'/opt/pw-browsers/chromium'}); const p=await b.newPage();
  let ok=0,f=0; const T=(n,c,d)=>{ if(c){ok++;} else {f++; console.log('FAIL',n,d||'');} };
  await p.goto('file://'+process.cwd()+'/index.html'); await p.waitForTimeout(500);
  const src=fs.readFileSync('index.html','utf8');
  T('botões no html', src.includes('id=\\"btnSalvar\\"')||src.includes('id="btnSalvar"'));
  // admin com SB ligado simulado
  const r=await p.evaluate(async()=>{
    SB.on=true; SESSION.role='admin'; let chamadas=[];
    window.sbGarantirSalvo=async()=>{chamadas.push('salvar');}; 
    window.sbCarregar=async(a,f)=>{chamadas.push('carregar'+(f?'F':''));};
    window.xtraPendCarregar=()=>{};
    render();
    const a=!!document.getElementById('btnSalvar'), c=!!document.getElementById('btnAtualizar');
    document.getElementById('btnSalvar').click(); await new Promise(r=>setTimeout(r,100));
    document.getElementById('btnAtualizar').click(); await new Promise(r=>setTimeout(r,100));
    return {a,c,chamadas};
  });
  T('admin vê os dois botões', r.a&&r.c, r);
  T('salvar grava; atualizar grava e recarrega', JSON.stringify(r.chamadas)==='["salvar","salvar","carregarF"]', r.chamadas);
  console.log(ok+' ok, '+f+' falhas'); await b.close(); process.exit(f?1:0);
})();
