/* The attention span test: five levels on one canvas. Nothing is stored and nothing is sent. */
(function(){
'use strict';
var $=function(i){return document.getElementById(i)},cv=$('gc'),main=cv.getContext('2d'),g=main,stage=$('stage'),TAU=Math.PI*2;
var calm=window.matchMedia&&matchMedia('(prefers-reduced-motion: reduce)').matches;
// ---- the words: English here, other languages in attention-lang.js
var X={lang:'en',lv:'Level {n}',
 t1:'Follow the phone.',p1:'One point if you find it in the fast round.',
 t2:'Find the only person not on their phone.',p2:'Twelve seconds. A wrong tap costs three.',
 t3:'One window keeps changing.',p3:'Fifteen seconds to find it. A wrong tap costs three.',
 t4:'Look at the red dot.',p4:'Tap when it turns white. Ignore everything else.',
 t5:'Do nothing.',p5:'One minute. No tapping, no mouse, no other tab.',
 watch:'Watch the phone.',fast:'Now faster.',which:'Which cup?',here:'There it is.',was:'It was here.',
 who:'Who is not on a phone?',cat:'Busy with a cat.',book:'One more page.',sky:'Looking at the sky.',wave:'Saying hi.',flower:'Waiting for someone.',gone:'Three seconds gone.',there:'There!',
 win:'Which window?',that:'That one.',dot:'Only the dot.',n1:'3 new messages',n2:'A new video for you',n3:'Someone liked your photo',n4:'You won’t believe this',
 r0:'Hands off.',r1:'No twist. Just rain.',r2:'Your thumb wants to move. Let it want.',r3:'Nobody needs you for {n} seconds.',r4:'This is what rest feels like.',r5:'You moved.',r6:'One whole minute.',
 pts:'{n} out of 5',v5:'Nothing got past you today.',v4:'Almost everything stayed in sight.',v3:'More than half. Something small got away.',v2:'Something pulled you away. That’s what it’s built to do.',v0:'A tired day for your eyes. Try again after a walk.',
 k1:'Followed the phone',k2:'Found the person',k3:'Saw the window',k4:'Caught the dot',k5:'Did nothing',yes:'yes',no:'no',sec:'{n} s',of:'{n} of 5',
 stext:'I got {n} out of 5 in the attention span test and did nothing for {s} seconds. You?',copied:'Link copied',share:'Share'};
if(window.HHA){for(var w_ in HHA)X[w_]=HHA[w_];var put=function(q,s){var e=document.querySelector(q);if(e&&s){e.textContent=s;e.lang=X.lang}};put('#top h1',X.h);put('#top p',X.p);put('#start h2',X.s1);put('#start p',X.s2);put('#go',X.play);put('#mute',X.mute);put('#again',X.again);put('.panel .go',X.cta);put('#os',X.small);['top','start','over','say','card'].forEach(function(i){$(i).lang=X.lang;if(X.lang=='ar')$(i).dir='rtl'})}
var say_=function(k,n){return X[k].replace('{n}',n)};
// ---- small helpers
var cl=function(x,a,b){return Math.min(b==null?1:b,Math.max(a||0,x))},L=function(a,b,p){return a+(b-a)*p},out=function(x){return 1-Math.pow(1-cl(x),3)},ease=function(x){x=cl(x);return x*x*(3-2*x)},rnd=function(a,b){return a+Math.random()*(b-a)},pick=function(a){return a[Math.random()*a.length|0]},shuffle=function(a){for(var i=a.length-1;i>0;i--){var j=Math.random()*(i+1)|0,t=a[i];a[i]=a[j];a[j]=t}return a};
function el(x,y,a,b,c){g.fillStyle=c;g.beginPath();g.ellipse(x,y,a,b,0,0,TAU);g.fill()}
function rr(x,y,w,h,r){g.beginPath();if(g.roundRect)g.roundRect(x,y,w,h,r);else g.rect(x,y,w,h)}
function box(x,y,w,h,r,c){g.fillStyle=c;rr(x,y,w,h,r);g.fill()}
function line(c,w,p){g.strokeStyle=c;g.lineWidth=w;g.lineCap='round';g.lineJoin='round';g.beginPath();g.moveTo(p[0],p[1]);for(var i=2;i<p.length;i+=2)g.lineTo(p[i],p[i+1]);g.stroke()}
function grad(x0,y0,x1,y1,s){var q=g.createLinearGradient(x0,y0,x1,y1);for(var i=0;i<s.length;i+=2)q.addColorStop(s[i],s[i+1]);return q}
function glow(x,y,r,c,a){var q=g.createRadialGradient(x,y,0,x,y,r);q.addColorStop(0,'rgba('+c+','+a+')');q.addColorStop(.5,'rgba('+c+','+a*.35+')');q.addColorStop(1,'rgba('+c+',0)');g.fillStyle=q;g.fillRect(x-r,y-r,2*r,2*r)}
function arm(ax,ay,bx,by,c,skin,w,dir,l){var d=Math.min(Math.hypot(bx-ax,by-ay),2*l-.5),a=Math.atan2(by-ay,bx-ax),k=Math.acos(cl(d/(2*l),-1,1)),ex=ax+Math.cos(a+dir*k)*l,ey=ay+Math.sin(a+dir*k)*l,hx=ax+Math.cos(a)*d,hy=ay+Math.sin(a)*d;line(c,w,[ax,ay,ex,ey,ex+(hx-ex)*.72,ey+(hy-ey)*.72]);el(hx,hy,w*.54,w*.54,skin)}
function layer(w,h,fn){var c=document.createElement('canvas'),o=g;c.width=Math.max(1,Math.ceil(w*D));c.height=Math.max(1,Math.ceil(h*D));g=c.getContext('2d');g.setTransform(D,0,0,D,0,0);fn();g=o;return c}
function ring(x,y,r,a,c,dash){g.save();if(dash)g.setLineDash([8,7]);g.strokeStyle=c;g.lineWidth=Math.max(3,r*.085);g.beginPath();g.arc(x,y,r*(1+1.2*(1-out(a))),0,TAU);g.stroke();g.restore()}
// ---- the state
var W=0,H=0,D=1,S={lv:0,phase:'idle',t:0,pts:[],data:[]},cur=null,left=0,max=0,focus=-1,now=0;
function size(){var r=stage.getBoundingClientRect();D=Math.min(2,window.devicePixelRatio||1);W=r.width;H=r.height;cv.width=W*D;cv.height=H*D}
// ================= level 1: three cups and a phone
var cups={lit:0,
 start:function(){this.at=[0,1,2];this.who=Math.random()*3|0;this.round(0)},
 round:function(r){this.r=r;this.T=0;this.ph='show';this.choice=-1;this.d=r?.25:.52;this.sw=[];var n=r?10:4,last=-1;while(this.sw.length<n){var k=Math.random()*3|0;if(k!=last){this.sw.push([[0,1],[1,2],[0,2]][k]);last=k}}this.base=this.at.slice();left=max=0;tell(r?X.fast:X.watch,1500)},
 places:function(T){var s=this.base.slice(),u=T-1.35,pos=s.map(function(p){return{x:p,y:0,v:0}});
  for(var k=0;k<this.sw.length;k++){var a=this.sw[k][0],b=this.sw[k][1],p=(u-k*this.d)/(this.d*.96);if(p<=0)break;var ia=s.indexOf(a),ib=s.indexOf(b);if(p>=1){s[ia]=b;s[ib]=a;pos=s.map(function(q){return{x:q,y:0,v:0}});continue}var e=ease(p)*.75+p*.25,w=Math.sin(Math.PI*e),f=k%2?1:-1,q=Math.abs(a-b);pos=s.map(function(z){return{x:z,y:0,v:0}});pos[ia]={x:L(a,b,e),y:f*w*(44+26*q),v:(b-a)*w/this.d};pos[ib]={x:L(b,a,e),y:-f*w*(44+26*q),v:(a-b)*w/this.d};return pos}
  this.end=s;return pos},
 step:function(dt){this.T+=dt;var t0=1.35+this.sw.length*this.d;
  if(this.ph=='show'&&this.T>1.3){this.ph='move';this.k=-1}
  if(this.ph=='move'){var k=Math.floor((this.T-1.35)/this.d);if(k>this.k&&k<this.sw.length){this.k=k;swish(k)}if(this.T>=t0){this.places(this.T);this.at=this.end.slice();this.ph='ask';left=max=7;tell(X.which)}}
  else if(this.ph=='ask'){left-=dt;if(left<=0)this.open(-1)}
  else if(this.ph=='open'){this.O+=dt;if(this.choice!=this.who&&this.O>.5&&!this.shown){this.shown=1;tell(X.was)}if(this.O>1.7){if(this.r==0)this.round(1);else done(this.choice==this.who)}}},
 open:function(i){if(this.ph!='ask')return;this.ph='open';this.O=0;this.shown=0;this.choice=i;left=max=0;focus=-1;bell(i==this.who);if(i==this.who)tell(X.here);else tell('')},
 spots:function(){if(this.ph!='ask')return[];var z=this.z(),a=this.at;return[0,1,2].map(function(i){return{x:z.x+(a[i]-1)*308*z.s,y:z.y-140*z.s,r:150*z.s,i:i}}).sort(function(a,b){return a.x-b.x})},
 choose:function(k){var p=this.spots()[k];if(p)this.open(p.i)},
 z:function(){var s=Math.min(W/960,H/860);return{s:s,x:W/2,y:H*.74}},
 lift:function(i){if(this.ph=='show')return i==this.who?1-Math.pow(cl((this.T-.95)/.24),2.2):0;if(this.ph=='open'){if(i==this.choice)return out(this.O/.2);if(i==this.who)return out((this.O-.5)/.2)}return 0},
 draw:function(t){var me=this,z=this.z(),hy=z.y-400*z.s;
  g.fillStyle=grad(0,0,0,hy+60,[0,'#F2553D',1,'#FF9264']);g.fillRect(0,0,W,H);g.save();g.globalAlpha=.10;g.fillStyle='#fff';for(var i=0;i<12;i++){var a=i/12*TAU+(calm?0:t*.06),R=W+H;g.beginPath();g.moveTo(W/2,hy);g.lineTo(W/2+Math.cos(a)*R,hy+Math.sin(a)*R);g.lineTo(W/2+Math.cos(a+.26)*R,hy+Math.sin(a+.26)*R);g.fill()}g.restore();
  var ty=z.y-330*z.s;g.fillStyle=grad(0,ty,0,H,[0,'#FFF1DC',.5,'#F6DDBB',1,'#E2BC8D']);g.beginPath();g.moveTo(0,ty);g.quadraticCurveTo(W/2,ty-46*z.s,W,ty);g.lineTo(W,H);g.lineTo(0,H);g.fill();line('rgba(255,255,255,.7)',4,[0,ty+1,W*.5,ty-22*z.s,W,ty+1]);
  g.save();g.translate(z.x,z.y);g.scale(z.s,z.s);if(!this.at){this.at=[0,1,2];this.who=1;this.base=[0,1,2];this.sw=[];this.T=0;this.ph='show'}
  var pos=this.ph=='move'?this.places(this.T):this.at.map(function(p){return{x:p,y:0,v:0}}),w=pos[this.who];if(this.lift(this.who)>.02)phone((w.x-1)*308,18,t);
  [0,1,2].sort(function(a,b){return pos[a].y-pos[b].y}).forEach(function(i){var p=pos[i],x=(p.x-1)*308,h=me.lift(i),s=1+.11*(p.y/96);g.globalAlpha=.34-.2*h;el(x,p.y+10,141*s*(1+.05*h),25*s,'#5A2A1A');g.globalAlpha=1;cup(x,p.y-h*235,s,-.10*h*(p.x==2?-1:1)-p.v*.006)});
  g.restore()}};
function phone(x,y,t){var b=!calm&&Math.sin(t*7)>.55?Math.sin(t*95)*2.6:0;g.save();g.translate(x+b,y);el(0,8,64,13,'rgba(20,10,40,.28)');g.rotate(-.06);glow(0,-66,150,'120,190,255',.5);box(-45,-142,90,148,15,'#15132A');g.fillStyle=grad(0,-136,0,0,[0,'#6FC3FF',1,'#8A63F0']);rr(-39,-136,78,136,10);g.fill();g.fillStyle=g.strokeStyle='#fff';g.lineWidth=8;g.lineJoin='round';g.beginPath();g.moveTo(-15,-90);g.lineTo(21,-68);g.lineTo(-15,-46);g.closePath();g.fill();g.stroke();g.restore()}
function cup(x,y,s,r){g.save();g.translate(x,y);g.scale(s,s);g.rotate(r||0);var w=125,tw=92,h=300;g.beginPath();g.moveTo(-w,-8);g.lineTo(-tw,-h+34);g.quadraticCurveTo(-tw+4,-h,-tw+38,-h);g.lineTo(tw-38,-h);g.quadraticCurveTo(tw-4,-h,tw,-h+34);g.lineTo(w,-8);g.quadraticCurveTo(0,26,-w,-8);g.fillStyle=grad(-w,0,w,0,[0,'#1B2050',.22,'#3A4390',.42,'#2B3277',1,'#141838']);g.fill();
 g.save();g.clip();g.fillStyle=grad(-w,0,w,0,[0,'#C98B2E',.25,'#FFD98A',.5,'#F2B94A',1,'#A86D1C']);[[-62,17],[-h+62,11]].forEach(function(q){g.beginPath();g.moveTo(-w-4,q[0]);g.quadraticCurveTo(0,q[0]+30,w+4,q[0]);g.lineTo(w+4,q[0]+q[1]);g.quadraticCurveTo(0,q[0]+30+q[1],-w-4,q[0]+q[1]);g.fill()});g.fillStyle='rgba(255,255,255,.16)';g.beginPath();g.moveTo(-88,0);g.lineTo(-68,-h);g.lineTo(-48,-h);g.lineTo(-60,20);g.fill();g.restore();g.strokeStyle='#F2C15A';g.lineWidth=11;g.lineCap='round';g.beginPath();g.moveTo(-w,-7);g.quadraticCurveTo(0,27,w,-7);g.stroke();g.restore()}
// ================= level 2: the crowd. One person is drawn around (0,0), about 110 wide and 145 high
var SKIN=['#F3C6A2','#E8B189','#D99F76','#B9794F','#8F5B3C','#6E432B','#F0BE98'],HAIR=['#2A1D1A','#4A2D1C','#7A4B2B','#A8672F','#D9A85A','#20191B','#B8B6BC','#8A3B22'],COAT=['#C5483A','#2F6F6B','#35518C','#E0A33A','#7B4B94','#3E7C4F','#D9705A','#4A5568','#A33E62','#2F8FA8','#8A6A4A','#5A4FA0'],SCARF=['#F2C14E','#EDE6DA','#E4585C','#5AA595','#9AA4D6','#F0955A','#3A4A78'],LIGHT=['120,170,255','255,160,200','150,235,215','255,214,150','180,160,255','140,210,255'],KINDS=['cat','book','sky','wave','flower'];
function person(kind){
 var sk=pick(SKIN),hr=pick(HAIR),co=pick(COAT),sc=pick(SCARF),k=Math.random()*9|0,long=k==1||k==4,look=kind=='sky'?-1:kind=='wave'||kind=='flower'?0:1,f=kind?0:(Math.random()-.5)*8,hy=-95-(look<0?8:look?0:5);
 if(long)el(0,-88,31,44,hr);
 g.fillStyle=co;g.beginPath();g.moveTo(-50,8);g.bezierCurveTo(-56,-30,-54,-58,-34,-66);g.quadraticCurveTo(0,-76,34,-66);g.bezierCurveTo(54,-58,56,-30,50,8);g.fill();
 g.fillStyle='rgba(0,0,0,.13)';g.beginPath();g.moveTo(8,-70);g.quadraticCurveTo(34,-70,44,-50);g.quadraticCurveTo(56,-26,50,8);g.lineTo(20,8);g.fill();line('rgba(0,0,0,.2)',2.4,[0,-58,0,7]);
 if(Math.random()>.38){box(-22,-76,44,17,8,sc);box(7,-68,15,36,5,sc)}else box(-10,-82,20,18,6,sk);
 if(k==2)el(0,hy-29,12,10.5,hr);el(-24,hy+3,4.3,5.5,sk);el(24,hy+3,4.3,5.5,sk);el(0,hy,24,26.5,sk);
 g.fillStyle=hr;g.beginPath();g.moveTo(-25,hy+1);g.bezierCurveTo(-28.5,hy-34,28.5,hy-34,25,hy+1);g.bezierCurveTo(21,hy-13,8,hy-13,0,hy-14);g.bezierCurveTo(-10,hy-12.5,-21,hy-13,-25,hy+1);g.fill();
 if(k==3)[-17,-9,0,9,17].forEach(function(q,i){g.fillStyle=hr;g.beginPath();g.moveTo(q-7,hy-21+Math.abs(q)*.36);g.lineTo(q+(i-2)*4,hy-34+Math.abs(q)*.5);g.lineTo(q+7,hy-21+Math.abs(q)*.36);g.fill()});
 if(long)[-1,1].forEach(function(d){g.fillStyle=hr;g.beginPath();g.moveTo(d*23,hy-12);g.bezierCurveTo(d*33,hy+4,d*33,hy+26,d*26,hy+40);g.bezierCurveTo(d*17,hy+36,d*21,hy+14,d*19,hy-2);g.fill()});
 var fy=look*4.6,ey=hy+2.5+fy;
 [-1,1].forEach(function(d){var q=d*9+f;if(look<=0)el(q,ey,2.5,3.3,'#2B1D18');else{g.strokeStyle='#2B1D18';g.lineWidth=2.5;g.lineCap='round';g.beginPath();g.arc(q,ey-1,3.8,.25,Math.PI-.25);g.stroke()}g.globalAlpha=.35;el(d*15.5+f*.8,hy+10+fy,4,2.8,'#EE7B6A');g.globalAlpha=1});
 if(Math.random()>.82){g.strokeStyle='#5C4A3A';g.lineWidth=2;[-1,1].forEach(function(d){g.beginPath();g.arc(d*9+f,ey,6.8,0,TAU);g.stroke()})}
 g.strokeStyle='#8C4A3E';g.lineWidth=2.2;g.beginPath();g.arc(f,hy+9.5+fy,6,.35,Math.PI-.35);g.stroke();
 if(k>=6){var hc=pick(SCARF);g.fillStyle=hc;g.beginPath();g.ellipse(0,hy-8,27,25,0,Math.PI,0);g.fill();box(-28.5,hy-15,57,12,6,'#F4EFE6');if(k!=7)el(0,hy-35,8,8,'#F4EFE6')}
 if(k==5){g.strokeStyle='#F4EFE6';g.lineWidth=4;g.beginPath();g.arc(0,hy-3,28,Math.PI*1.06,Math.PI*1.94);g.stroke();el(-27,hy+3,7,9,sc);el(27,hy+3,7,9,sc)}
 if(!kind){var t=Math.random()*5|0,c=pick(LIGHT),q=g.createRadialGradient(0,-54,3,0,-68,50);q.addColorStop(0,'rgba('+c+',.55)');q.addColorStop(.45,'rgba('+c+',.2)');q.addColorStop(.8,'rgba('+c+',.045)');q.addColorStop(1,'rgba('+c+',0)');g.save();g.globalCompositeOperation='lighter';g.fillStyle=q;g.beginPath();g.arc(0,-68,50,0,TAU);g.fill();g.restore();
  if(t==4){box(-23,-44,46,25,5,'#12141F');line('rgb('+c+')',2.4,[-20,-44,20,-44]);arm(-42,-42,-22,-30,co,sk,15,1,18);arm(42,-42,22,-30,co,sk,15,-1,18)}
  else if(t==3){box(0,-50,24,41,5,'#12141F');line('rgb('+c+')',2.4,[3,-50,21,-50]);arm(42,-40,23,-24,co,sk,15,-1,19)}
  else{box(-12.5,-52,25,42,5,'#12141F');line('rgb('+c+')',2.4,[-9.5,-52,9.5,-52]);el(-6,-46,3,3,'#30395A');arm(-42,-42,-13,-22,co,sk,15,1,19);arm(42,-42,13,-22,co,sk,15,-1,19);line(sk,5,[13,-24,8,-37])}}
 else if(kind=='cat'){arm(-42,-42,-14,-16,co,sk,16,1,22);arm(42,-42,18,-14,co,sk,16,-1,22);catOn(2,-9,1,pick(['#F0955A','#5A5563','#E9E2D6']));line(sk,8,[-16,-14,4,-12])}
 else if(kind=='book'){arm(-42,-42,-20,-22,co,sk,15,1,19);arm(42,-42,20,-22,co,sk,15,-1,19);g.fillStyle=pick(['#B5443C','#2F6F6B','#35518C']);g.beginPath();[[0,-48],[-27,-54],[-27,-18],[0,-12],[27,-18],[27,-54]].forEach(function(p){g.lineTo(p[0],p[1])});g.fill();line('rgba(0,0,0,.3)',2.4,[0,-48,0,-12]);line('#F2D27A',2,[-20,-44,-8,-41]);line('#FFFDF5',3,[-26,-55,0,-49,26,-55])}
 else if(kind=='wave'){arm(42,-44,50,-92,co,sk,15,-1,25)}
 else if(kind=='flower'){arm(-42,-42,-4,-26,co,sk,15,1,22);arm(42,-42,8,-24,co,sk,15,-1,20);line('#5FA04E',3.5,[2,-24,0,-50]);line('#5FA04E',3.5,[2,-24,10,-46]);line('#5FA04E',3.5,[2,-24,-10,-44]);[[0,-54],[12,-49],[-12,-47]].forEach(function(p,i){el(p[0],p[1],7,7,['#FFC247','#FF8AA0','#FFFFFF'][i]);el(p[0],p[1],2.6,2.6,'#B5651D')})}
 else{arm(42,-42,14,-34,co,sk,15,-1,20);box(-4,-50,20,22,4,'#F4EFE6');line('#F4EFE6',3.5,[17,-45,22,-40,17,-34])}}
function catOn(x,y,s,c){g.save();g.translate(x,y);g.scale(s,s);el(0,-17,25,19,c);[-1,1].forEach(function(d){g.fillStyle=c;g.beginPath();g.moveTo(-14+d*13,-39);g.lineTo(-14+d*14,-55);g.lineTo(-14+d*3,-46);g.fill()});el(-14,-35,15,13,c);el(-19.5,-36,2,2.5,'#2B1D18');el(-8.5,-36,2,2.5,'#2B1D18');el(-14,-31,2,1.5,'#B5514A');g.restore()}
var stars=[];for(var i_=0;i_<70;i_++)stars.push([Math.random(),Math.random()*.6,.5+Math.random()*1.1,Math.random()*6]);
function night(t,a){g.fillStyle=grad(0,0,0,H*.6,[0,'#060B22',.6,'#14204A',1,'#1E2A5A']);g.fillRect(0,0,W,H);stars.forEach(function(s){g.globalAlpha=.35+.5*Math.abs(Math.sin(t*.7+s[3]));el(s[0]*W,s[1]*H*(a||.5),s[2],s[2],'#fff')});g.globalAlpha=1}
var crowd={P:[],hit:-1,
 start:function(){left=max=12;this.make(W>640?64:42);tell(X.who,2000)},
 make:function(n){var top=H*.17,ph=134,b=null,P=[];for(var c=2;c<=26;c++){var r=Math.ceil(n/c),s=Math.min((W-14)/((c+.5)*116),(H-top-6)/(r*ph-10));if(!b||s>b.s)b={s:s,c:c,r:r}}
  var s=Math.min(b.s,1.9),c=b.c,r=b.r,dx=Math.min((W-10-116*s)/(c-.5),116*s*1.35),dy=Math.min((H-top-6)/r,ph*s*1.25),x0=(W-dx*(c-1))/2,y0=H-6-(r-1)*dy-10*s,kind=pick(KINDS);this.hit=Math.random()*n|0;
  for(var i=0;i<n;i++){var R=i/c|0,C=i%c,last=R==r-1&&n%c?(c-n%c)*dx/2:0,k=i==this.hit?kind:null,sp=layer(124*s,160*s,function(){g.scale(s,s);g.translate(62,148);person(k)});P.push({x:x0+C*dx+(R%2?dx*.25:-dx*.25)+last+(Math.random()-.5)*dx*.08,y:y0+R*dy+(Math.random()-.5)*dy*.05,s:s,sp:sp,ph:Math.random()*9,kind:k})}this.P=P;this.found=null},
 step:function(dt){left-=dt;if(left<=0){this.found=0;tell(X.there);bell(0);done(false)}},
 spots:function(){return this.P.map(function(p,i){return{x:p.x,y:p.y-72*p.s,r:70*p.s,i:i}})},
 choose:function(i){if(i==this.hit){this.found=1;tell(X[this.P[i].kind]);bell(1);done(true,S.t)}else{left-=3;this.shake=1;tell(X.gone,900);bell(0)}},
 draw:function(t){night(t,.3);g.fillStyle='#0D1532';g.beginPath();g.moveTo(0,H*.20);[.08,.16,.27,.37,.48,.60,.71,.83,.93,1].forEach(function(x,i){g.lineTo(x*W,H*(i%2?.18:.15))});g.lineTo(W,H);g.lineTo(0,H);g.fill();this.shake=Math.max(0,(this.shake||0)-.05);var me=this,sh=!calm?Math.sin(t*70)*7*this.shake:0,dim=S.phase=='after';if(!this.P.length)this.make(W>640?64:42);
  this.P.forEach(function(p,i){var w=124*p.s,h=160*p.s,sw=calm?0:Math.sin(t*1.1+p.ph)*1.5*p.s;g.globalAlpha=dim&&i!=me.hit?.28:1;g.drawImage(p.sp,p.x-62*p.s+sw+sh,p.y-148*p.s,w,h)});g.globalAlpha=1;var q=this.P[this.hit];if(dim&&q)ring(q.x,q.y-72*q.s,70*q.s,S.t/.28,this.found?'#FFD24A':'#FF6A5E')}};
// ================= level 3: twelve windows, one of them changes behind every blink
var WALL=['#E9C46A','#E58E73','#8FC1B5','#C9A0DC','#F2B880','#9DB4E0','#D98C9C','#A7C789','#EBD3A0','#7FB0C9','#E2A76F','#B7A6D9'],DRAPE=['#7A2F42','#2F6F6B','#35518C','#8A4A22','#5A4FA0','#3E7C4F','#A33E62','#F4EBDD'];
var ITEM={
 lamp:function(q){var x=q.a?30:91;line('#4A3A30',3,[x,100,x,52]);glow(x,46,46,'255,226,140',.6);g.fillStyle='#FFE9A8';g.beginPath();g.moveTo(x-9,32);g.lineTo(x+9,32);g.lineTo(x+15,54);g.lineTo(x-15,54);g.fill()},
 pic:function(q){var x=q.a?36:84;box(x-15,16,30,24,2,'#6B4A35');box(x-12,19,24,18,1,q.c);el(x+3,26,4,4,'#FFF3C4')},
 clock:function(q){var x=q.a?36:84;el(x,28,12,12,'#4A3A30');el(x,28,9.5,9.5,'#FFF8E8');line('#4A3A30',2,[x,28,x,22]);line('#4A3A30',2,[x,28,x+5,30])},
 shelf:function(q){var x=q.a?18:66;box(x,42,36,4,1,'#6B4A35');[0,1,2,3,4].forEach(function(i){box(x+3+i*6.2,28+(i*7%5),5,14-(i*7%5),1,['#C5483A','#35518C','#F2C14E','#3E7C4F','#F4EBDD'][(i+q.n)%5])})},
 plant:function(q){var x=q.a?33:88;[[-9,-22],[0,-30],[9,-23],[-14,-12],[14,-13]].forEach(function(p){line('#3F8A4C',4,[x,86,x+p[0],88+p[1]]);el(x+p[0],88+p[1],5,7,'#58A85E')});g.fillStyle='#C9654A';g.beginPath();g.moveTo(x-11,84);g.lineTo(x+11,84);g.lineTo(x+8,100);g.lineTo(x-8,100);g.fill()},
 cat:function(q){catOn(q.a?38:90,101,.72,q.k)},
 man:function(q){g.save();g.translate(q.a?38:82,110);g.scale(.52,.52);var m=Math.random;Math.random=function(){q.r=(q.r*16807)%2147483647;return q.r/2147483647};q.r=q.seed;person(q.kind);Math.random=m;g.restore()}};
var house={wins:[],ch:null,
 make:function(){var me=this,c=W>640?4:3,r=12/c,keys=Object.keys(ITEM);this.c=c;if(!this.set){var walls=shuffle(WALL.slice());this.set=[];for(var i=0;i<12;i++){var up=shuffle(['pic','clock','shelf']).slice(0,i%3?1:2),low=shuffle(['lamp','plant','cat','man','man']).filter(function(k,j,a){return a.indexOf(k)==j}).slice(0,2),o={wall:walls[i],dr:pick(DRAPE),it:{}},f0=Math.random()<.5,f1=Math.random()<.5;if(low.indexOf('lamp')>=0)up=up.slice(0,1);up.concat(low).forEach(function(k,j){var one=j<up.length?(j?!f0:f0):(j==up.length?f1:!f1);if(low.indexOf('lamp')>=0&&j<up.length)one=!(low[0]=='lamp'?f1:!f1);o.it[k]={a:one,c:pick(COAT),n:Math.random()*5|0,k:pick(['#2A2430','#F0955A','#F4EFE6']),seed:1+Math.random()*1e6|0,kind:pick([null,null,'book','wave'])}});this.set.push(o)}
   var wi=Math.random()*12|0;this.ch={w:wi,k:pick(Object.keys(this.set[wi].it))}}
  var top=H*.20,x0=W*.05,w=(W-2*x0)/c,h=(H-top-H*.03)/r,z=Math.min(w/138,h/126),ww=120*z,wh=100*z;this.wins=this.set.map(function(o,i){return{x:x0+w*(i%c+.5),y:top+h*((i/c|0)+.5),w:ww,h:wh,z:z}});
  var paint=function(off){return layer(W,H,function(){night(1,.3);box(W*.02,top-10,W*.96,H,6,'#3B2A4C');for(var y=top+8;y<H;y+=18)line('rgba(0,0,0,.10)',2,[W*.03,y,W*.97,y]);box(W*.0,top-18,W,14,6,'#E9EEF8');box(W*.14,top-62,38,48,3,'#4A3560');box(W*.14-4,top-66,46,9,4,'#E9EEF8');if(W>640)el(W*.80,top*.42,20,20,'#FFF1C9');
   me.wins.forEach(function(q,i){var o=me.set[i];glow(q.x,q.y,q.w*.95,'255,214,140',.24);g.save();g.translate(q.x-q.w/2,q.y-q.h/2);g.scale(q.z,q.z);box(-7,-7,134,114,5,'#EADFD0');g.save();rr(0,0,120,100,3);g.clip();g.fillStyle=grad(0,0,0,100,[0,o.wall,1,'#FFF0D0']);g.globalAlpha=1;g.fillRect(0,0,120,100);g.fillStyle='rgba(90,50,30,.14)';g.fillRect(0,0,120,100);
    keys.forEach(function(k){if(o.it[k]&&!(off&&i==me.ch.w&&k==me.ch.k))ITEM[k](o.it[k])});
    g.fillStyle=o.dr;[[0,1],[120,-1]].forEach(function(d){g.beginPath();g.moveTo(d[0],0);g.lineTo(d[0]+d[1]*17,0);g.quadraticCurveTo(d[0]+d[1]*13,45,d[0]+d[1]*6,62);g.quadraticCurveTo(d[0]+d[1]*10,84,d[0]+d[1]*12,100);g.lineTo(d[0],100);g.fill()});g.restore();line('#EADFD0',3.4,[60,0,60,100]);box(-12,104,144,8,3,'#F6F8FF');g.restore()})})};
  this.A=paint(false);this.B=paint(true)},
 start:function(){this.set=null;this.make();left=max=15;this.found=null;this.T=0;tell(X.win,2000)},
 step:function(dt){this.T+=dt;left-=dt;if(left<=0){this.found=0;tell(X.there);bell(0);done(false)}},
 spots:function(){return this.wins.map(function(q,i){return{x:q.x,y:q.y,r:Math.min(q.w,q.h)*.62,i:i,w:q.w*.58,h:q.h*.6}})},
 choose:function(i){if(i==this.ch.w){this.found=1;tell(X.that);bell(1);done(true,S.t)}else{left-=3;tell(X.gone,900);bell(0)}},
 draw:function(t){if(!this.A)this.make();var after=S.phase=='after',u=after?S.t:this.T||0,p=after?.62:.94,k=Math.floor(u/p),b=!after&&S.phase=='play'&&u-k*p>.78;g.drawImage(k%2?this.B:this.A,0,0,W,H);if(b){g.fillStyle='#0C1230';g.fillRect(0,0,W,H)}if(after){var q=this.wins[this.ch.w];ring(q.x,q.y,q.h*.78,S.t/.28,this.found?'#FFD24A':'#FF6A5E')}}};
// ================= level 4: the dot, and everything that wants you to look elsewhere
var dot={LEN:22,
 start:function(){var me=this,t=rnd(2.6,3.6);this.T=0;this.hits=[];this.bad=0;this.fx=[];this.bl=[];for(var i=0;i<5;i++){this.bl.push(t);t+=rnd(2.7,4.3)}this.ev=[];var n=shuffle([1,2,3,4,1,2,3,4]),i=0;for(t=1.8;t<this.LEN-1.6;t+=rnd(1.0,1.7))this.ev.push({t:t,k:Math.random()<.62?'card':pick(['heart','dots','bell']),n:n[i++%8],s:i%4,x:rnd(.12,.88),c:pick(['#FF5C7A','#4FA8FF','#FFC24B','#38C793','#7B6BFF'])});left=max=this.LEN;this.pop=-1;tell(X.dot,2200)},
 step:function(dt){this.T+=dt;left=this.LEN-this.T;var me=this;this.ev.forEach(function(e){if(!e.on&&me.T>=e.t){e.on=1;if(e.k=='card')ping()}});if(left<=0){var h=this.hits.length,ok=h>=4&&this.bad<2;bell(ok);tell(say_('of',h));done(ok,h)}},
 tap:function(){var T=this.T,me=this,i=-1;this.bl.forEach(function(b,k){if(T>=b&&T<b+1.1&&!me.hits.some(function(h){return h.k==k}))i=k});if(i>=0){this.hits.push({k:i,r:T-this.bl[i]});this.fx.push({t:T,c:'#5BE0A0'});tone(1318,.25,.14)}else{this.bad++;this.fx.push({t:T,c:'#FF6A5E'});tone(140,.2,.16,'triangle')}},
 draw:function(t){g.fillStyle='#05070F';g.fillRect(0,0,W,H);var me=this,T=this.T||0,cx=W/2,cy=H*.54,r=Math.min(W,H)*.030+5;[.30,.22,.14].forEach(function(k,i){g.strokeStyle='rgba(255,255,255,'+(.05+.03*i)+')';g.lineWidth=2;g.beginPath();g.arc(cx,cy,Math.min(W,H)*k*(1+.02*Math.sin(t*1.3+i)),0,TAU);g.stroke()});
  (this.ev||[]).forEach(function(e){var u=(T-e.t)/1.7;if(u<=0||u>=1||S.phase!='play')return;var a=Math.min(out(u/.16),1-ease((u-.8)/.2));
   if(e.k=='card'){var w=Math.min(W*.74,330),h=62,x=e.s==2?-w+(w+14)*a:e.s==3?W-(w+14)*a+0:(W-w)/2,y=e.s==0?64+(-h-80)*(1-a):e.s==1?H-16-h+(h+30)*(1-a):e.s==2?H*.28:H*.72-h/2+20;g.globalAlpha=cl(a*1.4);box(x,y,w,h,18,'#FFFFFF');box(x+11,y+11,40,40,12,e.c);el(x+31,y+28,8,8,'#fff');el(x+31,y+45,12,7,'#fff');box(x+11,y+51,40,3,0,'#FFFFFF');g.fillStyle='#14161F';g.font='700 '+Math.min(17,w/17)+'px Inter,system-ui,sans-serif';g.textAlign=X.lang=='ar'?'right':'left';g.textBaseline='middle';g.fillText(X['n'+e.n],X.lang=='ar'?x+w-14:x+63,y+24,w-78);box(x+63,y+39,w*.46,8,4,'#D5D9E4');el(x+w-8,y+7,9,9,'#FF3B4E');g.globalAlpha=1}
   else if(e.k=='heart'){for(var i=0;i<4;i++){var v=cl(u*1.25-i*.07),hx=W*e.x+Math.sin(v*7+i*2)*22+(i-1.5)*22,hy=H*(1-.95*v),s=(13+5*(i%2))*(1-.2*v);if(v<=0||v>=1)continue;if(Math.hypot(hx-cx,hy-cy)<r*3.4)continue;g.globalAlpha=1-v;g.fillStyle=e.c;g.beginPath();g.moveTo(hx,hy+s);g.bezierCurveTo(hx-s*1.9,hy-s*.3,hx-s*.8,hy-s*1.4,hx,hy-s*.4);g.bezierCurveTo(hx+s*.8,hy-s*1.4,hx+s*1.9,hy-s*.3,hx,hy+s);g.fill()}g.globalAlpha=1}
   else if(e.k=='dots'){var X0=e.s%2?W*.16:W*.66,Y0=H*(e.s>1?.26:.80);g.globalAlpha=a;box(X0,Y0,86,44,22,'#E9EBF2');[0,1,2].forEach(function(i){el(X0+24+i*19,Y0+22-5*Math.max(0,Math.sin(t*9-i*.9)),6,6,'#8A90A3')});g.globalAlpha=1}
   else{var bx=e.s%2?W*.14:W*.86,by=H*(e.s>1?.30:.76);g.save();g.globalAlpha=a;g.translate(bx,by);g.rotate(Math.sin(t*34)*.28*(1-u));g.fillStyle='#FFC24B';g.beginPath();g.moveTo(-22,16);g.quadraticCurveTo(-16,8,-16,-6);g.bezierCurveTo(-16,-30,16,-30,16,-6);g.quadraticCurveTo(16,8,22,16);g.fill();el(0,21,6,6,'#FFC24B');el(15,-19,10,10,'#FF3B4E');g.restore();g.globalAlpha=1}});
  var on=S.phase=='play'&&(this.bl||[]).some(function(b){return T>=b&&T<b+.5});el(cx,cy,r*1.55,r*1.55,'rgba(0,0,0,.6)');el(cx,cy,r,r,on?'#FFFFFF':'#FF2A2A');(this.fx||[]).forEach(function(f){var u=(T-f.t)/.45;if(u>=0&&u<1){g.globalAlpha=1-u;g.strokeStyle=f.c;g.lineWidth=5;g.beginPath();g.arc(cx,cy,r*(1.6+1.6*u),0,TAU);g.stroke();g.globalAlpha=1}})}};
// ================= level 5: nothing. Rain on a window, lights behind it
var rain={LEN:60,
 make:function(){var me=this,cols=['255,214,150','255,214,150','255,150,64','255,58,44','150,214,255','70,230,150','255,110,170'],q=cl(Math.min(W,H)/520,.82,1.5);
  var o=D;D=1;this.bg=layer(W,H,function(){g.fillStyle=grad(0,0,0,H,[0,'#0C1122',1,'#1E1A28']);g.fillRect(0,0,W,H);g.globalCompositeOperation='lighter';var n=Math.round(W*H/4300);for(var i=0;i<n;i++){var r=rnd(11,38)*q,y=H*(.55+(Math.random()+Math.random()-1)*.40),x=rnd(0,W),c=pick(cols),a=rnd(.10,.58),z=g.createRadialGradient(x,y,0,x,y,r);z.addColorStop(0,'rgba('+c+','+a*.75+')');z.addColorStop(.88,'rgba('+c+','+a+')');z.addColorStop(1,'rgba('+c+',0)');g.fillStyle=z;g.beginPath();g.arc(x,y,r,0,TAU);g.fill()}});D=o;
  this.q=q;this.dr=[];this.run=[];var n=Math.round(W*H/560);this.glass=layer(W,H,function(){});for(var i=0;i<n;i++)this.add(rnd(0,W),rnd(0,H),me.sz())},
 sz:function(){return cl(Math.exp(rnd(-1,1)+rnd(-.6,.6))*3.3*this.q+.5,1.2,11*this.q)},
 lens:function(x,y,r,sq){g.save();g.beginPath();g.ellipse(x,y,r,r*sq,0,0,TAU);g.clip();var k=7,w=r*2*k,h=r*2*sq*k,sx=cl((x-w/2)/W,0,1)*this.bg.width,sy=cl((y-h/2)/H,0,1)*this.bg.height,sw=Math.min(this.bg.width-sx,w/W*this.bg.width),sh=Math.min(this.bg.height-sy,h/H*this.bg.height);g.translate(x,y);g.scale(-1,-1);if(sw>1&&sh>1)g.drawImage(this.bg,sx,sy,sw,sh,-r,-r*sq,2*r,2*r*sq);g.scale(-1,-1);var z=g.createRadialGradient(0,r*.25,r*.2,0,0,r*1.15*sq);z.addColorStop(0,'rgba(255,255,255,.10)');z.addColorStop(.72,'rgba(8,10,24,.10)');z.addColorStop(1,'rgba(4,6,16,.72)');g.fillStyle=z;g.fillRect(-r,-r*sq,2*r,2*r*sq);if(r>2.2)el(-r*.34,-r*sq*.42,r*.20,r*.16,'rgba(255,255,255,.75)');g.restore()},
 on:function(fn){var o=g;g=this.glass.getContext('2d');g.setTransform(D,0,0,D,0,0);fn();g=o},
 add:function(x,y,r){var d={x:x,y:y,r:r,q:rnd(1,1.22)},me=this;this.dr.push(d);this.on(function(){me.lens(x,y,r,d.q)})},
 wipe:function(x,y,r){var me=this,hit=this.dr.filter(function(d){return Math.abs(d.x-x)<r+d.r*.7&&Math.abs(d.y-y)<r+d.r});if(!hit.length)return;this.dr=this.dr.filter(function(d){return hit.indexOf(d)<0});this.on(function(){hit.forEach(function(d){var b=d.r*d.q+1.5;g.clearRect(d.x-b,d.y-b,2*b,2*b);me.dr.forEach(function(e){if(Math.abs(e.x-d.x)<b+e.r*1.3&&Math.abs(e.y-d.y)<b+e.r*1.3)me.lens(e.x,e.y,e.r,e.q)})})})},
 start:function(){if(!this.bg)this.make();this.T=-3;this.ph='ready';this.mv=0;left=max=0;tell(X.r0,2800);noise(1)},
 step:function(dt){this.T+=dt;var me=this;if(this.ph=='ready'){if(this.T>=0){this.ph='on';this.mv=0}return}
  var T=this.T;[[1.5,4.5,'r1'],[20,24.5,'r2'],[38,42.5,'r3'],[53,59.6,'r4']].forEach(function(q){if(T>=q[0]&&T<q[1]&&me.lab!=q[2]){me.lab=q[2];tell(say_(q[2],Math.ceil(me.LEN-T)),(q[1]-q[0])*1000)}});
  if(T>=this.LEN){this.lab='';tell(X.r6);bell(1);noise(0);done(true,60)}},
 broke:function(){if(S.phase!='play'||S.lv!=4||this.ph!='on'||this.T<.25)return;this.lab='';var s=Math.floor(this.T);tell(X.r5+' '+say_('sec',s));bell(0);noise(0);done(false,s)},
 move:function(dt){var me=this;if(Math.random()<dt*2.2)this.add(rnd(0,W),rnd(0,H),this.sz()*.9);if(this.run.length<(W>640?11:7)&&Math.random()<dt*1.6)this.run.push({x:rnd(12,W-12),y:rnd(-30,H*.5),r:rnd(7,12)*this.q,v:0,k:rnd(0,9),l:0});
  this.run.forEach(function(d){d.k+=dt;var go=Math.pow(cl(Math.sin(d.k*1.3+d.x)+.62),1.4);d.v+=(go*(60+d.r*16)-d.v)*Math.min(1,dt*5);var y0=d.y;d.y+=d.v*dt;d.x+=Math.sin(d.y*.03+d.r)*.3*Math.min(1,d.v/60);if(d.y-y0>.05){me.wipe(d.x,d.y,d.r);d.l+=d.y-y0;if(d.l>d.r*rnd(1.6,4)){d.l=0;me.add(d.x+rnd(-1.5,1.5),d.y-d.r*2.1,rnd(1.1,2.6)*me.q)}}});this.run=this.run.filter(function(d){return d.y<H+30})},
 draw:function(t){if(!this.bg)this.make();var dt=cl(t-(this.pt||t),0,.1),me=this;this.pt=t;if(!calm||S.phase!='play')this.move(calm?0:dt);g.imageSmoothingEnabled=true;g.drawImage(this.bg,0,0,W,H);
  [[1,0,.58,'255,58,44'],[1,.45,.60,'255,58,44'],[-1,.2,.66,'255,232,196'],[-1,.75,.645,'255,232,196']].forEach(function(c){var x=((c[1]+c[0]*t*.045)%1+1)%1*(W+160)-80;[0,26*me.q].forEach(function(d){glow(x+d,H*c[2],22*me.q,c[3],.55)})});
  g.drawImage(this.glass,0,0,W,H);this.run.forEach(function(d){me.lens(d.x,d.y,d.r,1.15+Math.min(.55,d.v/260))});
  if(S.phase!='card'&&S.lv==4&&this.ph=='on'){var n=Math.max(0,Math.ceil(this.LEN-this.T));if(S.phase=='play'||S.phase=='after'){g.font='500 '+Math.min(92,W*.2)+'px Inter,system-ui,sans-serif';g.textAlign='center';g.textBaseline='alphabetic';g.shadowColor='rgba(0,0,0,.8)';g.shadowBlur=18*D;g.fillStyle='#fff';g.fillText(n,W/2,H-28);g.shadowBlur=0;g.shadowColor='transparent'}}}};
// ---- the run of the test
var LV=[cups,crowd,house,dot,rain],bar=$('bar'),fill=bar.firstChild,say=$('say'),sayT=0,card=$('card');
function tell(s,ms){say.innerHTML='';clearTimeout(sayT);if(!s)return;var b=document.createElement('b');b.textContent=s;say.appendChild(b);if(ms)sayT=setTimeout(function(){say.innerHTML=''},ms)}
function dots(){var h='';for(var i=0;i<5;i++)h+='<i class="'+(S.pts[i]===1?'ok':S.pts[i]===0?'miss':i==S.lv?'now':'')+'"></i>';$('dots').innerHTML=h;$('cdots').innerHTML=h}
function open_(i){S.lv=i;S.phase='card';S.t=0;cur=LV[i];focus=-1;left=max=0;tell('');dots();$('cl').textContent=X.lv.replace('{n}',i+1);$('ct').textContent=X['t'+(i+1)];$('cp').textContent=X['p'+(i+1)];card.hidden=false;$('hud').hidden=true;if(i==4){music(0);rain.make()}}
function play(){card.hidden=true;S.phase='play';S.t=0;$('hud').hidden=S.lv==4;cur.start();cv.focus({preventScroll:true})}
function done(ok,v){if(S.phase!='play')return;S.phase='after';S.t=0;S.pts[S.lv]=ok?1:0;S.data[S.lv]=v;left=max=0;focus=-1;dots()}
function begin(sound){$('start').hidden=$('over').hidden=true;S.pts=[];S.data=[];setSound(sound);document.body.className='playing';stage.scrollIntoView({block:'center',behavior:calm?'auto':'smooth'});wake(1);open_(0)}
function result(){S.phase='idle';cur=rain;wake(0);music(0);noise(0);document.body.className='';$('hud').hidden=true;tell('');var n=S.pts.reduce(function(a,b){return a+b},0),d=S.data;$('ot').textContent=X.pts.replace('{n}',n);$('op').textContent=X[n==5?'v5':n==4?'v4':n==3?'v3':n>0?'v2':'v0'];
 var v=[S.pts[0]?X.yes:X.no,S.pts[1]?say_('sec',d[1].toFixed(1)):X.no,S.pts[2]?say_('sec',d[2].toFixed(1)):X.no,say_('of',d[3]||0),say_('sec',d[4]||0)];$('rows').innerHTML='';v.forEach(function(s,i){var li=document.createElement('li'),a=document.createElement('span'),b=document.createElement('b');li.className=S.pts[i]?'ok':'miss';a.textContent=X['k'+(i+1)];b.textContent=s;li.appendChild(a);li.appendChild(b);$('rows').appendChild(li)});S.n=n;$('share').textContent=X.share;$('over').hidden=false;$('again').focus({preventScroll:true})}
var lock=null;function wake(on){try{if(on&&navigator.wakeLock)navigator.wakeLock.request('screen').then(function(l){lock=l;if(S.phase=='idle')wake(0)}).catch(function(){});else if(lock){lock.release();lock=null}}catch(e){}}
var prev=0;function loop(ms){var t=ms/1000,dt=Math.min(.25,Math.max(0,t-prev));prev=t;now=t;S.t+=dt;
 if(S.phase=='card'&&S.t>(S.lv==4?5:3.4))play();else if(S.phase=='play')cur.step(dt);else if(S.phase=='after'&&S.t>(S.lv==4?2.4:S.lv==2?2.2:S.lv==0?.15:1.5)){if(S.lv<4)open_(S.lv+1);else result()}
 if(max>0){bar.style.visibility='visible';fill.style.width=Math.max(0,left/max*100)+'%';bar.className=left<3?'hot':''}else bar.style.visibility='hidden';
 g=main;g.setTransform(D,0,0,D,0,0);(cur||rain).draw(t);if(focus>=0&&S.phase=='play'&&cur.spots){var p=cur.spots()[focus];if(p)ring(p.x,p.y,p.r,1,'#fff',1)}requestAnimationFrame(loop)}
function near(x,y){if(!cur||!cur.spots)return-1;var b=-1,bd=1e9;cur.spots().forEach(function(p,i){var dx=Math.abs(x-p.x),dy=Math.abs(y-p.y),d=dx+dy*.8;if(dx<(p.w||p.r*.92)+4&&dy<(p.h||p.r*1.1)+4&&d<bd){bd=d;b=i}});return b}
cv.addEventListener('pointerdown',function(e){if(S.phase=='card'){if(S.t>.6&&S.lv<4)play();e.preventDefault();return}if(S.phase!='play'||S.lv==4)return;e.preventDefault();focus=-1;if(cur.tap)return cur.tap();var r=cv.getBoundingClientRect(),i=near(e.clientX-r.left,e.clientY-r.top);if(i>=0)cur.choose(i)});
cv.addEventListener('keydown',function(e){if(S.phase=='card'&&(e.key=='Enter'||e.key==' ')&&S.lv<4&&S.t>.6){e.preventDefault();return play()}if(S.phase!='play'||S.lv==4)return;var m={ArrowLeft:[-1,0],ArrowRight:[1,0],ArrowUp:[0,-1],ArrowDown:[0,1]}[e.key],go=e.key=='Enter'||e.key==' ';if(cur.tap){if(go&&!e.repeat){e.preventDefault();cur.tap()}return}var s=cur.spots();
 if(m&&s.length){e.preventDefault();if(focus<0||!s[focus]){focus=0;return}var a=s[focus],b=-1,bd=1e9;s.forEach(function(p,i){var dx=p.x-a.x,dy=p.y-a.y,f=dx*m[0]+dy*m[1],o=Math.abs(dx*m[1])+Math.abs(dy*m[0]);if(i!=focus&&f>4){var d=f+o*2.2;if(d<bd){bd=d;b=i}}});if(b>=0)focus=b}else if(go&&focus>=0&&s[focus]){e.preventDefault();cur.choose(focus)}});
// level 5 ends when you do something
['pointerdown','keydown','wheel','touchstart'].forEach(function(n){document.addEventListener(n,function(){rain.broke()},{passive:true,capture:true})});
document.addEventListener('pointermove',function(e){if(S.phase=='play'&&S.lv==4&&rain.ph=='on'&&e.pointerType=='mouse'){rain.mv+=Math.abs(e.movementX||0)+Math.abs(e.movementY||0);if(rain.mv>24)rain.broke()}},{passive:true});
// ---- sound: our own beat, small tones and rain. Nothing plays before you press Start.
var A=null,bus=null,src=null,buf=null,snd=true,rn=null;
function setSound(on){snd=on;$('snd').setAttribute('aria-pressed',on);$('snd').innerHTML='<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 9v6h4l5 4V5L8 9H4z" fill="currentColor"/>'+(on?'<path d="M16.5 8.5a5 5 0 0 1 0 7M19 6a8.5 8.5 0 0 1 0 12"/>':'<path d="M17 9.5l5 5M22 9.5l-5 5"/>')+'</svg>';if(on){try{A=A||new (window.AudioContext||window.webkitAudioContext)();A.resume();if(!bus){bus=A.createGain();bus.gain.value=.34;bus.connect(A.destination)}}catch(e){A=null}}music(on&&S.lv<4)}
function music(on){if(!A||!bus)return;if(!on){if(src){var s=src;src=null;try{s.g.gain.setTargetAtTime(0,A.currentTime,.25);s.stop(A.currentTime+1.2)}catch(e){}}return}
 if(src)return;var go=function(){if(!snd||src||S.phase=='idle'||S.lv==4)return;src=A.createBufferSource();src.buffer=buf;src.loop=true;src.loopStart=.4;src.loopEnd=14.8;src.g=A.createGain();src.g.gain.value=.9;src.connect(src.g);src.g.connect(bus);src.start(0,.4)};
 if(buf)return go();fetch('media/play-loop.m4a').then(function(r){return r.arrayBuffer()}).then(function(b){return new Promise(function(ok,no){A.decodeAudioData(b,ok,no)})}).then(function(b){buf=b;go()}).catch(function(){})}
function noise(on){if(!A)return;if(!on){if(rn){var r=rn;rn=null;try{r.k.gain.setTargetAtTime(0,A.currentTime,.4);r.s.forEach(function(s){s.stop(A.currentTime+2)})}catch(e){}}return}if(rn||!snd)return;
 var sr=A.sampleRate,b=A.createBuffer(2,sr*4,sr),k=A.createGain(),s=[];for(var c=0;c<2;c++){var d=b.getChannelData(c);for(var i=0;i<d.length;i++)d[i]=Math.random()*2-1;for(var j=0;j<150;j++){var p=Math.random()*(d.length-900)|0,f=rnd(1700,5200),v=rnd(1.2,4);for(i=0;i<420;i++)d[p+i]+=Math.sin(i/sr*TAU*f)*v*Math.exp(-i/70)}}
 [[3200,.5,.055],[620,.6,.075]].forEach(function(q,i){var n=A.createBufferSource(),f=A.createBiquadFilter(),h=A.createGain();n.buffer=b;n.loop=true;n.playbackRate.value=i?.71:1;f.type='bandpass';f.frequency.value=q[0];f.Q.value=q[1];h.gain.value=q[2];n.connect(f);f.connect(h);h.connect(k);n.start();s.push(n)});k.gain.value=0;k.gain.setTargetAtTime(1,A.currentTime,.8);k.connect(A.destination);rn={k:k,s:s}}
function tone(f,d,v,ty,at_){if(!A||!snd)return;var o=A.createOscillator(),k=A.createGain(),t=A.currentTime+(at_||0);o.type=ty||'sine';o.frequency.value=f;k.gain.setValueAtTime(0,t);k.gain.linearRampToValueAtTime(v,t+.006);k.gain.exponentialRampToValueAtTime(.0005,t+d);o.connect(k);k.connect(A.destination);o.start(t);o.stop(t+d+.02)}
function bell(ok){if(ok){tone(1046.5,.5,.16);tone(1568,.7,.14,'sine',.09)}else{tone(150,.22,.20,'triangle');tone(104,.28,.18,'triangle',.05)}}
function swish(k){tone(300+60*(k%4),.10,.05,'triangle')}function ping(){tone(1760,.14,.05);tone(2349,.18,.045,'sine',.07)}
$('snd').addEventListener('click',function(){setSound(!snd);cv.focus({preventScroll:true})});$('go').addEventListener('click',function(){begin(true)});$('mute').addEventListener('click',function(){begin(false)});$('again').addEventListener('click',function(){begin(snd)});
$('share').addEventListener('click',function(){var u='https://happyhuman.info/attention-span-test',x=X.stext.replace('{n}',S.n).replace('{s}',S.data[4]||0)+'\n'+['📱','👀','🪟','🔴','🌧️'].map(function(e,i){return e+(S.pts[i]?'✅':'❌')}).join(' ')+'\n',b=$('share');function copy(){try{navigator.clipboard.writeText(x+u).then(function(){b.textContent=X.copied},function(){b.textContent=u})}catch(e){b.textContent=u}}if(navigator.share)navigator.share({title:document.title,text:x,url:u}).catch(function(e){if(!e||e.name!='AbortError')copy()});else copy()});
document.addEventListener('visibilitychange',function(){if(document.hidden){rain.broke();if(A)A.suspend()}else{prev=performance.now()/1000;if(A&&snd)A.resume();if(S.phase!='idle')wake(1)}});
var rz=0;window.addEventListener('resize',function(){clearTimeout(rz);rz=setTimeout(function(){var w=W,h=H;size();if(Math.abs(W-w)<3&&Math.abs(H-h)<3)return;if(S.lv==1&&cur==crowd&&S.phase!='after')crowd.make(W>640?64:42);if(cur==house)house.make();rain.make()},140)});
size();cur=rain;requestAnimationFrame(loop);
window.hhTest={S:S,LV:LV,play:play,open:open_,T:function(x){if(cur==rain)rain.T=x;else if(cur==dot)dot.T=x},left:function(x){left=x},focus:function(){return focus}};
})();
