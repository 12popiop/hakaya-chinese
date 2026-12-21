/* Illustrated settings for the advanced reader. */
(() => {
  const scenes = window.HK_SCENES ||= {};
  const colors = [
    ['#10274b','#ed9572','#394773','#142444','#ffcd7c'],
    ['#27435d','#f4bb83','#5d7a83','#203754','#f7e1a9'],
    ['#493565','#ec8c7f','#78517a','#302852','#ffe490'],
    ['#0e3e50','#96d6bb','#288289','#113844','#f8d89c'],
    ['#692d45','#ffb874','#b45849','#522632','#fff2b6'],
    ['#163869','#80bfdb','#366191','#102f56','#ffc15d']
  ];
  function picture(s,uid) {
    const n=s.num,k=s.place;
    const [top,base,far,ink,light]=colors[(n+Math.floor(n/16))%colors.length];
    let seed=731+n*443;
    const random=m=>{seed=(1664525*seed+1013904223)>>>0;return Math.floor(seed/4294967296*m)};
    const path=(d,c)=>'<path fill="'+c+'" d="'+d+'"/>';
    const circle=(x,y,r,c)=>'<circle cx="'+x+'" cy="'+y+'" r="'+r+'" fill="'+c+'"/>';
    const rect=(x,y,w,h,c)=>'<rect x="'+x+'" y="'+y+'" width="'+w+'" height="'+h+'" fill="'+c+'"/>';
    const group=(x,y,scale,t)=>'<g transform="translate('+x+' '+y+') scale('+scale+')">'+t+'</g>';
    const many=(m,f)=>Array.from({length:m},(_,i)=>f(i)).join('');
    const sunX=n%2?90+random(65):245+random(80);
    const sunY=45+random(50);
    let art='<defs><linearGradient id="'+uid+'" x2="0" y2="1"><stop stop-color="'+top+'"/><stop offset="1" stop-color="'+base+'"/></linearGradient></defs>';
    art+=rect(0,0,400,220,'url(#'+uid+')')+many(31,()=>circle(random(400),random(90),random(2)+.45,'#fff8'))+circle(sunX,sunY,42,'#fff2')+circle(sunX,sunY,29,light);
    art+=many(5,i=>{const x=i*98-76,y=76+random(60);return path('M'+x+' 170l95 '+(y-170)+' 107 '+(170-y)+'Z',far)+path('M'+(x+95)+' '+y+'l-25 21 17 -6 9 4 9 -6 18 6Z','#ffffff52')});
    const trees=(x,y,c)=>group(x,y,.45+random(70)/100,path('M-18 0L-8 -19H-15L-4 -36H-10L0 -56L11 -36H5L16 -19H9L20 0Z',c));
    const town=(x,y)=>{const h=16+random(57);return rect(x,y-h,27,h,ink)+many(4,i=>rect(x+5+11*(i%2),y-h+5+Math.floor(i/2)*8,5,4,random(2)?light:far))};
    const aquatic=[0,5,7,11,13].includes(k);
    if([2,8,10,14].includes(k))art+=many(16,i=>town(i*26,165));
    else if(k!==4)art+=many(22,()=>trees(random(400),155+random(15),ink));
    art+=path('M0 147Q90 170 200 150T400 160V220H0Z',ink);
    if(aquatic)art+=rect(0,165,400,55,far)+many(38,()=>rect(random(400),168+random(50),7+random(33),1.6,'#ffffff49'));
    const house=rect(-50,-41,100,41,ink)+path('M-68 -36Q-40 -38 0 -70Q38 -37 68 -36L52 -29H-52Z',ink)+rect(-10,-27,20,27,light)+many(4,i=>rect(-42+17*i+(i>1?22:0),-25,11,14,light));
    const forms=[
      path('M-19 0L-9 -81H9L20 0Z',light)+rect(-16,-86,32,8,ink)+rect(-10,-104,20,18,light)+path('M-19 -104L0 -122L19 -104Z',ink)+path('M0 -97L-172 -125V-72Z','#fff6')+rect(-13,-62,26,12,'#bd4831'),
      rect(-84,-39,185,38,light)+many(8,i=>rect(i*22-78,-34,14,15,ink))+rect(-84,-13,185,6,top)+rect(-250,-2,500,5,ink)+many(6,i=>circle(i*32-73,3,6,ink)),
      rect(-75,-18,150,18,ink)+path('M0 -15L-24 -104L-12 -104L8 -15Z',ink)+circle(-25,-93,29,light)+circle(-20,-102,30,far),
      house+trees(-71,2,ink)+trees(69,2,ink),
      path('M-105 0L-52 -56L0 -33L42 -82L85 0Z',ink)+path('M-44 0L-5 -50L38 0Z',light)+path('M-14 0L-5 -32L8 0Z',top),
      path('M-89 -10Q-25 -2 81 -11L62 8H-62Z',ink)+path('M-3 -15V-111Q-49 -62 -57 -15Z',light)+path('M4 -90L45 -16H4Z',base),
      house+path('M-64 -37L0 -72L62 -37L27 -43L0 -60L-28 -43Z','#f6ffff')+rect(23,-78,10,31,ink),
      house+rect(-75,-3,149,7,ink)+rect(-49,1,5,22,ink)+rect(45,1,5,22,ink)+many(5,i=>rect(-40+i*5,-23,3,12,top)),
      rect(-56,-63,112,63,ink)+rect(-62,-61,124,19,light)+many(6,i=>rect(-62+21*i,-61,10,19,'#db4931'))+rect(-47,-32,93,21,base),
      house+rect(-4,-84,8,23,ink)+circle(0,-55,9,light)+path('M-1 -62V-54H6V-56H1V-62Z',top),
      path('M-83 -65L0 -99L83 -65Z',ink)+rect(-76,-66,152,9,light)+many(6,i=>rect(-68+i*25,-57,11,53,ink))+rect(-86,-8,172,10,ink),
      house+path('M-37 -33H37V0H-37Z',light)+path('M-37 -33Q-29 -7 -8 0H-37ZM37 -33Q29 -7 8 0H37Z','#a62732'),
      path('M-47 -32A47 47 0 0 1 47 -32V0H-47Z',ink)+path('M-7 -55L53 -107L64 -93L4 -39Z',light)+rect(-54,-34,108,6,base),
      rect(-76,-9,160,9,ink)+many(5,i=>rect(i*33-66,-23,7,48,ink))+path('M-46 -9L-40 -105L48 -105V-99H-33L-20 -9Z',ink)+rect(40,-99,2,47,ink)+rect(26,-53,30,24,light),
      group(-35,0,1.2,house)+group(56,4,.88,house),
      house+many(5,i=>rect(-95+i*9,-127+random(35),4,124,ink))+many(9,i=>path('M-78 '+(-100+i*10)+'q18 -18 34 -14q-13 16 -34 14Z',ink))
    ];
    const x=n%2?264:137;
    art+=group(x,anchorY(),.84+random(22)/100,forms[k]);
    function anchorY(){return k===5?179:161}
    art+=many(3,i=>group(110+i*19+random(13),28+random(30),.65+random(45)/100,path('M-9 0Q-4 -1 0 4Q5 -1 11 0Q4 1 0 8Q-5 1 -9 0Z',ink)));
    art+=path('M0 190Q72 171 151 212L198 220H0ZM400 186Q320 190 257 220H400Z',ink);
    if(k===6)art+=many(52,()=>circle(random(400),random(209),1.3,'#fff9'));
    if([8,9,11,15].includes(k))art+=many(5,i=>rect(i*82+25,0,1,22+4*i,ink)+circle(i*82+25,30+4*i,10,'#e35137')+circle(i*82+25,30+4*i,6,light));
    return art;
  }
  for(const s of window.STORIES)if(/^reader-[67]-/.test(s.id))scenes[s.id]=uid=>picture(s,uid);
  window.STORIES.sort((a,b)=>Number(a.lvl[3])-Number(b.lvl[3]));
})();
