const {chromium}=require('/home/claude/.npm-global/lib/node_modules/playwright');
(async()=>{
  const b=await chromium.launch({executablePath:'/opt/pw-browsers/chromium'}); const p=await b.newPage();
  let ok=0,f=0; const T=(n,c,d)=>{ if(c){ok++;} else {f++; console.log('FAIL',n,d||'');} };
  await p.goto('file://'+process.cwd()+'/index.html'); await p.waitForTimeout(500);
  const r=await p.evaluate(async()=>{
    SESSION.role='admin'; TAB='caixa'; window.confirm=()=>true; window.alert=()=>{};
    DATA.minhasEmpresas=[{id:'e1',nome:'ET',contas:[{id:'c1',banco:'Itaú'},{id:'c2',banco:'XP'}]},{id:'e2',nome:'Pim',contas:[{id:'c3',banco:'Inter'}]}];
    DATA.obras=[{id:'o1',nomeObra:'Obra1',empresaId:'e1',servicos:[],equipe:[]}];
    DATA.caixa=[{id:'m1',desc:'a',tipo:'entrada',valor:100,contaId:'c1',data:'2026-11-01'},{id:'m2',desc:'b',tipo:'saida',valor:10,contaId:'c2',data:'2026-11-02'},{id:'m3',desc:'c',tipo:'entrada',valor:50,contaId:'c3',data:'2026-11-03'},{id:'m4',desc:'d',tipo:'saida',valor:5,data:'2026-11-04'},{id:'m5',desc:'e',tipo:'saida',valor:7,obraId:'o1',data:'2026-11-05'}];
    FILTER_EMPRESA=''; render();
    const linhas=()=>document.querySelectorAll('.cxSel').length;
    const tot=linhas();
    const marca=(cls,v)=>{ const i=document.querySelector('.'+cls+'[value="'+v+'"]'); i.checked=!i.checked; i.dispatchEvent(new Event('change',{bubbles:true})); };
    document.getElementById('cxDdConta').click();
    marca('cxConta','c1'); document.getElementById('cxDdConta')&&0; const aberto=!!document.querySelector('.cxConta'); marca('cxConta','c2'); const duasContas=linhas();
    marca('cxConta','__sem__'); const comSem=linhas();
    document.getElementById('cxLimpar').click();
    document.getElementById('cxDdEmp').click(); marca('cxEmp','e1'); const emp1=linhas(); marca('cxEmp','e2'); const emp12=linhas(); document.getElementById('cxLimpar').click();
    // seleção em lote
    const all=document.getElementById('cxAll'); all.checked=true; all.dispatchEvent(new Event('change',{bubbles:true}));
    const sel=Object.keys(CX_SEL).length;
    document.getElementById('cxBulkConta').value='c3'; document.getElementById('cxAplicar').click();
    const todasC3=DATA.caixa.every(m=>m.contaId==='c3'); 
    return {tot,aberto,duasContas,comSem,emp1,emp12,sel,todasC3,selLimpa:Object.keys(CX_SEL).length};
  });
  T('todos aparecem', r.tot===5, r);
  T('multi-conta c1+c2', r.aberto&&r.duasContas===2, r);
  T('c1+c2+sem conta', r.comSem===4, r);
  T('empresa e1 inclui obra e contas da empresa', r.emp1===3, r);   // m1,m2,m5
  T('empresas e1+e2', r.emp12===4, r);
  T('seleciona todos e aplica conta em lote', r.sel===5&&r.todasC3&&r.selLimpa===0, r);
  console.log(ok+' ok, '+f+' falhas'); await b.close(); process.exit(f?1:0);
})();
