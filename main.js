/* carrossel de vídeos */
(()=>{
  const stage=document.querySelector('.stage'),slides=[...stage.children],vids=slides.map(s=>s.firstElementChild),
        dots=document.querySelector('.dots'),sound=document.querySelector('.sound'),n=slides.length;
  let cur=0,muted=true,visible=false,near=false,loaded=document.readyState==='complete';
  slides.forEach((_,i)=>{const d=document.createElement('button');d.type='button';d.setAttribute('aria-label','Vídeo '+(i+1));d.onclick=()=>go(i);dots.appendChild(d)});
  function play(){
    vids.forEach((v,i)=>{
      if(i===cur&&visible){v.muted=muted;v.play().catch(()=>{v.muted=true;v.play().catch(()=>{})})}else v.pause();
    });
  }
  function draw(){
    const w=slides[0].offsetWidth,step=w*.72;
    slides.forEach((s,i)=>{
      let o=((i-cur)%n+n)%n;if(o>n/2)o-=n;
      const a=Math.abs(o);
      s.style.transform=`translateX(${o*step}px) scale(${a===0?1:a===1?.82:.68})`;
      s.style.zIndex=10-a;
      /* laterais com blur de 50% até chegarem ao centro */
      s.style.filter=a?'blur(5px)':'none';
      s.style.opacity=a>2?0:a===2?.55:a===1?.85:1;
      s.style.pointerEvents=a>2?'none':'auto';
      s.classList.toggle('on',a===0);
      /* na abertura baixa só o vídeo do centro; os vizinhos, quando o carrossel aparece */
      if((a===0&&near&&loaded)||(a===1&&visible))vids[i].preload='auto';
    });
    [...dots.children].forEach((d,i)=>d.classList.toggle('on',i===cur));
  }
  function go(i){const next=(i+n)%n;if(next!==cur)vids[next].currentTime=0;cur=next;draw();play()}
  vids.forEach(v=>v.addEventListener('ended',()=>go(cur+1)));
  document.querySelector('.prev').onclick=()=>go(cur-1);
  document.querySelector('.next').onclick=()=>go(cur+1);
  sound.onclick=()=>{muted=!muted;sound.textContent=muted?'Ativar som':'Desativar som';sound.setAttribute('aria-pressed',!muted);play()};
  let x0=null,moved=false;
  stage.addEventListener('pointerdown',e=>{x0=e.clientX;moved=false});
  addEventListener('pointerup',e=>{if(x0===null)return;const dx=e.clientX-x0;x0=null;if(Math.abs(dx)>40){moved=true;go(cur+(dx<0?1:-1))}});
  addEventListener('pointercancel',()=>x0=null);
  slides.forEach((s,i)=>s.addEventListener('click',()=>{if(moved)return;if(i!==cur)go(i);else{const v=vids[i];v.paused?v.play():v.pause()}}));
  /* capas e vídeos começam a carregar um pouco antes de aparecerem */
  const pre=new IntersectionObserver(([e])=>{if(!e.isIntersecting)return;near=true;vids.forEach(v=>v.poster=v.dataset.poster);draw();pre.disconnect()},{rootMargin:'700px 0px'});
  pre.observe(stage);
  addEventListener('load',()=>{loaded=true;draw()});
  new IntersectionObserver(([e])=>{visible=e.isIntersecting;draw();play()},{threshold:.35}).observe(stage);
  addEventListener('resize',draw);draw();
})();
/* aberta ou fechada, pelo horário de Brasília */
(()=>{
  const H={0:null,1:null,2:[8,18],3:[8,18],4:[8,18],5:[8,18],6:[8,14]},el=document.querySelector('.status');
  function check(){
    const p=Object.fromEntries(new Intl.DateTimeFormat('en-US',{timeZone:'America/Sao_Paulo',weekday:'short',hour:'2-digit',minute:'2-digit',hourCycle:'h23'}).formatToParts(new Date()).map(x=>[x.type,x.value]));
    const d=['Sun','Mon','Tue','Wed','Thu','Fri','Sat'].indexOf(p.weekday),t=+p.hour+p.minute/60,h=H[d],on=!!h&&t>=h[0]&&t<h[1];
    el.classList.toggle('aberta',on);el.textContent=on?'Aberta agora · até '+h[1]+'h':'Fechada agora';
    document.querySelectorAll('.horas li').forEach(l=>l.classList.toggle('hoje',+l.dataset.d===d));
  }
  check();setInterval(check,60000);
})();

/* agendamento pelo WhatsApp */
(()=>{
  const f=document.getElementById('agenda');if(!f)return;
  const d=f.data,pad=n=>String(n).padStart(2,'0'),t=new Date();
  d.min=t.getFullYear()+'-'+pad(t.getMonth()+1)+'-'+pad(t.getDate());
  f.onsubmit=e=>{
    e.preventDefault();
    const nome=f.nome.value.trim(),proc=f.proc.value,data=f.data.value,hora=f.hora.value,ok=nome&&proc&&data&&hora;
    f.querySelector('.erro').hidden=!!ok;if(!ok)return;
    const [y,m,dd]=data.split('-'),dt=new Date(y,m-1,dd),dia=['domingo','segunda-feira','terça-feira','quarta-feira','quinta-feira','sexta-feira','sábado'][dt.getDay()];
    const msg='Olá, Ábillis! Vim pelo seu link e gostaria de agendar um horário.\n\n*Nome:* '+nome+'\n*Procedimento:* '+proc+'\n*Data:* '+dd+'/'+m+'/'+y+' ('+dia+')\n*Hora:* '+hora+'\n\nPode confirmar para mim?';
    const url='https://wa.me/5564992130601?text='+encodeURIComponent(msg);
    const win=window.open(url,'_blank');if(win)win.opener=null;else location.href=url;
  };
})();
