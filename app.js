const LANG=(()=>{try{return localStorage.getItem('gb.lang')}catch(e){return null}})();
const IS_EN=LANG==='en',LOC=IS_EN?'en-US':'pt-BR';
const PREFERENCES={feedback:true,focus:true};
const ACCESS={ready:false,unlocked:false,setup:false};
const $=s=>document.querySelector(s);
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const uci=m=>m.from+m.to+(m.promotion||'');
const mv=(g,u)=>g.move({from:u.slice(0,2),to:u.slice(2,4),promotion:u[4]});
const VAL={p:1,n:3,b:3,r:5,q:9,k:0};
let feedbackTimer=null;
function appFeedback(message,type='ok',progress=null){
  const el=$('#app-feedback');if(!el||!PREFERENCES.feedback)return;
  clearTimeout(feedbackTimer);
  const icon=$('#app-feedback-icon'),title=$('#app-feedback-title'),detail=$('#app-feedback-detail'),bar=$('#app-feedback-progress'),fill=$('#app-feedback-fill');
  const text=typeof tr==='function'?tr(String(message)):String(message);
  el.hidden=false;el.className='app-feedback '+type;el.setAttribute('aria-busy',type==='busy'?'true':'false');
  icon.textContent=type==='busy'?'↻':type==='bad'?'!':'✓';
  title.textContent=text;detail.textContent=type==='busy'?(IS_EN?'Keep this tab open':'Mantenha esta aba aberta'):type==='bad'?(IS_EN?'Action needs attention':'A ação precisa de atenção'):(IS_EN?'Done':'Concluído');
  if(progress==null){bar.hidden=true}else{bar.hidden=false;fill.style.width=Math.round(Math.max(0,Math.min(1,progress))*100)+'%'}
  if(type!=='busy')feedbackTimer=setTimeout(()=>{el.hidden=true},type==='bad'?2400:1600);
}
function connectLater(){
  ACCESS.unlocked=true;ACCESS.ready=true;
  try{profileSet('gb.local.explore','1')}catch(e){}
  const nav=$('nav');if(nav)nav.hidden=false;
  show('inicio');
  appFeedback(IS_EN?'Local exploration enabled. You can connect later from Profile.':'Exploração local ativada. Você pode conectar depois no Perfil.','ok');
}
function showParrotCreatedPopup(){
  const dialog=$('#parrot-created-dialog');if(!dialog)return;
  if(typeof dialog.showModal==='function'&&!dialog.open)dialog.showModal();
  else dialog.hidden=false;
}
function closeParrotCreatedPopup(){
  const dialog=$('#parrot-created-dialog');if(!dialog)return;
  if(typeof dialog.close==='function'&&dialog.open)dialog.close();
  else dialog.hidden=true;
}
function openParrotList(){
  closeParrotCreatedPopup();
  closeReport();
  show('problemas');
  zView('train');
  setTimeout(()=>{const el=$('#zpack-list');if(el)el.scrollIntoView({behavior:'smooth',block:'start'})},80);
}
function loadPreferences(){
  try{PREFERENCES.feedback=profileGet('gb.pref.feedback')!== '0';PREFERENCES.focus=profileGet('gb.pref.focus')!== '0'}catch(e){}
  const lang=$('#pref-lang'),feedback=$('#pref-feedback'),focus=$('#pref-focus');
  if(lang)lang.value=IS_EN?'en':'pt';
  if(feedback)feedback.value=PREFERENCES.feedback?'1':'0';
  if(focus)focus.value=PREFERENCES.focus?'1':'0';
}
function setPreference(key,value){
  if(!['feedback','focus'].includes(key))return;
  PREFERENCES[key]=Boolean(value);
  try{profileSet('gb.pref.'+key,PREFERENCES[key]?'1':'0')}catch(e){}
  appFeedback(key==='feedback'?(PREFERENCES.feedback?'Feedback em destaque ativado.':'Feedback em destaque desativado.'):(PREFERENCES.focus?'O tabuleiro será focado automaticamente.':'O foco do tabuleiro será mantido.'),'ok');
}
function setPreferenceLang(value){
  setLang(value==='en'?'en':'pt');
}
/* Livro de aberturas: posições das linhas nomeadas em github.com/lichess-org/chess-openings (CC0), guardadas como hashes (FNV-1a) em delta/base36 */
const BOOK_RAW='5kel,e18y,2wby,1gx7,1jfp,1rcf,mht3,f9c3,14hyn,2k3i,res,feeq,3obt,2k4p,3abh,sge,d4sz,17nl0,gmgs,9z6x,1xdp,jfn,8eod,2a3w,izii,kyrk,rzp,gjxs,azvf,9kvb,4wp5,rvpp,vu10,g9oz,2s5m,2t1v,uuak,8lo,123b,leer,44yz,28xg,f4qd,1ai84,9v2y,fftw,j5dd,emfm,62h,5vyh,x5p4,3w4q,ariv,pzjd,363u,tub4,18nh,6xlv,72qd,1t6z,1qa5,3g72,rho,81j1,cbgf,9sz,9s02,79g9,1psbc,7284,14e4,a85t,iedy,5yb3,1rfo,edl3,9ywk,74pm,4xrc,nl3,8d0t,jao7,1aj,9dv1,86li,t74u,waxe,12dcm,50ih,kujq,ethh,grfn,86ke,3nsy,6gju,222l,4fjb,7d97,43ow,axjz,4cw0,3z3g,lbi5,5p8a,8f5j,a8dg,3fjk,k9lm,ck4m,7oiz,8f3w,5nwo,absb,1cnd,ct9h,bb54,3xu5,ecd,6nvu,3gn8,e8mu,dyla,52xj,1qy7g,3216,82vm,divx,5dsr,1smu,6lsr,t3a9,e56l,k0zv,rsit,2ddx,e5n,sht6,hf6w,eg10,8qez,1dfj,4rq,d0ea,5fsc,2kaz,nfsj,iyij,5w41,g50k,qp1,1gb7,ey4,qp3h,ej77,baro,2od2,qxh,f7w1,c1lb,6py0,7cmb,hei4,szjh,2zc0,5fqa,3swd,3czm,8by2,3f69,2bkq,25mq,7w27,16c04,46mc,7j8h,35iy,dbpl,23sw,12j3c,8bsu,5ks8,3vyk,wgn8,3pjq,2o8d,jdp5,h8tv,1rcg,99at,a7oj,1wf7u,10bbm,y2d9,6tm6,5hjl,17eh,5nr,1oh9,e59c,10j0,4nzm,mz8h,f6o,b49w,gnm,eg5l,g0a2,1sbxw,e7he,9566,qgpg,2zi8,kjp,f73,kxpv,hrwf,zff,xab,5vdd,h15w,l44o,6l1c,qkk,oba,6cie,s9cc,5zff,6tbs,p4wz,3xmr,ndsx,l7ye,5jkj,72f,km41,4woe,udu7,iwgu,b75c,ts4v,13u8q,9nbh,30b2,5ei0,xv8w,634h,5xrx,19zu,4yao,asl,1r4,2d5d,5x8x,heg9,nbj7,brm3,jr5k,3gyh,lqky,jkw9,7458,1t4t,f26b,f7bp,9fv4,adwu,5phw,8g7b,246j,12ri9,2v16,4ose,911r,1735,c8wp,rcc,1ui0,6pwr,lbjk,e0jq,cg5k,4k1z,xyo,9fz0,6ov3,xit,eb6f,ejoy,5hbl,4rqx,b9hl,1jm40,4ewi,fcpl,5ogf,b2fe,ndt6,bz4i,7iwh,1579j,5lq8,zxf,7nsf,qm8,1bbk,10fmh,a124,ldpp,fztu,6eey,fxxl,capi,jg5f,6tnu,facp,3b0m,22e,793p,1chj,nap,55kv,3hwa,643b,6mvt,7uam,2a6t,otiq,sdq,iodq,f64s,u05o,1kygl,kyov,jtu,jja9,6y1p,p5ve,pztk,1bqn,12grp,ni5h,p4l0,10s03,3b5j,x6v,8mnw,7r6g,4wi6,4wfw,tqi2,14qu,1cnp,1i67u,5egk,7vsm,2fhj,1oq9,3ufl,1nif,3628,1qle,x51v,6l85,1d2se,605i,1nx2,3tnn,24q,ygng,5cph,44lf,7gk,b90l,28yh,hyrb,zgv,68qp,8usp,33sv,2ls5,siqu,c5pd,6l9c,ie0s,nuis,zpd0,oh1w,nfv6,5lzk,2ssi,5h2c,5aef,cxuo,2ua2,12le1,2qu7,2rpe,4nwz,95f,9hox,daak,1sgh,eg3k,fy1b,4ig4,7nz3,jj4o,7bvw,a039,1na7,oi9l,7a04,35sd,1j1x,1oaj,7oc,5qmp,4mpu,4tri,3gnt,3mzo,175x,9sq,73x8,eb2y,8uxk,61du,dh2g,6tqe,x1l1,5ijj,hzfs,3ylb,3kbw,4nqh,xvl7,a819,53n0,txg,bqju,8167,9pf0,4vgb,4vi7,2t11,1am9h,1zv1,76mh,ifen,2yj7,8xog,deef,8ul2,qqjj,lpvh,9ot3,d7d6,oyty,961x,9kye,ew2,buvw,cvml,3ej4,6vs5,7573,5mpc,aoop,1ucw,cx7,fjzc,drll,j8b9,1h6ja,1t0oc,c76f,7ce6,d0kj,b10r,2ctv,8mkh,5uui,3678,a96v,e82,xjmm,wa8,cqqb,jqii,vjl,fe8y,7zib,3efw,bhjl,z2,71np,kd0i,2u64,6px0,onef,dkir,1o4yx,73cp,1egj,a7fd,9lbm,c965,3kog,5ivz,3krt,b0gv,3vmr,342,e5qh,7ex7,7dd9,bi5o,vt60,84oa,2d2t,x997,4o3s,5t15,bbt,a815,h0xh,9bm3,j5p2,bzlh,f20,5k14,h67r,bzk4,4dr,a8kd,ay3h,51x3,sqck,jtmf,uiqy,8mpa,hxrj,28wg,4m7t,e1lu,1euh,32l,8h8r,lz5q,17ki,pupu,649q,kmqv,28vg,a1ae,2jie,1777,4jme,mg49,2vf2,kz5o,nmml,1oeq,jxkl,332s,1p1c,ttjg,68od,c8qs,3hja,2z7i,9wz6,3kqn,1obow,v9cm,9y6u,5n09,101e,1a3y,b1gc,z4zx,195o,7h2d,1gb3y,6lcb,b8xt,3702,6bq0,8gj8,txo,65jz,7g1,3j57,3m0t,4wgr,8avs,1gcc,sxjv,xcm,6arw,wkf7,1snd,c8ck,visk,3cj4,h72w,7sc,ghm,3smz,6ly,1dsl,bht7,1126,1asi,5dg0,a3cq,l2uu,6chc,ejel,4yra,howg,6e7a,xf7o,588u,g79a,ffg8,8i61,ajs1,2xd0,6sep,hqdt,2lwu,dp1p,lpi,b17h,6nqk,1hoq,xook,43uo,hn6p,qg2k,5k4p,nbsp,6v44,107wk,dr1o,nld5,6ng8,3gjx,m2my,20fj,3oxh,ids8,70az,eobz,2nwe,dqtn,4e97,30nz,cc9g,wgl,815y,tu0l,pq1m,punb,1qpj,1inz,ct52,7p58,dh3v,9jiu,943g,qse0,bq7z,nrpq,1xip,pk1q,d0l2,bz2w,ld3x,3n3d,7z7z,5p9b,8au0,3615,cdrc,4ict,309,ndym,9xvc,qjb,8rhn,2t3e,5l4i,8u7j,qjkc,9fov,dc6u,2a8s,9tjw,4nj1,a9sg,jx0m,20vy,byq2,8p5x,vwxq,8qw0,6rsm,2cve,wbh,3xrr,aosi,kix,br3h,5xe,404y,10b3e,vw9m,bw8y,ewmo,hqyw,jmo4,1pvw,8wya,50lv,xyhu,12h8s,f72,34ns,83os,8r9g,15tix,9jlg,1m0t,49v9,iu1z,7vah,4nu2,ago5,106xz,1qgp,bzvx,elk0,cn3u,600h,1cnyw,1gwq,5ynj,hcq7,dsod,16w1z,gryr,my6a,bzud,241n,cjul,4pir,asv,396o,49jy,9lou,2n49,87xz,46i3,8bva,fzwe,v2e,2lnx,4yru,101q1,4awj,avui,crv4,4v95,1cwr,9jr4,vqp,e71t,k9d,66c3,235u,14v6,2l6d,3iun,i89b,ayix,20ya,egu8,14ni,16ptw,bs4a,x4qi,77p1,ebgr,3ego,a1f,e61b,p0s,15sca,55xn,b9cc,3amg,dovy,m3wa,9nbt,ea44,m35x,3lat,1706m,767p,7w8y,1b3qc,v27,6noe,fhtn,lnuu,5xzl,olea,21m0,eh78,67ls,3ca8,7p6,jmw,fbdj,uj9w,bcnp,5mk,4k8u,ly4x,g746,uwss,eus,flsu,373s,l9d,8975,26jq,d50n,co2k,108ke,h0gk,4yc4,1jhrq,40pl,3wk5,n1yg,a6jr,e21t,gbz,4zmt,7er9,bzos,2353,12q46,92kw,3022,5408,34p0,j5vq,1rfp,k7pj,gn5a,4zut,79ng,csij,m31t,igex,9yxl,8j92,3jfn,c10v,9bje,zy0w,9g7,970b,5zs,p33h,3fvt,zkl,ew9p,ie7v,7dgz,1fmq,9vog,ets6,6hue,d0om,g7g,13688,1qj9,4vg2,8fh4,bmte,8b3w,n7g,dc6,dvhh,36tn,2qju,4e14,6m9r,co1s,o1v,o59f,p4xy,gt90,7q1w,90dq,60x4,2sqc,evqn,k8am,eyha,3yhb,232d,j1wi,1bsp,35s8,1knx,1l84,78t,6k3m,acq1,5se,60z9,22at,17wz,yix6,6rhc,1zvu,3o4t,5wq3,bggr,976s,564w,7nwg,aavj,7jc6,7c8z,97ag,r9b,ctts,3rni,4g43,2dsz,1f6po,47gl,3sh4,mfzo,diev,ajaq,akeh,fc4x,135oz,fmx5,1kej,1dm7,k0nz,1fix,2ny7,4433,wn7x,4pcm,ghac,5l27,2s5l,ay89,jhyo,2uii,em9p,5bfo,wlar,kpxh,3nr,d58y,5lqd,1p1t,rufg,4lj9,7wkc,82jw,8ar0,kvhi,ioy1,6qhv,8cse,9pd6,ie6,g48u,1rrn,261q,18s0r,14mb,hrm,302x,9v2,49fm,6ef9,3oy4,esi,tnd4,hnnd,gyi1,a427,x4hk,im43,nke1,mm69,40y1,x8m0,i78z,51r2,5921,3g9a,44g0,lzn,4x4d,6rnu,aawe,aoc2,gdd9,8iea,9h3o,37m5,h8r7,nfyw,3sm9,25z7,e72z,nojp,3z36,2vb19,1teb,kpdq,5gre,gl29,jqru,4auv,g590,1nrc,38at,i2ov,2rw6,3sat,bvbe,bnyc,9p4u,425t,1e0v,d61l,jhxv,1aj6,2ors,5po1,804t,locz,zuau,9lt0,c841,9ju0,11to,3r9a,9tv8,7bf8,1y1l,5j4v,cqtf,15shs,qml,s32,xk3q,ascz,bh0g,kshd,1ctzx,4jcf,ki1,f6sp,xpv5,7666,ale2,10br,6bho,28cr,ctt1,9ykw,7lvw,5pu5,8fjn,3d96,spdj,4dcg,6zs0,fa4o,eri6,aj8k,8urd,jys9,7xc7,1yue,86bt,7bs4,8sht,ekxz,been,p3o,bsvo,g83t,98xv,7nkb,7jgl,zjx,15vx,52e8,28g,aaue,9jb6,1sfh,47d,g5lz,fem2,ag7q,a450,ogbv,2o42,ah9w,5kmx,1eae,2iov,2zsn,45rg,35kz,fq55,888y,62lo,25yz,bmbj,5aeg,24gw,26mu,6uz5,8lft,8hcx,c3s6,6r4,86pr,5amb,f8ge,loyn,j8iy,3y5q,qdvi,4i92,3j9m,ync,jkd1,ac1,29j3,afii,3n5b,9crn,a2ys,16q25,1qzy,2w7g,ieof,1a6gx,5bj6,f5j0,4zpy,2e1s,gucq,1qp1,czo0,d6x1,as4a,6kdm,3o2t,qwg1,514a,6mf,u3jv,49qt,okwm,28ep,3zzq,m5a2,4mde,3izo,argh,ivk7,ahxb,4je5,l1m5,tlw,1bkr,7omi,msj2,c2wt,kx0k,64vo,6yhb,vj4,3kpz,1a7y,8dhi,ektn,13tf,6onh,1bmz,brz0,g9x7,3qi,4hz6,65gu,44i2,6e51,4rbz,kx3a,1nqu,10h,b3k3,1yjf,flpf,d3v3,797b,3y5u,6izw,15eu6,7f2t,1bzu1,3bfm,iy48,3qny,8g8p,4zcv,rhr3,nt02,256j,trqn,1sbb,19fo,xaoq,13xa1,gpii,hgzs,egm3,bdge,aj05,6ilq,86h0,3guu,oke,3r0h,c9nj,2ej1,14s7,os0m,1e48,2e5g,42q1,jipf,45is,2nsi,zbf8,jntk,xcz,8let,lsz6,5sp4,3i0y,7nd5,7eu9,5qni,b4pq,4jqi,dcbw,2swx,4dj6,effw,1mww,d3hc,shh,ge06,3ofn,adz8,hav4,6my,dw89,224z,pbpw,aavr,2f20,j91,2md5,gj29,anyh,6bz3,5odd,234z,112i,c3tu,c6r,47t8,2roo,4vcd,3f1,1jgd,d6k,4rjv,16xkr,120j1,54vt,xell,cink,3bvn,93ul,iy31,6omw,s78g,1t31p,uky1,mckh,5zmc,12bh5,g8ze,j1sv,2xt0,5jub,jdo,91ix,8kpr,kizh,6vkp,n7hf,1z25,10u7f,3j6r,3x2a,dvm7,qfdt,bo7m,8uzb,1j4r,659u,dcty,kpz,6lz8,75u8,3amt,5jwl,5eql,aann,4tgo,t5a3,cgii,bsun,2w1c,8066,3apu,2s04,55ub,m4cv,108ry,advk,198pp,u0v,7wjg,a8ib,o9ss,qndl,8plr,58ac,dao8,77np,pzh6,2na1,3c2k,7o1k,p69d,nsi5,vz70,2hyi,5tfk,odut,160wt,1i4f,7eqh,581i,byjy,15mhp,a6xz,6iej,o0a,fjeg,ipt,ljum,cz8p,17pt,31xq,nny1,2jtt,un83,dvpb,hrjr,90qm,jnwz,de8e,3qb7,2w7q,g8aq,c5au,qqb,6zrr,1zuq,1306l,2a5b,aiap,z9t,qgr6,6vgr,3gt3,3fhp,dwdz,b3g6,6gd8,7nis,41wd,8spt,22ep,77ca,gv8y,csfp,3c94,11tom,ian1,ie4,hymv,hj1i,baed,1apd,1fbpq,8l9t,24mq6,4okx,9o11,lkaq,havq,3v3f,2otg,7yj0,1i3u,3nym,52td,6jpt,gduu,cgah,9m5x,7yy6,w488,dpu1,4h5k,iyhl,r4yu,lax9,4c70,q240,bgyy,1cc5,37tk,ay2p,83tm,gn3c,3ohm,er2b,4odq,1ccqt,36tt,2s0r,58i6,5pm4,276c,13pq,4jve,i5g,drg4,3sjp,9ckc,u1kx,bapu,11wu,a06y,b2l4,il6c,2092,cz0a,aavv,2gi0,2hls,oi5p,3w6b,9qad,1rf4c,3rio,5uod,621g,hchr,dkdc,t0zc,d53z,2g2a,o4y7,9htf,1w96,9fcp,24n0r,a36,dfxh,133z,10i7,4yoq,a44,97eq,5dh6,24e7,dv6,48zy,v1g,8gsa,2f48,dxmx,34ao,fw9a,8lvg,kgpd,92ca,g480,dlef,73ri,o7ul,6hww,6s6x,u20y,kkeu,mecy,gtwm,9oow,awob,1373j,4nvz,7iae,7w0w,in0o,2zw8,32my,3kyl,14831,3hd6,76bp,2yt0,151p,b42p,2107,4t5d,37ep,t68u,350,b6xz,l10z,glw9,10ljw,zhxy,s5d2,3sky,11u3r,78rz,3fx5,9ek1,oaqp,qpg,g9wu,v8f,4sus,1fxk,7gba,5wmj,qgef,2sjp,1qq3,p2pm,8xmg,a98t,67u2,2ujc,7goc,8ptr,8h0m,6tsg,6iv8,h4wi,nmt,pna1,ektc,86um,zb6a,15yu,1iar6,qjep,8m2a,7lkl,96p,b5oj,oxu9,1448x,33b7,pwe3,2c8p,37nx,xlf8,88ql,3w4e,hxly,4bzs,kk9u,2tic,gsq8,kq9e,g2fg,l56k,n456,b6lb,2ven,7fkt,fer4,mkzu,cn9n,37n7,12s7p,1w96,qlbk,9luu,37sb,2tgd,725,g4kn,xd55,gr4h,5b7p,wgn,3iib,1cs6,2bv,eqvm,4i5y,p1q,cwml,7nnr,potv,3yc9,1j91,dytm,76xe,vwxb,6tnx,2mem,82a5,2ulc,iq4h,6e72,guh7,3gle,2rq0,735f,dag7,d9tl,566c,y20f,lc50,uq1r,1knn,gr2o,2owd,lbmo,32wa,z955,13ju,m7io,hovg,2uey,b1q2,1kj0,n47d,xri,ent8,7n2,cl1n,7pt5,1t8k,31ih,5vpq,76dw,c1z,3lzx,5l74,77qi,x8eb,4s6j,ajiq,1upn,bvok,4fyw,32se,3dp1,dry6,7yyd,1n89r,lhty,ughf,c0cq,24jk,2oyr,aoe4,ol3,434k,13na,bao3,3z16,58n2,oou0,2w8i,eb6t,8x0,9xi9,erre,fo4v,96d7,7zvi,d34p,2lp6,9zjc,6mzr,1g8n,36sf,26g0,10yf,6ap2,f91i,dufj,we8o,y4d4,ccu4,7aib,b64k,3fgm,eg11,echp,f0le,ibo,gqhf,deaw,4lrh,5vsb,93u,rkxe,3cie,ekwr,i5rx,5ts6,2fzm,3038,2e9q,bywq,fy23,13c1b,daly,43e1,fzko,37pk,e9yx,xns9,4e4,3vfy,130y,30uc,3okb,68gk,2cg2,djr8,dsw1,2a27,jgr8,c35c,5dgj,qf3d,8de,9q8f,2p5q,5dcb,6h4d,9v3x,fnrf,5ewd,h761,kkc6,1bdx,lsy8,lk00,647l,7wjp,hpib,3dte,9ekp,1g6aq,pfbf,6auo,4255,x5xo,cbqv,2o6c,10dmi,75m6,32b5,17rw,aeab,sis0,310k,i9nt,9el6,3ju6,1bw2,15m,6cfs,9nfj,9aut,2epo,3h4m,97kv,bw4r,v9,2fry,59f8,c6ov,1u0j,76sj,3mij,9ubc,9hwd,6qh4,ehc1,spka,2sl0,jnun,cysh,bzkk,eo5d,qc6v,83sy,96mq,4bfa,tjnq,qerv,umm,ephe,72no,a64x,fcum,7c1h,ctcd,ep2t,19oj,2tqr,osfm,jyd4,wkt,cdny,1ydi,50a1,uth,krtb,e1ap,4w9x,bwtj,9rn2,5e2,7zy2,jlec,ypxm,kn2r,7bod,dhp,w7vx,ix44,h794,36n5,2frx,2olg,4x31,45h,144fr,c7ez,7fau,fpq2,7ax8,3jeo,k30f,f9dm,61e3,213p,25zd,6j1q,536i,l00j,d5um,2216,7iwf,26f6,9azj,80za,hi5p,3eh8,iaqv,os0p,erbl,shel,do5p,8fp2,3kc9,9u9,2axx,kr8m,qz2a,98fw,267l,pbns,oj3i,prfq,fwvo,hmq4,a4hr,kiij,747x,9zbn,14pu,f79o,6aek,gxs0,z14m,25uw,fr44,5og2,efph,vgn5,ifpi,38w8,1blg,y68,1m6b,ytr,kzxz,4gxs,wke,k157,15wxv,6sig,h1c4,74oh,3zv9,bukp,a0xb,w20n,bzha,26se,donl,3stz,9tja,hy40,1u8st,hgc7,5kw,vmqz,73zy,mkm0,c5lk,1x4d,bqwe,17ei,2oy7,641,7sye,1ex2,3px2,18hat,tyi1,l2kh,hk5,6frl,s2,5wf,83eg,1gow,7c75,2e4,eplt,86sf,d8e0,wk1y,8quj,eb22,9and,105wq,3684,1g36,52cw,viw,5z58,1zab,ao7u,9t96,nrsc,4z3r,zlz4,3j9,1jhq,9dyo,irw5,dbva,8f44,11rcg,h4wl,65rd,f7yt,5rfv,3xyj,5srf,2s7n,6ld5,3xfq,5995,b3qg,ka4,ah2q,1ptz,135ko,o7j,hwj3,s44g,869r,k6x,1nc8,8nnt,715,pav,9rmg,87ka,udhj,198f1,3ipd,1mkx,9j5e,glos,nndr,fryc,in3d,cjlj,uli5,7au9,1x0z,cd5a,4xz5,1bog,327n,36q,4ck9,a8ky,4agt,lsq6,u2w,5w1d,dld,te1o,8jos,awk7,f3ee,75le,42hh,53ho,3ktw,kukk,feoa,bytu,8nv5,9qv1,rpk8,pzy,wg83,mntq,virc,g7jp,ib2,eqst,2pcj,2x0v,f1y8,2wdb,3hi6,35io,6x3y,3y6w,vm1d,dgc,4fji,9v12,1nftg,toei,anul,k0bj,5z7,ss9a,fess,spln,u0jh,3mw9,35y1,9ss5,1zkm,19ms5,7jdt,gct3,7p8x,q53q,a6d5,144tq,d7ye,8l7j,4uv2,luk8,6tfo,ut3y,9bvq,3rf2,i98,7quy,23cu,iibu,8qs3,eb7w,4m7j,zxof,ecvi,80sh,71pe,7vam,439x,9iy,6age,y4uk,uj87,45v0,3tbf,3lfy,10vub,106s3,enb1,3s04,frgt,21ps,bf1a,cyw6,4k8p,fcce,6u8c,4070,lk3g,g194,9vbt,15go,drl,byea,dx0p,18vj3,234j,qbd1,8m7k,1d7l,6gno,3fcb,6oeq,rs4,oz9,e4pi,4amk,v23n,4wnp,6xs8,52e3,101a,9qkl,1pfv,56uq,gmts,t0cd,1563p,xk9,5ux,bvd1,e4m,6gq5,1gfw3,ativ,d1b4,1o1m,6e1f,327h,9nl,isp,ks3n,n82,it52,2cxv,3pnx,b30q,232t,40ww,163d,nhgn,81ht,4mf,d8kz,x6jf,7dx5,eli1,z9hc,a2w4,36a1,1rf95,1779,abdp,ihwn,83v4,63ch,pvg3,gbpu,7pif,ao3g,bpep,6hzm,bl69,1nne,j8px,wz70,d6o4,4pp1,uo5,2t90,1445,55fz,4bpi,ez7k,i80s,7jub,f811,vzpi,1t9g,jdzn,zar,1hh1c,19l9,12btt,ash,496c,5mgm,a3j0,2vrn,bdu1,1qka,4hrw,b2d1,zazl,5o74,3twy,3zo7,dqmb,ny2d,4xzi,179g5,4jf2,am4f,cv3u,wvay,wtc0,19rs,9c35,3pxx,ki5,1x4k,i5fx,30l,jj4,18smu,4jyo,a67p,1vc1,bz4y,sinx,lagq,p490,ci9g,3848,bw3f,102ek,luz4,dhq2,1o4f,fpco,tsmv,2ju,g3u0,p4dc,60df,8oin,oepf,heiq,14v4,i2n5,e6jz,cy3,e15i,oh9s,f0hj,116c,hsvm,2uuu,4i2b,1u58,uq0n,tci4,7drz,hrvr,jzrd,21uj,qaxy,7r5a,pxc0,8gcy,159d,xdxe,dire,3dlm,nkds,1ne8,30or,t6d,uabr,60wk,2pno,a3v9,3tds,9s3w,139iw,jchs,hbf7,h6r9,12i6e,cmnt,193xp,owdo,6qe3,2c6d,9ui0,a138,kxug,rs8,4alj,y0i4,1drj,ng07,4fiq,1ckx,2bk5,13j4,hffs,4z6y,kz4q,2xys,64ef,5e3u,ac5b,5h6c,9iri,7fkc,1fcd,8qkn,ysxl,lavb,5f0r,3efl,b657,3fyu,7gqa,o4bn,oqh,9itj,6k0p,2q15,7wrr,1hj2,7a9,8xx,49b3,1c3y,ic0b,9ifq,cczc,w7up,lr2p,96yw,6vzo,4t8x,72zg,fu25,yq1r,38s7,6msi,4zae,kag7,4vi3,dg60,6pb0,2rpd,12jd,aplb,x3f,inw8,1jqt6,hjrp,1nmf,2zim,l11f,q8ry,813q,7kdo,jotw,1a6fz,1sr3,dydh,bjz2,2zlq,5apd,sbqw,na9u,haa,j4j5,nd,b0t,i1m7,e1pc,8zwr,foyw,2eht,pbui,54f,bvg1,bea,h6qs,9ihi,dpr5,d97z,dcry,2bjm,6sjz,1bh9w,2gjz,nspa,5onb,3pn1,3xyo,hwo2,4uso,cugp,bwsh,asn9,5pat,tcbv,mgmt,1kohf,2zdc,fxi0,12tln,fq6,i8gf,jts9,9djq,64mi,8k8w,dgxw,lbrs,rn6z,6h4q,1k5o,nn8,dujr,fv0x,6ynz,8pq,dkfp,952f,gwv5,4cj6,4ic7,3oyf,1rho,9zfg,ndgi,k1vy,2b0,9tld,lhzs,8eel,sxa3,cszx,96p5,16drh,5mly,3ni,n52r,2hty,136io,5dq,1ieg,1a9jr,1ka,108w,26aq,1aqs,2z9j,btyi,g90,iee,3b0y,kdma,htzq,cs1,9dhw,gm3,833i,667,u32m,5os1,8mbs,4066,2k2i,5oay,8xb,r3h5,1dgs,h0ch,u0du,5ajz,5t3l,k0j,nem,1img,6qn0,3w0l,6c6u,s0m4,9kzz,10pee,e3j,nqb1,hxp8,4vs5,zgos,38px,9c4g,lqcj,j2ps,5t7z,dnnk,mijj,kx5r,bgkq,h0rs,252l,6mhu,1ffj,wfb,2tvh,bhi0,peok,exh5,61o9,fse8,6qax,c8wq,5bz3,1vye,7kof,2jpf,iz1q,1gs9,57e7,a4ma,3mj1,56kw,4ebh,1vuo,xtz,1zqa,30p1,2xik,1raj,ug1b,fphu,p16q,io01,400c,tlpj,1bou,atw,1m5c,dx,kczp,5nkw,l40z,sfkh,4icv,hq3d,ja9f,9rl7,53ag,bt5,1yks,81v8,cj4r,6zk6,c2pd,ewdi,4y86,2q9ff,710l,16vii,a8ir,23ve,985f,4j8,3vn,ilb,ajcl,1p12,abu,wuji,la95,exi2,48ag,74be,67io,4nj3,cyi7,1p54g,2gni,c7sg,238u,2lcw3,cqnn,1q2hn,21gk,ih4h,v16c,3i0x,kskt,dcr,4gqf,66kn,3686,h9h0,47np,10ksw,hv8r,28z,ebv9,3dcd,5k52,76t,3sq5,drit,92rw,jclv,70zr,nkvx,7bsu,n9j9,dl6f,wd1j,15j5k,6av9,7vy1,1cde,1wqo,6hyr,rp2,9549,btt7,k1x,14b1,99np,13ip3,udjs,55hn,41kk,pxlb,nysf,tyb,12j0p,repy,6v34,30sc,z1o,687d,x1v,2pwq,8eqz,atem,1leq,3b00,1nvf,905k,5i2y,h47z,ylh,1npjg,8cej,3s2t,45cl,8thb,fc3z,4xyz,25cw,dg3j,5qrx,w7wh,5ir,g00v,8cko,2oow,1ooc,uzl2,a2ee,41a7,38v0,7sro,b6cx,7as1,huhx,7j55,1gxm,5t7q,2cn9,emp,gq1s,1awa,ax0,61li,8rgi,v2g,5iol,db0w,1m35,294a,tdn4,8hpa,3nmn,cayw,amv,jbi7,6p8j,1gyx,1e9b,4ph,1909y,8xw3,4wt1,5c2h,fvx4,4nx5,80oy,17k0b,2t9h,3qh7,2qap,4v5j,2mbb,d5vo,4708,rltk,30hr,fbph,kbgv,8ifj,d9p6,a4lw,eipm,4w4u,1pzd,cjd5,3b3o,v82h,53jg,8pof,3fys,u99,c2ek,2rou,zhjx,6m44,1nya,9hx,nzh,ab,qa6j,1lc4e,muei,jqj,1lkg,7cqp,vvkn,512o,iwdi,8a9g,eyq,d0f3,hr7e,xcet,39jz,fsr3,pbqw,gftr,b84z,hal,asto,1kr0,7544,2m1m,x7d4,186vk,gus5,4fcx,4ku3,2c5e,2gpz,gzv5,573e,fhz1,2v0o,4z75,zchd,6an,z792,1p2c,w5lt,19mf,j4j4,inx0,b4x9,taxb,7bmg,hm2s,1nxyu,zr0t,udnt,1019t,mst0,5eyy,919j,hfhs,42bj,3gek,n75t,719r,1wsn,gtby,f4s,2ckr,5wh0,7ri6,9v78,4n98,e8g6,colp,1cxl0,lm2c,9n4k,31nk,8lf,mwzj,1lni,92ly,72r4,63ii,9tf,6mwg,3yqx,pwue,4vnk,1r3y,4mdc,ucav,28xj,8sgj,colf,2mwk,j1wq,eqih,amuw,a93e,qcu,dk12,mbr7,2j72,ugzg,6zh3,bvud,yo2,4mvt,8cbl,3g4,czaf,9p5t,175bf,dwyy,2s29,613t,4pb2,14ty7,6bdd,8hbr,1lzv,jjbf,csvj,ppbz,5jp1,npe,2797z,2c44,5rak,5sba,3h,54ac,cqfq,gla0,7z00,2x01,odi,y6xk,10kne,1qz0,1rtx,k5t9,b6cb,f51o,hk16,1apha,s2xj,6l93,cuyv,e36p,s1yy,ydvj,dl5l,eu5a,d41a,3hna,81vv,2q19,urtp,a8vo,f5eb,3mow,9je6,hecc,em3n,771r,8ba8,7xk4,53i5,mrja,okb,66ay,8fxx,12vsp,8tcm,f35t,1210g,gnr6,2i9r,a41l,5n2v,2whx,85s8,6f23,hn,3eq9,4ory,8lxa,benl,86p3,5wq8,2dc6,7vn9,ejlu,97i8,cz2j,e9cd,2kj8,c17,3ps6,5f8b,7wxa,hpq,9bxq,g3us,3w2l,7595,2yvd,5k1d,5xg1,476e,hn13,ai5h,3fs6,7cm1,5ult,3l3b,2f7g,kckn,6gsv,nd6,8zep,5y23,m4p8,likw,eoi3,pv1e,g2ic,11ea,2n2m,3s8n,9cmh,3ufb,q2k6,bvjs,76e9,prhc,elur,b7oy,59im,acbq,jmj6,a6kp,169qg,2ney,1nec,6lnh,11u8,27ot,33vn,1kgm,65wf,bb5u,fh7a,2bwj,cd0p,knc8,2hzy,ov3q,m28k,fgb9,fspx,9xpi,bxie,emuw,ljxt,g21i,ow0p,u7p2,538n,84rp,cuju,b1e,5hqi,chlo,2z8p,kb8p,7gw3,2l5s,codg,748b,vp6h,13jy4,9v7h,jk6b,cb4i,wcg,je4j,1woz,swwv,i6js,jsw5,49bs,zcpq,tsl3,7f6h,53ly,1e0h,1gn38,m3p,kffb,b79l,6euz,379a,980r,2m56,hw0v,ksu7,buy,228l,1ugc,908u,ff1t,2hnc,ubse,5qye,6pj1,l8fi,77it,21t,73tp,2767,6avs,49mz,c2x1,2ydj,1cc5,vay0,8thr,hoff,e7o,1au7,7bgu,1jns,aymx,3cvo,lf3m,4yti,8tir,3mo2,bvc3,55x1,gfzu,394c,mfb,1sn6,ein8,39he,c2xd,w0s7,17yr,kppn,3d4i,bxuj,45n8,5sij,293i,g8no,a6gk,b1sp,7dew,cx7h,htgd,p2r,yc3,d6t7,eh5x,1iq8,2yjz,j4kb,uei,dnpr,5ery,cn2w,43jc,85fb,1g5b,3kml,x442,c32d,7g8k,6cqp,6x8p,nug7,38k,gqx9,9pgu,1oer,3stj,48rx,5oad,dxl,5k35,6zmc,3kju,5iyb,26es,1hw,adne,bdco,dedf,16htk,gi80,6z28,2yc3,5gnu,adi,9v73,714n,g4vv,k7wu,358j,l2b7,4dhf,5xdw,7ui8,7az6,98rf,1z81,1zd5,8yr7,3nsj,28ar,5p6f,g1fq,saxk,agbi,vvx,a1eb,726y,g2kr,cojk,ofu,8cdq,20j0,2h3z,6uxm,3chm,kwlr,11er,1i85,8la9,11sz2,262t,5456,4om2,fpy8,hai4,c0s5,xkng,2od,clg7,nvfk,1tlu,7vsy,huuk,3dp1,hhtz,1djn,1to6,agox,adbz,1kqb3,aeme,5x3h,t4ub,8sr5,71nl,uyl,8vu6,9m5,euhb,765k,i5b5,w1,ir6s,ev63,3wt4,2aod,kn6b,18cea,qy8w,e6qb,5x47,1mc7,nca3,9c1e,1gde,14tw,so1r,c486,7wb9,245y,8zpj,157b,604d,ilnb,ulp4,fyk2,a6n7,gcrd,3lj6,5d7i,6mae,ajbo,3gpb,m17u,diwm,n7vj,115pt,o24s,4y6g,a2pt,rstr,7e27,m5hr,al7p,7s6e,7b61,foo0,hnzb,8n2n,4p17,2rzv,e4em,d9h4,a20m,tvh,dgjk,ivkz,123tv,6nnx,10cut,4qei,kgf3,bfik,198e,8ma7,in91,shj,imjg,qa9,h188,523j,f2q0,a4wm,2cfv,7krp,1hr2,b9kz,2b82,2i2t,gwyk,daqd,vbgp,1t2y,8153,4no1,pt43,9zsb,a18z,50tx,7w0,5i,45ex,5r3w,3dfi,14kk,12lfo,opu2,tru,vsss,vnb,gr51,is8s,7pae,8v3,mt1u,2dmb,dm4u,ds1e,8jjt,freq,77vg,4z4i,4ca0,xcgs,5scx,901b,adkm,5mw9,4x7f,1bw2x,1ekmx,1mhlf,11jn,9iwe,15yz,585g,99id,3oth,79fj,7p3p,40j9,uiy,hqyl,7afn,5wo6,ch2t,q988,relr,27xw,3t13,k90t,abgc,3dqi,29pc,8b8a,j64g,1mh8,5jlh,pz7,wsr4,4zmn,13uiv,4gbt,olb,9dwn,7s1f,rtl,sdzo,19xn,4848,6sdd,iti5,93j5,3iiy,nv2q,6q25,kp90,br4,qxao,ryiz,7r71,jv8l,fy9r,hl7u,bixn,9dv3,qre,cdl4,1a0x,m7g9,8mg4,acal,1cq0,ioji,b4jc,bsik,1rvf,b68h,b3pp,l0ig,uemp,8jq3,283p,2nvo,eh7y,ctnc,bumd,7csz,33a5,8n4p,bio7,1coq,42yi,bb4f,10vpz,c4w7,fbqo,fces,7e2,jk2q,b418,3uf5,1wje,9y2l,91sh,88za,58wb,1672c,86nn,ah28,194c,h4k6,c3x0,sau0,x8ws,1hfos,cq7x,6xez,22ai,3m2x,hv8j,erat,j9q7,58hq,77mh,jk6q,1bih,c562,wl0,g7tn,knba,rrxw,90qx,gmwt,2hzr,g60t,79sb,2s38,84mi,gv7y,938,y5hk,gcyg,14kuq,fpqh,r7jd,fk4y,hf6v,g3i,1rii,9wth,isdz,hrju,ih8k,7jf9,38dm,6lt5,35q,pyz,y3q,5qoy,w8uj,2vll,1lhk,4bg,awj6,6u9l,1iso,hr32,fmdc,l08e,koe,ovel,6v2j,llgy,586m,8don,cj9k,bi13,7ep,9ali,n0w,58d,49vn,8ajl,7fuu,7pay,xveb,8wm,3jnb,ob72,9qp,ccvc,gagv,qcmf,3r1n,x33,mmss,wec,f3mv,11jxr,76ph,i4fg,146w,8f63,kjqo,8ahh,bdzb,dxh,e8ih,rnmg,htd9,7hro,ad2q,j5p2,5ree,xj0,1czyk,i5m0,27i,7wii,4n8d,lk2a,mphh,4kas,ibfb,8j10,5h36,e5k1,8gub,xjx,6kkd,8a5z,wpd5,5mze,ykq,36qz,11cn,kcly,62s9,a997,kdpl,5upy,deg2,2ayj,16yq0,j1b,73q4,kmg,6nqd,6ojj,4qtp,f3ce,hdog,9r86,s2v,60j7,dgp5,ks1g,4ojw,k065,e8bl,1goz8,32da,16xu,k8rr,o1d0,d567,96m3,k92z,r4l,7tqs,nxr0,7iro,lanj,i4gc,ds0s,38jz,125z,180r,pit7,6y23,o6b8,7rio,uaaa,3me5,cvu9,3i1x,bz4i,11k0,1c275,dams,indh,jtpf,gr8c,18ob,h5j8,t88p,1mgw,ltja,31eu,rv0t,b6w0,3uft,rn0,sy8,2b9r,rsrc,50rv,duyc,4vve,n9vj,7w9b,alm0,ubrp,4536,2ft0,23yr,d4h1,nkvt,4cyy,36ti,5087,yqa,cbh5,5zu5,cdo9,i5zr,adr0,17o7,55r,4zil,26kp,18qd,81n7,2jj9,lbc3,f4k,bj61,i83c,11dr,kvyx,47rl,8dv8,9iu4,a,nns6,daal,6zki,m3p,9uxr,alai,956,a04n,8re3,8wh,o00s,4gvx,1bf7w,135og,b3fl,wj14,mgpi,b5nh,j5l,gc78,3033,6zf6,198a,62b9,rggf,3yq3,cbgp,ef6b,1mq9,hr83,36fm,dkb,my8g,41fd,f4fr,4rg,2j7r,46cn,50we,hgbx,6wdg,ajf0,16h4,dpls,26dn,bm1a,3nlc,1rh1,bod2,74x1,jt51,fzyv,4jnt,hdts,dxe5,tj2,3940,j27c,g2bs,fn6m,arzr,cykh,cfh7,29qk,320f,gor7,4wa7,8vzr,1hf3,3mkd,c7os,1oeo,2apb,6i0b,77kk,jwyy,9bek,3p68,bvzc,bjtf,e6vc,eoxq,uetb,20ug,1tqm,pxhs,jovl,nl47,j12d,2jds,1xuf,bsau,38jj,1amhu,chei,2cs5,34cq,bscd,fg45,10dzv,dk6t,7y25,mady,180f,hgs5,jc2c,1zgz,1vp9,gtvg,cqcd,pufu,779d,xwb,20ax,ayqf,of6t,ij2e,qd7h,96h,g2fx,giab,llcd,5miz,tbo,2vef,71j3,9rbm,33wn,15bsc,5bdq,9jks,3b0s,6zwe,ae2o,e7e,11e0,qwx7,bxu7,1pbj,782s,cvi,62ye,4vnn,2mki,73el,1qn8,12y,5xd5,8iih,gc8w,1kqm,1ul1,i4n5,5oj5,8k1g,6jep,6i5h,73ss,rw2,458j,4upb,7anf,2bqc,1nnx,exfi,r0g7,4pr6,37ps,5gl4,ft82,ipmh,amtz,l713,1kq7,bup3,3g85,vrl,cbat,7b2s,2faj,2ggq,8779,6ig9,3dhg,12br,m4f,3ppq,pnrq,dz46,mjnh,dq8o,fn3m,1n2i,4i1o,iwrr,1inm,c2s7,k4eu,bvui,9k3b,7h31,21kd,eq5j,arfr,e10m,nran,g2ud,qtk4,en4c,5nsi,al1m,7sft,ioq6,2f3d,d99p,l3nd,bwa,ju30,2iez,7tdp,x8bk,qlrw,9x3,82fg,f0nm,8nol,khov,62cn,2ejd,c7lr,1v7h,91wi,2dc1,ohje,w5pe,5tt,wvh6,3qpu,1qz1,72rz,eopv,4hi1,3o51,ex4h,dojy,1476,c24,ezhe,j78v,7h1n,25vc,bndg,fmpm,hupg,qelt,z1ca,hqvs,fq3d,4nrq,72dy,30p,2get,k3lz,d2h,5upm,uvdh,5wuz,30od,fg89,jk1e,1g59,2n3i,as0o,1uwr,9wj,za2,5yh,rt4f,7h0m,1gelj,7n72,ruvs,8up0,3ogl,13rkt,2xbc,1mha,kgth,87bt,333,7enk,bg8y,2pas,bc38,o3gh,30cg,7eg4,8a7b,4hhc,6z14,oeyr,6xie,e842,4x3h,d44h,asxn,w1jt,trs,8kw3,7usl,7v03,9bg,8bu3,1wh97,9w56,g879,lil,hon4,qoaf,1cee4,eyax,4a69,1w4p,5w34,a7wl,nwbk,jefc,23je,35m1,fvdh,5ddd,4utr,aclh,5jws,a4en,2p1v,75ee,3jbs,9y35,twtf,3wn,uf9t,36nr,9y0g,ejtq,8i6w,4d29,hexn,10ul,h0y2,48sk,rs1x,a7si,5ri6,cgce,45oe,ebgw,khjd,fct0,5bm0,mg40,o2e,fm0s,90yo,3yho,14p9h,19p45,114kj,1eov,37j3,17u4m,6gf6,9h3f,84n0,2wvf,d18w,lhic,t5z1,h5y7,25ju,685l,a1p6,1c2y,86nu,gsm3,5t4a,1od0,l5hf,o1kr,3azw,6amk,6bgx,308o,45lx,112ks,ihfj,c4e9,fyjk,7l8,ow8i,403k,cid1,6iwf,dd8d,mjx1,c9z,4fp2,rh8,bhb3,8i1y,32gx,hr2s,idv5,gxox,7a18,1ymr,dam9,lcat,7y47,1vqd,7lj1,bpy7,1clw8,1n5j,pid2,gkgf,lny9,4cvp,773u,e57t,e5uu,kg6,1elh,jkz4,dkcb,8pul,dz4j,g1mp,cuyd,h0jk,15cj9,3ezn,4a87,hj0p,buib,1gicy,8quq,1tgq,8jkz,ahl,7eam,1526i,196h,fwa,2k5k,i6e8,uifj,2sa4,en6y,5uym,qt8,6e0n,a56,5pep,17opg,1rtf,3bx9,rkqn,yl3,9yiw,8md4,3b6e,5rq1,4f87,p0dp,k89w,dm2u,mddi,c4i,8vvt,pwb,g5ot,8u9p,oif4,6j80,76bl,mob2,clil,7fh4,4mtg,4zys,jc9j,29gwn,s9ip,51kd,3lnv,36ka,betz,4974,63t3,a06x,w39v,mxc8,mcfr,bz6o,7zsj,1ex2,4fly,mad5,1zsf,6v9l,9wvh,pp6j,lz0,8psm,12b,xc9d,8r9y,64ou,1fab,oanj,mnfx,4n7a,545h,2rsy,5124,usx2,65a0,3oak,cpu2,bitz,1hie,inrp,fgr6,753l,an6,j29e,sea,35dp,12b1z,6sd,675c,6pvi,dbqx,6bpa,214c,3916,274a,2zk,672e,4j5v,pi8o,10dtf,308z,4mb2,fwkf,2tl2,mfpx,ap0m,8aa2,d1xt,gls,9rhj,moh1,39ik,yk9,6fz,24c4,q90b,1wht,gbns,sl1g,l0cp,6os,1cibo,nmq4,11i6d,8o6w,19c2,4nr9,cwl2,vyk1,316t,mf1r,i6j,k6ls,1a86z,5v1n,yza,2v1u,blnr,f6cr,f29h,gku2,b2g,9vbh,ccx0,epp0,4syn,l1bd,545q,2c79,b9mz,50ie,jir,x410,rsp5,pz,8mgm,5ex4,17lcu,7tjk,5gnt,31ij,49fm,5q3r,pjy,sos8,f79n,fasl,bcru,8vev,5gyc,3o82,d30r,ajtz,7k9k,47ot,f56m,4dol,3wxp,1vuq,2s8p,8k7j,cnn4,3oqx,4ba7,hkck,2a8i,b3fi,6a7w,ihm,81b3,2d1s,bmbw,2gag,2zep,3kaf,mhd9,vmbh,6p5,myv2,5poy,l5gt,4bth,478j,92d1,1nj6,9rux,dvhu,5x37,1r76a,ixok,jkgu,i74t,1k7mf,o290,1mxv,9v4u,262z,62oz,5g0q,g2yb,51q9,argr,8b,e0y,1nfx,3nm9,xsy1,kdzh,5ltl,ezgt,gpy6,b29,n7rx,2gfj,aa8a,a0me,5zy7,ngrv,c133,9jei,g9wq,9tpx,bprv,h6p9,1g3ec,6r08,laie,14m2,4sps,atbv,1oxox,ahp1,a9hg,41dt,4ddj,gnio,a4xv,973j,iimj,gefw,ny0t,pom5,k6pg,ryne,abtb,jpgk,1gshf,93yw,c7mq,eso5,2hoa,na22,49r0,7uo2,9go6,v155,5h65,ba9n,p3i6,80lq,nvw,5v1i,8d0,54a0,qah,i3j6,7bzp,3qxl,kie8,tkln,7wk8,9ahk,1mdu,43y1,k6qz,rlw,jkqo,3s6t,1557,6hy8,3ezj,mat4,m6ns,pzn8,7vhh,87k5,4phq,5lmc,kl93,cj5l,4ljb,b9er,x4e,8b7d,dw4f,6gk,rl9,ddhu,3nbs,a0if,2mbb,e2tu,ltq1,2bmw,21vh,6v4s,1ny1,1msrt,b43l,dais,ae1c,1dfe,1q4v7,v2a9,yql4,699t,4l68,a2nx,2ci4,lzat,p912,1g5d,pm8o,2prg,j2on,4xu7,5752,hzp0,6ag4,d11n,crn4,34tx,5y02,ibm,awi8,d7z9,8a7k,elfa,50jc,3mii,dcpa,6qjo,5obq,8hrr,507r,k4e,15cc0,8fdq,ba83,33ds,7r3c,fqi3,jdgd,7ggk,26cz,dnlp,bc1w,5yso,10dwj,8opm,b3vg,1cidn,t1w,z1f,keg2,11qqo,268z,1qzq,wqw,2nho,1zpw,migx,8cko,30hd,arq1,1g7y,613,1q4p,2qby,8sby,2kce,jjb2,2gdu,m4w1,8b5s,3sl3,ffb,11k0,tpo5,253c,f9f9,28by,6ohr,mjd4,g9ci,4fcz,90rf,6rj4,ca04,jpk,tumz,2mk1,14dw1,2og6,j4da,4n5p,37wk,4dfq,ggdp,xqp5,7zs5,ca74,3s9k,24bc,c7uu,3srb,9n45,3vdd,7h0b,3ka,grq6,er8x,7ya5,br9l,t2tg,11pwb,atez,p2h,cct,o9qy,5d81,3wbv,1nk1x,1qk6,54so,bcc,dnqs,bgqw,bj49,1lgi,4qth,b0ba,b2j,3tpt,36mp,ibrv,5u83,5vr1,qwtn,9euq,6bmg,jr1,3ua,1462n,6mkm,7lyk,51g3,r88i,kwzz,10dj,3tmc,fhih,i5h,f121,6tyz,h9pm,10n10,bc6k,6f54,8c3k,9uzb,3504,4wc,9np3,3hyg,3i1q,73xk,ylto,cioo,kq91,15o5,5be9,y2n3,o0fg,3btz,4il5,49dq,akw6,10pi5,2t2h,4rde,7vn,xi3,nz8i,35ny,dacy,v5kr,c8bb,5a4y,dr7n,i79,9h8s,4grr,ck55,46q2,1ozo,b5r,h9pi,4edz,l6m6,d8ma,mfsp,f39u,4om0,ag9,13t4,8ajr,fqeo,eru3,9and,5062,ys99,4fpo,6ub3,3mde,5t4m,uyp6,d8ij,qzh8,lgi7,2s4j,c7s2,amnm,cjvx,ctlq,6d0l,5i6w,lyho,9gk8,1f4o,a1y3,56k4,4l2t,eeco,485l,7g9t,10cvu,5uzl,3i4w,c3ex,pflp,363y,a7jn,2psb,cbfi,e745,f3rd,8le8,f8vh,bhxt,bvnj,1wx4k,8zce,2id9,17llp,cq5g,zmd3,pafv,5l3h,leyj,ldg,d7js,8sw,3w6z,h0i6,84uv,6mri,9m6g,ijvv,1n4c,bhk0,ik9q,hnl2,9x9y,adnh,8059,24cc,4q9p,13qv,3ypz,4v8u,f3x5,biab,y749,2anz,1a4y,1x47,8x7p,jyxf,9ctf,1bmm,781f,3g4c,6qgn,32dy,29k1,cbq5,igda,1jkw,kmkr,c4yj,sdb,1gjdv,5elx,wun5,n8b7,2m40,8hnd,4qjl,7phf,kfzo,dymf,3e90,6ylt,awbo,20fq,8mxo,gwsl,6ci8,n0xn,14how,c7rt,510r,teqb,ar4q,hvui,75w6,8p3y,cox4,c35o,lnq6,ehzp,zfec,gd9j,i750,90lo,59ss,oe5p,hlrb,1g5x,3zpr,2t8w,4poz,10yu,34u3,9ckz,dfx1,jmz5,yw6,8wtb,f2is,5byd,2o63,8qu4,niyv,3mt8,25vx,vs5,6rlf,fzng,27h2,cs1b,c1,3t6j,c5zw,3vwu,4hzd,1v6qf,21yt,hdl,fb3w,2ur8,88jj,bvp,1oew,1h12,7m8u,efsp,5717,64oh,364o,hbm,sh5u,1ijif,aoo,8vo6,32g3,1ilzd,1z82,h4p5,aoe9,del,3msd,3zi2,cgs0,cxa,q54z,7nho,13vll,5a6a,48ke,6ja9,21u1,btvy,h0wh,39wj,bij,1tqg,38cw,2gfw,1c48,21ty,iu81,5eq2,4rq8,1bxmm,jcw3,8snf,m6x7,2bek,4636,9mj5,bkim,13pcb,406a,1xu4,nik0,4vu7,1hz4,1til,4452,3jzp,99cx,b2l7,p8zc,by13,axp3,1gmqb,f21q,tb7,bgm1,d342,fgvw,ex00,4zte,4kx4,1c4cm,26xv,152zh,377q,1p5q,gm96,8pl1,3fgc,2p6,f1j3,uk0,wge,1ycv,abjb,5jko,c7rs,1cnz,4enn,ex8d,jl7i,30n6,j2nc,1915,na0p,d3e5,essx,f9k8,ex8a,f9as,3gsi,n1m3,2egs,7185,i6hm,vw9,k7hx,2acq,9fjf,9zzs,s3fi,lr8o,3w7e,8ylo,jg1,b7jg,cm4o,1zd3,1tw73,aqcj,94uq,15syj,phe1,fpvt,3eum,8bzg,stk,578w,7kpv,mp89,jiuf,5poo,33fo,bjuw,2oh1,44ux,ga58,o6uw,luik,kjnh,3xu1,a8qa,1cqu,1x84,8td6,3knx,htf,4epd,astt,dq09,l1mi,yx6,esxm,qwuz,8s5n,o86w,8gaq,f61l,6eoa,3lms,y0e,akgg,odgq,5jh9,2tde,15d76,9pry,75zy,9c2e,a043,93sn,9vzh,cek2,99h,icgi,5yj5,1pjw,1c37,2mun,57pi,g7p8,vfmv,lahd,1wwx,86ft,pcas,e7jx,1v8x,6zys,3piv,10j,48p8,anm8,2bqo,5ujw,3pdf,16jgp,am0g,j97s,475f,70np,2roc,m9x8,5491,4652,1yvx,8tgw,101hc,1uv2,3ugq,72da,1bqz,hkas,ev9s,6575,6et2,4ak,2ouk,vrgn,xvlk,ykua,35g5,3tsk,gqhy,cjpz,18wrh,am9l,3gkz,b3qr,5mq8,4rgz,h38v,lm7l,1w7q,4vkj,l2a7,80lv,eec,aelr,fvrx,k3w,ixtk,5y01,cz59,383p,8291,472c,axvj,43jm,2o8o,8itf,8aec,38pi,z8qj,9xvj,5tc3,3fvn,b2ae,3jpq,bxut,3xm1,179d7,qd0,9biw,1xtb,d54,13e7a,55m8,44d4,g3n4,8ssg,8ni8,66wg,819,4xxb,de7k,5e9j,tsy,x9dj,8mhi,c0z5,5c7a,k1rd,uehv,f3bh,i9zf,2smw,aw6u,6x9a,l83,v4ce,9ba3,o4m1,3yl,3fuf,by3u,4vzr,bvze,1zf8,iuw9,j4a8,prse,8gs0,4vfb,dgga,7768,ols4,5lw,hjhm,dwou,1h7m,ifjm,15fz,6a7c,14f4o,2ftn,9ht4,d8i6,cbg,lvbd,xof3,batx,lyf,83ev,120vh,ct6r,517o,mzmd,11dl,7qke,ub02,eif9,6e6r,pd4o,chbn,5p6r,j9nk,r1gi,kazs,1dc4,dd9o,8z3b,c83c,fb63,9ddy,jrcb,dzcq,rr4b,5cx9,yyc,1b7xw,1sfk,4qo3,4q58,lhfu,u8v2,26zm,dvaq,28xl,9m4,696w,8ojp,4frb,3m95,1dov9,4548,4fzo,5el9,5d45,3yz5,pqp,2gr5,1tru,g1je,y1t0,69ng,86kx,3tm,k7mr,9zhe,7lvc,s2e,7546,anj9,bui9,3369,6fqh,ae7h,f9wf,5nau,3s04,g4wp,9os4,4vft,hdjv,iaib,1oqot,jebz,7nvx,3ce4,jqst,ebr,7b9b,n2v2,1x3h,1j89u,6mq,1wcx,65q6,bt0k,1r4b,1pr7,lnyr,1kisv,y6zg,hvy8,61tt,9buu,61ss,ppyl,opp,17p4,t56w,9hw0,5ijh,d7fv,ag9i,1kdj,e7yk,8azr,7hfl,1k1u,betm,bmhq,f0o,ey1,718l,4thp,1m7c,8jps,3my1,mzwi,dsza,67j9,jgxp,9z05,cytg,1zpm,d2he,dqrs,rff5,5qu8,64bk,7cgg,hbp1,d1z5,irep,usca,dfgs,96gb,252sz,4nvp,40du,fk83,2b1p,elyf,wiyc,1z3l,16lhi,kxcr,25da,23vb,cssb,zae,ag8u,18j8,9b7j,9263,924c,fwo0,eyar,7ill,31c6,eu5a,49w2,yvpt,7sy9,2nhz,3ukj,ridb,z3v,i1i,7f24,db9,bxjj,dyq,bg9i,12xx,o8kw,vdt9,2wv9,1v6va,bhhb,akdc,2y6v,40mh,8n6x,uj4,dzvg,1pur,14g3d,33jk,2avv,3jj2,5p6m,enaf,bcta,5rk2,64q1,5r73,3cjt,8o4p,73uo,qvl,3u7w,6xl2,3if2,iur0,22fb,1n9u,1qlo0,1w3,nbeg,3szm,30ay,le7d,bgj0,rcxi,ekll,ot9j,iul8,67bu,pf0z,a4r,f4n,412j,mayx,11zs,8cbd,qlaj,4o76,y6mc,6af9,9n64,rboc,nq3c,1o5zc,af4i,5rg,1en8c,fe7n,1aq7,6bxw,xx5w,auc9,2pyu,p01w,2agw,7a1q,1mpu,b5tg,1mz2,56r,1rkm,k8jz,3wxj,4g2o,casw,cf2s,5ov8,8cd0,kyni,1phx,eq21,30am,61dv,cty,2owo,igbt,n7y2,ihar,bqnc,9tig,4hwk,1amt,41zx,1mny,nvqd,8xs9,a3na,93lf,1iwm,4amu,3b54,obu,1rfxu,b3k,lroq,2wlw,24if,1ph5,a4vo,1poi,8gdz,6b67,c90x,6p4d,5qjx,9stc,1c8b4,e6dh,3qdw,6irr,bxam,nwpq,drcl,9920,1e4x,w4,2snh,gijd,j2o,a5g1,iwxk,1vpa,14sww,bv5g,ch32,3w6y,1oeq,d6il,7vm9,5w1b,gr2q,58wl,2gq9,3ftc,eh15,1kdiq,1bh3,f2au,tq41,xy4n,1c5e8,10dn,10qm8,9em4,7si6,19gg,pf3f,3bq7,aa2j,91wj,d92o,2evj,5uqa,3m8z,2zl7,ysfb,nuo,jwoo,2pug,9b6s,6v2v,10mgp,jfq8,cjn9,ady2,v6lh,vtz,igdb,1j7l,m8s5,8dff,a7zb,4zo5,ukw,9742,7dl8,fsua,auzs,hm5,2i1y,1du9,wa61,rela,d52m,5nt2,8l4m,9rw6,1egrx,4nfx,dzsg,irl1,ieqm,1iow,9v8,edf5,kirk,6674,xqm,2q8f,9kw7,fi8y,9b2c,pc31,in0r,36um,743u,1s80,12t4g,c086,u6qx,oma9,463c,90b4,2b0,6id9,1e01d,4qws,3ssj,7dqx,kwdj,4ntb,1qbfd,6voh,yyh,itm3,mzm,hiq0,100v,5t5b,bqe4,3kp3,bc4o,7rc1,dcmk,c6jo,69q4,woez,99c0,9r38,sxes,4hwc,85o6,1lzd,cp6o,1x8f,vla,fhi3,siod,8fs5,ivg9,2dle,7qnt,d4c9,44tp,jeat,kwn,9kqh,6z9s,32oq,tkit,88kg,2d5t,dx2,3y0v,7aob,7i26,2flk,ld2w,wd3,csd6,56wi,4h1,p4j9,gigv,atdl,ylu,1gs0,nf16,d9py,5bck,16gof,84v2,2g50,x6k,atl0,91rm,i33z,8q0c,dosb,g2lr,7sgi,2tmd,cg0w,pq3p,wp7q,5fo,oavi,ithk,d6d7,qkw,26ke,hg3z,1zff,c78l,1xa0,2kc6,e6o5,1a724,379x,2all,13d8,bd4,ewm7,efyt,eqfu,280d,2cwg,68el,cz9v,9x1b,1omj,k33m,dplb,48a5,6dbc,8mue,2a6f,ekwr,bxqb,it2y,23po,278q,3d90,1a9y,d4h5,fs4k,cmr6,9b7c,85ru,dtce,izwi,eo,ad76,aux1,2ubu,1dc3,4o3r,1vxa,u0cl,k1qc,fd4q,qrcy,1tnt,aths,eybm,j8ml,fuhb,rbp6,aczb,o547,1ds0x,oqja,2trt,lwv9,3gts,9num,117x,m889,9rnx,3b5f,dfxi,478a,9s73,12ki,65ub,ri4w,4jgv,4vcx,jr4e,jkhp,nhcp,bqet,4u2p,24ka,dins,d19n,jh2i,gjza,ew7,2ph8,320m,3a7g,q3gc,asga,1lfq,1j5jr,o8j2,csoi,balv,fo2q,4adk,147tv,aast,4lp7,bu1p,14xvr,vqg,mlnp,gq6e,56ss,e2ow,1b1gd,xw4,110f,98xv,59gd,3ksm,6bad,9jwz,2v9a,g8c3,a0ga,nq8r,50jb,5quo,ghr,e9vq,c3lw,630k,pyxv,3w55,t5k,z6p,dzur,1onyc,txi9,48ii,em56,soeg,70qn,giwi,85ip,nja,8euc,doyq,fbk0,es3b,2y4s,15hif,4vbt,b0ju,8q6,99gm,5g16,d70l,2azk,8395,apia,b6sv,bxhw,icdi,d5xz,167s,7zq0,3tzt,1qjp,8btx,t36,6u6o,4h9x,o2fy,1078y,jjrt,1pf6,18b,9do9,61o2,d3zh,b8fw,b5g6,9frm,h0v1,7d7o,w8gc,6axk,gfuo,2j30,1sv4,az1,sp3x,4xhm,1m97,lcc3,adj1,k452,2jjb,26t3,bfjn,4b8u,52kb,h8dh,3c4l,4jn9,6aid,sgoe,qi6,ppwc,6dyj,41sr,ahoh,o4y9,6jjg,1x5i,jmyd,8n60,5b7,9knk,i2px,4phy,eegn,20as,9ypk,g5rt,ivid,moud,i4f6,9mz1,kpjm,844q,r9,dhvm,o6sm,9qmt,6o3p,5wj,79e,eold,2w9h,5mvb,6pba,dwmn,7sus,3dcd,rqjl,2mjs,o8y,pd4f,2x9s,2jo3,v7mn,a86k,2xu1,uvfu,5sme,fr67,2dr9,1gi0,zru,4j2j,9vus,h8z1,ef12,90ks,cgvr,3t9h,djjw,1pf4w,grxe,l3sf,i0uw,4yxl,7nxo,5usq,ie54,o74e,xl91,9jnd,5z96,14ssq,96sg,zcs0,mv1g,474c,indm,2eh3,b823,27e0,awv9,6htz,jvo,1ui5,ou38,8gh2,x8o,5n9t,1c6jq,2e4,1y05k,jw7x,or94,8z4i,clga,ob3a,1r5y,68uo,1jwc,2vx2,23o5,4pwe,1385,pil,5i5n,b30c,aw4p,7izj,4f93,102vf,bzg,wvfm,7ws7,37,4tmw,44k,8tdw,vlo,88od,pfbh,6dwf,1x16,2bk5,sht,5079,l710,8q5a,5d6a,2gxe,70k4,2ux,cxyc,72xx,2rjs,cwt5,qtcs,7vbm,6bc,lfu3,5kl4,mh1z,qzga,2ihj,6zni,9zj3,63s,26v9,5tp6,92ts,2q0j,38y7,d7m5,3wh0,hj7i,jlwy,231z,c48a,67f7,17ar,14lvu,2yx,5mlj,6glz,d9i0,f3u6,j4m2,6xh6,hwa5,o7cz,igvf,how0,kl3t,iw3,2416,3lv8,crzx,10b97,kqc,1wfm,3zrj,kfn2,1abb,f6u,15l2t,31h6,359j,m9ai,4dpu,2ymq,45g4,6xjr,6m5b,4p11,9pmt,1b0t,i9a7,fzax,7xje,17hm,g8ly,9ue8,7d8f,xfj4,6ql6,1ro56,avl,fy05,zsr,91fq,ryu6,9s0j,k4g3,2193,tztn,fa4,6w4e,8tle,bezo,4isf,3k11,gm7v,7c8c,s46,2c3s,ivf1,6574,9kdx,56xx,3z38,3xcb,70x7,3fg5,81os,d1v4,f5us,s6yf,8qnq,k3si,6phg,3h9o,171v,lf8g,x5n,48fa,4hir,8lpt,18o1,134a,5tgm,19m5c,ewzb,84sp,e0lx,7vv3,260f,8195,c64,1m50,38d0,7tru,2cv1,ep92,g6m1,6kc2,l14v,n4ft,z84,9l7a,cn88,5yao,of61,c485,1mqb,dpar,1i5p,7gpd,7cs,1grla,mcng,7opy,5uni,zza,kcy1,5ik1,nzcs,23nf,2fm6,9ula,5txf,cczc,8j1v,3ssl,2pok,54eg,41gb,d1a,539z,7kan,lq0,17qf,ytg6,6h0m,2gvq,27e,mup,al09,cmv8,81j4,5l42,n7is,133jt,40gn,4p6i,cd5l,6s7g,facf,6xrs,fsw7,4wjg,ewlm,hgjs,qzqk,1n2f,k85l,57z0,ggxb,b5un,7exb,d22r,1sm4,hgmu,34go,5bjk,sz2,1g6s,gsc,2p1z,7cye,7k75,ivt,zupw,f79j,jygp,1io9,d87u,o41r,cu5n,4onc,nqk8,bx8c,7oa2,5cdv,kg0j,9st1,lttd,gcb,9bbp,8f63,448p,jbmf,4w2,3sbk,1du6t,3sqa,pmec,57te,126of,scct,3ja3,2qnz,3l3n,6vfe,lltc,60tw,4ghs,16jx,3jzf,6n4o,lpxp,2agr,fl6r,4jq4,36nn,53pg,bc47,8l9e,avl7,8ngg,3sv6,aa0f,dg4d,xce,aui1,nzq,cinj,ucg3,gg1x,k31a,a1m9,4978,4q9h,41gj,82hh,1d63k,37aj,1w97,nm2f,5ojx,5ye5,hnna,5ifd,h0vm,6gmq,pu1,7t30,13d6k,m1gn,t5u,ss6h,fyir,lcsy,ewn6,oaym,wwm3,9chf,1n0w,187i,51x6,4dvq,tdo,mfi,y56,qqzq,4p20,jy80,tlow,6y93,899l,15e6d,1lwe,8fxt,3nmj,7k2i,7cx6,ify0,xc6d,71te,t1lu,ijsn,a2kn,1w2,4p88,ttsm,15dl,1mlva,5abe,4wlt,zkw,4itz,gb3p,6ei8,he0t,99sn,7fcd,13pst,ndo,qznm,pguh,kq90,5jqd,nick,xa6,2gma,ooyp,9vq9,7dx9,dafx,17o5a,434j,9qqr,3cx8,58e9,h4ie,wuv,88ve,5md,7dvs,c3wo,bz2k,5qnt,1s5x,cioy,8c2f,aeme,lyvy,vk5,42nm,bp72,zoeu,i8on,tpl,2y2b,2x8i,j9s,3kn3,1pj6,2scu,8bs,2hl9,3g1b,kw2,t66m,lkro,4xvr,4c7v,7is,8a3,tpkc,a1q2,3saa,2hvt,1l2,sfy4,eb5q,jm0r,2bwl,9jbk,588o,inbx,3rcb,yqi,ixd2,ylb,2o1k,2enc,g2fi,gubf,duw3,6hdx,2vjo,azru,bwsk,enjf,7qyj,3k1g,1ff8p,qe5k,8utp,4ux1,2wtw,1i3wk,m5sl,8lk,3nxy,6kko,wgvz,jdux,fo7w,gtrf,hiqu,tg9,cqvk,essd,14vn,1vnq,eql3,7g13,5h7o,gmqq,fn4,74w3,y6v,44ue,1fcv,51ra,cefp,1kee,g0p4,n4w7,39dl,8w8h,dc9,2uor,1guz,buwg,7shl,2r3s,b2m5,1cbr,czk2,3gkx,g55c,56cz,8uqx,25b6,13brg,2h34,8iz,14kfb,ghv4,z4xz,1ti7,1pos,7qs4,1b5mr,h8z7,1mzm8,ed2m,76l6,1wn1,igrq,2dkk,21b,4tu7,c4o0,1rc4,7qlo,1d0qs,ph1p,4x87,dp1w,csv4,u9a,of9d,gep8,y3d,w2xr,swsr,b7ph,knh7,23hk,niqs,1741t,ckdz,g8m2,kfce,fil3,1wrv,31p5,46b9,3fv,qin,ccmb,bdfx,b3co,87p4,tn7r,3efj,4jqc,1q2g,8dja,6ivc,8xzu,d462,dt1g,4n6u,h2n6,a68r,mq02,4m70,4dk9,1ag5,7mu7,bh1w,2cs2,7ft2,4375,6tx2,4clg,aqty,78fo,15dwp,18h7,ajev,3w6j,knx0,6l6b,wrh,6ll3,65eh,hvg4,9tmz,ftai,4n2p,dpra,7s7g,6a5z,1ai1,3702,ge7p,429k,k9se,8fqm,nk99,h6k2,9560,1ea1,9iaq,xs66,q3zo,jo2n,61wq,dr1k,5xcm,cljd,m4gy,6j7c,d7ba,l9y9,9cw6,bysq,33xz,169vo,hzpc,1fs0r,2q0,1c5a,8sw0,23qg,7qic,6t2b,dn2t,1aa3,66yu,ge87,13v3t,3xh2,3xmd,59r9,kcqn,6ses,fcfo,2nu5,23a2,tqj,2pnq,64zx,3kg4,ko19,1d89,6tcv,t2b3,6f77,c08u,204g,kl,9a2a,yyc,2y0t,xqvl,54lv,as9r,2x5u,dnbj,16jb,6t2g,1hz7,mad,rkjk,cwtt,4k3t,15c0f,tbb4,xeln,dnvn,8tio,cjmw,d8ej,z5i7,cm8l,1jm0,9bgt,4anh,vmjj,aygw,aij,1a3i,6bbv,4nw9,2c3i,ieuy,wqu,7r08,ko9q,i8d9,9s7h,10sl,35co,8p24,p0o,988u,cugz,cubp,1haq,835q,ffgy,m2it,a73t,9zca,gsxk,ghh2,8jt8,9vpo,6ek7,g3kh,ck7r,z3i,1eja,dt4h,i048,9mp7,cgrw,1o2m,mjqp,58hj,3vum,4g1y,n4g8,9t7q,6nix,2aco,1rnj,1ag0a,1bm1,15kqf,3zas,iotn,ksag,36zf,4nto,2ixd,1c2t,diki,g3od,4gau,17og,32uk,jgg8,pxwg,2fu3,exbg,3hju,12zuo,60bi,igfw,15ypi,68i8,h204,8esk,61sa,68p,d6n8,74it,14tx,aoiz,1xz4,18qx4,9beo,3it0,36sh,1ko,nzfy,dmas,j3df,q3sp,4d41,7fwd,vcjf,81or,7hnu,w3ns,gqc6,kr1a,3it2,cevc,4v17,9096,3gn9,12j7l,4q3j,pjmq,4xrx,326z,4zjf,1fmk,8h9k,8cl2,7byf,5cvf,6aqe,k4cq,5dz7,esbp,fvg1,tjg,6dec,4wbq,j7jx,36wr,qj5,6gbc,6qfd,763g,3528,yn7,eu78,5a4p,4z53,8jzh,22k2,suaj,ew69,qlyq,1fox4,1h8a,adcs,73e1,5kqf,j363,60jb,dte3,k70s,zmof,e2yl,4o3,l0ku,8ti8,2j65,12ds,ko5h,1l4q,2n1o,4rq7,7gum,7u86,3yew,8oec,354y,47j,eyi,3gpp,kx8b,17c4t,avew,314v,8h4y,6zj,74uj,hv9q,hrwi,67pj,lsxl,2a7v,19n9,qau,2fiu,2wt5,2sr3,w5un,6obl,ar4,3sdr,d8hx,3l1j,2onf,1okd,1pob,6as5,341a,16d5,1i20v,hg4p,nqnr,3bni,4w7e,227u,1x39,8gtr,gfyg,cg6f,enc8,d7ac,r6lo,6nru,pguf,8941,gmq6,27j8,f4v0,ua66,23rl,2cmy,b5fi,hfrp,p07b,pcdg,49kg,7fsq,acvw,m2hz,1jm5,4uns,1qwsv,l13w,3qus,g2ay,mhua,1hq,c39h,2gn9,ky83,63hh,5dr1,gvve,g83x,h4d4,aieo,12pvs,4cqs,48uy,cxs3,269v,pewt,1265l,8nuz,5lw,7nbz,74l8,7ysm,bsd1,p6tb,12lm,201n,dvh,n9zg,3pxv,5rki,412c,7jf7,rg8,27d,garz,odo2,4rpu,4oim,lfdi,f81y,j6px,40af,tsbl,roa,w89s,c3s1,hp8k,mu74,ei7r,8608,mhb,bjt,lpac,lqr6,m37c,anz4,df4b,1tjo,hil,2rw1,kuwb,iyqc,a3yj,2xhu,glfe,mfhx,eif,b5n9,5ugz,3m85,ie6c,64o,5w3y,ccnc,5fpi,304g,494m,26on,fx8x,50tl,765i,31ne,65he,si6m,loue,3nwo,fm2y,6kgy,lq0,tgep,e3l5,6ami,57sl,4mt5,lta1,4m5u,fsf8,6lm,4lo2,10pr,9c40,1we0f,1ykl,6kqj,j29y,2w87,5v0f,71f9,9d14,6wzb,3sk1,6jn,68q1,4hkn,2ldt,8j7g,o22j,jq0z,fh4y,1532l,ycni,4bub,hmn,fxux,ft2q,xka,6reh,3wa8,6l8,kf67,o9bu,dq59,1dw6e,29hl,bkhs,23om,mo2l,wkmv,9vv5,6s76,1bst,u1q,729t,132ci,7z1t,jt4c,5l8u,6v4o,bqww,1maq,5f1n,gupr,28e,e38e,3akl,3a0b,15bx,bcya,652c,35yz,1x1b,c5um,a65v,8y6v,eukw,1k9x,2sd5,cxj,12vp4,d69n,v6j,3zbq,f2fq,jash,4tke,bkds,8ft,4yw6,2gzw,4ur6,2izp,5e9v,9k82,at57,7zwj,kkzd,56fl,ae1g,hzg3,27n,2tue,dztx,6jr1,i83v,19p6,djrk,j06t,2fx3,692f,302f,9ac8,15n06,u1b,c2qh,4qks,3o95,8pp4,1wim,2wj7,4mv,oohl,7tkd,mzb9,3owr,9w60,8l4e,asi3,ndk8,a3wk,8qo2,izp5,vpf,4kw6,a46,d9rg,kpq,bykk,qr2,895f,q608,8wmh,18sx,6hw4,xw5c,5fyu,21o4,kfgv,hf44,447,2yib,68pd,egta,csot,5c3l,5gln,nfqf,ikj4,71wk,mih,14z0,wfzx,nsht,1yhj,q78v,73qr,1pjq,ok03,7irk,gjm2,kp88,906f,636v,vpy1,joyf,fnxw,1o1p4,89cl,7fio,3p8u,25qy,42i9,134c,bisd,5lax,8egb,60sj,6rtr,3cpp,5o70,qfl9,3sn3,8bv6,3qgu,7bux,6tsf,1s15,54kc,5n6u,1jny,1y4g,9n67,awq4,4vfv,17nq0,1y49,dj19,1dhy,8tm5,a010,cy9l,dtt1,2lsm,1q42,u0qo,312f,80qs,fxge,oezs,2vsc,6hb4,u7os,4u1j,128i,juna,inu6,9q5l,8hv4,b5kq,2whw,ugtb,t1sj,ktkz,1haw,9ppv,1apek,2f5k,3w5u,5ci5,c6oa,81tf,3p98,115zu,b069,rwm,8ehp,ejch,bkfy,bc8k,7qu3,11ew,delx,8fr2,95uo,3sqy,7ejg,5lgw,4mz6,323d,bpi1,vmyg,hp8d,4sqr,bgf,gnb,8eje,6ugz,ayyg,6m7b,47v6,a5q,83vf,1c4i4,dje6,16g0,9ga5,3tbu,gu9q,6655,53c1,hjgn,q8lj,f0sc,80vw,py0y,b6ij,sj86,1r4c,cg4p,6oht,3ozb,70ne,3bba,fpii,ys8q,qra,1fybu,7cwx,di6h,119kk,3gda,dn1s,p1n6,15rc,f428,ax8f,1r8f,49o7,ajo,y0g,luvi,6t8d,5x2a,qagu,69hw,h33q,3ext,hju9,t2de,one,15ese,d9d,l41h,7uov,1cs5l,v3a7,cxwj,22jd,8l1z,1kqs,1pe2q,n6p1,qgvy,scf2,4ih0,8g2t,dfaz,csq,5xab,5hjs,b0tw,2e56,6mz5,6lk0,8hit,be4p,ax1h,c5j3,9eqd,o46,4t1w,3csq,4vcq,efzx,rk9,b63j,4vgz,6e0t,2wsr,gdem,cou7,4mq1,n6ad,4l88,oem3,m0j,1kgk,2150,8eas,1aht,bc6z,xelb,1bky,mitq,ggpk,6gpp,21vr,ajln,2xs6,r6x6,5r00,3cy6,q7i5,6o7n,ba86,9r38,745j,mex,io4n,2g75,dmmj,ebpd,m2hq,1eiz,f93a,6bj,gufp,f0u9,2zcy,kokj,7ln4,154xc,1mct,16a7,keu5,apt3,bjz4,h3bh,jyx0,a91a,8bh9,jfan,uqp,asal,41ku,430m,2j26,3cq2,35lj,2lmz,lju4,7q30,1rv8o,6ula,3joh,17b7,4x95,q0o,co5s,dkum,1fgws,1mtq,xl3n,c545,7rld,166j,1807k,5pd0,ji9f,pi9e,wruw,57fz,anjw,1hc68,9vnl,elg7,7a36,4g2a,3z2h,40e5,1auo,o41n,8fo,138hw,86s2,a64w,9f7h,lrzl,apes,jhxo,9e4e,cm5l,9evc,5393,eb7c,64iw,1nje,kqb6,azg5,d2x,4izf,gir2,qge,9jnj,h1ze,6xgf,1cyy2,3m12,dfs,bbd4,1n3n,7j4k,9nwl,2gpk,8gp2,a6ov,yuzu,31mq,r2d0,b9od,usnp,ajp,uemk,2wnx,81s4,nqv,mgvz,e6d2,3661,d8zx,bqol,zdu,9pdb,wbz,5uv8,94zu,bt0n,j7tl,94ey,68mb,7aa8,8hiu,z36f,3p8n,jtoh,1rc5,hm39,ke5t,6wew,49dm,9izu,5mu,du06,hdyu,7uri,1p8e9,6qjd,7asn,z2qp,4qdi,1rif,52ym,e80,7rtc,1zoi,k4qo,5v2z,w97p,2n2c,afj4,1tbf,io4s,3cho,1pxw,d8s,oj93,8y51,98ta,43yt,gpsj,p8kc,5erq,7rm3,hkf6,f0rt,vkna,38c4,ekic,w92r,9mim,28ns,77xs,b5mr,8zsw,3bjx,95tn,90xb,8wkj,56hu,a473,3oqe,r8sq,9nru,1lwz,38m,bffm,668k,nse,2khw,d9r,zpw,40ow,c13,65n,56i6,9eaw,xsjm,xibp,89ma,nfoc,kqje,e97z,2856,50zu,p9xc,d6nk,30tq,9oio,9q7u,5n2d,71o7,79a,dgqn,7id0,17c7,8tu4,ag4y,1dtn3,b1d7,dztw,6l80,9h2,3dmz,3kle,7wtb,nuqi,jdql,1nf5,qwl,9tey,5lyx,3eux,6zxg,o660,6idz,2nvk,ioy,jwzj,3hus,1uem,9hd0,5xx5,qa2b,5q0t,9zae,54dz,38kj,dys1,qhp,2pcu,bfvt,1deh,ika,qf2m,llxv,dukn,97bq,56zw,g8gu,qd9,kfmt,9cs0,3du5,3gmk,938f,4qv6,jwd9,455t,9x5n,1snie,e4oh,i8co,cbyl,dyjq,ppcp,2jyv,cl8y,rucz,sfje,1mea,3d5p,4zm5,it9p,9pjw,mx6a,20e,17hd3,f31n,62l0,2m1d,8wt1,69c,1zmt,o1ms,2sty,7v5b,hxbg,5j9u,23za,f3vj,vwtm,6og8,27h5,5bl8,2ctt,9akc,23e6,htgh,12um9,ch3a,tesb,ee1,42ht,1641,2wvh,6ug5,krut,5p8j,cbt4,3qfw,63t,mwq2,6uou,4ele,2o02,rm4a,volq,mumf,1oem,3f4p,bjvp,5fnn,dyk6,11wau,56ib,54s4,7um8,t0fw,cdl4,3e5y,m9v,6yv7,2pcz,4z2v,8icr,obvj,2cyy,b6ba,4aw7,1p7q,8s6,cdun,cn5a,8mgg,7pnh,5u5i,14dl4,g0v1,3df3,3rnf,k5ci,cu8w,xgvr,109jt,xv1t,b6wj,aycj,668a,af2i,bp5c,3ffw,2ayr,seeq,6ueh,oyn4,6ll4,xjk,mwmj,ag38,xnl,9ohj,5f8o,q088,1btn5,gisc,31u4,kyxg,1gci,15rkf,bynu,81oy,69v7,8his,8ipi,4j26,9c4p,7uj5,kj94,litw,3qvq,4lqw,x6gg,7vsi,mrbl,dyvm,5226,fcle,cznr,udeq,fj52,5ixa,612,9k6n,mwx5,gt43,4cpv,l6ps,1bzbg,176jy,dpv8,e4p,2k7h,kxp,dtce,1aclu,9neq,sk91,hdnq,8m3,52bf,141,1aymp,cmb6,13qg,fglf,5bf7,9fp8,s3oy,tnbn,8d5,cfew,4i0o,6m95,7j7,5drs,c11b,533v,932m,exj5,6m70,1t2p,55v6,8ty9,2nlr,khzw,a1if,8ii6,sqf2,m5yh,gf4,a5ex,aeka,lgkl,52kl,7mht,6oc8,iinx,3qek,8g05,gcr8,aag5,jwot,14jq,7aco,d8ta,g42b,29fm,13be,ctb,svgs,163q,2bqr,sac,6t66,6das,rgln,oddz,205q,29dr,39pi,6rs6,auuv,a0y5,5py,1jvl,7qbk,38pk,g5ma,o9w2,1h4k,5kot,3ptq,5g3d,5kuo,4268,gsl,sbi,873c,a0cr,hbhw,tu2,adwd,7ncg,z3n,8e82,fo2n,5j69,7alu,fpl,7umf,l9x6,bx09,sm66,jcen,ojr7,vv8m,31q0,hblw,263m,9oab,72nf,7k8a,2h8q,bz6i,4ext,dwbb,7av0,8gf,55pt,hpx4,5lgz,uq4,1fdx,955a,3su3,5sjy,2kuc,1l4j,aw0r,8byk,kpim,ybqq,1rwg,1btga,2sb,e9hh,crgg,6y07,fs3m,479s,bgrl,2eby,32zm,9i2e,446n,6ed2,ksix,44wo,6fpv,7jxa';
let BOOKSET=null;
const fnv=t=>{let h=0x811c9dc5;for(let i=0;i<t.length;i++){h^=t.charCodeAt(i);h=Math.imul(h,0x01000193)>>>0}return h>>>0};
function inBook(fen){
  if(!BOOKSET){BOOKSET=new Set();let v=0;BOOK_RAW.split(',').forEach(t=>{v+=parseInt(t,36);BOOKSET.add(v>>>0)})}
  return BOOKSET.has(fnv(fen.split(' ').slice(0,3).join(' ')));
}
function openPlatformAccount(){
  ACCESS.setup=true;
  show('perfil');
  setTimeout(()=>{const u=$('#user');if(u)u.focus()},60);
}
function openGambitoAccount(){
  ACCESS.setup=true;
  show('perfil');
  setTimeout(()=>{const e=$('#cloud-auth-form');if(e)e.scrollIntoView({block:'center'})},60);
}
const CL={
  brilliant:{n:'Brilhante',s:'!!',c:'#1BACA6',t:'é um lance brilhante'},
  great:{n:'Ótimo',s:'!',c:'#5C8BB0',t:'é um ótimo lance'},
  best:{n:'Melhor',s:'★',c:'#6E9B3E',t:'é o melhor lance'},
  excellent:{n:'Excelente',s:'✓',c:'#8DB04A',t:'é um lance excelente'},
  good:{n:'Bom',s:'•',c:'#A8B88B',t:'é um bom lance'},
  book:{n:'Livro',s:'📖',c:'#A88B6A',t:'é um lance de livro (teoria de abertura)'},
  inacc:{n:'Imprecisão',s:'?!',c:'#E3B21E',t:'é uma imprecisão'},
  mistake:{n:'Erro',s:'?',c:'#E58F2A',t:'é um erro'},
  blunder:{n:'Erro grave',s:'??',c:'#C93A32',t:'é um erro grave'}
};
const inkOn=h=>{const v=[1,3,5].map(i=>parseInt(h.slice(i,i+2),16)/255).map(x=>x<=.03928?x/12.92:Math.pow((x+.055)/1.055,2.4)),L=.2126*v[0]+.7152*v[1]+.0722*v[2];return (1.05)/(L+.05)>=(L+.05)/(0.0132+.05)?'#fff':'#2A1B12'}; // texto claro ou escuro, o que contrastar mais
const bdg=(c,on)=>`<span class="bd${on?' bdg':''}" style="background:${CL[c].c};color:${inkOn(CL[c].c)}">${CL[c].s}</span>`;
function san(fen,u,n=4){const g=new Chess(fen),o=[];for(const x of u.split(' ').slice(0,n)){const m=mv(g,x);if(!m)break;o.push(m.san)}return o.join(' ')}

/* ---------- tabuleiro ---------- */
function Board(el,onMove){
  const b={g:new Chess(),sel:null,moves:[],last:null,hint:null,flip:false,lock:false,badge:null,arrow:null,planArrows:[],planSquares:[],pend:null,mark:null,focusSq:'e1'};
  el.setAttribute('role',onMove?'group':'img');
  el.setAttribute('aria-label',onMove?(IS_EN?'Chessboard. Use arrow keys to navigate, then Enter or Space to select a square.':'Tabuleiro de xadrez. Use as setas para navegar e Enter ou Espaço para selecionar uma casa.'):(IS_EN?'Sample chessboard':'Tabuleiro de exemplo'));
  b.draw=()=>{
    const restoreFocus=el.contains(document.activeElement),rows=b.g.board();let h='';
    for(let r=0;r<8;r++)for(let c=0;c<8;c++){
      const rr=b.flip?7-r:r,cc=b.flip?7-c:c,f='abcdefgh'[cc],rk=8-rr,sq=f+rk,p=rows[rr][cc];
      let cls='sq '+((rr+cc)%2?'d':'l');
      if(onMove&&!b.lock&&p&&p.color===b.g.turn())cls+=' own';
      if(b.last&&b.last.includes(sq))cls+=' last';
      if(sq===b.sel)cls+=' sel';
      if(b.hint===sq)cls+=' hint';
      if(b.planSquares&&b.planSquares.includes(sq))cls+=' plan';
      if(b.mark&&b.mark.sq===sq)cls+=b.mark.ok?' mk-y':' mk-n';
      const t=b.moves.find(m=>m.to===sq);
      if(t)cls+=(t.captured||t.flags.includes('e'))?' cap':' dot';
      const piece=p?(IS_EN?{w:'white',b:'black'}[p.color]+' '+{p:'pawn',n:'knight',b:'bishop',r:'rook',q:'queen',k:'king'}[p.type]:{w:'brancas',b:'pretas'}[p.color]+' '+{p:'peão',n:'cavalo',b:'bispo',r:'torre',q:'dama',k:'rei'}[p.type]):(IS_EN?'empty':'vazia');
      h+=(onMove?`<button type="button" class="${cls}" data-sq="${sq}" aria-label="${sq}, ${piece}" tabindex="${sq===b.focusSq?'0':'-1'}">`:`<div class="${cls}" aria-hidden="true">`)+(c===0?`<i class="co rk">${rk}</i>`:'')+(r===7?`<i class="co fl">${f}</i>`:'')+
        (p?`<b class="pc p-${p.color}${p.type.toUpperCase()}"></b>`:'')+(b.badge&&b.badge.sq===sq?bdg(b.badge.c,1):'')+(b.mark&&b.mark.sq===sq?`<span class="bd mk ${b.mark.ok?'y':'n'}">${b.mark.ok?'✓':'✕'}</span>`:'')+(onMove?'</button>':'</div>');
    }
    const P=s=>{const ci='abcdefgh'.indexOf(s[0]),rk=+s[1];return [(b.flip?7-ci:ci)+.5,(b.flip?rk-1:8-rk)+.5]};
    if(b.arrow){
      const [x1,y1]=P(b.arrow[0]),[x2,y2]=P(b.arrow[1]),d=Math.hypot(x2-x1,y2-y1)||1,ux=(x2-x1)/d,uy=(y2-y1)/d;
      h+=`<svg class="ov" viewBox="0 0 8 8"><defs><marker id="ah" markerWidth="3.2" markerHeight="4" refX="1.6" refY="2" orient="auto"><path d="M0,0 L3.2,2 L0,4z" fill="#6E9B3E"/></marker></defs><line x1="${x1}" y1="${y1}" x2="${x2-ux*.32}" y2="${y2-uy*.32}" stroke="#6E9B3E" stroke-width=".17" stroke-linecap="round" opacity=".85" marker-end="url(#ah)"/></svg>`;
    }
    if(b.planArrows&&b.planArrows.length){
      h+=`<svg class="ov plan-arrows" viewBox="0 0 8 8"><defs><marker id="aph" markerWidth="3.2" markerHeight="4" refX="1.6" refY="2" orient="auto"><path d="M0,0 L3.2,2 L0,4z" fill="#E0A43A"/></marker></defs>${b.planArrows.map(a=>{
        const [x1,y1]=P(a[0]),[x2,y2]=P(a[1]),d=Math.hypot(x2-x1,y2-y1)||1,ux=(x2-x1)/d,uy=(y2-y1)/d;
        return `<line x1="${x1}" y1="${y1}" x2="${x2-ux*.32}" y2="${y2-uy*.32}" stroke="#E0A43A" stroke-width=".13" stroke-linecap="round" opacity=".9" marker-end="url(#aph)"/>`;
      }).join('')}</svg>`;
    }
    el.innerHTML=h;
    if(restoreFocus){const focus=el.querySelector(`[data-sq="${b.focusSq}"]`);if(focus)focus.focus({preventScroll:true})}
  };
  const promoUI=()=>{
    const w=b.g.turn(),nm=IS_EN?{q:'queen',r:'rook',b:'bishop',n:'knight'}:{q:'dama',r:'torre',b:'bispo',n:'cavalo'};
    el.insertAdjacentHTML('beforeend',`<div class="promo">${['q','r','b','n'].map(t=>`<button class="pm" data-pr="${t}" aria-label="Promover para ${nm[t]}"><b class="pc p-${w}${t.toUpperCase()}"></b></button>`).join('')}</div>`);
    const first=el.querySelector('.pm');if(first)first.focus();
  };
  b.tryMove=(from,to)=>{
    const c=b.moves.filter(m=>m.from===from&&m.to===to);if(!c.length)return false;
    if(c[0].promotion){b.pend=c;promoUI();return true}
    b.sel=null;b.moves=[];onMove(c[0]);return true;
  };
  el.addEventListener('keydown',e=>{
    const cell=e.target.closest('.sq');if(!cell)return;
    const cells=[...el.querySelectorAll('.sq')],index=cells.indexOf(cell),row=Math.floor(index/8),col=index%8;
    const next={ArrowLeft:col?index-1:index,ArrowRight:col<7?index+1:index,ArrowUp:row?index-8:index,ArrowDown:row<7?index+8:index}[e.key];
    if(next!==undefined){e.preventDefault();e.stopPropagation();b.focusSq=cells[next].dataset.sq;cells[next].focus();return}
    if(e.key!=='Enter'&&e.key!==' ')return;
    e.preventDefault();e.stopPropagation();
    const sq=cell.dataset.sq;
    if(b.lock||!onMove)return;
    if(b.sel&&b.sel!==sq){b.focusSq=sq;if(b.tryMove(b.sel,sq)){const target=el.querySelector(`[data-sq="${sq}"]`);if(target)target.focus();return}}
    const p=b.g.get(sq);
    if(p&&p.color===b.g.turn()){b.sel=sq;b.moves=b.g.moves({square:sq,verbose:true})}
    else if(b.sel||b.moves.length){b.sel=null;b.moves=[]}
    b.focusSq=sq;b.draw();
    const target=el.querySelector(`[data-sq="${sq}"]`);if(target)target.focus();
  });
  el.addEventListener('click',e=>{
    const pm=e.target.closest('.pm');if(!pm||!b.pend)return;
    const m=b.pend.find(x=>x.promotion===pm.dataset.pr);
    b.pend=null;b.sel=null;b.moves=[];
    if(m)onMove(m);else b.draw();
  });
  if(onMove)el.classList.add('live');
  let dr=null;
  el.addEventListener('pointerdown',e=>{
    if(e.button>0)return;
    const pm=e.target.closest('.pm');
    if(b.pend){
      const m=pm&&b.pend.find(x=>x.promotion===pm.dataset.pr);
      b.pend=null;b.sel=null;b.moves=[];
      if(m)onMove(m);else b.draw();
      return;
    }
    if(b.lock||!onMove)return;
    const s=e.target.closest('.sq');if(!s)return;
    const sq=s.dataset.sq;
    b.focusSq=sq;
    if(b.sel&&b.sel!==sq&&b.tryMove(b.sel,sq))return;
    const p=b.g.get(sq);
    if(p&&p.color===b.g.turn()){
      const was=b.sel===sq;
      b.sel=sq;b.moves=b.g.moves({square:sq,verbose:true});b.draw();
      const pc=el.querySelector(`[data-sq="${sq}"] .pc`);
      if(pc){dr={sq,was,id:e.pointerId,x:e.clientX,y:e.clientY,moved:false,pc,ghost:null,w:0};try{el.setPointerCapture(e.pointerId)}catch(_){}e.preventDefault()}
    }else if(b.sel||b.moves.length){b.sel=null;b.moves=[];b.draw()}
  });
  el.addEventListener('pointermove',e=>{
    if(!dr||e.pointerId!==dr.id)return;
    if(!dr.moved){
      if(Math.hypot(e.clientX-dr.x,e.clientY-dr.y)<5)return;
      dr.moved=true;const r=dr.pc.getBoundingClientRect();dr.w=r.width;
      const g=document.createElement('div');g.className=dr.pc.className;
      g.style.cssText=`position:fixed;inset:auto;left:0;top:0;width:${r.width}px;height:${r.height}px;z-index:1000;pointer-events:none;background-size:100% 100%;background-repeat:no-repeat`;
      document.body.appendChild(g);dr.ghost=g;dr.pc.style.opacity='.3';
    }
    dr.ghost.style.transform=`translate(${e.clientX-dr.w/2}px,${e.clientY-dr.w/2}px)`;
  });
  const end=(e,cancel)=>{
    if(!dr||e.pointerId!==dr.id)return;
    const d=dr;dr=null;
    try{el.releasePointerCapture(d.id)}catch(_){}
    if(d.ghost)d.ghost.remove();
    d.pc.style.opacity='';
    if(!d.moved){if(d.was){b.sel=null;b.moves=[];b.draw()}return}
    if(cancel){b.draw();return}
    const t=document.elementFromPoint(e.clientX,e.clientY),s=t&&t.closest&&t.closest('.sq');
    if(s&&el.contains(s)&&s.dataset.sq!==d.sq&&b.tryMove(d.sq,s.dataset.sq))return;
  };
  el.addEventListener('pointerup',e=>end(e,false));
  el.addEventListener('pointercancel',e=>end(e,true));
  return b;
}
const ROUTES=new Set(['inicio','perfil','seguindo','analise','problemas','aberturas','opening-study','parrot','privacidade','termos']);
function routeFromHash(){
  const route=location.hash.startsWith('#/')?location.hash.slice(2):'';
  if(route==='opening-engine'){
    history.replaceState({route:'aberturas'},'','#/aberturas');
    return 'aberturas';
  }
  return ROUTES.has(route)?route:'inicio';
}
function parrotMount(){
  const work=$('#puzzle-work'),host=$('#parrot-work');
  if(work&&host&&work.parentElement!==host)host.append(work);
}
function parrotUnmount(){
  const work=$('#puzzle-work'),home=$('#puzzle-work-home');
  if(work&&home&&work.parentElement!==home)home.append(work);
}
function openingMount(t){
  const work=$('#opening-work'),home=$('#opening-work-home');
  const host=t==='opening-study'?$('#opening-study-work'):t==='opening-engine'?$('#opening-engine-work'):home;
  if(work&&host&&work.parentElement!==host)host.append(work);
  if(home)home.hidden=t==='aberturas';
}
function show(t,updateRoute=true){
  if(t==='opening-engine')t='aberturas';
  if(!ROUTES.has(t))return;
  if(ACCESS.ready&&!ACCESS.unlocked&&t!== 'inicio'&&t!== 'perfil')t='inicio';
  const wasParrot=$('#parrot')?.classList.contains('on');
  if(t==='parrot')parrotMount();
  else if(wasParrot)parrotUnmount();
  const wasOpening=$('#opening-study')?.classList.contains('on')||$('#opening-engine')?.classList.contains('on');
  if(t==='aberturas'||t==='opening-study'||t==='opening-engine')openingMount(t);
  else if(wasOpening)openingMount('aberturas');
  if(updateRoute&&location.hash!==`#/${t}`)history.pushState({route:t},'','#/'+t);
  document.querySelectorAll('section').forEach(s=>s.classList.toggle('on',s.id===t));
  const active=t==='opening-study'||t==='opening-engine'?'aberturas':t;
  document.querySelectorAll('nav [data-t]').forEach(b=>{const on=b.dataset.t===active;b.classList.toggle('on',on);if(on)b.setAttribute('aria-current','page');else b.removeAttribute('aria-current')});
  scrollTo(0,0);
  if(t==='analise'){if(A.v)showV();else go(A.i)}
  if(t==='inicio')renderOnb();
  if(t==='aberturas')renderOpeningChoice();
  if(t==='opening-study'){if(!['learn','mem','quiz'].includes(O.mode))O.mode='learn';oOpen()}
  if(t==='opening-engine')engineStart();
  if(t==='seguindo'){renderF();if(F.cur&&!F.cache[F.cur])loadF(F.cur)}
  if(t==='parrot'&&Z.mode==='new'&&Z.wp&&!Z.wp.completedAt){Z.mode='packtrain';nextZ()}
}
function updateAccessUI(){
  ACCESS.ready=true;
  ACCESS.unlocked=!!(CLOUD_STATE.user||P.cur);
  const nav=$('nav');if(nav)nav.hidden=!ACCESS.unlocked;
  if(!ACCESS.unlocked&&location.hash!== '#/inicio'&&location.hash!== '#/perfil')show('inicio',true);
  if(ACCESS.unlocked&&ACCESS.setup){ACCESS.setup=false;show('inicio')}
  renderHome();
}
document.querySelectorAll('nav [data-t], [data-route]').forEach(link=>link.addEventListener('click',event=>{
  if(event.button!==0||event.metaKey||event.ctrlKey||event.shiftKey||event.altKey)return;
  event.preventDefault();
  show(link.dataset.t||link.dataset.route);
}));
addEventListener('popstate',()=>show(routeFromHash(),false));

/* ---------- início ---------- */
const HB=Board($('#hb'));
HB.g=new Chess('r1bq1rk1/pp2bppp/2n1pn2/2pp4/3P1B2/2P1PN2/PP1NBPPP/R2Q1RK1 w - - 0 9');HB.last=['e1','g1'];HB.draw();
const LB=Board($('#landing-board'));
LB.g=new Chess('r1bq1rk1/pp2bppp/2n1pn2/2pp4/3P1B2/2P1PN2/PP1NBPPP/R2Q1RK1 w - - 0 9');LB.last=['e1','g1'];LB.draw();
$('#landing-board').setAttribute('aria-label',IS_EN?'Sample analyzed game':'Exemplo de partida analisada');

/* ---------- motor (Stockfish.js em Web Worker) ---------- */
// Motor principal: Stockfish 17.1 (NNUE, WebAssembly, versão leve de 1 thread). Reserva: Stockfish 10 (asm.js).
const SF17=['https://cdn.jsdelivr.net/npm/stockfish@17.1.0/src/stockfish-17.1-lite-single-03e3232','https://unpkg.com/stockfish@17.1.0/src/stockfish-17.1-lite-single-03e3232'];
const SFURLS=['https://cdn.jsdelivr.net/npm/stockfish.js@10.0.2/stockfish.js','https://cdnjs.cloudflare.com/ajax/libs/stockfish.js/10.0.2/stockfish.js'];
const SF={w:null,bad:false,ready:null,name:''};
// busca por PROFUNDIDADE fixa (não por tempo): todas as posições recebem a mesma qualidade de busca, em qualquer aparelho
const DEPTH={sf17:{250:12,600:15,1500:18},sf10:{250:9,600:12,1500:14}};
const CAP={250:5000,600:10000,1500:30000}; // limite de segurança por posição (ms)
const sfName=()=>SF.name==='sf17'?'Stockfish 17':'Stockfish 10 (motor reserva)';
function sfBoot(code,hash,limit){
  return new Promise(res=>{
    let w,t;
    try{w=new Worker(URL.createObjectURL(new Blob([code],{type:'application/javascript'}))+(hash||''))}catch(e){return res(null)}
    const fail=()=>{clearTimeout(t);try{w.terminate()}catch(e){}res(null)};
    t=setTimeout(fail,limit);w.onerror=fail;
    w.onmessage=e=>{if(String(e.data)==='uciok'){clearTimeout(t);w.onerror=null;w.onmessage=null;res(w)}};
    w.postMessage('uci');
  });
}
function sfInit(){
  if(SF.ready)return SF.ready;
  SF.ready=(async()=>{
    const msg=(t,type='busy')=>{const e=$('#amsg');if(e&&vis())e.textContent=t;appFeedback(t,type)};
    msg('Carregando o Stockfish 17 (cerca de 7 MB, só na primeira vez)…');
    for(const u of SF17){
      if(SF.w)break;
      const w=await sfBoot('importScripts('+JSON.stringify(u+'.js')+');','#'+encodeURIComponent(u+'.wasm'),30000);
      if(w){SF.w=w;SF.name='sf17'}
    }
    if(!SF.w){
      msg('Não consegui carregar o Stockfish 17. Usando o motor reserva…');
      const code='var U='+JSON.stringify(SFURLS)+';for(var i=0;i<U.length;i++){try{importScripts(U[i]);break}catch(e){}}';
      const w=await sfBoot(code,'',25000);
      if(w){SF.w=w;SF.name='sf10'}
    }
    if(!SF.w){SF.bad=true;msg(IS_EN?'Could not load Stockfish.':'Não foi possível carregar o Stockfish.','bad');return}
    SF.w.postMessage('setoption name MultiPV value 2');
    if(SF.name==='sf17')SF.w.postMessage('setoption name Hash value 32');
    msg(IS_EN?'Stockfish ready.':'Stockfish pronto.','ok');
    setTimeout(()=>{const e=$('#amsg');if(e&&e.textContent=== (IS_EN?'Stockfish ready.':'Stockfish pronto.'))e.textContent=''},1800);
  })();
  return SF.ready;
}
async function sfEval(fen,lv){
  await sfInit();if(SF.bad)return null;
  const depth=DEPTH[SF.name][lv]||DEPTH[SF.name][600],cap=CAP[lv]||10000;
  return new Promise(res=>{
    const L={};let done=false,t=0;
    const fin=()=>{if(done)return;done=true;clearTimeout(t);SF.w.removeEventListener('message',h);res(L[1]?{r:L[1],r2:L[2]||null}:null)};
    // passou do limite: pede 'stop' e espera o 'bestmove' (evita que ele vaze para a próxima posição)
    t=setTimeout(()=>{try{SF.w.postMessage('stop')}catch(e){}t=setTimeout(fin,3000)},cap);
    const h=e=>{
      const s=String(e.data);
      if(s.startsWith('info')){
        const sc=/ score (cp|mate) (-?\d+)/.exec(s),pv=/ pv (.+)$/.exec(s);
        if(sc&&pv&&!/bound/.test(s)){const m=/multipv (\d+)/.exec(s),d=/ depth (\d+)/.exec(s);L[m?m[1]:1]={t:sc[1],v:+sc[2],pv:pv[1],d:d?+d[1]:0}}
      }else if(s.startsWith('bestmove'))fin();
    };
    SF.w.addEventListener('message',h);
    SF.w.postMessage('position fen '+fen);SF.w.postMessage('go depth '+depth);
  });
}
async function evalFen(fen,lv){
  const g=new Chess(fen),turn=g.turn();
  if(g.in_checkmate())return {cp:turn==='w'?-10000:10000,final:1,pv:''};
  if(g.game_over())return {cp:0,final:1,pv:''};
  const o=await sfEval(fen,lv);
  if(!o)return null;
  const s=turn==='w'?1:-1,cv=r=>r.t==='cp'?{cp:r.v*s}:{mate:r.v*s};
  return {...cv(o.r),pv:o.r.pv,d:o.r.d,alt:o.r2?{...cv(o.r2),mv:o.r2.pv.split(' ')[0]}:null};
}
let Q=Promise.resolve();
const ev=(fen,ms)=>(Q=Q.then(()=>evalFen(fen,ms||+$('#spd').value).catch(()=>null)));
const win=(e,side)=>{
  const w=e.mate!=null?(e.mate>0?100:0):50+50*(2/(1+Math.exp(-0.00368208*e.cp))-1);
  return side==='b'?100-w:w;
};
const fmt=e=>e.final?(e.cp>0?'1-0':e.cp<0?'0-1':'½'):e.mate!=null?'M'+Math.abs(e.mate):(e.cp>0?'+':'')+(e.cp/100).toFixed(1);

/* ---------- análise ---------- */
const SAMPLE='[White "Paul Morphy"]\n[Black "Duque de Brunswick e Conde Isouard"]\n[Result "1-0"]\n\n1. e4 e5 2. Nf3 d6 3. d4 Bg4 4. dxe5 Bxf3 5. Qxf3 dxe5 6. Bc4 Nf6 7. Qb3 Qe7 8. Nc3 c6 9. Bg5 b5 10. Nxb5 cxb5 11. Bxb5+ Nbd7 12. O-O-O Rd8 13. Rxd7 Rxd7 14. Rd1 Qe6 15. Bxd7+ Nxd7 16. Qb8+ Nxb8 17. Rd8# 1-0';
const AB=Board($('#ab'),m=>userMove(m));
let A={h:[],f:[new Chess().fen()],i:0,E:[],P:[],C:[],done:false,meta:{w:'Brancas',b:'Pretas',wr:'',br:''}};
function getE(i,L=A){
  if(L.E[i]!==undefined)return Promise.resolve(L.E[i]);
  if(L.P[i])return L.P[i];
  const fen=L.f[i];
  return L.P[i]=ev(fen).then(e=>{if(L.f[i]===fen)L.E[i]=e;return e});
}
const toPGN=s=>s.split(' ').map((m,i)=>i%2?m:`${i/2+1}. ${m}`).join(' ');

function loadPGN(txt,meta){
  const g=new Chess();
  if(!txt||!txt.trim()||!g.load_pgn(txt.trim(),{sloppy:true})){$('#amsg').textContent='Não consegui ler esse PGN. Cole a partida completa, com os lances numerados.';return false}
  const hd=g.header(),h=g.history({verbose:true}),r=new Chess(),f=[r.fen()];
  h.forEach(m=>{r.move(m.san);f.push(r.fen())});
  A={h,f,i:0,E:[],P:[],C:[],done:false,meta:meta||{w:hd.White||'Brancas',b:hd.Black||'Pretas',wr:hd.WhiteElo||'',br:hd.BlackElo||''}};
  $('#rev').style.display='none';$('#gr').style.display='none';$('#rbtn').disabled=false;$('#rbtn').textContent='Revisar partida';$('#prog').style.display='none';
  $('#amsg').textContent=h.length+' lances carregados. Clique em "Revisar partida" para classificar todos os lances.';
  AB.flip=!!(meta&&meta.flip);bars();go(0);return true;
}
function bars(){
  const m=A.meta,t=AB.flip?'w':'b';
  const row=c=>`<span class="chip ${c}"></span><b>${esc(c==='w'?m.w:m.b)}</b><span class="mut">${esc((c==='w'?m.wr:m.br)||'')}</span>`;
  $('#bt').innerHTML=row(t);$('#bb').innerHTML=row(t==='w'?'b':'w');
  $('#eb').classList.toggle('fl',AB.flip);
}
function flipB(){AB.flip=!AB.flip;bars();paint()}
const vis=()=>$('#analise').classList.contains('on');
function go(i){
  A.v=null;$('#vx').hidden=true;
  A.i=Math.max(0,Math.min(A.f.length-1,i));
  const k=A.i,a=A;
  AB.g=new Chess(A.f[k]);const m=A.h[k-1];AB.last=m?[m.from,m.to]:null;
  paint();renderList();updateCur();
  if(!A.h.length)return;
  if(!vis())return; // só liga o motor quando a aba está visível
  Promise.all([getE(k),k?getE(k-1):0]).then(()=>{if(A===a&&!A.v&&A.i===k)paint()});
}
/* variações: jogar lances livres a partir de qualquer posição */
function showV(){
  const v=A.v;$('#vx').hidden=false;
  AB.g=new Chess(v.f[v.i]);const m=v.h[v.i-1];AB.last=m?[m.from,m.to]:null;
  paint();renderList();
  if(!vis())return;
  const i=v.i;
  Promise.all([getE(i,v),i?getE(i-1,v):0]).then(()=>{if(A.v===v&&v.i===i){paint();renderList()}});
}
function userMove(m){
  const same=(x,y)=>x&&x.from===y.from&&x.to===y.to&&(x.promotion||'')===(y.promotion||'');
  if(!A.v){
    const i=A.i;
    if(same(A.h[i],m))return go(i+1);
    A.v={base:i,h:[],f:[A.f[i]],E:[A.E[i]],P:[],C:[],i:0};
  }else{
    const v=A.v;
    if(v.i<v.h.length){
      if(same(v.h[v.i],m)){v.i++;return showV()}
      v.h.length=v.i;v.f.length=v.i+1;v.E.length=v.i+1;v.P.length=v.i+1;v.C=[];
    }
  }
  const v=A.v,g=new Chess(v.f[v.i]),mm=g.move({from:m.from,to:m.to,promotion:m.promotion});
  if(!mm)return;
  pieceSound(true);
  v.h.push(mm);v.f.push(g.fen());v.i=v.f.length-1;showV();
}
function step(d){
  if(A.v){const v=A.v,n=v.i+d;
    if(n<0){A.v=null;return go(v.base)}
    if(n>v.f.length-1)return;
    v.i=n;return showV()}
  go(A.i+d);
}
function jump(t){
  if(A.v){if(t==='start'){A.v=null;return go(0)}A.v.i=A.v.f.length-1;return showV()}
  go(t==='start'?0:A.f.length-1);
}
function goV(j){if(A.v){A.v.i=j;showV()}}
function exitV(){if(A.v){const b=A.v.base;A.v=null;go(b)}}
const pawns=e=>e.mate!=null?(e.mate>0?10:-10):Math.max(-10,Math.min(10,e.cp/100));
function setBar(e){ // escala linear: barra cheia = +10 (brancas) ou -10 (pretas)
  const p=e?pawns(e):0,lead=p>=0,fl=AB.flip;
  $('#evi').style.height=(50+p*5)+'%';
  const l=$('#evl');l.textContent=e?fmt(e):'';
  l.className='evl '+((lead!==fl)?'b':'t')+' '+(lead?'dk':'lt');
}
function clsOf(k,a=A){
  if(a.C[k])return a.C[k];
  const x=a.E[k],y=a.E[k+1];if(!x||!y)return null;
  const m=a.h[k],side=m.color,wb=win(x,side),u=uci(m);
  const best=x.pv?x.pv.split(' ')[0]:'',isBest=u===best;
  // cada posição é uma busca independente; por isso o lance que o próprio motor escolheu nunca perde chance,
  // e o 2º lance da busca é comparado dentro da mesma busca (sem ruído entre posições)
  let wa=win(y,side);if(x.alt&&x.alt.mv===u)wa=win(x.alt,side);
  const loss=isBest?0:Math.max(0,wb-wa);
  // lance de teoria (a posição resultante existe em linhas nomeadas de abertura) não é imprecisão; erros graves continuam sendo erros
  let c=(loss<=10&&inBook(a.f[k+1]))?'book':loss>20?'blunder':loss>10?'mistake':loss>5?'inacc':(isBest||loss<=.5)?'best':loss<=2?'excellent':'good';
  if(c==='best'||c==='excellent'){
    const pv=a.h[k-1],recap=pv&&pv.captured&&pv.to===m.to&&m.captured;
    if(!recap){
      if(x.alt&&wb-win(x.alt,side)>=12&&wb<92&&(isBest||loss<=1))c='great';
      if(loss<=2&&wb<=85&&wa>=45&&sac(k,a))c='brilliant';
    }
  }
  const bk=c==='book';
  return a.C[k]={c,loss:bk?0:loss,best,acc:bk?100:Math.max(0,Math.min(100,103.1668*Math.exp(-0.04354*loss)-3.1669))};
}
function sac(k,a=A){
  const m=a.h[k];if(VAL[m.piece]<3)return false;
  if(m.captured&&VAL[m.captured]>=VAL[m.piece]-1)return false;
  const g=new Chess(a.f[k+1]),caps=g.moves({verbose:true}).filter(x=>x.to===m.to&&x.captured);
  return caps.some(x=>{
    if(VAL[x.piece]<=VAL[m.piece]-2)return true;
    const h=new Chess(a.f[k+1]);h.move(x);
    return !h.moves({verbose:true}).some(y=>y.to===m.to&&y.captured);
  });
}
function paint(){
  const L=A.v||A,i=L.i,e=L.E[i],m=L.h[i-1];let main=A.v?'Início da variação':'Posição inicial',sub='',ico='',line='';
  AB.badge=null;AB.arrow=null;
  if(!A.h.length&&!A.v)main='Carregue uma partida para começar';
  else{
    if(i){main=m.san;const r=clsOf(i-1,L);
      if(r){ico=bdg(r.c);main=`${m.san} ${CL[r.c].t}`;AB.badge={sq:m.to,c:r.c};
        if(['inacc','mistake','blunder'].includes(r.c)&&r.best)sub='Era melhor '+san(L.f[i-1],r.best,1)}}
    if(e&&e.pv){line='Linha do motor: '+san(L.f[i],e.pv,5);
      if($('#arr').checked){const u=e.pv.split(' ')[0];AB.arrow=[u.slice(0,2),u.slice(2,4)]}}
    else if(e===undefined)line=vis()?'Avaliando…':'';
    else if(e===null)line='Motor indisponível. Verifique a conexão e recarregue a página.';
  }
  AB.draw();setBar(e);
  $('#coach').innerHTML=`<div class="ch">${ico}<div><b>${esc(main)}</b>${sub?`<div class="mut">${esc(sub)}</div>`:''}</div><span class="ev">${e?fmt(e):''}</span></div>${line?`<div class="mut" style="margin-top:6px">${esc(line)}</div>`:''}`;
}
function renderList(){
  const base=A.v?A.v.base:A.i;
  const cell=k=>{const r=A.done?clsOf(k):null;return `<button class="mv${k+1===base?' cur':''}" onclick="go(${k+1})">${r?bdg(r.c):''}${esc(A.h[k].san)}</button>`};
  let h='';
  for(let k=0;k<A.h.length;k+=2)h+=`<div class="mr"><span class="mn">${k/2+1}</span>${cell(k)}${A.h[k+1]?cell(k+1):'<span></span>'}</div>`;
  if(A.v){
    const v=A.v,fp=v.f[0].split(' '),num=+fp[5]||1,wt=fp[1]==='w';
    h+='<div class="vl"><span class="mn">Variação</span>'+v.h.map((m,j)=>{
      const n=num+(wt?Math.floor(j/2):Math.floor((j+1)/2)),pre=m.color==='w'?`${n}. `:j===0?`${n}... `:'';
      const r=clsOf(j,v);
      return `<button class="mv vm${j+1===v.i?' cur':''}" onclick="goV(${j+1})">${r?bdg(r.c):''}${pre}${esc(m.san)}</button>`}).join('')+'</div>';
  }
  const box=$('#ml');box.innerHTML=h;
  const c=box.querySelector(A.v?'.vm.cur':'.cur');if(c)box.scrollTop=c.offsetTop-box.clientHeight/2;
}
function updateCur(){const l=$('#gcur');if(l){const x=A.i/(A.f.length-1||1)*400;l.setAttribute('x1',x);l.setAttribute('x2',x)}}
async function review(){
  const a=A;if(a.h.length<1){$('#amsg').textContent='Carregue uma partida primeiro.';return}
  appFeedback(IS_EN?'Starting analysis…':'Iniciando análise…','busy',0);
  if(a.done){a.E=[];a.P=[];a.C=[];a.done=false}else a.C=[];
  $('#rbtn').disabled=true;$('#spd').disabled=true;$('#prog').style.display='block';$('#pbar').style.width='0';
  const end=()=>{$('#rbtn').disabled=false;$('#spd').disabled=false};
  for(let i=0;i<a.f.length;i++){
    if(A!==a){end();return}
    await getE(i);
    $('#pbar').style.width=((i+1)/a.f.length*100)+'%';
    $('#amsg').textContent=`Analisando posição ${i+1} de ${a.f.length}…`;
    appFeedback($('#amsg').textContent,'busy',(i+1)/a.f.length);
  }
  end();
  if(A!==a)return;
  if(!a.E.some(Boolean)){$('#amsg').textContent='Não foi possível carregar o Stockfish. Verifique a conexão com a internet e tente de novo.';$('#prog').style.display='none';return}
  a.done=true;$('#prog').style.display='none';$('#rbtn').textContent='Reanalisar';
  $('#amsg').textContent=`Revisão concluída com o ${sfName()}, profundidade ${DEPTH[SF.name][+$('#spd').value]||'?'}. Clique nos lances ou no gráfico para navegar.`;
  appFeedback($('#amsg').textContent,'ok');
  renderReview();renderList();paint();
  saveReview(a);
}
function renderReview(){
  const S={w:{n:0,a:0,c:{}},b:{n:0,a:0,c:{}}};
  A.h.forEach((m,k)=>{const r=clsOf(k);if(!r)return;const s=S[k%2?'b':'w'];s.c[r.c]=(s.c[r.c]||0)+1;if(r.c==='book')return;s.n++;s.a+=r.acc});
  const acc=s=>s.n?(s.a/s.n).toFixed(1)+'%':'–';
  $('#acw').textContent=acc(S.w);$('#acb').textContent=acc(S.b);
  $('#ct').innerHTML='<div class="cr hd"><span>Classificação</span><b>Brancas</b><b>Pretas</b></div>'+
    Object.keys(CL).map(c=>`<div class="cr"><span>${bdg(c)}${CL[c].n}</span><b class="${S.w.c[c]?'':'z'}">${S.w.c[c]||0}</b><b class="${S.b.c[c]?'':'z'}">${S.b.c[c]||0}</b></div>`).join('');
  const n=A.f.length,W=400,H=80,pts=[];
  for(let i=0;i<n;i++){const e=A.E[i];if(e)pts.push((i/(n-1||1)*W).toFixed(1)+','+(H-win(e,'w')/100*H).toFixed(1))}
  let dots='';
  A.h.forEach((m,k)=>{const r=clsOf(k);if(r&&['blunder','mistake','brilliant','great'].includes(r.c)&&A.E[k+1])
    dots+=`<circle cx="${(k+1)/(n-1)*W}" cy="${H-win(A.E[k+1],'w')/100*H}" r="3.6" fill="${CL[r.c].c}" stroke="#fff" stroke-width="1"/>`});
  $('#gr').innerHTML=`<rect width="${W}" height="${H}" fill="#2A1B12"/><polygon points="0,${H} ${pts.join(' ')} ${W},${H}" fill="#F3E9D6"/><line x1="0" x2="${W}" y1="${H/2}" y2="${H/2}" stroke="#8B7358" stroke-dasharray="3 3"/>${dots}<line id="gcur" y1="0" y2="${H}" stroke="#E0A43A" stroke-width="2"/>`;
  $('#gr').style.display='block';$('#rev').style.display='grid';updateCur();
}
$('#gr').onclick=e=>{const r=e.currentTarget.getBoundingClientRect();go(Math.round((e.clientX-r.left)/r.width*(A.f.length-1)))};
document.addEventListener('keydown',e=>{
  if(!$('#analise').classList.contains('on')||/TEXTAREA|INPUT|SELECT/.test(e.target.tagName)||e.altKey||e.ctrlKey||e.metaKey)return;
  const k={ArrowRight:()=>step(1),ArrowLeft:()=>step(-1),Home:()=>jump('start'),End:()=>jump('end'),Escape:()=>exitV()}[e.key];
  if(k){e.preventDefault();k()}
});
/* ---------- problemas (núcleo do solver) ---------- */
const THN={mate:'Mate (qualquer)',mateIn1:'Mate em 1',mateIn2:'Mate em 2',mateIn3:'Mate em 3',mateIn4:'Mate em 4',mateIn5:'Mate em 5 ou mais',
  backRankMate:'Mate do corredor',smotheredMate:'Mate sufocado',anastasiaMate:'Mate de Anastácia',arabianMate:'Mate árabe',bodenMate:'Mate de Boden',
  doubleBishopMate:'Mate dos dois bispos',dovetailMate:'Mate rabo de andorinha',hookMate:'Mate do gancho',
  fork:'Garfo',pin:'Cravada',skewer:'Espeto (skewer)',discoveredAttack:'Ataque descoberto',doubleCheck:'Xeque duplo',xRayAttack:'Ataque raio-X',
  attraction:'Atração',deflection:'Desvio',interference:'Interferência',clearance:'Liberação',intermezzo:'Lance intermediário',quietMove:'Lance silencioso',
  zugzwang:'Zugzwang',sacrifice:'Sacrifício',hangingPiece:'Peça pendurada',trappedPiece:'Peça presa',capturingDefender:'Captura do defensor',defensiveMove:'Lance defensivo',
  endgame:'Final (geral)',pawnEndgame:'Final de peões',rookEndgame:'Final de torres',bishopEndgame:'Final de bispos',knightEndgame:'Final de cavalos',
  queenEndgame:'Final de damas',queenRookEndgame:'Final de dama e torre',opening:'Abertura',middlegame:'Meio-jogo',
  advancedPawn:'Peão avançado',promotion:'Promoção',underPromotion:'Subpromoção',enPassant:'En passant',castling:'Roque',
  kingsideAttack:'Ataque no lado do rei',queensideAttack:'Ataque no lado da dama',exposedKing:'Rei exposto',attackingF2F7:'Ataque a f2/f7',
  oneMove:'Um lance',short:'Curto (2 lances)',long:'Longo (3 lances)',veryLong:'Muito longo (4+)',crushing:'Vantagem decisiva',advantage:'Obter vantagem',equality:'Igualar',mix:'Misto'};
const META=['master','masterVsMaster','superGM','mix'];
const LOCAL=[
  {id:'local-pastor',t:'Mate do pastor',fen:'r1bqkb1r/pppp1ppp/2n2n2/4p2Q/2B1P3/8/PPPP1PPP/RNB1K1NR w KQkq - 4 4',sol:['h5f7'],th:['mate','mateIn1','opening']},
  {id:'local-corredor',t:'Mate do corredor',fen:'6k1/5ppp/8/8/8/8/5PPP/R5K1 w - - 0 1',sol:['a1a8'],th:['mate','mateIn1','backRankMate']},
  {id:'local-sufocado',t:'Mate sufocado',fen:'6rk/6pp/8/6N1/8/8/8/6K1 w - - 0 1',sol:['g5f7'],th:['mate','mateIn1','smotheredMate']},
  {id:'local-garfo',t:'Garfo de cavalo',fen:'r3k3/8/8/3N4/8/8/8/4K3 w - - 0 1',sol:['d5c7','e8d7','c7a8'],th:['fork','short','endgame']},
  {id:'local-espeto',t:'Espeto de torre',fen:'8/8/8/1q2k3/8/8/8/6KR w - - 0 1',sol:['h1h5','e5e6','h5b5'],th:['skewer','short','endgame']}
];
let PZ=null,streak=0;
const PB=Board($('#pb'),m=>attempt(m));
const say=(t,c)=>{const f=$('#psay');f.textContent=t;f.className='fb '+(c||'')};
function setPuzzle(p,focus=false){
  if(PZ&&PZ.fail&&!PZ.logged)recordResult(PZ); // errou e seguiu em frente: conta como erro
  PZ={...p,s:0,fail:false,t0:Date.now(),logged:false};PB.g=new Chess(p.fen);PB.flip=PB.g.turn()==='b';PB.sel=PB.hint=null;PB.last=p.last||null;PB.moves=[];PB.badge=null;PB.lock=false;PB.pend=null;PB.mark=null;resetFx();
  $('#pt').textContent=p.t||'Problema tático';
  $('#ptags').innerHTML=(p.th||[]).filter(x=>!META.includes(x)).slice(0,6).map(x=>`<span class="tag">${esc(THN[x]||x)}</span>`).join('')+(p.r?`<span class="tag">nível ${p.r}</span>`:'');
  say((PB.g.turn()==='w'?'Vez das brancas: ':'Vez das pretas: ')+'encontre o melhor lance.');$('#psol').textContent='';PB.draw();
  if(focus)focusPuzzleBoard();
}
function finish(){
  PB.lock=true;PB.sel=null;PB.moves=[];PB.draw();
  if(PZ.fail)say('Resolvido, mas com erro ou ajuda. Vai para a revisão.','ok');
  else{say('Problema resolvido!','ok');$('#stk').textContent=++streak;cheer()}
  $('#pnext').classList.add('pulse');
  if(PZ.src==='lichess'||PZ.src==='catalog')$('#psol').innerHTML=`<a href="https://lichess.org/training/${esc(PZ.id)}" target="_blank" rel="noopener">Ver este problema no Lichess</a>`;
  recordResult();
}
function attempt(m){
  const g=PB.g,pz=PZ;
  if(uci(m)!==pz.sol[pz.s]){
    g.move(m);const mate=g.in_checkmate();
    if(mate){PB.last=[m.from,m.to];return finish()}
    g.undo();PB.sel=null;PB.moves=[];PB.draw();
    if(!pz.fail){pz.fail=true;streak=0;$('#stk').textContent=0}
    pieceSound(false);flash(m.to,false);
    return say('Esse não é o lance. Tente de novo.','bad');
  }
  g.move(m);PB.last=[m.from,m.to];PB.hint=null;PB.sel=null;PB.moves=[];pz.s++;flash(m.to,true);
  pieceSound(true);
  if(pz.s>=pz.sol.length){PB.draw();return finish()}
  PB.lock=true;PB.draw();say('Correto, continue.','ok');
  setTimeout(()=>{
    if(PZ!==pz)return; // o problema mudou durante a espera
    const o=mv(g,pz.sol[pz.s++]);PB.last=[o.from,o.to];PB.lock=false;
    if(pz.s>=pz.sol.length)finish();else PB.draw();
  },500);
}

/* feedback visual: marca ✓/✕ na casa, tremida no erro e comemoração ao resolver */
function vib(p){try{navigator.vibrate&&navigator.vibrate(p)}catch(e){}}
function flash(sq,ok){
  const mk=PB.mark={sq,ok};PB.draw();
  clearTimeout(flash.t);flash.t=setTimeout(()=>{if(PB.mark===mk){PB.mark=null;PB.draw()}},ok?700:900);
  if(!ok){const e=$('#pb');e.classList.remove('shake');void e.offsetWidth;e.classList.add('shake');vib([40,50,40])}
  else vib(12);
}
function cheer(){
  const w=$('#pwin'),cols=['#E0A43A','#6E9B3E','#C0533F','#3F7CAC','#F3E9D6'];
  let h='<div class="wn"><span class="wc">✓</span><b>Resolvido!</b></div>';
  for(let i=0;i<22;i++)h+=`<i class="cf" style="left:${(Math.random()*100).toFixed(1)}%;background:${cols[i%5]};animation-delay:${(Math.random()*.35).toFixed(2)}s;--dx:${Math.round(Math.random()*80-40)}px;--rot:${Math.round(Math.random()*540-270)}deg"></i>`;
  w.innerHTML=h;w.hidden=false;$('#pb').classList.add('done');vib([20,40,20,40,60]);
  clearTimeout(cheer.t);cheer.t=setTimeout(resetFx,1800);
}
function resetFx(){
  clearTimeout(cheer.t);const w=$('#pwin');if(w){w.hidden=true;w.innerHTML=''}
  const b=$('#pb');if(b)b.classList.remove('done','shake');
  const n=$('#pnext');if(n)n.classList.remove('pulse');
}
function hint(){if(!PZ||PZ.s>=PZ.sol.length||PB.lock)return;PB.hint=PZ.sol[PZ.s].slice(0,2);PB.draw()}
function sol(){
  if(!PZ||PZ.s>=PZ.sol.length)return;
  if(!confirm('Ver a solução conta como tentativa com ajuda e zera a sequência atual. Mostrar?'))return;
  PZ.fail=true;streak=0;$('#stk').textContent=0;
  $('#psol').textContent='Solução: '+san(PB.g.fen(),PZ.sol.slice(PZ.s).join(' '),6);
  say('Solução revelada. Esta tentativa será registrada com ajuda e sua sequência foi zerada.','bad');
  recordResult();
}
setPuzzle(LOCAL[0]);

/* =====================================================================
   PERFIL: banco local (IndexedDB), importação, sincronização, estatísticas
   ===================================================================== */
const SPN={bullet:'Bullet',blitz:'Blitz',rapid:'Rápida',classical:'Clássica',daily:'Diária'};
const SPO=['bullet','blitz','rapid','classical','daily'];
const PLN={lichess:'Lichess',chesscom:'chess.com'};
const TERM={mate:'Xeque-mate',resign:'Desistência',time:'Tempo',draw:'Empate',other:'Outros'};
const RL={W:'V',D:'E',L:'D'},RC={W:'#6E9B3E',D:'#9C8A70',L:'#C0533F'};
const PHN={o:'Abertura',m:'Meio-jogo',e:'Final'};
const fmtDate=t=>new Date(t).toLocaleDateString(LOC,{day:'2-digit',month:'short',year:'numeric'});
const fmtDT=t=>new Date(t).toLocaleString(LOC,{dateStyle:'short',timeStyle:'short'});
const spd=x=>x==='ultraBullet'?'bullet':x==='correspondence'?'daily':SPN[x]?x:'rapid';

/* ---------- IndexedDB (com fallback em memória) ---------- */
const DB={db:null,persist:false,syncing:false,opened:false,workspaceId:null,mem:{accounts:new Map(),games:new Map(),analyses:new Map(),puzzles:new Map(),plog:new Map()}};
const idb=r=>new Promise((ok,no)=>{r.onsuccess=()=>ok(r.result);r.onerror=()=>no(r.error)});
const profileStorageKey=key=>DB.workspaceId?'gb.user.'+encodeURIComponent(DB.workspaceId)+'.'+key:key;
const profileGet=key=>localStorage.getItem(profileStorageKey(key));
const profileSet=(key,value)=>localStorage.setItem(profileStorageKey(key),value);
async function dbOpen(workspaceId=null){
  DB.workspaceId=workspaceId;
  try{
    DB.db=await new Promise((ok,no)=>{
      const r=indexedDB.open(workspaceId?'gambito-user-'+workspaceId:'gambito',3);
      r.onupgradeneeded=()=>{const d=r.result,has=n=>d.objectStoreNames.contains(n);
        if(!has('accounts'))d.createObjectStore('accounts',{keyPath:'id'});
        if(!has('games'))d.createObjectStore('games',{keyPath:'id'}).createIndex('acc','acc');
        if(!has('analyses'))d.createObjectStore('analyses',{keyPath:'id'}).createIndex('acc','acc');
        if(!has('puzzles'))d.createObjectStore('puzzles',{keyPath:'id'});
        if(!has('plog'))d.createObjectStore('plog',{keyPath:'id'})};
      r.onsuccess=()=>ok(r.result);r.onerror=()=>no(r.error);r.onblocked=()=>no(new Error('blocked'));
    });
    DB.persist=true;
  }catch(e){DB.db=null;DB.persist=false}
}
const store=(n,m='readonly')=>DB.db.transaction(n,m).objectStore(n);
async function dbAll(n,acc){
  return (await dbAllRaw(n,acc)).filter(x=>!x.deleted);
}
async function dbAllRaw(n,acc){
  if(!DB.persist)return [...DB.mem[n].values()].filter(x=>!acc||x.acc===acc);
  return acc?idb(store(n).index('acc').getAll(acc)):idb(store(n).getAll());
}
async function dbGet(n,k){
  const row=DB.persist?await idb(store(n).get(k)):DB.mem[n].get(k);
  return row&&!row.deleted?row:undefined;
}
async function dbPut(n,arr){
  arr=[].concat(arr);if(!arr.length)return;
  if(!DB.syncing)arr.forEach(x=>{
    const now=Date.now(),previous=Number(x.cloudUpdatedAt)||0;
    x.cloudUpdatedAt=Math.max(now,Math.min(previous+1,now+240000));
  });
  if(!DB.persist){arr.forEach(x=>DB.mem[n].set(x.id,x));return}
  await new Promise((ok,no)=>{const t=DB.db.transaction(n,'readwrite'),s=t.objectStore(n);arr.forEach(x=>s.put(x));t.oncomplete=ok;t.onerror=t.onabort=()=>no(t.error)});
}
async function dbPutMany(collections){
  const entries=Object.entries(collections).filter(([,rows])=>rows.length);
  if(!entries.length)return;
  if(!DB.syncing)entries.forEach(([,rows])=>rows.forEach(row=>{
    const now=Date.now(),previous=Number(row.cloudUpdatedAt)||0;
    row.cloudUpdatedAt=Math.max(now,Math.min(previous+1,now+240000));
  }));
  if(!DB.persist){
    entries.forEach(([name,rows])=>rows.forEach(row=>DB.mem[name].set(row.id,row)));
    return;
  }
  await new Promise((ok,no)=>{
    const names=entries.map(([name])=>name),transaction=DB.db.transaction(names,'readwrite');
    entries.forEach(([name,rows])=>rows.forEach(row=>transaction.objectStore(name).put(row)));
    transaction.oncomplete=ok;transaction.onerror=transaction.onabort=()=>no(transaction.error);
  });
}
async function dbClear(n){
  const rows=(await dbAllRaw(n)).filter(x=>!x.deleted);
  if(rows.length)await dbPut(n,rows.map(x=>({...x,deleted:true,deletedAt:Date.now()})));
}
async function dbDelAcc(id){
  const [accounts,games,analyses]=await Promise.all([
    dbAllRaw('accounts'),dbAllRaw('games',id),dbAllRaw('analyses',id)
  ]);
  const account=accounts.find(x=>x.id===id&&!x.deleted);
  const now=Date.now();
  if(account)await dbPut('accounts',{...account,deleted:true,deletedAt:now});
  if(games.length)await dbPut('games',games.filter(x=>!x.deleted).map(x=>({...x,deleted:true,deletedAt:now})));
  if(analyses.length)await dbPut('analyses',analyses.filter(x=>!x.deleted).map(x=>({...x,deleted:true,deletedAt:now})));
}
async function dbClearLocal(){
  const names=['accounts','games','analyses','puzzles','plog'];
  if(!DB.persist){names.forEach(n=>DB.mem[n].clear());return}
  await new Promise((ok,no)=>{
    const t=DB.db.transaction(names,'readwrite');
    names.forEach(n=>t.objectStore(n).clear());
    t.oncomplete=ok;t.onerror=t.onabort=()=>no(t.error);
  });
}

/* ---------- estado ---------- */
const CLOUD_STATE={user:null,busy:false,unsubscribe:null,recovery:false};
const P={accs:[],cur:null,games:[],an:new Map(),ids:new Set(),busy:false,connecting:false,cancel:false,note:null,qa:null,qnote:null,reportCompare:null,
  f:{speed:'all',period:'all',col:'all',rated:'all'},opc:new Map(),opm:{tab:'eng'},opmRes:null,opmBusy:null,rf:'all',op:null,opAll:false,chart:null,show:30,bn:'3',bs:'250'};

/* ---------- rede ---------- */
async function getJSON(url){
  const r=await fetch(url);
  if(r.status===429)throw new Error('rate');
  if(r.status===404)throw new Error('notfound');
  if(!r.ok)throw new Error('http'+r.status);
  return r.json();
}
async function profLic(n){
  const u=await getJSON('https://lichess.org/api/user/'+encodeURIComponent(n)),pf=u.perfs||{};
  const map={bullet:'bullet',blitz:'blitz',rapid:'rapid',classical:'classical',correspondence:'daily'};
  const ratings=Object.keys(map).filter(k=>pf[k]&&pf[k].games>0).map(k=>({k:map[k],r:pf[k].rating,n:pf[k].games}));
  const pp=u.profile||{};
  return {name:u.username,url:u.url||'https://lichess.org/@/'+u.username,avatar:'',ratings,title:u.title||'',real:[pp.firstName,pp.lastName].filter(Boolean).join(' ')||pp.realName||''};
}
async function profChc(n){
  const b='https://api.chess.com/pub/player/'+encodeURIComponent(n.toLowerCase());
  const [p,s]=await Promise.all([getJSON(b),getJSON(b+'/stats').catch(()=>({}))]);
  const map={chess_bullet:'bullet',chess_blitz:'blitz',chess_rapid:'rapid',chess_daily:'daily'};
  const ratings=Object.keys(map).filter(k=>s[k]&&s[k].last).map(k=>{const rc=s[k].record||{};
    return {k:map[k],r:s[k].last.rating,n:(rc.win||0)+(rc.loss||0)+(rc.draw||0),peak:s[k].best?.rating}});
  return {name:p.username||n,url:p.url,avatar:p.avatar||'',ratings,title:p.title||'',real:p.name||''};
}
async function licFetch(a,params,onGame,onCount){
  const q=new URLSearchParams({opening:'true',moves:'true',tags:'false',clocks:'false',evals:'false',...params});
  const r=await fetch(`https://lichess.org/api/games/user/${encodeURIComponent(a.name)}?${q}`,{headers:{Accept:'application/x-ndjson'}});
  if(r.status===429)throw new Error('rate');
  if(!r.ok)throw new Error('http'+r.status);
  let n=0;
  const take=l=>{l=l.trim();if(!l)return;let j;try{j=JSON.parse(l)}catch(e){return}n++;onGame(j);onCount&&onCount(n)};
  if(r.body&&r.body.getReader){
    const rd=r.body.getReader(),dec=new TextDecoder();let buf='';
    for(;;){
      if(P.cancel){rd.cancel();return n}
      const {done,value}=await rd.read();if(done)break;
      buf+=dec.decode(value,{stream:true});
      const ls=buf.split('\n');buf=ls.pop();ls.forEach(take);
    }
    take(buf);
  }else(await r.text()).split('\n').forEach(take);
  return n;
}

/* ---------- normalização das partidas ---------- */
function famOf(n){
  if(!n)return '';
  n=n.split(':')[0].split(',')[0].trim();
  const m=/^(.*?\b(?:Defense|Defence|Opening|Game|Gambit|Attack|System))\b/.exec(n);
  return (m?m[1]:n.split(' ').slice(0,3).join(' ')).trim();
}
function plies(pgn){
  return pgn.replace(/\[[^\]]*\]/g,' ').replace(/\{[^}]*\}/g,' ').replace(/\([^)]*\)/g,' ').replace(/\d+\.(\.\.)?/g,' ')
    .replace(/1-0|0-1|1\/2-1\/2|\*/g,' ').split(/\s+/).filter(Boolean).length;
}
const LT={mate:'mate',resign:'resign',outoftime:'time',timeout:'time',draw:'draw',stalemate:'draw',aborted:null,noStart:null,created:null,started:null};
function normLic(g,a){
  const T=g.status in LT?LT[g.status]:'other';if(T===null)return null;
  const W=g.players.white,B=g.players.black;
  if(W.aiLevel||B.aiLevel||g.variant!=='standard'||g.initialFen||!g.moves)return null;
  const nm=s=>s.user?.name||'Anônimo',me=a.name.toLowerCase();
  const col=nm(W).toLowerCase()===me?'w':nm(B).toLowerCase()===me?'b':null;if(!col)return null;
  const you=col==='w'?W:B,op=col==='w'?B:W,o=g.opening?.name||'';
  return {id:a.id+'/'+g.id,acc:a.id,pl:'lichess',gid:g.id,t:g.createdAt,sp:spd(g.speed),rated:!!g.rated,col,
    res:!g.winner?'D':(g.winner==='white')===(col==='w')?'W':'L',term:T,me:nm(you),opp:nm(op),
    mr:you.rating!=null?you.rating+(you.ratingDiff||0):null,or:op.rating??null,op:o,fam:famOf(o),
    ply:g.moves.split(' ').length,pgn:toPGN(g.moves),url:'https://lichess.org/'+g.id};
}
function normChc(g,a){
  if(g.rules!=='chess'||!g.pgn||!g.url)return null;
  const me=a.name.toLowerCase(),col=g.white.username.toLowerCase()===me?'w':g.black.username.toLowerCase()===me?'b':null;if(!col)return null;
  const you=col==='w'?g.white:g.black,op=col==='w'?g.black:g.white;
  const res=you.result==='win'?'W':op.result==='win'?'L':'D';
  const raw=res==='W'?op.result:you.result;
  const T=res==='D'?'draw':raw==='checkmated'?'mate':raw==='resigned'?'resign':raw==='timeout'?'time':'other';
  const m=/\[ECOUrl "[^"]*\/openings\/([^"]+)"\]/.exec(g.pgn);
  let o='';if(m){try{o=decodeURIComponent(m[1])}catch(e){o=m[1]}o=o.replace(/-\d+\..*$/,'').replace(/-/g,' ').trim()}
  const gid=g.url.split('/').pop();
  return {id:a.id+'/'+gid,acc:a.id,pl:'chesscom',gid,t:g.end_time*1000,sp:spd(g.time_class),rated:!!g.rated,col,res,term:T,
    me:you.username,opp:op.username,mr:you.rating??null,or:op.rating??null,op:o,fam:famOf(o),ply:plies(g.pgn),pgn:g.pgn,url:g.url};
}

/* ---------- sincronização ---------- */
const ymOfUrl=u=>{const m=/(\d{4})\/(\d{2})$/.exec(u);return m?+m[1]*12+ +m[2]:0};
const ymOf=t=>{const d=new Date(t);return d.getUTCFullYear()*12+d.getUTCMonth()+1};
function setSync(t,f){
  appFeedback(t,'busy',f);
  if(P.qa){ // análise de pendentes: o progresso aparece no próprio card de Qualidade de jogo
    if(P.cancel)t='Parando…';P.qa.t=t;if(f!=null)P.qa.f=f;
    const e=$('#qa-st');if(e)e.textContent=t;const b=$('#qa-fill');if(b&&f!=null)b.style.width=Math.round(f*100)+'%';return;
  }
  $('#pf-sync').hidden=!P.busy;$('#pf-st').textContent=t;
  if(f!=null)$('#pf-fill').style.width=Math.round(f*100)+'%';
}
const errMsg=e=>e&&e.message==='rate'?'Limite de requisições atingido. Aguarde cerca de um minuto e tente de novo.':
  e&&e.message==='notfound'?'Usuário não encontrado. Confira o nome e a plataforma.':
  'A conexão falhou. Verifique a internet e tente de novo; o que já foi baixado foi salvo.';
async function runSync(mode,limit){
  const a=P.cur;if(!a||P.busy||P.connecting)return;
  if(mode==='sync'&&!P.games.length){mode='older';limit=limit||100}
  limit=limit||200;
  P.busy=true;P.cancel=false;P.note=null;renderPerfil();setSync('Conectando…',0);
  const found=[],seen=new Set();let err=null;
  const add=g=>{if(g&&!P.ids.has(g.id)&&!seen.has(g.id)){seen.add(g.id);found.push(g)}};
  try{
    if(a.pl==='lichess'){
      let rawMax=-Infinity,rawMin=Infinity;
      const track=g=>{rawMax=Math.max(rawMax,g.createdAt);rawMin=Math.min(rawMin,g.createdAt)};
      const prog=()=>setSync(`Baixando partidas… ${found.length} novas`);
      if(mode==='sync'){
        let since=(a.newest||P.games[0].t)+1,more=true;
        while(more&&!P.cancel){
          const n=await licFetch(a,{since,max:500,sort:'dateAsc'},g=>{track(g);add(normLic(g,a))},prog);
          more=n>=500;if(rawMax>-Infinity)since=rawMax+1;else more=false;
        }
      }else{
        const until=a.oldest||(P.games.length?P.games[P.games.length-1].t:0);
        const n=await licFetch(a,{max:limit,...(until?{until}:{})},g=>{track(g);add(normLic(g,a))},prog);
        if(n<limit&&!P.cancel)a.complete=true;
      }
      if(rawMax>-Infinity){a.newest=Math.max(a.newest||0,rawMax);a.oldest=Math.min(a.oldest??Infinity,rawMin)}
    }else{
      const base='https://api.chess.com/pub/player/'+encodeURIComponent(a.name.toLowerCase());
      const arch=(await getJSON(base+'/games/archives')).archives||[];
      a.arch=a.arch||{};
      const urls=mode==='sync'?arch.filter(u=>ymOfUrl(u)>=ymOf(P.games[0].t)):arch.filter(u=>!(u in a.arch)).reverse();
      let i=0;
      for(const u of urls){
        if(P.cancel)break;
        setSync(`Baixando ${u.split('/').slice(-2).reverse().join('/')} (${++i} de ${urls.length})…`,(i-1)/urls.length);
        const j=await getJSON(u);(j.games||[]).forEach(g=>add(normChc(g,a)));
        a.arch[u]=1;
        if(mode==='older'&&found.length>=limit)break;
      }
      if(mode==='older'&&!P.cancel&&arch.every(u=>u in a.arch))a.complete=true;
    }
  }catch(e){err=e}
  const previousLastSync=a.lastSync;
  try{
    if(found.length){
      await dbPut('games',found);
      P.games=P.games.concat(found).sort((x,y)=>y.t-x.t);found.forEach(g=>P.ids.add(g.id));
    }
    if(!err&&!P.cancel)a.lastSync=Date.now();
    try{const pr=await (a.pl==='lichess'?profLic:profChc)(a.name);a.ratings=pr.ratings;if(pr.avatar)a.avatar=pr.avatar}catch(e){}
    await dbPut('accounts',a);
  }catch(e){a.lastSync=previousLastSync;err=err||e;err={message:'save'}}
  P.note=err?{t:err.message==='save'?'Não foi possível salvar no armazenamento local.':errMsg(err)+(found.length?` ${found.length} partidas novas foram salvas.`:''),c:'bad'}:
    P.cancel?{t:`Interrompido. ${found.length} partidas novas salvas.`,c:'mut'}:
    {t:found.length?`${found.length} ${found.length===1?'partida nova salva':'partidas novas salvas'}.`:'Tudo em dia: nenhuma partida nova.',c:'ok'};
  P.busy=false;P.cancel=false;$('#pf-sync').hidden=true;renderAll();
  appFeedback(P.note.t,P.note.c==='bad'?'bad':P.note.c==='ok'?'ok':'mut');
}

/* ---------- contas ---------- */
const cmsg=(t,c)=>{const e=$('#cmsg');e.textContent=t;e.className='say '+(c||'mut')};
const CLOUD_STORES=['accounts','games','analyses','puzzles','plog'];
const CLOUD_PREFERENCES={'gb.follow':'follows','gb.opn':'openings'};
const cloudTsKey=key=>'gb.sync.'+key;
const cloudClientTimestamp=value=>Math.min(Math.max(0,Number(value)||0),Date.now()+240000);
function touchCloudPreference(key){
  const now=Date.now(),previous=Number(profileGet(cloudTsKey(key)))||0;
  profileSet(cloudTsKey(key),String(Math.max(now,Math.min(previous+1,now+240000))));
}
const cloudMsg=(text,kind='mut')=>{
  const el=$('#cloud-message');
  if(IS_EN){
    [
      ['Configure o projeto Supabase e confirme que a biblioteca de autenticação foi carregada.','Configure the Supabase project and check that its authentication library has loaded.'],
      ['Entre na sua conta Gambito antes de sincronizar.','Sign in to your Gambito account before syncing.'],
      ['A nuvem contém uma preferência inválida.','The cloud contains an invalid preference.'],
      ['A nuvem contém um registro incompatível com o Gambito.','The cloud contains a record that is incompatible with Gambito.'],
      ['Este navegador já está vinculado a outra conta Gambito. Entre nessa conta ou use outro perfil de navegador.','This browser is already linked to another Gambito account. Sign in to that account or use another browser profile.']
    ].forEach(([source,target])=>{text=text.replace(source,target)});
    text=tr(text);
  }
  el.textContent=text;el.className='say '+kind;
};
function renderCloudAccount(user){
  CLOUD_STATE.user=user;
  if(!user)CLOUD_STATE.recovery=false;
  const configured=!!(window.GambitoCloud&&GambitoCloud.configured);
  $('#cloud-signed-out').hidden=!!user||!configured;
  $('#cloud-signed-in').hidden=!user;
  $('#cloud-recovery-form').hidden=!CLOUD_STATE.recovery;
  if(user)$('#cloud-user').textContent=user.email||user.id;
  updateAccessUI();
  if(!configured)cloudMsg('A conta Gambito e a sincronização na nuvem ainda não estão disponíveis. Suas partidas e seu progresso continuam salvos neste navegador.','mut');
}
async function localCloudRecords(){
  const rows=[];
  for(const collection of CLOUD_STORES){
    const records=await dbAllRaw(collection);
    for(const payload of records)rows.push({
      collection,record_id:String(payload.id),payload,
      client_updated_at:cloudClientTimestamp(payload.cloudUpdatedAt)
    });
  }
  for(const [key,recordId] of Object.entries(CLOUD_PREFERENCES)){
    const value=profileGet(key);
    if(value===null)continue;
    rows.push({
      collection:'preferences',record_id:recordId,
      payload:{key,value:JSON.parse(value)},
      client_updated_at:cloudClientTimestamp(profileGet(cloudTsKey(key)))
    });
  }
  return rows;
}
function applyCloudPreference(row){
  const key=Object.keys(CLOUD_PREFERENCES).find(item=>CLOUD_PREFERENCES[item]===row.record_id);
  if(!key||row.payload.key!==key)throw new Error('A nuvem contém uma preferência inválida.');
  profileSet(key,JSON.stringify(row.payload.value));
  profileSet(cloudTsKey(key),String(row.client_updated_at));
  if(key==='gb.follow'){
    F.list=Array.isArray(row.payload.value)?row.payload.value:[];
    F.cur=F.list.some(item=>item.id===F.cur)?F.cur:F.list[0]?.id||null;
    renderF();
  }else{
    OS.d=row.payload.value&&typeof row.payload.value==='object'?row.payload.value:{};
    oRender();
  }
}
async function syncCloudData(){
  if(CLOUD_STATE.busy)return;
  CLOUD_STATE.busy=true;$('#cloud-sync').disabled=true;cloudMsg('Lendo dados locais e da nuvem…');
  try{
    const user=await GambitoCloud.getUser();
    if(!user)throw new Error('Entre na sua conta Gambito antes de sincronizar.');
    if(DB.workspaceId!==user.id)
      throw new Error('O perfil local não corresponde à conta Gambito conectada. Recarregue o app antes de sincronizar.');
    const local=await localCloudRecords();
    if(!profileGet('gb.cloud.synced')&&local.length&&!confirm(`A sincronização enviará ${local.length} registros locais para ${user.email||'esta conta'}. Deseja continuar?`)){
      cloudMsg('Sincronização cancelada. Nenhum dado foi enviado.');
      return;
    }
    const remote=await GambitoCloud.readAllData();
    const keyOf=row=>row.collection+'\u0000'+row.record_id;
    const remoteByKey=new Map(remote.map(row=>[keyOf(row),row]));
    const localByKey=new Map(local.map(row=>[keyOf(row),row]));
    const upload=local.filter(row=>{
      const saved=remoteByKey.get(keyOf(row));
      return !saved||row.client_updated_at>Number(saved.client_updated_at);
    });
    await GambitoCloud.writeData(upload);
    const latest=await GambitoCloud.readAllData();
    const currentLocal=await localCloudRecords();
    const currentByKey=new Map(currentLocal.map(row=>[keyOf(row),row]));
    const restore=latest.filter(row=>{
      const current=currentByKey.get(keyOf(row));
      return !current||Number(row.client_updated_at)>current.client_updated_at;
    });
    const grouped=new Map();
    for(const row of restore){
      if(row.collection==='preferences'){applyCloudPreference(row);continue}
      if(!CLOUD_STORES.includes(row.collection)||!row.payload||String(row.payload.id)!==row.record_id)
        throw new Error('A nuvem contém um registro incompatível com o Gambito.');
      const records=grouped.get(row.collection)||[];
      records.push({...row.payload,cloudUpdatedAt:Number(row.client_updated_at)});
      grouped.set(row.collection,records);
    }
    DB.syncing=true;
    try{
      for(const [collection,records] of grouped)await dbPut(collection,records);
    }finally{DB.syncing=false}
    P.accs=await dbAll('accounts');
    const puzzles=await dbAll('puzzles');
    Z.db=new Map(puzzles.map(puzzle=>[puzzle.id,puzzle]));
    Z.log=(await dbAll('plog')).sort((a,b)=>a.t-b.t);
    zStats();
    const activeId=profileGet('gb.active')||P.cur?.id||'';
    await loadAccount(activeId);
    profileSet('gb.cloud.synced','1');
    cloudMsg(`Sincronização concluída: ${upload.length} enviados e ${restore.length} recebidos.`,'ok');
  }catch(error){
    DB.syncing=false;
    cloudMsg('Não foi possível sincronizar: '+(error.message||'erro inesperado.'),'bad');
  }finally{
    CLOUD_STATE.busy=false;$('#cloud-sync').disabled=false;
  }
}
async function submitCloudAuth(mode){
  const email=$('#cloud-email').value.trim(),password=$('#cloud-password').value;
  if(!$('#cloud-email').checkValidity()||!email){cloudMsg('Informe um e-mail válido.','bad');return}
  if(password.length<8){cloudMsg('A senha precisa ter pelo menos 8 caracteres.','bad');return}
  $('#cloud-signin').disabled=true;$('#cloud-signup').disabled=true;
  cloudMsg(mode==='signup'?'Criando sua conta…':'Entrando…');
  try{
    const {data,error}=mode==='signup'
      ?await GambitoCloud.signUp(email,password)
      :await GambitoCloud.signIn(email,password);
    if(error)throw error;
    if(mode==='signup'&&!data.session)
      cloudMsg('Conta criada. Confira seu e-mail para confirmar o cadastro e depois entre.','ok');
    else{
      const user=data.user||data.session?.user||CLOUD_STATE.user;
      renderCloudAccount(user);
      if(user&&user.id!==DB.workspaceId)location.reload();
    }
  }catch(error){
    cloudMsg('Não foi possível '+(mode==='signup'?'criar a conta':'entrar')+': '+(error.message||'erro inesperado.'),'bad');
  }finally{
    $('#cloud-password').value='';
    $('#cloud-signin').disabled=false;$('#cloud-signup').disabled=false;
  }
}
async function requestPasswordReset(){
  const email=$('#cloud-email').value.trim();
  if(!$('#cloud-email').checkValidity()||!email){cloudMsg('Informe um e-mail válido para receber o link de recuperação.','bad');return}
  try{
    const {error}=await GambitoCloud.resetPassword(email);
    if(error)throw error;
    cloudMsg('Se houver uma conta com esse e-mail, enviaremos um link para redefinir a senha.','ok');
  }catch(error){cloudMsg('Não foi possível solicitar a recuperação: '+(error.message||'erro inesperado.'),'bad')}
}
async function finishPasswordReset(event){
  event.preventDefault();
  const password=$('#cloud-new-password').value,confirmPassword=$('#cloud-confirm-password').value;
  if(password.length<8){cloudMsg('A senha precisa ter pelo menos 8 caracteres.','bad');return}
  if(password!==confirmPassword){cloudMsg('As senhas não coincidem.','bad');return}
  try{
    const {error}=await GambitoCloud.updatePassword(password);
    if(error)throw error;
    CLOUD_STATE.recovery=false;renderCloudAccount(CLOUD_STATE.user);
    try{sessionStorage.removeItem('gb.password-recovery')}catch(e){}
    const resetUrl=new URL(location.href);
    resetUrl.searchParams.delete('gambitoRecovery');
    resetUrl.hash='#/perfil';
    history.replaceState(history.state,'',resetUrl.toString());
    $('#cloud-new-password').value='';$('#cloud-confirm-password').value='';
    cloudMsg('Senha atualizada.','ok');
  }catch(error){cloudMsg('Não foi possível atualizar a senha: '+(error.message||'erro inesperado.'),'bad')}
}
async function readLegacyWorkspace(){
  const legacy=await new Promise((resolve,reject)=>{
    const request=indexedDB.open('gambito',3);
    request.onerror=()=>reject(request.error||new Error('Não foi possível abrir os dados locais antigos.'));
    request.onblocked=()=>reject(new Error('Feche outras abas do Gambito e tente novamente.'));
    request.onsuccess=()=>resolve(request.result);
  });
  try{
    const names=['accounts','games','analyses','puzzles','plog'];
    const existing=names.filter(name=>legacy.objectStoreNames.contains(name));
    if(!existing.length)return {records:{},preferences:[]};
    const records=await new Promise((resolve,reject)=>{
      const transaction=legacy.transaction(existing,'readonly'),result={};
      existing.forEach(name=>{
        const request=transaction.objectStore(name).getAll();
        request.onsuccess=()=>{result[name]=request.result};
        request.onerror=()=>reject(request.error||new Error('Não foi possível ler os dados locais antigos.'));
      });
      transaction.oncomplete=()=>resolve(result);
      transaction.onerror=transaction.onabort=()=>reject(transaction.error||new Error('A leitura dos dados locais antigos falhou.'));
    });
    const preferences=[];
    for(let i=0;i<localStorage.length;i++){
      const key=localStorage.key(i);
      if(key&&key.startsWith('gb.')&&key!=='gb.lang'&&key!=='gb.cloud.owner'&&key!=='gb.cloud.synced'&&!key.startsWith('gb.user.'))
        preferences.push([key,localStorage.getItem(key)]);
    }
    return {records,preferences};
  }finally{legacy.close()}
}
async function importLegacyWorkspace(){
  if(!DB.workspaceId||!CLOUD_STATE.user||CLOUD_STATE.user.id!==DB.workspaceId)return;
  try{
    const legacyOwner=localStorage.getItem('gb.cloud.owner');
    if(legacyOwner&&legacyOwner!==DB.workspaceId)
      throw new Error('Os dados locais antigos pertencem a outra conta Gambito e não serão copiados.');
    const legacy=await readLegacyWorkspace();
    const count=Object.values(legacy.records).reduce((total,rows)=>total+rows.length,0)+legacy.preferences.length;
    if(!count){cloudMsg('Não há dados locais antigos para importar.');return}
    if(!confirm(`Serão mesclados ${count} registros do perfil antigo neste perfil Gambito. Os dados antigos não serão apagados. Continuar?`))return;
    DB.syncing=true;
    try{
      for(const [name,source] of Object.entries(legacy.records)){
        if(!source.length)continue;
        const current=await dbAllRaw(name),byId=new Map(current.map(row=>[row.id,row]));
        const incoming=source.filter(row=>{
          const saved=byId.get(row.id);
          return !saved||(Number(row.cloudUpdatedAt)||0)>(Number(saved.cloudUpdatedAt)||0);
        });
        if(incoming.length)await dbPut(name,incoming);
      }
    }finally{DB.syncing=false}
    legacy.preferences.forEach(([key,value])=>{
      if(profileGet(key)===null)profileSet(key,value);
    });
    fLoad();
    try{OS.d=JSON.parse(profileGet('gb.opn'))||{}}catch(e){OS.d={}}
    packLoad();
    P.accs=await dbAll('accounts');
    const puzzles=await dbAll('puzzles');
    Z.db=new Map(puzzles.map(puzzle=>[puzzle.id,puzzle]));
    Z.log=(await dbAll('plog')).sort((a,b)=>a.t-b.t);
    await loadAccount(profileGet('gb.active')||P.accs[0]?.id||'');
    renderF();renderCats();renderAll();
    cloudMsg(`Dados locais importados: ${count} registros mesclados. Sincronize para enviá-los à nuvem.`,'ok');
  }catch(error){cloudMsg('Não foi possível importar os dados locais: '+(error.message||'erro inesperado.'),'bad')}
}
async function clearLocalWorkspace(){
  if(!confirm('Apagar os dados Gambito salvos neste perfil e neste dispositivo? Isso não apaga os dados que já estão na nuvem.'))return;
  try{
    await dbClearLocal();
    const prefix=DB.workspaceId?'gb.user.'+encodeURIComponent(DB.workspaceId)+'.':'gb.';
    const keys=[];
    for(let i=0;i<localStorage.length;i++){
      const key=localStorage.key(i);
      if(key&&key.startsWith(prefix)&&(DB.workspaceId||key!=='gb.lang'))keys.push(key);
    }
    keys.forEach(key=>localStorage.removeItem(key));
    if(!DB.workspaceId)localStorage.removeItem('gb.cloud.owner');
    location.reload();
  }catch(error){cloudMsg('Não foi possível apagar os dados locais: '+(error.message||'erro inesperado.'),'bad')}
}
async function deleteCloudAccount(){
  const password=$('#cloud-delete-password').value;
  if(!password){cloudMsg('Informe a senha atual para confirmar a exclusão.','bad');return}
  if(!confirm('Excluir permanentemente sua conta Gambito e os dados associados na nuvem? Esta ação não pode ser desfeita.'))return;
  $('#cloud-delete').disabled=true;
  let deleted=false;
  try{
    await GambitoCloud.deleteAccount(password);deleted=true;
    await dbClearLocal();
    const prefix='gb.user.'+encodeURIComponent(DB.workspaceId)+'.';
    const keys=[];
    for(let i=0;i<localStorage.length;i++){const key=localStorage.key(i);if(key&&key.startsWith(prefix))keys.push(key)}
    keys.forEach(key=>localStorage.removeItem(key));
    const {error}=await GambitoCloud.signOutLocal();
    if(error)throw error;
    cloudMsg('Conta Gambito e dados associados excluídos.','ok');
    location.reload();
  }catch(error){
    cloudMsg(deleted
      ?'A conta e os dados na nuvem foram excluídos, mas não foi possível limpar completamente este dispositivo: '+(error.message||'erro inesperado.')
      :'Não foi possível excluir a conta: '+(error.message||'erro inesperado.'),'bad');
  }finally{$('#cloud-delete').disabled=false;$('#cloud-delete-password').value=''}
}
function setupCloudAccount(){
  $('#cloud-auth-form').addEventListener('submit',event=>{event.preventDefault();submitCloudAuth('signin')});
  $('#cloud-signup').addEventListener('click',()=>submitCloudAuth('signup'));
  $('#cloud-sync').addEventListener('click',syncCloudData);
  $('#cloud-password-reset').addEventListener('click',requestPasswordReset);
  $('#cloud-recovery-form').addEventListener('submit',finishPasswordReset);
  $('#cloud-delete').addEventListener('click',deleteCloudAccount);
  $('#cloud-import-legacy').addEventListener('click',importLegacyWorkspace);
  $('#cloud-clear-local').addEventListener('click',clearLocalWorkspace);
  $('#cloud-signout').addEventListener('click',async()=>{
    try{const {error}=await GambitoCloud.signOut();if(error)throw error;renderCloudAccount(null);cloudMsg('Você saiu da conta Gambito. Os dados deste perfil ficam isolados neste dispositivo.','ok')}
    catch(error){cloudMsg('Não foi possível sair da conta: '+(error.message||'erro inesperado.'),'bad')}
  });
  if(!window.GambitoCloud){
    $('#cloud-auth-form').hidden=true;
    return cloudMsg('A conta Gambito e a sincronização na nuvem ainda não estão disponíveis. Suas partidas e seu progresso continuam salvos neste navegador.','mut');
  }
  if(IS_EN){
    Object.assign(TR,{
      'Conta Gambito':'Gambito account',
      'Crie uma conta para sincronizar partidas, análises e progresso entre dispositivos. O app continua gratuito e também pode ser usado sem cadastro. A primeira sincronização pede confirmação antes de enviar os dados locais; os dados não são apagados.':'Create an account to sync games, analysis and progress across devices. The app remains free and can also be used without signing up. The first sync asks for confirmation before uploading local data; nothing is deleted.',
      'Crie uma conta para sincronizar partidas, análises e progresso de problemas entre dispositivos. O app continua gratuito e também pode ser usado sem cadastro. A sincronização é manual e pede confirmação antes do primeiro envio.':'Create an account to sync games, analysis and puzzle progress across devices. The app remains free and can also be used without signing up. Sync is manual and asks for confirmation before the first upload.',
      'Conectado como':'Signed in as',
      'Seu e-mail':'Your email',
      'E-mail da conta Gambito':'Gambito account email',
      'Senha (mínimo 8 caracteres)':'Password (at least 8 characters)',
      'Senha da conta Gambito':'Gambito account password',
      'Entrar':'Sign in',
      'Criar conta':'Create account',
      'Esqueci a senha':'Forgot password',
      'Sincronizar dados com a nuvem':'Sync data with the cloud',
      'Importar dados locais antigos':'Import older local data',
      'Senha atual para excluir a conta':'Current password to delete the account',
      'Excluir conta Gambito e dados na nuvem':'Delete Gambito account and cloud data',
      'Nova senha (mínimo 8 caracteres)':'New password (at least 8 characters)',
      'Confirme a nova senha':'Confirm new password',
      'Atualizar senha':'Update password',
      'Apagar dados deste perfil neste dispositivo':'Clear this profile’s data on this device',
      'Sair da conta Gambito':'Sign out of Gambito',
      'Dados locais são separados por perfil do navegador e conta Gambito.':'Local data is separated by browser profile and Gambito account.',
      'Dados locais são separados por perfil do navegador e conta Gambito. Quem tem acesso ao mesmo perfil do navegador também pode acessar os dados locais.':'Local data is isolated by browser profile and Gambito account. Anyone with access to the same browser profile can access its local data.',
      'Informe um e-mail válido para receber o link de recuperação.':'Enter a valid email address to receive the recovery link.',
      'Se houver uma conta com esse e-mail, enviaremos um link para redefinir a senha.':'If an account exists for this email, we will send a password reset link.',
      'A senha precisa ter pelo menos 8 caracteres.':'Password must be at least 8 characters.',
      'As senhas não coincidem.':'Passwords do not match.',
      'Senha atualizada.':'Password updated.',
      'Informe a senha atual para confirmar a exclusão.':'Enter your current password to confirm deletion.',
      'Dados locais importados:':'Local data imported:',
      'Não há dados locais antigos para importar.':'There is no older local data to import.',
      'Conta Gambito e dados associados excluídos.':'Gambito account and associated data deleted.',
      'Você saiu da conta Gambito. Os dados deste perfil ficam isolados neste dispositivo.':'You signed out of Gambito. This profile’s data remains isolated on this device.',
      'Conta criada. Confira seu e-mail para confirmar o cadastro e depois entre.':'Account created. Check your email to confirm your registration, then sign in.'
    });
    TRX.push(
      [/^Configure a URL e a chave pública do Supabase em supabase-config\.js para ativar contas\.$/,'Configure the Supabase project URL and public key in supabase-config.js to enable accounts.'],
      [/^Não foi possível carregar o cliente Supabase\. Verifique a conexão e recarregue o app\.$/,'Could not load the Supabase client. Check the connection and reload the app.'],
      [/^Sincronização concluída: (\d+) enviados e (\d+) recebidos\.$/,'Sync complete: $1 uploaded and $2 downloaded.'],
      [/^Não foi possível sincronizar: (.*)$/,'Could not sync: $1'],
      [/^Não foi possível verificar a sessão: (.*)$/,'Could not verify the session: $1'],
      [/^Não foi possível sair da conta: (.*)$/,'Could not sign out: $1'],
      [/^Não foi possível criar a conta: (.*)$/,'Could not create the account: $1'],
      [/^Não foi possível entrar: (.*)$/,'Could not sign in: $1'],
      [/^Configure o projeto Supabase e confirme que a biblioteca de autenticação foi carregada\.$/,'Configure the Supabase project and check that its authentication library has loaded.'],
      [/^O módulo de contas não foi carregado\. Recarregue o app\.$/,'The account module did not load. Reload the app.'],
      [/^O perfil local não corresponde à conta Gambito conectada\. Recarregue o app antes de sincronizar\.$/,'The local profile does not match the signed-in Gambito account. Reload the app before syncing.'],
      [/^A sincronização enviará (\d+) registros locais para (.+)\. Deseja continuar\?$/,'Sync will upload $1 local records to $2. Continue?'],
      [/^Sincronização cancelada\. Nenhum dado foi enviado\.$/,'Sync cancelled. No data was uploaded.'],
      [/^Entre na sua conta Gambito antes de sincronizar\.$/,'Sign in to your Gambito account before syncing.'],
      [/^Serão mesclados (\d+) registros do perfil antigo neste perfil Gambito\. Os dados antigos não serão apagados\. Continuar\?$/,'$1 records from the older profile will be merged into this Gambito profile. The older data will not be deleted. Continue?'],
      [/^Dados locais importados: (\d+) registros mesclados\. Sincronize para enviá-los à nuvem\.$/,'Local data imported: $1 records merged. Sync to upload them to the cloud.'],
      [/^Os dados locais antigos pertencem a outra conta Gambito e não serão copiados\.$/,'The older local data belongs to another Gambito account and will not be copied.'],
      [/^Apagar os dados Gambito salvos neste perfil e neste dispositivo\? Isso não apaga os dados que já estão na nuvem\.$/,'Delete Gambito data saved in this profile and on this device? This does not delete data already stored in the cloud.'],
      [/^Excluir permanentemente sua conta Gambito e os dados associados na nuvem\? Esta ação não pode ser desfeita\.$/,'Permanently delete your Gambito account and associated cloud data? This cannot be undone.'],
      [/^Não foi possível excluir a conta: (.*)$/,'Could not delete the account: $1'],
      [/^A conta e os dados na nuvem foram excluídos, mas não foi possível limpar completamente este dispositivo: (.*)$/,'The account and cloud data were deleted, but this device could not be fully cleared: $1'],
      [/^Não foi possível solicitar a recuperação: (.*)$/,'Could not request password recovery: $1'],
      [/^Não foi possível atualizar a senha: (.*)$/,'Could not update the password: $1'],
      [/^Não foi possível importar os dados locais: (.*)$/,'Could not import local data: $1'],
      [/^Não foi possível apagar os dados locais: (.*)$/,'Could not clear local data: $1'],
      [/^Não foi possível excluir a conta: (.*)$/,'Could not delete the account: $1'],
      [/^Não foi possível importar o backup: (.*)$/,'Could not import backup: $1']
    );
    trNode($('#perfil'));
  }
  if(!GambitoCloud.configured)return renderCloudAccount(null);
  CLOUD_STATE.unsubscribe=GambitoCloud.subscribe((user,event)=>{
    renderCloudAccount(user);
    if(event==='PASSWORD_RECOVERY'){
      CLOUD_STATE.recovery=true;
      try{sessionStorage.setItem('gb.password-recovery','1')}catch(e){}
      show('perfil');
      renderCloudAccount(user);
    }
    if(DB.opened&&(user?.id||null)!==DB.workspaceId)location.reload();
  });
  renderCloudAccount(CLOUD_STATE.user);
}
async function connect(){
  const n=$('#user').value.trim().replace(/^@/,''),pl=$('#plat').value;
  if(!n||P.busy||P.connecting)return;
  P.connecting=true;renderPerfil();cmsg('Consultando perfil…');
  try{
    const pr=await (pl==='lichess'?profLic:profChc)(n),id=pl+':'+pr.name.toLowerCase();
    let a=P.accs.find(x=>x.id===id);const novo=!a;
    a=Object.assign(a||{id,pl,addedAt:Date.now(),arch:{}},{name:pr.name,url:pr.url,avatar:pr.avatar,ratings:pr.ratings});
    if(novo)P.accs.push(a);
    try{await dbPut('accounts',a)}catch(e){throw new Error('Não foi possível salvar a conta no armazenamento local.')}
    try{navigator.storage&&navigator.storage.persist&&navigator.storage.persist()}catch(e){}
    cmsg('Conectado como '+pr.name+'.','ok');
    P.connecting=false;renderPerfil();
    await loadAccount(id);
    await runSync(P.games.length?'sync':'older',+$('#imp').value||300);
  }catch(e){cmsg(e&&e.message==='Não foi possível salvar a conta no armazenamento local.'?e.message:errMsg(e),'bad')}
  finally{P.connecting=false;renderPerfil()}
}
$('#cbtn').onclick=connect;$('#user').onkeydown=e=>{if(e.key==='Enter')connect()};
async function loadAccount(id){
  const a=P.accs.find(x=>x.id===id)||null;P.cur=a;P.note=null;
  if(a){
    P.games=(await dbAll('games',id)).sort((x,y)=>y.t-x.t);
    P.an=new Map((await dbAll('analyses',id)).filter(x=>x.v>=2).map(x=>[x.id,x])); // revisões do motor antigo (v1) ficam de fora: as avaliações eram imprecisas
  }else{P.games=[];P.an=new Map()}
  try{P.rp.sp=profileGet('gb.rp.sp')||''}catch(e){P.rp.sp=''}
  P.ids=new Set(P.games.map(g=>g.id));P.show=30;P.rf='all';P.op=null;P.qnote=null;
  try{profileSet('gb.active',id||'')}catch(e){}
  renderAll();upgradeAnalyses();
  updateAccessUI();
}
async function upgradeAnalyses(){ // refaz só o resumo das análises salvas antes do livro de aberturas (as avaliações do motor continuam valendo)
  const todo=[...P.an.values()].filter(r=>!r.bk),cur=P.cur&&P.cur.id;if(!todo.length)return;
  let n=0;
  for(const r of todo){
    if(!P.cur||P.cur.id!==cur)return;
    const g=P.games.find(x=>x.id===r.id),c=new Chess();
    if(g&&g.pgn&&c.load_pgn(g.pgn,{sloppy:true})){
      const h=c.history({verbose:true}),x=new Chess(),f=[x.fen()];h.forEach(m=>{x.move(m.san);f.push(x.fen())});
      Object.assign(r,summarize({h,f,E:r.E,C:[]},r.col),{bk:1});
      try{await dbPut('analyses',r)}catch(e){}
    }
    if(++n%5===0)await sleep(0);
  }
  if(!P.busy)renderPerfil();
}
async function removeAcc(){
  const a=P.cur;if(!a||P.busy)return;
  if(!confirm(`Remover ${a.name} e apagar as partidas e análises salvas dessa conta neste navegador?`))return;
  try{
    await dbDelAcc(a.id);P.accs=P.accs.filter(x=>x.id!==a.id);
    await loadAccount(P.accs[0]?.id||'');
    cmsg('Conta removida deste perfil. A exclusão será sincronizada com a nuvem na próxima sincronização.','ok');
  }catch(error){cmsg('Não foi possível remover a conta: '+(error.message||'erro inesperado.'),'bad')}
}
async function exportDB(){
  const profileData={};
  const allowed=['gb.pack','gb.packhist','gb.onb'];
  const prefix=profileStorageKey('');
  for(let i=0;i<localStorage.length;i++){
    const storedKey=localStorage.key(i);
    if(!storedKey||!storedKey.startsWith(prefix))continue;
    const key=DB.workspaceId?storedKey.slice(prefix.length):storedKey;
    if(allowed.includes(key)||key.startsWith('gb.rep.'))profileData[key]=profileGet(key);
  }
  const data={app:'gambito',v:2,at:Date.now(),accounts:await dbAllRaw('accounts'),games:await dbAllRaw('games'),analyses:await dbAllRaw('analyses'),puzzles:await dbAllRaw('puzzles'),plog:await dbAllRaw('plog'),follows:F.list,opn:OS.d,profileData};
  const u=URL.createObjectURL(new Blob([JSON.stringify(data)],{type:'application/json'})),l=document.createElement('a');
  l.href=u;l.download='gambito-backup-'+new Date().toISOString().slice(0,10)+'.json';document.body.append(l);l.click();l.remove();
  setTimeout(()=>URL.revokeObjectURL(u),3000);
}
function validateBackup(data){
  if(!data||data.app!=='gambito'||![1,2].includes(data.v)||!Array.isArray(data.accounts))
    throw new Error('Cabeçalho de backup inválido.');
  const collections=['accounts','games','analyses','puzzles','plog'];
  const result={};
  for(const name of collections){
    const rows=data[name]===undefined&&name!=='accounts'?[]:data[name];
    if(!Array.isArray(rows))throw new Error(`A coleção ${name} não é uma lista.`);
    if(rows.some(row=>!row||typeof row!=='object'||Array.isArray(row)||typeof row.id!=='string'||!row.id||row.id.length>512||(row.deleted!==undefined&&typeof row.deleted!=='boolean')))
      throw new Error(`A coleção ${name} contém um registro inválido.`);
    result[name]=rows;
  }
  if(data.follows!==undefined&&(!Array.isArray(data.follows)||data.follows.some(row=>!row||!row.id||!row.name||!PLN[row.pl])))
    throw new Error('A lista de jogadores seguidos é inválida.');
  if(data.opn!==undefined&&(!data.opn||typeof data.opn!=='object'||Array.isArray(data.opn)))
    throw new Error('O progresso de aberturas é inválido.');
  if(data.opn){
    const openingIds=new Set(OPS.map(opening=>opening.id));
    if(Object.entries(data.opn).some(([id,value])=>!openingIds.has(id)||!value||typeof value!=='object'||Array.isArray(value)))
      throw new Error('O progresso de aberturas contém um registro inválido.');
  }
  if(data.profileData!==undefined&&(!data.profileData||typeof data.profileData!=='object'||Array.isArray(data.profileData)))
    throw new Error('As preferências do perfil são inválidas.');
  if(data.profileData&&Object.entries(data.profileData).some(([key,value])=>
    (!['gb.pack','gb.packhist','gb.pawn','gb.onb'].includes(key)&&!key.startsWith('gb.rep.'))||
    typeof value!=='string'||value.length>1048576))
    throw new Error('O backup contém uma preferência inválida.');
  return result;
}
$('#imf').onchange=async e=>{
  const f=e.target.files[0];e.target.value='';if(!f)return;
  try{
    if(f.size>50*1024*1024)throw new Error('O arquivo excede o limite de 50 MB.');
    const d=JSON.parse(await f.text()),collections=validateBackup(d);
    await dbPutMany(collections);
    if(Array.isArray(d.follows)){d.follows.forEach(x=>{if(x&&x.id&&x.name&&PLN[x.pl]&&!F.list.some(y=>y.id===x.id))F.list.push(x)});fSave();F.cur=F.cur||F.list[0]?.id||null;renderF()}
    if(d.opn&&typeof d.opn==='object'){
      Object.entries(d.opn).forEach(([id,value])=>{OS.d[id]=value});
      oSave();
    }
    if(d.profileData)Object.entries(d.profileData).forEach(([key,value])=>profileSet(key,value));
    const puzzles=await dbAll('puzzles');Z.db=new Map(puzzles.map(p=>[p.id,p]));
    Z.log=(await dbAll('plog')).sort((a,b)=>a.t-b.t);zStats();
    P.accs=await dbAll('accounts');
    await loadAccount(P.cur?.id||P.accs[0]?.id||'');
    cmsg(`Backup importado: ${collections.accounts.length} conta(s), ${collections.games.length} partidas.`,'ok');
  }catch(error){cmsg('Não foi possível importar o backup: '+(error.message||'arquivo inválido ou incompatível.'),'bad')}
};

/* ---------- análises salvas ---------- */
const packE=e=>e?{cp:e.cp,mate:e.mate,final:e.final,pv:(e.pv||'').split(' ').slice(0,5).join(' '),alt:e.alt||null}:null;
function summarize(a,col){
  const mine=col==='b'?1:0,ph={o:{n:0,l:0},m:{n:0,l:0},e:{n:0,l:0}},cnt={},crit=[];let n=0,sumLoss=0;
  a.h.forEach((m,k)=>{
    if(k%2!==mine)return;const r=clsOf(k,a);if(!r)return;
    cnt[r.c]=(cnt[r.c]||0)+1;if(r.c==='book')return;
    n++;sumLoss+=r.loss;
    const p=k<20?'o':k<60?'m':'e';ph[p].n++;ph[p].l+=r.loss;
    if(r.c==='blunder'||r.c==='mistake')crit.push({ply:k+1,loss:Math.round(r.loss),san:m.san,best:r.best?san(a.f[k],r.best,1):'',c:r.c});
  });
  crit.sort((x,y)=>y.loss-x.loss);
  const avgLoss=n?sumLoss/n:0;
  const accuracy=n?Math.max(0,Math.min(100,103.1668*Math.exp(-0.04354*avgLoss)-3.1669)):null;
  return {accuracy,n,cnt,ph,crit:crit.slice(0,5)};
}
async function saveReview(a){
  const m=a.meta;if(!m||!m.gid||!P.cur||m.acc!==P.cur.id)return;
  const rec={id:m.gid,acc:m.acc,t:m.t,col:m.col,v:2,bk:1,eng:SF.name,...summarize(a,m.col),E:a.E.map(packE)};
  try{await dbPut('analyses',rec);P.an.set(rec.id,rec);renderPerfil()}catch(e){}
}
async function analyzeRecord(g,ms,tick){
  const x=new Chess();if(!x.load_pgn(g.pgn,{sloppy:true}))return null;
  const h=x.history({verbose:true}),r=new Chess(),f=[r.fen()];
  h.forEach(m=>{r.move(m.san);f.push(r.fen())});
  const a={h,f,E:[],C:[]};
  for(let i=0;i<f.length;i++){
    if(P.cancel)return null;
    a.E[i]=await ev(f[i],ms);tick(i+1,f.length);
  }
  if(!a.E.some(Boolean))return null;
  return {id:g.id,acc:g.acc,t:g.t,col:g.col,v:2,bk:1,eng:SF.name,ms,...summarize(a,g.col),E:a.E.map(packE)};
}
async function batchAnalyze(){
  if(P.busy||P.connecting||!P.cur)return;
  const n=+P.bn,ms=+P.bs,todo=viewGames().filter(g=>!P.an.has(g.id)&&g.ply>=6).slice(0,n);
  if(!todo.length){P.note={t:'Não há partidas pendentes neste filtro.',c:'mut'};return renderPerfil()}
  P.busy=true;P.cancel=false;P.note=null;P.qnote=null;P.qa={t:'Carregando o Stockfish…',f:0};renderPerfil();
  await sfInit();
  if(SF.bad){P.busy=false;P.qa=null;P.qnote={t:'Não foi possível carregar o Stockfish. Verifique a conexão e tente de novo.',c:'bad'};return renderPerfil()}
  let done=0;
  for(const g of todo){
    if(P.cancel)break;
    const rec=await analyzeRecord(g,ms,(i,tot)=>setSync(`Analisando partida ${done+1} de ${todo.length} (contra ${g.opp}): posição ${i} de ${tot}`,(done+i/tot)/todo.length));
    if(rec){await dbPut('analyses',rec);P.an.set(rec.id,rec);done++}
  }
  P.qnote={t:(P.cancel?'Interrompido. ':'Pronto! ')+`${done} ${done===1?'partida analisada':'partidas analisadas'}${done?' e salvas':''}.`,c:done?'ok':'mut'};
  P.qa=null;P.busy=false;P.cancel=false;renderAll();
  appFeedback(P.qnote.t,P.qnote.c==='ok'?'ok':'mut');
}
function openGame(id,ply){
  const g=P.games.find(x=>x.id===id);if(!g)return;
  const w=g.col==='w';
  const ok=loadPGN(g.pgn,{w:w?g.me:g.opp,b:w?g.opp:g.me,wr:w?g.mr:g.or,br:w?g.or:g.mr,gid:g.id,acc:g.acc,t:g.t,col:g.col,flip:!w});
  show('analise');
  {const dk=$('#apick');if(dk)dk.open=false}
  if(ok)restoreAnalysis(id).then(()=>{if(ply)go(ply)});
}
async function restoreAnalysis(id){
  const a=A,r=P.an.get(id)||await dbGet('analyses',id);
  if(!r||A!==a)return;
  if(!(r.v>=2)){$('#amsg').textContent='Há uma revisão antiga salva desta partida (motor anterior, avaliações imprecisas). Clique em "Revisar partida" para refazê-la com o Stockfish 17.';return}
  a.E=r.E.slice();a.C=[];a.done=true;
  $('#rbtn').textContent='Reanalisar';
  $('#amsg').textContent='Revisão salva carregada. Você pode reanalisar com outra profundidade.';
  renderReview();renderList();paint();
}

/* ---------- estatísticas ---------- */
const periodLim=()=>P.f.period==='all'?0:Date.now()-(+P.f.period)*864e5;
const viewGames=()=>{const lim=periodLim(),s=P.f.speed,c=P.f.col,r=P.f.rated;return P.games.filter(g=>(s==='all'||g.sp===s)&&g.t>=lim&&(c==='all'||g.col===c)&&(r==='all'||String(+g.rated)===r))};
const wdl=gs=>{const r={W:0,D:0,L:0,n:gs.length};gs.forEach(g=>r[g.res]++);return r};
const score=r=>r.n?(r.W+r.D/2)/r.n*100:0;
const bar=r=>{const n=r.n||1;return `<div class="wdl" role="img" aria-label="${r.W} vitórias, ${r.D} empates, ${r.L} derrotas"><i style="width:${r.W/n*100}%;background:#6E9B3E"></i><i style="width:${r.D/n*100}%;background:#B9A88E"></i><i style="width:${r.L/n*100}%;background:#C0533F"></i></div>`};
const rowW=(label,r)=>`<div class="pf-row"><span title="${esc(label)}">${esc(label)}</span>${bar(r)}<span class="mut pf-n">${r.n} · ${Math.round(score(r))}%</span></div>`;
function streaks(gs){
  const o=gs.slice().sort((a,b)=>a.t-b.t);let best=0,run=0;
  o.forEach(g=>{if(g.res==='W'){run++;best=Math.max(best,run)}else run=0});
  let cur=0,kind='';
  for(let i=o.length-1;i>=0;i--){const r=o[i].res;if(!kind)kind=r;if(r!==kind)break;cur++}
  return {best,cur,kind};
}
function peaks(){
  const p={};
  P.games.forEach(g=>{if(g.mr!=null&&(p[g.sp]==null||g.mr>p[g.sp]))p[g.sp]=g.mr});
  (P.cur.ratings||[]).forEach(r=>{if(r.peak&&(p[r.k]==null||r.peak>p[r.k]))p[r.k]=r.peak;if(p[r.k]==null||r.r>p[r.k])p[r.k]=r.r});
  return p;
}
const ratingTiles=a=>{const pk=peaks();return (a.ratings||[]).slice().sort((x,y)=>SPO.indexOf(x.k)-SPO.indexOf(y.k))
  .map(r=>`<div><b>${r.r}</b><span class="mut">${SPN[r.k]}${pk[r.k]>r.r?' · pico '+pk[r.k]:''}</span></div>`).join('')};
function insights(gs){
  const o=[];if(gs.length<10)return o;
  const w=wdl(gs.filter(g=>g.col==='w')),b=wdl(gs.filter(g=>g.col==='b'));
  if(w.n>=5&&b.n>=5){const d=score(w)-score(b);
    if(Math.abs(d)>=10)o.push(`Você pontua ${Math.round(Math.abs(d))} pontos percentuais a mais com ${d>0?'as brancas':'as pretas'} (${Math.round(score(d>0?w:b))}% contra ${Math.round(score(d>0?b:w))}%). Vale reforçar o repertório com ${d>0?'as pretas':'as brancas'}.`)}
  const L=gs.filter(g=>g.res==='L');
  if(L.length>=5){const t=L.filter(g=>g.term==='time').length;
    if(t/L.length>=.25)o.push(`${Math.round(t/L.length*100)}% das suas derrotas foram por tempo. Revise a gestão do relógio ou teste um ritmo com incremento.`)}
  [['w','brancas'],['b','pretas']].forEach(([c,nome])=>{
    const m=new Map();gs.filter(g=>g.col===c&&g.fam).forEach(g=>{const r=m.get(g.fam)||[];r.push(g);m.set(g.fam,r)});
    const ruim=[...m].map(([k,v])=>[k,wdl(v)]).filter(([,r])=>r.n>=5&&score(r)<40).sort((x,y)=>score(x[1])-score(y[1]))[0];
    if(ruim)o.push(`Com ${nome}, sua pior abertura é ${ruim[0]}: ${Math.round(score(ruim[1]))}% em ${ruim[1].n} partidas.`)});
  const an=gs.map(g=>P.an.get(g.id)).filter(Boolean);
  if(an.length>=3){
    const t={o:[0,0],m:[0,0],e:[0,0]};an.forEach(x=>Object.keys(t).forEach(k=>{t[k][0]+=x.ph[k].l;t[k][1]+=x.ph[k].n}));
    const ps=Object.keys(t).filter(k=>t[k][1]>=10).map(k=>[k,t[k][0]/t[k][1]]).sort((x,y)=>y[1]-x[1]);
    if(ps.length>1&&ps[0][1]>=ps[1][1]*1.3)o.push(`Nas partidas analisadas, o ${PHN[ps[0][0]].toLowerCase()} é onde você mais perde vantagem por lance.`)}
  return o;
}
function ratingChart(){
  const lim=periodLim(),by={};
  P.games.forEach(g=>{if(g.mr!=null&&g.t>=lim)(by[g.sp]=by[g.sp]||[]).push(g)});
  const keys=SPO.filter(k=>by[k]&&by[k].length);
  if(!keys.length)return `<div class="card"><h2>Evolução do rating</h2><p class="mut">Sem dados de rating no período.</p></div>`;
  if(!keys.includes(P.chart))P.chart=keys.slice().sort((x,y)=>by[y].length-by[x].length)[0];
  let pts=by[P.chart].slice().sort((x,y)=>x.t-y.t);
  const first=pts[0],last=pts[pts.length-1],step=Math.ceil(pts.length/240);
  if(step>1)pts=pts.filter((_,i)=>i%step===0||i===pts.length-1);
  const W=600,H=190,L=40,R=12,T=10,B=24,vals=pts.map(g=>g.mr);
  let lo=Math.min(...vals),hi=Math.max(...vals);if(hi-lo<20){lo-=10;hi+=10}
  const pad=(hi-lo)*.08;lo-=pad;hi+=pad;
  const X=i=>L+(pts.length>1?i/(pts.length-1):.5)*(W-L-R),Y=v=>T+(1-(v-lo)/(hi-lo))*(H-T-B);
  const line=pts.map((g,i)=>(i?'L':'M')+X(i).toFixed(1)+' '+Y(g.mr).toFixed(1)).join(' ');
  let grid='';for(let i=0;i<4;i++){const v=lo+(hi-lo)*i/3,y=Y(v);grid+=`<line x1="${L}" x2="${W-R}" y1="${y}" y2="${y}" stroke="#DCCBAE"/><text x="${L-6}" y="${y+4}" text-anchor="end">${Math.round(v)}</text>`}
  const d=last.mr-first.mr;
  return `<div class="card"><h2>Evolução do rating</h2>
    <div class="pf-tabs" role="group" aria-label="Ritmo do gráfico">${keys.map(k=>`<button class="pf-pill${k===P.chart?' on':''}" aria-pressed="${k===P.chart}" onclick="P.chart='${k}';renderPerfil()">${SPN[k]}</button>`).join('')}</div>
    <svg class="pf-chart" viewBox="0 0 ${W} ${H}" role="img" aria-label="Rating em ${SPN[P.chart]}, de ${first.mr} a ${last.mr}">${grid}
      <path d="${line}" fill="none" stroke="#7A5233" stroke-width="2" stroke-linejoin="round"/>
      <circle cx="${X(pts.length-1)}" cy="${Y(last.mr)}" r="4" fill="#3A2519"/>
      <text x="${L}" y="${H-6}">${fmtDate(first.t)}</text><text x="${W-R}" y="${H-6}" text-anchor="end">${fmtDate(last.t)}</text></svg>
    <p class="mut" style="margin:8px 0 0">${by[P.chart].length} partidas · começo ${first.mr} · agora ${last.mr} · variação ${d>0?'+':''}${d}. O rating de cada ponto é o valor registrado após a partida.</p></div>`;
}
function pickOp(c,f){
  P.op=c&&!(P.op&&P.op.c===c&&P.op.fam===f)?{c,fam:f}:null;
  P.rf='all';P.show=30;renderPerfil();
  if(P.op){const e=$('#pf-games');if(e)e.scrollIntoView({behavior:matchMedia('(prefers-reduced-motion:reduce)').matches?'auto':'smooth',block:'start'})}
}
function openingsCard(gs){
  const tb=c=>{
    const m=new Map();gs.filter(g=>g.col===c&&g.fam).forEach(g=>{const r=m.get(g.fam)||[];r.push(g);m.set(g.fam,r)});
    const all=[...m].map(([k,v])=>[k,wdl(v)]).sort((x,y)=>y[1].n-x[1].n),l=P.opAll?all.slice(0,40):all.slice(0,6);
    return l.length?l.map(([k,r])=>`<button class="pf-row pf-op${P.op&&P.op.c===c&&P.op.fam===k?' on':''}" data-c="${c}" data-f="${esc(k)}" onclick="pickOp(this.dataset.c,this.dataset.f)" title="Ver as partidas desta abertura"><span>${esc(k)}</span>${bar(r)}<span class="mut pf-n">${r.n} · ${Math.round(score(r))}%</span></button>`).join(''):'<p class="mut">Sem aberturas identificadas.</p>';
  };
  const tot=new Set(gs.filter(g=>g.fam).map(g=>g.col+g.fam)).size;
  return `<div class="card"><h2>Aberturas</h2><p class="mut">Clique em uma abertura para ver as partidas. Agrupadas pela família do nome que a plataforma registra (em inglês). Números: partidas · pontuação.</p>
    <b>Com as brancas</b>${tb('w')}<div style="height:14px"></div><b>Com as pretas</b>${tb('b')}
    ${tot>12?`<div class="row" style="margin-top:12px"><button class="btn alt sm" onclick="P.opAll=!P.opAll;renderPerfil()">${P.opAll?'Mostrar só as principais':'Ver todas as aberturas'}</button></div>`:''}</div>`;
}
function termCard(gs){
  const rows=Object.keys(TERM).map(k=>{const f=r=>gs.filter(g=>g.term===k&&g.res===r).length;return [k,f('W'),f('D'),f('L')]}).filter(r=>r[1]+r[2]+r[3]>0);
  return `<div class="card"><h2>Como as partidas terminam</h2>
    <table class="pf-tb"><thead><tr><th>Final</th><th>Vitórias</th><th>Empates</th><th>Derrotas</th></tr></thead><tbody>${rows.map(r=>`<tr><td>${TERM[r[0]]}</td><td>${r[1]||'–'}</td><td>${r[2]||'–'}</td><td>${r[3]||'–'}</td></tr>`).join('')}</tbody></table></div>`;
}
function strengthCard(gs){
  const k=gs.filter(g=>g.mr!=null&&g.or!=null),d=g=>g.or-g.mr;
  const grp=[['Mais fortes (+50 ou mais)',k.filter(g=>d(g)>=50)],['Parecidos (±50)',k.filter(g=>Math.abs(d(g))<50)],['Mais fracos (−50 ou menos)',k.filter(g=>d(g)<=-50)]];
  const avg=k.length?Math.round(k.reduce((s,g)=>s+g.or,0)/k.length):null;
  return `<div class="card"><h2>Contra quem você joga</h2>${avg?`<p class="mut">Rating médio dos adversários: ${avg}.</p>`:''}${k.length?grp.map(([l,v])=>rowW(l,wdl(v))).join(''):'<p class="mut">Sem dados de rating dos adversários.</p>'}</div>`;
}
function qualityCard(gs){
  const an=gs.map(g=>({g,r:P.an.get(g.id)})).filter(x=>x.r&&x.r.accuracy!=null);
  const pend=gs.filter(g=>!P.an.has(g.id)&&g.ply>=6).length;
  const ctl=`<div class="pf-bar" style="margin-top:12px">
    <label>Quantas <select aria-label="Quantidade" onchange="P.bn=this.value">${[3,5,10,20].map(n=>`<option${P.bn==n?' selected':''}>${n}</option>`).join('')}</select></label>
    <label>Profundidade <select aria-label="Profundidade" onchange="P.bs=this.value"><option value="250"${P.bs==='250'?' selected':''}>Rápida</option><option value="600"${P.bs==='600'?' selected':''}>Equilibrada</option><option value="1500"${P.bs==='1500'?' selected':''}>Profunda</option></select></label>
    <button class="btn" onclick="batchAnalyze()"${P.busy||!pend?' disabled':''}>Analisar pendentes</button></div>`;
  let body;
  const nAll=gs.filter(g=>P.an.has(g.id)).length;
  if(!an.length&&nAll)body=`<p class="mut">${nAll} ${nAll===1?'partida analisada teve':'partidas analisadas tiveram'} só lances de livro (teoria), então ainda não há o que medir. ${pend} pendentes.</p>`;
  else if(!an.length)body=`<p class="mut">Ainda não há partidas analisadas neste filtro. A análise roda no seu navegador com o Stockfish e fica salva. ${pend} ${pend===1?'partida está pendente':'partidas estão pendentes'}.</p>`;
  else{
    const accs=an.map(x=>x.r.accuracy),avg=accs.reduce((s,x)=>s+x,0)/accs.length,tot=k=>an.reduce((s,x)=>s+(x.r.cnt[k]||0),0)/an.length;
    const cnt={};an.forEach(x=>Object.keys(x.r.cnt).forEach(k=>cnt[k]=(cnt[k]||0)+x.r.cnt[k]));
    const ph={o:[0,0],m:[0,0],e:[0,0]};an.forEach(x=>Object.keys(ph).forEach(k=>{ph[k][0]+=x.r.ph[k].l;ph[k][1]+=x.r.ph[k].n}));
    const pv=Object.keys(ph).map(k=>ph[k][1]?ph[k][0]/ph[k][1]:0),mx=Math.max(...pv,1);
    const o=an.slice().sort((x,y)=>x.g.t-y.g.t),W=600,H=70,n=o.length;
    const spark=n>1?`<svg class="pf-chart" viewBox="0 0 ${W} ${H}" role="img" aria-label="Precisão partida a partida"><line x1="0" x2="${W}" y1="${H/2}" y2="${H/2}" stroke="#DCCBAE" stroke-dasharray="3 3"/><path d="${o.map((x,i)=>(i?'L':'M')+(i/(n-1)*(W-8)+4).toFixed(1)+' '+(H-4-x.r.accuracy/100*(H-8)).toFixed(1)).join(' ')}" fill="none" stroke="#7A5233" stroke-width="2" stroke-linejoin="round"/></svg>`:'';
    const crit=[];an.forEach(x=>x.r.crit.forEach(c=>crit.push({...c,g:x.g})));crit.sort((x,y)=>y.loss-x.loss);
    body=`<div class="stat" style="margin:6px 0 10px"><div><b>${avg.toFixed(1)}%</b><span class="mut">precisão média</span></div><div><b>${Math.max(...accs).toFixed(0)}%</b><span class="mut">melhor partida</span></div><div><b>${tot('blunder').toFixed(1)}</b><span class="mut">erros graves por partida</span></div><div><b>${tot('mistake').toFixed(1)}</b><span class="mut">erros por partida</span></div></div>
      <p class="mut" style="margin:0">${an.length} ${an.length===1?'partida analisada':'partidas analisadas'}, ${pend} pendentes. Só os seus lances entram nas médias.</p>${spark}
      <div class="pf-cls">${Object.keys(CL).map(c=>`<span>${bdg(c)}${CL[c].n}: <b style="margin-left:4px">${cnt[c]||0}</b></span>`).join('')}</div>
      <b>Chance de vitória perdida por lance</b>
      ${Object.keys(ph).map((k,i)=>`<div class="pf-ph"><span>${PHN[k]}</span><div class="pf-track"><i style="width:${pv[i]/mx*100}%"></i></div><span class="mut pf-n">${pv[i].toFixed(1)}%</span></div>`).join('')}
      ${crit.length?`<div style="height:12px"></div><b>Seus piores momentos</b>${crit.slice(0,6).map(c=>`<div class="pf-crit">${bdg(c.c)}<div><b>${Math.ceil(c.ply/2)}${c.ply%2?'.':'...'} ${esc(c.san)}</b> <span class="mut">perdeu ${c.loss}% de chance${c.best?' · era melhor '+esc(c.best):''}<br>contra ${esc(c.g.opp)} · ${fmtDate(c.g.t)}</span></div><button class="btn alt sm" data-g="${esc(c.g.id)}" data-p="${c.ply}" onclick="openGame(this.dataset.g,+this.dataset.p)">Ver lance</button></div>`).join('')}`:''}`;
  }
  const qa=P.qa?`<div class="qa" role="status" aria-live="polite"><div class="row" style="justify-content:space-between;align-items:center"><b id="qa-st">${esc(P.qa.t)}</b><button class="btn alt sm" onclick="P.cancel=true;this.disabled=true">Parar</button></div>
    <div class="pf-prog" style="margin:10px 0 8px"><i id="qa-fill" style="width:${Math.round(P.qa.f*100)}%"></i></div>
    <p class="mut" style="margin:0;font-size:14px">O Stockfish está analisando suas partidas aqui no navegador. Cada análise é salva ao terminar; você pode parar quando quiser.</p></div>`:'';
  const qn=!P.qa&&P.qnote?`<p class="say ${P.qnote.c}" style="margin:10px 0 0" role="status">${P.qnote.c==='ok'?'✓ ':''}${esc(P.qnote.t)}</p>`:'';
  return `<div class="card" id="pf-qual"${P.qa?' aria-busy="true"':''}><h2>Qualidade de jogo</h2>${body}${P.qa?qa:ctl+qn}</div>`;
}
/* ---------- erros recorrentes nas aberturas ---------- */
const OPLY=24; // primeiras 12 jogadas
function opReplay(g){
  let r=P.opc.get(g.id);if(r)return r;
  const c=new Chess(),f=[c.fen()],h=[];
  const tk=(g.pgn||'').replace(/\[[^\]]*\]/g,' ').replace(/\{[^}]*\}/g,' ').replace(/\([^)]*\)/g,' ').replace(/\d+\.(\.\.)?/g,' ').replace(/1-0|0-1|1\/2-1\/2|\*/g,' ').split(/\s+/).filter(Boolean);
  for(const t of tk.slice(0,OPLY)){const m=c.move(t,{sloppy:true});if(!m)break;h.push(m);f.push(c.fen())}
  r={f,h};P.opc.set(g.id,r);return r;
}
const opSig=gs=>[P.cur&&P.cur.id,gs.length,gs[0]&&gs[0].id,P.an.size].join('|');
function opAgg(gs){
  const M=new Map();
  for(const g of gs){
    if(!g.pgn||g.ply<2)continue;
    const r=opReplay(g),an=P.an.get(g.id);let a2=null;
    for(let k=g.col==='w'?0:1;k<r.h.length;k+=2){
      const m=r.h[k],pk=r.f[k].split(' ').slice(0,4).join(' '),u=uci(m);
      let e=M.get(pk);if(!e){e={k,col:g.col,mv:new Map()};M.set(pk,e)}
      let x=e.mv.get(u);if(!x){x={u,san:m.san,n:0,W:0,D:0,L:0,ln:0,loss:0,best:'',g:null,k,ids:[]};e.mv.set(u,x)}
      x.n++;x[g.res]++;x.ids.push(g.id);
      if(!x.g||g.t>x.g.t){x.g=g;x.k=k}
      if(an&&an.E&&an.E.length>k+1){
        a2=a2||{h:r.h,f:r.f,E:an.E,C:[]};
        const c=clsOf(k,a2);
        if(c){x.ln++;x.loss+=c.loss;if(c.best&&!x.best)x.best=san(r.f[k],c.best,1)}
      }
    }
  }
  return M;
}
async function opCompute(gs){
  const sig=opSig(gs);if(P.opmBusy)return;P.opmBusy=sig;
  try{
    let i=0;for(const g of gs){if(g.pgn&&!P.opc.has(g.id))opReplay(g);if(++i%40===0)await sleep(0)}
    P.opmRes={sig,M:opAgg(gs)};
  }catch(e){P.opmRes={sig,M:new Map(),err:true}}
  P.opmBusy=null;fillOpm();
}
function fillOpm(){
  const el=$('#pf-opm');if(!el||!P.cur)return;
  const gs=viewGames(),sig=opSig(gs);
  if(!P.opmRes||P.opmRes.sig!==sig){
    el.innerHTML='<h2>Erros recorrentes nas aberturas</h2><p class="mut" style="margin:0" role="status">Calculando…</p>';
    opCompute(gs);return;
  }
  el.innerHTML=opmHtml(gs,P.opmRes.M);fillTodo();
}
function opTab(t){P.opm.tab=t;fillOpm()}
function seqStr(h,k){ // lances até o k (inclusive), com numeração; no máximo os 8 últimos
  const s=Math.max(0,k-7);let o=s>0?'… ':'';
  for(let i=s;i<=k;i++)o+=(i%2===0?(i/2+1)+'. ':i===s?(((i-1)/2+1)|0)+'... ':'')+h[i].san+' ';
  return o.trim();
}
function opItem(x,e,badge,detail){
  const r=opReplay(x.g),g=x.g;
  return `<div class="pf-crit">${badge}<div><b>${esc(seqStr(r.h,x.k))}</b> <span class="mut">(${e.col==='w'?'brancas':'pretas'})</span><br><span class="mut">${detail}${g.op?'<br>'+esc(g.op):''}</span></div><button class="btn alt sm" data-g="${esc(g.id)}" data-p="${x.k+1}" onclick="openGame(this.dataset.g,+this.dataset.p)">Ver lance</button></div>`;
}
function opmHtml(gs,M){
  const tab=P.opm.tab,rows=[];
  M.forEach(e=>e.mv.forEach(x=>rows.push({e,x})));
  const nAn=gs.filter(g=>P.an.has(g.id)).length,pct=v=>Math.round(v);
  let body='';
  if(tab==='eng'){
    const rec=rows.filter(r=>r.x.n>=2&&r.x.ln>=2&&r.x.loss/r.x.ln>=5).sort((a,b)=>b.x.loss-a.x.loss).slice(0,8);
    const one=rows.filter(r=>r.x.ln===1&&r.x.loss>=15).sort((a,b)=>b.x.loss-a.x.loss).slice(0,4);
    const cl=l=>l>20?'blunder':l>10?'mistake':'inacc';
    if(!nAn)body=`<p class="mut">Nenhuma partida analisada neste filtro. Use "Analisar pendentes" em Qualidade de jogo (logo acima): o Stockfish revisa suas partidas e aqui aparecem os lances ruins que você repete nas 12 primeiras jogadas.</p>`;
    else{
      body=(rec.length?`<p class="mut">Mesma posição, mesmo lance, repetido em partidas analisadas. Ordenado pelo prejuízo total.</p>`+rec.map(({e,x})=>{const av=x.loss/x.ln;
        return opItem(x,e,bdg(cl(av)),`Você jogou <b>${esc(x.san)}</b> em ${x.ln} partidas · perda média de ${pct(av)}% de chance${x.best?' · o motor preferia <b>'+esc(x.best)+'</b>':''}`)}).join('')
        :`<p class="mut">Nenhum erro de abertura se repetiu nas ${nAn} ${nAn===1?'partida analisada':'partidas analisadas'}. Isso é um bom sinal; analise mais partidas para ter uma amostra maior.</p>`)
        +(one.length&&rec.length<3?`<div style="height:10px"></div><b>Maiores erros isolados na abertura</b>`+one.map(({e,x})=>opItem(x,e,bdg(cl(x.loss)),`Você jogou <b>${esc(x.san)}</b> · perdeu ${pct(x.loss)}% de chance${x.best?' · o motor preferia <b>'+esc(x.best)+'</b>':''}`)).join(''):'')
        +`<p class="mut" style="margin:10px 0 0">Baseado em ${nAn} ${nAn===1?'partida analisada':'partidas analisadas'} neste filtro.</p>`;
    }
  }else{
    const sc=x=>(x.W+x.D/2)/x.n*100;
    // só o primeiro ponto ruim de cada sequência: descarta lances seguintes jogados nas mesmas partidas
    const kept=[];rows.filter(r=>r.e.k>=2&&r.x.n>=3&&sc(r.x)<=35).sort((a,b)=>a.e.k-b.e.k).forEach(r=>{if(!kept.some(q=>r.x.ids.every(id=>q.x.ids.includes(id))))kept.push(r)});
    const bad=kept.sort((a,b)=>b.x.n*(50-sc(b.x))-a.x.n*(50-sc(a.x))).slice(0,8);
    body=bad.length?`<p class="mut">Posições das 12 primeiras jogadas em que você repetiu o mesmo lance (3 partidas ou mais) e foi mal no resultado. Não depende de análise do motor.</p>`+bad.map(({e,x})=>{
      const al=[...e.mv.values()].filter(y=>y!==x&&y.n>=2&&sc(y)>sc(x)+15).sort((a,b)=>sc(b)-sc(a))[0];
      return opItem(x,e,`<span class="bd" style="background:${RC.L}">${x.n}×</span>`,`Você jogou <b>${esc(x.san)}</b>: ${x.W}V ${x.D}E ${x.L}D (${pct(sc(x))}%)${al?` · nesta posição, <b>${esc(al.san)}</b> rendeu ${pct(sc(al))}% em ${al.n} partidas`:''}`)}).join('')
      :`<p class="mut">Nenhuma posição de abertura com resultado ruim repetido (3 partidas ou mais com 35% ou menos de pontuação) neste filtro.</p>`;
  }
  return `<h2>Erros recorrentes nas aberturas</h2>
    <p class="mut">Para você corrigir: aponta onde, nas primeiras 12 jogadas, os mesmos deslizes aparecem de novo. Toque em "Ver lance" para abrir a partida naquele ponto.</p>
    <div class="pf-tabs" role="group" aria-label="Critério">
      <button class="pf-pill${tab==='eng'?' on':''}" aria-pressed="${tab==='eng'}" onclick="opTab('eng')">Pelo motor</button>
      <button class="pf-pill${tab==='res'?' on':''}" aria-pressed="${tab==='res'}" onclick="opTab('res')">Pelo resultado</button></div>${body}`;
}
const fmtD2=t=>{const d=new Date(t),o=d.getFullYear()!==new Date().getFullYear();return d.toLocaleDateString(LOC,o?{day:'2-digit',month:'short',year:'2-digit'}:{day:'2-digit',month:'short'})};
const giRow=(g,attr,acc)=>`<button class="gi" style="--rc:${RC[g.res]}" ${attr} aria-label="Revisar partida contra ${esc(g.opp)}"><span class="res" style="background:${RC[g.res]}">${RL[g.res]}</span><span class="t"><span class="l1"><i class="gc">${g.col==='w'?'○':'●'}</i>vs <b>${esc(g.opp)}</b> <span class="mut">${g.or??'?'}</span></span><span class="l2 mut">${SPN[g.sp]}${g.op?' · '+esc(g.op):''} · ${fmtD2(g.t)}</span></span>${acc||'<span></span>'}<span class="chev" aria-hidden="true">›</span></button>`;
function gameItem(g){
  const r=P.an.get(g.id);
  return giRow(g,`data-g="${esc(g.id)}" onclick="openGame(this.dataset.g)"`,r&&r.accuracy!=null?`<span class="gacc" title="Precisão">${r.accuracy.toFixed(0)}%</span>`:'');
}

/* ---------- renderização ---------- */
function renderAccs(){
  $('#pf-accs').innerHTML=P.accs.map(a=>`<button class="pf-pill${P.cur&&P.cur.id===a.id?' on':''}" aria-pressed="${!!P.cur&&P.cur.id===a.id}" data-id="${esc(a.id)}" onclick="loadAccount(this.dataset.id)"${P.busy||P.connecting?' disabled':''}>${esc(a.name)} · ${PLN[a.pl]}</button>`).join('');
  $('#cbtn').disabled=P.busy||P.connecting;
  $('#user').disabled=P.busy||P.connecting;
  $('#plat').disabled=P.busy||P.connecting;
  $('#imp').disabled=P.busy||P.connecting;
  const details=$('#accounts-card'),add=$('#pf-add-account-row');
  if(details)details.open=!P.cur;
  if(add)add.hidden=!P.cur;
}
function openAccountsCard(){
  const details=$('#accounts-card');if(details){details.open=true;details.scrollIntoView({behavior:'smooth',block:'start'})}
}
/* ---------- o que treinar agora ---------- */
function opmCalc(M){
  const rows=[];M.forEach(e=>e.mv.forEach(x=>rows.push({e,x})));
  const rec=rows.filter(r=>r.x.n>=2&&r.x.ln>=2&&r.x.loss/r.x.ln>=5).sort((a,b)=>b.x.loss-a.x.loss);
  const sc=x=>(x.W+x.D/2)/x.n*100,kept=[];
  rows.filter(r=>r.e.k>=2&&r.x.n>=3&&sc(r.x)<=35).sort((a,b)=>a.e.k-b.e.k).forEach(r=>{if(!kept.some(q=>r.x.ids.every(id=>q.x.ids.includes(id))))kept.push(r)});
  return {rec,bad:kept};
}
function todoItems(gs){
  const it=[],nAn=gs.filter(g=>P.an.has(g.id)).length,pend=gs.filter(g=>!P.an.has(g.id)&&g.ply>=6).length;
  if(nAn<5&&pend>0)it.push({ic:'🔍',t:'Analise mais partidas',d:`${nAn===0?'Nenhuma partida analisada ainda':nAn+(nAn===1?' partida analisada':' partidas analisadas')}. Com 5 ou mais, o site aponta seus erros e os que se repetem nas aberturas.`,b:'Analisar 5 partidas',a:'an'});
  const res=P.opmRes&&P.opmRes.sig===opSig(gs)?opmCalc(P.opmRes.M):null;
  if(res&&res.rec.length){const x=res.rec[0].x,r=opReplay(x.g);it.push({ic:'♟',t:`${res.rec.length} ${res.rec.length===1?'erro de abertura que você repete':'erros de abertura que você repete'}`,d:`O mais pesado: ${seqStr(r.h,x.k)} (${x.ln} partidas).`,b:'Ver erros',a:'opm',t2:'eng'})}
  else if(res&&res.bad.length){const x=res.bad[0].x,r=opReplay(x.g);it.push({ic:'♟',t:`${res.bad.length} ${res.bad.length===1?'posição de abertura com resultado ruim':'posições de abertura com resultado ruim'}`,d:`Por exemplo: ${seqStr(r.h,x.k)} (${x.W}V ${x.D}E ${x.L}D).`,b:'Ver posições',a:'opm',t2:'res'})}
  const m=new Map();gs.filter(g=>g.fam).forEach(g=>{const k=g.col+'|'+g.fam,r=m.get(k)||[];r.push(g);m.set(k,r)});
  const wk=[...m].map(([k,v])=>({k,v,w:wdl(v)})).filter(x=>x.v.length>=5&&score(x.w)<45).sort((a,b)=>score(a.w)-score(b.w))[0];
  if(wk){const [c,f]=wk.k.split('|');it.push({ic:'📉',t:`Sua abertura mais fraca: ${f}`,d:`Com as ${c==='w'?'brancas':'pretas'}: ${wk.v.length} partidas, ${Math.round(score(wk.w))}% de pontuação.`,b:'Ver partidas',a:'op',c,f})}
  if(typeof Z!=='undefined'&&Z.log&&Z.log.length){
    const lc=logByCat(),tk=Object.keys(lc).filter(k=>THN[k]&&lc[k].n>=5&&lc[k].ok/lc[k].n<.7).sort((a,b)=>lc[a].ok/lc[a].n-lc[b].ok/lc[b].n)[0];
    if(tk)it.push({ic:'🎯',t:`Tática para reforçar: ${THN[tk]}`,d:`${lc[tk].ok} acertos em ${lc[tk].n} tentativas (${Math.round(lc[tk].ok/lc[tk].n*100)}%).`,b:'Treinar',a:'tac',k:tk});
  }
  return it.slice(0,4);
}
function todoInner(gs){
  const it=todoItems(gs);
  return '<h2>O que treinar agora</h2>'+(it.length?`<div class="td">${it.map(x=>`<div class="td-i"><span class="td-ic" aria-hidden="true">${x.ic}</span><div><b>${esc(x.t)}</b><div class="mut">${esc(x.d)}</div></div><button class="btn sm" data-a="${x.a}" data-t="${x.t2||''}" data-c="${x.c||''}" data-f="${esc(x.f||'')}" data-k="${x.k||''}" onclick="todoGo(this)"${P.busy?' disabled':''}>${x.b}</button></div>`).join('')}</div>`
    :'<p class="mut" style="margin:0">Sem alertas por enquanto. Sincronize mais partidas, analise algumas e resolva problemas táticos: as recomendações aparecem aqui.</p>');
}
function fillTodo(){const e=$('#pf-todo');if(e&&P.cur)e.innerHTML=todoInner(viewGames())}
function todoGo(b){
  const a=b.dataset.a,sc=id=>{const e=$(id);if(e)e.scrollIntoView({behavior:matchMedia('(prefers-reduced-motion:reduce)').matches?'auto':'smooth',block:'start'})};
  if(a==='an'){P.bn='5';batchAnalyze();setTimeout(()=>sc('#pf-qual'),80)}
  else if(a==='opm'){P.opm.tab=b.dataset.t||'eng';fillOpm();sc('#pf-opm')}
  else if(a==='op')pickOp(b.dataset.c,b.dataset.f);
  else if(a==='tac'){show('problemas');pickCat(b.dataset.k)}
}
function renderPerfil(){
  renderAccs();
  const el=$('#pf-main'),a=P.cur;
  if(!a){el.innerHTML=`<div class="card"><h2>Nenhuma conta conectada</h2><p class="mut" style="margin:0">Informe seu usuário acima. Importamos suas partidas mais recentes, guardamos tudo aqui no navegador e mostramos ratings, aberturas, resultados e a qualidade do seu jogo.</p></div>`;return}
  if(P.f.speed!=='all'&&!P.games.some(g=>g.sp===P.f.speed))P.f.speed='all';
  const gs=viewGames(),all=wdl(gs),st=streaks(gs),dis=P.busy||P.connecting?' disabled':'';
  const sel=(v,o)=>o.map(([k,l])=>`<option value="${k}"${String(v)===String(k)?' selected':''}>${l}</option>`).join('');
  const spOpts=[['all','Todos os ritmos']].concat(SPO.filter(k=>P.games.some(g=>g.sp===k)).map(k=>[k,SPN[k]]));
  const ins=insights(gs);
  const opG=P.op?gs.filter(g=>g.col===P.op.c&&g.fam===P.op.fam):gs,list=opG.filter(g=>P.rf==='all'||g.res===P.rf);
  const head=`<div class="card"><div class="pf-head">
    <div class="pf-av">${esc(a.name[0].toUpperCase())}${a.avatar?`<img src="${esc(a.avatar)}" alt="" onerror="this.remove()">`:''}</div>
    <div style="flex:1;min-width:200px"><h2 style="margin:0">${esc(a.name)}</h2>
      <p class="mut" style="margin:0">${PLN[a.pl]} · <a href="${esc(a.url)}" target="_blank" rel="noopener">ver perfil público</a></p>
      <p class="mut" style="margin:0">${P.games.length} partidas salvas · última sincronização: ${a.lastSync?fmtDT(a.lastSync):'nunca'}</p></div>
    <div class="row"><button class="btn" onclick="runSync('sync')"${dis}>Sincronizar</button>
      ${a.complete?'<span class="mut">Histórico completo</span>':`<button class="btn alt" onclick="runSync('older',200)"${dis}>Importar mais antigas</button>`}
      <button class="btn alt" onclick="removeAcc()"${dis}>Remover conta</button></div></div>
    ${P.note?`<p class="say ${P.note.c}" style="margin:12px 0 0" role="status">${esc(P.note.t)}</p>`:''}
    <div class="rt" style="margin-top:16px">${ratingTiles(a)}</div></div>`;
  const spc=k=>P.games.filter(g=>g.sp===k).length,pb=(on,fn,l,n)=>`<button class="pf-pill${on?' on':''}" aria-pressed="${on}" onclick="${fn};P.show=30;renderPerfil()">${l}<small>${n}</small></button>`;
  const filt=`<div class="card"><div class="pf-bar" style="justify-content:space-between"><b>Filtrar estatísticas</b><span class="mut">${gs.length} de ${P.games.length} partidas no filtro</span></div>
    <div class="pf-tabs" role="group" aria-label="Ritmo">${pb(P.f.speed==='all',"P.f.speed='all'",'Todos',P.games.length)}${SPO.filter(k=>spc(k)).map(k=>pb(P.f.speed===k,"P.f.speed='"+k+"'",SPN[k],spc(k))).join('')}</div>
    <div class="pf-bar">
    <select aria-label="Período" onchange="P.f.period=this.value;P.show=30;renderPerfil()">${sel(P.f.period,[['all','Todo o histórico'],['30','Últimos 30 dias'],['90','Últimos 90 dias'],['365','Último ano']])}</select>
    <select aria-label="Cor" onchange="P.f.col=this.value;P.show=30;renderPerfil()">${sel(P.f.col,[['all','Brancas e pretas'],['w','Só brancas'],['b','Só pretas']])}</select>
    <select aria-label="Tipo" onchange="P.f.rated=this.value;P.show=30;renderPerfil()">${sel(P.f.rated,[['all','Ranqueadas e casuais'],['1','Só ranqueadas'],['0','Só casuais']])}</select></div></div>`;
  if(!gs.length){el.innerHTML=head+filt+`<div class="card"><p class="mut" style="margin:0">Nenhuma partida neste filtro. Ajuste os filtros ou use "Importar mais antigas".</p></div>`+reportHistoryHtml();return}
  const sum=`<div class="card"><h2>Resumo</h2>
    <div class="stat"><div><b>${all.n}</b><span class="mut">partidas</span></div><div><b>${Math.round(score(all))}%</b><span class="mut">pontuação</span></div><div><b>${all.W}</b><span class="mut">vitórias</span></div><div><b>${all.D}</b><span class="mut">empates</span></div><div><b>${all.L}</b><span class="mut">derrotas</span></div></div>
    ${bar(all)}<p class="mut" style="margin:0">Pontuação = vitórias + metade dos empates. Sequência atual: ${st.cur} ${st.kind==='W'?'vitórias':st.kind==='L'?'derrotas':'empates'}. Maior sequência de vitórias: ${st.best}.</p></div>`;
  const cor=`<div class="card"><h2>Por cor</h2>${rowW('Brancas',wdl(gs.filter(g=>g.col==='w')))}${rowW('Pretas',wdl(gs.filter(g=>g.col==='b')))}<h2 style="margin-top:18px">Por ritmo</h2>${SPO.filter(k=>gs.some(g=>g.sp===k)).map(k=>rowW(SPN[k],wdl(gs.filter(g=>g.sp===k)))).join('')}</div>`;
  const gcard=`<div class="card" id="pf-games"><div class="pf-bar" style="justify-content:space-between"><h2 style="margin:0">Partidas${P.op?' · '+esc(P.op.fam):''}</h2>
    <select aria-label="Resultado" onchange="P.rf=this.value;P.show=30;renderPerfil()">${sel(P.rf,[['all','Todos os resultados'],['W','Vitórias'],['D','Empates'],['L','Derrotas']])}</select></div>
    ${P.op?`<div class="pf-chip"><span>Abertura: <b>${esc(P.op.fam)}</b> com as ${P.op.c==='w'?'brancas':'pretas'}</span><div style="flex:1;min-width:120px">${bar(wdl(opG))}</div><span class="mut">${opG.length} partidas · ${Math.round(score(wdl(opG)))}%</span><button class="btn alt sm" onclick="pickOp()">Limpar filtro</button></div>`:''}<div class="gl">${list.slice(0,P.show).map(gameItem).join('')||'<p class="mut">Nenhuma partida com esse resultado.</p>'}</div>
    ${list.length>P.show?`<div class="row" style="margin-top:14px"><button class="btn alt" onclick="P.show+=30;renderPerfil()">Mostrar mais (${list.length-P.show} restantes)</button></div>`:''}</div>`;
  el.innerHTML=head+repCard()+`<div class="card" id="pf-todo">${todoInner(gs)}</div>`+filt+
    (ins.length?`<div class="card"><h2>O que os números sugerem</h2><ul class="pf-ins">${ins.map(x=>`<li>${esc(x)}</li>`).join('')}</ul></div>`:'')+
    `<div class="pf-grid">${sum}${cor}</div>`+ratingChart()+
    `<div class="pf-grid">${openingsCard(gs)}<div class="stack">${termCard(gs)}${strengthCard(gs)}</div></div>`+
    qualityCard(gs)+'<div class="card" id="pf-opm"></div>'+gcard;
  fillOpm();
}
function renderHome(){
  const a=P.cur;
  $('#hacc').innerHTML=a?`<div class="pf-head" style="gap:14px"><div class="pf-av" style="width:52px;height:52px;font-size:22px">${esc(a.name[0].toUpperCase())}${a.avatar?`<img src="${esc(a.avatar)}" alt="" onerror="this.remove()">`:''}</div>
      <div><b>${esc(a.name)}</b><div class="mut">${PLN[a.pl]} · ${P.games.length} partidas salvas</div><div class="mut">Última sincronização: ${a.lastSync?fmtDT(a.lastSync):'nunca'}</div></div></div>
    <div class="row" style="margin-top:14px"><button class="btn" onclick="show('perfil')">Abrir perfil</button><button class="btn alt" onclick="show('perfil');runSync('sync')"${P.busy?' disabled':''}>Sincronizar</button></div>`
    :`<p class="mut">Conecte um usuário do Lichess ou do chess.com para importar suas partidas neste navegador. Não precisa criar uma conta Gambito.</p><button class="btn" onclick="openPlatformAccount()">Conectar Lichess ou chess.com</button>`;
  const rec=P.games.slice(0,20),r=wdl(rec);
  $('#dmsg').textContent=a?(rec.length?`Saldo das últimas ${rec.length} partidas: ${r.W} vitórias, ${r.D} empates e ${r.L} derrotas.`:'Nenhuma partida salva ainda. Abra o perfil e sincronize.'):'Conecte uma conta de xadrez para ver seus ratings e o saldo das últimas partidas.';
  $('#wdl').innerHTML=rec.length?bar(r):'';
  $('#rt').innerHTML=a?ratingTiles(a):'';
  $('#gmsg').textContent=P.games.length?'Escolha uma partida para revisar.':'Suas últimas partidas aparecem aqui. Escolha uma para revisar.';
  $('#gl').innerHTML=P.games.slice(0,8).map(gameItem).join('');
  renderHomeParrot();
  homeMode();
}
function renderHomeParrot(){
  const el=$('#hparrot');if(!el)return;
  const A=Z.wp,done=A?Object.keys(A.results).length:0,n=A?.ids.length||0;
  const pct=n?Math.round(done/n*100):0;
  const copy=A?(A.completedAt?(IS_EN?'Pack complete — repeat to improve your time.':'Pacote concluído — repita para melhorar seu tempo.'):(IS_EN?`${done}/${n} puzzles completed · attempt ${A.attempt}`:`${done}/${n} exercícios concluídos · tentativa ${A.attempt}`)):(IS_EN?'Learn by repetition. Repeat the same pack and reduce your time.':'Aprenda por repetição. Repita o mesmo conjunto e reduza seu tempo.');
  const action=A?(A.completedAt?(IS_EN?'Repeat pack':'Repetir pacote'):(done?(IS_EN?'Continue pack':'Continuar pacote'):(IS_EN?'Start pack':'Começar pacote'))):(IS_EN?'Create pack':'Criar pacote');
  el.innerHTML=`<article class="home-parrot-card"><img src="./icons/parrot.svg" alt="" aria-hidden="true"><div><b>${IS_EN?'Parrot method':'Método Parrot'}</b><span>${copy}</span></div><button class="btn" onclick="${A?'trainingPackStart()':"show('problemas');zView('train')"}">${action}</button>${A?`<div class="home-parrot-progress" aria-label="${pct}%"><i style="width:${pct}%"></i></div>`:''}</article>`;
}
/* ---------- guia de primeiro uso ---------- */
function renderOnb(){
  const el=$('#onb');if(!el)return;
  let off=false;try{off=profileGet('gb.onb')==='1'}catch(e){}
  const zl=typeof Z!=='undefined'&&Z.log?Z.log.length:0;
  const st=[
    {t:'Conecte Lichess ou chess.com',d:'Informe seu nome de usuário. Não é preciso criar uma conta Gambito nem informar sua senha.',done:!!P.cur,b:'Conectar usuário'},
    {t:'Importe suas partidas',d:'As partidas recentes são salvas neste navegador. A importação pode levar de alguns segundos a poucos minutos.',done:P.games.length>0,b:'Importar partidas'},
    {t:'Analise 5 partidas com o Stockfish',d:'O motor roda no seu navegador. No modo Rápido, calcule algo em torno de meio minuto por partida (varia com o aparelho).',done:P.an.size>=5,b:'Analisar 5 partidas'},
    {t:'Veja o que treinar',d:'Confira os erros que você repete nas aberturas e resolva problemas táticos.',done:zl>0,b:'Ver o que treinar'}];
  const now=st.findIndex(x=>!x.done);
  if(off||now<0){el.innerHTML='';return}
  el.innerHTML=`<div class="card onb"><div class="pf-bar" style="justify-content:space-between"><h2 style="margin:0">Comece em 4 passos</h2><button class="btn alt sm" onclick="try{profileSet('gb.onb','1')}catch(e){};renderOnb()">Ocultar guia</button></div>
    <ol>${st.map((x,i)=>`<li class="${x.done?'done':i===now?'now':''}"><span class="n" aria-hidden="true">${x.done?'✓':i+1}</span><div class="tx"><b>${x.t}</b>${x.done?'<span class="sr"> (concluído)</span>':''}<div class="mut">${x.d}</div>${i===now?`<button class="btn" onclick="onbGo(${i})"${P.busy?' disabled':''}>${x.b}</button>`:''}</div></li>`).join('')}</ol></div>`;
}
function onbGo(i){
  if(i===0)openPlatformAccount();
  else if(i===1){show('perfil');runSync('sync')}
  else if(i===2){show('perfil');P.bn='5';batchAnalyze();setTimeout(()=>{const e=$('#pf-qual');if(e)e.scrollIntoView({block:'start'})},80)}
  else{show('perfil');setTimeout(()=>{const e=$('#pf-todo');if(e)e.scrollIntoView({block:'start'})},60)}
}
function renderAll(){renderPerfil();renderHome();renderOnb();renderPick()}


/* =====================================================================
   PROBLEMAS: base local, categorias, download e progresso
   ===================================================================== */
const GROUPS=[
  {k:'mates',n:'Xeque-mates',c:'#A3392B',d:'Dê o mate no número certo de lances e aprenda os padrões clássicos.',t:['mate','mateIn1','mateIn2','mateIn3','mateIn4','mateIn5','backRankMate','smotheredMate','anastasiaMate','arabianMate','bodenMate','doubleBishopMate','dovetailMate','hookMate']},
  {k:'tac',n:'Motivos táticos',c:'#7A5233',d:'Os golpes que ganham material no meio-jogo.',t:['fork','pin','skewer','discoveredAttack','doubleCheck','xRayAttack','attraction','deflection','interference','clearance','intermezzo','quietMove','zugzwang','sacrifice','hangingPiece','trappedPiece','capturingDefender','defensiveMove']},
  {k:'fin',n:'Finais',c:'#4F6B3A',d:'Converta ou salve posições com poucas peças.',t:['endgame','pawnEndgame','rookEndgame','bishopEndgame','knightEndgame','queenEndgame','queenRookEndgame']},
  {k:'fase',n:'Fases da partida',c:'#3F7CAC',d:'Problemas típicos de cada etapa do jogo.',t:['opening','middlegame']},
  {k:'esp',n:'Peões e lances especiais',c:'#7B5BA5',d:'Promoções, en passant, roque e peões avançados.',t:['advancedPawn','promotion','underPromotion','enPassant','castling']},
  {k:'rei',n:'Ataque ao rei',c:'#C47A1E',d:'Ataque direto ao rei adversário.',t:['kingsideAttack','queensideAttack','exposedKing','attackingF2F7']},
  {k:'ext',n:'Extensão e objetivo',c:'#5F7385',d:'Escolha pela duração do problema ou pelo que ele pede.',t:['oneMove','short','long','veryLong','crushing','advantage','equality']}
];
const ICON={mate:'♚',mateIn1:'#1',mateIn2:'#2',mateIn3:'#3',mateIn4:'#4',mateIn5:'#5+',backRankMate:'♜',smotheredMate:'♞',anastasiaMate:'♞',arabianMate:'♞',bodenMate:'♝',doubleBishopMate:'♝',dovetailMate:'♛',hookMate:'♜',
  fork:'♞',pin:'♝',skewer:'♜',discoveredAttack:'♗',doubleCheck:'++',xRayAttack:'✕',attraction:'→',deflection:'↗',interference:'⊥',clearance:'◌',intermezzo:'!',quietMove:'…',zugzwang:'Z',sacrifice:'♛!',hangingPiece:'♟',trappedPiece:'▣',capturingDefender:'×',defensiveMove:'♖',
  endgame:'♔',pawnEndgame:'♙',rookEndgame:'♖',bishopEndgame:'♗',knightEndgame:'♘',queenEndgame:'♕',queenRookEndgame:'♕♖',opening:'1.',middlegame:'♕',
  advancedPawn:'♙',promotion:'=♕',underPromotion:'=♘',enPassant:'e.p.',castling:'O-O',kingsideAttack:'K→',queensideAttack:'←Q',exposedKing:'♔!',attackingF2F7:'f7',
  oneMove:'1',short:'2',long:'3',veryLong:'4+',crushing:'+−',advantage:'±',equality:'=',mix:'♟'};
const DIFF={any:['Qualquer nível',0,9999],easy:['Fácil (até 1300)',0,1300],mid:['Médio (1300–1800)',1300,1800],hard:['Difícil (1800–2200)',1800,2200],vhard:['Muito difícil (2200+)',2200,9999]};
const Z={db:new Map(),log:[],cs:{},view:'train',cat:'mix',grp:'mates',diff:'any',mode:'new',busy:false,msg:'',catalogLoaded:false,catalogPromise:null,res:null,wp:null,wpList:[],wpHist:[],wpErr:''};
Z.ready=new Promise(r=>Z.res=r);
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
const rand=a=>a[Math.floor(Math.random()*a.length)];
const inCat=p=>Z.cat==='mix'||(p.th||[]).includes(Z.cat);
const inDiff=p=>{const d=DIFF[Z.diff];return Z.diff==='any'||(p.r&&p.r>=d[1]&&p.r<d[2])};
async function loadPuzzles(){
  try{(await dbAll('puzzles')).forEach(p=>Z.db.set(p.id,p))}catch(e){}
  try{Z.log=(await dbAll('plog')).sort((a,b)=>a.t-b.t)}catch(e){}
  for(const p of LOCAL)if(!Z.db.has(p.id)){const q={...p,src:'local',st:'new',tries:0,at:0,t:0};Z.db.set(q.id,q);try{await dbPut('puzzles',q)}catch(e){}}
  Z.res();
}
function catalogPuzzle(row){
  if(!Array.isArray(row)||row.length!==5)throw new Error('Invalid offline puzzle row.');
  const [id,fen,moves,rating,themes]=row,uciMoves=String(moves).split(/\s+/).filter(Boolean);
  const position=new Chess(fen),first=uciMoves.length?mv(position,uciMoves[0]):null;
  if(!id||!first||uciMoves.length<2)throw new Error(`Invalid offline puzzle: ${id||'unknown id'}.`);
  const puzzleFen=position.fen(),solution=uciMoves.slice(1),check=new Chess(puzzleFen);
  for(const move of solution)if(!mv(check,move))throw new Error(`Illegal solution in offline puzzle: ${id}.`);
  return {id,src:'catalog',r:Number(rating)||null,th:String(themes).split(/\s+/).filter(Boolean),fen:puzzleFen,last:[first.from,first.to],sol:solution,st:'new',tries:0,at:0,t:0};
}
async function loadPuzzleCatalog(){
  await Z.ready;
  if(Z.catalogLoaded)return;
  if(!Z.catalogPromise)Z.catalogPromise=(async()=>{
    const response=await fetch('./data/puzzles.json');
    if(!response.ok)throw new Error(`Offline puzzle catalog request failed (${response.status}).`);
    const rows=await response.json();
    if(!Array.isArray(rows)||!rows.length)throw new Error('Offline puzzle catalog has an invalid format.');
    let valid=0;
    for(const row of rows){
      let puzzle;
      try{puzzle=catalogPuzzle(row)}
      catch(error){console.error('Skipping invalid offline puzzle row.',error);continue}
      valid++;
      if(!Z.db.has(puzzle.id))Z.db.set(puzzle.id,puzzle);
    }
    if(!valid)throw new Error('Offline puzzle catalog contains no usable puzzles.');
    Z.catalogLoaded=true;
  })();
  try{await Z.catalogPromise}
  catch(error){Z.catalogPromise=null;throw error}
}
function focusPuzzleBoard(){
  if(!PREFERENCES.focus)return;
  const board=$('#pb');
  if(!board||(!$('#problemas').classList.contains('on')&&!$('#parrot').classList.contains('on')))return;
  const square=board.querySelector('.sq[tabindex="0"]');
  if(square)square.focus({preventScroll:true});
  const rect=board.getBoundingClientRect(),header=document.querySelector('header'),nav=document.querySelector('nav');
  const topInset=header?header.getBoundingClientRect().height:0;
  const bottomInset=window.innerWidth<=900&&nav?nav.getBoundingClientRect().height:0;
  const usable=Math.max(0,window.innerHeight-topInset-bottomInset);
  const target=window.scrollY+rect.top-topInset-Math.max(8,(usable-rect.height)/2);
  window.scrollTo({top:Math.max(0,target),behavior:'auto'});
}
async function nextZ(){
  await Z.ready;if(Z.busy)return;
  if(Z.mode==='pack'){
    Z.busy=true;
    try{await packNext()}
    finally{Z.busy=false;renderCats()}
    return;
  }
  if(Z.mode==='packtrain'){
    Z.busy=true;
    try{await trainingPackNext()}
    finally{Z.busy=false;renderCats()}
    return;
  }
  Z.busy=true;Z.msg='';renderCats();
  try{
    await loadPuzzleCatalog();
    const cur=PZ&&PZ.id;
    const base=p=>inCat(p)&&inDiff(p)&&p.id!==cur;
    const pool=()=>[...Z.db.values()].filter(p=>base(p)&&(Z.mode==='review'?p.st==='failed':p.st!=='solved'));
    let pk=null,pl=pool(),note='';
    if(Z.mode==='review'){
      if(!pl.length){
        pl=[...Z.db.values()].filter(p=>inCat(p)&&inDiff(p)&&p.st==='failed');
        if(!pl.length){say('Nenhum problema com erro nesta categoria e nível.');return}
      }
      pk=rand(pl);
    }else if(pl.length)pk=rand(pl);
    if(!pk&&Z.mode==='new'){
      const rs=[...Z.db.values()].filter(p=>inCat(p)&&inDiff(p));
      if(rs.length){pk=rand(rs);note=pk.st==='solved'?'Não há problemas novos; repetindo um já resolvido.':'Só há um problema disponível para essa combinação.'}
    }
    if(!pk){
      say('Não encontrei problemas para essa combinação. Tente outro nível ou categoria.','bad');return}
    setPuzzle(pk,true);
    if(note){const f=$('#psay');f.textContent=note+' '+f.textContent}
  }catch(error){
    console.error('Could not load the offline puzzle catalog.',error);
    say('Não foi possível carregar a base local de problemas. Verifique a conexão e tente novamente.','bad');
  }finally{Z.busy=false;renderCats()}
}
async function recordResult(pz=PZ){
  if(!pz||pz.logged)return;pz.logged=true;
  const ok=!pz.fail,now=Date.now(),p=Z.db.get(pz.id);
  if(p){p.tries=(p.tries||0)+1;p.at=now;if(ok)p.st='solved';else if(p.st!=='solved')p.st='failed';try{await dbPut('puzzles',p)}catch(e){}}
  const e={id:now+'-'+pz.id,pid:pz.id,t:now,ok,ms:Math.min(now-(pz.t0||now),36e5),r:pz.r||null,th:(pz.th||[]).filter(x=>!META.includes(x))};
  Z.log.push(e);try{await dbPut('plog',e)}catch(err){}
  packNote(pz,ok);
  trainingPackNote(pz,ok,e.ms);
  zStats();
}
function catStat(k){let n=0,s=0,f=0;Z.db.forEach(p=>{if(k==='mix'||(p.th||[]).includes(k)){n++;if(p.st==='solved')s++;else if(p.st==='failed')f++}});return {n,s,f}}
function zStats(){let s=0;Z.db.forEach(p=>{if(p.st==='solved')s++});$('#cnt').textContent=s;renderCats()}
function zinfo(){const e=$('#zinfo');if(!e)return;const c=catStat(Z.cat);e.textContent=IS_EN?`${c.n} available offline · ${c.s} solved · ${c.f} with mistakes`:`${c.n} disponíveis offline · ${c.s} resolvidos · ${c.f} com erros`}
const ZV=['train','cats','stats'];
function zView(v){
  Z.view=v;
  ZV.forEach(k=>{const e=$('#zv-'+k);if(e)e.hidden=k!==v});
  document.querySelectorAll('.zsub button').forEach(b=>{const on=b.dataset.v===v;b.classList.toggle('on',on);b.setAttribute('aria-pressed',on)});
  renderCats();
}
function pickCat(k){Z.cat=k;Z.mode='new';zView('train');nextZ()}
function pickReview(){Z.cat='mix';Z.mode='review';zView('train');nextZ()}
function playId(id){const p=Z.db.get(id);if(!p)return;zView('train');setPuzzle({...p},true)}
async function resetPz(){
  if(!confirm('Zerar o histórico e o progresso dos problemas? Os problemas baixados continuam salvos.'))return;
  await dbClear('plog');Z.log=[];
  const all=[...Z.db.values()];all.forEach(p=>{p.st='new';p.tries=0;p.at=0});
  try{await dbPut('puzzles',all)}catch(e){}
  Z.wp=null;Z.wpHist=[];Z.wpList=[];Z.mode='new';
  try{profileSet('gb.parrot','null');profileSet('gb.parrotlist','[]');profileSet('gb.parrothist','[]');profileSet('gb.woodpecker','null');profileSet('gb.woodpeckerhist','[]')}catch(e){}
  renderTrainingPack();
  renderTrainingPackList();
  zStats();
}
const catColor=k=>{const g=GROUPS.find(x=>x.t.includes(k));return g?g.c:'#3A2519'};
function logByCat(){const o={};Z.log.forEach(e=>e.th.forEach(k=>{const c=o[k]||(o[k]={n:0,ok:0});c.n++;if(e.ok)c.ok++}));return o}
const ring=(pct,col,trk='#DCCBAE')=>{const c=2*Math.PI*17,d=pct==null?0:pct/100*c;
  return `<svg viewBox="0 0 44 44" class="zring" role="img" aria-label="Avanço rumo ao nível Mestre: ${pct||0}%"><circle cx="22" cy="22" r="17" fill="none" stroke="${trk}" stroke-width="5"/><circle cx="22" cy="22" r="17" fill="none" stroke="${col}" stroke-width="5" stroke-linecap="round" stroke-dasharray="${d} ${c}" transform="rotate(-90 22 22)"/><text x="22" y="26" text-anchor="middle">${(pct||0)+'%'}</text></svg>`};
const lvl=(s,rate)=>s>=40&&rate>=80?{n:'Mestre',c:'#C98E1A'}:s>=15?{n:'Avançado',c:'#7B5BA5'}:s>=5?{n:'Praticante',c:'#3F7CAC'}:s>=1?{n:'Iniciante',c:'#6E9B3E'}:{n:'Novo',c:'#9C8A70'};
const prog=(s,rate)=>s>=40?(rate>=80?100:99):Math.round(s/40*100); // avanço rumo a Mestre: 40 resolvidos sem erro e 80% de acerto
function renderBar0(){
  const el=$('#zbar'),ad=$('#zadv');if(!el)return;
  const dis=Z.busy?' disabled':'',sel=(v,o)=>o.map(([k,l])=>`<option value="${k}"${v===k?' selected':''}>${l}</option>`).join('');
  const QK=['mateIn1','mateIn2','mateIn3','fork','pin','skewer','discoveredAttack','backRankMate','endgame','opening','middlegame'];
  const keys=['mix',...(Z.cat!=='mix'&&!QK.includes(Z.cat)?[Z.cat]:[]),...QK];
  const chip=k=>{const on=Z.cat===k&&Z.mode!=='pack'&&Z.mode!=='packtrain',c=k==='mix'?'#3A2519':catColor(k);return `<button class="zchip${on?' on':''}" style="--zc:${c}" aria-pressed="${on}" data-k="${k}" onclick="pickCat(this.dataset.k)"${dis}><b>${ICON[k]||'♟'}</b>${esc(k==='mix'?'Misto':THN[k]||k)}</button>`};
  el.innerHTML=`<div class="zfilter-head"><b>${IS_EN?'Filter by category':'Filtre por categoria'}</b><span>${IS_EN?'Swipe to see more':'Role para ver mais'} →</span></div><div class="zchips-wrap"><div class="zchips" role="group" aria-label="${IS_EN?'Puzzle category':'Categoria do problema'}">${keys.map(chip).join('')}<button class="zchip more" style="--zc:#7A5233" onclick="zView('cats')"><b>▦</b>${IS_EN?'All':'Todas'}</button></div></div><p class="mut" id="zmsg" role="status" aria-live="polite">${esc(Z.msg)}</p>`;
  const row=el.querySelector('.zchips'),on=row&&row.querySelector('.zchip.on');
  if(on)row.scrollLeft=on.offsetLeft-row.clientWidth/2+on.clientWidth/2;
  if(ad)ad.innerHTML=`<summary>Ajustes</summary>
    <div class="zrow"><select aria-label="Nível" onchange="Z.diff=this.value;nextZ()"${dis}>${sel(Z.diff,Object.keys(DIFF).map(k=>[k,DIFF[k][0]]))}</select>
      <select aria-label="Modo" onchange="Z.mode=this.value;nextZ()"${dis}>${sel(Z.mode,[['new','Problemas novos'],['review','Revisar erros']])}</select></div>
    <div class="row"><button class="btn alt sm" onclick="daily();zView('train')">Problema do dia</button></div>
    <p class="mut" id="zinfo" style="margin:8px 0 0"></p>`;
  zinfo();
}
function catCard(k,col){
  const t=catStat(k),c=Z.cs[k],rate=c?Math.round(c.ok/c.n*100):null,lv=lvl(t.s,rate||0);
  return `<button class="zc${Z.cat===k?' on':''}" style="--zc:${col};--zt:${col}1c;--zb:${col}55" data-k="${k}" onclick="pickCat(this.dataset.k)" aria-label="${esc(THN[k])}: ${t.s} resolvidos, nível ${lv.n}">
    <div class="zh"><span class="zt">${ICON[k]||'♟'}</span>${ring(prog(t.s,rate||0),col)}</div>
    <b>${esc(THN[k])}</b><span class="mut">${t.s} resolvidos${t.n?' · '+t.n+' salvos':''}${c&&c.n>=3?' · '+rate+'% de acerto':''}</span><span class="zlv" style="background:${lv.c}">${lv.n}</span></button>`;
}
function renderCatGrid(){
  const el=$('#zv-cats');if(!el)return;
  const mix=catStat('mix'),all=Z.log.length?Math.round(Z.log.filter(e=>e.ok).length/Z.log.length*100):null;
  el.innerHTML=`<div class="zhero">
      <button class="zc wide" style="--zc:#3A2519" onclick="pickCat('mix')"><div class="zh"><span class="zt">♟</span>${ring(prog(mix.s,all||0),'#F3E9D6','rgba(255,255,255,.3)')}</div><b>Misto</b><span class="mut">Problemas de todas as categorias, sorteados.</span></button>
      <button class="zc wide" style="--zc:#A3392B" onclick="pickReview()"><div class="zh"><span class="zt">↻</span><span class="pf-big" style="color:#fff">${mix.f}</span></div><b>Revisar erros</b><span class="mut">${mix.f?'Problemas que você errou ou resolveu com ajuda.':'Nenhum erro pendente por enquanto.'}</span></button>
      <button class="zc wide" style="--zc:#C98E1A" onclick="daily();zView('train')"><div class="zh"><span class="zt">★</span></div><b>Problema do dia</b><span class="mut">Um desafio local diferente a cada dia.</span></button>
    </div>
    <p class="mut" style="margin:14px 2px 0">O anel mostra seu avanço rumo ao nível Mestre (40 problemas resolvidos sem erro, com 80% de acerto). Os níveis sobem com problemas resolvidos sem erro: Iniciante (1), Praticante (5), Avançado (15) e Mestre (40). A taxa de acerto fica em Estatísticas.</p>
    ${GROUPS.map(g=>`<div class="card zg" style="--zc:${g.c};--zt:${g.c}22"><h3 class="zgh"><i></i>${g.n}</h3><p class="mut">${g.d}</p><div class="zgrid">${g.t.map(k=>catCard(k,g.c)).join('')}</div></div>`).join('')}`;
}
const dkey=d=>d.getFullYear()*10000+(d.getMonth()+1)*100+d.getDate();
const fmtMs=ms=>ms==null?'–':ms<60000?Math.round(ms/1000)+' s':Math.floor(ms/60000)+' min '+String(Math.round(ms%60000/1000)).padStart(2,'0')+' s';
function zData(){
  const L=Z.log,ok=L.filter(e=>e.ok);
  let best=0,run=0;L.forEach(e=>{if(e.ok){run++;best=Math.max(best,run)}else run=0});
  let cur=0;for(let i=L.length-1;i>=0&&L[i].ok;i--)cur++;
  const days=new Map();L.forEach(e=>{const k=dkey(new Date(e.t)),o=days.get(k)||{ok:0,bad:0};e.ok?o.ok++:o.bad++;days.set(k,o)});
  let ds=0;const d=new Date();if(!days.has(dkey(d)))d.setDate(d.getDate()-1);
  while(days.has(dkey(d))){ds++;d.setDate(d.getDate()-1)}
  const ms=ok.map(e=>e.ms).sort((a,b)=>a-b),h=ms.length>>1,med=ms.length?(ms.length%2?ms[h]:(ms[h-1]+ms[h])/2):null;
  const rs=ok.filter(e=>e.r).map(e=>e.r);
  return {n:L.length,ok:ok.length,best,cur,days,ds,med,avgR:rs.length?Math.round(rs.reduce((a,b)=>a+b,0)/rs.length):null,maxR:rs.length?Math.max(...rs):null};
}
function actChart(S){
  const W=560,H=130,T=8,B=22,bw=26,gap=(W-14*bw)/15,arr=[];
  for(let i=13;i>=0;i--){const d=new Date();d.setDate(d.getDate()-i);arr.push({d,v:S.days.get(dkey(d))||{ok:0,bad:0}})}
  const mx=Math.max(3,...arr.map(a=>a.v.ok+a.v.bad)),u=(H-T-B)/mx;
  const bars=arr.map((a,i)=>{
    const x=gap+i*(bw+gap),ho=a.v.ok*u,hb=a.v.bad*u,tot=a.v.ok+a.v.bad;
    return `<g><title>${a.d.toLocaleDateString(LOC)}: ${a.v.ok} acertos, ${a.v.bad} erros</title><rect x="${x}" y="${H-B-ho}" width="${bw}" height="${ho}" fill="#6E9B3E" rx="3"/><rect x="${x}" y="${H-B-ho-hb}" width="${bw}" height="${hb}" fill="#C0533F" rx="3"/>${tot?`<text x="${x+bw/2}" y="${H-B-ho-hb-3}" text-anchor="middle">${tot}</text>`:''}<text x="${x+bw/2}" y="${H-6}" text-anchor="middle">${a.d.getDate()}</text></g>`}).join('');
  return `<svg class="pf-chart" viewBox="0 0 ${W} ${H}" role="img" aria-label="Problemas por dia nos últimos 14 dias"><line x1="0" x2="${W}" y1="${H-B}" y2="${H-B}" stroke="#DCCBAE"/>${bars}</svg>`;
}
function lineSvg(vals){
  const W=560,H=150,L=40,R=10,T=10,B=10;let lo=Math.min(...vals),hi=Math.max(...vals);if(hi-lo<40){lo-=20;hi+=20}
  const X=i=>L+i/(vals.length-1)*(W-L-R),Y=v=>T+(1-(v-lo)/(hi-lo))*(H-T-B);
  let g='';for(let i=0;i<3;i++){const v=lo+(hi-lo)*i/2,y=Y(v);g+=`<line x1="${L}" x2="${W-R}" y1="${y}" y2="${y}" stroke="#DCCBAE"/><text x="${L-6}" y="${y+4}" text-anchor="end">${Math.round(v)}</text>`}
  return `<svg class="pf-chart" viewBox="0 0 ${W} ${H}" role="img" aria-label="Rating médio dos problemas resolvidos">${g}<path d="${vals.map((v,i)=>(i?'L':'M')+X(i).toFixed(1)+' '+Y(v).toFixed(1)).join(' ')}" fill="none" stroke="#7A5233" stroke-width="2" stroke-linejoin="round"/></svg>`;
}
function renderStats0(){
  const el=$('#zv-stats');if(!el)return;
  const S=zData();
  if(!S.n){el.innerHTML=`<div class="card"><h2>Estatísticas de problemas</h2><p class="mut">Resolva alguns problemas para ver aqui sua taxa de acerto, tempo, sequências, desempenho por categoria e histórico.</p><button class="btn" onclick="zView('train')">Treinar problemas</button></div>`;return}
  let solved=0;Z.db.forEach(p=>{if(p.st==='solved')solved++});
  const rate=Math.round(S.ok/S.n*100),tile=(v,l)=>`<div><b>${v}</b><span class="mut">${l}</span></div>`;
  const cats=Object.entries(Z.cs).map(([k,o])=>({k,...o,rate:o.ok/o.n})).filter(x=>THN[x.k]);
  const el3=cats.filter(x=>x.n>=3),strong=el3.slice().sort((a,b)=>b.rate-a.rate||b.n-a.n)[0],weak=el3.slice().sort((a,b)=>a.rate-b.rate||b.n-a.n)[0];
  const rows=cats.sort((a,b)=>b.n-a.n).slice(0,10).map(x=>`<button class="pf-row pf-op" data-k="${x.k}" onclick="pickCat(this.dataset.k)" title="Treinar esta categoria"><span>${esc(THN[x.k])}</span><div class="pf-track"><i style="width:${x.rate*100}%;background:${x.rate>=.7?'#6E9B3E':x.rate>=.5?'#E3B21E':'#C0533F'}"></i></div><span class="mut pf-n">${x.ok}/${x.n} · ${Math.round(x.rate*100)}%</span></button>`).join('');
  const bk=['easy','mid','hard','vhard'].map(k=>{const d=DIFF[k],es=Z.log.filter(e=>e.r&&e.r>=d[1]&&e.r<d[2]),ok=es.filter(e=>e.ok).length;
    return es.length?`<div class="pf-row"><span>${d[0]}</span><div class="pf-track"><i style="width:${ok/es.length*100}%"></i></div><span class="mut pf-n">${ok}/${es.length} · ${Math.round(ok/es.length*100)}%</span></div>`:''}).join('');
  const rs=Z.log.filter(e=>e.ok&&e.r).map(e=>e.r),ma=rs.map((_,i)=>{const w=rs.slice(Math.max(0,i-9),i+1);return w.reduce((a,b)=>a+b,0)/w.length});
  const hist=Z.log.slice(-12).reverse().map(e=>`<div class="pf-crit"><span class="res" style="background:${e.ok?'#6E9B3E':'#C0533F'};width:28px;height:28px;border-radius:8px;display:flex;align-items:center;justify-content:center;color:#fff;font-weight:800;flex:none">${e.ok?'✓':'✕'}</span><div><b>${esc(e.th.slice(0,2).map(k=>THN[k]||k).join(' · ')||'Problema')}</b><br><span class="mut">${e.r?'nível '+e.r+' · ':''}${fmtMs(e.ms)} · ${fmtDT(e.t)}</span></div>${Z.db.has(e.pid)?`<button class="btn alt sm" data-id="${esc(e.pid)}" onclick="playId(this.dataset.id)">Refazer</button>`:''}</div>`).join('');
  const wpHtml=trainingStatsHtml();
  el.innerHTML=`<div class="card"><h2>Seu desempenho em problemas</h2>
      <div class="zk">${tile(solved,'problemas resolvidos')}${tile(S.n,'tentativas')}${tile(rate+'%','taxa de acerto')}${tile(fmtMs(S.med),'tempo mediano')}${tile(S.best,'melhor sequência')}${tile(S.ds,S.ds===1?'dia seguido':'dias seguidos')}${tile(S.avgR??'–','rating médio resolvido')}${tile(S.maxR??'–','mais difícil resolvido')}</div>
      <p class="mut" style="margin:12px 0 0">Acerto = resolvido sem erros e sem ver a solução. Sequência atual: ${S.cur}.${strong?` Ponto forte: <b>${esc(THN[strong.k])}</b> (${Math.round(strong.rate*100)}%).`:''}${weak&&weak!==strong?` Para treinar: <b>${esc(THN[weak.k])}</b> (${Math.round(weak.rate*100)}%).`:''}</p></div>
    <div class="pf-grid"><div class="card"><h2>Últimos 14 dias</h2>${actChart(S)}<p class="mut" style="margin:6px 0 0"><span style="color:#6E9B3E">■</span> acertos <span style="color:#C0533F;margin-left:8px">■</span> erros</p></div>
      <div class="card"><h2>Por nível de dificuldade</h2>${bk||'<p class="mut">Sem problemas com rating registrado.</p>'}${ma.length>=5?`<h2 style="margin-top:18px">Rating dos problemas resolvidos</h2>${lineSvg(ma)}<p class="mut" style="margin:6px 0 0">Média móvel dos últimos 10 acertos.</p>`:''}</div></div>
    <div class="pf-grid"><div class="card"><h2>Por categoria</h2><p class="mut">Clique para treinar. Acertos/tentativas · taxa.</p>${rows||'<p class="mut">Sem dados.</p>'}</div>
      <div class="card"><h2>Histórico recente</h2>${hist}<div class="row" style="margin-top:14px"><button class="btn alt sm" onclick="resetPz()">Zerar progresso dos problemas</button></div></div></div>
    ${wpHtml}`;
}
function renderCats(){
  Z.cs=logByCat();
  renderBar();
  renderTrainingPack();
  renderTrainingPackList();
  if(Z.view==='cats')renderCatGrid();
  if(Z.view==='stats')renderStats();
}
async function daily(){
  await Z.ready;Z.mode='new';say('Preparando problema local…');
  try{
    await loadPuzzleCatalog();
    const [p]=localDailyPicks(dayKey(),1);
    if(!p)throw new Error('No offline daily puzzle is available.');
    setPuzzle({...p,t:IS_EN?'Daily puzzle':'Problema do dia'},true);
  }catch(error){console.error('Could not load the offline daily puzzle.',error);say('Não foi possível carregar um problema local. Verifique a conexão e tente novamente.','bad')}
}

/* =====================================================================
   SEGUINDO: jogadores de Lichess/chess.com e as últimas partidas deles
   ===================================================================== */
const F={list:[],cur:null,cache:{},busy:false};
const fSave=()=>{try{profileSet('gb.follow',JSON.stringify(F.list));touchCloudPreference('gb.follow')}catch(e){}};
function fLoad(){
  F.list=[];
  try{const l=JSON.parse(profileGet('gb.follow'));if(Array.isArray(l))F.list=l.filter(x=>x&&x.id&&x.name&&PLN[x.pl])}catch(e){}
  F.cur=F.list[0]?F.list[0].id:null;
}
const fmsg=(t,c)=>{const e=$('#fmsg');e.textContent=t;e.className='say '+(c||'mut')};
const fErr=e=>e&&e.message==='rate'?'Limite de requisições atingido. Aguarde cerca de um minuto e tente de novo.':
  e&&e.message==='notfound'?'Jogador não encontrado. Confira o nome e a plataforma.':
  'Não foi possível buscar agora. Verifique a conexão e tente de novo.';
const SUG=[['lichess','DrNykterstein','Magnus Carlsen'],['chesscom','Hikaru','Hikaru Nakamura'],['chesscom','FabianoCaruana','Fabiano Caruana']];
async function follow(pl,name){
  name=(name||'').trim().replace(/^@/,'');if(!name||F.busy)return;
  F.busy=true;fmsg('Procurando jogador…');
  try{
    const pr=await (pl==='lichess'?profLic:profChc)(name),id=pl+':'+pr.name.toLowerCase();
    const o={id,pl,name:pr.name,url:pr.url,avatar:pr.avatar||'',title:pr.title||'',real:pr.real||'',ratings:pr.ratings||[]};
    const f=F.list.find(x=>x.id===id);if(f)Object.assign(f,o);else F.list.push(o);
    fSave();F.cur=id;$('#fuser').value='';
    fmsg('Agora você segue '+pr.name+'.','ok');
    loadF(id,true);
  }catch(e){fmsg(fErr(e),'bad')}
  finally{F.busy=false}
}
$('#fbtn').onclick=()=>follow($('#fplat').value,$('#fuser').value);
$('#fuser').onkeydown=e=>{if(e.key==='Enter')$('#fbtn').click()};
function selF(id){F.cur=id;loadF(id)}
function unfollow(id){
  const f=F.list.find(x=>x.id===id);if(!f||!confirm('Deixar de seguir '+f.name+'?'))return;
  F.list=F.list.filter(x=>x.id!==id);delete F.cache[id];fSave();
  if(F.cur===id)F.cur=F.list[0]?F.list[0].id:null;
  fmsg('');renderF();if(F.cur&&!F.cache[F.cur])loadF(F.cur);
}
async function fGames(f,n=20){
  const a={id:'f:'+f.id,name:f.name,pl:f.pl},out=[];
  if(f.pl==='lichess'){
    const q=new URLSearchParams({max:String(n+5),opening:'true',moves:'true',tags:'false',clocks:'false',evals:'false'});
    const r=await fetch(`https://lichess.org/api/games/user/${encodeURIComponent(f.name)}?${q}`,{headers:{Accept:'application/x-ndjson'}});
    if(r.status===429)throw new Error('rate');if(r.status===404)throw new Error('notfound');if(!r.ok)throw new Error('http'+r.status);
    (await r.text()).split('\n').forEach(l=>{l=l.trim();if(!l)return;try{const g=normLic(JSON.parse(l),a);if(g)out.push(g)}catch(e){}});
  }else{
    const base='https://api.chess.com/pub/player/'+encodeURIComponent(f.name.toLowerCase());
    const arch=((await getJSON(base+'/games/archives')).archives||[]).slice().reverse().slice(0,3);
    for(const u of arch){
      const j=await getJSON(u);
      (j.games||[]).forEach(g=>{const x=normChc(g,a);if(x)out.push(x)});
      if(out.length>=n)break;
    }
  }
  return out.sort((x,y)=>y.t-x.t).slice(0,n);
}
async function loadF(id,force){
  const f=F.list.find(x=>x.id===id);if(!f)return;
  const c=F.cache[id];
  if(c&&c.games&&!force&&Date.now()-c.t<12e4){renderF();return}
  F.cache[id]={t:c?c.t:0,games:c?c.games:null,loading:true,err:null};renderF();
  try{F.cache[id]={t:Date.now(),games:await fGames(f),loading:false,err:null}}
  catch(e){F.cache[id]={t:c?c.t:0,games:c?c.games:null,loading:false,err:fErr(e)}}
  renderF();
}
function fGameItem(g,i){return giRow(g,`data-i="${i}" onclick="openF(+this.dataset.i)"`,'')}
function openF(i){
  const c=F.cache[F.cur],g=c&&c.games&&c.games[i];if(!g)return;
  const w=g.col==='w';
  if(loadPGN(g.pgn,{w:w?g.me:g.opp,b:w?g.opp:g.me,wr:w?g.mr:g.or,br:w?g.or:g.mr,flip:!w}))show('analise');
}
function renderF(){
  $('#fpills').innerHTML=F.list.map(f=>`<button class="pf-pill${F.cur===f.id?' on':''}" aria-pressed="${F.cur===f.id}" data-id="${esc(f.id)}" onclick="selF(this.dataset.id)">${f.title?esc(f.title)+' ':''}${esc(f.name)} · ${PLN[f.pl]}</button>`).join('');
  const sug=SUG.filter(x=>!F.list.some(f=>f.id===x[0]+':'+x[1].toLowerCase()));
  $('#fsug').innerHTML=sug.length?'<span class="mut">Sugestões:</span>'+sug.map(x=>`<button class="pf-pill" data-p="${x[0]}" data-n="${esc(x[1])}" onclick="follow(this.dataset.p,this.dataset.n)">${esc(x[2])} · ${PLN[x[0]]}</button>`).join(''):'';
  const el=$('#fmain'),f=F.list.find(x=>x.id===F.cur);
  if(!f){el.innerHTML='<div class="card"><h2>Ninguém por aqui ainda</h2><p class="mut" style="margin:0">Digite o usuário de um jogador acima, ou toque numa sugestão, para começar a segui-lo.</p></div>';return}
  const c=F.cache[f.id]||{},gs=c.games;
  const tiles=(f.ratings||[]).slice().sort((x,y)=>SPO.indexOf(x.k)-SPO.indexOf(y.k)).map(r=>`<div><b>${r.r}</b><span class="mut">${SPN[r.k]||r.k}</span></div>`).join('');
  const head=`<div class="card"><div class="pf-head">
    <div class="pf-av">${esc(f.name[0].toUpperCase())}${f.avatar?`<img src="${esc(f.avatar)}" alt="" onerror="this.remove()">`:''}</div>
    <div style="flex:1;min-width:200px"><h2 style="margin:0">${f.title?`<span class="ftag">${esc(f.title)}</span>`:''}${esc(f.name)}</h2>
      <p class="mut" style="margin:0">${f.real?esc(f.real)+' · ':''}${PLN[f.pl]} · <a href="${esc(f.url||'#')}" target="_blank" rel="noopener">ver perfil público</a></p></div>
    <div class="row"><button class="btn" onclick="loadF(F.cur,true)"${c.loading?' disabled':''}>Atualizar</button><button class="btn alt" data-id="${esc(f.id)}" onclick="unfollow(this.dataset.id)">Deixar de seguir</button></div></div>
    ${tiles?`<div class="rt" style="margin-top:16px">${tiles}</div>`:''}</div>`;
  let body;
  if(c.loading&&!gs)body='<p class="mut" style="margin:0" role="status">Buscando as últimas partidas…'+(f.pl==='chesscom'?' Em contas muito ativas do chess.com isso pode levar alguns segundos.':'')+'</p>';
  else if(!gs)body=`<p class="say bad" style="margin:0" role="status">${esc(c.err||'Sem dados.')}</p>`;
  else if(!gs.length)body='<p class="mut" style="margin:0">Nenhuma partida padrão recente encontrada.</p>';
  else{const r=wdl(gs);
    body=`<p class="mut" style="margin:0">Últimas ${gs.length} partidas: ${r.W} vitórias, ${r.D} empates e ${r.L} derrotas.</p>${bar(r)}${c.err?`<p class="say bad" style="margin:0">${esc(c.err)}</p>`:''}<div class="gl">${gs.map(fGameItem).join('')}</div>`}
  el.innerHTML=head+`<div class="card"><h2>Partidas recentes de ${esc(f.name)}</h2>${body}</div>`;
}
renderF();

/* =====================================================================
   ABERTURAS: treino de precisão (o computador joga o outro lado)
   ===================================================================== */
const OPS=[
{id:"ital",s:"w",pt:"Abertura Italiana (Giuoco Pianissimo)",en:"Italian Game: Giuoco Pianissimo",eco:"C54",i:"Desenvolva rápido, mire f7 com o bispo em c4 e prepare c3 e d3 com calma.",m:"e4 e5 Nf3 Nc6 Bc4 Bc5 c3 Nf6 d3 d6 O-O O-O"},
{id:"ruy",s:"w",pt:"Ruy Lopez (Espanhola), Variante Fechada",en:"Ruy Lopez: Closed, Breyer",eco:"C84",i:"O bispo pressiona o cavalo que defende e5. Jogo posicional e longo, com a ruptura d4.",m:"e4 e5 Nf3 Nc6 Bb5 a6 Ba4 Nf6 O-O Be7 Re1 b5 Bb3 d6 c3 O-O h3 Nb8"},
{id:"scotch",s:"w",pt:"Abertura Escocesa",en:"Scotch Game",eco:"C45",i:"Abre o centro logo no 3º lance, ganhando espaço e atividade para as peças.",m:"e4 e5 Nf3 Nc6 d4 exd4 Nxd4 Nf6 Nxc6 bxc6 e5 Qe7 Qe2 Nd5 c4 Ba6"},
{id:"kg",s:"w",pt:"Gambito do Rei Aceito",en:"King's Gambit Accepted: Kieseritzky",eco:"C39",i:"Sacrifica um peão para abrir a coluna f e atacar com força. Jogo afiado e arriscado.",m:"e4 e5 f4 exf4 Nf3 g5 h4 g4 Ne5 Nf6 Bc4 d5 exd5 Bd6"},
{id:"vienna",s:"w",pt:"Abertura Vienense",en:"Vienna Game",eco:"C26",i:"Cavalo em c3 e o avanço f4 formam um ataque ao centro preto.",m:"e4 e5 Nc3 Nf6 f4 d5 fxe5 Nxe4 Nf3 Be7 d4 O-O Bd3 f5"},
{id:"qgd",s:"w",pt:"Gambito da Dama Recusado",en:"Queen's Gambit Declined: Orthodox",eco:"D37",i:"As pretas mantêm o centro sólido com e6 e d5. As brancas lutam por espaço e pela cravada em f6.",m:"d4 d5 c4 e6 Nc3 Nf6 Bg5 Be7 e3 O-O Nf3 h6 Bh4 b6"},
{id:"qga",s:"w",pt:"Gambito da Dama Aceito",en:"Queen's Gambit Accepted",eco:"D27",i:"As pretas aceitam o peão; as brancas recuperam com Bxc4 e ganham o centro.",m:"d4 d5 c4 dxc4 Nf3 Nf6 e3 e6 Bxc4 c5 O-O a6"},
{id:"eng",s:"w",pt:"Abertura Inglesa",en:"English Opening: Reversed Sicilian",eco:"A29",i:"Controla d5 pelo flanco com c4 e g3. Flexível, quase uma Siciliana com cor trocada.",m:"c4 e5 Nc3 Nf6 Nf3 Nc6 g3 d5 cxd5 Nxd5 Bg2 Nb6 O-O Be7"},
{id:"london",s:"w",pt:"Sistema Londres",en:"London System",eco:"D02",i:"Estrutura sólida e fácil de lembrar: bispo em f4, peões em d4, e3 e c3.",m:"d4 d5 Bf4 Nf6 e3 c5 c3 Nc6 Nd2 e6 Ngf3 Bd6 Bg3 O-O"},
{id:"najdorf",s:"b",pt:"Siciliana, Variante Najdorf",en:"Sicilian Defense: Najdorf",eco:"B90",i:"A defesa de luta mais popular: a6 prepara b5 e e5, com contra-ataque dinâmico.",m:"e4 c5 Nf3 d6 d4 cxd4 Nxd4 Nf6 Nc3 a6 Be3 e5 Nb3 Be6 f3 Be7 Qd2 O-O"},
{id:"french",s:"b",pt:"Defesa Francesa, Variante Clássica",en:"French Defense: Classical",eco:"C11",i:"Estrutura sólida com e6 e d5; as pretas atacam o centro branco com c5 e f6.",m:"e4 e6 d4 d5 Nc3 Nf6 Bg5 Be7 e5 Nfd7 Bxe7 Qxe7 f4 O-O Nf3 c5"},
{id:"caro",s:"b",pt:"Defesa Caro-Kann, Variante Clássica",en:"Caro-Kann: Classical",eco:"B18",i:"Solidez: as pretas tiram o bispo de dama para fora da cadeia de peões antes de jogar e6.",m:"e4 c6 d4 d5 Nc3 dxe4 Nxe4 Bf5 Ng3 Bg6 h4 h6 Nf3 Nd7 h5 Bh7 Bd3 Bxd3 Qxd3 e6"},
{id:"scand",s:"b",pt:"Defesa Escandinava",en:"Scandinavian Defense",eco:"B01",i:"Ataca o peão de e4 imediatamente. A dama sai cedo, mas ganha tempo recuando para a5.",m:"e4 d5 exd5 Qxd5 Nc3 Qa5 d4 c6 Nf3 Nf6 Bc4 Bf5 Bd2 e6"},
{id:"petroff",s:"b",pt:"Defesa Petroff (Russa)",en:"Petrov's Defense",eco:"C42",i:"Em vez de defender e5, as pretas contra-atacam e4. Muito sólida e simétrica.",m:"e4 e5 Nf3 Nf6 Nxe5 d6 Nf3 Nxe4 d4 d5 Bd3 Nc6 O-O Be7 c4 Nb4"},
{id:"slav",s:"b",pt:"Defesa Eslava",en:"Slav Defense",eco:"D15",i:"c6 sustenta d5 sem trancar o bispo de dama, que sai para f5 ou g4.",m:"d4 d5 c4 c6 Nf3 Nf6 Nc3 dxc4 a4 Bf5 e3 e6 Bxc4 Bb4 O-O Nbd7"},
{id:"kid",s:"b",pt:"Defesa Índia do Rei",en:"King's Indian Defense",eco:"E97",i:"As pretas deixam o centro para as brancas e o atacam depois com e5, e depois um ataque ao rei.",m:"d4 Nf6 c4 g6 Nc3 Bg7 e4 d6 Nf3 O-O Be2 e5 O-O Nc6 d5 Ne7"},
{id:"nimzo",s:"b",pt:"Defesa Nimzo-Índia",en:"Nimzo-Indian Defense",eco:"E54",i:"Crava o cavalo de c3 para controlar e4, trocando o bispo para dobrar os peões brancos.",m:"d4 Nf6 c4 e6 Nc3 Bb4 e3 O-O Bd3 d5 Nf3 c5 O-O Nc6 a3 Bxc3 bxc3 dxc4 Bxc4 Qc7"},
{id:"pirc",s:"b",pt:"Defesa Pirc",en:"Pirc Defense",eco:"B08",i:"As pretas permitem um grande centro e o minam depois, com o bispo fianchettado em g7.",m:"e4 d6 d4 Nf6 Nc3 g6 Nf3 Bg7 Be2 O-O O-O c6 a4 Nbd7"}
];
const MODES=[["learn","Aprender","Veja a linha e jogue os lances indicados."],["mem","De memória","Só o nome da abertura: lembre os lances."],["quiz","Quiz de nomes","Veja a posição e acerte o nome."]];
const ENGINE_FAMILIES={
  queenPawn:['qgd','qga','london'],
  italian:['ital'],
  sicilian:['najdorf'],
  french:['french'],
  caro:['caro'],
  indian:['kid','nimzo','pirc'],
  english:['eng'],
  king:['kg','vienna']
};
const ENGINE_CHOICES=[['normal','Sem abertura específica (partida normal)'],['queenPawn','Família peão da dama'],['qgd','Gambito da Dama Recusado'],['qga','Gambito da Dama Aceito'],['london','Sistema Londres'],['italian','Abertura Italiana'],['sicilian','Siciliana / Najdorf'],['french','Defesa Francesa'],['caro','Caro-Kann'],['indian','Defesas indianas'],['english','Abertura Inglesa'],['king','Ataques com peão do rei']];
const ENGINE_LEVELS=[['250','Iniciante'],['600','Intermediário'],['1500','Avançado']];
const OS={d:{}};
const oSave=()=>{try{profileSet("gb.opn",JSON.stringify(OS.d));touchCloudPreference('gb.opn')}catch(e){}};
const oRec=id=>OS.d[id]||(OS.d[id]={runs:0,clean:0,err:0,ok:0,last:0,fails:{}});
const O={mode:"learn",f:"all",op:null,ply:0,errs:0,miss:0,lock:false,done:false,answered:false,opts:[],fb:null,pick:-1,t:0};
const OB=Board($("#ob"),m=>oMove(m));
function renderOpeningChoice(){
  const el=$('#opening-choice');if(!el)return;
  const cards=[
    {k:'learn',ic:'♞',t:'Aprender uma abertura',d:'Veja a linha, jogue os lances e entenda o plano.',c:'#7A5233'},
    {k:'mem',ic:'◉',t:'Jogo da memória',d:'Lembre a linha sem ver os lances indicados.',c:'#3F7CAC'},
    {k:'quiz',ic:'?',t:'Quiz de aberturas',d:'Observe a posição e descubra qual abertura é.',c:'#7B5BA5'}
  ];
  el.innerHTML=`<div class="opening-choice-head"><span>${IS_EN?'Opening training':'Treino de aberturas'}</span><h1>${IS_EN?'Choose how to train':'Escolha como treinar'}</h1><p>${IS_EN?'Pick one focused mode. You will be taken to the right page.':'Escolha um modo específico. Você será levado para a página certa.'}</p></div><div class="opening-choice-grid">${cards.map(x=>`<button class="opening-choice-card" style="--oc:${x.c}" onclick="openingChoice('${x.k}')"><span aria-hidden="true">${x.ic}</span><div><b>${IS_EN?({learn:'Learn an opening',mem:'Memory game',quiz:'Opening quiz'})[x.k]:x.t}</b><p>${IS_EN?({learn:'See the line, play the moves and understand the plan.',mem:'Recall the line without seeing the moves.',quiz:'Look at the position and identify the opening.'})[x.k]:x.d}</p></div><i>→</i></button>`).join('')}</div>`;
}
function openingChoice(mode){
  O.mode=mode;show('opening-study');oStart(O.op?.id||'ital');
}
const nsan=s=>s.replace(/[+#?!]/g,"");
const oLine=op=>op.m.split(" ");
const oShuf=a=>a.map(x=>[Math.random(),x]).sort((x,y)=>x[0]-y[0]).map(x=>x[1]);
const oMast=id=>Math.min(100,Math.round(((OS.d[id]&&OS.d[id].clean)||0)/3*100));
const oLvl=id=>{const r=OS.d[id],m=oMast(id);return !r||!r.runs?{n:"Nova",c:"#9C8A70"}:m>=100?{n:"Dominada",c:"#C98E1A"}:m>=34?{n:"Quase lá",c:"#3F7CAC"}:{n:"Em treino",c:"#6E9B3E"}};
const oPool=()=>OPS.filter(o=>O.f==="all"||o.s===O.f);
function oOpen(){if(!O.op)oStart("ital");else oRender()}
function oMode(k){O.mode=k;oStart(O.op?O.op.id:oPool()[0].id)}
function engineChoiceName(value){
  return ENGINE_CHOICES.find(x=>x[0]===value)?.[1]||ENGINE_CHOICES[0][1];
}
function engineStart(choice='normal',level='600'){
  clearTimeout(O.t);
  let op=null;
  if(choice!=='normal'){
    const ids=ENGINE_FAMILIES[choice]||[choice];
    const available=ids.map(id=>OPS.find(x=>x.id===id)).filter(Boolean);
    op=available.length?available[Math.floor(Math.random()*available.length)]:null;
  }
  const previousFeedback=O.engine?.feedback!==false;
  Object.assign(O,{mode:'engine',op,ply:0,errs:0,miss:0,lock:false,done:false,answered:false,pick:-1,fb:null,engine:{choice,level:+level,op,side:op?.s||'w',moves:0,feedback:previousFeedback,snapshots:[],lastQuality:null,evalCp:0}});
  OB.g=new Chess();OB.flip=O.engine.side==='b';OB.sel=null;OB.moves=[];OB.last=null;OB.hint=null;OB.mark=null;OB.badge=null;OB.pend=null;OB.planSquares=[];OB.planArrows=[];OB.arrow=null;OB.lock=false;
  $("#ob").classList.remove("done","shake");
  if(op){
    const startPly=op.s==='w'?4:5;
    const line=oLine(op);
    for(let i=0;i<startPly&&i<line.length;i++){const m=OB.g.move(line[i]);if(!m)break;O.ply=i+1;OB.last=[m.from,m.to]}
  }
  O.fb=[IS_EN?'Your turn. Play this opening against the engine.':'Sua vez. Jogue esta abertura contra o motor.', ''];
  oRenderEngine();
  requestAnimationFrame(()=>{
    const board=$('#ob');
    if(!board)return;
    board.scrollIntoView({behavior:matchMedia('(prefers-reduced-motion:reduce)').matches?'auto':'smooth',block:'center'});
    const square=board.querySelector('.sq[tabindex="0"]');
    if(square)square.focus({preventScroll:true});
  });
  appFeedback(IS_EN?'Engine game ready.':'Partida contra o motor pronta.','ok');
}
function toggleEngineFeedback(enabled){
  if(!O.engine)return;
  O.engine.feedback=Boolean(enabled);
  O.fb=O.engine.feedback
    ?[IS_EN?'Engine feedback is on.':'Feedback do motor ativado.','']
    :[IS_EN?'Engine feedback is off.':'Feedback do motor desativado.',''];
  oRenderEngine();
}
async function engineReply(){
  const e=O.engine;if(!e||O.mode!=='engine'||O.done)return;
  O.lock=true;OB.lock=true;O.fb=[IS_EN?'The engine is thinking…':'O motor está pensando…',''];oRenderEngine();
  try{
    const result=await sfEval(OB.g.fen(),e.level);
    const uci=result?.r?.pv?.split(' ')[0];
    if(!uci||!mv(OB.g,uci))throw new Error('The engine did not return a legal move.');
    const m=OB.g.history({verbose:true}).slice(-1)[0];OB.last=[m.from,m.to];
    applyOpeningVisualPlan(e.op,bestMoveForPosition(OB.g));
    const r=result.r;
    e.evalCp=r.t==='cp'?r.v:r.t==='mate'?(r.v>0?10000:-10000):0;
    if(e.beforeEval&&e.lastQuality){
      const afterEval=r.t==='cp'?{cp:r.v}:r.t==='mate'?{mate:r.v}:{cp:0};
      const beforeScore=win(e.beforeEval,e.userSide),afterScore=win(afterEval,e.userSide);
      const loss=Math.max(0,beforeScore-afterScore);
      e.lastQuality=moveQuality(loss);
      const label=e.lastQuality.tone?(loss<=3?(IS_EN?'Good move':'Bom lance'):(IS_EN?'Solid move':'Lance sólido')):(loss>=15?(IS_EN?'Weak move':'Lance fraco'):(IS_EN?'Inaccuracy':'Imprecisão'));
      const idea=e.lastMove&&engineMoveIdea(e.beforeEval,bestMoveForPosition(OB.g),e.lastMove)||'';
      O.fb=e.feedback?[`${label}. ${idea}`,e.lastQuality.tone?'ok':'bad']:[IS_EN?'Your turn.':'Sua vez.',''];
      e.beforeEval=null;
    }
    e.moves++;O.lock=false;OB.lock=false;
    pieceSound(true);
    const q=e.lastQuality;
    O.fb=e.feedback?(q?[IS_EN?`${q.label} move (${q.loss}% loss). Engine played ${m.san}.`:`Lance ${q.label.toLowerCase()} (${q.loss}% de perda). O motor jogou ${m.san}.`,q.tone?'ok':'bad']:[IS_EN?`Engine played ${m.san}. Your turn.`:`O motor jogou ${m.san}. Sua vez.`,'']):[IS_EN?'Your turn.':'Sua vez.',''];
    oRenderEngine();
    if(OB.g.game_over()){O.done=true;OB.lock=true;O.fb=[IS_EN?'Game complete.':'Partida concluída.','ok'];oRenderEngine()}
  }catch(error){
    console.error('Could not get engine move.',error);O.lock=false;OB.lock=false;
    O.fb=[IS_EN?'The engine could not move. Try again.':'O motor não conseguiu jogar. Tente novamente.','bad'];oRenderEngine();
  }
}
async function engineMove(m){
  if(!O.engine||O.lock||O.done)return;
  const e=O.engine,side=OB.g.turn(),beforeFen=OB.g.fen();
  O.lock=true;OB.lock=true;
  O.fb=e.feedback?[IS_EN?'Checking your move…':'Analisando seu lance…','']:[IS_EN?'Your turn.':'Sua vez.',''];
  oRenderEngine();
  const before=await evalFen(beforeFen,e.level);
  const move=OB.g.move(m);if(!move){O.lock=false;OB.lock=false;oRenderEngine();return}
  e.snapshots.push(beforeFen);
  const bestUci=before?.pv?.split(' ')[0]||'',userUci=uci(move);
  const quality=bestUci===userUci?{label:IS_EN?'Analyzing':'Analisando',loss:null,tone:true}:{label:IS_EN?'Analyzing':'Analisando',loss:null,tone:true};
  e.lastQuality=quality;
  e.beforeEval=before;e.userSide=side;e.lastMove=move;
  const best=before?.pv?.split(' ')[0]||'',idea=engineMoveIdea(before,best,move);
  if(e.feedback)O.fb=[IS_EN?'Analyzing your move…':'Analisando seu lance…',''];
  OB.last=[move.from,move.to];OB.sel=null;OB.moves=[];OB.mark={sq:move.to,ok:quality.tone};
  applyOpeningVisualPlan(e.op,best);
  OB.draw();
  const mark=OB.mark;clearTimeout(engineMove.t);engineMove.t=setTimeout(()=>{if(OB.mark===mark){OB.mark=null;OB.draw()}},1800);
  pieceSound(quality.tone);
  if(OB.g.game_over()){O.done=true;OB.lock=true;O.fb=[IS_EN?'Game complete.':'Partida concluída.','ok'];oRenderEngine();return}
  engineReply();
}
function engineMoveIdea(before,bestMove,move){
  if(!before||!bestMove)return IS_EN?'Continue developing your pieces and keep your king safe.':'Continue desenvolvendo suas peças e mantenha o rei seguro.';
  const bestText=bestMove.toUpperCase();
  const userText=uci(move).toUpperCase();
  const same=bestText===userText;
  const opening=O.engine?.op,from=move.from,to=move.to;
  const plan=opening&&openingPlan(opening.id);
  if(same&&plan)return IS_EN?`Good move. ${plan.en} ${move.san} fits that plan.`:`Bom lance. ${plan.pt} ${move.san} segue esse plano.`;
  if(same)return IS_EN?`This follows the engine’s main plan: ${move.san}.`:`Este lance segue o plano principal do motor: ${move.san}.`;
  if(move.san.includes('O-O'))return IS_EN?'Castling improves king safety, but the engine preferred another plan here.':'O roque melhora a segurança do rei, mas o motor preferiu outro plano aqui.';
  if(move.captured)return IS_EN?`Capturing is concrete, but compare ${move.san} with ${bestMove}: the engine found a stronger continuation.`:`A captura é concreta, mas compare ${move.san} com ${bestMove}: o motor encontrou uma continuação mais forte.`;
  if(from===to)return IS_EN?'Develop your pieces before repeating this idea.':'Desenvolva suas peças antes de repetir esta ideia.';
  if(opening&&(opening.s==='w'&&move.piece==='p'&&move.to[1]>='3'))return IS_EN?`The pawn move ${move.san} is playable, but the engine’s ${bestMove} keeps the initiative better.`:`O lance ${move.san} é jogável, mas ${bestMove} mantém melhor a iniciativa.`;
  if(plan)return IS_EN?`${plan.en} In this position, ${move.san} does not follow that plan as well as ${bestMove}.`:`${plan.pt} Neste momento, ${move.san} não segue esse plano tão bem quanto ${bestMove}.`;
  return IS_EN?`The engine preferred ${bestMove}. Compare development, king safety and control of the center before repeating ${move.san}.`:`O motor preferiu ${bestMove}. Compare desenvolvimento, segurança do rei e controle do centro antes de repetir ${move.san}.`;
}
function moveQuality(loss){
  if(loss<=3)return {label:IS_EN?'Excellent':'Excelente',loss:Math.round(loss),tone:true};
  if(loss<=8)return {label:IS_EN?'Good':'Bom',loss:Math.round(loss),tone:true};
  if(loss<=15)return {label:IS_EN?'Inaccuracy':'Imprecisão',loss:Math.round(loss),tone:false};
  return {label:IS_EN?'Bad':'Ruim',loss:Math.round(loss),tone:false};
}
function openingPlan(id){
  const p={
    ital:{pt:'Na Italiana, desenvolva o bispo em c4 para mirar f7, prepare c3/d3, mantenha o rei seguro e só então abra o centro.',en:'In the Italian Game, develop the bishop to c4, target f7, prepare c3/d3 and castle before opening the center.',targets:['c4','f7','d3','c3','e1','g1'],arrows:[['f1','c4'],['c4','f7'],['d2','d3'],['c2','c3']]},
    qgd:{pt:'No Gambito da Dama Recusado, sustente d4/c4 com e3, desenvolva os cavalos e use a coluna c para torres; ataque o centro só após o desenvolvimento.',en:'In the Queen’s Gambit Declined, support d4/c4 with e3, develop the knights and use the c-file; open the center only after development.',targets:['c4','d4','e3','c1','f3','c7'],arrows:[['c2','c4'],['d2','d4'],['e2','e3'],['g1','f3']]},
    qga:{pt:'No Gambito da Dama Aceito, recupere o peão com Bxc4, desenvolva rapidamente e procure d5/e5 como ruptura para ativar as peças.',en:'In the Queen’s Gambit Accepted, regain the pawn with Bxc4, develop quickly and look for d5/e5 breaks.',targets:['c4','d5','e5','f3','g1'],arrows:[['f1','c4'],['d5','d4'],['e5','d4']]},
    london:{pt:'No Sistema Londres, mantenha Bd3/f4, peões d4/e3/c3 e procure h4-h5 ou e4; não mova a estrutura de peões sem uma ideia concreta.',en:'In the London System, keep Bd3/f4, pawns d4/e3/c3 and look for h4-h5 or e4; do not move the pawn structure without a concrete idea.',targets:['f4','d4','e3','c3','h5'],arrows:[['c1','f4'],['d2','d4'],['h2','h4']]},
    sicilian:{pt:'Na Najdorf, desenvolva rapidamente e prepare ...e5 ou ...b5; use c/d para contra-atacar o centro amplo das brancas.',en:'In the Najdorf, develop quickly and prepare ...e5 or ...b5; use the c/d-files against White’s broad center.',targets:['c5','d6','e5','b5','c8','f8'],arrows:[['c7','c5'],['a7','a6'],['b7','b5']]},
    french:{pt:'Na Francesa, use c5 contra d4, desenvolva o bispo de dama e procure dxe4/e5; o objetivo é abrir o centro no momento certo.',en:'In the French Defense, use c5 against d4, develop the light-squared bishop and look for dxe4/e5 at the right moment.',targets:['c5','d4','e5','c8','f8'],arrows:[['c7','c5'],['d7','d5'],['f8','e7']]},
    caro:{pt:'Na Caro-Kann, sustente d5 com c6, desenvolva o bispo de dama antes de e6 e procure c5/e6 para liberar a posição.',en:'In the Caro-Kann, support d5 with c6, develop the light-squared bishop before e6 and look for c5/e6.',targets:['c6','d5','c5','e6','c8'],arrows:[['c7','c6'],['d7','d5'],['c8','f5']]},
    indian:{pt:'Nas defesas indianas, permita o centro amplo, desenvolva rapidamente e ataque d4/e4 com ...e5, ...c5 ou ruptura de flanco.',en:'In Indian defenses, allow White’s broad center, develop quickly and attack d4/e4 with ...e5, ...c5 or a flank break.',targets:['d4','e4','e5','c5','g7','f8'],arrows:[['g7','f8'],['e7','e5'],['c7','c5']]},
    english:{pt:'Na Inglesa, controle d5 pelo flanco com c4/g3, desenvolva o bispo em g2 e prepare d5/e4 conforme a estrutura.',en:'In the English Opening, control d5 from the flank with c4/g3, fianchetto the bishop and prepare d5/e4.',targets:['c4','d5','g2','e4','d5'],arrows:[['c2','c4'],['f1','g2'],['d2','d4']]},
    king:{pt:'No ataque com peão do rei, abra f/h, mantenha o rei seguro e leve peças para atacar f7/f8; não avance a estrutura sem desenvolvimento.',en:'In king-pawn attacks, open the f/h-file, keep the king safe and bring pieces to attack f7/f8.',targets:['f7','f8','f4','h4','g1','f3'],arrows:[['f2','f4'],['g1','f3'],['f1','c4']]}
  };
  return p[id]||null;
}
function engineUndo(){
  const e=O.engine;if(!e||!e.snapshots.length)return;
  const fen=e.snapshots.pop();
  OB.g=new Chess(fen);OB.sel=null;OB.moves=[];OB.last=null;OB.mark=null;OB.arrow=null;OB.planArrows=[];OB.planSquares=[];OB.lock=false;OB.draw();
  O.lock=false;O.done=false;e.moves=Math.max(0,e.moves-1);e.lastQuality=null;e.evalCp=0;
  O.fb=e.feedback?[IS_EN?'Move undone. Play again.':'Lance desfeito. Jogue novamente.','']:[IS_EN?'Your turn.':'Sua vez.',''];
  oRenderEngine();
}
function applyOpeningVisualPlan(op,bestMove){
  const plan=op&&openingPlan(op.id);
  OB.planSquares=[];OB.planArrows=[];OB.arrow=null;
  if(!O.engine?.feedback)return OB.draw();
  if(!plan)return;
  OB.planSquares=plan.targets||[];
  OB.planArrows=plan.arrows||[];
  if(bestMove&&!OB.planArrows.length)OB.arrow=[bestMove.slice(0,2),bestMove.slice(2,4)];
  OB.draw();
}
function bestMoveForPosition(g){
  const l=O.engine?.op&&oLine(O.engine.op);
  if(!l||!g)return '';
  const p=g.history({verbose:true}).length;
  const u=l[p];
  return u||'';
}
function backToOpeningTraining(){
  O.mode='learn';
  show('opening-study');
  oStart(O.op?.id||'ital');
}
function oStart(id){
  const op=OPS.find(x=>x.id===id);if(!op)return;
  clearTimeout(O.t);
  Object.assign(O,{op,ply:0,errs:0,miss:0,lock:false,done:false,answered:false,pick:-1,fb:null});
  OB.g=new Chess();OB.flip=op.s==="b";OB.sel=null;OB.moves=[];OB.last=null;OB.hint=null;OB.mark=null;OB.badge=null;OB.pend=null;OB.lock=false;
  $("#ob").classList.remove("done","shake");
  const L=oLine(op);
  if(O.mode==="quiz"){
    L.forEach(x=>{const m=OB.g.move(x);OB.last=[m.from,m.to]});
    O.ply=L.length;O.done=true;O.lock=true;OB.lock=true;
    const same=OPS.filter(x=>x.s===op.s&&x.id!==op.id);
    O.opts=oShuf([op,...oShuf(same).slice(0,3)]);
    O.fb=["Observe a posição e escolha o nome da abertura.",""];
  }else if(op.s==="b"){
    O.lock=true;OB.lock=true;O.fb=["O computador abre o jogo…",""];O.t=setTimeout(oReply,650);
  }else O.fb=[O.mode==="learn"?"Sua vez. Siga a linha abaixo: arraste a peça ou toque nela e no destino.":"Sua vez. Jogue de memória a abertura indicada acima.",""];
  oRender();
}
function oReply(){
  const op=O.op,L=op&&oLine(op);if(!op||O.ply>=L.length)return;
  const m=OB.g.move(L[O.ply++]);OB.last=[m.from,m.to];O.lock=false;OB.lock=false;
  pieceSound(true);
  if(O.ply>=L.length)return oFinish();
  O.fb=["Sua vez.",""];oRender();
}
function oMove(m){
  if(O.mode==='engine')return engineMove(m);
  const op=O.op;if(!op||O.lock||O.done)return;
  const L=oLine(op),exp=L[O.ply],g=OB.g,k=O.ply,r=oRec(op.id);
  const t=g.move({from:m.from,to:m.to,promotion:m.promotion});if(!t)return;
  if(nsan(t.san)!==nsan(exp)){
    g.undo();OB.sel=null;OB.moves=[];O.errs++;O.miss++;r.err++;
    const f=r.fails[k]||(r.fails[k]={n:0,p:"",x:exp});f.n++;f.p=t.san;f.x=exp;oSave();
    const h=new Chess(g.fen()).move(exp);
    if(h&&(O.miss>=2||O.mode==="learn"))OB.hint=h.from;
    O.fb=[O.miss>=2?`Ainda não. A teoria pede ${exp}. Jogue-o para continuar.`:`${t.san} não é o lance da teoria desta linha. Tente de novo.`,"bad"];
    pieceSound(false);oFlash(t.to,false);return oRender();
  }
  if(O.mode==="mem"&&O.miss===0&&r.fails[k]){r.fails[k].n--;if(r.fails[k].n<=0)delete r.fails[k]}
  r.ok++;oSave();
  OB.last=[t.from,t.to];O.ply++;O.miss=0;OB.hint=null;OB.sel=null;OB.moves=[];oFlash(t.to,true);
  pieceSound(true);
  if(O.ply>=L.length)return oFinish();
  O.lock=true;OB.lock=true;O.fb=["Lance de teoria! O computador responde…","ok"];O.t=setTimeout(oReply,550);oRender();
}
function oFinish(){
  const r=oRec(O.op.id),clean=!O.errs;
  O.done=true;O.lock=true;OB.lock=true;r.runs++;r.last=Date.now();if(clean&&O.mode==="mem")r.clean++;oSave();
  O.fb=[clean?"Linha completa sem erros!"+(O.mode==="learn"?" Agora tente De memória.":""):`Linha completa com ${O.errs} ${O.errs===1?"erro":"erros"}. Repita para fixar: os lances errados ficam em "Suas falhas".`,clean?"ok":""];
  $("#ob").classList.add("done");vib([20,40,20,40,60]);oRender();
}
function oFlash(sq,ok){
  const mk=OB.mark={sq,ok};OB.draw();
  clearTimeout(oFlash.t);oFlash.t=setTimeout(()=>{if(OB.mark===mk){OB.mark=null;OB.draw()}},ok?700:900);
  if(!ok){const e=$("#ob");e.classList.remove("shake");void e.offsetWidth;e.classList.add("shake");vib([40,50,40])}else vib(12);
}
let pieceAudio=null;
const PIECE_SOUND_URL='./sounds/lichess-move.mp3';
const pieceSounds={move:null,capture:null};
function loadPieceSound(){
  try{
    if(!pieceSounds.move){
      pieceSounds.move=new Audio(PIECE_SOUND_URL);
      pieceSounds.move.preload='auto';
      pieceSounds.move.volume=.55;
    }
  }catch(e){}
}
function pieceSound(good=true){
  try{loadPieceSound();const sound=pieceSounds.move;if(sound){sound.currentTime=0;sound.play().catch(()=>{})}}catch(e){}
}
function oHint(){
  if(!O.op||O.done||O.lock)return;
  const h=new Chess(OB.g.fen()).move(oLine(O.op)[O.ply]);if(!h)return;
  OB.hint=h.from;O.fb=["Dica: mova a peça da casa destacada.",""];oRender();
}
function oShow(){
  if(!O.op||O.done||O.lock)return;
  const k=O.ply,exp=oLine(O.op)[k],r=oRec(O.op.id),f=r.fails[k]||(r.fails[k]={n:0,p:"(pediu ajuda)",x:exp});
  f.n++;f.x=exp;O.errs++;O.miss=2;r.err++;oSave();
  const h=new Chess(OB.g.fen()).move(exp);if(h)OB.hint=h.from;
  O.fb=[`A teoria pede ${exp}. Jogue-o para continuar.`,""];oRender();
}
function oAns(i){
  if(O.answered)return;
  const op=O.op,ch=O.opts[i],r=oRec(op.id);
  O.answered=true;O.pick=i;r.qn=(r.qn||0)+1;if(ch.id===op.id)r.qa=(r.qa||0)+1;oSave();
  O.fb=ch.id===op.id?["Certo! É a "+oN(op)+".","ok"]:["Era a "+oN(op)+". Leia a ideia da abertura e tente de novo depois.","bad"];
  if(ch.id===op.id){$("#ob").classList.add("done");vib([20,40,60])}
  oRender();
}
function oNext(){
  const p=oPool().filter(o=>!O.op||o.id!==O.op.id);if(!p.length)return;
  p.sort((a,b)=>(oMast(a.id)+Math.random()*40)-(oMast(b.id)+Math.random()*40));oStart(p[0].id);oTop();
}
function oWeak(){
  const c=OPS.map(o=>[o,Object.values((OS.d[o.id]&&OS.d[o.id].fails)||{}).reduce((s,f)=>s+f.n,0)]).filter(x=>x[1]>0).sort((a,b)=>b[1]-a[1]);
  if(c.length){O.mode="mem";oStart(c[0][0].id);oTop()}else oNext();
}
function oRetry(id){O.mode="mem";oStart(id);oTop()}
function oFailHtml(){
  const rows=[];OPS.forEach(o=>{const r=OS.d[o.id];if(r)Object.entries(r.fails||{}).forEach(([k,f])=>rows.push({o,k:+k,f}))});
  rows.sort((a,b)=>b.f.n-a.f.n);
  if(!rows.length)return '<p class="mut" style="margin:0">Nenhuma falha registrada ainda. Treine uma abertura: os lances que você errar aparecem aqui até você acertá-los de memória.</p>';
  return rows.slice(0,6).map(({o,k,f})=>`<div class="pf-crit"><span class="bd" style="background:${RC.L}">${f.n}×</span><div><b>${esc(oN(o))}</b><br><span class="mut">Lance ${Math.floor(k/2)+1}${k%2?"...":"."} · você jogou <b>${esc(f.p)}</b>, a teoria é <b>${esc(f.x)}</b></span></div><button class="btn alt sm" onclick="oRetry('${o.id}')">Treinar</button></div>`).join("");
}
function oLibHtml(){
  const pool=oPool();
  return ["w","b"].map(s=>{
    const l=pool.filter(o=>o.s===s);if(!l.length)return "";
    return `<div class="card zg" style="--zc:${s==="w"?"#7A5233":"#3A2519"}"><h3 class="zgh"><i></i>Com as ${s==="w"?"brancas":"pretas"}</h3><div class="zgrid">${l.map(o=>{
      const r=OS.d[o.id],lv=oLvl(o.id);
      return `<button class="zc${O.op&&O.op.id===o.id?" on":""}" style="--zc:${lv.c}" onclick="oStart('${o.id}');oTop()"><b>${esc(oN(o))}</b><span class="mut">${IS_EN?"":esc(o.en)+" · "}${o.eco}</span><div class="pf-prog"><i style="width:${oMast(o.id)}%"></i></div><span class="mut">${r&&r.runs?r.runs+" treinos · "+r.err+" erros":"Ainda não treinada"}${r&&r.qn?" · nomes "+(r.qa||0)+"/"+r.qn:""}</span><span class="zlv" style="background:${lv.c}">${lv.n}</span></button>`}).join("")}</div></div>`}).join("");
}
function oRender(){
  if(O.mode==='engine')return oRenderEngine();
  const op=O.op;if(!op)return;
  const failCard=$('#ofail')?.closest('.card');if(failCard)failCard.hidden=false;
  const lib=$('#olib');if(lib)lib.hidden=false;
  const q=O.mode==="quiz"&&!O.answered,L=oLine(op);
  OB.draw();
  $("#oname").innerHTML=`<div class="obk"><span class="obs">${op.s==="w"?"♔ Você joga de brancas":"♚ Você joga de pretas"}</span>${q?"":`<span class="obs">ECO ${op.eco}</span>`}<span class="obs">${esc(MODES.find(x=>x[0]===O.mode)[1])}</span></div><h2 class="obt">${q?"Que abertura é esta?":esc(oN(op))}</h2>${q?"":`${IS_EN?"":`<div class="obe">${esc(op.en)}</div>`}<p class="obi">${esc(oI(op))}</p>`}`;
  const dn=O.done,done=O.mode==="quiz"?O.answered:dn;
  const chips=L.map((x,k)=>{
    const mine=(k%2===0)===(op.s==="w"),st=k<O.ply?"d":k===O.ply&&!dn?"c":"f",num=k%2===0?`${k/2+1}. `:"";
    return `<span class="och ${st}${mine?" me":""}">${num}${st==="f"&&O.mode!=="learn"?"···":esc(x)}</span>`}).join("");
  let act;
  if(O.mode==="quiz")act=`<div class="oopts">${O.opts.map((o,i)=>`<button class="oopt${O.answered?(o.id===op.id?" ok":i===O.pick?" bad":""):""}" onclick="oAns(${i})"${O.answered?" disabled":""}>${esc(oN(o))}</button>`).join("")}</div>`+(O.answered?'<div class="row"><button class="btn" onclick="oNext()">Próxima abertura</button><button class="btn alt" onclick="oStart(O.op.id)">Repetir</button></div>':"");
  else act=`<div class="oact"><button class="btn alt" onclick="oHint()"${dn||O.lock?" disabled":""}>Dica</button><button class="btn alt" onclick="oShow()"${dn||O.lock?" disabled":""}>Ver lance</button><button class="btn alt" onclick="oStart(O.op.id)">Reiniciar</button><button class="btn" onclick="oNext()">${dn?"Próxima abertura":"Pular"}</button></div>`;
  $("#opanel").innerHTML=`<div class="fb ${O.fb?O.fb[1]:""}" role="status" aria-live="polite">${esc(O.fb?O.fb[0]:"")}</div><div class="pf-prog"><i style="width:${Math.round(O.ply/L.length*100)}%"></i></div><div class="ochs" aria-label="Linha da abertura">${chips}</div><p class="mut" style="margin:0;font-size:13px">Seus lances em negrito; os do computador em cinza.${O.errs&&O.mode!=="quiz"?` Erros nesta tentativa: <b>${O.errs}</b>.`:""}</p>${act}`;
  if(!(O.ply===0||O.done||O.lib))return;O.lib=false;
  const tr=OPS.filter(o=>OS.d[o.id]&&OS.d[o.id].runs).length,dm=OPS.filter(o=>oMast(o.id)>=100).length;
  $("#obar").innerHTML=`<div class="pf-bar" style="justify-content:space-between"><div class="pf-tabs" style="margin:0" role="group" aria-label="Modo de treino">${MODES.map(m=>`<button class="pf-pill${O.mode===m[0]?" on":""}" aria-pressed="${O.mode===m[0]}" onclick="oMode('${m[0]}')">${m[1]}</button>`).join("")}</div>
    <div class="pf-bar"><select aria-label="Lado" onchange="O.f=this.value;O.lib=true;oRender()"><option value="all"${O.f==="all"?" selected":""}>Todas as aberturas</option><option value="w"${O.f==="w"?" selected":""}>Só com brancas</option><option value="b"${O.f==="b"?" selected":""}>Só com pretas</option></select><button class="btn alt sm" onclick="oNext()">Sortear abertura</button><button class="btn sm" onclick="oWeak()">Treinar falhas</button></div></div>
    <p class="mut" style="margin:10px 0 0">${esc(MODES.find(x=>x[0]===O.mode)[2])} ${tr} de ${OPS.length} aberturas treinadas · ${dm} dominadas. Domine uma abertura jogando 3 vezes De memória sem erros.</p>`;
  $("#ofail").innerHTML=oFailHtml();
  $("#olib").innerHTML=oLibHtml();
}
function oRenderEngine(){
  OB.draw();
  const e=O.engine||{},op=e.op;
  const choiceOptions=ENGINE_CHOICES.map(([v,l])=>`<option value="${v}"${e.choice===v?' selected':''}>${esc(IS_EN?({normal:'No specific opening (normal game)',queenPawn:'Queen-pawn family',qgd:"Queen's Gambit Declined",qga:"Queen's Gambit Accepted",london:'London System',italian:'Italian Game',sicilian:'Sicilian / Najdorf',french:'French Defense',caro:'Caro-Kann',indian:'Indian defenses',english:'English Opening',king:"King's pawn attacks"})[v]:l)}</option>`).join('');
  const levelOptions=ENGINE_LEVELS.map(([v,l])=>`<option value="${v}"${String(e.level||600)===v?' selected':''}>${esc(IS_EN?({250:'Beginner',600:'Intermediate',1500:'Advanced'})[v]:l)}</option>`).join('');
  $("#oname").innerHTML=`<div class="engine-head"><div><span>${IS_EN?'Play against engine':'Jogue contra o motor'}</span><h1>${op?esc(oN(op)):IS_EN?'Open game':'Partida livre'}</h1></div><div class="engine-toolbar"><button class="engine-icon-btn" onclick="engineUndo()"${e.snapshots?.length?'':' disabled'} aria-label="${IS_EN?'Undo move':'Voltar lance'}" title="${IS_EN?'Undo move':'Voltar lance'}">↶</button><button class="engine-icon-btn" onclick="engineStart($('#engine-choice').value,$('#engine-level').value)" aria-label="${IS_EN?'Restart':'Reiniciar'}" title="${IS_EN?'Restart':'Reiniciar'}">↻</button><button class="btn alt sm" onclick="backToOpeningTraining()">${IS_EN?'Back to training':'Voltar ao treino'}</button></div></div>`;
  const feedbackOn=e.feedback!==false;
  const failCard=$('#ofail')?.closest('.card');if(failCard)failCard.hidden=true;
  const lib=$('#olib');if(lib)lib.hidden=true;
  const cp=Number(e.evalCp)||0,pct=Math.max(0,Math.min(100,50+50*Math.tanh(cp/300))),evalText=cp===0?'0.0':(cp>0?'+':'')+(cp/100).toFixed(1);
  const bg=$('#ob')?.parentElement;
  if(bg){
    bg.className='bg engine-board-wrap';
    bg.style.gridTemplateColumns='26px minmax(0,1fr)';
    const board=$('#ob');if(board){board.style.gridColumn='2';board.style.gridRow='2'}
    let rail=$('#engine-eval-rail');
    if(!rail){rail=document.createElement('div');rail.id='engine-eval-rail';rail.className='eb engine-eval-rail';rail.setAttribute('role','meter');rail.setAttribute('aria-label',IS_EN?'Position evaluation':'Avaliação da posição');rail.setAttribute('aria-valuemin','-10');rail.setAttribute('aria-valuemax','10');bg.append(rail)}
    rail.style.gridColumn='1';rail.style.gridRow='2';rail.setAttribute('aria-valuenow',(cp/100).toFixed(1));
    rail.dataset.side=cp>=0?'white':'black';
    rail.innerHTML=`<i style="height:${pct}%"></i><span class="evl ${pct>=50?'b dk':'t lt'}">${evalText}</span>`;
    rail.hidden=!feedbackOn;
  }
  $("#opanel").innerHTML=`<div class="engine-feedback-only ${O.fb?.[1]||''}" role="status" aria-live="polite">${esc(O.fb?.[0]||'')}</div>`;
  $("#obar").innerHTML=`<div class="engine-panel"><div class="engine-panel-copy"><span>${IS_EN?'Engine game':'Partida contra o motor'}</span><h2>${IS_EN?'Configure the match':'Configure a partida'}</h2></div><div class="engine-controls"><label>${IS_EN?'Opening':'Abertura'}<select id="engine-choice">${choiceOptions}</select></label><label>${IS_EN?'Bot level':'Nível do bot'}<select id="engine-level">${levelOptions}</select></label><button class="btn" onclick="engineStart($('#engine-choice').value,$('#engine-level').value)">${IS_EN?'Start game':'Começar partida'}</button></div><label class="engine-feedback"><input type="checkbox" ${feedbackOn?'checked':''} onchange="toggleEngineFeedback(this.checked)"><span>${IS_EN?'Show engine feedback':'Mostrar feedback do motor'}</span></label></div>`;
}

/* =====================================================================
   IDIOMA (PT/EN) e home conectada
   ===================================================================== */
const OPI={ital:"Develop quickly, aim at f7 with the bishop on c4 and prepare c3 and d3 calmly.",ruy:"The bishop pressures the knight that defends e5. A long positional game with the d4 break.",scotch:"Opens the center on move 3, gaining space and activity for the pieces.",kg:"Sacrifices a pawn to open the f-file and attack hard. Sharp and risky.",vienna:"The knight on c3 and the f4 push set up an attack on Black's center.",qgd:"Black keeps a solid center with e6 and d5. White fights for space and the pin on f6.",qga:"Black takes the pawn; White wins it back with Bxc4 and gains the center.",eng:"Controls d5 from the flank with c4 and g3. Flexible, almost a Sicilian with reversed colors.",london:"A solid, easy-to-remember setup: bishop on f4, pawns on d4, e3 and c3.",najdorf:"The most popular fighting defense: a6 prepares b5 and e5, with dynamic counterplay.",french:"Solid structure with e6 and d5; Black attacks the white center with c5 and f6.",caro:"Solidity: Black brings the light-squared bishop out of the pawn chain before playing e6.",scand:"Hits the e4 pawn immediately. The queen comes out early but gains time retreating to a5.",petroff:"Instead of defending e5, Black counterattacks e4. Very solid and symmetrical.",slav:"c6 supports d5 without locking in the light-squared bishop, which goes to f5 or g4.",kid:"Black lets White build a big center and attacks it later with e5, then goes for the kingside.",nimzo:"Pins the c3 knight to control e4, then trades the bishop to double White's pawns.",pirc:"Black allows a big center and undermines it later, with the bishop fianchettoed on g7."};
const oN=o=>IS_EN?o.en:o.pt;
const oI=o=>IS_EN?OPI[o.id]:o.i;
const TR={"Início":"Home","Perfil":"Profile","Seguindo":"Following","Análise":"Analysis","Problemas":"Puzzles","Aberturas":"Openings","Escolha o idioma":"Choose your language","Idioma":"Language",
"Cada partida perdida guarda uma lição.":"Every lost game holds a lesson.",
"Conecte seu usuário do Lichess ou do chess.com para importar partidas neste navegador. Não precisa criar uma conta Gambito nem informar sua senha.":"Connect your Lichess or chess.com username to import games into this browser. You do not need a Gambito account or to share your password.",
"Conecte um usuário do Lichess ou do chess.com para importar suas partidas neste navegador. Não precisa criar uma conta Gambito.":"Connect a Lichess or chess.com username to import your games into this browser. No Gambito account is needed.",
"Conecte uma conta de xadrez para escolher partidas do seu histórico.":"Connect a chess account to choose games from your history.",
"Sua conta está conectada. Revise uma partida, treine aberturas ou resolva problemas táticos.":"Your account is connected. Review a game, train openings or solve tactics puzzles.",
"Conectar minha conta":"Connect my account","Conectar Lichess ou chess.com":"Connect Lichess or chess.com","Abrir a análise":"Open analysis","Treinar aberturas":"Train openings",
"Outra conta?":"Another account?","Você pode conectar uma conta adicional do Lichess ou do chess.com e alternar entre elas no perfil.":"You can connect an additional Lichess or chess.com account and switch between them in your profile.","Conectar outra conta":"Connect another account",
"Sua conta":"Your account","Conta de xadrez":"Chess account","Desempenho recente":"Recent performance","Partidas recentes":"Recent games",
"Conecte uma conta de xadrez para ver seus ratings e o saldo das últimas partidas.":"Connect a chess account to see your ratings and recent results.",
"Suas últimas partidas aparecem aqui. Escolha uma para revisar.":"Your latest games appear here. Pick one to review.","Escolha uma partida para revisar.":"Pick a game to review.",
"Nenhuma conta conectada. Conecte o Lichess ou o chess.com para guardar seus jogos e ver estatísticas.":"No account connected. Connect Lichess or chess.com to save your games and see stats.",
"Nenhuma partida salva ainda. Abra o perfil e sincronize.":"No games saved yet. Open your profile and sync.",
"Conectar conta":"Connect account","Conectar conta de xadrez":"Connect chess account","Abrir perfil":"Open profile","Sincronizar":"Sync","Revisar":"Review",
"Contas de xadrez":"Chess accounts","Contas salvas":"Saved accounts","Conta Gambito (opcional)":"Gambito account (optional)",
"Crie uma conta Gambito para sincronizar partidas, análises e progresso de problemas entre dispositivos. Você não precisa dela para usar o app: conecte seu usuário Lichess ou chess.com acima para importar suas partidas neste navegador. A sincronização na nuvem é manual e pede confirmação antes do primeiro envio.":"Create a Gambito account to sync games, analysis and puzzle progress across devices. You do not need one to use the app: connect your Lichess or chess.com username above to import games into this browser. Cloud sync is manual and asks for confirmation before the first upload.",
"Conecte um usuário do Lichess ou do chess.com para importar suas partidas neste navegador. Não precisa criar uma conta Gambito.":"Connect a Lichess or chess.com username to import your games into this browser. No Gambito account is needed.",
"Conecte Lichess ou chess.com":"Connect Lichess or chess.com","Informe seu nome de usuário. Não é preciso criar uma conta Gambito nem informar sua senha.":"Enter your username. You do not need a Gambito account or to share your password.",
"Importe suas partidas":"Import your games","As partidas recentes são salvas neste navegador. A importação pode levar de alguns segundos a poucos minutos.":"Recent games are saved in this browser. Importing may take a few seconds to a few minutes.",
"Conectar usuário":"Connect username","Importar partidas":"Import games","Consultando perfil…":"Looking up profile…",
"Rápida":"Rapid","Clássica":"Classical","Diária":"Daily",
"Comece em 4 passos":"Get started in 4 steps","Ocultar guia":"Hide guide",
"Conecte sua conta":"Connect your account","Informe seu usuário do Lichess ou do chess.com. Nenhuma senha é pedida.":"Enter your Lichess or chess.com username. No password is asked.",
"Sincronize suas partidas":"Sync your games","Importamos as mais recentes e guardamos neste navegador. Leva de alguns segundos a poucos minutos.":"We import the latest ones and store them in this browser. It takes a few seconds to a few minutes.",
"Analise 5 partidas com o Stockfish":"Analyze 5 games with Stockfish","O motor roda no seu navegador. No modo Rápido, calcule algo em torno de meio minuto por partida (varia com o aparelho).":"The engine runs in your browser. In Fast mode, expect about half a minute per game (varies by device).",
"Veja o que treinar":"See what to train","Confira os erros que você repete nas aberturas e resolva problemas táticos.":"Check the mistakes you repeat in openings and solve tactics puzzles.",
"Analisar 5 partidas":"Analyze 5 games","Ver o que treinar":"See what to train","(concluído)":"(done)",
"Contas":"Accounts","Usamos as APIs públicas do Lichess e do chess.com para perfis e partidas; problemas táticos vêm de um catálogo local. Nenhuma senha é pedida. O navegador também carrega bibliotecas e fontes de terceiros. Partidas e análises ficam salvas neste navegador (IndexedDB).":"We use public APIs from Lichess and chess.com for profiles and games; tactical puzzles come from a local catalog. No password is requested. The browser also loads third-party libraries and fonts. Games and analyses are saved in this browser (IndexedDB).",
"Nome de usuário":"Username","Plataforma":"Platform","Conectar":"Connect","Exportar backup":"Export backup","Importar backup":"Import backup","Parar":"Stop","Sincronizando…":"Syncing…",
"Nenhuma conta conectada":"No account connected","Informe seu usuário acima. Importamos suas partidas mais recentes, guardamos tudo aqui no navegador e mostramos ratings, aberturas, resultados e a qualidade do seu jogo.":"Enter your username above. We import your latest games, keep everything in this browser and show ratings, openings, results and the quality of your play.",
"Filtrar estatísticas":"Filter statistics","Todos":"All","Todo o histórico":"All history","Últimos 30 dias":"Last 30 days","Últimos 90 dias":"Last 90 days","Último ano":"Last year",
"Brancas e pretas":"White and black","Só brancas":"White only","Só pretas":"Black only","Ranqueadas e casuais":"Rated and casual","Só ranqueadas":"Rated only","Só casuais":"Casual only",
"O que treinar agora":"What to train now","Resumo":"Summary","Por cor":"By color","Por ritmo":"By time control","Brancas":"White","Pretas":"Black","Evolução do rating":"Rating over time","Aberturas":"Openings","Como as partidas terminam":"How games end","Contra quem você joga":"Who you play against","Qualidade de jogo":"Game quality","Erros recorrentes nas aberturas":"Recurring opening mistakes","Partidas":"Games",
"Importar mais antigas":"Import older games","Remover conta":"Remove account","Histórico completo":"Full history","vitórias":"wins","empates":"draws","derrotas":"losses","pontuação":"score","partidas":"games",
"Jogadores que você segue":"Players you follow","Seguir":"Follow","Atualizar":"Refresh","Deixar de seguir":"Unfollow","Usuário do jogador":"Player username","Ninguém por aqui ainda":"Nobody here yet",
"Revisão da partida":"Game review","Revisar partida":"Review game","Reanalisar":"Re-analyze","Girar tabuleiro":"Flip board","Voltar à partida":"Back to the game","Importar outra partida (PGN)":"Import another game (PGN)","Cole um PGN ou carregue a partida de exemplo":"Paste a PGN or load the sample game","Carregar partida":"Load game","Usar a partida de exemplo":"Use the sample game","Mostrar a melhor continuação com uma seta":"Show the best continuation with an arrow","precisão":"accuracy",
"Treinar":"Train","Categorias":"Categories","Estatísticas":"Statistics","Problema":"Puzzle","Dica":"Hint","Ver solução":"Show solution","Próximo":"Next","Próximo problema":"Next puzzle","problema":"puzzle","resolvidos":"solved","em sequência":"in a row","Problema do dia":"Daily puzzle","Problema do dia no Lichess":"Lichess daily puzzle","Um desafio local diferente a cada dia.":"A different local challenge each day.","Só há um problema disponível para essa combinação.":"There is only one puzzle available for this combination.","Encontre o melhor lance.":"Find the best move.","Misto":"Mixed","Misto (todas)":"Mixed (all)","Todas as categorias":"All categories","Nível":"Level","Mais opções":"More options","Explorar categorias":"Explore categories","Tipo de problema":"Puzzle type","Problemas novos":"New puzzles","Revisar erros":"Review mistakes","Preparar pacote de 25":"Prepare 25 puzzles","Preparar pacote do dia":"Prepare daily pack","Preparando pacote…":"Preparing pack…","Preparando problema local…":"Loading local puzzle…","Não foi possível carregar a base local de problemas. Verifique a conexão e tente novamente.":"Could not load the offline puzzle database. Check your connection and try again.","Não foi possível preparar o pacote local. Verifique a conexão e tente novamente.":"Could not prepare the offline pack. Check your connection and try again.","Não foi possível carregar um problema local. Verifique a conexão e tente novamente.":"Could not load a local puzzle. Check your connection and try again.",
"Aprender":"Learn","De memória":"From memory","Quiz de nomes":"Name quiz",
"Veja a linha e jogue os lances indicados.":"See the line and play the indicated moves.","Só o nome da abertura: lembre os lances.":"Only the opening name: recall the moves.","Veja a posição e acerte o nome.":"See the position and guess the name.",
"♔ Você joga de brancas":"♔ You play White","♚ Você joga de pretas":"♚ You play Black","Que abertura é esta?":"Which opening is this?",
"Dica: mova a peça da casa destacada.":"Hint: move the piece on the highlighted square.","Ver lance":"Show move","Reiniciar":"Restart","Próxima abertura":"Next opening","Pular":"Skip","Repetir":"Repeat","Sortear abertura":"Random opening","Treinar falhas":"Train failures",
"Todas as aberturas":"All openings","Só com brancas":"White only","Só com pretas":"Black only","Suas falhas nas aberturas":"Your opening failures","Com as brancas":"With White","Com as pretas":"With Black",
"Nova":"New","Em treino":"In training","Quase lá":"Almost there","Dominada":"Mastered","Ainda não treinada":"Not trained yet","Ajustes":"Settings","Nova senha":"New password",
"Sua vez. Siga a linha abaixo: arraste a peça ou toque nela e no destino.":"Your turn. Follow the line below: drag the piece, or tap it and then its destination.","Sua vez. Jogue de memória a abertura indicada acima.":"Your turn. Play the opening above from memory.",
"O computador abre o jogo…":"The computer opens the game…","Sua vez.":"Your turn.","Lance de teoria! O computador responde…":"Theory move! The computer replies…",
"Observe a posição e escolha o nome da abertura.":"Look at the position and pick the opening name.",
"Seus lances em negrito; os do computador em cinza.":"Your moves in bold; the computer's in gray.","Seus lances em negrito; os do computador em cinza. Erros nesta tentativa:":"Your moves in bold; the computer's in gray. Mistakes in this attempt:",
"Nenhuma falha registrada ainda. Treine uma abertura: os lances que você errar aparecem aqui até você acertá-los de memória.":"No failures recorded yet. Train an opening: the moves you get wrong show up here until you get them right from memory.","(pediu ajuda)":"(asked for help)",
"Promover para":"Promote to",
"A conta Gambito e a sincronização na nuvem ainda não estão disponíveis. Suas partidas e seu progresso continuam salvos neste navegador.":"Gambito accounts and cloud sync are not available yet. Your games and progress are still saved in this browser.",
"Resolva alguns problemas para ver aqui sua taxa de acerto, tempo, sequências, desempenho por categoria e histórico.":"Solve a few puzzles to see your success rate, time, streaks, category performance and history here.",
"Sem problemas com rating registrado.":"No puzzles with a recorded rating.",
"Treinar problemas":"Train puzzles",
"Método Parrot":"Parrot method","Aprenda por repetição. Repita o mesmo pacote e reduza seu tempo.":"Learn by repetition. Repeat the same pack and reduce your time.",
"Pacote concluído — repita para melhorar seu tempo.":"Pack complete — repeat to improve your time.","exercícios concluídos · tentativa":"puzzles completed · attempt","Aprenda por repetição. Repita o mesmo conjunto e reduza seu tempo.":"Learn by repetition. Repeat the same set and reduce your time.",
"Sair do treino":"Exit training","Pacote Parrot":"Parrot pack","Pacote concluído!":"Pack complete!","Voltar aos puzzles":"Back to puzzles","Progresso do pacote Parrot":"Parrot pack progress",
"Escolher opções do pacote":"Choose pack options","Criar um pacote novo":"Create a new pack","Duração":"Length","25 · curto":"25 · short","50 · médio":"50 · medium","100 · longo":"100 · long",
"Preparando pacote do dia…":"Preparing daily pack…","Pacote do dia pronto.":"Daily pack ready.","Iniciando análise…":"Starting analysis…",
"Pacote ativo":"Active pack","Novo pacote":"New pack","Pacote Parrot":"Parrot pack","Criar pacote":"Create pack","Começar pacote":"Start pack","Continuar pacote":"Continue pack","Repetir pacote":"Repeat pack",
"Quantidade":"Quantity","Nível":"Level","Tema":"Theme","25 problemas":"25 puzzles","50 problemas":"50 puzzles","100 problemas":"100 puzzles",
"problemas feitos":"puzzles done","acertos":"correct","score atual":"current score","tempo acumulado":"total time","tentativas":"attempts","melhor score":"best score","melhor tempo":"best time",
"Histórico do método Parrot":"Parrot training history","Pacote concluído":"Pack complete","Criando…":"Creating…","Começar":"Start","Continuar":"Continue",
"Preferências pessoais":"Personal preferences","Ajuste o app ao seu jeito. Essas opções ficam no seu perfil deste navegador.":"Adjust the app to your liking. These options stay in this browser profile.",
"Idioma":"Language","Feedback em destaque":"Prominent feedback","Mostrar progresso e confirmações":"Show progress and confirmations","Somente na área atual":"Only in the current area",
"Foco do tabuleiro":"Board focus","Focar automaticamente":"Focus automatically","Manter onde estou":"Keep my position",
"Dados pessoais e análise privada":"Personal data and private analysis","Suas partidas e análises ficam neste dispositivo. A nuvem só recebe dados quando você inicia uma sincronização.":"Your games and analysis stay on this device. Cloud sync receives data only when you start it.",
"Análise exclusiva neste dispositivo":"Exclusive analysis on this device","O Stockfish roda no seu navegador. Seus resultados ficam privados até você escolher sincronizar.":"Stockfish runs in your browser. Your results stay private until you choose to sync.",
"Mantenha esta aba aberta":"Keep this tab open","A ação precisa de atenção":"The action needs attention","Concluído":"Done","Feedback em destaque ativado.":"Prominent feedback enabled.","Feedback em destaque desativado.":"Prominent feedback disabled.",
"O tabuleiro será focado automaticamente.":"The board will focus automatically.","O foco do tabuleiro será mantido.":"The board focus will stay where it is."};
const TRX=[
[/^Bem-vindo de volta, (.+)\.$/,"Welcome back, $1."],
[/^Solução: (.*)$/,"Solution: $1"],
[/^✓ Conectado como (.+) · (Lichess|chess\.com)$/,"✓ Connected as $1 · $2"],
[/^(.+) · (\d+) partidas salvas$/,"$1 · $2 saved games"],
[/^Última sincronização: (.+)$/,m=>"Last sync: "+(m[1]==="nunca"?"never":m[1])],
[/^Saldo das últimas (\d+) partidas: (\d+) vitórias, (\d+) empates e (\d+) derrotas\.$/,"Result of the last $1 games: $2 wins, $3 draws and $4 losses."],
[/^Importar (\d+) partidas$/,"Import $1 games"],
[/^(\d+) de (\d+) partidas no filtro$/,"$1 of $2 games in the filter"],
[/^(.*?\.) (\d+) de (\d+) aberturas treinadas · (\d+) dominadas\. Domine uma abertura jogando 3 vezes De memória sem erros\.$/,m=>tr(m[1])+" "+m[2]+" of "+m[3]+" openings trained · "+m[4]+" mastered. Master an opening by playing it 3 times from memory with no mistakes."],
[/^(\S+) não é o lance da teoria desta linha\. Tente de novo\.$/,"$1 is not the theory move in this line. Try again."],
[/^Ainda não\. A teoria pede (\S+)\. Jogue-o para continuar\.$/,"Not yet. Theory asks for $1. Play it to continue."],
[/^A teoria pede (\S+)\. Jogue-o para continuar\.$/,"Theory asks for $1. Play it to continue."],
[/^Linha completa sem erros!( Agora tente De memória\.)?$/,m=>"Line complete with no mistakes!"+(m[1]?" Now try From memory.":"")],
[/^Linha completa com (\d+) erros?\. Repita para fixar: os lances errados ficam em "Suas falhas"\.$/,'Line complete with $1 mistake(s). Repeat to lock it in: wrong moves are kept in "Your failures".'],
[/^Certo! É a (.+)\.$/,"Correct! It's the $1."],
[/^Era a (.+)\. Leia a ideia da abertura e tente de novo depois\.$/,"It was the $1. Read the idea behind the opening and try again later."],
[/^Lance (\d+)(\.+) · você jogou$/,"Move $1$2 · you played"],
[/^, a teoria é$/,", theory is"],
[/^(\d+) treinos · (\d+) erros( · nomes (\d+\/\d+))?$/,m=>m[1]+" sessions · "+m[2]+" mistakes"+(m[4]?" · names "+m[4]:"")]
,[/^(\d+) problemas? · tentativa (\d+)$/,m=>m[1]+" puzzles · attempt "+m[2]]
,[/^(.+) · (.+) · tentativa (\d+) · melhor: (\d+)% em (.+)$/,m=>m[1]+" · "+m[2]+" · attempt "+m[3]+" · best: "+m[4]+"% in "+m[5]]
,[/^Pacote criado\. Comece o treino para registrar tempo e score\.$/,"Pack created. Start training to record time and score."]
,[/^Pacote concluído: (\d+)% em (.+)\.$/,"Pack complete: $1% in $2."]
,[/^Pacote concluído! Veja o score e o tempo no cartão acima\.$/,"Pack complete! See your score and time in the card above."]
];
function tr(s){
  const raw=String(s),leading=raw.match(/^\s*/)?.[0]||'',trailing=raw.match(/\s*$/)?.[0]||'',t=raw.replace(/\s+/g,' ').trim();if(!t)return raw;
  let o=TR[t];
  if(o===undefined)for(const [re,f] of TRX){const m=re.exec(t);if(m){const r=typeof f==="function"?f(m):t.replace(re,f);if(r!==undefined&&r!==t){o=r;break}}}
  return o===undefined?raw:leading+o+trailing;
}
function trNode(n){
  if(n.nodeType===3){const v=tr(n.nodeValue);if(v!==n.nodeValue)n.nodeValue=v;return}
  if(n.nodeType!==1||/^(SCRIPT|STYLE)$/.test(n.tagName))return;
  ["placeholder","aria-label","title"].forEach(a=>{const x=n.getAttribute(a);if(x){const v=tr(x);if(v!==x)n.setAttribute(a,v)}});
  if(n.tagName!=="TEXTAREA")n.childNodes.forEach(trNode);
}
if(IS_EN){
  document.documentElement.lang="en";document.title="Gambito: chess training hub";
  new MutationObserver(ms=>ms.forEach(m=>m.addedNodes.forEach(trNode))).observe(document.body,{childList:true,subtree:true});
  trNode(document.body);
}
function setLang(l){
  try{localStorage.setItem("gb.lang",l)}catch(e){}
  if((l==="en")!==IS_EN)location.reload();else $("#lang").hidden=true;
}
$("#lgb").innerHTML=`<b class="${IS_EN?"":"on"}">PT</b> | <b class="${IS_EN?"on":""}">EN</b>`;
$("#lgb").onclick=()=>setLang(IS_EN?"pt":"en");
if(LANG===null)$("#lang").hidden=false;

/* home: muda quando uma conta de xadrez está conectada */
function homeMode(){
  const a=P.cur,c=!!a;
  const puzzleActivity=typeof Z!=='undefined'&&Z.log&&Z.log.length;
  const shouldLanding=!ACCESS.unlocked&&!c&&!P.accs.length&&!P.games.length&&!puzzleActivity;
  const landing=$('#landing-home'),dashboard=$('#dashboard-home');
  if(landing)landing.hidden=!shouldLanding;
  if(dashboard)dashboard.hidden=shouldLanding;
  $("#hchip").hidden=!c;if(c)$("#hchip").textContent="✓ Conectado como "+a.name+" · "+PLN[a.pl];
  $("#hh1").textContent=c?"Bem-vindo de volta, "+a.name+".":"Cada partida perdida guarda uma lição.";
  $("#hlead").textContent=c?"Sua conta está conectada. Revise uma partida, treine aberturas ou resolva problemas táticos.":"Conecte seu usuário do Lichess ou do chess.com para importar partidas neste navegador. Não precisa criar uma conta Gambito nem informar sua senha.";
  $("#hcon").hidden=c;$("#hope").hidden=!c;$("#hbot").hidden=!c;
  $("#hana").className=c?"btn":"btn alt";
}

/* =====================================================================
   Seletor de partidas na Análise e relatório do jogador
   ===================================================================== */
function oTop(){window.scrollTo(0,0);requestAnimationFrame(()=>window.scrollTo(0,0));setTimeout(()=>window.scrollTo(0,0),60)}

/* ---------- Análise: escolher partida do histórico (compacto) ---------- */
P.pk={n:8,sp:'all',col:'all',res:'all',an:'all',q:''};
function pickGames(){
  const f=P.pk,q=f.q.trim().toLowerCase();
  return P.games.filter(g=>(f.sp==='all'||g.sp===f.sp)&&(f.col==='all'||g.col===f.col)&&(f.res==='all'||g.res===f.res)&&(f.an==='all'||(f.an==='y')===P.an.has(g.id))&&(!q||(g.opp||'').toLowerCase().includes(q)||(g.op||'').toLowerCase().includes(q)));
}
function pkSet(k,v){P.pk[k]=v;P.pk.n=8;renderPick()}
function renderPick(){
  const box=$('#apk-list');if(!box)return;
  const a=P.cur,acc=$('#apk-acc'),F=$('#apk-f'),f=P.pk;
  if(acc)acc.innerHTML=P.accs.length>1?`<select aria-label="Conta" onchange="loadAccount(this.value)">${P.accs.map(x=>`<option value="${esc(x.id)}"${a&&a.id===x.id?' selected':''}>${esc(x.name)} · ${PLN[x.pl]}</option>`).join('')}</select>`:'';
  if(!a||!P.games.length){
    F.innerHTML='';$('#apk-n').textContent='';
    box.innerHTML='<p class="mut" style="margin:0">'+(a?'Nenhuma partida salva ainda. Sincronize no perfil.':'Conecte uma conta de xadrez para escolher partidas do seu histórico.')+'</p><div class="row" style="margin-top:10px"><button class="btn sm" onclick="show(\'perfil\')">'+(a?'Abrir perfil':'Conectar conta de xadrez')+'</button></div>';return;
  }
  const cnt={};P.games.forEach(g=>cnt[g.sp]=(cnt[g.sp]||0)+1);if(f.sp!=='all'&&!cnt[f.sp])f.sp='all';
  const chip=(on,fn,l,n)=>`<button class="zchip${on?' on':''}" style="--zc:#7A5233" aria-pressed="${on}" onclick="${fn}">${l}<small>${n}</small></button>`;
  const seg=(k,o)=>`<div class="seg" role="group">${o.map(([v,l,t])=>`<button class="${f[k]===v?'on':''}" aria-pressed="${f[k]===v}" onclick="pkSet('${k}','${v}')"${t?` title="${t}" aria-label="${t}"`:''}>${l}</button>`).join('')}</div>`;
  F.innerHTML=`<div class="zchips">${chip(f.sp==='all',"pkSet('sp','all')",'Todos',P.games.length)}${SPO.filter(k=>cnt[k]).map(k=>chip(f.sp===k,`pkSet('sp','${k}')`,SPN[k],cnt[k])).join('')}</div><div class="apk-seg">${seg('col',[['all','Todas'],['w','♔','Brancas'],['b','♚','Pretas']])}${seg('res',[['all','Todos'],['W',RL.W,'Vitórias'],['D',RL.D,'Empates'],['L',RL.L,'Derrotas']])}${seg('an',[['all','Todas'],['y','✓ Analisadas'],['n','Pendentes']])}</div>`;
  const l=pickGames();$('#apk-n').textContent='· '+l.length;
  box.innerHTML=`<div class="gl">${l.slice(0,f.n).map(gameItem).join('')||'<p class="mut">Nenhuma partida com esses filtros.</p>'}</div>${l.length>f.n?`<button class="btn alt sm" style="margin-top:10px;width:100%" onclick="P.pk.n+=10;renderPick()">Mostrar mais (${l.length-f.n})</button>`:''}`;
}

/* ---------- Relatório do jogador ---------- */
P.rp={sp:'',n:30};
function reportHistoryKey(){
  return P.cur?`gb.reportlist.${P.cur.id}.${P.rp.sp}`:'';
}
function reportHistoryLoad(){
  if(!P.cur||!P.rp.sp)return [];
  try{
    const current=JSON.parse(profileGet(reportHistoryKey()));
    if(Array.isArray(current))return current.filter(x=>x&&x.id);
  }catch(error){}
  try{
    const legacy=JSON.parse(profileGet(`gb.rep.${P.cur.id}.${P.rp.sp}`))||[];
    return Array.isArray(legacy)?legacy.map(x=>({id:'legacy-'+x.t,at:x.t,gi:x.gi,sc:x.sc,r1:x.r1,N:null,period:''})):[];
  }catch(error){return []}
}
function reportHistorySave(list){
  if(!P.cur||!P.rp.sp)return false;
  try{profileSet(reportHistoryKey(),JSON.stringify(list));return true}
  catch(error){console.error('Could not save report history.',error);return false}
}
function saveReportSummary(){
  const meta=RP_LAST;if(!meta||!P.cur)return;
  const list=reportHistoryLoad();
  const signature=[meta.period,meta.N,meta.gi,meta.sc,meta.r1].join('|');
  if(list.some(x=>x.signature===signature))return;
  list.unshift({...meta,id:'report-'+Date.now(),at:Date.now(),signature});
  reportHistorySave(list.slice(0,20));
}
function compareReport(id){
  P.reportCompare=id;
  renderPerfil();
}
function reportHistoryHtml(){
  return '';
}
function repCard(){
  const a=P.cur;if(!a)return '';
  const cnt={};P.games.forEach(g=>cnt[g.sp]=(cnt[g.sp]||0)+1);
  const ks=SPO.filter(k=>cnt[k]);if(!ks.length)return '';
  if(!ks.includes(P.rp.sp))P.rp.sp=(P.f.speed!=='all'&&cnt[P.f.speed])?P.f.speed:ks.slice().sort((x,y)=>cnt[y]-cnt[x])[0];
  try{profileSet('gb.rp.sp',P.rp.sp)}catch(e){}
  return `<div class="card" id="pf-rep"><h2>Relatório do jogador</h2><p class="mut">Analisa as últimas partidas do ritmo escolhido e gera um relatório com estatísticas, tipo de jogador e pistas de melhoria. Depois você pode salvar como PDF.</p>
    <div class="pf-bar"><label>Ritmo <select aria-label="Ritmo do relatório" onchange="P.rp.sp=this.value">${ks.map(k=>`<option value="${k}"${P.rp.sp===k?' selected':''}>${SPN[k]} (${cnt[k]})</option>`).join('')}</select></label>
    <label>Partidas <select aria-label="Quantidade de partidas" onchange="P.rp.n=+this.value">${[20,30,50,200,300].map(n=>`<option${P.rp.n===n?' selected':''}>${n}</option>`).join('')}</select></label>
    <button class="btn" onclick="openReport()">Gerar relatório</button></div></div>${reportHistoryHtml()}`;
}
function openReport(){
  $('#rpt-body').innerHTML=repBuild();
  const r=$('#rpt');r.hidden=false;document.body.style.overflow='hidden';r.scrollTop=0;
  r.style.setProperty('--rbh',r.querySelector('.rpt-bar').offsetHeight+'px');
  rpStoryInit();
}
function closeReport(){$('#rpt').hidden=true;document.body.style.overflow=''}
function repGo(t){closeReport();show(t)}
/* ---------- Relatório do jogador: versão visual ---------- */
const rpClamp=v=>Math.max(0,Math.min(100,Math.round(v)));
const rpCol=v=>v>=70?'#4F6B3A':v>=45?'#3F7CAC':'#C0533F';
const rpLbl=v=>v>=70?'Ponto forte':v>=45?'Estável':'Prioridade';
const rpDelta=d=>d==null?'':d>0?`<em class="up">▲ ${d}</em>`:d<0?`<em class="dn">▼ ${-d}</em>`:'<em class="eq">＝</em>';
function rpJump(id){const e=document.getElementById(id);if(e)e.scrollIntoView({behavior:'smooth',block:'start'})}
function rpRing(v,col,track,size=124,sw=12){
  const r=(size-sw)/2,c=2*Math.PI*r,m=size/2;
  return `<svg viewBox="0 0 ${size} ${size}" width="${size}" height="${size}" role="img" aria-label="${v} de 100"><circle cx="${m}" cy="${m}" r="${r}" fill="none" stroke="${track}" stroke-width="${sw}"/><circle cx="${m}" cy="${m}" r="${r}" fill="none" stroke="${col}" stroke-width="${sw}" stroke-linecap="round" stroke-dasharray="${v/100*c} ${c}" transform="rotate(-90 ${m} ${m})"/><text x="${m}" y="${m+9}" text-anchor="middle" font-family="Young Serif,Georgia,serif" font-size="${size*.32}" fill="${col==='#fff'?'#fff':'currentColor'}">${v}</text></svg>`;
}
function rpRadar(ax){
  const n=ax.length,cx=150,cy=142,R=92,pt=(i,k)=>{const a=-Math.PI/2+i*2*Math.PI/n;return [cx+Math.cos(a)*R*k,cy+Math.sin(a)*R*k]},f=p=>p.map(x=>x.toFixed(1)).join(',');
  const ring=k=>`<polygon points="${ax.map((_,i)=>f(pt(i,k))).join(' ')}" fill="${k===1?'#FBF6EA':'none'}" stroke="#DCCBAE"/>`;
  const dots=ax.map((a,i)=>{const [x,y]=pt(i,Math.max(.05,a.v/100));return `<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="5" fill="${rpCol(a.v)}" stroke="#fff" stroke-width="2"/>`}).join('');
  const labs=ax.map((a,i)=>{const [x,y]=pt(i,1.24),an=Math.abs(x-cx)<10?'middle':x>cx?'start':'end';return `<text x="${x.toFixed(1)}" y="${(y+4).toFixed(1)}" text-anchor="${an}" font-size="11.5" font-weight="700" fill="#2A1B12">${a.n}</text>`}).join('');
  return `<svg viewBox="-30 0 360 290" class="rp-radar" role="img" aria-label="Radar de habilidades">${[1,.75,.5,.25].map(ring).join('')}${ax.map((_,i)=>{const [x,y]=pt(i,1);return `<line x1="${cx}" y1="${cy}" x2="${x.toFixed(1)}" y2="${y.toFixed(1)}" stroke="#DCCBAE"/>`}).join('')}<polygon points="${ax.map((a,i)=>f(pt(i,Math.max(.05,a.v/100)))).join(' ')}" fill="rgba(201,142,26,.3)" stroke="#C98E1A" stroke-width="2.5" stroke-linejoin="round"/>${dots}${labs}</svg>`;
}
function rpBoard(fen,flip){
  const rows=new Chess(fen).board();let h='';
  for(let r=0;r<8;r++)for(let c=0;c<8;c++){const rr=flip?7-r:r,cc=flip?7-c:c,p=rows[rr][cc];h+=`<i class="${(rr+cc)%2?'d':'l'}">${p?`<b class="p-${p.color}${p.type.toUpperCase()}"></b>`:''}</i>`}
  return `<div class="rp-mb" role="img" aria-label="Posição típica">${h}</div>`;
}
const RP_ARCH={
  Q:{n:'A Dama Dominante',c:'#C98E1A',t:'Você converte vantagem e impõe o ritmo da partida.'},
  N:{n:'O Cavaleiro Tático',c:'#A3392B',t:'Jogo rápido, direto e cheio de golpes: a partida se decide cedo.'},
  R:{n:'A Torre Persistente',c:'#3F7CAC',t:'Você resiste, alonga a partida e vence no desgaste.'},
  B:{n:'O Bispo Estrategista',c:'#7B5BA5',t:'Equilíbrio entre plano e cálculo, com partidas de duração média.'},
  P:{n:'O Peão em Ascensão',c:'#4F6B3A',t:'Base em construção: cada ajuste aqui rende muito rating.'}
};
function repBuild(){
  const a=P.cur,sp=P.rp.sp,n=P.rp.n,pc=v=>Math.round(v);
  const all=P.games.filter(g=>g.sp===sp).slice(0,n);
  if(all.length<5)return '<div class="rp"><div class="rp-sec"><h2 class="rp-h">Relatório do jogador</h2><p>São necessárias pelo menos 5 partidas deste ritmo. Importe mais partidas no perfil.</p></div></div>';
  const gs=all.slice().reverse(),N=gs.length,w=wdl(gs),sc=score(w),wb=wdl(gs.filter(g=>g.col==='w')),bb=wdl(gs.filter(g=>g.col==='b'));
  const rt=gs.filter(g=>g.mr!=null),r0=rt.length?rt[0].mr:null,r1=rt.length?rt[rt.length-1].mr:null,dR=r0!=null?r1-r0:null;
  const losses=gs.filter(g=>g.res==='L'),wins=gs.filter(g=>g.res==='W');
  const tl=losses.filter(g=>g.term==='time').length,mateW=wins.filter(g=>g.term==='mate').length;
  const mvs=g=>Math.ceil(g.ply/2),avgMv=gs.reduce((s,g)=>s+mvs(g),0)/N,shortL=losses.filter(g=>mvs(g)<=20).length;
  let bw=0,bl=0,cw=0,cl=0;gs.forEach(g=>{if(g.res==='W'){cw++;cl=0}else if(g.res==='L'){cl++;cw=0}else{cw=0;cl=0}bw=Math.max(bw,cw);bl=Math.max(bl,cl)});
  const af=[];gs.forEach((g,i)=>{if(i&&gs[i-1].res==='L')af.push(g)});const afS=af.length?score(wdl(af)):null;
  const k=gs.filter(g=>g.mr!=null&&g.or!=null),dd=g=>g.or-g.mr;
  const st=wdl(k.filter(g=>dd(g)>=50)),eq=wdl(k.filter(g=>Math.abs(dd(g))<50)),wk=wdl(k.filter(g=>dd(g)<=-50));
  const an=gs.map(g=>P.an.get(g.id)).filter(x=>x&&x.accuracy!=null);
  const acc=an.length?an.reduce((s,x)=>s+x.accuracy,0)/an.length:null;
  const bl2=an.length?an.reduce((s,x)=>s+((x.cnt&&x.cnt.blunder)||0),0)/an.length:null,ms2=an.length?an.reduce((s,x)=>s+((x.cnt&&x.cnt.mistake)||0),0)/an.length:null;
  const ph={o:[0,0],m:[0,0],e:[0,0]};an.forEach(x=>Object.keys(ph).forEach(f=>{ph[f][0]+=x.ph[f].l;ph[f][1]+=x.ph[f].n}));
  const pv=Object.keys(ph).filter(f=>ph[f][1]>=8).map(f=>[f,ph[f][0]/ph[f][1]]).sort((x,y)=>y[1]-x[1]);
  const dcol=score(wb)-score(bb),colOk=wb.n>=5&&bb.n>=5;
  /* índices 0-100 */
  const IX={res:rpClamp(sc),clock:rpClamp(100-tl/N*250),resil:rpClamp(afS!=null&&af.length>=3?afS:sc),start:rpClamp(100-shortL/N*250),
    strong:rpClamp(st.n>=3?score(st)*1.7:eq.n?score(eq)*1.1:sc),last:acc!=null?rpClamp(acc):rpClamp(100-bl*15)};
  const AX=[{k:'res',n:'Resultado',d:'Pontuação nas partidas (vitórias + ½ empates).'},{k:'clock',n:'Relógio',d:'Quanto você evita perder por tempo.'},{k:'resil',n:'Resiliência',d:'Rendimento logo depois de uma derrota.'},{k:'start',n:'Início de partida',d:'Quanto você evita derrotas em até 20 lances.'},{k:'strong',n:'Rivais fortes',d:'Desempenho contra adversários 50+ pontos acima.'},{k:'last',n:acc!=null?'Precisão':'Regularidade',d:acc!=null?'Precisão média medida pelo Stockfish.':'Evitar longas sequências de derrotas.'}].map(x=>({...x,v:IX[x.k]}));
  const gi=rpClamp(IX.res*.25+IX.clock*.15+IX.resil*.15+IX.start*.15+IX.strong*.15+IX.last*.15);
  const tier=gi>=75?'Elite':gi>=60?'Avançado':gi>=45?'Competitivo':gi>=30?'Em construção':'Fundamentos';
  const sorted=AX.slice().sort((x,y)=>y.v-x.v),top=sorted[0],low=sorted[sorted.length-1];
  /* arquétipo */
  const key=sc>=62?'Q':avgMv<28?'N':avgMv>42?'R':sc>=48?'B':'P',AR=RP_ARCH[key];
  const traits=[];
  if(losses.length>=3&&tl/losses.length>=.3)traits.push(['⏱ Vulnerável ao relógio',`${pc(tl/losses.length*100)}% das derrotas foram por tempo.`,'bad']);
  if(colOk&&Math.abs(dcol)>=15)traits.push([dcol>0?'♔ Mais forte de brancas':'♚ Mais forte de pretas',`${pc(score(dcol>0?wb:bb))}% com ${dcol>0?'brancas':'pretas'} contra ${pc(score(dcol>0?bb:wb))}% com ${dcol>0?'pretas':'brancas'}.`,'info']);
  if(af.length>=4&&afS<sc-15)traits.push(['🎢 Sensível a derrotas',`Depois de perder, a pontuação cai para ${pc(afS)}% (média ${pc(sc)}%).`,'bad']);
  if(st.n>=3&&score(st)>=45)traits.push(['🎯 Competitivo contra mais fortes',`${pc(score(st))}% contra adversários 50+ pontos acima.`,'good']);
  if(wk.n>=4&&score(wk)<70)traits.push(['⚠ Irregular contra mais fracos',`Só ${pc(score(wk))}% contra adversários 50+ pontos abaixo.`,'bad']);
  if(bl>=4)traits.push(['📉 Sequências negativas',`Maior sequência de derrotas: ${bl}.`,'bad']);
  if(wins.length>=3&&mateW/wins.length>=.4)traits.push(['♛ Finalizador',`${pc(mateW/wins.length*100)}% das vitórias vieram por xeque-mate.`,'good']);
  if(w.D/N>=.2)traits.push(['🤝 Sólido',`${pc(w.D/N*100)}% das partidas terminaram empatadas.`,'info']);
  if(!traits.length)traits.push(['⚖ Estável','Nenhum padrão extremo apareceu nestas partidas.','info']);
  /* aberturas */
  const opn=c=>{const m=new Map();gs.filter(g=>g.col===c&&g.fam).forEach(g=>{const r=m.get(g.fam)||[];r.push(g);m.set(g.fam,r)});return [...m].map(([f,v])=>({f,c,v,r:wdl(v)})).sort((x,y)=>y.r.n-x.r.n)};
  const opw=opn('w'),opb=opn('b'),allOp=[...opw,...opb];
  const worst=allOp.filter(x=>x.r.n>=3&&score(x.r)<40).sort((x,y)=>score(x.r)-score(y.r))[0],best=allOp.filter(x=>x.r.n>=3&&score(x.r)>=60).sort((x,y)=>score(y.r)-score(x.r))[0];
  const opCard=o=>{
    let bd='';try{const g=o.v.slice().sort((x,y)=>y.t-x.t)[0],r=opReplay(g);bd=rpBoard(r.f[Math.min(10,r.f.length-1)],o.c==='b')}catch(e){}
    const s=score(o.r),vd=o.r.n<3?['Poucos jogos','info']:s>=60?['Arma','good']:s<40?['Atenção','bad']:['Neutra','info'];
    return `<div class="rp-op">${bd}<div><b>${esc(o.f)}</b><div class="mut">Com ${o.c==='w'?'brancas':'pretas'} · ${o.r.n} ${o.r.n===1?'partida':'partidas'}</div>${bar(o.r)}<span class="rp-tag ${vd[1]}">${vd[0]} · ${pc(s)}%</span></div></div>`};
  const opCards=[...opw.slice(0,2),...opb.slice(0,2)].map(opCard).join('');
  /* tempo: dia e período */
  const grp=(f,names)=>names.map((nm,i)=>[nm,wdl(gs.filter(g=>f(g)===i))]);
  const dow=grp(g=>new Date(g.t).getDay(),['Dom','Seg','Ter','Qua','Qui','Sex','Sáb']),per=grp(g=>{const h=new Date(g.t).getHours();return h<6?0:h<12?1:h<18?2:3},['Madrugada','Manhã','Tarde','Noite']);
  const bestPer=per.filter(x=>x[1].n>=3).sort((x,y)=>score(y[1])-score(x[1]))[0],worstPer=per.filter(x=>x[1].n>=3).sort((x,y)=>score(x[1])-score(y[1]))[0];
  const mini=l=>`<div class="rp-bars">${l.map(([nm,r])=>`<div class="rp-bc"><div class="rp-bt"><i style="height:${r.n?Math.max(6,score(r)):0}%;background:${r.n<2?'#DCCBAE':score(r)>=55?'#6E9B3E':score(r)>=40?'#E3B21E':'#C0533F'}"></i></div><small>${nm}</small><small class="mut">${r.n||'–'}</small></div>`).join('')}</div>`;
  /* duração */
  const B=[['até 20',0,20],['21–30',21,30],['31–40',31,40],['41–60',41,60],['61+',61,999]].map(([l,lo,hi])=>[l,wdl(gs.filter(g=>mvs(g)>=lo&&mvs(g)<=hi))]),mxB=Math.max(...B.map(x=>x[1].n),1);
  const hist=B.map(([l,r])=>`<div class="rp-hr"><span>${l}</span><div class="rp-hb" style="width:${Math.max(r.n?6:0,r.n/mxB*100)}%"><i style="flex:${r.W};background:#6E9B3E"></i><i style="flex:${r.D};background:#B9A88E"></i><i style="flex:${r.L};background:#C0533F"></i></div><small class="mut">${r.n}</small></div>`).join('');
  /* forma e rating */
  const form=gs.map(g=>{
    const timed=g.term==='time'&&g.res==='L';
    const result=IS_EN?({W:'Win',D:'Draw',L:'Loss'}[g.res]):({W:'Vitória',D:'Empate',L:'Derrota'}[g.res]);
    const color=IS_EN?(g.col==='w'?'White':'Black'):(g.col==='w'?'as brancas':'as pretas');
    const label=IS_EN?`${result} as ${color} against ${g.opp}${timed?' · lost on time':''}`:`${result} com ${color} contra ${g.opp}${timed?' · derrota por tempo':''}`;
    return `<i class="rp-t ${g.res}" role="img" aria-label="${esc(label)}" title="${esc(label)}">${g.col==='w'?'○':'●'}${timed?'<span class="rp-clock" aria-hidden="true">⏱</span>':''}</i>`;
  }).join('');
  const sv=rt.map(g=>g.mr);let spark='';
  if(sv.length>1){const W=600,H=130,lo=Math.min(...sv),hi=Math.max(...sv),pd=Math.max(6,(hi-lo)*.15),L=lo-pd,Hh=hi+pd,X=i=>8+i/(sv.length-1)*(W-16),Y=v=>H-8-(v-L)/(Hh-L)*(H-16),pts=sv.map((v,i)=>X(i).toFixed(1)+' '+Y(v).toFixed(1)),iMx=sv.indexOf(hi),iMn=sv.indexOf(lo);
    spark=`<svg viewBox="0 0 ${W} ${H}" class="pf-chart" role="img" aria-label="Evolução do rating de ${r0} para ${r1}"><defs><linearGradient id="rpg" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#C98E1A" stop-opacity=".45"/><stop offset="1" stop-color="#C98E1A" stop-opacity="0"/></linearGradient></defs><path d="M${pts.join(' L')} L${X(sv.length-1)} ${H} L${X(0)} ${H}Z" fill="url(#rpg)"/><path d="M${pts.join(' L')}" fill="none" stroke="#7A5233" stroke-width="2.5" stroke-linejoin="round"/><circle cx="${X(iMx)}" cy="${Y(hi)}" r="5" fill="#4F6B3A" stroke="#fff" stroke-width="2"/><text x="${X(iMx)}" y="${Y(hi)-9}" text-anchor="middle" font-size="12" font-weight="700" fill="#4F6B3A">${hi}</text><circle cx="${X(iMn)}" cy="${Y(lo)}" r="5" fill="#C0533F" stroke="#fff" stroke-width="2"/><text x="${X(iMn)}" y="${Y(lo)+19}" text-anchor="middle" font-size="12" font-weight="700" fill="#C0533F">${lo}</text></svg>`}
  /* oportunidades e plano */
  const tips=[];
  if(losses.length&&tl>=2&&tl/losses.length>=.25)tips.push({ic:'⏱',t:'Gestão do relógio',d:`${tl} de ${losses.length} derrotas foram por tempo. Defina marcos (não gastar mais de 30% do tempo até o lance 15), jogue a abertura mais rápido e teste ritmos com incremento.`,go:'aberturas',b:'Treinar aberturas',m:'20 min'});
  if(worst)tips.push({ic:'📖',t:`Abertura problemática: ${worst.f}`,d:`Com ${worst.c==='w'?'brancas':'pretas'}: ${worst.r.n} partidas e ${pc(score(worst.r))}% de pontuação. Revise a linha, descubra onde o jogo se perde e prepare uma alternativa.`,go:'aberturas',b:'Treinar aberturas',m:'20 min'});
  if(colOk&&Math.abs(dcol)>=15)tips.push({ic:'♟',t:`Reforçar o jogo com ${dcol>0?'as pretas':'as brancas'}`,d:`A diferença de ${pc(Math.abs(dcol))} pontos percentuais entre as cores sugere repertório menos preparado com ${dcol>0?'as pretas':'as brancas'}. Escolha uma ou duas aberturas e repita-as.`,go:'aberturas',b:'Treinar aberturas',m:'20 min'});
  if(losses.length&&shortL>=2&&shortL/losses.length>=.3)tips.push({ic:'⚔',t:'Derrotas muito cedo',d:`${shortL} derrotas em 20 lances ou menos: costuma indicar erro tático básico ou abertura mal conhecida. Treine mates curtos, garfos e peças penduradas e confira as ameaças antes de cada lance.`,go:'problemas',b:'Treinar táticas',m:'15 min'});
  if(af.length>=4&&afS<sc-15)tips.push({ic:'🧘',t:'Reação a derrotas',d:'Seu rendimento cai logo após perder. Faça uma pausa curta, evite procurar revanche imediata e revise o erro antes de jogar de novo.',m:'5 min'});
  if(wk.n>=4&&score(wk)<70)tips.push({ic:'🎯',t:'Consistência contra mais fracos',d:'Pontos perdidos contra jogadores abaixo do seu nível pesam no rating. Evite jogar rápido demais e procure o plano mais simples e seguro.',m:'Em jogo'});
  if(an.length){
    if(bl2>=1)tips.push({ic:'🔍',t:'Erros graves',d:`Você comete em média ${bl2.toFixed(1)} erros graves por partida. Antes de cada lance, procure capturas, xeques e ameaças do adversário.`,go:'problemas',b:'Treinar táticas',m:'15 min'});
    if(pv.length>1&&pv[0][1]>=pv[1][1]*1.3)tips.push({ic:'📚',t:`Fase mais fraca: ${PHN[pv[0][0]].toLowerCase()}`,d:`É onde você mais perde vantagem por lance. Dedique parte do treino a ${pv[0][0]==='o'?'aberturas':pv[0][0]==='m'?'táticas e planos de meio-jogo':'finais'}.`,m:'20 min'});
  }else tips.push({ic:'🧠',t:'Analise suas partidas',d:'Com 5 ou mais partidas analisadas pelo Stockfish, o relatório passa a incluir precisão, erros graves e a fase mais fraca.',go:'perfil',b:'Ir ao Perfil',m:'10 min'});
  const fill=[
    {ic:'♜',t:'Finais básicos',d:'Revise finais de torre e de peões: rei ativo, oposição e a posição de Lucena.',m:'20 min'},
    {ic:'✎',t:'Revisão de uma derrota',d:'Escolha a derrota mais recente, analise-a com o motor e anote o erro decisivo.',go:'analise',b:'Abrir análise',m:'20 min'},
    {ic:'♞',t:'Mates e garfos',d:'Resolva 15 problemas de mate em 1–2 lances e garfos.',go:'problemas',b:'Treinar táticas',m:'15 min'},
    {ic:'📖',t:'Revisão de abertura',d:'Revise uma linha que apareceu nas suas partidas e pratique o plano para os primeiros lances.',go:'aberturas',b:'Treinar aberturas',m:'15 min'},
    {ic:'🎯',t:'Cálculo tático',d:'Resolva problemas sem mover as peças: liste xeques, capturas e ameaças antes de escolher.',go:'problemas',b:'Treinar táticas',m:'15 min'},
    {ic:'♟',t:'Partida com um foco',d:'Jogue uma partida do ritmo analisado e concentre-se em aplicar o principal ajuste deste relatório.',m:'20 min'}
  ];
  const plan=[...tips,...fill].slice(0,6);
  plan.push({ic:'★',t:'Aplique tudo em 3 partidas',d:'Jogue 3 partidas do mesmo ritmo com atenção ao ponto mais fraco e compare com este relatório.',m:'45 min'});
  const puzzleRecs=[];
  const addPuzzleRec=(cat,reason)=>{
    if(puzzleRecs.some(x=>x.cat===cat))return;
    puzzleRecs.push({cat,reason});
  };
  if(shortL>=2&&losses.length&&shortL/losses.length>=.3)
    addPuzzleRec('mateIn2',IS_EN?`${shortL} losses within 20 moves: practice short mates and check for threats.`:`${shortL} derrotas em até 20 lances: pratique mates curtos e confira as ameaças.`);
  else if(bl2!=null&&bl2>=1)
    addPuzzleRec('fork',IS_EN?`Analysis found ${bl2.toFixed(1)} blunders per game; practice spotting tactical patterns.`:`A análise encontrou ${bl2.toFixed(1)} erros graves por partida; pratique a identificação de táticas.`);
  if(pv.length){
    const phase=pv[0][0];
    if(phase==='o')addPuzzleRec('opening',IS_EN?'Strengthen your recognition of plans and recurring opening ideas.':'Reforce o reconhecimento de planos e temas recorrentes na abertura.');
    else if(phase==='m')addPuzzleRec('pin',IS_EN?'Train tactical patterns to find resources in the middlegame.':'Treine motivos táticos para encontrar recursos no meio-jogo.');
    else addPuzzleRec('pawnEndgame',IS_EN?'Practice pawn endings, opposition and king activity.':'Pratique finais de peões, oposição e atividade do rei.');
  }
  if(bl2!=null&&bl2>=.5)addPuzzleRec('hangingPiece',IS_EN?'Practice spotting undefended pieces and threats before you move.':'Pratique identificar peças sem defesa e ameaças antes de jogar.');
  addPuzzleRec('fork',IS_EN?'Train forks to recognize double attacks and win material.':'Treine garfos para reconhecer ataques duplos e ganhar material.');
  addPuzzleRec('mateIn2',IS_EN?'Practice finding forced mates in a few moves.':'Pratique combinações de mate em poucos lances.');
  addPuzzleRec('pawnEndgame',IS_EN?'Practice converting balanced positions into wins.':'Treine finais para converter posições equilibradas em vitórias.');
  const puzzleRecCards=puzzleRecs.slice(0,3).map((x,i)=>`<article class="rp-rec"><span class="rp-rec-n">0${i+1}</span><div><b>${esc(THN[x.cat]||x.cat)}</b><p>${esc(x.reason)}</p><button class="btn alt sm no-print" data-puzzle-cat="${x.cat}">${IS_EN?'Train':'Treinar'} ${esc(THN[x.cat]||x.cat)}</button></div></article>`).join('');
  const reportParrot=`<div class="rp-parrot no-print"><img src="./icons/parrot.svg" alt="" aria-hidden="true"><div><b>${IS_EN?'Exclusive Parrot pack':'Pacote Parrot exclusivo'}</b><p>${IS_EN?'Turn the themes from this report into a 50-puzzle pack and repeat it to reduce your time.':'Transforme os temas deste relatório em um pacote de 50 exercícios e repita para reduzir seu tempo.'}</p></div><button class="btn sm" onclick="createReportParrot()">${IS_EN?'Create 50-puzzle pack':'Criar pacote de 50 exercícios'}</button></div>`;
  const goals=[];
  if(tl>0&&IX.clock<85)goals.push([`Derrotas por tempo`,`${tl}`,`${Math.max(0,tl-2)} ou menos`]);
  if(IX.start<85&&shortL>0)goals.push(['Derrotas em até 20 lances',`${shortL}`,`${Math.max(0,shortL-1)} ou menos`]);
  if(acc!=null)goals.push(['Precisão média',`${acc.toFixed(1)}%`,`${Math.min(99,acc+3).toFixed(1)}%`]);
  goals.push(['Pontuação',`${pc(sc)}%`,`${Math.min(100,pc(sc)+5)}%`]);
  const sw=[];
  if(best)sw.push(`Boa abertura: <b>${esc(best.f)}</b> com ${best.c==='w'?'brancas':'pretas'} (${pc(score(best.r))}% em ${best.r.n} partidas).`);
  if(dR>0)sw.push(`Rating em alta: +${dR} pontos no período.`);
  if(st.n>=3&&score(st)>=45)sw.push('Bom rendimento contra adversários mais fortes.');
  if(bw>=4)sw.push(`Melhor sequência de vitórias: ${bw}.`);
  if(top.v>=70)sw.push(`${top.n} é seu índice mais alto (${top.v}/100).`);
  if(bestPer)sw.push(`Você rende melhor à ${bestPer[0]==='Madrugada'?'madrugada':bestPer[0].toLowerCase()} (${pc(score(bestPer[1]))}% em ${bestPer[1].n} partidas).`);
  const op2=[];tips.slice(0,3).forEach(x=>op2.push(`<b>${esc(x.t)}.</b> ${esc(x.d.split('. ')[0])}.`));
  /* comparação com o relatório anterior (salvo neste aparelho) */
  const hk='gb.rep.'+a.id+'.'+sp;let hist0=[];try{hist0=JSON.parse(profileGet(hk))||[]}catch(e){}
  const now=Date.now(),prev=hist0.filter(x=>x.t<now-6e5).slice(-1)[0];
  try{const keep=hist0.filter(x=>x.t<now-6e5);keep.push({t:now,gi,ix:IX,sc:Math.round(sc),r:r1});profileSet(hk,JSON.stringify(keep.slice(-8)))}catch(e){}
  const cmp=prev?`<section class="rp-sec" id="rp-evol"><h2 class="rp-h"><span class="rp-n">↗</span>Desde o último relatório</h2><p class="rp-sub">Comparado com o relatório de ${fmtDate(prev.t)}.</p><div class="rp-dl"><div><small>Índice Gambito</small><b>${gi}</b>${rpDelta(gi-prev.gi)}</div>${AX.map(x=>`<div><small>${x.n}</small><b>${x.v}</b>${rpDelta(prev.ix[x.k]!=null?x.v-prev.ix[x.k]:null)}</div>`).join('')}<div><small>Pontuação</small><b>${pc(sc)}%</b>${rpDelta(pc(sc)-prev.sc)}</div></div></section>`:'';
  /* qualidade do motor */
  const qual=an.length?`<div class="rp-q"><div class="rp-qk"><b>${acc.toFixed(1)}%</b><small>precisão média</small></div><div class="rp-qk"><b>${bl2.toFixed(1)}</b><small>erros graves por partida</small></div><div class="rp-qk"><b>${ms2.toFixed(1)}</b><small>erros por partida</small></div><div class="rp-qk"><b>${an.length}</b><small>partidas analisadas</small></div></div>${pv.length?`<p class="rp-sub" style="margin-top:12px">Chance de vitória perdida por lance, por fase:</p>${['o','m','e'].map(f=>{const x=pv.find(y=>y[0]===f);return x?`<div class="rp-ph"><span>${PHN[f]}</span><div class="rp-track"><i style="width:${Math.min(100,x[1]*4)}%;background:${x[1]>=pv[0][1]?'#C0533F':'#C98E1A'}"></i></div><small>${x[1].toFixed(1)}%</small></div>`:''}).join('')}`:''}`
    :`<div class="rp-cta">Nenhuma destas partidas foi analisada ainda. <button class="btn sm no-print" data-go="perfil">Analisar partidas</button></div>`;
  const critical=an.flatMap(x=>{
    const g=gs.find(y=>y.id===x.id);
    return g?(x.crit||[]).map(c=>({...c,g})):[]}
  ).filter(c=>Number.isInteger(c.ply)&&c.ply>0&&Number.isFinite(c.loss)&&c.loss>=0&&typeof c.san==='string')
    .sort((x,y)=>y.loss-x.loss).slice(0,3);
  let criticalPositionErrors=0;
  const criticalCards=critical.map(c=>{
    let board='';
    try{
      const game=new Chess();
      if(game.load_pgn(c.g.pgn,{sloppy:true})){
        const history=game.history({verbose:true});
        game.reset();
        history.slice(0,Math.max(0,c.ply-1)).forEach(m=>game.move(m));
        board=rpBoard(game.fen(),c.g.col==='b');
      }else criticalPositionErrors++;
    }catch(e){criticalPositionErrors++}
    if(!board)return '';
    const moveNo=Math.ceil(c.ply/2),notation=`${moveNo}${c.g.col==='b'?'...':'.'} ${c.san}`;
    return `<article class="rp-mistake">${board}<div><small>${IS_EN?'CRITICAL POSITION':'POSIÇÃO CRÍTICA'} · ${esc(fmtDate(c.g.t))}</small><b>${esc(notation)}</b><p>${IS_EN?'You played':'Você jogou'} <strong>${esc(c.san)}</strong>; ${IS_EN?'the engine recommends':'o motor recomenda'} <strong>${esc(c.best||(IS_EN?'move unavailable':'alternativa não disponível'))}</strong>.</p><span>${IS_EN?'Estimated loss':'Perda estimada'}: <b>${c.loss}%</b> ${IS_EN?'of the winning chances':'da chance de vitória'}</span></div></article>`;
  }).join('');
  const criticalSection=`<section class="rp-sec" id="rp-pdf-mistakes"><h2 class="rp-h"><span class="rp-n">!</span>${IS_EN?'Critical positions':'Posições críticas'}</h2><p class="rp-sub">${IS_EN?'Examples from your analyzed games where a move changed the estimated winning chances.':'Exemplos das partidas analisadas em que um lance alterou a chance estimada de vitória.'}</p>${criticalCards?`<div class="rp-mistakes">${criticalCards}</div>`:`<p class="mut">${an.length?(IS_EN?'No critical-move examples are available for these analyzed games.':'Não há exemplos de lances críticos disponíveis para estas partidas analisadas.'):(IS_EN?'Analyze games with Stockfish to include critical positions.':'Analise partidas com o Stockfish para incluir posições críticas.')}</p>`}${criticalPositionErrors?`<p class="rp-ins">${IS_EN?`${criticalPositionErrors} position(s) could not be reconstructed from their saved game data.`:`Não foi possível reconstruir ${criticalPositionErrors} posição(ões) a partir dos dados salvos das partidas.`}</p>`:''}</section>`;
  const d1=fmtDate(gs[0].t),d2=fmtDate(gs[N-1].t);
  RP_LAST={name:a.name,pl:PLN[a.pl],sp:SPN[sp],N,sc:pc(sc),gi,tier:IS_EN?tr(tier):tier,key,col:AR.c,an:AR.n,r1,dR,bw,period:`${d1} – ${d2}`,puzzleCats:puzzleRecs.map(x=>x.cat),top:top.n,low:low.n};
  saveReportSummary();
  return `<div class="rp">
  <div class="rp-tabs no-print" role="tablist" aria-label="Seções do relatório">${[['resumo','Resumo'],['desempenho','Desempenho'],['jogo','Seu jogo'],['ab','Aberturas'],['plano','Plano'],['all','Ver tudo']].map(([i,l],q)=>`<button type="button" role="tab" class="rp-tab${q===0?' on':''}" data-rt="${i}" aria-selected="${q===0}">${l}</button>`).join('')}</div>
  <div class="rp-pane" data-p="resumo"><div class="rp-cover" id="rp-resumo"><i class="wm p-w${key}"></i>
    <div class="rp-kick">♞ GAMBITO · RELATÓRIO DE DESEMPENHO</div>
    <h1>${esc(a.name)}</h1>
    <div class="rp-chips"><span>${PLN[a.pl]}</span><span>${SPN[sp]}</span><span>Amostra: ${N} partidas analisadas</span><span>${d1} – ${d2}</span><span>Gerado em ${fmtDate(Date.now())}</span></div>
    <div class="rp-cv"><div class="rp-score">${rpRing(gi,'#E0A43A','rgba(255,255,255,.18)')}<div><small>ÍNDICE GAMBITO</small><b>${tier}</b><span>${gi} de 100</span></div></div>
      <ul class="rp-head"><li><b>${pc(sc)}%</b> de pontuação em ${N} partidas${dR!=null?`, rating ${dR>0?'+':''}${dR}`:''}.</li><li>Ponto mais forte: <b>${top.n}</b> (${top.v}/100).</li><li>Maior oportunidade: <b>${low.n}</b> (${low.v}/100).</li></ul></div></div>
  <section class="rp-sec rp-rec-sec" id="rp-rec"><h2 class="rp-h"><span class="rp-n">♞</span>Treino recomendado</h2><p class="rp-sub">Temas escolhidos a partir dos padrões observados nas suas partidas. Use como orientação, não como diagnóstico.</p><div class="rp-recs">${puzzleRecCards}</div>${reportParrot}</section>
  ${cmp}
  <section class="rp-sec" id="rp-estilo"><h2 class="rp-h"><span class="rp-n">1</span>Seu estilo</h2>
    <div class="rp-arch" style="--ac:${AR.c}"><div class="rp-pc"><i class="p-w${key}"></i></div><div><small>ARQUÉTIPO</small><h3>${AR.n}</h3><p>${AR.t} Média de <b>${pc(avgMv)} lances</b> por partida.</p></div></div>
    <div class="rp-traits">${traits.map(([t,x,c])=>`<div class="rp-trait ${c}"><b>${t}</b><span>${x}</span></div>`).join('')}</div></section>
  <section class="rp-sec no-print" id="rp-share"><h2 class="rp-h"><span class="rp-n">★</span>Cartão para Stories</h2><p class="rp-sub">Formato vertical 1080 × 1920, pronto para o Instagram. Toque em compartilhar ou baixe a imagem.</p><div class="rp-sh"><canvas id="rp-story" class="rp-story" width="1080" height="1920" role="img" aria-label="Cartão para Stories"></canvas><div class="rp-shb"><button class="btn" onclick="rpStoryShare()">Compartilhar</button><button class="btn alt" onclick="rpStorySave()">Baixar PNG</button><p class="mut" style="margin:0">Mostra seu Índice Gambito, arquétipo e números-chave.</p></div></div></section></div><div class="rp-pane" data-p="desempenho" hidden><section class="rp-sec" id="rp-forma"><h2 class="rp-h"><span class="rp-n">2</span>Forma recente</h2><p class="rp-sub">Da partida mais antiga (esquerda) à mais recente. ○ brancas · ● pretas · ⏱ derrota por tempo.</p>
    <div class="rp-form">${form}</div>
    <div class="rp-k"><div><b>${N}</b>partidas</div><div><b>${pc(sc)}%</b>pontuação</div><div><b>${w.W}-${w.D}-${w.L}</b>V-E-D</div><div><b>${r1!=null?r1:'–'}</b>rating${dR!=null?` ${rpDelta(dR)}`:''}</div><div><b>${bw}</b>maior seq. de vitórias</div><div><b>${bl}</b>maior seq. de derrotas</div></div>
    ${bar(w)}${spark}</section>
  <section class="rp-sec" id="rp-skills"><h2 class="rp-h"><span class="rp-n">3</span>Mapa de habilidades</h2><p class="rp-sub">Seis índices de 0 a 100 calculados a partir das suas partidas.</p>
    <div class="rp-sk">${rpRadar(AX)}<div>${AX.map(x=>`<div class="rp-ax"><div class="rp-axh"><b>${x.n}</b><span style="color:${rpCol(x.v)}">${x.v} · ${rpLbl(x.v)}</span></div><div class="rp-track"><i style="width:${x.v}%;background:${rpCol(x.v)}"></i></div><small class="mut">${x.d}</small></div>`).join('')}</div></div></section>
  </div><div class="rp-pane" data-p="jogo" hidden><section class="rp-sec" id="rp-jogo"><h2 class="rp-h"><span class="rp-n">4</span>Seu jogo em detalhe</h2>
    <div class="rp-grid">
      <div class="rp-card"><h4>Por cor</h4>${[['♔ Brancas',wb],['♚ Pretas',bb]].map(([l,r])=>`<div class="rp-colr"><span>${l}</span><div style="flex:1">${bar(r)}</div><b>${r.n?pc(score(r))+'%':'–'}</b></div>`).join('')}</div>
      <div class="rp-card"><h4>Contra quem você joga</h4>${k.length?[['Mais fortes (+50)',st],['Parecidos (±50)',eq],['Mais fracos (−50)',wk]].map(([l,r])=>`<div class="rp-colr"><span>${l}</span><div style="flex:1">${bar(r)}</div><b>${r.n?pc(score(r))+'%':'–'}</b></div>`).join(''):'<p class="mut">Sem dados de rating dos adversários.</p>'}</div>
      <div class="rp-card"><h4>Duração das partidas (lances)</h4>${hist}<p class="rp-leg"><i style="background:#6E9B3E"></i>V <i style="background:#B9A88E"></i>E <i style="background:#C0533F"></i>D</p></div>
      <div class="rp-card"><h4>Como terminam</h4>${Object.keys(TERM).map(t=>{const r=wdl(gs.filter(g=>g.term===t));return r.n?`<div class="rp-colr"><span>${TERM[t]}</span><div style="flex:1">${bar(r)}</div><b>${r.n}</b></div>`:''}).join('')}</div>
      <div class="rp-card wide"><h4>Quando você rende mais</h4><p class="rp-sub">Altura da barra = pontuação. Verde ≥ 55%, âmbar ≥ 40%.</p><div class="rp-2">${mini(dow)}${mini(per)}</div>${bestPer&&worstPer&&bestPer[0]!==worstPer[0]?`<p class="rp-ins">Melhor período: <b>${bestPer[0]}</b> (${pc(score(bestPer[1]))}%). Pior: <b>${worstPer[0]}</b> (${pc(score(worstPer[1]))}%). Amostra pequena: use como pista.</p>`:''}</div>
    </div></section>
  </div><div class="rp-pane" data-p="ab" hidden><section class="rp-sec" id="rp-ab"><h2 class="rp-h"><span class="rp-n">5</span>Repertório de aberturas</h2><p class="rp-sub">${new Set(allOp.map(x=>x.c+x.f)).size} aberturas diferentes em ${N} partidas. Posições típicas depois de cerca de 5 lances.</p>
    ${opCards?`<div class="rp-ops">${opCards}</div>`:'<p class="mut">Sem aberturas identificadas nestas partidas.</p>'}
    <h3 class="rp-h3">Qualidade de jogo (Stockfish)</h3>${qual}</section>
  </div><div class="rp-pane" data-p="plano" hidden><section class="rp-sec" id="rp-sw"><h2 class="rp-h"><span class="rp-n">6</span>Pontos fortes e oportunidades</h2>
    <div class="rp-2c"><div class="rp-box good"><h4>✓ Pontos fortes</h4>${sw.length?`<ul>${sw.map(x=>`<li>${x}</li>`).join('')}</ul>`:'<p>Amplie a amostra para destacar seus pontos fortes.</p>'}</div>
    <div class="rp-box bad"><h4>▲ Oportunidades</h4><ul>${(op2.length?op2:['Nenhum ponto fraco claro: aumente a amostra e treine táticas.']).map(x=>`<li>${x}</li>`).join('')}</ul></div></div></section>
  <section class="rp-sec" id="rp-plano"><h2 class="rp-h"><span class="rp-n">7</span>Plano de 7 dias</h2><p class="rp-sub">Sessões curtas, ordenadas pelo que mais pode render para você.</p>
    <div class="rp-days">${plan.map((x,i)=>`<div class="rp-day"><div class="rp-dn">DIA ${i+1}<span>${x.m||''}</span></div><div><b>${x.ic} ${esc(x.t)}</b><p>${esc(x.d)}</p>${x.go?`<button class="btn alt sm no-print" data-go="${x.go}">${x.b}</button>`:''}</div></div>`).join('')}</div>
    <h3 class="rp-h3">Metas para as próximas ${N} partidas</h3>
    <div class="rp-goals">${goals.slice(0,4).map(([t,f,to])=>`<div><small>${t}</small><b>${f} <span>→</span> ${to}</b></div>`).join('')}</div></section>
  </div><div class="rp-pdf-only" hidden>${criticalSection}</div><div class="rp-foot"><b>Como calculamos.</b> Resultado = pontuação; Relógio = 100 − 2,5 × % de partidas perdidas por tempo; Resiliência = pontuação logo após derrotas; Início de partida = 100 − 2,5 × % de derrotas em até 20 lances; Rivais fortes = pontuação contra adversários 50+ pontos acima × 1,7; Precisão = média do Stockfish (ou, sem análise, Regularidade = 100 − 15 × maior sequência de derrotas). Índice Gambito = média ponderada (Resultado 25%, demais 15%). Com ${N} partidas, padrões isolados são indícios, não certezas.<br>Gerado em ${fmtDT(Date.now())} · Dados: ${PLN[a.pl]} · Motor: Stockfish · Peças: Cburnett (GPLv2+).</div>
  </div>`;
}

/* abas do relatório (delegação de eventos) e PDF em formato A4 fixo */
$('#rpt').addEventListener('click',e=>{
  const t=e.target.closest('[data-rt]');if(t){rpTab(t.dataset.rt);return}
  const g=e.target.closest('[data-go]');if(g)repGo(g.dataset.go);
  const p=e.target.closest('[data-puzzle-cat]');if(p){closeReport();show('problemas');pickCat(p.dataset.puzzleCat)}
});
function rpTab(p){
  const root=$('#rpt-body');
  root.querySelectorAll('.rp-pane').forEach(e=>{e.hidden=!(p==='all'||e.dataset.p===p)});
  root.querySelectorAll('.rp-tab').forEach(b=>{const on=b.dataset.rt===p;b.classList.toggle('on',on);b.setAttribute('aria-selected',on);if(on){const bar=b.parentNode;bar.scrollLeft=b.offsetLeft-bar.clientWidth/2+b.clientWidth/2}});
  $('#rpt').scrollTop=0;
}
function repDoc(){
  const css=[...document.querySelectorAll('style')].map(s=>s.textContent).join('\n');
  const fonts=[...document.querySelectorAll('link[rel=stylesheet]')].map(l=>'<link rel="stylesheet" href="'+l.href+'">').join('');
  const reportTitle=IS_EN?'Gambito Player Report':'Relatório Gambito';
  const source=$('#rpt-body'),pick=id=>{const e=source.querySelector(id);return e?e.outerHTML:''};
  const labels=IS_EN?['Report cover','Player profile','Performance','Game profile','Openings & analysis','Training plan']:['Capa do relatório','Perfil do jogador','Desempenho','Perfil de jogo','Aberturas e análise','Plano de treino'];
  const meta=RP_LAST||{},period=meta.period||'',name=meta.name||'';
  const page=(i,body,cover=false)=>`<article class="rp-print-page${cover?' rp-print-cover':''}"><header class="rp-page-head"><b>♞ GAMBITO</b><span>${esc(labels[i-1])}</span></header><div class="rp-page-body">${body}</div><footer class="rp-page-foot"><span>${esc(name)} · ${meta.N||0} ${IS_EN?'games':'partidas'} · ${esc(period)}</span><b>${String(i).padStart(2,'0')} / 06</b></footer></article>`;
  const PR=`@page{size:A4;margin:0}
    html,body{width:210mm;margin:0!important;padding:0!important;background:#fff!important;color:#29241e;font:9pt/1.35 Arial,Helvetica,sans-serif}
    .rpdoc{width:210mm;max-width:none;margin:0;padding:0;background:#fff}
    .rpdoc .rp{width:auto;max-width:none;margin:0;padding:0;box-sizing:border-box}
    .rp-print-page{width:210mm;height:297mm;display:flex;flex-direction:column;overflow:hidden;position:relative;padding:10mm 13mm 9mm;background:#FFFCF5;break-after:page;page-break-after:always;box-sizing:border-box}
    .rp-print-page:last-child{break-after:auto;page-break-after:auto}
    .rpdoc .rp-print-cover{background:#2A1B12;color:#F3E9D6}
    .rpdoc .rp-print-cover .rp-page-head{color:#EADBBF;border-color:rgba(243,233,214,.24)}
    .rpdoc .rp-print-cover .rp-page-head b,.rpdoc .rp-print-cover .rp-page-foot b{color:#E0A43A}
    .rpdoc .rp-print-cover .rp-page-foot{border-color:rgba(243,233,214,.24);color:#D5C2A2}
    .rpdoc .rp-print-cover .rp-page-body{display:flex;align-items:center}
    .rpdoc .rp-print-cover .rp-cover{width:100%;height:100%;display:flex;flex-direction:column;justify-content:center;position:relative;overflow:hidden;border:0;border-radius:0;margin:0;padding:12mm 10mm;background:transparent!important}
    .rpdoc .rp-print-cover .rp-cover::before{opacity:.42}
    .rpdoc .rp-print-cover .rp-cover .wm{width:58mm;height:58mm;right:0;bottom:-6mm;opacity:.1}
    .rpdoc .rp-print-cover .rp-cover h1{font-size:38pt;margin:4mm 0 6mm}
    .rpdoc .rp-print-cover .rp-kick{font-size:10pt}
    .rpdoc .rp-print-cover .rp-chips{gap:3mm}
    .rpdoc .rp-print-cover .rp-chips span{font-size:9pt;padding:2mm 4mm}
    .rpdoc .rp-print-cover .rp-cv{grid-template-columns:42mm 1fr;gap:8mm;margin-top:12mm}
    .rpdoc .rp-print-cover .rp-score svg{width:38mm;height:38mm}
    .rpdoc .rp-print-cover .rp-score b{font-size:22pt}
    .rpdoc .rp-print-cover .rp-head{grid-template-columns:1fr;gap:3mm}
    .rpdoc .rp-print-cover .rp-head li{font-size:10pt;padding:4mm 5mm}
    .rpdoc .rp-page-head{height:8mm;flex:none;display:flex;align-items:flex-start;justify-content:space-between;position:static;z-index:auto;background:transparent;padding:0;gap:0;border-bottom:1px solid #DCCBAE;margin-bottom:4mm;color:#3A2519;font-size:8pt;letter-spacing:.1em;text-transform:uppercase}
    .rp-page-head b{font:700 9pt Figtree,Arial,sans-serif;color:#7A5233}
    .rp-page-body{flex:1;min-height:0}
    .rpdoc .rp-page-foot{height:auto;min-height:10mm;flex:none;display:grid;grid-template-columns:minmax(0,1fr) auto;gap:5mm;align-items:end;max-width:none;margin:3mm 0 0;padding:2.5mm 0 0;box-sizing:border-box;border-top:1px solid #DCCBAE;color:#7B6551;font-size:7pt;line-height:1.3}
    .rpdoc .rp-page-foot span{display:block;min-width:0;line-height:1.3;overflow-wrap:anywhere}
    .rpdoc .rp-page-foot b{justify-self:end;align-self:end;margin:0;color:#7A5233;letter-spacing:.1em;white-space:nowrap}
    .rpdoc .rp-sec{display:block!important;background:#fff;border:1px solid #ded8ce;border-radius:3mm;padding:4mm;margin:0 0 3mm;box-shadow:none;break-inside:avoid}
    .rpdoc .rp-h{font-size:14pt;margin:0 0 1mm}
    .rpdoc .rp-n{width:7mm;height:7mm;border-radius:1.5mm;font-size:10pt}
    .rpdoc .rp-sub{font-size:8pt;margin:0 0 2mm}
    .rpdoc .rp-cover{border-radius:4mm;margin:0 0 3mm;padding:6mm 7mm;background:#30251d!important;min-height:0}
    .rpdoc .rp-cover::before{opacity:.55}
    .rpdoc .rp-cover .wm{width:38mm;height:38mm;right:0;bottom:-4mm}
    .rpdoc .rp-cover h1{font-size:25pt;margin:2mm 0 3mm}
    .rpdoc .rp-kick{font-size:7pt}
    .rpdoc .rp-chips{gap:2mm}
    .rpdoc .rp-chips span{font-size:7pt;padding:1mm 3mm}
    .rpdoc .rp-cv{grid-template-columns:34mm 1fr;gap:5mm;margin-top:4mm}
    .rpdoc .rp-score svg{width:28mm;height:28mm}
    .rpdoc .rp-score b{font-size:17pt}
    .rpdoc .rp-head{display:grid;grid-template-columns:repeat(3,1fr);gap:2mm}
    .rpdoc .rp-head li{font-size:8pt;padding:2mm 3mm}
    .rpdoc .rp-arch{padding:3mm;border-radius:2mm}
    .rpdoc .rp-pc{width:18mm;height:18mm;border-radius:3mm}
    .rpdoc .rp-pc i{width:14mm;height:14mm}
    .rpdoc .rp-arch h3{font-size:16pt}
    .rpdoc .rp-arch p,.rpdoc .rp-trait{font-size:8pt}
    .rpdoc .rp-traits{grid-template-columns:repeat(3,1fr);gap:2mm;margin-top:2mm}
    .rpdoc .rp-trait{padding:2mm}
    .rpdoc .rp-k{grid-template-columns:repeat(6,1fr);gap:2mm}
    .rpdoc .rp-k div,.rpdoc .rp-qk{padding:2mm;font-size:8pt}
    .rpdoc .rp-k b,.rpdoc .rp-qk b{font-size:14pt}
    .rpdoc .rp-form{grid-template-columns:repeat(20,1fr);gap:1mm;margin:2mm 0}
    .rpdoc .rp-t{height:6mm}
    .rpdoc .rp-sk{grid-template-columns:66mm 1fr;gap:4mm}
    .rpdoc .rp-radar{max-width:66mm}
    .rpdoc .rp-ax{margin-bottom:1.2mm}
    .rpdoc .rp-axh,.rpdoc .rp-ax small{font-size:7.5pt}
    .rpdoc .rp-grid{grid-template-columns:repeat(2,minmax(0,1fr));gap:2mm}
    .rpdoc .rp-card{padding:2.5mm;border-radius:2mm}
    .rpdoc .rp-card h4{font-size:8.5pt}
    .rpdoc .rp-card.wide{grid-column:1/-1}
    .rpdoc .rp-colr,.rpdoc .rp-leg,.rpdoc .rp-ins{font-size:7.5pt}
    .rpdoc .rp-colr span{width:28mm}
    .rpdoc .rp-2{gap:4mm}
    .rpdoc .rp-bars{height:22mm}
    .rpdoc .rp-bc small{font-size:6.5pt}
    .rpdoc .rp-op{grid-template-columns:24mm 1fr;gap:2.5mm;padding:2mm}
    .rpdoc .rp-tag{font-size:7pt}
    .rpdoc .rp-q{grid-template-columns:repeat(4,1fr);gap:2mm}
    .rpdoc .rp-ph{font-size:7.5pt}
    .rpdoc .rp-2c{grid-template-columns:1fr 1fr;gap:3mm}
    .rpdoc .rp-box{padding:3mm}
    .rpdoc .rp-box li{font-size:7.5pt;margin-bottom:1mm}
    .rpdoc .rp-rec-sec{background:#f8f5ef}
    .rpdoc .rp-recs{display:grid;grid-template-columns:repeat(3,1fr);gap:2mm}
    .rpdoc .rp-rec{display:grid;grid-template-columns:7mm 1fr;gap:2mm;padding:2mm;background:#fff;border:1px solid #e6dfd3;border-radius:2mm;break-inside:avoid}
    .rpdoc .rp-rec-n{font-size:8pt}
    .rpdoc .rp-rec b{font-size:8pt}
    .rpdoc .rp-rec p{font-size:7pt;margin:1mm 0 0}
    .rpdoc .rp-days{display:grid;grid-template-columns:1fr 1fr;gap:1.5mm}
    .rpdoc .rp-day{grid-template-columns:13mm 1fr;gap:2mm;padding:1.5mm 2mm;border-radius:2mm}
    .rpdoc .rp-day p{font-size:7pt;margin:1mm 0}
    .rpdoc .rp-dn{font-size:6.5pt;padding:1mm}
    .rpdoc .rp-goals{grid-template-columns:repeat(4,1fr);gap:2mm}
    .rpdoc .rp-goals div{padding:2mm}
    .rpdoc .rp-goals small{font-size:6.5pt}
    .rpdoc .rp-goals b{font-size:10pt}
    .rpdoc .rp-dl{grid-template-columns:repeat(8,1fr);gap:1.5mm}
    .rpdoc .rp-dl div{padding:1.5mm}
    .rpdoc .rp-dl small{font-size:6.5pt}
    .rpdoc .rp-dl b{font-size:12pt}
    .rpdoc .rp-foot{font-size:6.5pt;line-height:1.3;margin:2mm 0 0}
    .rpdoc .rp-mistakes{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:2mm}
    .rpdoc .rp-mistake{display:grid;grid-template-columns:30mm 1fr;gap:3mm;align-items:center;padding:2mm;border:1px solid #e6dfd3;border-radius:2mm;background:#FFFCF5;break-inside:avoid}
    .rpdoc .rp-mistake .rp-mb{width:29mm}
    .rpdoc .rp-mistake small{display:block;color:#7A5233;font-size:6pt;letter-spacing:.05em}
    .rpdoc .rp-mistake>div:last-child>b{display:block;font:400 12pt 'Young Serif',Georgia,serif;margin:1mm 0}
    .rpdoc .rp-mistake p,.rpdoc .rp-mistake span{font-size:7pt;margin:0 0 1mm}
    .rpdoc .rp-mistake span{color:#7B6551}
    .rpdoc .no-print,#rp-share,.rpdoc .rp-tabs{display:none!important}
    .rpdoc .rp-cover,.rpdoc .rp-rec,.rpdoc .rp-sec,.rpdoc .rp-day,.rpdoc .rp-op,.rpdoc .rp-card,.rpdoc .rp-trait,.rpdoc .rp-box,.rpdoc .rp-qk{break-inside:avoid}
    *{-webkit-print-color-adjust:exact;print-color-adjust:exact}`;
  const body=`<main class="rp">${page(1,pick('#rp-resumo'),true)}${page(2,`${pick('#rp-estilo')} ${pick('#rp-rec')}`)}${page(3,`${pick('#rp-forma')} ${pick('#rp-skills')} ${pick('#rp-evol')}`)}${page(4,pick('#rp-jogo'))}${page(5,`${pick('#rp-ab')} ${pick('#rp-pdf-mistakes')}`)}${page(6,`${pick('#rp-sw')} ${pick('#rp-plano')} ${pick('.rp-foot')}`)}</main>`;
  return '<!doctype html><html lang="'+(IS_EN?'en':'pt-BR')+'"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>'+esc(reportTitle+' · '+name)+'</title>'+fonts+'<style>'+css+'</style><style>'+PR+'</style></head><body class="rpdoc">'+body+'</body></html>';
}
function repOpenBlob(doc){const u=URL.createObjectURL(new Blob([doc],{type:'text/html'}));window.open(u,'_blank');setTimeout(()=>URL.revokeObjectURL(u),60000)}
function repPrint(){
  const doc=repDoc();
  try{
    const f=document.createElement('iframe');f.setAttribute('aria-hidden','true');
    f.style.cssText='position:fixed;left:-9999px;top:0;width:210mm;height:297mm;border:0';
    document.body.appendChild(f);
    const d=f.contentDocument;d.open();d.write(doc);d.close();
    const go=()=>{try{f.contentWindow.focus();f.contentWindow.print()}catch(e){repOpenBlob(doc)}setTimeout(()=>f.remove(),60000)};
    (d.fonts&&d.fonts.ready?Promise.race([d.fonts.ready,new Promise(r=>setTimeout(r,1500))]):Promise.resolve()).then(()=>setTimeout(go,250));
  }catch(e){repOpenBlob(doc)}
}

/* =====================================================================
   Método Parrot: pacotes configuráveis, repetição e evolução de tempo
   ===================================================================== */
const WP_LEVELS={mixed:['Qualquer nível',0,9999],beginner:['Iniciante (até 1300)',0,1300],intermediate:['Intermediário (1300–1800)',1300,1800],advanced:['Avançado (1800+)',1800,9999]};
const WP_THEMES={mix:['Misto',null],mate:['Mate',p=>(p.th||[]).includes('mate')],fork:['Garfo',p=>(p.th||[]).includes('fork')],pin:['Cravada',p=>(p.th||[]).includes('pin')],skewer:['Espeto',p=>(p.th||[]).includes('skewer')],endgame:['Final',p=>(p.th||[]).includes('endgame')],opening:['Abertura',p=>(p.th||[]).includes('opening')],middlegame:['Meio-jogo',p=>(p.th||[]).includes('middlegame')],long:['Problemas longos',p=>(p.th||[]).some(x=>x==='long'||x==='veryLong')]};
const WP_LEVELS_EN={mixed:'Any level',beginner:'Beginner (up to 1300)',intermediate:'Intermediate (1300–1800)',advanced:'Advanced (1800+)'};
const WP_THEMES_EN={mix:'Mixed',mate:'Mates',fork:'Forks',pin:'Pins',skewer:'Skewers',endgame:'Endgames',opening:'Openings',middlegame:'Middlegames',long:'Long puzzles'};
const wpLevelName=k=>IS_EN?(WP_LEVELS_EN[k]||WP_LEVELS_EN.mixed):(WP_LEVELS[k]?.[0]||WP_LEVELS.mixed[0]);
const wpThemeName=k=>IS_EN?(WP_THEMES_EN[k]||WP_THEMES_EN.mix):(WP_THEMES[k]?.[0]||WP_THEMES.mix[0]);
function trainingPackSave(){
  try{
    profileSet('gb.parrot',JSON.stringify(Z.wp));
    if(Z.wp){
      Z.wpList=Z.wpList.filter(x=>x.id!==Z.wp.id);
      Z.wpList.unshift(JSON.parse(JSON.stringify(Z.wp)));
      trainingPackListSave();
    }
    Z.wpErr='';return true
  }
  catch(error){console.error('Could not save Parrot pack.',error);Z.wpErr='Não foi possível salvar o pacote neste dispositivo.';return false}
}
function trainingPackListSave(){
  try{profileSet('gb.parrotlist',JSON.stringify(Z.wpList.slice(0,30)));return true}
  catch(error){console.error('Could not save Parrot pack list.',error);return false}
}
function trainingHistorySave(){
  try{profileSet('gb.parrothist',JSON.stringify(Z.wpHist));Z.wpErr='';return true}
  catch(error){console.error('Could not save Parrot history.',error);Z.wpErr='Não foi possível salvar o histórico do pacote.';return false}
}
function trainingPackLoad(){
  try{
    const active=JSON.parse(profileGet('gb.parrot')||profileGet('gb.woodpecker'));
    Z.wp=active&&Array.isArray(active.ids)&&active.ids.length&&active.config?active:null;
  }catch(error){Z.wp=null}
  try{
    const history=JSON.parse(profileGet('gb.parrothist')||profileGet('gb.woodpeckerhist'));
    Z.wpHist=Array.isArray(history)?history.filter(x=>x&&x.id&&x.count):[];
  }catch(error){Z.wpHist=[]}
  try{
    const list=JSON.parse(profileGet('gb.parrotlist'));
    Z.wpList=Array.isArray(list)?list.filter(x=>x&&x.id&&Array.isArray(x.ids)):[];
  }catch(error){Z.wpList=[]}
  if(Z.wp&&!Z.wpList.some(x=>x.id===Z.wp.id))Z.wpList.unshift(Z.wp);
  trainingPackListSave();
}
function trainingPackPicks(config){
  const count=Number(config.count),level=WP_LEVELS[config.level]||WP_LEVELS.mixed,theme=WP_THEMES[config.theme]||WP_THEMES.mix;
  const pool=[...Z.db.values()].filter(p=>{
    const r=Number(p.r)||0;
    return r>=level[1]&&r<level[2]&&(!theme[1]||theme[1](p))&&p.id;
  }).sort((a,b)=>(Number(a.r)||0)-(Number(b.r)||0)||a.id.localeCompare(b.id));
  if(pool.length<count)return [];
  const out=[];
  for(let i=0;i<count;i++){
    const index=count===1?0:Math.round(i*(pool.length-1)/(count-1));
    out.push(pool[index].id);
  }
  return out;
}
function trainingPackReportPicks(cats,count=50){
  const selected=(cats||[]).filter(Boolean).slice(0,4);
  const all=[...Z.db.values()].filter(p=>p&&p.id&&Number(p.r)>0).sort((a,b)=>Number(a.r)-Number(b.r)||a.id.localeCompare(b.id));
  if(!all.length||!selected.length)return [];
  const used=new Set(),out=[];
  const take=(rows,n)=>{
    if(!rows.length||!n)return;
    const step=rows.length>1?(rows.length-1)/(n-1):0;
    for(let i=0;i<n;i++){
      const p=rows[Math.round(i*step)];
      if(p&&!used.has(p.id)){used.add(p.id);out.push(p.id)}
    }
  };
  const per=Math.ceil(count/selected.length);
  selected.forEach(cat=>take(all.filter(p=>(p.th||[]).includes(cat)),per));
  if(out.length<count)take(all.filter(p=>!used.has(p.id)),count-out.length);
  return out.slice(0,count);
}
async function createReportParrot(){
  const cats=RP_LAST?.puzzleCats||[];
  if(!cats.length){appFeedback(IS_EN?'No report themes are available yet.':'Não há temas do relatório disponíveis ainda.','bad');return}
  await Z.ready;
  appFeedback(IS_EN?'Creating your exclusive 50-puzzle Parrot pack…':'Criando seu pacote exclusivo Parrot de 50 exercícios…','busy');
  try{
    await loadPuzzleCatalog();
    const ids=trainingPackReportPicks(cats,50);
    if(ids.length<50)throw new Error('Not enough report puzzles.');
    Z.wp={id:'wp-report-'+Date.now(),config:{count:50,level:'mixed',theme:'report',reportCats:cats},ids,attempt:1,results:{},startedAt:Date.now(),completedAt:null};
    if(!trainingPackSave())throw new Error('Could not save report pack.');
    renderTrainingPack();renderTrainingPackList();renderHomeParrot();
    appFeedback(IS_EN?'Exclusive 50-puzzle pack ready.':'Pacote exclusivo de 50 exercícios pronto.','ok');
    showParrotCreatedPopup();
  }catch(error){
    console.error('Could not create report Parrot pack.',error);
    appFeedback(IS_EN?'Could not create the report pack. Try another report.':'Não foi possível criar o pacote do relatório. Tente outro relatório.','bad');
  }
}
async function trainingPackCreate(){
  const count=Number($('#wp-count')?.value||25),level=$('#wp-level')?.value||'mixed',theme=$('#wp-theme')?.value||'mix';
  const button=$('#wp-create');if(button){button.disabled=true;button.textContent=IS_EN?'Creating…':'Criando…'}
  await Z.ready;
  appFeedback(IS_EN?'Creating Parrot pack…':'Criando pacote Parrot…','busy');
  try{
    await loadPuzzleCatalog();
    const ids=trainingPackPicks({count,level,theme});
    if(ids.length<count)throw new Error('Not enough puzzles for this package.');
    Z.wp={id:'wp-'+Date.now(),config:{count,level,theme},ids,attempt:1,results:{},startedAt:Date.now(),completedAt:null};
    if(!trainingPackSave())throw new Error('Could not save the package.');
    renderTrainingPack();renderCats();
    say(IS_EN?'Pack created. Start training to record time and score.':'Pacote criado. Comece o treino para registrar tempo e score.','ok');
    appFeedback(IS_EN?'Parrot pack ready.':'Pacote Parrot pronto.','ok');
  }catch(error){
    console.error('Could not create Parrot pack.',error);
    Z.wpErr=error.message==='Not enough puzzles for this package.'
      ?(IS_EN?'Not enough puzzles for this combination. Try another level or theme.':'Não há problemas suficientes para essa combinação. Tente outro nível ou tema.')
      :error.message==='Could not save the package.'
        ?(IS_EN?'Could not save the pack on this device.':'Não foi possível salvar o pacote neste dispositivo.')
        :(IS_EN?'Could not prepare the pack. Check the connection and try again.':'Não foi possível preparar o pacote. Verifique a conexão e tente novamente.');
    renderTrainingPack();
    say(Z.wpErr,'bad');
    appFeedback(Z.wpErr,'bad');
  }finally{
    if(button&&!button.isConnected){button.disabled=false;button.textContent=IS_EN?'Create pack':'Criar pacote'}
  }
}
function trainingPackStart(){
  const A=Z.wp;if(!A)return;
  if(A.completedAt){trainingPackRepeat();return}
  appFeedback(IS_EN?'Parrot pack started.':'Pacote Parrot iniciado.','ok');
  Z.mode='packtrain';show('parrot');nextZ();
}
function trainingPackRepeat(){
  const A=Z.wp;if(!A)return;
  A.attempt=(Number(A.attempt)||1)+1;A.results={};A.startedAt=Date.now();A.completedAt=null;
  trainingPackSave();renderTrainingPack();
  appFeedback(IS_EN?'New repetition started.':'Nova repetição iniciada.','ok');
  Z.mode='packtrain';show('parrot');nextZ();
}
function trainingPackNote(pz,ok,ms){
  const A=Z.wp;if(!A||!pz||!A.ids.includes(pz.id)||A.results[pz.id])return;
  A.results[pz.id]={ok:Boolean(ok),ms:Math.max(0,Number(ms)||0)};
  trainingPackSave();renderTrainingPack();parrotPageUpdate();
}
function trainingPackComplete(){
  const A=Z.wp;if(!A||A.completedAt)return;
  const values=A.ids.map(id=>A.results[id]).filter(Boolean);
  if(values.length<A.ids.length)return;
  const correct=values.filter(x=>x.ok).length,timeMs=values.reduce((s,x)=>s+x.ms,0);
  const entry={id:A.id+'-'+A.attempt,pid:A.id,attempt:A.attempt,at:Date.now(),count:A.ids.length,correct,score:Math.round(correct/A.ids.length*100),timeMs,avgMs:Math.round(timeMs/A.ids.length),config:{...A.config}};
  Z.wpHist.push(entry);A.completedAt=entry.at;
  if(!trainingHistorySave()||!trainingPackSave()){
    appFeedback(Z.wpErr,'bad');
    return;
  }
  appFeedback(IS_EN?`Pack complete: ${entry.score}% in ${fmtMs(entry.timeMs)}.`:`Pacote concluído: ${entry.score}% em ${fmtMs(entry.timeMs)}.`,'ok');
  parrotPageUpdate();
}
async function trainingPackNext(){
  await Z.ready;
  try{await loadPuzzleCatalog()}
  catch(error){
    console.error('Could not load the catalog for a Parrot pack.',error);
    Z.wpErr=IS_EN?'Could not load the puzzles in this pack.':'Não foi possível carregar os problemas deste pacote.';
    renderTrainingPack();
    say(Z.wpErr,'bad');
    return;
  }
  const A=Z.wp;
  if(!A){Z.mode='new';return}
  if(PZ&&A.ids.includes(PZ.id)&&!A.results[PZ.id]&&!PZ.logged)trainingPackNote(PZ,false,Date.now()-PZ.t0);
  const next=A.ids.find(id=>!A.results[id]);
  if(!next){
    trainingPackComplete();
    Z.mode='new';renderTrainingPack();renderBar();
    say(IS_EN?'Pack complete! See your score and time in the card above.':'Pacote concluído! Veja o score e o tempo no cartão acima.','ok');
    return;
  }
  const p=Z.db.get(next);
  if(!p){trainingPackNote({id:next},false,0);return trainingPackNext()}
  setPuzzle({...p,t:(IS_EN?'Parrot training':'Treino Parrot')+' · '+(A.ids.indexOf(next)+1)+'/'+A.ids.length},true);
  renderTrainingPack();parrotPageUpdate();
}
function parrotPageUpdate(){
  const A=Z.wp,work=$('#parrot-work'),result=$('#parrot-result'),status=$('#parrot-status'),counter=$('#parrot-counter'),fill=$('#parrot-fill'),copy=$('#parrot-result-copy'),progress=$('.parrot-progress');
  if(!A||!status||!counter||!fill)return;
  const done=Object.keys(A.results).length,n=A.ids.length,correct=Object.values(A.results).filter(x=>x.ok).length,time=Object.values(A.results).reduce((s,x)=>s+x.ms,0),pct=n?Math.round(done/n*100):0;
  status.textContent=A.completedAt?(IS_EN?'Pack complete':'Pacote concluído'):(IS_EN?`Parrot pack · attempt ${A.attempt}`:`Pacote Parrot · tentativa ${A.attempt}`);
  counter.textContent=`${done}/${n}`;
  fill.style.width=pct+'%';
  if(progress){progress.setAttribute('aria-valuenow',pct);progress.setAttribute('aria-valuetext',`${pct}%`)}
  if(work)work.hidden=Boolean(A.completedAt);
  if(result){
    result.hidden=!A.completedAt;
    if(A.completedAt&&copy)copy.textContent=`${correct}/${n} ${IS_EN?'correct':'acertos'} · ${Math.round(n?correct/n*100:0)}% · ${fmtMs(time)}`;
  }
}
function parrotExit(){
  Z.mode='new';
  show('problemas');
  zView('train');
  renderCats();
}
function trainingPackBest(pid){
  const rows=Z.wpHist.filter(x=>x.pid===pid);
  if(!rows.length)return null;
  return rows.reduce((best,x)=>x.score>best.score||(x.score===best.score&&x.timeMs<best.timeMs)?x:best,rows[0]);
}
function openTrainingPack(id){
  const pack=Z.wpList.find(x=>x.id===id);if(!pack)return;
  Z.wp=JSON.parse(JSON.stringify(pack));
  trainingPackSave();renderTrainingPack();renderTrainingPackList();renderHomeParrot();
  appFeedback(IS_EN?'Pack opened. Start it when you are ready.':'Pacote aberto. Comece quando estiver pronto.','ok');
}
function renderTrainingPackList(){
  const el=$('#zpack-list');if(!el)return;
  if(!Z.wpList.length){el.innerHTML='';return}
  const rows=Z.wpList.slice(0,12).map(pack=>{
    const done=Object.keys(pack.results||{}).length,n=pack.ids.length,correct=Object.values(pack.results||{}).filter(x=>x.ok).length,time=Object.values(pack.results||{}).reduce((s,x)=>s+x.ms,0);
    const status=pack.completedAt?(IS_EN?`Completed · ${correct}/${n} correct · ${fmtMs(time)}`:`Concluído · ${correct}/${n} acertos · ${fmtMs(time)}`):(done?(IS_EN?`In progress · ${done}/${n}`:`Em andamento · ${done}/${n}`):(IS_EN?'Created · ready to start':'Criado · pronto para começar'));
    const label=pack.config.theme==='report'?(IS_EN?'Exclusive report pack':'Pacote exclusivo do relatório'):`${pack.config.count} · ${wpLevelName(pack.config.level)} · ${wpThemeName(pack.config.theme)}`;
    return `<article class="zpack-list-card${Z.wp&&Z.wp.id===pack.id?' current':''}"><div class="zpack-list-icon"><img src="./icons/parrot.svg" alt="" aria-hidden="true"></div><div><b>${esc(label)}</b><span>${esc(status)} · ${fmtDT(pack.startedAt||pack.at||Date.now())}</span></div><button class="btn alt sm" onclick="openTrainingPack('${esc(pack.id)}')">${Z.wp&&Z.wp.id===pack.id?(IS_EN?'Current':'Atual'):(IS_EN?'Open':'Abrir')}</button></article>`;
  }).join('');
  el.innerHTML=`<div class="card"><h2>${IS_EN?'Created Parrot packs':'Pacotes Parrot criados'}</h2><p class="mut">${IS_EN?'Open a pack here to continue or repeat it.':'Abra um pacote aqui para continuar ou repetir.'}</p><div class="zpack-list">${rows}</div></div>`;
}
function renderTrainingPack(){
  const el=$('#zpack');if(!el)return;
  const A=Z.wp,done=A?Object.keys(A.results).length:0,n=A?.ids.length||0,correct=A?Object.values(A.results).filter(x=>x.ok).length:0;
  const time=A?Object.values(A.results).reduce((s,x)=>s+x.ms,0):0,best=A?trainingPackBest(A.id):null;
  const active=A?`<div class="zpack-progress">
      <div><b>${done}/${n}</b><span>problemas feitos</span></div>
      <div><b>${correct}</b><span>acertos</span></div>
      <div><b>${Math.round(done?correct/done*100:0)}%</b><span>score atual</span></div>
      <div><b>${fmtMs(time)}</b><span>tempo acumulado</span></div>
    </div>
    <p class="zpack-best">${esc(wpLevelName(A.config.level))} · ${esc(wpThemeName(A.config.theme))} · ${IS_EN?'attempt':'tentativa'} ${A.attempt}${best?` · ${IS_EN?'best':'melhor'}: ${best.score}% ${IS_EN?'in':'em'} ${fmtMs(best.timeMs)}`:''}</p>
    <div class="zpack-actions">${A.completedAt?`<button class="btn" onclick="trainingPackRepeat()">${IS_EN?'Repeat pack':'Repetir pacote'}</button>`:`<button class="btn" onclick="trainingPackStart()">${done?(IS_EN?'Continue pack':'Continuar pacote'):(IS_EN?'Start pack':'Começar pacote')}</button>`}</div>`:'';
  const parrotIcon=`<span class="parrot-mark" aria-hidden="true"><img src="./icons/parrot.svg" alt=""></span>`;
  el.innerHTML=`<div class="zpack"><div class="zpack-h"><div class="zpack-title">${parrotIcon}<div><h2>${IS_EN?'Parrot method':'Método Parrot'}</h2><p>${IS_EN?'Learn by repetition. Repeat the same pack and reduce your time.':'Aprenda por repetição. Repita o mesmo pacote e reduza seu tempo.'}</p></div></div><span class="tag">${A?(IS_EN?'Active pack':'Pacote ativo'):(IS_EN?'New pack':'Novo pacote')}</span></div>
    ${active}
    <details${A?'':' open'}><summary>${A?'Criar um pacote novo':'Escolher opções do pacote'}</summary>
      <div class="zpack-form">
        <label>${IS_EN?'Length':'Duração'}<select id="wp-count"><option value="25">${IS_EN?'25 · short':'25 · curto'}</option><option value="50">${IS_EN?'50 · medium':'50 · médio'}</option><option value="100">${IS_EN?'100 · long':'100 · longo'}</select></label>
        <label>${IS_EN?'Level':'Nível'}<select id="wp-level">${Object.keys(WP_LEVELS).map(k=>`<option value="${k}">${esc(wpLevelName(k))}</option>`).join('')}</select></label>
        <label>${IS_EN?'Theme':'Tema'}<select id="wp-theme">${Object.keys(WP_THEMES).map(k=>`<option value="${k}">${esc(wpThemeName(k))}</option>`).join('')}</select></label>
        <button class="btn" id="wp-create" onclick="trainingPackCreate()">${IS_EN?'Create pack':'Criar pacote'}</button>
      </div>
    </details>${Z.wpErr?`<p class="say bad" style="margin:10px 0 0">${esc(Z.wpErr)}</p>`:''}</div>`;
  parrotPageUpdate();
}
function trainingStatsHtml(){
  if(!Z.wpHist.length)return '';
  const best=Z.wpHist.reduce((b,x)=>x.score>b.score||(x.score===b.score&&x.timeMs<b.timeMs)?x:b,Z.wpHist[0]);
  const rows=Z.wpHist.slice(-8).reverse().map(x=>`<div class="pf-crit"><span class="res" style="background:${x.score>=80?'#6E9B3E':'#C0533F'};width:28px;height:28px;border-radius:8px;display:flex;align-items:center;justify-content:center;color:#fff;font-weight:800;flex:none">${x.score}</span><div><b>${x.count} ${IS_EN?'puzzles · attempt':'problemas · tentativa'} ${x.attempt}</b><br><span class="mut">${esc(wpLevelName(x.config.level))} · ${esc(wpThemeName(x.config.theme))} · ${fmtMs(x.timeMs)} · ${fmtDT(x.at)}</span></div></div>`).join('');
  return `<div class="card"><h2>${IS_EN?'Parrot training history':'Histórico do método Parrot'}</h2><div class="zk"><div><b>${Z.wpHist.length}</b><span class="mut">${IS_EN?'attempts':'tentativas'}</span></div><div><b>${best.score}%</b><span class="mut">${IS_EN?'best score':'melhor score'}</span></div><div><b>${fmtMs(best.timeMs)}</b><span class="mut">${IS_EN?'best time':'melhor tempo'}</span></div></div><div class="zpack-history">${rows}</div></div>`;
}

/* =====================================================================
   Pacote diário de problemas, calendário de desempenho e cartão para Stories
   ===================================================================== */
var RP_LAST=null;
const dayKey=(t=Date.now())=>{const d=new Date(t);return d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0')};
const DPOOL=['mateIn1','fork','pin','skewer','discoveredAttack','backRankMate','deflection','sacrifice','hangingPiece','mateIn2','endgame','middlegame','advantage','quietMove','attraction','trappedPiece'];
function dailyAngles(d){
  let k=[...d].reduce((a,c)=>(a*31+c.charCodeAt(0))>>>0,7);const out=[];
  while(out.length<5){k=(Math.imul(k,1103515245)+12345)>>>0;const a=DPOOL[(k>>>8)%DPOOL.length];if(!out.includes(a))out.push(a)}
  return out;
}
function localDailyPicks(date,count){
  const all=[...Z.db.values()].sort((a,b)=>a.id.localeCompare(b.id)),used=new Set(),picked=[],angles=dailyAngles(date);
  let seed=[...date].reduce((a,c)=>(a*31+c.charCodeAt(0))>>>0,7);
  const bands=[[0,1300],[1300,1800],[1800,2200],[2200,9999]];
  const choose=(rows,index)=>rows.length?rows[index%rows.length]:null;
  for(let i=0;i<count;i++){
    const [min,max]=bands[Math.min(bands.length-1,Math.floor(i*bands.length/count))];
    const tag=angles[i%angles.length],inBand=p=>p.r&&p.r>=min&&p.r<max,available=p=>!used.has(p.id);
    const variants=[
      all.filter(p=>available(p)&&inBand(p)&&(p.th||[]).includes(tag)&&p.st!=='solved'),
      all.filter(p=>available(p)&&inBand(p)&&(p.th||[]).includes(tag)),
      all.filter(p=>available(p)&&inBand(p)&&p.st!=='solved'),
      all.filter(p=>available(p)&&inBand(p)),
      all.filter(p=>available(p)&&(p.th||[]).includes(tag)&&p.st!=='solved'),
      all.filter(p=>available(p)&&(p.th||[]).includes(tag)),
      all.filter(p=>available(p)&&p.st!=='solved'),
      all.filter(available)
    ];
    const rows=variants.find(a=>a.length)||[];
    seed=(Math.imul(seed,1664525)+1013904223)>>>0;
    const puzzle=choose(rows,seed);
    if(puzzle){used.add(puzzle.id);picked.push(puzzle)}
  }
  return picked;
}
Z.pack=null;Z.dl=false;Z.dlMsg='';Z.dlErr='';Z.retried=new Set();Z.packRetry=false;
{const t=new Date();Z.cal={y:t.getFullYear(),m:t.getMonth(),sel:dayKey()}}
function packLoad(){try{const p=JSON.parse(profileGet('gb.pack'));Z.pack=p&&p.date===dayKey()&&Array.isArray(p.ids)?p:null}catch(e){Z.pack=null}}
function packSave(){try{profileSet('gb.pack',JSON.stringify(Z.pack))}catch(e){}}
const packHist=()=>{try{return JSON.parse(profileGet('gb.packhist'))||{}}catch(e){return {}}};
function packHistSave(){
  if(!Z.pack)return;const h=packHist(),v=Object.values(Z.pack.res);
  h[Z.pack.date]={n:Z.pack.ids.length,done:v.length,ok:v.filter(x=>x==='ok').length};
  try{profileSet('gb.packhist',JSON.stringify(h))}catch(e){}
}

/* monta um pacote diário local com dificuldade crescente e sem chamadas à API */
async function downloadDaily(){
  if(Z.dl)return;Z.dl=true;Z.dlErr='';renderDaily();
  appFeedback(IS_EN?'Preparing daily pack…':'Preparando pacote do dia…','busy');
  try{
    await loadPuzzleCatalog();
    const d=dayKey(),pick=localDailyPicks(d,10);
    if(pick.length<5)throw new Error('The offline catalog has too few puzzles for a daily pack.');
    Z.pack={date:d,ids:pick.map(p=>p.id),res:{}};Z.retried=new Set();Z.packRetry=false;packSave();packHistSave();
    appFeedback(IS_EN?'Daily pack ready.':'Pacote do dia pronto.','ok');
  }catch(error){console.error('Could not prepare the offline daily pack.',error);Z.dlErr='Não foi possível preparar o pacote local. Verifique a conexão e tente novamente.';appFeedback(Z.dlErr,'bad')}
  Z.dl=false;Z.dlMsg='';renderDaily();
}
function packStart(retry){Z.mode='pack';Z.packRetry=!!retry;zView('train');nextZ()}
function packNote(pz,ok){
  const P0=Z.pack;if(!P0||!pz||!P0.ids.includes(pz.id)||P0.res[pz.id])return;
  P0.res[pz.id]=ok?'ok':'fail';packSave();packHistSave();renderDaily();
}
async function packNext(){
  await Z.ready;const P0=Z.pack;
  if(!P0){Z.mode='new';return}
  if(PZ&&P0.ids.includes(PZ.id)&&!P0.res[PZ.id])packNote(PZ,false);
  let q=P0.ids.filter(id=>!P0.res[id]);
  if(!q.length&&Z.packRetry)q=P0.ids.filter(id=>P0.res[id]==='fail'&&!Z.retried.has(id));
  if(!q.length){Z.mode='new';Z.packRetry=false;renderDaily();renderBar();say('Pacote concluído! Veja o resultado no cartão acima.','ok');return}
  const id=q[0],p=Z.db.get(id);
  if(!p){P0.res[id]='fail';packSave();return packNext()}
  if(Z.packRetry)Z.retried.add(id);
  setPuzzle({...p,t:'Pacote do dia · '+(P0.ids.indexOf(id)+1)+'/'+P0.ids.length},true);renderDaily();
}
function calDays(){const m=new Map();Z.log.forEach(e=>{const k=dayKey(e.t),o=m.get(k)||{ok:0,bad:0};e.ok?o.ok++:o.bad++;m.set(k,o)});return m}
function calStreak(){const m=calDays();let s=0,d=new Date();if(!m.has(dayKey(d.getTime())))d.setDate(d.getDate()-1);while(m.has(dayKey(d.getTime()))){s++;d.setDate(d.getDate()-1)}return s}
function renderDaily(){
  const el=$('#zdaily');if(!el)return;
  const P0=Z.pack,st=calStreak();
  let cta,sub='10 problemas · dificuldade crescente',nxt=null,done=0,ok=0,n=10;
  if(P0){n=P0.ids.length;done=Object.keys(P0.res).length;ok=Object.values(P0.res).filter(x=>x==='ok').length;nxt=P0.ids.find(id=>!P0.res[id])}
  if(Z.dl){sub=Z.dlMsg||'Preparando pacote…';cta='<button class="btn gold" disabled>…</button>'}
  else if(!P0)cta='<button class="btn gold" onclick="downloadDaily()">Preparar pacote do dia</button>';
  else if(done<n)cta=`<button class="btn gold" onclick="packStart()">${done?'Continuar ('+done+'/'+n+')':'Começar'}</button>`;
  else{sub='Concluído: '+ok+'/'+n+' acertos';cta=ok<n&&!Z.retried.size?'<button class="btn gold" onclick="packStart(1)">Rever erros</button>':'<button class="btn gold" onclick="zView(\'stats\')">Ver calendário</button>'}
  const dots=(P0?P0.ids:Array(10).fill('')).map(id=>`<i class="zd-d ${P0&&P0.res[id]==='ok'?'ok':P0&&P0.res[id]==='fail'?'fail':id&&id===nxt?'cur':''}"></i>`).join('');
  el.innerHTML=`<div class="zdaily"><span class="zd-wm" aria-hidden="true">♞</span><div class="zd-main"><div class="zd-t">Pacote do dia</div><div class="zd-s">${esc(sub)}${st?` · 🔥 ${st} ${st===1?'dia':'dias'}`:''}</div><div class="zd-dots" aria-label="${done} de ${n}">${dots}</div></div><div class="zd-cta">${cta}<button class="zd-lnk" onclick="zView('stats')">Calendário ›</button></div></div>${Z.dlErr?`<p class="say bad" style="margin:6px 0 0" role="status">${esc(Z.dlErr)}</p>`:''}`;
}
function renderBar(){renderBar0();renderDaily()}
function calGo(d){const c=Z.cal;c.m+=d;if(c.m<0){c.m=11;c.y--}if(c.m>11){c.m=0;c.y++}renderStats()}
function calPick(k){Z.cal.sel=k;renderStats()}
function calToday(){const t=new Date();Z.cal={y:t.getFullYear(),m:t.getMonth(),sel:dayKey()};renderStats()}
function calHtml(){
  const c=Z.cal,y=c.y,m=c.m,nd=new Date(y,m+1,0).getDate(),off=(new Date(y,m,1).getDay()+6)%7,by=calDays(),hist=packHist(),today=dayKey();
  const wd=[...Array(7)].map((_,i)=>new Date(2024,0,1+i).toLocaleDateString(LOC,{weekday:'short'}).replace('.','').slice(0,3));
  let cells='',act=0;for(let i=0;i<off;i++)cells+='<i class="zcal-e"></i>';
  for(let d=1;d<=nd;d++){
    const k=y+'-'+String(m+1).padStart(2,'0')+'-'+String(d).padStart(2,'0'),a=by.get(k),h=hist[k];let st='';
    if(a){act++;const t=a.ok+a.bad,r=a.ok/t,col=r>=.8?'#4F6B3A':r>=.6?'#6E9B3E':r>=.4?'#E3B21E':'#C0533F';st=`background:${col}${t>=6?'':t>=3?'D0':'99'};color:${r>=.4&&r<.6?'#2A1B12':'#fff'}`}
    cells+=`<button type="button" class="zcal-d${k===today?' today':''}${k===c.sel?' sel':''}" style="${st}" data-d="${k}" onclick="calPick(this.dataset.d)" aria-label="${d}: ${a?a.ok+' acertos, '+a.bad+' erros':'sem problemas'}">${d}${h&&h.done>=h.n&&h.n?'<s>★</s>':''}</button>`;
  }
  let best=0,run=0,prev=null;[...by.keys()].sort().forEach(k=>{const t=new Date(k+'T00:00').getTime();run=prev!==null&&Math.round((t-prev)/864e5)===1?run+1:1;prev=t;best=Math.max(best,run)});
  const sd=c.sel,sa=by.get(sd),sh=hist[sd],dl=new Date(sd+'T00:00').toLocaleDateString(LOC,{weekday:'long',day:'numeric',month:'long'});
  const mt=new Date(y,m,1).toLocaleDateString(LOC,{month:'long',year:'numeric'}),title=mt.charAt(0).toUpperCase()+mt.slice(1);
  const det=`<b>${esc(dl)}</b><br>${sa?`${sa.ok+sa.bad} problemas · ${sa.ok} acertos · ${sa.bad} erros (${Math.round(sa.ok/(sa.ok+sa.bad)*100)}%)`:'Nenhum problema neste dia.'}${sh&&sh.n?`<br>Pacote do dia: ${sh.ok}/${sh.n} acertos${sh.done<sh.n?' (em andamento)':''}`:''}`;
  return `<div class="card" id="zcal"><div class="zcal-h"><h2>Calendário</h2><div class="zcal-nav"><button class="btn alt sm" onclick="calGo(-1)" aria-label="Mês anterior">‹</button><b>${esc(title)}</b><button class="btn alt sm" onclick="calGo(1)" aria-label="Próximo mês">›</button></div></div>
    <div class="zcal-k"><div><b>${calStreak()}</b><small>dias seguidos</small></div><div><b>${best}</b><small>melhor sequência</small></div><div><b>${act}</b><small>dias ativos no mês</small></div></div>
    <div class="zcal-g">${wd.map(x=>`<span class="zcal-w">${x}</span>`).join('')}${cells}</div>
    <div class="zcal-leg"><span><i style="background:#C0533F"></i>&lt; 40%</span><span><i style="background:#E3B21E"></i>40–59%</span><span><i style="background:#6E9B3E"></i>60–79%</span><span><i style="background:#4F6B3A"></i>80%+</span><span>★ pacote completo</span><button class="btn alt sm" onclick="calToday()">Hoje</button></div>
    <div class="zcal-det">${det}</div></div>`;
}
function renderStats(){renderStats0();const el=$('#zv-stats');if(el&&Z.log.length)el.insertAdjacentHTML('afterbegin',calHtml())}

/* ---------- cartão para Stories (1080 × 1920) ---------- */
const RP_TAG={Q:['Converto vantagem e fecho o jogo.','I convert advantages and close out games.'],N:['Partidas curtas, golpes certeiros.','Short games, sharp strikes.'],R:['Resisto até o último lance.','I hold on until the last move.'],B:['Plano e cálculo, lado a lado.','Plan and calculation, side by side.'],P:['Em ascensão: cada partida conta.','On the rise: every game counts.']};
function rpRR(c,x,y,w,h,r){c.beginPath();c.moveTo(x+r,y);c.arcTo(x+w,y,x+w,y+h,r);c.arcTo(x+w,y+h,x,y+h,r);c.arcTo(x,y+h,x,y,r);c.arcTo(x,y,x+w,y,r);c.closePath()}
function rpWrap(c,t,x,y,mw,lh){const ws=t.split(' ');let l='',yy=y;for(const w of ws){const s=l?l+' '+w:w;if(c.measureText(s).width>mw&&l){c.fillText(l,x,yy);l=w;yy+=lh}else l=s}c.fillText(l,x,yy);return yy}
function rpStoryDraw(c,D,img){
  const W=1080,H=1920,SER='"Young Serif", Georgia, serif',SAN='Figtree, system-ui, sans-serif',T=(p,e)=>IS_EN?e:p,ls=v=>{if('letterSpacing' in c)c.letterSpacing=v};
  const fit=(txt,px,font,mw)=>{c.font='400 '+px+'px '+font;while(c.measureText(txt).width>mw&&px>36){px-=4;c.font='400 '+px+'px '+font}};
  c.save();
  let g=c.createLinearGradient(0,0,0,H);g.addColorStop(0,'#2A1B12');g.addColorStop(.5,'#3A2519');g.addColorStop(1,'#241710');c.fillStyle=g;c.fillRect(0,0,W,H);
  c.fillStyle='rgba(255,255,255,.03)';for(let r=0;r<22;r++)for(let q=0;q<12;q++)if((r+q)%2===0)c.fillRect(q*90,r*90,90,90);
  g=c.createRadialGradient(540,520,40,540,520,640);g.addColorStop(0,'rgba(224,164,58,.4)');g.addColorStop(1,'rgba(224,164,58,0)');c.fillStyle=g;c.fillRect(0,0,W,1150);
  let s=0;for(const ch of D.name)s=(s*31+ch.charCodeAt(0))>>>0;
  const rnd=()=>{s=(s+0x6D2B79F5)>>>0;let t=Math.imul(s^s>>>15,1|s);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296},cols=['#E0A43A','#6E9B3E','#C0533F','#3F7CAC','#F3E9D6'];
  for(let i=0;i<46;i++){const x=rnd()*W,y=rnd()*H,rot=rnd()*6.28;if(x>120&&x<960&&y>780&&y<1700)continue;c.save();c.translate(x,y);c.rotate(rot);c.globalAlpha=.6;c.fillStyle=cols[i%5];c.fillRect(-9,-16,18,32);c.restore()}
  c.textAlign='center';c.fillStyle='#F3E9D6';c.font='400 58px '+SER;c.fillText('♞  GAMBITO',540,230);
  c.fillStyle='#E0A43A';c.font='700 26px '+SAN;ls('8px');c.fillText(T('RELATÓRIO DO JOGADOR','PLAYER REPORT'),540,282);ls('0px');
  c.save();c.shadowColor='rgba(0,0,0,.5)';c.shadowBlur=50;c.shadowOffsetY=24;
  let hg=c.createLinearGradient(0,340,0,710);hg.addColorStop(0,D.col);hg.addColorStop(1,'#2A1B12');c.fillStyle=hg;rpRR(c,355,340,370,370,84);c.fill();c.restore();
  c.lineWidth=8;c.strokeStyle='#E0A43A';rpRR(c,355,340,370,370,84);c.stroke();
  if(img)c.drawImage(img,385,370,310,310);
  fit(D.name,80,SER,900);c.fillStyle='#F3E9D6';c.fillText(D.name,540,818);
  c.fillStyle='rgba(243,233,214,.72)';c.font='500 34px '+SAN;c.fillText(D.pl+' · '+D.sp+' · '+D.N+' '+T('partidas','games'),540,868);
  c.fillStyle='#E0A43A';c.font='700 26px '+SAN;ls('8px');c.fillText(T('ARQUÉTIPO','ARCHETYPE'),540,950);ls('0px');
  fit(D.an,76,SER,940);c.fillStyle='#F3E9D6';c.fillText(D.an,540,1030);
  c.fillStyle='rgba(243,233,214,.85)';c.font='italic 500 38px '+SAN;rpWrap(c,T(RP_TAG[D.key][0],RP_TAG[D.key][1]),540,1096,860,50);
  c.lineCap='round';c.lineWidth=34;c.strokeStyle='rgba(255,255,255,.12)';c.beginPath();c.arc(290,1350,130,0,Math.PI*2);c.stroke();
  c.strokeStyle='#E0A43A';c.beginPath();c.arc(290,1350,130,-Math.PI/2,-Math.PI/2+D.gi/100*Math.PI*2);c.stroke();
  c.fillStyle='#fff';c.font='400 110px '+SER;c.fillText(String(D.gi),290,1390);
  c.textAlign='left';c.fillStyle='#E0A43A';c.font='700 28px '+SAN;ls('6px');c.fillText(T('ÍNDICE GAMBITO','GAMBITO INDEX'),480,1308);ls('0px');
  c.fillStyle='#F3E9D6';fit(D.tier,84,SER,520);c.fillText(D.tier,480,1392);
  c.fillStyle='rgba(243,233,214,.7)';c.font='500 34px '+SAN;c.fillText(D.gi+T(' de 100',' out of 100'),480,1440);
  const tiles=[[D.sc+'%',T('PONTUAÇÃO','SCORE')],D.dR!=null?[(D.dR>0?'+':'')+D.dR,'RATING']:[String(D.N),T('PARTIDAS','GAMES')],[String(D.bw),T('MELHOR SEQ.','BEST STREAK')]];
  tiles.forEach((t,i)=>{const x=60+i*330;c.fillStyle='rgba(255,255,255,.08)';rpRR(c,x,1520,300,150,30);c.fill();c.lineWidth=2;c.strokeStyle='rgba(255,255,255,.16)';c.stroke();
    c.textAlign='center';c.fillStyle='#F3E9D6';fit(t[0],70,SER,250);c.fillText(t[0],x+150,1595);c.fillStyle='#E0A43A';c.font='700 22px '+SAN;ls('4px');c.fillText(t[1],x+150,1642);ls('0px')});
  c.restore();
}
function rpPieceImg(key){
  return new Promise(res=>{
    const e=document.createElement('i');e.className='p-w'+key;e.style.cssText='position:absolute;left:-999px;top:0;width:10px;height:10px';document.body.appendChild(e);
    const m=/url\(["']?([^"')]+)["']?\)/.exec(getComputedStyle(e).backgroundImage||'');e.remove();
    if(!m)return res(null);const im=new Image(512,512);im.onload=()=>res(im);im.onerror=()=>res(null);im.src=m[1];
  });
}
async function rpStoryInit(){
  const cv=$('#rp-story');if(!cv||!RP_LAST)return;
  try{await Promise.race([document.fonts.load('64px "Young Serif"'),sleep(1200)])}catch(e){}
  const img=await rpPieceImg(RP_LAST.key);
  try{rpStoryDraw(cv.getContext('2d'),RP_LAST,img)}catch(e){}
}
const rpStoryBlob=()=>new Promise(r=>{const cv=$('#rp-story');cv.toBlob(r,'image/png')});
function rpStoryDownload(b){const u=URL.createObjectURL(b),a=document.createElement('a');a.href=u;a.download='gambito-story.png';document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(u),4000)}
async function rpStorySave(){const b=await rpStoryBlob();if(b)rpStoryDownload(b)}
async function rpStoryShare(){
  const b=await rpStoryBlob();if(!b)return;
  const f=new File([b],'gambito-story.png',{type:'image/png'});
  if(navigator.canShare&&navigator.canShare({files:[f]})){try{await navigator.share({files:[f],title:'Gambito'});return}catch(e){if(e&&e.name==='AbortError')return}}
  rpStoryDownload(b);
}

/* =====================================================================
   INGLÊS: dados (categorias, níveis, etc.), dicionário exato e regras de frases
   ===================================================================== */
if(IS_EN){
  Object.assign(THN,{mate:"Mate (any)",mateIn1:"Mate in 1",mateIn2:"Mate in 2",mateIn3:"Mate in 3",mateIn4:"Mate in 4",mateIn5:"Mate in 5 or more",backRankMate:"Back-rank mate",smotheredMate:"Smothered mate",anastasiaMate:"Anastasia’s mate",arabianMate:"Arabian mate",bodenMate:"Boden’s mate",doubleBishopMate:"Double bishop mate",dovetailMate:"Dovetail mate",hookMate:"Hook mate",fork:"Fork",pin:"Pin",skewer:"Skewer",discoveredAttack:"Discovered attack",doubleCheck:"Double check",xRayAttack:"X-ray attack",attraction:"Attraction",deflection:"Deflection",interference:"Interference",clearance:"Clearance",intermezzo:"Intermezzo",quietMove:"Quiet move",zugzwang:"Zugzwang",sacrifice:"Sacrifice",hangingPiece:"Hanging piece",trappedPiece:"Trapped piece",capturingDefender:"Capturing the defender",defensiveMove:"Defensive move",endgame:"Endgame (general)",pawnEndgame:"Pawn endgame",rookEndgame:"Rook endgame",bishopEndgame:"Bishop endgame",knightEndgame:"Knight endgame",queenEndgame:"Queen endgame",queenRookEndgame:"Queen and rook endgame",opening:"Opening",middlegame:"Middlegame",advancedPawn:"Advanced pawn",promotion:"Promotion",underPromotion:"Underpromotion",enPassant:"En passant",castling:"Castling",kingsideAttack:"Kingside attack",queensideAttack:"Queenside attack",exposedKing:"Exposed king",attackingF2F7:"Attacking f2/f7",oneMove:"One move",short:"Short (2 moves)",long:"Long (3 moves)",veryLong:"Very long (4+)",crushing:"Crushing advantage",advantage:"Get an advantage",equality:"Equalize",mix:"Mixed"});
  const GN=[["Checkmates","Deliver mate in the right number of moves and learn the classic patterns."],["Tactical motifs","The strikes that win material in the middlegame."],["Endgames","Convert or save positions with few pieces."],["Game phases","Typical puzzles from each stage of the game."],["Pawns and special moves","Promotions, en passant, castling and advanced pawns."],["King attack","Direct attack on the opponent’s king."],["Length and goal","Choose by the puzzle length or by what it asks for."]];
  GROUPS.forEach((g,i)=>{if(GN[i]){g.n=GN[i][0];g.d=GN[i][1]}});
  DIFF.any[0]="Any level";DIFF.easy[0]="Easy (up to 1300)";DIFF.mid[0]="Medium (1300–1800)";DIFF.hard[0]="Hard (1800–2200)";DIFF.vhard[0]="Very hard (2200+)";
  Object.assign(TERM,{mate:"Checkmate",resign:"Resignation",time:"Time",draw:"Draw",other:"Other"});
  Object.assign(SPN,{rapid:"Rapid",classical:"Classical",daily:"Daily"});
  Object.assign(PHN,{o:"Opening",m:"Middlegame",e:"Endgame"});
  Object.assign(RL,{W:"W",D:"D",L:"L"});
  const CE={brilliant:["Brilliant","is a brilliant move"],great:["Great","is a great move"],best:["Best","is the best move"],excellent:["Excellent","is an excellent move"],good:["Good","is a good move"],book:["Book","is a book move (opening theory)"],inacc:["Inaccuracy","is an inaccuracy"],mistake:["Mistake","is a mistake"],blunder:["Blunder","is a blunder"]};
  Object.keys(CE).forEach(k=>{CL[k].n=CE[k][0];CL[k].t=CE[k][1]});
  Object.assign(RP_ARCH.Q,{n:"The Dominant Queen",t:"You convert advantages and set the pace of the game."});
  Object.assign(RP_ARCH.N,{n:"The Tactical Knight",t:"Fast, direct play full of strikes: the game is decided early."});
  Object.assign(RP_ARCH.R,{n:"The Persistent Rook",t:"You resist, lengthen the game and win by attrition."});
  Object.assign(RP_ARCH.B,{n:"The Strategic Bishop",t:"A balance of planning and calculation, with medium-length games."});
  Object.assign(RP_ARCH.P,{n:"The Rising Pawn",t:"A base under construction: every adjustment here earns a lot of rating."});
  Object.assign(TR,{
"Seu laboratório de xadrez":"Your chess laboratory","Transforme suas partidas em progresso.":"Turn your games into progress.","Exemplo de partida analisada":"Sample analyzed game",
"5 ferramentas":"5 tools","Relatório exclusivo":"Exclusive report","Um diagnóstico visual do seu jogo, com arquétipo, pontos fortes, padrões de erro e plano de treino personalizado.":"A visual diagnosis of your game, with archetype, strengths, error patterns and a personalized training plan.","Conhecer o relatório →":"Explore the report →",
"Aprenda por repetição":"Learn by repetition","Pacotes de 25, 50 ou 100 exercícios":"Packs of 25, 50 or 100 puzzles","Nível e tema escolhidos por você":"Level and theme chosen by you","Pacotes exclusivos de 50 exercícios baseados no seu relatório":"Exclusive 50-puzzle packs based on your report","Criar meu pacote Parrot":"Create my Parrot pack","exercícios exclusivos":"exclusive puzzles","↓ tempo":"↓ time",
"Por que usar o Gambito":"Why use Gambito","Mais ferramentas, sem complicação.":"More tools, without complications.","Gratuito para começar":"Free to start","Use os recursos locais sem pagar para acessar o treino básico.":"Use local features without paying for basic training.","Roda direto na máquina":"Runs directly on your machine","O Stockfish analisa no seu navegador. Seus dados não precisam ir para um servidor.":"Stockfish analyzes in your browser. Your data does not need to go to a server.","Conta opcional para salvar":"Optional account to save","Conecte uma conta Gambito para sincronizar progresso e continuar em outros dispositivos.":"Connect a Gambito account to sync progress and continue on other devices.","Mais de 13 mil problemas":"Over 13,000 puzzles","Exercícios da base aberta do Lichess, distribuídos offline com o app.":"Puzzles from Lichess’s open database, distributed offline with the app.","Relatório feito para você":"A report made for you","O diagnóstico usa suas partidas e transforma padrões em um plano de treino.":"The diagnosis uses your games and turns patterns into a training plan.","Progressão mensurável":"Measurable progress","Score, tempo, tentativas e histórico mostram se você está realmente evoluindo.":"Score, time, attempts and history show whether you are truly improving.",
"Relatório exclusivo Gambito":"Exclusive Gambito report","Seu jogo explicado em uma página.":"Your game explained on one page.","O relatório combina estatísticas, arquétipo, fase mais fraca, padrões de abertura e posições críticas. Depois, transforma a análise em um pacote Parrot exclusivo de 50 exercícios.":"The report combines statistics, archetype, weakest phase, opening patterns and critical positions. It then turns the analysis into an exclusive 50-puzzle Parrot pack.","Arquétipo e pontos fortes":"Archetype and strengths","Padrões de erro e posições críticas":"Error patterns and critical positions","Plano de treino personalizado":"Personalized training plan","Pacote Parrot exclusivo de 50 exercícios":"Exclusive 50-puzzle Parrot pack","Gerar meu relatório":"Generate my report",
"Pacote Parrot exclusivo":"Exclusive Parrot pack","Transforme os temas deste relatório em um pacote de 50 exercícios e repita para reduzir seu tempo.":"Turn this report’s themes into a 50-puzzle pack and repeat it to reduce your time.","Criar pacote de 50 exercícios":"Create 50-puzzle pack",
"Pacote criado":"Pack created","Seu pacote Parrot exclusivo está pronto.":"Your exclusive Parrot pack is ready.","Você pode encontrá-lo depois na aba":"You can find it later in the","Problemas":"Puzzles","na lista de pacotes Parrot.":"in the Parrot pack list.","Ver na aba de Problemas":"View in the Puzzles tab","Continuar no relatório":"Continue in the report",
"Pacotes Parrot criados":"Created Parrot packs","Abra um pacote aqui para continuar ou repetir.":"Open a pack here to continue or repeat it.","Abrir":"Open","Atual":"Current","Criado · pronto para começar":"Created · ready to start","Em andamento":"In progress","Concluído":"Completed",
"Relatórios criados":"Saved reports","Compare seus relatórios recentes e acompanhe a evolução do seu jogo.":"Compare your recent reports and track your game’s evolution.","Comparar":"Compare","Comparar com o relatório mais recente":"Compare with the latest report","Índice Gambito":"Gambito Index","Pontuação":"Score","Rating":"Rating",
"Criando seu pacote exclusivo Parrot de 50 exercícios…":"Creating your exclusive 50-puzzle Parrot pack…","Pacote exclusivo de 50 exercícios pronto.":"Exclusive 50-puzzle pack ready.","Não foi possível criar o pacote do relatório. Tente outro relatório.":"Could not create the report pack. Try another report.",
"O Gambito reúne análise com Stockfish, problemas táticos, treino de aberturas e estatísticas pessoais em um só lugar. Seus dados ficam no navegador e você decide quando sincronizar.":"Gambito brings Stockfish analysis, tactical puzzles, opening training and personal statistics together in one place. Your data stays in your browser and you decide when to sync.",
"Conectar Lichess ou chess.com":"Connect Lichess or chess.com","Explorar o app":"Explore the app","Sem senha":"No password","Dados locais":"Local data","Análise privada":"Private analysis",
"Conectar depois e explorar localmente":"Connect later and explore locally","Seguro:":"Safe:","o Gambito pede apenas o nome de usuário, nunca sua senha.":"Gambito only asks for your username, never your password.","As partidas públicas são importadas e ficam armazenadas neste navegador.":"Public games are imported and stored in this browser.","Você pode remover a conta ou exportar um backup a qualquer momento.":"You can remove the account or export a backup at any time.",
"Exploração local ativada. Você pode conectar depois no Perfil.":"Local exploration enabled. You can connect later from Profile.",
"Jogar contra o motor":"Play against the engine","Jogue contra o motor":"Play against the engine","Partida normal":"Normal game","Partida livre":"Open game","Sua vez. Jogue esta abertura contra o motor.":"Your turn. Play this opening against the engine.","O motor está pensando…":"The engine is thinking…","Sua vez.":"Your turn.","O motor não conseguiu jogar. Tente novamente.":"The engine could not move. Try again.","Partida concluída.":"Game complete.","Nova partida":"New game","Reiniciar":"Restart","Voltar ao treino de aberturas":"Back to opening training","Abertura":"Opening","Nível do bot":"Bot level","Começar partida":"Start game","Iniciante":"Beginner","Intermediário":"Intermediate","Avançado":"Advanced","Sem abertura específica (partida normal)":"No specific opening (normal game)","Família peão da dama":"Queen-pawn family","Gambito da Dama Recusado":"Queen's Gambit Declined","Gambito da Dama Aceito":"Queen's Gambit Accepted","Sistema Londres":"London System","Abertura Italiana":"Italian Game","Siciliana / Najdorf":"Sicilian / Najdorf","Defesa Francesa":"French Defense","Caro-Kann":"Caro-Kann","Defesas indianas":"Indian defenses","Abertura Inglesa":"English Opening","Ataques com peão do rei":"King's pawn attacks",
"Treino de aberturas":"Opening training","Escolha como treinar":"Choose how to train","Escolha um modo específico. Você será levado para a página certa.":"Choose a focused mode. You will be taken to the right page.","Aprender uma abertura":"Learn an opening","Veja a linha, jogue os lances e entenda o plano.":"See the line, play the moves and understand the plan.","Jogo da memória":"Memory game","Lembre a linha sem ver os lances indicados.":"Recall the line without seeing the moves.","Quiz de aberturas":"Opening quiz","Observe a posição e descubra qual abertura é.":"Look at the position and identify the opening.",
"Partida atual":"Current game","lances do motor":"engine moves","Mostrar feedback do motor":"Show engine feedback","Escolha seu treino":"Choose your training","Selecione uma abertura e o nível do bot. O tabuleiro está pronto.":"Select an opening and a bot level. The board is ready to play.","Voltar ao treino":"Back to training",
"Feedback do motor ativado.":"Engine feedback is on.","Feedback do motor desativado.":"Engine feedback is off.",
"Filtre por categoria":"Filter by category","Role para ver mais":"Swipe to see more",
"Criar conta Gambito":"Create Gambito account",
"Exemplo de análise":"Analysis example","Veja o lance decisivo":"See the decisive move","O motor explica onde a vantagem mudou.":"The engine explains where the advantage changed.",
"4 ferramentas":"4 tools","Uma rotina completa":"A complete routine","100% local":"100% local","Você controla seus dados":"You control your data","Sem cadastro":"No sign-up","Comece com seu usuário":"Start with your username",
"O que você encontra":"What you’ll find","Uma plataforma para entender o seu xadrez.":"A platform to understand your chess.","Não é só um painel de números. Cada recurso aponta para uma ação concreta de treino.":"It is not only a numbers dashboard. Every feature points to a concrete training action.",
"Análise de partidas":"Game analysis","Revise lance a lance, encontre erros recorrentes e veja a melhor continuação sugerida pelo Stockfish.":"Review move by move, find recurring mistakes and see the best continuation suggested by Stockfish.","Ver análise →":"See analysis →",
"Problemas táticos":"Tactical puzzles","Treine categorias, níveis e temas com um catálogo offline pronto para uso.":"Train categories, levels and themes with an offline catalog ready to use.","Treinar táticas →":"Train tactics →",
"Aberturas de memória":"Opening memory","Aprenda linhas, jogue de memória e reveja os lances que ainda não estão fixados.":"Learn lines, play from memory and review moves that are not yet fixed.","Treinar aberturas →":"Train openings →",
"Estatísticas pessoais":"Personal statistics","Veja evolução, pontos fortes, padrões de erro e um plano de treino baseado no seu jogo.":"See progress, strengths, error patterns and a training plan based on your game.","Ver meu painel →":"See my dashboard →",
"Como começar":"How to start","Do primeiro acesso ao treino em três passos.":"From first access to training in three steps.",
"Conecte seu usuário":"Connect your username","Informe o nome do Lichess ou chess.com. O Gambito não pede senha.":"Enter your Lichess or chess.com username. Gambito never asks for your password.",
"Importe suas partidas":"Import your games","O app salva as partidas recentes neste navegador e mostra seu desempenho.":"The app saves recent games in this browser and shows your performance.",
"Analise e treine":"Analyze and train","Escolha uma partida, rode o Stockfish e siga as recomendações de treino.":"Pick a game, run Stockfish and follow the training recommendations.",
"Exemplos reais de uso":"Real examples","Escolha uma rotina conforme o que você quer melhorar.":"Choose a routine based on what you want to improve.",
"Perdeu uma partida por tempo?":"Lost a game on time?","Veja o saldo recente, identifique a fase mais fraca e revise a partida com o motor.":"Check recent results, identify your weakest phase and review the game with the engine.",
"Repete o mesmo erro?":"Repeating the same mistake?","O relatório aponta padrões nas aberturas e sugere temas táticos para reforçar.":"The report finds opening patterns and suggests tactical themes to reinforce.",
"Quer calcular mais rápido?":"Want to calculate faster?","Crie um pacote Parrot, repita o mesmo conjunto e acompanhe a queda do tempo.":"Create a Parrot pack, repeat the same set and track your time dropping.",
"Comece agora":"Start now","Seu próximo avanço começa com uma partida.":"Your next improvement starts with a game.","Conecte uma conta para desbloquear todas as ferramentas do Gambito.":"Connect an account to unlock every Gambito tool.","Conectar conta":"Connect account","Entrar no app":"Enter the app",
"Navegação principal":"Main navigation","Tabuleiro de exemplo":"Sample board","Quantidade de partidas na primeira importação":"Number of games on the first import","Ritmo do relatório":"Report time control","Quantidade de partidas":"Number of games","Ritmo":"Time control","Período":"Period","Critério":"Criterion","Resultado":"Result","Ritmo do gráfico":"Chart time control","Jogadores seguidos":"Followed players","Buscar adversário ou abertura":"Search opponent or opening","Início da partida":"Start of game","Lance anterior":"Previous move","Próximo lance":"Next move","Fim da partida":"End of game","Gráfico de vantagem da partida":"Game advantage chart","Profundidade da análise":"Analysis depth","PGN da partida":"Game PGN","Seções de problemas":"Puzzle sections","Relatório do jogador":"Player report","Seções do relatório":"Report sections","Linha da abertura":"Opening line","Modo de treino":"Training mode","Modo":"Mode","Lado":"Side","Precisão partida a partida":"Accuracy game by game","Escala de −10 a +10 peões":"Scale from −10 to +10 pawns","Rating médio dos problemas resolvidos":"Average rating of solved puzzles","Treinar esta categoria":"Train this category","Ver as partidas desta abertura":"See the games with this opening","Mais fortes (+50 ou mais)":"Stronger (+50 or more)","Mais fracos (−50 ou menos)":"Weaker (−50 or less)","Precisão":"Accuracy","Equilibrada":"Balanced","Rápida":"Fast","Profunda":"Deep",
"Vitórias":"Wins","Empates":"Draws","Derrotas":"Losses","Desistência":"Resignation","Tempo":"Time","Empate":"Draw","Xeque-mate":"Checkmate","Outros":"Other",
"Analisar pendentes":"Analyze pending","Pelo motor":"By engine","Pelo resultado":"By result","✓ Analisadas":"✓ Analyzed","Pendentes":"Pending","Todas":"All","Sugestões:":"Suggestions:","Anônimo":"Anonymous",
"Siga um GM (ou qualquer jogador) do Lichess ou do chess.com e veja as últimas partidas dele num toque. Só dados públicos; a lista fica salva neste navegador.":"Follow a GM (or any player) on Lichess or chess.com and see their latest games in one tap. Public data only; the list is saved in this browser.",
"Digite o usuário de um jogador acima, ou toque numa sugestão, para começar a segui-lo.":"Type a player’s username above, or tap a suggestion, to start following them.",
"Escolher partida para analisar":"Pick a game to analyze","Prefere outra fonte? Cole um PGN mais abaixo ou abra uma partida de um jogador na aba Seguindo.":"Prefer another source? Paste a PGN below or open a player’s game from the Following tab.",
"Conecte uma conta de xadrez para escolher partidas do seu histórico.":"Connect a chess account to pick games from your history.","Nenhuma partida salva ainda. Sincronize no perfil.":"No games saved yet. Sync in your profile.",
"Arraste uma peça (ou clique na peça e no destino) para testar uma variação. Cada lance é avaliado na hora. A barra de avaliação vai de −10 a +10 peões.":"Drag a piece (or click the piece and its destination) to try a variation. Every move is evaluated instantly. The evaluation bar goes from −10 to +10 pawns.",
"Posição inicial":"Starting position","Início da variação":"Start of variation","Duque de Brunswick e Conde Isouard":"Duke of Brunswick and Count Isouard","Carregue uma partida para começar":"Load a game to get started","Carregue uma partida primeiro.":"Load a game first.",
"Exemplo: Paul Morphy × Duque de Brunswick":"Sample: Paul Morphy vs Duke of Brunswick",
"Escolha uma partida do seu histórico acima, cole um PGN ou carregue o exemplo identificado. O Stockfish só será carregado quando a análise precisar dele.":"Choose a game from your history above, paste a PGN, or load the clearly labeled sample. Stockfish loads only when analysis needs it.",
"Nenhuma partida carregada. Escolha uma do histórico, cole um PGN ou use o botão da partida de exemplo.":"No game loaded. Choose one from your history, paste a PGN, or use the sample game button.",
"Arraste uma peça ou use o teclado: navegue pelas casas com as setas e selecione com Enter ou Espaço. Cada lance é avaliado na hora. A barra vai de −10 a +10 peões.":"Drag a piece or use the keyboard: navigate squares with the arrow keys and select with Enter or Space. Each move is evaluated instantly. The bar ranges from −10 to +10 pawns.",
"Exemplo: Paul Morphy × Duque de Brunswick":"Sample: Paul Morphy vs Duke of Brunswick",
"Escolha uma partida do seu histórico acima, cole um PGN ou carregue o exemplo identificado. O Stockfish só será carregado quando a análise precisar dele.":"Choose a game from your history above, paste a PGN, or load the clearly labeled sample. Stockfish loads only when analysis needs it.",
"Motor indisponível. Verifique a conexão e recarregue a página.":"Engine unavailable. Check your connection and reload the page.","Não consegui carregar o Stockfish 17. Usando o motor reserva…":"Could not load Stockfish 17. Using the backup engine…","Carregando o Stockfish 17 (cerca de 7 MB, só na primeira vez)…":"Loading Stockfish 17 (about 7 MB, first time only)…",
"Não foi possível carregar o Stockfish. Verifique a conexão com a internet e tente de novo.":"Could not load Stockfish. Check your internet connection and try again.","Não foi possível carregar o Stockfish. Verifique a conexão e tente de novo.":"Could not load Stockfish. Check your connection and try again.",
"Não consegui ler esse PGN. Cole a partida completa, com os lances numerados.":"Could not read this PGN. Paste the full game with numbered moves.",
"Mate do pastor":"Scholar’s mate","Mate do corredor":"Back-rank mate","Mate sufocado":"Smothered mate","Garfo de cavalo":"Knight fork","Espeto de torre":"Rook skewer","Solução":"Solution","Solução:":"Solution:","Problema do dia":"Daily puzzle","Problema tático":"Tactical puzzle","Problema resolvido!":"Puzzle solved!","Resolvido!":"Solved!","Buscando problema…":"Fetching puzzle…","Buscando o problema do dia…":"Fetching the daily puzzle…",
"Ver a solução conta como tentativa com ajuda e zera a sequência atual. Mostrar?":"Revealing the solution counts as a helped attempt and resets your current streak. Show it?",
"Solução revelada. Esta tentativa será registrada com ajuda e sua sequência foi zerada.":"Solution revealed. This attempt will be recorded as helped and your streak has been reset.",
"Esse não é o lance. Tente de novo.":"That is not the move. Try again.","Correto, continue.":"Correct, keep going.","Resolvido, mas com erro ou ajuda. Vai para a revisão.":"Solved, but with a mistake or help. It goes to review.",
"Ver este problema no Lichess":"See this puzzle on Lichess","Mestre":"Master","Avançado":"Advanced","Praticante":"Practitioner","Iniciante":"Beginner","Novo":"New",
"Problemas de todas as categorias, sorteados.":"Puzzles from every category, drawn at random.","Nenhum erro pendente por enquanto.":"No pending mistakes for now.","Problemas que você errou ou resolveu com ajuda.":"Puzzles you got wrong or solved with help.","O desafio diário escolhido pelo Lichess.":"A different local challenge each day.",
"O anel mostra seu avanço rumo ao nível Mestre (40 problemas resolvidos sem erro, com 80% de acerto). Os níveis sobem com problemas resolvidos sem erro: Iniciante (1), Praticante (5), Avançado (15) e Mestre (40). A taxa de acerto fica em Estatísticas.":"The ring shows your progress toward Master level (40 puzzles solved without mistakes, with an 80% success rate). Levels go up with puzzles solved without mistakes: Beginner (1), Practitioner (5), Advanced (15) and Master (40). The success rate is in Statistics.",
"Seu desempenho em problemas":"Your puzzle performance","problemas resolvidos":"puzzles solved","tentativas":"attempts","taxa de acerto":"success rate","tempo mediano":"median time","melhor sequência":"best streak","dias seguidos":"days in a row","dia seguido":"day in a row","rating médio resolvido":"average solved rating","mais difícil resolvido":"hardest solved","Últimos 14 dias":"Last 14 days","Problemas por dia nos últimos 14 dias":"Puzzles per day in the last 14 days","acertos":"correct","erros":"mistakes","Por nível de dificuldade":"By difficulty level","Rating dos problemas resolvidos":"Rating of solved puzzles","Média móvel dos últimos 10 acertos.":"Moving average of the last 10 solved.","Por categoria":"By category","Clique para treinar. Acertos/tentativas · taxa.":"Click to train. Correct/attempts · rate.","Histórico recente":"Recent history","Zerar progresso dos problemas":"Reset puzzle progress","Estatísticas de problemas":"Puzzle statistics",
"Resolva alguns problemas e aqui aparecem taxa de acerto, tempo, sequências, desempenho por categoria e histórico.":"Solve a few puzzles and your success rate, time, streaks, performance by category and history will appear here.",
"Zerar o histórico e o progresso dos problemas? Os problemas baixados continuam salvos.":"Reset the history and progress of the puzzles? Downloaded puzzles stay saved.",
"Sem conexão com o Lichess.":"No connection to Lichess.","Limite do Lichess atingido. Aguarde um minuto.":"Lichess limit reached. Wait a minute.",
"Não encontrei problemas para essa combinação. Tente outro nível ou categoria.":"No puzzles found for this combination. Try another level or category.",
"O Lichess pediu uma pausa (muitas requisições seguidas). Aguarde cerca de 1 minuto e tente de novo.":"Lichess asked for a pause (too many requests in a row). Wait about 1 minute and try again.",
"Não consegui falar com o Lichess agora. Verifique a conexão, ou se algum bloqueador de conteúdo está impedindo, e tente de novo.":"Could not reach Lichess right now. Check your connection, or whether a content blocker is in the way, and try again.",
"Nenhum problema com erro nesta categoria e nível.":"No puzzles with mistakes in this category and level.",
"Não foi possível buscar o problema do Lichess. Resolva os problemas salvos por enquanto.":"Could not fetch the Lichess puzzle. Solve your saved puzzles for now.",
"Escolha pela duração do problema ou pelo que ele pede.":"Choose by puzzle length or by what it asks for.","Fases da partida":"Game phases","Motivos táticos":"Tactical motifs","Xeque-mates":"Checkmates","Finais":"Endgames","Peões e lances especiais":"Pawns and special moves","Ataque ao rei":"King attack","Extensão e objetivo":"Length and goal",
"Analisar partidas":"Analyze games","Analisar 5 partidas":"Analyze 5 games","Analise mais partidas":"Analyze more games","Analise suas partidas":"Analyze your games","Abrir análise":"Open analysis","Gerar relatório":"Generate report","Salvar PDF":"Save PDF","← Fechar":"← Close","Ver erros":"See mistakes","Ver posições":"See positions","Ver partidas":"See games","Ver lance":"See move","Treinar":"Train","Treinar táticas":"Train tactics","Treinar aberturas":"Train openings","Ir ao Perfil":"Go to Profile","Revisar":"Review","Mostrar mais":"Show more",
"Analisa as últimas partidas do ritmo escolhido e gera um relatório com estatísticas, tipo de jogador e pistas de melhoria. Depois você pode salvar como PDF.":"Analyzes the latest games of the chosen time control and generates a report with statistics, player type and improvement tips. You can then save it as a PDF.",
"O armazenamento local não está disponível neste navegador ou modo privado. Os dados valem só até fechar a página. Use \"Exportar backup\" para não perdê-los.":"Local storage is not available in this browser or private mode. Data lasts only until you close the page. Use “Export backup” so you don’t lose it.",
"Enter your Lichess or chess.com username. No password is asked.":"Enter your Lichess or chess.com username. No password is asked.",
"ver perfil público":"view public profile","Última sincronização":"Last sync","O que os números sugerem":"What the numbers suggest",
"Clique em uma abertura para ver as partidas. Agrupadas pela família do nome que a plataforma registra (em inglês). Números: partidas · pontuação.":"Click an opening to see the games. Grouped by the name family the platform records. Numbers: games · score.",
"precisão média":"average accuracy","melhor partida":"best game","erros graves por partida":"blunders per game","erros por partida":"mistakes per game","Chance de vitória perdida por lance":"Win chance lost per move","Seus piores momentos":"Your worst moments","Qualidade de jogo":"Game quality",
"Para você corrigir: aponta onde, nas primeiras 12 jogadas, os mesmos deslizes aparecem de novo. Toque em \"Ver lance\" para abrir a partida naquele ponto.":"To fix: shows where, in the first 12 moves, the same slips appear again. Tap “See move” to open the game at that point.",
"Maiores erros isolados na abertura":"Biggest isolated opening mistakes","Calculando…":"Calculating…",
"Nenhuma posição de abertura com resultado ruim repetido (3 partidas ou mais com 35% ou menos de pontuação) neste filtro.":"No opening position with a repeatedly bad result (3 games or more with 35% or less score) in this filter.",
"Mesma posição, mesmo lance, repetido em partidas analisadas. Ordenado pelo prejuízo total.":"Same position, same move, repeated in analyzed games. Sorted by total damage.",
"Posições das 12 primeiras jogadas em que você repetiu o mesmo lance (3 partidas ou mais) e foi mal no resultado. Não depende de análise do motor.":"Positions from the first 12 moves where you repeated the same move (3 games or more) and did badly. Does not depend on engine analysis.",
"Há uma revisão antiga salva desta partida (motor anterior, avaliações imprecisas). Clique em \"Revisar partida\" para refazê-la com o Stockfish 17.":"There is an old saved review of this game (previous engine, inaccurate evaluations). Click “Review game” to redo it with Stockfish 17.",
"Revisão salva carregada. Você pode reanalisar com outra profundidade.":"Saved review loaded. You can re-analyze at another depth.",
"Nenhuma partida analisada neste filtro. Use \"Analisar pendentes\" em Qualidade de jogo (logo acima): o Stockfish revisa suas partidas e aqui aparecem os lances ruins que você repete nas 12 primeiras jogadas.":"No analyzed games in this filter. Use “Analyze pending” in Game quality (just above): Stockfish reviews your games and the bad moves you repeat in the first 12 moves appear here.",
"Ainda não há partidas analisadas neste filtro. A análise roda no seu navegador com o Stockfish e fica salva.":"There are no analyzed games in this filter yet. The analysis runs in your browser with Stockfish and is saved.",
"O Stockfish está analisando suas partidas aqui no navegador. Cada análise é salva ao terminar; você pode parar quando quiser.":"Stockfish is analyzing your games here in the browser. Each analysis is saved when finished; you can stop whenever you want.",
"Sem alertas por enquanto. Sincronize mais partidas, analise algumas e resolva problemas táticos: as recomendações aparecem aqui.":"No alerts for now. Sync more games, analyze a few and solve tactics puzzles: recommendations show up here.",
"Nenhuma partida padrão recente encontrada.":"No recent standard games found.","Buscando as últimas partidas…":"Fetching the latest games…","Em contas muito ativas do chess.com isso pode levar alguns segundos.":"On very active chess.com accounts this can take a few seconds.",
"Nenhuma partida neste filtro. Ajuste os filtros ou use \"Importar mais antigas\".":"No games in this filter. Adjust the filters or use “Import older games”.",
"Esse arquivo não parece um backup do Gambito.":"This file does not look like a Gambito backup.",
"Não foi possível salvar a conta no armazenamento local.":"Could not save the account to local storage.","Não foi possível salvar no armazenamento local.":"Could not save to local storage.",
"A conexão falhou. Verifique a internet e tente de novo; o que já foi baixado foi salvo.":"The connection failed. Check your internet and try again; what was already downloaded was saved.",
"Limite de requisições atingido. Aguarde cerca de um minuto e tente de novo.":"Request limit reached. Wait about a minute and try again.",
"Usuário não encontrado. Confira o nome e a plataforma.":"User not found. Check the name and platform.","Jogador não encontrado. Confira o nome e a plataforma.":"Player not found. Check the name and platform.",
"Não foi possível buscar agora. Verifique a conexão e tente de novo.":"Could not fetch right now. Check your connection and try again.",
"Tudo em dia: nenhuma partida nova.":"All up to date: no new games.","Não há partidas pendentes neste filtro.":"There are no pending games in this filter.","Conectando…":"Connecting…","Procurando jogador…":"Looking for player…",
"Chance de vitória":"Win chance","Fase mais fraca":"Weakest phase",
"Peças: Cburnett (Colin M. L. Burnett), licença GPLv2+. Motor: Stockfish.js. Dados: Lichess e chess.com.":"Pieces: Cburnett (Colin M. L. Burnett), GPLv2+ license. Engine: Stockfish.js. Data: Lichess and chess.com.",
"Português":"Português","Lance":"Move","Final":"Endgame","Abertura":"Opening","Meio-jogo":"Middlegame",
/* relatório */
"Resumo":"Summary","Desempenho":"Performance","Seu jogo":"Your game","Plano":"Plan","Ver tudo":"See all","♞ GAMBITO · RELATÓRIO DO JOGADOR":"♞ GAMBITO · PLAYER REPORT","ÍNDICE GAMBITO":"GAMBITO INDEX","Elite":"Elite","Competitivo":"Competitive","Em construção":"Under construction","Fundamentos":"Fundamentals",
"Ponto mais forte:":"Strongest point:","Maior oportunidade:":"Biggest opportunity:","Seu estilo":"Your style","ARQUÉTIPO":"ARCHETYPE","por partida.":"per game.",
"Relógio":"Clock","Resiliência":"Resilience","Início de partida":"Game start","Rivais fortes":"Strong rivals","Regularidade":"Consistency",
"Pontuação nas partidas (vitórias + ½ empates).":"Score in the games (wins + ½ draws).","Quanto você evita perder por tempo.":"How well you avoid losing on time.","Rendimento logo depois de uma derrota.":"Performance right after a loss.","Quanto você evita derrotas em até 20 lances.":"How well you avoid losses within 20 moves.","Desempenho contra adversários 50+ pontos acima.":"Performance against opponents 50+ points higher.","Precisão média medida pelo Stockfish.":"Average accuracy measured by Stockfish.","Evitar longas sequências de derrotas.":"Avoiding long losing streaks.",
"Forma recente":"Recent form","Da partida mais antiga (esquerda) à mais recente. ○ brancas · ● pretas · ⏱ derrota por tempo.":"From the oldest game (left) to the most recent. ○ White · ● Black · ⏱ loss on time.",
"Treino recomendado":"Recommended training","Temas escolhidos a partir dos padrões observados nas suas partidas. Use como orientação, não como diagnóstico.":"Themes selected from patterns in your games. Use these as guidance, not as a diagnosis.",
"partidas":"games","pontuação":"score","maior seq. de vitórias":"longest win streak","maior seq. de derrotas":"longest loss streak","Mapa de habilidades":"Skills map","Seis índices de 0 a 100 calculados a partir das suas partidas.":"Six indexes from 0 to 100 calculated from your games.",
"Seu jogo em detalhe":"Your game in detail","Por cor":"By color","Contra quem você joga":"Who you play against","Duração das partidas (lances)":"Game length (moves)","Como terminam":"How they end","Quando você rende mais":"When you play best","Altura da barra = pontuação. Verde ≥ 55%, âmbar ≥ 40%.":"Bar height = score. Green ≥ 55%, amber ≥ 40%.",
"♔ Brancas":"♔ White","♚ Pretas":"♚ Black","Mais fortes (+50)":"Stronger (+50)","Parecidos (±50)":"Similar (±50)","Mais fracos (−50)":"Weaker (−50)","até 20":"up to 20","Dom":"Sun","Seg":"Mon","Ter":"Tue","Qua":"Wed","Qui":"Thu","Sex":"Fri","Sáb":"Sat","Madrugada":"Early morning","Manhã":"Morning","Tarde":"Afternoon","Noite":"Evening",
"Melhor período:":"Best period:","Repertório de aberturas":"Opening repertoire","Sem aberturas identificadas nestas partidas.":"No openings identified in these games.","Sem aberturas identificadas.":"No openings identified.","Qualidade de jogo (Stockfish)":"Game quality (Stockfish)","partidas analisadas":"games analyzed",
"Chance de vitória perdida por lance, por fase:":"Win chance lost per move, by phase:","Nenhuma destas partidas foi analisada ainda.":"None of these games has been analyzed yet.",
"Pontos fortes e oportunidades":"Strengths and opportunities","✓ Pontos fortes":"✓ Strengths","▲ Oportunidades":"▲ Opportunities","Amplie a amostra para destacar seus pontos fortes.":"Expand the sample to highlight your strengths.","Bom rendimento contra adversários mais fortes.":"Good performance against stronger opponents.","Nenhum ponto fraco claro: aumente a amostra e treine táticas.":"No clear weak spot: grow the sample and train tactics.","Boa abertura:":"Good opening:",
"Plano de 7 dias":"7-day plan","Sessões curtas, ordenadas pelo que mais pode render para você.":"Short sessions, ordered by what can pay off most for you.","Em jogo":"In play","Metas para as próximas":"Goals for the next","Derrotas por tempo":"Losses on time","Derrotas em até 20 lances":"Losses within 20 moves","Precisão média":"Average accuracy","Pontuação":"Score","Desde o último relatório":"Since the last report","Índice Gambito":"Gambito Index",
"Gestão do relógio":"Clock management","Derrotas muito cedo":"Very early losses","Reação a derrotas":"Reacting to losses","Consistência contra adversários mais fracos":"Consistency against weaker opponents","Erros graves":"Blunders","Finais básicos":"Basic endgames","Revisão de uma derrota":"Review of a loss","Mates e garfos":"Mates and forks","Aplique tudo em 3 partidas":"Apply everything in 3 games",
"⏱ Vulnerável ao relógio":"⏱ Vulnerable to the clock","♔ Mais forte de brancas":"♔ Stronger with White","♚ Mais forte de pretas":"♚ Stronger with Black","🎢 Sensível a derrotas":"🎢 Sensitive to losses","🎯 Competitivo contra mais fortes":"🎯 Competitive against stronger players","⚠ Irregular contra mais fracos":"⚠ Irregular against weaker players","📉 Sequências negativas":"📉 Losing streaks","♛ Finalizador":"♛ Finisher","🤝 Sólido":"🤝 Solid","⚖ Estável":"⚖ Steady","Nenhum padrão extremo apareceu nestas partidas.":"No extreme pattern showed up in these games.",
"Revise finais de torre e de peões: rei ativo, oposição e a posição de Lucena.":"Review rook and pawn endings: active king, opposition and the Lucena position.","Escolha a derrota mais recente, analise-a com o motor e anote o erro decisivo.":"Pick the most recent loss, analyze it with the engine and note the decisive mistake.","Resolva 15 problemas de mate em 1–2 lances e garfos.":"Solve 15 mate-in-1–2 and fork puzzles.","Jogue 3 partidas do mesmo ritmo com atenção ao ponto mais fraco e compare com este relatório.":"Play 3 games of the same time control focusing on your weakest point and compare with this report.",
"Seu rendimento cai logo após perder. Faça uma pausa curta, evite procurar revanche imediata e revise o erro antes de jogar de novo.":"Your performance drops right after a loss. Take a short break, avoid chasing an immediate rematch and review the mistake before playing again.",
"Pontos perdidos contra jogadores abaixo do seu nível pesam no rating. Evite jogar rápido demais e procure o plano mais simples e seguro.":"Points lost against players below your level weigh on your rating. Avoid playing too fast and look for the simplest, safest plan.",
"Com 5 ou mais partidas analisadas pelo Stockfish, o relatório passa a incluir precisão, erros graves e a fase mais fraca.":"With 5 or more games analyzed by Stockfish, the report also includes accuracy, blunders and the weakest phase.",
"São necessárias pelo menos 5 partidas deste ritmo. Importe mais partidas no perfil.":"At least 5 games of this time control are needed. Import more games in your profile.",
"Analisar partidas":"Analyze games"
  });
  const Wp=s=>/brancas/.test(s)?"White":"Black",WC=n=>n==1?"":"s";
  [
[/^Bem-vindo de volta, (.+)\.$/,"Welcome back, $1."],
[/^(\d+) lances carregados\. Clique em "Revisar partida" para classificar todos os lances\.$/,'$1 moves loaded. Click “Review game” to classify every move.'],
[/^Revisar partida contra (.+)$/,"Review game vs $1"],[/^contra (.+) · (.+)$/,"vs $1 · $2"],
[/^(\d+) vitórias, (\d+) empates, (\d+) derrotas$/,"$1 wins, $2 draws, $3 losses"],[/^(\d+) vitórias, (\d+) empates e (\d+) derrotas\.$/,"$1 wins, $2 draws and $3 losses."],
[/^Últimas (\d+) partidas: (\d+) vitórias, (\d+) empates e (\d+) derrotas\.$/,"Last $1 games: $2 wins, $3 draws and $4 losses."],
[/^(.*) · pico (\d+)$/,"$1 · peak $2"],[/^Mostrar mais \((\d+)( restantes)?\)$/,m=>"Show more ("+m[1]+(m[2]?" left":"")+")"],
[/^(\d+) salvos · (\d+) resolvidos · (\d+) com erros( · baixando em segundo plano…)?$/,m=>m[1]+" saved · "+m[2]+" solved · "+m[3]+" with mistakes"+(m[4]?" · downloading in the background…":"")],
[/^(\d+) resolvidos( · (\d+) salvos)?( · (\d+)% de acerto)?$/,m=>m[1]+" solved"+(m[3]?" · "+m[3]+" saved":"")+(m[5]?" · "+m[5]+"% success":"")],
[/^(.+): (\d+) resolvidos, nível (.+)$/,m=>m[1]+": "+m[2]+" solved, level "+tr(m[3])],[/^Avanço rumo ao nível Mestre: (\d+)%$/,"Progress toward Master level: $1%"],
[/^(\d+) problemas? foram salvos\.$/,"$1 puzzles were saved."],[/^(\d+) novos problemas salvos na base local\.$/,"$1 new puzzles saved to the local database."],
[/^Vez das (brancas|pretas): encontre o melhor lance\.$/,m=>(m[1]==="brancas"?"White":"Black")+" to move: find the best move."],
[/^nível (\d+) · (.+)$/,"level $1 · $2"],[/^(\d{1,2}\/\d{1,2}\/\d{4}): (\d+) acertos, (\d+) erros$/,"$1: $2 correct, $3 mistakes"],
[/^Acerto = resolvido sem erros e sem ver a solução\. Sequência atual: (\d+)\.( Ponto forte:)?$/,m=>"Correct = solved with no mistakes and without seeing the solution. Current streak: "+m[1]+"."+(m[2]?" Strength:":"")],
[/^Pontuação = vitórias \+ metade dos empates\. Sequência atual: (\d+) (vitórias|derrotas|empates)\. Maior sequência de vitórias: (\d+)\.$/,m=>"Score = wins + half of the draws. Current streak: "+m[1]+" "+({vitórias:"wins",derrotas:"losses",empates:"draws"})[m[2]]+". Longest winning streak: "+m[3]+"."],
[/^Por exemplo: (.+) \((\d+)V (\d+)E (\d+)D\)\.$/,"For example: $1 ($2W $3D $4L)."],[/^O mais pesado: (.+) \((\d+) partidas\)\.$/,"The heaviest: $1 ($2 games)."],
[/^(\d+) erros? de abertura que você repete$/,"$1 opening mistake(s) you repeat"],
[/^(.+?)\. Com 5 ou mais, o site aponta seus erros e os que se repetem nas aberturas\.$/,m=>tr(m[1])+". With 5 or more, the site points out your mistakes and the ones you repeat in openings."],
[/^Nenhuma partida analisada ainda$/,"No games analyzed yet"],[/^(\d+) partidas? analisadas?$/,m=>m[1]+" analyzed game"+(m[1]==="1"?"":"s")],
[/^Sua abertura mais fraca: (.+)$/,"Your weakest opening: $1"],[/^Com as (brancas|pretas): (\d+) partidas, (\d+)% de pontuação\.$/,m=>"With "+Wp(m[1])+": "+m[2]+" games, "+m[3]+"% score."],
[/^Tática para reforçar: (.+)$/,"Tactic to reinforce: $1"],[/^(\d+) acertos em (\d+) tentativas \((\d+)%\)\.$/,"$1 correct out of $2 attempts ($3%)."],
[/^Você pontua (\d+) pontos percentuais a mais com as (brancas|pretas) \((\d+)% contra (\d+)%\)\. Vale reforçar o repertório com as (brancas|pretas)\.$/,m=>"You score "+m[1]+" percentage points higher with "+Wp(m[2])+" ("+m[3]+"% vs "+m[4]+"%). It is worth strengthening your repertoire with "+Wp(m[5])+"."],
[/^(\d+)% das suas derrotas foram por tempo\. Revise a gestão do relógio ou teste um ritmo com incremento\.$/,"$1% of your losses were on time. Review your clock management or try a time control with increment."],
[/^Com (brancas|pretas), sua pior abertura é (.+): (\d+)% em (\d+) partidas\.$/,m=>"With "+Wp(m[1])+", your worst opening is "+m[2]+": "+m[3]+"% in "+m[4]+" games."],
[/^Nas partidas analisadas, o (abertura|meio-jogo|final) é onde você mais perde vantagem por lance\.$/,m=>"In the analyzed games, the "+({abertura:"opening","meio-jogo":"middlegame",final:"endgame"})[m[1]]+" is where you lose the most advantage per move."],
[/^(\d+) partidas · começo (\d+) · agora (\d+) · variação (-?\d+)\. O rating de cada ponto é o valor registrado após a partida\.$/,"$1 games · start $2 · now $3 · change $4. The rating at each point is the value recorded after the game."],
[/^Rating médio dos adversários: (\d+)\.$/,"Average opponent rating: $1."],
[/^(\d+) partidas? analisadas?, (\d+) pendentes?\. Só os seus lances entram nas médias\.$/,"$1 analyzed, $2 pending. Only your own moves count in the averages."],
[/^perdeu (\d+)% de chance( · era melhor (.+))?$/,m=>"lost "+m[1]+"% win chance"+(m[3]?" · better was "+m[3]:"")],
[/^Nenhum erro de abertura se repetiu nas (\d+) partidas? analisadas?\. Isso é um bom sinal; analise mais partidas para ter uma amostra maior\.$/,"No opening mistake was repeated in the $1 analyzed games. That is a good sign; analyze more games for a bigger sample."],
[/^Baseado em (\d+) partidas? analisadas? neste filtro\.$/,"Based on $1 analyzed games in this filter."],
[/^Você jogou (.+) em (\d+) partidas · perda média de (\d+)% de chance( · o motor preferia (.+))?$/,m=>"You played "+m[1]+" in "+m[2]+" games · average loss of "+m[3]+"% win chance"+(m[5]?" · the engine preferred "+m[5]:"")],
[/^Partidas recentes de (.+)$/,"Recent games by $1"],[/^Agora você segue (.+)\.$/,"You now follow $1."],[/^Últimas (\d+) partidas$/,"Last $1 games"],
[/^(\d+) partidas$/,"$1 games"],[/^(\d+) de 100$/,"$1 of 100"],[/^(\d+) · (Ponto forte|Estável|Prioridade)$/,m=>m[1]+" · "+({"Ponto forte":"Strength","Estável":"Steady","Prioridade":"Priority"})[m[2]]],
[/^de pontuação em (\d+) partidas(, rating (.+))?\.$/,m=>"score over "+m[1]+" games"+(m[3]?", rating "+m[3]:"")+"."],
[/^(.+\.) Média de$/,m=>tr(m[1])+" Average of"],[/^(\d+) lances$/,"$1 moves"],
[/^(\d+)% das derrotas foram por tempo\.$/,"$1% of losses were on time."],[/^(\d+)% contra adversários 50\+ pontos acima\.$/,"$1% against opponents 50+ points higher."],[/^Só (\d+)% contra adversários 50\+ pontos abaixo\.$/,"Only $1% against opponents 50+ points lower."],
[/^(\d+)% com (brancas|pretas) contra (\d+)% com (brancas|pretas)\.$/,m=>m[1]+"% with "+Wp(m[2])+" vs "+m[3]+"% with "+Wp(m[4])+"."],
[/^Depois de perder, a pontuação cai para (\d+)% \(média (\d+)%\)\.$/,"After losing, the score drops to $1% (average $2%)."],
[/^Maior sequência de derrotas: (\d+)\.$/,"Longest losing streak: $1."],[/^Melhor sequência de vitórias: (\d+)\.$/,"Best winning streak: $1."],
[/^(\d+)% das vitórias vieram por xeque-mate\.$/,"$1% of the wins came by checkmate."],[/^(\d+)% das partidas terminaram empatadas\.$/,"$1% of the games ended in a draw."],
[/^(.+) é seu índice mais alto \((\d+)\/100\)\.$/,m=>tr(m[1])+" is your highest index ("+m[2]+"/100)."],
[/^Rating em alta: \+(\d+) pontos no período\.$/,"Rating up: +$1 points over the period."],
[/^Você rende melhor à (.+) \((\d+)% em (\d+) partidas\)\.$/,m=>"You play best in the "+tr(m[1]).toLowerCase()+" ("+m[2]+"% in "+m[3]+" games)."],
[/^Com (brancas|pretas) · (\d+) partidas?$/,m=>"With "+Wp(m[1])+" · "+m[2]+" game"+WC(+m[2])],
[/^(Arma|Atenção|Neutra|Poucos jogos) · (\d+)%$/,m=>({Arma:"Weapon","Atenção":"Watch out",Neutra:"Neutral","Poucos jogos":"Few games"})[m[1]]+" · "+m[2]+"%"],
[/^com (brancas|pretas) \((\d+)% em (\d+) partidas\)\.$/,m=>"with "+Wp(m[1])+" ("+m[2]+"% in "+m[3]+" games)."],
[/^\((\d+)%\)\. Pior:$/,"($1%). Worst:"],[/^\((\d+)%\)\. Amostra pequena: use como pista\.$/,"($1%). Small sample: use it as a hint."],
[/^(\d+) aberturas diferentes em (\d+) partidas\. Posições típicas depois de cerca de 5 lances\.$/,"$1 different openings in $2 games. Typical positions after about 5 moves."],
[/^Metas para as próximas (\d+) partidas$/,"Goals for the next $1 games"],[/^(\d+) ou menos$/,"$1 or fewer"],
[/^Comparado com o relatório de (.+)\.$/,"Compared with the report of $1."],
[/^Últimas (\d+) partidas de (.+) \((.+) a (.+)\)\. Gerado em (.+)\.$/,"Last $1 games ($3 to $4). Generated on $5."],
[/^(\d+) de (\d+) derrotas foram por tempo\. Defina marcos \(não gastar mais de 30% do tempo até o lance 15\), jogue a abertura mais rápido e teste ritmos com incremento\.$/,"$1 of $2 losses were on time. Set milestones (do not spend more than 30% of your time by move 15), play the opening faster and try time controls with increment."],
[/^Abertura problemática: (.+)$/,"Problem opening: $1"],
[/^Com (brancas|pretas): (\d+) partidas e (\d+)% de pontuação\. Revise a linha, descubra onde o jogo se perde e prepare uma alternativa\.$/,m=>"With "+Wp(m[1])+": "+m[2]+" games and "+m[3]+"% score. Review the line, find where the game is lost and prepare an alternative."],
[/^Reforçar o jogo com as (pretas|brancas)$/,m=>"Strengthen your play with "+Wp(m[1])],
[/^A diferença de (\d+) pontos percentuais entre as cores sugere repertório menos preparado com as (pretas|brancas)\. Escolha uma ou duas aberturas e repita-as\.$/,m=>"The "+m[1]+"-point gap between colors suggests a less prepared repertoire with "+Wp(m[2])+". Pick one or two openings and repeat them."],
[/^(\d+) derrotas em 20 lances ou menos: costuma indicar erro tático básico ou abertura mal conhecida\. Treine mates curtos, garfos e peças penduradas e confira as ameaças antes de cada lance\.$/,"$1 losses within 20 moves: it usually points to a basic tactical mistake or a poorly known opening. Train short mates, forks and hanging pieces and check the threats before every move."],
[/^Você comete em média (.+) erros graves por partida\. Antes de cada lance, procure capturas, xeques e ameaças do adversário\.$/,"You make $1 blunders per game on average. Before every move, look for captures, checks and your opponent’s threats."],
[/^Fase mais fraca: (abertura|meio-jogo|final)$/,m=>"Weakest phase: "+({abertura:"opening","meio-jogo":"middlegame",final:"endgame"})[m[1]]],
[/^É onde você mais perde vantagem por lance\. Dedique parte do treino a (aberturas|táticas e planos de meio-jogo|finais)\.$/,m=>"It is where you lose the most advantage per move. Devote part of your training to "+({aberturas:"openings","táticas e planos de meio-jogo":"tactics and middlegame plans",finais:"endgames"})[m[1]]+"."],
[/^DIA (\d+)$/,"DAY $1"],[/^(\d+) min$/,"$1 min"],
[/^Gerado em (.+) · Dados: (.+) · Motor: Stockfish · Peças: Cburnett \(GPLv2\+\)\.$/,"Generated on $1 · Data: $2 · Engine: Stockfish · Pieces: Cburnett (GPLv2+)."],
[/^Resultado = pontuação;.*Com (\d+) partidas, padrões isolados são indícios, não certezas\.$/,"Result = score; Clock = 100 − 2.5 × % of games lost on time; Resilience = score right after losses; Game start = 100 − 2.5 × % of losses within 20 moves; Strong rivals = score against opponents 50+ points higher × 1.7; Accuracy = Stockfish average (or, without analysis, Consistency = 100 − 15 × longest losing streak). Gambito Index = weighted average (Result 25%, others 15%). With $1 games, isolated patterns are hints, not certainties."],
[/^Como calculamos\.$/,"How we calculate."]
  ].forEach(r=>TRX.push(r));
  Object.assign(TR,{"Radar de habilidades":"Skills radar","Posição típica":"Typical position","Derrotas muito cedo.":"Very early losses.","Fase mais fraca:":"Weakest phase:"});
  [
[/^(\d+) partidas salvas · última sincronização: (.+)$/,m=>m[1]+" games saved · last sync: "+(m[2]==="nunca"?"never":m[2])],
[/^(\d+) posi(?:ção|ções) de abertura com resultado ruim$/,"$1 opening position(s) with a bad result"],[/^(\d+) erros? de abertura que você repete$/,"$1 opening mistake(s) you repeat"],
[/^Nas partidas analisadas, o (.+) é onde você mais perde vantagem por lance\.$/,"In the analyzed games, the $1 is where you lose the most advantage per move."],
[/^Rating em (.+), de (\d+) a (\d+)$/,"Rating in $1, from $2 to $3"],[/^Evolução do rating de (\d+) para (\d+)$/,"Rating evolution from $1 to $2"],
[/^([WDLVE]) contra (.+)$/,"$1 vs $2"],
[/^Com (brancas|pretas): (\d+) partidas e (\d+)% de pontuação\.$/,m=>"With "+Wp(m[1])+": "+m[2]+" games and "+m[3]+"% score."],
[/^Reforçar o jogo com as (pretas|brancas)\.$/,m=>"Strengthen your play with "+Wp(m[1])+"."],
[/^A diferença de (\d+) pontos percentuais entre as cores sugere repertório menos preparado com as (pretas|brancas)\.$/,m=>"The "+m[1]+"-point gap between colors suggests a less prepared repertoire with "+Wp(m[2])+"."],
[/^(\d+) derrotas em 20 lances ou menos: costuma indicar erro tático básico ou abertura mal conhecida\.$/,"$1 losses within 20 moves: it usually points to a basic tactical mistake or a poorly known opening."],
[/^Fase mais fraca: (.+)$/,"Weakest phase: $1"],
[/^(\d+) de (\d+) derrotas foram por tempo\.$/,"$1 of $2 losses were on time."],
[/^Você comete em média (.+) erros graves por partida\.$/,"You make $1 blunders per game on average."],
[/^(\S{1,3}) (.{3,})$/u,m=>/[A-Za-z0-9À-ú]/.test(m[1])?m[0]:m[1]+" "+tr(m[2])]
  ].forEach(r=>TRX.push(r));
  Object.assign(TR,{"Quantas":"How many","Profundidade":"Depth","Parando…":"Stopping…","Interrompido.":"Stopped.","Carregando o Stockfish…":"Loading Stockfish…","Histórico completo":"Full history","Remover conta":"Remove account","Importar mais antigas":"Import older games"});
  const _cf=window.confirm.bind(window);window.confirm=m=>_cf(tr(String(m)));
  [
[/^Conectado como (.+)\.$/,"Connected as $1."],
[/^Baixando partidas… (\d+) novas$/,"Downloading games… $1 new"],[/^Baixando (\S+) \((\d+) de (\d+)\)…$/,"Downloading $1 ($2 of $3)…"],
[/^(?:Interrompido\. )?(\d+) partidas? novas? (?:foram )?salvas?\.$/,(m)=>(/^Interrompido/.test(m[0])?"Stopped. ":"")+m[1]+" new game"+(m[1]==="1"?"":"s")+" saved."],
[/^(\d+) partida nova salva\.$/,"$1 new game saved."],
[/^Analisando partida (\d+) de (\d+) \(contra (.+)\): posição (\d+) de (\d+)$/,"Analyzing game $1 of $2 (vs $3): position $4 of $5"],
[/^Analisando posição (\d+) de (\d+)…$/,"Analyzing position $1 of $2…"],
[/^Revisão concluída com o (.+), profundidade (\S+)\. Clique nos lances ou no gráfico para navegar\.$/,"Review completed with $1, depth $2. Click the moves or the chart to navigate."],
[/^(Pronto! |Interrompido\. )(\d+) partidas? analisadas?( e salvas)?\.$/,m=>(m[1]==="Pronto! "?"Done! ":"Stopped. ")+m[2]+" game"+(m[2]==="1"?"":"s")+" analyzed"+(m[3]?" and saved":"")+"."],
[/^Backup importado: (\d+) conta\(s\), (\d+) partidas\.$/,"Backup imported: $1 account(s), $2 games."],
[/^Remover (.+) e apagar as partidas e análises salvas dessa conta neste navegador\?$/,"Remove $1 and delete the saved games and analyses of this account in this browser?"],
[/^Deixar de seguir (.+)\?$/,"Unfollow $1?"],
[/^(O Lichess pediu uma pausa; |Sem conexão com o Lichess; |Não há problemas novos; )repetindo um já resolvido\. (.*)$/,m=>({"O Lichess pediu uma pausa; ":"Lichess asked for a pause; ","Sem conexão com o Lichess; ":"No connection to Lichess; ","Não há problemas novos; ":"There are no new puzzles; "})[m[1]]+"repeating one already solved. "+tr(m[2])],
[/^(\d+) lances carregados\.$/,"$1 moves loaded."]
  ].forEach(r=>TRX.push(r));
  Object.assign(TR,{"Pacote do dia":"Daily pack","10 problemas · dificuldade crescente":"10 puzzles · increasing difficulty","Baixar pacote do dia":"Prepare daily pack","Preparar pacote do dia":"Prepare daily pack","Começar":"Start","Rever erros":"Retry mistakes","Ver calendário":"See calendar","Calendário ›":"Calendar ›","Calendário":"Calendar","Mês anterior":"Previous month","Próximo mês":"Next month","dias ativos no mês":"active days this month","★ pacote completo":"★ full pack","Hoje":"Today","Nenhum problema neste dia.":"No puzzles on this day.","Baixando…":"Downloading…","Preparando pacote…":"Preparing pack…","Preparando problema local…":"Loading local puzzle…","Um desafio local diferente a cada dia.":"A different local challenge each day.","O Lichess pediu uma pausa. Tente de novo em cerca de 1 minuto.":"Lichess asked for a pause. Try again in about 1 minute.","Não consegui baixar o pacote agora. Verifique a conexão e tente de novo.":"Could not download the pack right now. Check your connection and try again.","Não foi possível preparar o pacote local. Verifique a conexão e tente novamente.":"Could not prepare the offline pack. Check your connection and try again.","Pacote concluído! Veja o resultado no cartão acima.":"Pack complete! See the result in the card above.","Cartão para Stories":"Story card","Formato vertical 1080 × 1920, pronto para o Instagram. Toque em compartilhar ou baixe a imagem.":"Vertical 1080 × 1920 format, ready for Instagram. Tap share or download the image.","Compartilhar":"Share","Baixar PNG":"Download PNG","Mostra seu Índice Gambito, arquétipo e números-chave.":"Shows your Gambito Index, archetype and key numbers.","Refazer":"Retry"});
  [
[/^Baixando… (\d)\/5$/,"Downloading… $1/5"],[/^Continuar \((\d+)\/(\d+)\)$/,"Continue ($1/$2)"],[/^Concluído: (\d+)\/(\d+) acertos$/,"Completed: $1/$2 correct"],
[/^(.*) · 🔥 (\d+) (dia|dias)$/,m=>tr(m[1])+" · 🔥 "+m[2]+(m[2]==="1"?" day":" days")],[/^Pacote do dia · (\d+)\/(\d+)$/,"Daily pack · $1/$2"],
[/^(\d+) problemas · (\d+) acertos · (\d+) erros \((\d+)%\)$/,"$1 puzzles · $2 correct · $3 mistakes ($4%)"],
[/^Pacote do dia: (\d+)\/(\d+) acertos( \(em andamento\))?$/,m=>"Daily pack: "+m[1]+"/"+m[2]+" correct"+(m[3]?" (in progress)":"")],
[/^(\d+): (\d+) acertos, (\d+) erros$/,"$1: $2 correct, $3 mistakes"],[/^(\d+): sem problemas$/,"$1: no puzzles"],[/^(\d+) de (\d+)$/,"$1 of $2"]
  ].forEach(r=>TRX.push(r));
  TRX.push([/^nível (\d+)$/,"level $1"],[/^(.{4,90})\.$/,m=>{const x=tr(m[1]);return x!==m[1]?x+".":m[0]}]);
  Object.assign(TR,{
    "Privacidade":"Privacy",
    "Termos":"Terms",
    "Privacidade e dados":"Privacy and data",
    "Rascunho técnico — atualizado em 8 de dezembro de 2026.":"Technical draft — updated December 8, 2026.",
    "Esta página descreve o comportamento atual do Gambito; não substitui revisão jurídica. A identificação do responsável e um canal de contato para solicitações de privacidade precisam ser publicados antes de abrir o cadastro ao público.":"This page describes Gambito’s current behavior and is not a substitute for legal review. The operator’s identity and a contact channel for privacy requests must be published before public registration opens.",
    "Estes termos precisam ser revisados por profissional jurídico e complementados com a identificação e o contato do operador antes da abertura ao público.":"These terms require legal review and the operator’s identity and contact details before public registration opens.",
    "Rascunho técnico — atualizado em 8 de dezembro de 2026. Esta página descreve o comportamento atual do Gambito; não substitui revisão jurídica. A identificação do responsável e um canal de contato para solicitações de privacidade precisam ser publicados antes de abrir o cadastro ao público.":"Technical draft — updated December 8, 2026. This page describes Gambito’s current behavior and is not a substitute for legal review. The operator’s identity and a contact channel for privacy requests must be published before public registration opens.",
    "Dados tratados":"Data processed",
    "Sem cadastro Gambito, contas externas, partidas, análises, problemas e progresso ficam no armazenamento local do navegador. O Gambito não solicita senhas do Lichess nem do chess.com. Para a conta Gambito, o Supabase processa o e-mail e a senha de autenticação; a sincronização, iniciada pelo usuário, pode enviar contas externas, partidas, análises, problemas, histórico de problemas e preferências de jogadores seguidos e aberturas.":"Without a Gambito account, external accounts, games, analysis, puzzles and progress stay in the browser’s local storage. Gambito does not ask for Lichess or chess.com passwords. For Gambito accounts, Supabase processes the email and authentication password; user-initiated sync can upload external accounts, games, analysis, puzzles, puzzle history, and followed-player and opening preferences.",
    "O pacote diário, histórico de relatórios, idioma e outras preferências locais não fazem parte da sincronização atual. Se o usuário optar por importar dados de uma versão anterior do app, eles são mesclados no perfil Gambito ativo somente após confirmação.":"The daily pack, report history, language and other local preferences are not part of current sync. If the user chooses to import data from an older app version, it is merged into the active Gambito profile only after confirmation.",
    "O pacote diário, histórico de relatórios, idioma e outras preferências locais não fazem parte da sincronização atual. Se o usuário optar por importar dados de uma versão anterior, eles são mesclados no perfil Gambito ativo somente após confirmação.":"The daily pack, report history, language and other local preferences are not part of current sync. If the user chooses to import data from an older version, it is merged into the active Gambito profile only after confirmation.",
    "Serviços externos":"External services",
    "O app consulta APIs públicas do Lichess e do chess.com para obter perfis e partidas. Os problemas táticos são carregados de um catálogo offline distribuído com o app. Também carrega bibliotecas, fontes e o motor Stockfish de provedores externos. Esses provedores recebem as solicitações necessárias para entregar o recurso. A conta e os dados sincronizados são armazenados no Supabase configurado pelo operador do Gambito.":"The app queries public Lichess and chess.com APIs for profiles and games. Tactical puzzles are loaded from an offline catalog distributed with the app. It also loads libraries, fonts and the Stockfish engine from external providers. Those providers receive the requests needed to deliver the feature. Gambito account and synced data are stored in the Supabase project configured by the operator.",
    "Armazenamento, exportação e exclusão":"Storage, export and deletion",
    "Os dados locais são separados por perfil de navegador e por conta Gambito autenticada. Qualquer pessoa com acesso ao mesmo perfil do navegador pode acessar os dados locais desse perfil. “Apagar dados deste perfil neste dispositivo” remove a cópia local, mas não exclui a cópia na nuvem. A exclusão da conta Gambito remove a conta e os dados associados na nuvem; a exportação de backup permite baixar uma cópia local.":"Local data is separated by browser profile and authenticated Gambito account. Anyone with access to the same browser profile can access that profile’s local data. “Clear this profile’s data on this device” removes the local copy but not the cloud copy. Deleting a Gambito account removes the account and associated cloud data; backup export downloads a local copy.",
    "Contato e retenção":"Contact and retention",
    "Os dados sincronizados permanecem associados à conta até que ela seja excluída. O responsável pelo serviço deve definir e publicar os dados de identificação, contato, retenção e canal para solicitações dos titulares antes do lançamento público.":"Synced data remains associated with the account until it is deleted. The service operator must define and publish their identity, contact details, retention period and channel for data-subject requests before public launch.",
    "Termos de uso":"Terms of use",
    "Rascunho técnico — atualizado em 8 de dezembro de 2026. Estes termos precisam ser revisados por profissional jurídico e complementados com a identificação e o contato do operador antes da abertura ao público.":"Technical draft — updated December 8, 2026. These terms require legal review and the operator’s identity and contact details before public registration opens.",
    "Uso do aplicativo":"Using the app",
    "O Gambito oferece ferramentas de estudo e análise de xadrez. Avaliações do motor, estatísticas e sugestões são informativas e podem conter erros; não garantem resultados esportivos. O usuário deve respeitar as regras e os termos das plataformas externas que decidir consultar.":"Gambito provides chess study and analysis tools. Engine evaluations, statistics and suggestions are informational and may be incorrect; they do not guarantee sporting results. Users must follow the rules and terms of any external platforms they choose to access.",
    "Contas e dados":"Accounts and data",
    "O cadastro é opcional para usar as funções locais. O usuário é responsável por proteger suas credenciais e pode exportar seus dados, apagar a cópia local ou solicitar a exclusão da conta e dos dados associados na nuvem pelos controles disponíveis no app.":"Registration is optional for local features. Users are responsible for protecting their credentials and can export their data, clear the local copy or delete their account and associated cloud data using the app’s controls.",
    "Serviços e licenças de terceiros":"Third-party services and licenses",
    "O app depende de serviços e componentes de terceiros, incluindo Supabase, Lichess, chess.com, chess.js, Stockfish e as peças de xadrez Cburnett. A disponibilidade e os termos desses serviços são definidos pelos respectivos fornecedores. Os avisos de licença exibidos no app devem ser mantidos.":"The app depends on third-party services and components, including Supabase, Lichess, chess.com, chess.js, Stockfish and Cburnett chess pieces. Availability and terms are defined by their respective providers. License notices displayed in the app must be retained.",
    "Disponibilidade e suporte":"Availability and support",
    "O serviço pode ficar temporariamente indisponível e suas funções podem mudar. O responsável pelo Gambito deve publicar um canal de suporte e os dados legais do operador antes do lançamento comercial.":"The service may be temporarily unavailable and its features may change. The Gambito operator must publish a support channel and legal identity before commercial launch."
  });
  trNode(document.body);
  try{renderF();renderCats();renderAll();setPuzzle(LOCAL[0])}catch(e){}
}

/* ---------- inicialização ---------- */
(async()=>{
  let user=null;
  if(window.GambitoCloud&&GambitoCloud.configured){
    try{user=await GambitoCloud.getUser()}
    catch(error){cloudMsg('Não foi possível verificar a sessão: '+(error.message||'erro inesperado.'),'bad')}
  }
  CLOUD_STATE.user=user;
  await dbOpen(user?.id||null);
  DB.opened=true;
  loadPreferences();
  fLoad();
  renderF();
  try{OS.d=JSON.parse(profileGet('gb.opn'))||{}}catch(e){OS.d={}}
  oRender();
  packLoad();
  trainingPackLoad();
  renderTrainingPack();
  renderTrainingPackList();
  $('#pf-store').hidden=DB.persist;
  await loadPuzzles();zStats();
  P.accs=await dbAll('accounts');
  let id='';try{id=profileGet('gb.active')||''}catch(e){}
  try{const s=JSON.parse(profileGet('gb'));if(s&&s.n){$('#user').value=s.n;if(PLN[s.pl])$('#plat').value=s.pl}}catch(e){}
  if(!P.accs.some(x=>x.id===id))id=P.accs[0]?.id||'';
  await loadAccount(id);
  setupCloudAccount();
  let recoveryFromSession=false;
  try{recoveryFromSession=sessionStorage.getItem('gb.password-recovery')==='1';sessionStorage.removeItem('gb.password-recovery')}catch(e){}
  const recoveryInUrl=window.GambitoCloud&&GambitoCloud.isPasswordRecovery();
  if(recoveryFromSession||recoveryInUrl){
    CLOUD_STATE.recovery=true;show('perfil');renderCloudAccount(user);
  }
})();
show(routeFromHash(),false);
function showSWUpdatePrompt(){
  if(document.querySelector('.sw-update'))return;
  const prompt=document.createElement('aside');
  prompt.className='sw-update';
  prompt.setAttribute('role','status');
  prompt.setAttribute('aria-live','polite');
  const message=document.createElement('span');
  message.textContent=IS_EN?'A new version of Gambito is ready.':'Uma nova versão do Gambito está pronta.';
  const update=document.createElement('button');
  update.type='button';
  update.className='btn sm gold';
  update.textContent=IS_EN?'Update now':'Atualizar agora';
  update.addEventListener('click',()=>location.reload());
  const dismiss=document.createElement('button');
  dismiss.type='button';
  dismiss.className='btn sm alt';
  dismiss.textContent=IS_EN?'Later':'Depois';
  dismiss.addEventListener('click',()=>prompt.remove());
  prompt.append(message,update,dismiss);
  document.body.appendChild(prompt);
}
if('serviceWorker' in navigator&&/^https?:$/.test(location.protocol)){
  const hadController=Boolean(navigator.serviceWorker.controller);
  if(hadController)navigator.serviceWorker.addEventListener('controllerchange',showSWUpdatePrompt);
  addEventListener('load',()=>{
    navigator.serviceWorker.register('./sw.js',{updateViaCache:'none'})
      .then(registration=>registration.update())
      .catch(error=>console.error('Gambito service worker update check failed.',error));
  });
}
