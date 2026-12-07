(function(){
"use strict";
var reduce=window.matchMedia("(prefers-reduced-motion: reduce)").matches;
var scenes=[].slice.call(document.querySelectorAll(".scene"));
var dotsEl=document.getElementById("dots"),prev=document.getElementById("prev"),next=document.getElementById("next");
var cur=-1,token=0,ready=[true,false,true,false,true];
scenes.forEach(function(_,i){var d=document.createElement("i");dotsEl.appendChild(d)});

function updateNav(){
  [].forEach.call(dotsEl.children,function(d,i){d.className=i===cur?"on":""});
  prev.hidden=cur<=0; next.hidden=cur>=scenes.length-1||cur===0;
  next.classList.toggle("wait",!ready[cur]);
}
function sleep(ms){return new Promise(function(r){setTimeout(r,reduce?0:ms)})}
function typeEl(el,text,my){
  el.textContent="";el.classList.add("typing");
  return new Promise(function(res){
    if(reduce){el.textContent=text;el.classList.remove("typing");return res()}
    var i=0;(function step(){
      if(my!==token)return res();
      el.textContent=text.slice(0,++i);
      if(i<text.length)setTimeout(step,text.charAt(i-1)===","||text.charAt(i-1)==="."?260:42);
      else{el.classList.remove("typing");res()}
    })();
  });
}
function runTyping(my){
  var ps=[].slice.call(document.querySelectorAll("#s1 .tw"));
  ps.forEach(function(p){p.textContent=""});
  return sleep(2200).then(function(){
    return ps.reduce(function(chain,p){
      return chain.then(function(){return my===token?typeEl(p,p.dataset.text,my).then(function(){return sleep(500)}):0});
    },Promise.resolve());
  }).then(function(){if(my===token){ready[1]=true;updateNav()}});
}
function resetLetter(){
  var env=document.getElementById("env");env.classList.remove("open");env.setAttribute("aria-expanded","false");
  document.getElementById("hint").style.opacity=1;
}
function go(n){
  if(n<0||n>=scenes.length||n===cur)return;
  token++;var my=token;
  scenes.forEach(function(s,i){s.classList.toggle("active",i===n)});
  cur=n;
  if(n===1){ready[1]=reduce;runTyping(my)}
  if(n===2){ready[2]=false;setTimeout(function(){if(my===token){ready[2]=true;updateNav()}},reduce?0:4200)}
  if(n===3){resetLetter();ready[3]=false}
  if(n===4)ready[4]=true;
  if(n===2||n===1)ready[n]=ready[n];
  updateNav();
}
function advance(){if(cur<scenes.length-1&&ready[cur])go(cur+1);else if(!ready[cur])pulseWait()}
function pulseWait(){next.animate&&next.animate([{transform:"scale(1)"},{transform:"scale(1.15)"},{transform:"scale(1)"}],{duration:300})}
next.addEventListener("click",advance);
prev.addEventListener("click",function(){go(cur-1)});
document.querySelector("[data-go]").addEventListener("click",function(){go(1)});
document.getElementById("replay").addEventListener("click",function(){go(0)});
document.getElementById("env").addEventListener("click",function(){
  var e=this;if(e.classList.contains("open"))return;
  e.classList.add("open");e.setAttribute("aria-expanded","true");
  document.getElementById("hint").style.opacity=0;
  setTimeout(function(){ready[3]=true;updateNav()},reduce?0:2400);
});

/* corações ao toque */
var taps=document.getElementById("taps");
document.addEventListener("pointerdown",function(e){
  var h=document.createElement("span");h.className="tap";h.textContent=["❤","💗","💖"][Math.floor(Math.random()*3)];
  h.style.left=(e.clientX-13)+"px";h.style.top=(e.clientY-13)+"px";h.style.setProperty("--dx",(Math.random()*60-30)+"px");
  if(reduce)h.style.animation="none",h.style.opacity=".9";
  taps.appendChild(h);setTimeout(function(){h.remove()},reduce?400:1150);
  if(taps.children.length>24)taps.firstChild.remove();
},{passive:true});

/* fundo: corações, pétalas e brilhos (canvas leve) */
var cv=document.getElementById("bg"),cx=cv.getContext("2d"),W,H,dpr,P=[],raf;
function size(){dpr=Math.min(window.devicePixelRatio||1,2);W=innerWidth;H=innerHeight;cv.width=W*dpr;cv.height=H*dpr;cx.setTransform(dpr,0,0,dpr,0,0)}
function mk(init){
  var t=Math.random(),k=t<.4?"h":t<.7?"p":"s";
  return{k:k,x:Math.random()*W,y:init?Math.random()*H:H+30,s:k==="s"?1+Math.random()*2:8+Math.random()*14,v:.25+Math.random()*.6,
  a:Math.random()*6.28,w:Math.random()*.02+.005,r:Math.random()*6.28,o:.15+Math.random()*.4}
}
function heart(x,y,s){cx.beginPath();cx.moveTo(x,y+s*.35);cx.bezierCurveTo(x-s,y-s*.3,x-s*.5,y-s,x,y-s*.45);cx.bezierCurveTo(x+s*.5,y-s,x+s,y-s*.3,x,y+s*.35);cx.fill()}
function draw(){
  cx.clearRect(0,0,W,H);
  P.forEach(function(p,i){
    p.y-=p.v*(p.k==="p"?-.6:1);p.a+=p.w;p.r+=.01;var x=p.x+Math.sin(p.a*3)*18;
    if(p.k==="h"){cx.fillStyle="rgba(255,92,133,"+p.o+")";heart(x,p.y,p.s)}
    else if(p.k==="p"){cx.save();cx.translate(x,p.y);cx.rotate(p.r);cx.fillStyle="rgba(200,40,80,"+p.o+")";cx.beginPath();cx.ellipse(0,0,p.s*.55,p.s*.3,0,0,6.28);cx.fill();cx.restore()}
    else{cx.fillStyle="rgba(243,210,139,"+(p.o*(.5+.5*Math.sin(p.a*20)))+")";cx.beginPath();cx.arc(x,p.y,p.s,0,6.28);cx.fill()}
    if(p.y<-40||p.y>H+60)P[i]=mk(false),P[i].y=P[i].k==="p"?-30:H+30;
  });
  raf=requestAnimationFrame(draw);
}
function start(){
  size();P=[];var n=Math.round(Math.min(34,W/12));for(var i=0;i<n;i++)P.push(mk(true));
  cancelAnimationFrame(raf);
  if(reduce){P.forEach(function(p){p.v=0;p.w=0});draw();cancelAnimationFrame(raf)}else draw();
}
addEventListener("resize",start);
document.addEventListener("visibilitychange",function(){if(reduce)return;document.hidden?cancelAnimationFrame(raf):draw()});

/* música sintetizada (Web Audio) - só inicia ao tocar no botão */
var btn=document.getElementById("music"),ac=null,master,playing=false,timer=null,bar=0,nextT=0;
var CH=[[261.6,329.6,392,493.9],[220,261.6,329.6,392],[174.6,220,261.6,329.6],[196,246.9,293.7,392]];
function note(f,t,d,g,type){
  var o=ac.createOscillator(),a=ac.createGain();o.type=type;o.frequency.value=f;
  a.gain.setValueAtTime(0.0001,t);a.gain.linearRampToValueAtTime(g,t+.08);a.gain.exponentialRampToValueAtTime(0.0001,t+d);
  o.connect(a);a.connect(master);o.start(t);o.stop(t+d+.05);
}
function sched(){
  while(nextT<ac.currentTime+1.5){
    var c=CH[bar%4];
    c.forEach(function(f){note(f/2,nextT,4.2,.035,"triangle")});
    for(var i=0;i<8;i++)note(c[i%4]*(i>3?2:1),nextT+i*.5,1.6,.03,"sine");
    nextT+=4;bar++;
  }
}
function setBtn(on){btn.setAttribute("aria-pressed",on);btn.setAttribute("aria-label",on?"Pausar música":"Ativar música");btn.firstChild.nodeValue=on?"❚❚ ":"♪ ";btn.querySelector("span").textContent=on?"Pausar":"Música"}
btn.addEventListener("click",function(){
  var AC=window.AudioContext||window.webkitAudioContext;if(!AC)return;
  if(!ac){ac=new AC();master=ac.createGain();master.gain.value=.9;
    var d=ac.createDelay(1);d.delayTime.value=.38;var fb=ac.createGain();fb.gain.value=.35;
    master.connect(ac.destination);master.connect(d);d.connect(fb);fb.connect(d);d.connect(ac.destination)}
  if(!playing){
    var go=function(){playing=true;nextT=ac.currentTime+.1;sched();timer=setInterval(sched,500);setBtn(true)};
    ac.state==="suspended"?ac.resume().then(go,go):go();
  }else{playing=false;clearInterval(timer);ac.suspend();setBtn(false)}
});
document.addEventListener("visibilitychange",function(){
  if(!ac||!playing)return;
  if(document.hidden){ac.suspend()}else{ac.resume()}
});

start();go(0);
})();
