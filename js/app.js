(function(){
var slides=[].slice.call(document.querySelectorAll('.slide')),N=slides.length,cur=-1,busy=false;
var stage=document.getElementById('stage'),prog=document.querySelector('#prog i'),cnt=document.getElementById('cnt');
var types=['zoom','slide','flip','iris','wipe'];
function fit(){var s=Math.min(innerWidth/1920,innerHeight/1080);stage.style.transform='scale('+s+')'}
addEventListener('resize',fit);fit();
function frags(s){return [].slice.call(s.querySelectorAll('.fragment'))}
function setCur(s){var f=frags(s),v=f.filter(function(x){return x.classList.contains('visible')});f.forEach(function(x){x.classList.remove('current')});if(v.length)v[v.length-1].classList.add('current')}
function glowFor(s){var g=s.getAttribute('data-glow')||'200,150,62';document.documentElement.style.setProperty('--glow',g)}
function go(i,dir){
  if(i<0||i>=N||busy||i===cur)return;
  var from=slides[cur],to=slides[i],t=to.getAttribute('data-tr')||types[i%types.length];
  if(dir<0)t=from?from.getAttribute('data-tr')||types[cur%types.length]:t;
  var isF=dir>0;
  stage.style.setProperty('--dx',(dir>0?-340:340)+'px');stage.style.setProperty('--r',dir>0?1:-1);
  frags(to).forEach(function(x){x.classList.toggle('visible',dir<0);});setCur(to);
  if(from){from.classList.remove('active');from.classList.add('leaving','out-'+t);}
  to.classList.add('active','in-'+t);glowFor(to);
  busy=true;cur=i;
  var sw=document.getElementById('sweep');sw.classList.remove('go');void sw.offsetWidth;sw.classList.add('go');
  burst();
  setTimeout(function(){
    if(from){from.classList.remove('leaving');[].slice.call(from.classList).forEach(function(c){if(c.indexOf('out-')===0)from.classList.remove(c)})}
    [].slice.call(to.classList).forEach(function(c){if(c.indexOf('in-')===0)to.classList.remove(c)});
    busy=false;
  },1150);
  prog.style.width=((i+1)/N*100)+'%';cnt.textContent=(i+1)+' / '+N;
  try{history.replaceState(null,'','#'+(i+1))}catch(e){}
}
function next(){var s=slides[cur];if(s){var f=frags(s).filter(function(x){return !x.classList.contains('visible')});if(f.length){f[0].classList.add('visible');setCur(s);return}}go(cur+1,1)}
function prev(){var s=slides[cur];if(s){var v=frags(s).filter(function(x){return x.classList.contains('visible')});if(v.length){v[v.length-1].classList.remove('visible');setCur(s);return}}go(cur-1,-1)}
addEventListener('keydown',function(e){var k=e.key;
  if(k==='ArrowLeft'||k==='ArrowDown'||k==='PageDown'||k===' '||k==='Enter'){e.preventDefault();next()}
  else if(k==='ArrowRight'||k==='ArrowUp'||k==='PageUp'||k==='Backspace'){e.preventDefault();prev()}
  else if(k==='Home')go(0,-1);else if(k==='End')go(N-1,1);
  else if(k==='f'||k==='F')fs();});
function fs(){var d=document;if(!d.fullscreenElement)(d.documentElement.requestFullscreen||function(){}).call(d.documentElement);else d.exitFullscreen()}
document.getElementById('fs').onclick=function(e){e.stopPropagation();fs()};
document.getElementById('nx').onclick=function(e){e.stopPropagation();next()};
document.getElementById('pv').onclick=function(e){e.stopPropagation();prev()};
document.getElementById('wrap').addEventListener('click',function(e){var r=innerWidth;if(e.clientX>r*0.7)prev();else next()});
var tx=null;addEventListener('touchstart',function(e){tx=e.touches[0].clientX},{passive:true});
addEventListener('touchend',function(e){if(tx===null)return;var d=e.changedTouches[0].clientX-tx;tx=null;if(Math.abs(d)>50){d<0?next():prev()}});
var hideT;function show(){document.body.classList.add('show');clearTimeout(hideT);hideT=setTimeout(function(){document.body.classList.remove('show')},2500)}
addEventListener('mousemove',function(e){document.documentElement.style.setProperty('--mx',e.clientX+'px');document.documentElement.style.setProperty('--my',e.clientY+'px');show();tilt(e)});
function tilt(e){var a=slides[cur]&&slides[cur].querySelector('.art');if(!a||busy)return;var x=(e.clientX/innerWidth-.5),y=(e.clientY/innerHeight-.5);a.style.transform='rotateY('+(x*-8)+'deg) rotateX('+(y*6)+'deg)'}
/* particles */
var cv=document.getElementById('fx'),cx=cv.getContext('2d'),P=[],W,H;
function rs(){W=cv.width=innerWidth;H=cv.height=innerHeight}addEventListener('resize',rs);rs();
for(var i=0;i<36;i++)P.push({x:Math.random()*W,y:Math.random()*H,r:Math.random()*2.2+.5,vy:-(Math.random()*.35+.08),vx:(Math.random()-.5)*.2,a:Math.random()*.6+.2,p:Math.random()*6});
function burst(){for(var i=0;i<28;i++){var a=Math.random()*6.283,s=Math.random()*5+2;P.push({x:W/2,y:H/2,r:Math.random()*2.6+.8,vx:Math.cos(a)*s,vy:Math.sin(a)*s,a:1,p:0,life:60+Math.random()*30})}}
function tick(){cx.clearRect(0,0,W,H);for(var i=P.length-1;i>=0;i--){var q=P[i];q.x+=q.vx;q.y+=q.vy;q.p+=.03;
  if(q.life!==undefined){q.vx*=.95;q.vy*=.95;q.life--;q.a=Math.max(0,q.life/90);if(q.life<=0){P.splice(i,1);continue}}
  else{if(q.y<-10){q.y=H+10;q.x=Math.random()*W}}
  var al=q.life!==undefined?q.a:q.a*(.6+.4*Math.sin(q.p));
  cx.fillStyle='rgba(255,225,150,'+(al*.18)+')';cx.beginPath();cx.arc(q.x,q.y,q.r*4,0,6.283);cx.fill();cx.fillStyle='rgba(255,236,190,'+al+')';cx.beginPath();cx.arc(q.x,q.y,q.r,0,6.283);cx.fill()}
  if(!document.hidden)requestAnimationFrame(tick);else idle=true}
var idle=false;document.addEventListener('visibilitychange',function(){if(!document.hidden&&idle){idle=false;requestAnimationFrame(tick)}});tick();
/* start */
document.body.classList.add('js');
document.getElementById('start').remove();
var h=parseInt(location.hash.slice(1),10);
go(h>0&&h<=N?h-1:0,1);show();setTimeout(function(){document.getElementById('hint').style.opacity=0},6000);
})();
