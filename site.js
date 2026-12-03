// Hero trace: a physiologically shaped respiration and ECG, scrolling in real time,
// and the publications filter.
(function(){
  var tr=document.getElementById('trace');
  if(tr){
    // Respiration: 16 breaths/min (3.75 s), inspiration:expiration = 1:3.
    var RR=16, T=60/RR, Ti=T/4, Te=T-Ti;
    var vol=function(t){var s=((t%T)+T)%T;
      if(s<Ti) return (1-Math.cos(Math.PI*s/Ti))/2;
      var u=(s-Ti)/Te; return (1-u)*(1-u)*(1-u)*(1+3*u);};  // smooth peak, passive decay
    // ECG with respiratory sinus arrhythmia: heart rate rises on inspiration and
    // falls on expiration. 4 beats per breath (mean 64 bpm).
    var BEATS=4, A=0.12, N=600, dt=T/N, meanV=0;
    for(var i=0;i<N;i++) meanV+=vol(i*dt)/N;
    var phase=[0], acc=0;
    for(i=0;i<N;i++){acc+=1+2*A*(vol(i*dt+0.25)-meanV);phase.push(acc);}
    var beatsInBreath=[];
    for(var b=0;b<BEATS;b++){var target=b/BEATS*acc,j=0;while(phase[j+1]<target)j++;
      beatsInBreath.push((j+(target-phase[j])/(phase[j+1]-phase[j]))*dt);}
    var g=function(t,c,w){return Math.exp(-((t-c)*(t-c))/(2*w*w));};
    var beat=function(t){return .12*g(t,-.18,.025)-.12*g(t,-.03,.01)+g(t,0,.011)-.25*g(t,.03,.012)+.3*g(t,.24,.045);};
    var ecg=function(t){var n=Math.floor(t/T),y=0;
      for(var k=n-1;k<=n+1;k++)for(var q=0;q<BEATS;q++){var c=k*T+beatsInBreath[q];if(Math.abs(t-c)<.5)y+=beat(t-c);}
      return y;};
    var WIN=4*T; // 15 s visible
    var draw=function(){
      var W=tr.clientWidth,H=tr.clientHeight,pps=W/WIN,a='',e='',x,t;
      for(t=0;t<=2*WIN;t+=0.004){x=(t*pps).toFixed(1);
        a+=(t?'L':'M')+x+','+(H*.52-vol(t)*H*.36).toFixed(1);
        e+=(t?'L':'M')+x+','+(H*.86-ecg(t)*H*.26).toFixed(1);}
      tr.innerHTML='<svg viewBox="0 0 '+W+' '+H+'" preserveAspectRatio="none"><style>@keyframes slide{to{transform:translateX(-'+W+'px)}}@media (prefers-reduced-motion:no-preference){.trace g{animation:slide '+WIN+'s linear infinite}}</style><g><path d="'+a+'" stroke="#8fc4ff" stroke-width="2.5" opacity=".9"/><path d="'+e+'" stroke="#4d8fe8" stroke-width="1.8"/></g></svg>'
        ;
    };
    var traceObserver=new ResizeObserver(draw);traceObserver.observe(tr);
  }
  var tabs=document.querySelectorAll('.tabs button');
  tabs.forEach(function(btn){btn.addEventListener('click',function(){
    var f=btn.dataset.f;
    tabs.forEach(function(b){b.setAttribute('aria-pressed',b===btn?'true':'false')});
    document.querySelectorAll('.pubsec').forEach(function(s){s.hidden=!(f==='all'||s.dataset.k===f)});
  })});
})();
