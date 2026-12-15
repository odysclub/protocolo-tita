import "./style.css";
/* ===== CONFIG ===== */
import {CHECKOUT, PRECO, checkoutUrl, track, saveLead, pixel} from "./track.js";
var IMG={frente:"/assets/char_frente.webp",lado:"/assets/char_lado.webp",torso:"/assets/char_torso.webp",musc:"/assets/char_musculos.webp",a1:"/assets/app_1.webp",a2:"/assets/app_2.webp",a3:"/assets/app_3.webp",b3:"/assets/ba3.webp",b4:"/assets/ba4.webp",b5:"/assets/ba5.webp",b6:"/assets/ba6.webp"};

var STEPS=[
 {t:"intro"},
 {t:"q",id:"obj",q:"Qual é o seu objetivo principal?",sub:"Escolha o que mais combina com você agora.",o:[["massa","Ganhar massa muscular"],["secar","Secar e definir o corpo"],["atletico","Ficar forte e com corpo atlético"],["habito","Criar o hábito de treinar"]]},
 {t:"q",id:"area",q:"Qual parte do corpo você mais quer mudar?",sub:"O plano dá mais atenção pra ela.",o:[["peito","Peito e braços"],["abdomen","Abdômen"],["costas","Costas e ombros"],["pernas","Pernas"],["todo","Corpo todo, de forma equilibrada"]]},
 {t:"q",id:"idade",q:"Qual a sua faixa de idade?",sub:"Isso ajuda a ajustar o ritmo do treino.",o:[["18","18 a 24 anos"],["25","25 a 34 anos"],["35","35 a 44 anos"],["45","45 anos ou mais"]]},
 {t:"q",id:"corpo",q:"Como você descreve o seu corpo hoje?",sub:"Seja sincero. É só pra montar o ponto de partida.",o:[["magro","Magro, com pouca massa"],["normal","Normal, sem definição"],["gordura","Com gordura sobrando"],["massa","Tenho massa, mas quero definir"]]},
 {t:"inter",k:1},
 {t:"q",id:"exp",q:"Como está a sua vida de treino hoje?",sub:"Sem certo ou errado.",o:[["0","Nunca treinei de verdade"],["1","Já treinei, mas parei"],["2","Treino, mas meu corpo não muda"],["3","Treino direitinho e quero evoluir"]]},
 {t:"qm",id:"tentou",q:"O que você já tentou pra mudar o corpo?",sub:"Pode marcar mais de uma.",o:[["academia","Academia"],["youtube","Treinos de vídeo na internet"],["ficha","Ficha de personal"],["dieta","Dieta sozinho"],["nada","Ainda não tentei nada"]]},
 {t:"q",id:"flex",q:"Quantas flexões seguidas você faz?",sub:"Corpo reto, sem parar. Pode chutar o número mais próximo.",o:[["0","Ainda não consigo fazer"],["1","De 1 a 8"],["2","De 9 a 20"],["3","Mais de 20"]]},
 {t:"q",id:"barra",q:"E quantas barras fixas você faz?",sub:"Puxando o queixo acima da barra.",o:[["0","Nenhuma ainda"],["1","De 1 a 3"],["2","De 4 a 8"],["3","Mais de 8"]]},
 {t:"q",id:"prancha",q:"Quanto tempo você segura a prancha?",sub:"De antebraço no chão, corpo reto, sem apoiar o joelho.",o:[["0","Menos de 20 segundos"],["1","De 20 a 45 segundos"],["2","De 45 segundos a 1:30"],["3","Mais de 1:30"]]},
 {t:"inter",k:2},
 {t:"q",id:"local",q:"Onde você vai treinar?",sub:"O Protocolo se adapta ao seu lugar.",o:[["casa0","Em casa, sem nenhum equipamento"],["casa1","Em casa, com barra fixa"],["rua","Em parque ou academia ao ar livre"],["gym","Em academia comum"]]},
 {t:"q",id:"dias",q:"Quantos dias por semana você consegue treinar?",sub:"Escolha um número realista. Constância vale mais que exagero.",o:[["3","2 a 3 dias"],["4","4 dias"],["5","5 dias ou mais"]]},
 {t:"q",id:"tempo",q:"Quanto tempo você tem por treino?",sub:"O treino é montado pra caber nesse tempo.",o:[["20","Até 20 minutos"],["40","30 a 45 minutos"],["60","1 hora ou mais"]]},
 {t:"q",id:"alim",q:"Como está a sua alimentação hoje?",sub:"O treino é a base, mas a comida pesa no resultado.",o:[["2","Como bem na maior parte do tempo"],["1","Mais ou menos"],["0","Como mal e quero melhorar"],["x","Não sei o que comer pro meu objetivo"]]},
 {t:"q",id:"obst",q:"O que mais te atrapalha hoje?",sub:"Vamos montar o plano em cima disso.",o:[["naosei","Não sei o que treinar"],["const","Começo e não mantenho"],["result","Treino e não vejo resultado"],["tempo","Falta tempo ou dinheiro pra academia"],["lesao","Medo de me machucar"]]},
 {t:"q",id:"comp",q:"O quanto você está decidido a mudar o corpo agora?",sub:"Seu plano vai ser montado em cima desse compromisso.",o:[["3","Totalmente. Quero começar hoje"],["2","Muito. Só preciso de um plano certo"],["1","Quero tentar"],["0","Ainda estou na dúvida"]]},
 {t:"inter",k:3},
 {t:"contact"},{t:"load"},{t:"res"},{t:"offer"}
];
var CT=STEPS.findIndex(function(s){return s.t=="contact"});
var L={obj:{massa:"Ganhar massa",secar:"Secar e definir",atletico:"Corpo forte e atlético",habito:"Criar o hábito"},
 objf:{massa:"ganhar massa muscular",secar:"secar e definir o corpo",atletico:"ficar forte e atlético",habito:"criar o hábito de treinar"},
 area:{peito:"Peito e braços",abdomen:"Abdômen",costas:"Costas e ombros",pernas:"Pernas",todo:"Corpo todo"},
 local:{casa0:"Em casa, sem equipamento",casa1:"Em casa, com barra",rua:"Parque / ar livre",gym:"Academia"},
 tempo:{"20":"Até 20 min","40":"30 a 45 min","60":"1 hora ou mais"}};
var NIV={ini:{n:"Iniciante",i:1,f:"Seu foco agora é aprender a base e ficar forte nos movimentos principais, sem pular etapa."},
 med:{n:"Intermediário",i:2,f:"Seu foco agora é aumentar a dificuldade de forma controlada e sair do treino parado."},
 ava:{n:"Avançado",i:3,f:"Seu foco agora é variações difíceis e movimentos de força, mantendo o shape evoluindo."}};
var FASES={ini:[["Semana 1 e 2","Base","Aprender os movimentos certos e criar o hábito, com treinos curtos."],["Semana 3 a 6","Força","Mais repetições e controle. O corpo começa a responder."],["Semana 7 a 9","Volume","Treinos mais completos pra construir massa e definir."],["Semana 10 a 12","Evolução","Versões mais difíceis dos exercícios. Hora de subir de nível."]],
 med:[["Semana 1 e 2","Ajuste","O app confirma seu nível e acerta a dificuldade de cada exercício."],["Semana 3 a 6","Força","Séries mais pesadas, perto do limite, com descanso certo."],["Semana 7 a 9","Volume","Mais volume por grupo muscular pra quebrar a estagnação."],["Semana 10 a 12","Evolução","Variações difíceis e novos objetivos pra buscar."]],
 ava:[["Semana 1 e 2","Ajuste","Calibrar as variações no seu nível de força."],["Semana 3 a 6","Força","Variações difíceis e foco em controle total do movimento."],["Semana 7 a 9","Volume","Volume alto pra shape, sem perder qualidade."],["Semana 10 a 12","Domínio","Movimentos de força como parada de mão e muscle-up."]]};
var OBST={naosei:"<b>Você não vai mais ficar perdido.</b> O treino do dia já vem pronto pro seu nível. É só abrir o app e seguir.",
 const:"<b>Você enxerga sua evolução.</b> Cada série fica marcada no app e você sempre sabe qual é a próxima meta. Isso mantém o ritmo.",
 result:"<b>Você para de ficar no mesmo treino.</b> O app avisa quando é hora de aumentar a dificuldade, que é o que faz o corpo mudar.",
 tempo:"<b>Sem mensalidade e sem deslocamento.</b> Treino curto, que cabe na sua rotina e você faz em casa.",
 lesao:"<b>Você treina com segurança.</b> Cada exercício tem animação, dicas de execução e aquecimento pra proteger suas articulações."};

var A={nome:"",zap:"",tentou:[]},cur=0,io=null;
var app=document.getElementById("app"),stage=document.getElementById("stage"),topEl=document.getElementById("topbar"),sticky=document.getElementById("sticky");
function esc(s){return String(s).replace(/[&<>"]/g,function(c){return{"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]})}
function logo(){return '<div class="logo"><span class="t">TITÃ.</span><span class="p">PROTOCOLO</span></div>'}
function val(x){return Math.round(15+23*Math.max(0,Math.min(3,x)))}
function nivel(){var s=(+A.flex||0)+(+A.barra||0)+(+A.prancha||0);return s<=3?NIV.ini:s<=6?NIV.med:NIV.ava}
function nkey(){return nivel().i==1?"ini":nivel().i==2?"med":"ava"}
function bars(){var f=+A.flex||0,b=+A.barra||0,p=+A.prancha||0,d=({"3":1,"4":2,"5":3})[A.dias||"4"],c=+A.comp||0;
 return [["Empurrar (peito, ombros, tríceps)",val(f)],["Puxar (costas e bíceps)",val(b)],["Core (abdômen e postura)",val(p)],["Resistência",val((f+p)/2)],["Constância",val((d+c)/2)]]}
function indice(){var B=bars();return Math.round(B.reduce(function(a,x){return a+x[1]},0)/B.length)}
function potencial(){return Math.min(96,indice()+30+(3-nivel().i)*4)}
function dkey(){return A.dias||"4"}
function diasTxt(){var d=dkey();return d=="3"?"2 a 3":d=="4"?"4":"5 ou mais"}

function bar(i){
  var s=STEPS[i],show=i>=1&&i<=CT,pct=Math.round(i/CT*100);
  topEl.innerHTML='<div class="top"><button class="back" id="bk" '+(show&&i>1?'':'hidden')+' aria-label="Voltar">←</button>'+logo()+'<span class="cnt"></span></div>'+(show?'<div class="prog"><i style="width:'+pct+'%"></i></div>':'');
  var b=document.getElementById("bk");if(b)b.onclick=function(){go(i-1,true)};
}
function go(i,back){
  i=Math.max(0,Math.min(STEPS.length-1,i));if(STEPS[i].t=="contact")i=back?i-1:i+1;
  cur=i;sticky.classList.remove("show");
  if(io){io.disconnect();io=null}
  track('step',cur,{t:STEPS[cur].t});if(STEPS[cur].t=='res'&&!A._saved){A._saved=1;saveLead(leadData());pixel('Lead')}if(cur==CT+3)pixel('ViewContent');
  bar(cur);stage.className="stage"+(back?" bk":"");stage.style.animation="none";stage.offsetHeight;stage.style.animation="";
  render(cur);window.scrollTo({top:0});watch();
}
function next(){go(cur+1)}
function put(h){stage.innerHTML=h}
function render(i){var s=STEPS[i];({intro:intro,q:question,qm:multi,inter:inter,contact:contact,load:load,res:result,offer:offer})[s.t](s)}

/* revela ao rolar + anima números */
function watch(){
  var els=stage.querySelectorAll(".rv,.cu");
  io=new IntersectionObserver(function(es){es.forEach(function(e){if(!e.isIntersecting)return;var el=e.target;io.unobserve(el);
    if(el.classList.contains("rv"))el.classList.add("v");
    if(el.dataset.c!==undefined)countUp(el,+el.dataset.c)})},{threshold:.18});
  els.forEach(function(e){io.observe(e)});
}
function countUp(el,to){var t0=Date.now(),D=1700;(function f(){var p=Math.min(1,(Date.now()-t0)/D);el.textContent=Math.round(to*(1-Math.pow(1-p,3)));if(p<1)requestAnimationFrame(f)})()}

function ba(n,cap){return '<div class="ba rv"><div class="bi"><img src="'+IMG["b"+n]+'" alt="Antes e depois" loading="lazy"></div><p class="bc">'+cap+'</p><small>Imagem ilustrativa. Os resultados variam.</small></div>'}
function intro(){
  put('<h1 style="text-align:center;margin-top:6px">Seu corpo é a sua <span style="text-shadow:0 0 24px #fff">academia</span></h1>'+
  '<p class="sub" style="text-align:center;margin:12px 4px 0">Descubra seu nível na calistenia e receba um plano de 12 semanas pro seu corpo. Leva 2 minutos.</p>'+
  '<div class="hero"><img src="'+IMG.frente+'" alt=""></div>'+
  ba(4,'A mudança que o plano busca em 12 semanas')+'<div class="chips"><span class="chip">18 etapas rápidas</span><span class="chip">Plano pro seu nível</span><span class="chip">Sem equipamento</span></div>'+
  '<div class="foot"><button class="btn pulse" id="go">COMEÇAR O TESTE</button><p class="hint">Só o peso do seu corpo. Sem academia.</p></div>');
  document.getElementById("go").onclick=next;
}
function question(s){
  var h='<h2>'+s.q+'</h2><p class="sub">'+s.sub+'</p>';
  s.o.forEach(function(o,k){h+='<button class="opt'+(A[s.id]===o[0]?' sel':'')+'" data-v="'+o[0]+'"><span class="n">'+(k+1)+'</span><span>'+o[1]+'</span></button>'});
  put(h+'<div class="foot"></div>');
  stage.querySelectorAll(".opt").forEach(function(b){b.onclick=function(){
    stage.querySelectorAll(".opt").forEach(function(x){x.classList.remove("sel")});b.classList.add("sel");
    A[s.id]=b.dataset.v;setTimeout(next,280)}});
}
function multi(s){
  var h='<h2>'+s.q+'</h2><p class="sub">'+s.sub+'</p><div class="multi">';
  s.o.forEach(function(o,k){h+='<button class="opt'+(A[s.id].indexOf(o[0])>-1?' sel':'')+'" data-v="'+o[0]+'"><span class="n">'+(k+1)+'</span><span>'+o[1]+'</span></button>'});
  put(h+'</div><div class="foot"><button class="btn" id="go">CONTINUAR</button></div>');
  var go_=document.getElementById("go");function chk(){go_.disabled=!A[s.id].length}chk();
  stage.querySelectorAll(".opt").forEach(function(b){b.onclick=function(){var v=b.dataset.v,a=A[s.id];
    if(v=="nada"){a=a.indexOf("nada")>-1?[]:["nada"]}else{a=a.filter(function(x){return x!="nada"});var k=a.indexOf(v);k>-1?a.splice(k,1):a.push(v)}
    A[s.id]=a;stage.querySelectorAll(".opt").forEach(function(x){x.classList.toggle("sel",a.indexOf(x.dataset.v)>-1)});chk()}});
  go_.onclick=next;
}
function barsHtml(arr,pot){return arr.map(function(b){var p=pot?Math.min(97,b[1]+28+(3-nivel().i)*3):0;
  return '<div class="bar"><div class="l"><span>'+b[0]+'</span><em class="cu" data-c="'+b[1]+'">0</em></div><div class="tr"><u style="--p:'+p+'%"></u><i style="--w:'+b[1]+'%"></i></div></div>'}).join("")}
function inter(s){
  var k=s.k,h="",btn='<div class="foot"><button class="btn" id="go">CONTINUAR</button></div>';
  if(k==1){
    h='<div class="inter"><div class="pic"><img src="'+IMG.lado+'" alt=""></div><h2 style="margin-top:6px">Você não precisa de academia pra mudar o corpo</h2>'+
    '<p>Seu objetivo é <b>'+L.objf[A.obj||"massa"]+'</b>. A calistenia combina com isso porque trabalha o corpo inteiro junto: <b>peito, costas, ombros, braços e abdômen</b>.</p>'+
    '<p style="margin-top:12px">O peso do seu corpo é a carga. Conforme você fica mais forte, o exercício fica mais difícil de um jeito controlado, e é isso que muda o shape. O que falta pra maioria é <b>um plano certo pro nível de cada um</b>.</p>'+ba(5,'Corpo comum, sem academia: o que a calistenia busca')+'</div>';
  }else if(k==2){
    var B=bars().slice(0,3);
    h='<div class="inter rv"><span class="kick">Seu ponto de partida</span><h2 style="margin-top:6px">Já dá pra ver onde você está</h2><p style="margin-bottom:16px">Com o que você respondeu, esse é o seu mapa de força hoje:</p>'+
    '<div class="glow box" style="margin:0 0 14px">'+barsHtml(B,false)+'</div>'+
    '<p>Não é pra se comparar com ninguém. É só o <b>ponto zero</b> do seu plano. Daqui pra frente, cada barra dessas só tem um caminho: subir.</p>'+ba(3,'Antes e depois de quem segue um plano')+'</div>';
  }else{
    h='<div class="inter rv"><span class="kick">Seu caminho</span><h2 style="margin-top:6px">Treinar com plano muda o jogo</h2><p style="margin-bottom:14px">Uma estimativa de como a sua evolução pode ficar nas próximas 12 semanas:</p>'+
    '<div class="glow chart"><svg viewBox="0 0 320 190"><g stroke="rgba(255,255,255,.07)"><path d="M10 30H310M10 80H310M10 130H310"/></g>'+
    '<path class="gp" d="M12 150 C70 146 100 120 150 90 S250 40 306 22" fill="none" stroke="#fff" stroke-width="4" stroke-linecap="round" style="filter:drop-shadow(0 0 8px #fff)"/>'+
    '<path d="M12 150 C90 150 200 148 306 144" fill="none" stroke="#666" stroke-width="3" stroke-dasharray="6 7" stroke-linecap="round"/>'+
    '<circle class="gd" cx="306" cy="22" r="7" fill="#FFD60A" style="filter:drop-shadow(0 0 8px #FFD60A)"/><circle cx="12" cy="150" r="5" fill="#fff"/>'+
    '<text x="12" y="176" fill="#9a9a9a" font-size="11" font-family="Inter">Hoje</text><text x="306" y="176" fill="#9a9a9a" font-size="11" font-family="Inter" text-anchor="end">12 semanas</text>'+
    '<text class="gd" x="300" y="10" fill="#FFD60A" font-size="11" font-weight="700" font-family="Inter" text-anchor="end">Seu corpo mudando</text></svg>'+
    '<div class="lg"><span>Com plano certo</span><span>Treinando sem rumo</span></div><p class="note">Estimativa ilustrativa. O resultado depende de constância, alimentação e descanso.</p></div>'+
    '<p>Quem treina <b>sem plano</b> costuma repetir o mesmo treino e travar. Quem segue um plano pro próprio nível <b>sempre sabe o próximo passo</b>.</p>'+'</div>';
  }
  put(h+btn);document.getElementById("go").onclick=next;
}
function contact(){
  var B=bars().slice(0,3);
  put('<h2 style="margin-top:6px">Seu plano está pronto, '+'só falta salvar</h2><p class="sub">Coloque seu nome e seu contato pra liberar o resultado completo.</p>'+
  '<div class="glow prev v"><div class="blur"><div class="kick">SEU ÍNDICE TITÃ</div><div class="disp" style="font-size:54px;margin:2px 0 8px">'+indice()+'</div>'+barsHtml(B,false).replace(/data-c/g,'data-x')+'</div>'+
  '<div class="lock"><svg viewBox="0 0 24 24" fill="none" stroke="#fff" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="4" y="10" width="16" height="11" rx="3"/><path d="M8 10V7a4 4 0 0 1 8 0v3"/></svg><b>Resultado bloqueado</b><span>Confirme seu contato pra ver</span></div></div>'+
  '<div class="fld"><label for="nm">Seu primeiro nome</label><input id="nm" autocomplete="given-name" placeholder="Ex.: Lucas" value="'+esc(A.nome||"")+'"></div>'+
  '<div class="fld"><label for="zp">Seu WhatsApp</label><div class="wa"><span class="cc">+55</span><input id="zp" inputmode="numeric" autocomplete="tel-national" placeholder="(81) 99999-9999" value="'+esc(A.zap||"")+'"></div></div>'+
  '<div class="opt-in on" id="oi"><i>✓</i><span>Quero receber meu resultado e lembretes do meu treino no WhatsApp.</span></div>'+
  '<div class="foot"><button class="btn" id="go" disabled>VER MEU RESULTADO</button><div class="safe">🔒 Seus dados ficam seguros. Sem spam.</div><button class="skip" id="sk">Prefiro não informar o contato</button></div>');
  var nm=document.getElementById("nm"),zp=document.getElementById("zp"),b=document.getElementById("go"),oi=document.getElementById("oi");A.optin=A.optin!==false;oi.classList.toggle("on",A.optin);
  oi.onclick=function(){A.optin=!A.optin;oi.classList.toggle("on",A.optin)};
  function mask(){var d=zp.value.replace(/\D/g,"").slice(0,11),o="";if(d.length>0)o="("+d.slice(0,2);if(d.length>=3)o+=") "+d.slice(2,d.length>10?7:6);if(d.length>(d.length>10?7:6))o+="-"+d.slice(d.length>10?7:6);zp.value=o}
  function chk(){b.disabled=!(nm.value.trim().length>=2&&zp.value.replace(/\D/g,"").length>=10)}
  nm.oninput=chk;zp.oninput=function(){mask();chk()};mask();chk();
  function ok(){A.nome=nm.value.trim().split(" ")[0];A.zap=zp.value;saveLead(leadData());pixel('Lead');next()}
  b.onclick=ok;document.getElementById("sk").onclick=function(){if(nm.value.trim().length<2){nm.focus();return}zp.value="";ok()};
}
function load(){
  var st=[["Objetivo: "+L.obj[A.obj||"massa"],""],["Nível: "+nivel().n,""],["Rotina: "+diasTxt()+" dias · "+L.tempo[A.tempo||"40"],""],["Local: "+L.local[A.local||"casa0"],""],["Foco em: "+L.area[A.area||"todo"],""],["Montando seu plano de 12 semanas",""]];
  var h='<div class="load" style="display:flex;flex-direction:column;flex:1"><div class="scanbox"><img src="'+IMG.musc+'" alt=""><span class="ln"></span></div>'+
   '<div class="lpc" id="pc">0%</div><div class="lbar"><i id="lb"></i></div><h2 style="margin:8px 0 2px;font-size:24px">Analisando suas respostas</h2><div class="steps" id="st">';
  st.forEach(function(t){h+='<div><i>✓</i><span>'+esc(t[0])+'</span></div>'});
  put(h+'</div></div>');
  var rows=document.querySelectorAll("#st div"),lb=document.getElementById("lb"),pc=document.getElementById("pc"),t0=Date.now(),D=7000,my=cur;
  (function tick(){if(cur!==my)return;var p=Math.min(1,(Date.now()-t0)/D);lb.style.width=p*100+"%";pc.textContent=Math.round(p*100)+"%";
    rows.forEach(function(r,k){var a=k/rows.length,b=(k+1)/rows.length;r.className=p>=b?"ok":p>=a?"on":""});
    if(p<1)requestAnimationFrame(tick);else setTimeout(function(){if(cur===my)next()},500)})();
}
function weekHtml(){
  var d=dkey(),idx=({"3":[0,2,4],"4":[0,1,3,4],"5":[0,1,2,3,4]})[d],n=nivel().i,labs=n==1?["Corpo todo A","Corpo todo B"]:["Empurrar","Puxar","Pernas"],names=["SEG","TER","QUA","QUI","SEX","SÁB","DOM"],h="",c=0;
  for(var k=0;k<7;k++){var on=idx.indexOf(k)>-1;h+='<div class="'+(on?'on':'off')+'"><b>'+names[k]+'</b><span>'+(on?labs[c++%labs.length]:'Descanso')+'</span></div>'}
  return '<div class="week">'+h+'</div>'}
function result(){
  var n=nivel(),ob=A.obst||"naosei",ix=indice(),po=potencial(),B=bars(),segs="";
  for(var k=1;k<=3;k++)segs+='<i class="'+(k<=n.i?'on':'')+'"></i>';
  var fs=FASES[nkey()].map(function(f){return '<div class="ph2"><span class="w">'+f[0].toUpperCase()+'</span><b>'+f[1]+'</b><p>'+f[2]+'</p></div>'}).join("");
  put('<div class="lvl rv"><div class="kick">'+(A.nome?esc(A.nome.toUpperCase())+', SEU RESULTADO':'SEU RESULTADO')+'</div>'+
   '<div class="idx" style="--o:'+Math.round(502*(1-ix/100))+'"><svg viewBox="0 0 176 176"><circle class="bg" cx="88" cy="88" r="80"/><circle class="fg" cx="88" cy="88" r="80"/></svg><b class="cu" data-c="'+ix+'">0</b></div>'+
   '<div class="kick" style="margin:-2px 0 12px">ÍNDICE TITÃ HOJE</div>'+
   '<div class="kick" style="margin-top:6px">SEU NÍVEL</div><div class="big">'+n.n+'</div><div class="meter">'+segs+'</div>'+
   '<div class="mlab"><span class="'+(n.i==1?'a':'')+'">INICIANTE</span><span class="'+(n.i==2?'a':'')+'">INTERMEDIÁRIO</span><span class="'+(n.i==3?'a':'')+'">AVANÇADO</span></div>'+
   '<p class="sub" style="margin:0 6px">'+n.f+'</p></div>'+
  '<div class="rv"><div class="glow box"><h3>Seus pontos fortes e onde evoluir</h3>'+barsHtml(B,true)+'<div class="leg"><span>Você hoje</span><span>Potencial em 12 semanas</span></div></div></div>'+
  '<div class="rv"><div class="glow box" style="text-align:center"><div class="kick">SEU POTENCIAL EM 12 SEMANAS</div><div style="display:flex;align-items:center;justify-content:center;gap:14px;margin:10px 0 6px"><span class="disp" style="font-size:46px;color:#888">'+ix+'</span><span style="font-size:26px;color:var(--y)">➜</span><span class="disp" style="font-size:64px;color:var(--y);text-shadow:0 0 26px rgba(255,214,10,.7)"><span class="cu" data-c="'+po+'">0</span></span></div><p style="font-size:13.5px;color:#bdbdbd;line-height:1.5">É o quanto o seu Índice Titã pode subir se você seguir o plano na sua rotina de '+diasTxt()+' dias por semana. <br><span style="color:#777;font-size:11.5px">Estimativa. Depende de constância, alimentação e descanso.</span></p></div></div>'+
  '<div class="rv"><div class="glow box"><h3>Seu plano de 12 semanas</h3><div class="tl">'+fs+'</div></div></div>'+
  '<div class="rv"><div class="glow box"><h3>Sua semana de treino</h3>'+weekHtml()+'<p style="font-size:13.5px;color:#bdbdbd;margin-top:10px">Treinos de <b style="color:#fff">'+L.tempo[A.tempo||"40"].toLowerCase()+'</b>, '+L.local[A.local||"casa0"].toLowerCase()+', com foco em <b style="color:#fff">'+L.area[A.area||"todo"].toLowerCase()+'</b>.</p></div></div>'+
  '<div class="rv"><div class="glow box"><h3>Sobre o que mais te atrapalha</h3><div class="ck"><i>✓</i><span>'+OBST[ob]+'</span></div></div></div>'+
  '<div class="rv"><h3 class="s" style="text-align:center;margin-top:18px">Daqui a 12 semanas</h3><div class="vs"><div class="no"><h4>Do jeito atual</h4><p>Mesmo treino, sem rumo</p><p>Começa e para de novo</p><p>Sem saber se está evoluindo</p><p>Mesmo corpo de hoje</p></div>'+
   '<div class="yes"><h4>Com o Protocolo</h4><p>Treino certo pro seu nível</p><p>Meta e próximo passo a cada dia</p><p>Evolução que você vê no app</p><p>Corpo mudando semana a semana</p></div></div></div>'+
  '<div class="rv foot"><button class="btn y" id="go">LIBERAR MEU PLANO COMPLETO</button><p class="hint">Falta só ver como acessar seu plano.</p></div>');
  document.getElementById("go").onclick=next;
}
function offer(){
  var n=nivel(),B=bars();
  put('<div style="text-align:center;padding-top:6px" class="rv"><span class="tag">SEU PLANO ESTÁ PRONTO</span>'+
  '<h2 style="font-size:35px;margin:14px 0 8px">'+(A.nome?esc(A.nome)+', seu plano de 12 semanas está pronto':'Seu plano de 12 semanas está pronto')+'</h2>'+
  '<p class="sub" style="margin-bottom:6px">É o <b style="color:#fff">Protocolo Titã</b>: um app com tudo pronto. Você abre, vê o treino do dia e segue. Só com o peso do corpo.</p></div>'+
  '<div class="rv"><div class="glow box"><h3>Montado pra você</h3>'+
   '<div class="ck"><i>✓</i><span>Nível <b>'+n.n+'</b>, com treinos na dificuldade certa</span></div>'+
   '<div class="ck"><i>✓</i><span><b>'+diasTxt()+' treinos por semana</b>, de '+L.tempo[A.tempo||"40"].toLowerCase()+'</span></div>'+
   '<div class="ck"><i>✓</i><span>Foco em <b>'+L.area[A.area||"todo"].toLowerCase()+'</b> pra <b>'+L.objf[A.obj||"massa"]+'</b></span></div>'+
   '<div class="ck"><i>✓</i><span>Pensado pra treinar <b>'+L.local[A.local||"casa0"].toLowerCase()+'</b></span></div></div></div>'+
  '<div class="car"><div class="ph"><div class="fr"><img src="'+IMG.a1+'" alt=""></div><p>Seu treino do dia, pronto</p></div>'+
   '<div class="ph"><div class="fr"><img src="'+IMG.a2+'" alt=""></div><p>Cada exercício com animação e série anotada</p></div>'+
   '<div class="ph"><div class="fr"><img src="'+IMG.a3+'" alt=""></div><p>Tudo organizado por treino, com aquecimento</p></div></div>'+
  '<div class="rv"><div class="glow box"><h3>O que tem dentro</h3>'+
   '<div class="ck"><i>✓</i><span><b>Teste de nível no primeiro dia.</b> O app descobre onde você está e começa certo.</span></div>'+
   '<div class="ck"><i>✓</i><span><b>Treinos prontos</b> pra iniciante, intermediário e avançado.</span></div>'+
   '<div class="ck"><i>✓</i><span><b>Evolução guiada.</b> Bateu a meta, o app libera o próximo exercício.</span></div>'+
   '<div class="ck"><i>✓</i><span><b>Animação de cada exercício</b> mostrando como fazer.</span></div>'+
   '<div class="ck"><i>✓</i><span><b>Guia completo</b> com aquecimento, mobilidade e erros comuns.</span></div>'+
   '<div class="ck"><i>✓</i><span><b>Objetivos pra buscar depois,</b> como a primeira barra e a parada de mão.</span></div></div></div>'+
  '<div class="rv"><div class="vs"><div class="no"><h4>Academia</h4><p>Mensalidade todo mês</p><p>Deslocamento e horário</p><p>Ficha genérica</p><p>Treina quando abre</p></div>'+
   '<div class="yes"><h4>Protocolo Titã</h4><p>Pagamento único</p><p>Treina em casa</p><p>Plano pro seu nível</p><p>Treina a hora que quiser</p></div></div></div>'+
  '<div class="rv">'+ba(6,'Quem segue o plano até o fim')+'</div>'+
  '<div class="rv price"><div class="k">ACESSO IMEDIATO · PAGAMENTO ÚNICO</div><div class="v3"><small>R$</small>'+PRECO+'</div><p>Sem mensalidade. Você paga uma vez e treina quando e onde quiser.</p>'+
   '<a class="btn y" href="'+checkoutUrl()+'" target="_blank" rel="noopener">QUERO O PROTOCOLO TITÃ</a></div>'+
  '<div class="rv"><div class="glow gar"><div class="sel">7</div><p><b>Garantia de 7 dias.</b> Entrou, olhou o app e não era o que você esperava? Peça o reembolso dentro de 7 dias.</p></div></div>'+
  '<div class="rv"><div class="glow close"><h3>As próximas 12 semanas vão passar de qualquer jeito</h3><p>A única pergunta é: você vai chegar lá com o corpo que quer, ou ainda procurando por onde começar? <b style="color:#fff">Seu plano já está montado.</b></p></div></div>'+
  '<h2 style="font-size:24px;margin-top:22px">Dúvidas comuns</h2>'+
  '<details class="glow"><summary>Preciso de algum equipamento?</summary><p>Pra começar, não. O app tem treinos só com o peso do corpo. Uma barra fixa ajuda a evoluir nos exercícios de puxar, mas você começa sem ela.</p></details>'+
  '<details class="glow"><summary>Serve pra quem nunca treinou?</summary><p>Sim. O primeiro passo é um teste de nível, e os treinos de iniciante começam do básico.</p></details>'+
  '<details class="glow"><summary>Como eu recebo o acesso?</summary><p>Logo depois do pagamento você recebe o acesso ao app, direto no celular. É só entrar com seu e-mail.</p></details>'+
  '<details class="glow"><summary>Quanto tempo por dia eu preciso?</summary><p>Você escolhe. O plano é montado pro tempo que você tem por treino.</p></details>'+
  '<div class="legal">Resultados variam de pessoa pra pessoa e dependem de constância, alimentação e descanso.</div>');
  sticky.classList.add("show");
  try{var pb=app.querySelector(".price .btn");if(pb&&"IntersectionObserver" in window){new IntersectionObserver(function(e){sticky.classList.toggle("show",!e[0].isIntersecting)},{threshold:.6}).observe(pb)}}catch(_){}
}
document.querySelectorAll(".rev [data-go]").forEach(function(b){b.onclick=function(){
  var d={obj:"massa",area:"peito",idade:"25",corpo:"normal",exp:"1",flex:"1",barra:"1",prancha:"1",local:"casa0",dias:"4",tempo:"40",alim:"1",obst:"const",comp:"2"};
  for(var k in d)if(!A[k])A[k]=d[k];if(!A.tentou.length)A.tentou=["youtube"];if(!A.nome)A.nome="Lucas";go(+b.dataset.go)}});
(function(){var c=document.getElementById("dust"),x=c.getContext("2d"),P=[],W,H;
 function rs(){W=c.width=innerWidth;H=c.height=innerHeight}rs();addEventListener("resize",rs);
 for(var i=0;i<46;i++)P.push({x:Math.random(),y:Math.random(),r:Math.random()*1.4+.3,s:Math.random()*.00025+.00008,a:Math.random()*.5+.15});
 if(matchMedia("(prefers-reduced-motion:reduce)").matches)return;
 (function f(){x.clearRect(0,0,W,H);P.forEach(function(p){p.y-=p.s;if(p.y<0){p.y=1;p.x=Math.random()}x.beginPath();x.arc(p.x*W,p.y*H,p.r,0,6.3);x.fillStyle="rgba(255,255,255,"+p.a+")";x.shadowColor="#fff";x.shadowBlur=6;x.fill()});requestAnimationFrame(f)})()})();

function leadData(){return {nome:A.nome||null,whatsapp:A.zap||null,whatsapp_optin:!!(A.optin&&A.zap),nivel:nivel().n,indice:indice(),potencial:potencial(),
 respostas:{obj:A.obj,area:A.area,idade:A.idade,corpo:A.corpo,exp:A.exp,tentou:A.tentou,flex:A.flex,barra:A.barra,prancha:A.prancha,local:A.local,dias:A.dias,tempo:A.tempo,alim:A.alim,obst:A.obst,comp:A.comp}}}
document.getElementById("stickybtn").href=checkoutUrl();
document.addEventListener("click",function(e){var a=e.target.closest&&e.target.closest("a.btn.y");if(a&&a.href&&a.href.indexOf("cakto")>-1){track("checkout_click",cur);pixel("InitiateCheckout")}});
if(/[?&]rev=1/.test(location.search))document.body.classList.add("showrev");
go(0);
