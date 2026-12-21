// 합류 시뮬레이션 엔진: 화면 그리기와 분리돼 있어 페이지와 테스트에서 같이 씀
var ZipK={W:1000,H:330,GX:640,MY:145,RY:195,LEN:24,GAP:9};
function zipRng(a){return function(){a|=0;a=a+0x6D2B79F5|0;var t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296;};}
function ZipSim(o){
 var GX=ZipK.GX,MY=ZipK.MY,RY=ZipK.RY,LEN=ZipK.LEN,GAP=ZipK.GAP;
 var MC=['#f2f4f6','#cfd6dc','#b6c3cf','#e4e0d8','#9fb0bf'],RC=['#f29e4c','#e8833a','#f6b26b'];
 var rnd=zipRng(o.seed||7);
 var S={o:o,cars:[[],[],[]],token:0,hist:[],disp:['off','off'],t:0,passed:[],pending:[0,0],n:[0,0],
  timer:[0.2,o.rate[1]>5?3:0.5],cut:0};
 function near(l){var h=S.cars[l][0];return !!h&&GX-h.x<140;}
 function turn(l){return S.token===l||!near(1-l);}
 S.near=near;S.turn=turn;
 function exitLim(){var e=S.cars[2],x=e[e.length-1];return x?x.x-LEN-GAP:1e9;}
 function permits(){
  var ok=exitLim()>=GX+1;
  if(o.policy==='zip')return[ok&&turn(0),ok&&turn(1)];
  if(o.policy==='free')return[ok,ok&&!(S.cars[0][0]&&GX-S.cars[0][0].x<60)];
  return[ok,false];
 }
 function move(c,lim,vm,dt){
  var tv=Math.max(0,Math.min(vm,(lim-c.x-0.5)*1.8));
  c.v=c.v<tv?Math.min(tv,c.v+(o.accel||55)*dt):Math.max(tv,c.v-260*dt);
  c.x=Math.min(c.x+c.v*dt,lim);
 }
 function insertMain(c){
  var a=S.cars[0],i=0;while(i<a.length&&a[i].x>=c.x)i++;a.splice(i,0,c);
 }
 S.step=function(dt){
  S.t+=dt;
  for(var l=0;l<2;l++){
   if(!o.rate[l])continue;
   S.timer[l]-=dt;
   if(S.timer[l]<=0){S.pending[l]++;S.timer[l]+=o.rate[l]*(0.6+0.8*rnd());}
   var a=S.cars[l],last=a[a.length-1];
   if(S.pending[l]>0&&(!last||last.x-LEN-GAP>=-4)){
    var k=S.n[l]++;S.pending[l]--;
    a.push({x:-4,v:o.vmax*0.5,y:l?RY:MY,vy:0,from:l,
     col:(l?RC:MC)[(k*7+3)%(l?3:5)],
     xm:GX-90-((k*37)%17)/16*380});
   }
  }
  var pm=permits(),now=o.policy==='now';
  var main=S.cars[0],mer=S.cars[1],i,c,lim;
  // 지금 방식: 합류차선 차는 끼어들 지점(xm) 70px 앞부터 빈틈을 찾아 달리면서 끼어듦. 그 바로 뒤 본선 차는 양보함
  var yl={};
  if(now)for(i=0;i<mer.length;i++){
   c=mer[i];if(!(c.x>=c.xm-70))continue;
   // 옆에 나란히 있어 멈출 수 없는 차는 그냥 보내고, 그 뒤에서 아직 멈출 수 있는 첫 차가 양보함
   var v=c.x-LEN-26;
   for(var j=0;j<main.length;j++)if(main[j].x<v+2){
    if(c.x-main[j].x<120)yl[j]=yl[j]===undefined?v:Math.min(yl[j],v);
    break;
   }
  }
  for(i=0;i<main.length;i++){
   c=main[i];
   if(i===0)lim=pm[0]?exitLim():GX;else lim=main[i-1].x-LEN-GAP;
   if(yl[i]!==undefined&&yl[i]>c.x-2)lim=Math.min(lim,yl[i]);
   move(c,lim,o.vmax,dt);
  }
  for(i=0;i<mer.length;i++){
   c=mer[i];
   if(i===0)lim=now?GX:(pm[1]?exitLim():GX);else lim=mer[i-1].x-LEN-GAP;
   var vm=o.vmax;
   if(now){
    // 끼어들 틈을 찾는 차는 멈추지 않고 옆 본선 차보다 조금 빠르게 굴러가며 틈을 봄. 차로 끝(GX)에서만 멈춤
    lim=Math.min(lim,GX);
    if(c.x>=c.xm-70){var sd=null;for(var j3=0;j3<main.length;j3++){if(main[j3].x>=c.x)sd=main[j3];else break;}
     vm=Math.min(o.vmax,Math.max(16,(sd?sd.v:o.vmax)+10));}
   }
   move(c,lim,vm,dt);
  }
  if(now){
   for(i=mer.length-1;i>=0;i--){
    c=mer[i];if(!(c.x>=c.xm-70))continue;
    var ahead=null,behind=null;
    for(var j2=0;j2<main.length;j2++){if(main[j2].x>=c.x)ahead=main[j2];else{behind=main[j2];break;}}
    if(!ahead){var ex=S.cars[2];ahead=ex[ex.length-1]||null;}
    // 앞차·뒤차 모두와 넉넉한 간격이 있을 때만 끼어듦
    if((!ahead||ahead.x-LEN-14>=c.x)&&(!behind||c.x-LEN-22>=behind.x)){
     mer.splice(i,1);c.cut=true;insertMain(c);S.cut++;
    }
   }
  }
  for(var l2=0;l2<2;l2++){
   var a2=S.cars[l2];
   if(a2[0]&&a2[0].x>GX){
    c=a2.shift();S.cars[2].push(c);S.token=1-l2;S.hist.push(c.from);if(S.hist.length>14)S.hist.shift();S.passed.push(S.t);
   }
  }
  var e=S.cars[2];
  for(i=0;i<e.length;i++)move(e[i],i?e[i-1].x-LEN-GAP:1e9,o.exitV,dt);
  while(e[0]&&e[0].x>ZipK.W+60)e.shift();
  while(S.passed.length&&S.passed[0]<S.t-60)S.passed.shift();
  for(var q=0;q<3;q++)for(i=0;i<S.cars[q].length;i++){
   c=S.cars[q][i];
   if(q===2&&c.from===1&&!c.cut){
    // 끝에서 합류하는 차는 테이퍼를 따라 천천히 옆으로 옮김: 뒷부분이 합류 지점을 지난 뒤에야 본선에 걸침
    var f=Math.max(0,Math.min(1,(c.x-GX)/90));f=f*f*(3-2*f);
    var ny=RY+(MY-RY)*f;c.vy=dt?(ny-c.y)/dt:0;c.y=ny;continue;
   }
   var ty=q===1?RY:MY,dy=ty-c.y,st=75*dt;
   var d=Math.max(-st,Math.min(st,dy));c.y+=d;c.vy=dt?d/dt:0;
  }
  S.disp=o.policy==='zip'?[0,1].map(function(l){return near(l)?(turn(l)?'go':'wait'):'off';}):['off','off'];
 };
 // 정체 꼬리: 합류 지점에서 가장 먼 '거의 멈춘' 차까지 거리 (화면 밖 대기차 포함)
 S.queue=function(){
  var tail=GX,l,i,c,back=0;
  for(l=0;l<2;l++)for(i=0;i<S.cars[l].length;i++){c=S.cars[l][i];if(c.v<25&&c.x-LEN<tail)tail=c.x-LEN;}
  for(l=0;l<2;l++)if(S.pending[l])back=Math.max(back,S.pending[l]*(LEN+GAP));
  return GX-tail+back;
 };
 S.flow=function(){var span=Math.min(60,S.t);return span>5?S.passed.length*60/span:0;};
 return S;
}
if(typeof module!=='undefined')module.exports={ZipSim:ZipSim,ZipK:ZipK};
