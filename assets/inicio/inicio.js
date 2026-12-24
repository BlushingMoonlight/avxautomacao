/* O Início fora da casa (DEC-265): o menu do celular, a origem do pedido, o formulário e o aviso de cookies. A casa, as paradas
   e o aplicativo ficam em assets/app/casa.js; o Google Analytics, em assets/inicio/cabeca.js. */
/* ---------- o menu do celular: o details abre e fecha sozinho, sem JavaScript; aqui o script só melhora:
   tocar um destino fecha, e o Esc fecha e volta ao "Menu" (o padrão "Disclosure Navigation" da WAI-ARIA) ---------- */
(function(){
  const menu=document.querySelector('.site-menu-m');
  if(!menu) return;
  const botao=menu.querySelector('summary');
  menu.querySelectorAll('.site-folha a').forEach(a=>a.addEventListener('click',()=>{ menu.open=false; }));
  document.addEventListener('keydown',e=>{ if(e.key==='Escape'&&menu.open){ menu.open=false; botao.focus(); } });
})();

/* ---------- a origem do pedido (DEC-238): a primeira página da visita, só o domínio do site que trouxe a pessoa e a
   campanha do link, guardados só nesta aba (sessionStorage) até o envio do formulário. O mesmo bloco no Início e no
   simulador, para a origem não se perder quando a pessoa passa pelo simulador. Vinda de um guia (que não tem
   JavaScript), a página é a do guia. Um link novo com campanha passa por cima. ---------- */
function avxOrigemAgora(){
  const q=new URLSearchParams(location.search);
  let pagina=location.pathname, referrer='';
  try{ if(document.referrer){ const r=new URL(document.referrer); if(r.host===location.host) pagina=r.pathname; else referrer=r.hostname; } }catch(e){}
  return {pagina,referrer,utm_source:q.get('utm_source')||'',utm_medium:q.get('utm_medium')||'',utm_campaign:q.get('utm_campaign')||''};
}
(function(){
  try{
    const o=avxOrigemAgora();
    if(!sessionStorage.getItem('avxOrigem')||o.utm_source||o.utm_medium||o.utm_campaign) sessionStorage.setItem('avxOrigem',JSON.stringify(o));
  }catch(e){}
})();

/* ---------- o formulário de contato (vai à Maria; GA4 só depois do aceite) ----------
   Os estados: o vazio, o erro de campo (no próprio campo, com "Erro:", e um aviso no alto), o enviando (o botão
   diz "Enviando…" e não aceita outro toque), o enviado (com o e-mail para conferir) e o erro de envio (fora do ar ou
   sem internet; o que foi escrito continua, e o botão vira "Tentar de novo"). */
(function(){
  const form=document.getElementById('contact-form');
  if(!form) return;
  const btn=document.getElementById('form-submit');
  const aviso=document.getElementById('form-aviso'), avisoSelo=document.getElementById('form-aviso-selo'), avisoTexto=document.getElementById('form-aviso-texto');
  const ok=document.getElementById('form-ok'), okTexto=document.getElementById('form-ok-texto');
  const err=document.getElementById('form-err'), errSelo=document.getElementById('form-err-selo'), errTitulo=document.getElementById('form-err-titulo'), errTexto=document.getElementById('form-err-texto');
  const msg=document.getElementById('cf-message'), ajudaMsg=document.getElementById('ajuda-message');
  const MAX=2900, mil=n=>n.toLocaleString('pt-BR');
  function contar(){ if(!msg||!ajudaMsg||msg.closest('.campo--erro')) return; const n=msg.value.length; ajudaMsg.textContent=n?`${mil(n)} de ${mil(MAX)} letras.`:`Até ${mil(MAX)} letras.`; }
  msg?.addEventListener('input',contar);
  window.__avxContar=contar;

  function mostrarAviso(tipo,selo,texto){ aviso.className='aviso form-aviso'+(tipo==='alerta'?' aviso--alerta':''); avisoSelo.className='selo selo--'+(tipo==='alerta'?'alerta':'ok'); avisoSelo.textContent=selo; avisoTexto.textContent=texto; aviso.hidden=false; }
  window.__avxAviso=mostrarAviso;

  // O que falta: só o nome e o e-mail (e o formato dele). A mensagem é opcional (DEC-265).
  const REGRAS=[
    ['cf-name','ajuda-name','o nome',v=>v.trim()?'':'Escreva o seu nome.'],
    ['cf-email','ajuda-email','o e-mail',v=>!v.trim()?'Escreva o seu e-mail. É por ele que a AVX responde.':(/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v.trim())?'':'O e-mail está incompleto. Ele precisa do fim, como "nome@exemplo.com".')]
  ];
  function limparCampo(id,ajudaId){ const el=document.getElementById(id), aj=document.getElementById(ajudaId); el.closest('.campo').classList.remove('campo--erro'); el.removeAttribute('aria-invalid'); aj.textContent=''; aj.hidden=true; }
  function conferir(){
    const erros=[];
    for(const [id,ajudaId,nome,regra] of REGRAS){
      const el=document.getElementById(id), aj=document.getElementById(ajudaId), problema=regra(el.value);
      limparCampo(id,ajudaId);
      if(problema){ el.closest('.campo').classList.add('campo--erro'); el.setAttribute('aria-invalid','true'); aj.textContent=problema; aj.hidden=false; erros.push([el,nome]); }
    }
    if(erros.length){
      mostrarAviso('alerta',erros.length===1?`Confira ${erros[0][1]}`:'Confira os campos',erros.length===1?'Um campo precisa de ajuste, marcado com "Erro". Nada do que você escreveu se perde.':`${erros.length} campos precisam de ajuste, marcados com "Erro". Nada do que você escreveu se perde.`);
      erros[0][0].focus();
      return false;
    }
    if(!aviso.querySelector('.selo--ok')) aviso.hidden=true;
    return true;
  }
  REGRAS.forEach(([id,ajudaId])=>document.getElementById(id).addEventListener('input',()=>{ if(document.getElementById(id).closest('.campo--erro')) limparCampo(id,ajudaId); }));

  function falhou(semInternet,mensagem){
    errSelo.textContent=semInternet?'Sem internet':'Não enviado';
    errTitulo.textContent=semInternet?'Sem internet.':'Não foi possível enviar agora.';
    errTexto.textContent=mensagem||(semInternet?'O que você escreveu continua aqui. Envie quando a conexão voltar.':'Tente novamente em instantes. O que você escreveu continua aqui. Se preferir, escreva para sac@avxautomacao.com.br.');
    err.hidden=false; btn.textContent='Tentar de novo';
  }

  form.addEventListener('submit',async e=>{
    e.preventDefault();
    if(btn.getAttribute('aria-busy')==='true') return;
    err.hidden=true;
    if(!conferir()) return;
    if(navigator.onLine===false){ falhou(true); return; }
    btn.disabled=true; btn.setAttribute('aria-busy','true'); btn.textContent='Enviando…';
    if(window.gtag) gtag('event','form_submit_contact');
    try{
      const dados=Object.fromEntries(new FormData(form));
      // A mensagem se escreve com os toques: o que a pessoa quer, o momento do imóvel e, se houver, o texto dela ou o resumo
      // do simulador. São os mesmos campos que a Maria já aceita; o momento não vai como campo.
      const momento=document.querySelector('input[name="momento"]:checked');
      dados.message=['Quero marcar a reunião.',momento?`O imóvel está ${momento.value}.`:'',String(dados.message||'').trim()].filter(Boolean).join('\n').slice(0,3000);
      // De onde a pessoa veio: a origem guardada no começo da visita (sem ela, a desta página).
      let origem=null; try{ origem=JSON.parse(sessionStorage.getItem('avxOrigem')||'null'); }catch(e){}
      dados.origem=origem||avxOrigemAgora();
      const res=await fetch(form.action,{method:'POST',body:JSON.stringify(dados),headers:{'Content-Type':'application/json','Accept':'application/json','x-avx-origem':'avx-site-2026'}});
      const resp=await res.json().catch(()=>({}));
      if(res.ok && resp.ok){
        const email=String(dados.email||'').trim();
        okTexto.textContent=email?`Entraremos em contato em breve, pelo ${String(dados.phone||'').trim()?'telefone ou pelo ':''}e-mail ${email}.`:'Entraremos em contato em breve.';
        form.reset(); document.querySelectorAll('input[name="momento"]').forEach(m=>{ m.checked=false; }); contar();
        form.hidden=true; aviso.hidden=true; ok.hidden=false; ok.focus();
        if(window.gtag) gtag('event','form_success_contact');
      }else{
        falhou(false,resp.mensagem);
      }
    }catch(_){
      falhou(navigator.onLine===false);
    }finally{
      btn.disabled=false; btn.removeAttribute('aria-busy');
      if(err.hidden) btn.textContent='Marcar a reunião';
    }
  });
})();

/* ---------- quem é a pessoa: pelo link de cada PDF (DEC-238; o material dos arquitetos chega marcado, pela campanha do
   link) e pelo "Falar de um projeto do escritório" (DEC-265). A pessoa pode trocar, e o resumo do simulador passa por cima. ---------- */
function avxQuemE(valor){ const r=[...document.querySelectorAll('#contact-form input[name="subject"]')].find(x=>x.value===valor); if(r) r.checked=true; }
(function(){
  const TIPO={'material-arquiteto':'parceria-arquiteto'};
  let o=null; try{ o=JSON.parse(sessionStorage.getItem('avxOrigem')||'null'); }catch(e){}
  const tipo=TIPO[(o||avxOrigemAgora()).utm_campaign]; if(tipo) avxQuemE(tipo);
  document.querySelectorAll('[data-perfil]').forEach(a=>a.addEventListener('click',()=>avxQuemE(a.dataset.perfil)));
})();

/* ---------- o resumo do projeto montado no simulador entra na mensagem ---------- */
(function(){
  try{
    const resumo=sessionStorage.getItem('avxProjectSummary');
    if(!resumo) return;
    const msg=document.getElementById('cf-message');
    if(msg) msg.value=resumo;
    avxQuemE('projeto-residencial');
    document.getElementById('mais-mensagem').open=true;
    if(window.__avxContar) window.__avxContar();
    if(window.__avxAviso) window.__avxAviso('ok','Resumo incluído','O resumo do seu projeto já está na mensagem. Você pode completar.');
    sessionStorage.removeItem('avxProjectSummary');
    const c=document.getElementById('contato');
    if(c && location.hash==='#contato') setTimeout(()=>c.scrollIntoView({behavior:'instant'}),200);
  }catch(e){}
})();

/* ---------- cookie consent (LGPD · Consent Mode v2) ---------- */
function avxConsent(grant){
  try{ localStorage.setItem('avxConsent', grant?'granted':'denied'); }catch(e){ console.warn('AVX: localStorage indisponível', e); }
  if(grant) avxCarregarGA();
  else if(window.__avxGA) gtag('consent','update',{ad_storage:'denied',ad_user_data:'denied',ad_personalization:'denied',analytics_storage:'denied'});
  const b=document.getElementById('cookie-banner'); if(b) b.classList.remove('show');
  document.documentElement.classList.remove('com-cookies');
}
function avxOpenConsent(){ const b=document.getElementById('cookie-banner'); if(b){ b.classList.add('show'); document.documentElement.classList.add('com-cookies'); } }
/* A folha do aplicativo e o balão da conversa ficam em cima da tira: a altura dela é medida sempre que muda (a letra que
   chega, o texto que quebra, a tela que gira). O chat.js e o casa.js escutam o avx-cookies. */
(function(){
  const b=document.getElementById('cookie-banner'); if(!b) return;
  const medir=()=>{ document.documentElement.style.setProperty('--cookies-alto', b.offsetHeight+'px'); window.dispatchEvent(new Event('avx-cookies')); };
  if(window.ResizeObserver) new ResizeObserver(medir).observe(b); else addEventListener('resize',medir);
})();
/* O foco nunca fica atrás do que está preso embaixo da tela: o aviso de cookies e a folha do aplicativo
   (WCAG 2.4.11). Só a rolagem muda; o aviso, o texto e o consentimento ficam iguais. */
(function(){
  function cobre(){ let h=0; document.querySelectorAll('.cookie, html.vivo .app').forEach(function(el){ const r=el.getBoundingClientRect(); if(r.height && r.top < innerHeight && r.bottom >= innerHeight - 1) h=Math.max(h, innerHeight - r.top); }); return h; }
  document.addEventListener('focusin', function(e){
    const el=e.target; if(!el.getBoundingClientRect || el.closest('.cookie, .app')) return;
    requestAnimationFrame(function(){
      const h=cobre(), r=el.getBoundingClientRect(), limite=innerHeight - h - 16;
      if(h && r.bottom > limite) window.scrollBy({ top: r.bottom - limite, behavior: 'instant' });
    });
  });
})();
(function(){
  function initCookie(){
    document.getElementById('ck-decline')?.addEventListener('click',()=>avxConsent(false));
  document.getElementById('ck-accept')?.addEventListener('click',()=>avxConsent(true));
  document.getElementById('open-consent-link')?.addEventListener('click',e=>{e.preventDefault();avxOpenConsent();});
  let c=null; try{ c=localStorage.getItem('avxConsent'); }catch(e){ console.warn('AVX: localStorage indisponível', e); }
    if(c!=='granted' && c!=='denied'){ avxOpenConsent(); }
  }
  if(document.readyState==='loading'){ document.addEventListener('DOMContentLoaded',initCookie); }
  else { initCookie(); }
})();
