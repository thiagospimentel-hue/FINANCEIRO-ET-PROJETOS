const {chromium}=require('/home/claude/.npm-global/lib/node_modules/playwright');
(async()=>{
  const b=await chromium.launch({executablePath:'/opt/pw-browsers/chromium'}); const p=await b.newPage();
  let ok=0,f=0; const T=(n,c,d)=>{ if(c){ok++;} else {f++; console.log('FAIL',n,d||'');} };
  await p.goto('file://'+process.cwd()+'/index.html'); await p.waitForTimeout(500);
  const r=await p.evaluate(()=>{
    SESSION.role='admin'; window.confirm=()=>true; window.alert=()=>{};
    DATA.minhasEmpresas=[{id:'e1',nome:'ET',contas:[{id:'c1',banco:'Itaú'}]}];
    const mk=(id,v,bx)=>({id,nome:'E'+id,pct:0,valorFixo:v,nfNumero:'1',nfData:'2026-11-01',contaId:'c1',baixas:bx||[]});
    DATA.obras=[{id:'o1',nomeObra:'X',empresaId:'e1',servicos:[],equipe:[],etapasPagamento:[mk('a',10000),mk('b',10000,[{id:'bb',data:'2026-11-20',valor:10000,movId:'m1'}])]}];
    DATA.caixa=[{id:'m1',data:'2026-11-20',desc:'Rec',tipo:'entrada',valor:10000,obraId:'o1',contaId:'c1',origem:{tipo:'etapa',obraId:'o1',refId:'b'}}];
    const wid=(i)=>{ const e=DATA.obras[0].etapasPagamento[i]; const saldo=Math.round((10000-baixaTotal(e))*100)/100; document.body.insertAdjacentHTML('beforeend','<div id="w'+i+'">'+baixaWidget('etapa','o1',i,'',saldo,e.baixas,'Receber')+'</div>'); attachBaixas(); return document.getElementById('w'+i); };
    const w0=wid(0); const sugerido=w0.querySelector('.bxVal').value; w0.querySelector('.bxAdd').click();
    const ea=DATA.obras[0].etapasPagamento[0]; const bx=ea.baixas[0]; const mv=DATA.caixa.find(m=>m.id===bx.movId);
    const r1={sugerido,valor:bx.valor,ret:bx.ret,liq:bx.liq,caixa:mv&&mv.valor,total:baixaTotal(ea)};
    const ec=mk('c',10000); DATA.obras[0].etapasPagamento.push(ec);
    const w2=wid(2); w2.querySelector('.bxVal').value='5.000,00'; w2.querySelector('.bxAdd').click();
    const rp={valor:ec.baixas[0].valor,ret:ec.baixas[0].ret,total:baixaTotal(ec)};
    // 3) conversão do legado
    const antes=recebBrutos().length; TAB='saldos'; render(); document.getElementById('rbCorrigir').click();
    const eb=DATA.obras[0].etapasPagamento[1]; const rc={antes,depois:recebBrutos().length,valor:eb.baixas[0].valor,ret:eb.baixas[0].ret,total:baixaTotal(eb),caixa:DATA.caixa.find(m=>m.id==='m1').valor};
    return {r1,rp,rc};
  });
  T('campo sugere o líquido (9.385,00)', r.r1.sugerido==='9.385,00', r.r1);
  T('recebimento novo: caixa líquido, retenção registrada, etapa quitada', r.r1.valor===9385&&r.r1.ret===615&&r.r1.liq&&r.r1.caixa===9385&&r.r1.total===10000, r.r1);
  T('parcial: abate o bruto equivalente', r.rp.valor===5000&&Math.abs(r.rp.ret-327.64)<0.02&&Math.abs(r.rp.total-5327.64)<0.02, r.rp);
  T('legado bruto convertido para líquido sem mudar a etapa', r.rc.antes===1&&r.rc.depois===0&&r.rc.valor===9385&&r.rc.ret===615&&r.rc.total===10000&&r.rc.caixa===9385, r.rc);
  console.log(ok+' ok, '+f+' falhas'); await b.close(); process.exit(f?1:0);
})();
