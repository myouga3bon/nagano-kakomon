/* 解説の読み上げ（つむぎ）。見本：令和1年 数学。
   区切り＝「ここを見る」→「解き方」の各行→「覚えるワンポイント」。
   読んでいる区切り：うすピンク＋下線がのびる。^^大事な所^^：左上から矢印＋黄色く光る。
   図：その区切りで話している所に、赤い枠・線・矢印（window.FX）。読み上げ中は図が上に残る。
   window.AUD[問題番号]={f:mp3, l:[[開始,終了,(光る開始,光る終了)]...]}
   window.FX[問題番号][区切り番号]=[{r|o|l|a|c:[…], at:0〜1, b:1(青), d:2(両矢印)}] 座標は図の元画像のピクセル */
(function(){
const SPK='<svg viewBox="0 0 24 24" width="22" height="22"><path d="M4 9v6h4l5 4V5L8 9H4z" fill="#5fb27a"/><path d="M16 8.5a5 5 0 0 1 0 7M18.5 6a8.5 8.5 0 0 1 0 12" stroke="#5fb27a" stroke-width="2" fill="none" stroke-linecap="round"/></svg>';
const NS="http://www.w3.org/2000/svg",RED="#e8174a",BLUE="#1f6fe0";
let RATE=+(localStorage.getItem("nkYomiRate")||0.9);
const css=document.createElement("style");css.textContent=
".yomi{display:flex;align-items:center;gap:6px;margin:0 0 8px}"+
".yomi .spk{font:inherit;font-size:15px;font-weight:700;border:2px solid #8cc9a0;background:#fff;color:#2f7d4a;border-radius:999px;padding:4px 16px 4px 10px;cursor:pointer;min-height:42px;display:flex;align-items:center;gap:4px}"+
".yomi .spk.on{background:#eaf7ee}"+
".yrate{display:inline-flex;align-items:center;gap:4px;font-size:13px;color:#2f7d4a;font-weight:700;margin-left:8px}"+
".yrate button{border:1.5px solid #bfe3cb;background:#fff;color:#2f7d4a;border-radius:999px;font:inherit;font-size:13px;min-width:40px;min-height:30px;white-space:nowrap;cursor:pointer}.yrate button.on{background:#5fb27a;border-color:#5fb27a;color:#fff}"+
".ysg{position:relative}"+
".ysg::after{content:'';position:absolute;left:0;bottom:-2px;height:3px;border-radius:2px;background:#f08bb0;width:0;pointer-events:none}"+
".ysg.rd::after{animation:yline var(--d,3s) linear forwards}.ysg.dn::after{width:var(--uw,100%);opacity:.35}"+
".ysg.rd{background:linear-gradient(rgba(255,240,246,.95),rgba(255,240,246,.95)) no-repeat;background-size:var(--uw,100%) 100%;border-radius:6px}"+
"body.tate .kv .ysg::after{left:auto;right:-3px;top:0;bottom:auto;width:3px;height:0}body.tate .kv .ysg.rd::after{animation-name:ylinev}body.tate .kv .ysg.dn::after{width:3px;height:var(--uw,100%)}"+
"body.tate .kv .ysg.rd{background-size:100% var(--uw,100%)}@keyframes ylinev{from{height:0}to{height:var(--uw,100%)}}"+
".kc-b.yfl{animation:yfl 1.6s ease-out 1}"+
"@keyframes yfl{0%{background:#ffe46b;box-shadow:0 0 0 0 rgba(255,200,40,.9)}60%{background:#ffe46b;box-shadow:0 0 0 8px rgba(255,200,40,0)}100%{background:rgba(255,228,107,.55)}}"+
".yarw{position:absolute;pointer-events:none;z-index:6;overflow:visible}"+
".yarw path{stroke-dasharray:1;stroke-dashoffset:1;animation:ydraw .45s ease-out forwards}"+
".yarw path.hd{animation-delay:.4s}"+
".kc.yplay .kfigs{position:sticky;z-index:4;background:#fffdf9;padding:4px 0;margin:0}"+
".kc.yplay .kfigs img{max-height:min(380px,38vh)}"+
".kc.yplay .kfigs figcaption{display:none}"+
".yfw{position:relative;display:inline-block;line-height:0}"+
".yfx{position:absolute;left:0;top:0;width:100%;height:100%;pointer-events:none;overflow:visible}"+
".yfw.on img{outline:3px solid "+RED+";outline-offset:-1px}"+
".yfx .s{animation:yblink 1s ease-in-out 3 both}.yfx .s.tx{animation:yshow .3s ease-out both}"+
".yfx .s.ln{stroke-dasharray:1;stroke-dashoffset:1;animation:ydraw .6s ease-out forwards,yblink 1s ease-in-out .6s 3}"+
".yfx .s.ar{stroke-dasharray:1;stroke-dashoffset:1;animation:ydraw .6s ease-out forwards,yblink 1s ease-in-out .6s 3}"+
".yfx .s.hd{opacity:0;animation:yshow .1s linear .55s forwards,yblink 1s ease-in-out .6s 3}"+
".yfx g.old{opacity:.0;transition:opacity .4s}"+
"@keyframes yline{from{width:0}to{width:var(--uw,100%)}}@keyframes ydraw{to{stroke-dashoffset:0}}@keyframes yshow{to{opacity:1}}"+
"@keyframes yblink{0%,100%{opacity:1}50%{opacity:.35}}";
document.head.appendChild(css);
const css2=document.createElement("style");css2.textContent=`
.yomi button,#ybar button{font:inherit;cursor:pointer;-webkit-tap-highlight-color:transparent;white-space:nowrap}
.yomi button:disabled,#ybar button:disabled{opacity:.35;cursor:default}
.yomi svg,#ybar svg{width:18px;height:18px;flex:none}
.yomi .o,#ybar .o{order:0}.yomi button span:empty,#ybar button span:empty{display:none}
body.ypause .ysg::after,body.ypause .yfx *,body.ypause .yarw *,body.ypause .kc-b{animation-play-state:paused!important}
.cnt{font-size:13px;font-weight:700;color:#c2577e;align-self:center}
#ypat{display:flex;flex-wrap:wrap;gap:8px 14px;align-items:center;background:#fff7e0;border:2px dashed #f0b400;border-radius:12px;padding:8px 10px;margin:8px 0}
#ypat .cmpl{background:#f0b400;color:#fff;font-weight:800;text-decoration:none;border-radius:999px;padding:7px 16px}
#ypat b{font-size:13px;color:#8a6100;margin-right:4px}
#ypat button{font:inherit;font-size:13px;font-weight:700;border:2px solid #f0c040;background:#fff;color:#7a5600;border-radius:999px;min-width:34px;padding:3px 8px;cursor:pointer;margin-right:3px}
#ypat button.on{background:#f0b400;border-color:#f0b400;color:#fff}
.yomi{outline:3px dashed transparent;outline-offset:4px;border-radius:12px}
#ycmp .yomi{outline-color:#f0b400}
#ycmp h2{font-size:1.25rem;margin:10px 0 4px}#ycmp p{margin:0 0 10px;line-height:1.7}#ycmp .mk{background:#fff1b8;padding:0 4px;border:2px dashed #f0b400;border-radius:6px}
.ycmph{display:flex;align-items:center;gap:10px;margin:26px 0 6px;font-size:1.15rem;font-weight:800;color:#5a4300}
.ycmph span{background:#f0b400;color:#fff;border-radius:10px;padding:4px 12px}.ycmph small{font-size:.8rem;font-weight:600;color:#8a6100}
.yquick{border:2px solid #f0d27a;border-radius:14px;background:#fffdf3;padding:8px;margin:6px 0 4px}
.yqh{font-size:13px;font-weight:800;color:#8a6100;margin:2px 4px 6px}
.yqr{display:flex;align-items:center;gap:10px;padding:8px 6px;border-top:1px dashed #f0d27a;text-decoration:none;color:inherit}
.yqn{flex:none;width:30px;height:30px;border-radius:50%;background:#f0b400;color:#fff;font-weight:800;display:flex;align-items:center;justify-content:center}
.yqb{flex:1;min-width:0;pointer-events:none}.yqb .yomi{margin:0!important;outline:none!important}.yqb .yp3,.yqb .yp5{display:block;width:100%}.yqg{flex:none;font-size:12px;font-weight:800;color:#b07a00}
.yq4{display:flex;flex-wrap:wrap;align-items:center;gap:6px;font-size:12px;color:#777;margin-top:6px}.yp4in{display:flex;flex-wrap:wrap;gap:5px}.yp4in .bb{min-height:38px;font-size:13px;padding:4px 8px}
.vpz{position:absolute;z-index:70;display:flex;gap:7px;background:#fff;border:1.2px solid #5e4329;border-radius:17px;padding:3px 7px;box-shadow:0 3px 10px rgba(0,0,0,.25);animation:ypin .18s ease-out}
.vpz button{position:relative;display:flex;align-items:center;gap:3px;font:900 7.8px "Zen Maru Gothic",sans-serif;white-space:nowrap;border:0;border-radius:14px;padding:1px 8px 1px 3px;cursor:pointer;min-height:25px}
.vpz button::after{content:"";position:absolute;inset:-6px}
.vpz svg{width:17px;height:17px;margin-left:2px}.vpz .r{background:#d8f3fb;color:#1a7894}.vpz .s{background:#ffc4d8;color:#b3265c}.vpz .e{background:#eee;color:#555}.vpz button{padding:0;width:30px;min-height:25px;justify-content:center}.vpz svg{margin:0}.vpz .s svg,.vpz .e svg{width:14px;height:14px}
.vpz button:active{filter:brightness(.92)}@media (max-width:520px){.vpz button{font-size:7.3px}}
@keyframes ypin{from{transform:scale(.7);opacity:0}to{transform:none;opacity:1}}
.yomi.yprev{display:inline-flex;margin:0!important;outline:none!important;pointer-events:none}
.yqt{border-collapse:collapse;margin:6px 0 10px;background:#fff;border:2px solid #f0d27a;border-radius:12px;font-size:13px}
.yqt th,.yqt td{padding:8px 12px;text-align:center;border-bottom:1px dashed #f0d27a}.yqt th{color:#8a6100;font-size:12px}.yqt th small{font-weight:500}
.yqt .yqnm{text-align:left;white-space:nowrap;font-weight:700;color:#5a4300}.yqt .yqnm b{display:inline-flex;width:24px;height:24px;border-radius:50%;background:#f0b400;color:#fff;align-items:center;justify-content:center;margin-right:6px}
.yqt a{color:#b07a00;font-weight:800;text-decoration:none;font-size:12px;white-space:nowrap}
@media (max-width:480px){.yqt th,.yqt td{padding:6px 3px}.yqt .yqnm{font-size:10px;white-space:normal;width:52px}.yqt .yqnm b{display:flex;margin:0 0 2px}.yqt th{font-size:11px}}
.yomi:has(.ib){display:flex;margin:0 0 8px}.yomi.yans{display:inline-flex;margin:0 0 0 10px;vertical-align:middle;outline:none!important}
.yans .ib1{height:26px;padding:0 7px 0 6px;border-width:1.5px}.yans .ib1 .sp{width:16px;height:16px}.yans .ib1 .st{width:11px;height:11px}
.yans .ib1{background:#4fa86c;border-color:#3f9a5f;color:#fff;box-shadow:0 2px 0 #3a8655}.yans .ib1:hover,.yans .ib1.on{background:#3f9a5f}.yans .ib1 svg *{stroke:#fff}.yans .ib1 svg [fill]:not([fill=none]){fill:#fff}
.ib{display:inline-flex;align-items:center;justify-content:center;gap:1px;cursor:pointer;padding:0;line-height:0;position:relative}
.ib::after{content:"";position:absolute;inset:-7px}
.ib svg{flex:none}
.ib1{height:30px;padding:0 9px 0 7px;border-radius:999px;border:2px solid #8cc9a0;background:#fff;color:#3f9a5f}.ib1 .sp{width:19px;height:19px}.ib1 .st{width:13px;height:13px}
.yomi.on .ib1{background:#eaf7ee}
.ib2{height:30px;padding:0 10px 0 8px;border-radius:999px;border:none;background:#5fb27a;color:#fff;box-shadow:0 2px 0 #3f8c58}.ib2 .sp{width:19px;height:19px}.ib2 .st{width:13px;height:13px}
.yomi.on .ib2{background:#2f7d4a}
.ib3{width:34px;height:34px;border-radius:50%;border:2px solid #8cc9a0;background:#fff;color:#3f9a5f}.ib3 .sp{width:20px;height:20px;margin-right:2px}
.ib3 .bd{position:absolute;right:-5px;bottom:-4px;width:17px;height:17px;border-radius:50%;background:#e8457f;color:#fff;display:flex;align-items:center;justify-content:center;border:2px solid #fff}.ib3 .bd svg{width:9px;height:9px}
.ib4{height:30px;border-radius:8px;border:2px solid #8cc9a0;background:#fff;color:#3f9a5f;padding:0 7px;gap:6px}.ib4 .sp{width:18px;height:18px}.ib4 .st{width:12px;height:12px;color:#e8457f}.ib4 .sep{width:1.5px;height:18px;background:#cfe9d8}
.ib5{height:28px;padding:0 6px;border:none;background:transparent;color:#3f9a5f;border-radius:8px}.ib5 .sp{width:22px;height:22px}.ib5 .st{width:13px;height:13px;color:#e8457f}
.ib5:hover,.yomi.on .ib5{background:#eaf7ee}
/* 1 4つならび */
.yp1{display:flex;gap:8px;flex-wrap:wrap;margin:0 0 12px;padding:4px}
.b1{display:flex;align-items:center;gap:5px;font-size:15px;font-weight:800;border-radius:999px;padding:6px 14px;min-height:44px;border:2px solid;background:#fff}
.b1.bp{border-color:#5fb27a;color:#2f7d4a;padding-left:11px}.yomi.on .b1.bp{background:#eaf7ee}
.b1.bv,.b1.bn{border-color:#7fb3e0;color:#2a6bb0}
.b1.bx{border-color:#d9534f;color:#d9534f}
/* 2 まるボタン */
.yp2{display:flex;align-items:flex-start;gap:14px;margin:0 0 12px;padding:4px}
.c2g{display:flex;flex-direction:column;align-items:center;gap:3px}.c2g small{font-size:12px;color:#555;font-weight:700}
.c2{border:none;border-radius:50%;display:flex;align-items:center;justify-content:center;width:48px;height:48px;background:#fff;border:2px solid #7fb3e0;color:#2a6bb0}
.c2.cp{width:58px;height:58px;margin-top:-5px;background:#5fb27a;border:none;color:#fff;box-shadow:0 3px 0 #3f8c58}.c2.cp svg{width:26px;height:26px}.c2.cp i{display:flex}.c2.cp svg path:not([stroke]),.seg .sp svg path:not([stroke]),.k5.kp svg path:not([stroke]){fill:#fff}.c2.cp svg path[stroke],.seg .sp svg path[stroke],.k5.kp svg path[stroke]{stroke:#fff;fill:none}
.c2.cx{border-color:#d9534f;color:#d9534f}
.yp2 .cnt{margin-top:14px}
/* 3 ひとつの帯 */
.yp3{margin:0 0 12px;max-width:520px;padding:4px}
.seg{display:flex;border:2px solid #5fb27a;border-radius:14px;overflow:hidden;background:#fff}
.seg button{flex:1 1 0;min-width:0;display:flex;align-items:center;justify-content:center;gap:4px;border:none;background:#fff;font-size:15px;font-weight:800;min-height:48px;color:#2a6bb0}
.seg button+button{border-left:2px solid #cfe9d8}
.seg .sp{color:#fff;background:#5fb27a;flex:1.3 1 0}.seg .sx{color:#d9534f;flex:.8 1 0}
.dots{display:flex;gap:6px;justify-content:center;margin-top:7px}.dots i{width:10px;height:10px;border-radius:50%;background:#e2e6ea}.dots i.d{background:#f6b8cf}.dots i.c{background:#e8457f;transform:scale(1.3)}
/* 4 下にプレーヤー */
.yp4{display:flex;gap:10px;margin:0 0 12px;padding:4px}
#ybar{position:fixed;left:0;right:0;bottom:0;z-index:50;background:#fff;border-top:3px solid #5fb27a;box-shadow:0 -4px 16px rgba(0,0,0,.12)}
#ybar .yb{display:flex;align-items:center;justify-content:center;gap:8px;max-width:900px;margin:0 auto;padding:8px 12px}
#ybar .yt{font-size:14px;color:#c2577e;white-space:nowrap}
.bb{display:flex;align-items:center;gap:4px;font-size:15px;font-weight:800;border-radius:12px;padding:6px 12px;min-height:48px;border:2px solid;background:#fff}
.bb.bp{border-color:#5fb27a;color:#2f7d4a}.bb.bv,.bb.bn{border-color:#7fb3e0;color:#2a6bb0}.bb.bx{border-color:#d9534f;color:#d9534f}
body.yon.p4{padding-bottom:80px}
/* 5 大きいカード */
.yp5{margin:0 0 12px;padding:4px}
.card5{border:2px solid #cfe9d8;border-radius:16px;padding:10px;background:#f7fcf8;max-width:560px}
.r5{display:flex;gap:8px}
.k5{flex:1 1 0;min-width:0;display:flex;align-items:center;justify-content:center;gap:6px;font-size:16px;font-weight:800;border-radius:14px;min-height:60px;border:2px solid #7fb3e0;background:#fff;color:#2a6bb0}
.k5.kp{flex:1.3 1 0;background:#5fb27a;border-color:#5fb27a;color:#fff}
.f5{display:flex;align-items:center;justify-content:space-between;margin-top:8px}.t5{font-size:13px;color:#5b7a66;font-weight:700}
.k5s{display:flex;align-items:center;gap:4px;font-size:13px;font-weight:800;border:2px solid #d9534f;color:#d9534f;background:#fff;border-radius:999px;padding:3px 12px;min-height:34px}
@media (max-width:480px){.yqg{display:none}.yqr{gap:6px}.seg button{flex-direction:column;gap:1px;font-size:11px!important;min-height:52px;padding:2px 0}.seg button .o{order:2}.seg button svg{width:17px!important;height:17px!important}.k5{flex-direction:column;gap:2px;min-height:58px;font-size:12px!important}.k5 .o{order:2}.r5{gap:5px}.card5{padding:7px}.yp1{gap:5px}.b1{padding:5px 9px;font-size:13px;gap:3px;min-height:42px}.seg button{font-size:13px;gap:2px}.k5{font-size:14px}.yomi svg,#ybar svg{width:15px;height:15px}
 .yp2{gap:10px}.bb{padding:5px 8px;font-size:13px}#ybar .yb{gap:5px;padding:8px 6px}}
`;document.head.appendChild(css2);
function el(n,a){const e=document.createElementNS(NS,n);for(const k in a)e.setAttribute(k,a[k]);return e}
function segs(kb){const out=[];const m=kb.querySelector(".kx-miru");if(m)out.push(m);
  const t=kb.querySelector(".kx-toku");if(t){const li=t.querySelectorAll(":scope > ol > li");if(li.length)li.forEach(x=>out.push(x));else out.push(t)}
  const o=kb.querySelector(".kx-oboeru");if(o)out.push(o);return out}
/* 図のうえにSVGを重ねる */
function figLayer(kc){const img=kc.querySelector(".kfigs img");if(!img)return null;
  let w=img.parentElement;if(!w.classList.contains("yfw")){w=document.createElement("span");w.className="yfw";img.parentElement.insertBefore(w,img);w.appendChild(img)}
  let s=w.querySelector(".yfx");if(!s){s=el("svg",{class:"yfx",preserveAspectRatio:"none"});w.appendChild(s)}
  const vb=()=>{if(img.naturalWidth)s.setAttribute("viewBox","0 0 "+img.naturalWidth+" "+img.naturalHeight)};img.loading="eager";vb();if(!img.naturalWidth)img.addEventListener("load",vb,{once:true});return {w,s,img,vb}}
function shape(F,o,sc){const c=o.b?BLUE:RED,sw=4*sc,g=F.cur;let e;
  if(o.r){const[x0,y0,x1,y1]=o.r;e=el("rect",{x:x0,y:y0,width:x1-x0,height:y1-y0,rx:4*sc,fill:"rgba(255,236,110,.38)",stroke:c,"stroke-width":sw,class:"s"})}
  else if(o.o){const[cx,cy,rx,ry]=o.o;e=el("ellipse",{cx,cy,rx:rx+2*sc,ry:ry+2*sc,fill:"rgba(255,236,110,.38)",stroke:c,"stroke-width":sw,class:"s"})}
  else if(o.l){const p=o.l;let d="M"+p[0]+" "+p[1];for(let i=2;i<p.length;i+=2)d+=" L"+p[i]+" "+p[i+1];
    g.appendChild(el("path",{d,fill:"none",stroke:"rgba(255,230,80,.75)","stroke-width":12*sc,"stroke-linecap":"round","stroke-linejoin":"round",pathLength:1,class:"s ln"}));
    e=el("path",{d,fill:"none",stroke:c,"stroke-width":5*sc,"stroke-linecap":"round","stroke-linejoin":"round",pathLength:1,class:"s ln"})}
  else if(o.a||o.c){let d,x0,y0,x1,y1,a0,a1;
    if(o.a){[x0,y0,x1,y1]=o.a;d="M"+x0+" "+y0+" L"+x1+" "+y1;a1=Math.atan2(y1-y0,x1-x0);a0=a1+Math.PI}
    else{const[cx,cy,r,s0,s1]=o.c,R=v=>v*Math.PI/180;x0=cx+r*Math.cos(R(s0));y0=cy+r*Math.sin(R(s0));x1=cx+r*Math.cos(R(s1));y1=cy+r*Math.sin(R(s1));
      d="M"+x0+" "+y0+" A"+r+" "+r+" 0 "+((s1-s0)>180?1:0)+" 1 "+x1+" "+y1;a1=R(s1)+Math.PI/2;a0=R(s0)-Math.PI/2}
    g.appendChild(el("path",{d,fill:"none",stroke:c,"stroke-width":5*sc,"stroke-linecap":"round",pathLength:1,class:"s ar"}));
    const hd=(x,y,a)=>{const L=16*sc,W=.45;return el("path",{d:"M"+x+" "+y+" L"+(x-L*Math.cos(a-W))+" "+(y-L*Math.sin(a-W))+" L"+(x-L*Math.cos(a+W))+" "+(y-L*Math.sin(a+W))+"Z",fill:c,class:"s hd"})};
    g.appendChild(hd(x1,y1,a1));if(o.d==2)g.appendChild(hd(x0,y0,a0));return}
  else if(o.p){e=el("polygon",{points:o.p.join(" "),fill:o.b?"rgba(31,111,224,.22)":"rgba(232,23,74,.2)",stroke:c,"stroke-width":2.5*sc,class:"s"})}
  else if(o.t){const[x,y,txt]=o.t;e=el("text",{x,y,"font-size":(o.z||15),"font-weight":900,fill:c,stroke:"#fff","stroke-width":4,"paint-order":"stroke","text-anchor":o.an||"middle","dominant-baseline":"middle","font-family":"'Zen Maru Gothic',sans-serif",class:"s tx"});e.textContent=txt}
  if(e)g.appendChild(e)}
function figClear(F,list){if(!F)return;F.vb();if(F.cur){const o=F.cur;o.classList.add("old");setTimeout(()=>o.remove(),450)}
  F.cur=el("g",{});F.s.appendChild(F.cur);F.w.classList.toggle("on",!!(list&&list.length))}
function figSc(F){F.vb();return (F.img.naturalWidth||600)/Math.max(200,F.img.clientWidth||600)}
/* 文の大事な所に、左上から矢印 */
function txtArrow(m){const r=m.getBoundingClientRect(),X=r.left+scrollX,Y=r.top+scrollY;
  const s=el("svg",{class:"yarw",width:60,height:44,viewBox:"0 0 60 44"});s.style.left=(X-50)+"px";s.style.top=(Y-36)+"px";
  s.appendChild(el("path",{d:"M4 4 Q20 6 48 34",fill:"none",stroke:RED,"stroke-width":3.5,"stroke-linecap":"round",pathLength:1}));
  s.appendChild(el("path",{d:"M52 39 L37 33 L46 25 Z",fill:RED,class:"hd",pathLength:1,style:"stroke:"+RED+";stroke-width:1"}));
  document.body.appendChild(s);return s}
function navH(){const n=document.querySelector(".dnav");return n&&getComputedStyle(n).display!="none"?Math.ceil(n.getBoundingClientRect().height):0}
function keepX(e){const k=e.closest(".kv");if(!k||!TATE(e))return;const kr=k.getBoundingClientRect(),r=e.getBoundingClientRect();if(r.right>kr.right-6||r.left<kr.left+6)k.scrollBy({left:(r.right-kr.right)+24,behavior:"smooth"})}
function keep(e,kc){keepX(e);const fig=kc.querySelector(".kfigs");const top=(fig&&kc.classList.contains("yplay")?fig.getBoundingClientRect().bottom:navH())+12;
  const r=e.getBoundingClientRect(),bot=innerHeight-16-(document.getElementById("ybar")?80:0);if(r.top<top||r.bottom>bot){const want=top+Math.max(0,(bot-top-r.height)/3);scrollBy({top:r.top-want,behavior:"smooth"})}}

/* ===== 再生：1行（区切り）ずつ読んで止まる。もどる・すすむで前後の行へ ===== */
const AU=new Audio();let PL=null,EV=[],EI=0,RAF=0;AU.addEventListener("play",()=>paint());AU.addEventListener("pause",()=>paint());
function loop(){if(!PL)return;const t=AU.currentTime;while(EI<EV.length&&EV[EI].t<=t)EV[EI++].f();
  const L=PL.A.l[PL.k];if(L&&!AU.paused&&t>=L[1]+.12){AU.pause();PL.done=true;paint()}
  RAF=requestAnimationFrame(loop)}
function stop(){AU.pause();cancelAnimationFrame(RAF);EV=[];EI=0;if(PL){const P=PL;P.S.forEach(s=>s.classList.remove("rd","dn","ysg"));
  P.kc.classList.remove("yplay","yon","ypause");document.body.classList.remove("ypause","yon");P.arw.forEach(a=>a.remove());
  if(P.F){P.F.s.innerHTML="";P.F.cur=null;P.F.w.classList.remove("on")}}PL=null;paint()}
/* 下線は文字のある所まで */
function TATE(e){return document.body.classList.contains("tate")&&!!e.closest(".kv")}
function uw(e){const er=e.getBoundingClientRect(),rg=document.createRange();rg.selectNodeContents(e);if(TATE(e)){let B=er.top;for(const r of rg.getClientRects())if(r.height>0)B=Math.max(B,r.bottom);return Math.max(20,Math.min(er.height,B-er.top+4))}let R=er.left;for(const r of rg.getClientRects())if(r.width>0)R=Math.max(R,r.right);return Math.max(20,Math.min(er.width,R-er.left+4))}
function begin(kc){stop();const kb=kc.querySelector(".kxbody"),no=kb.dataset.q,A=window.AUD&&window.AUD[no];if(!A)return Promise.resolve(false);
  const S=segs(kb);S.forEach(s=>s.classList.add("ysg"));const FXq=(window.FX||{})[no];const F=FXq?figLayer(kc):null;
  PL={kc,S,F,A,no,k:0,done:false,arw:[]};kc.classList.add("yon");document.body.classList.add("yon");
  if(F&&!document.body.classList.contains("tate")){kc.classList.add("yplay");kc.querySelector(".kfigs").style.top=navH()+"px";const r=kc.querySelector(".kfigs").getBoundingClientRect();if(r.top<navH()||r.top>innerHeight*.5)scrollBy({top:r.top-navH()-8,behavior:"smooth"})}
  EV=[];A.l.forEach((t,k)=>{const e=S[k];if(!e)return;const d=t[1]-t[0],L=FXq&&FXq[k];
    EV.push({t:t[0],f:()=>{PL.k=k;PL.arw.forEach(a=>a.remove());PL.arw=[];S.forEach((s,j)=>{s.classList.remove("rd");s.classList.toggle("dn",j<k)});
      e.style.setProperty("--d",(d/RATE)+"s");e.style.setProperty("--uw",uw(e)+"px");void e.offsetWidth;e.classList.add("rd");keep(e,kc);figClear(F,L);paint()}});
    if(F&&L)L.forEach(o=>EV.push({t:t[0]+(o.at||0)*d+.001,f:()=>shape(F,o,figSc(F))}));
    if(t.length>2)EV.push({t:t[2],f:()=>{const ms=[...e.querySelectorAll(".kc-b")];ms.forEach(m=>{m.classList.remove("yfl");void m.offsetWidth;m.classList.add("yfl")});if(ms[0])PL.arw.push(txtArrow(ms[0]))}})});
  EV.sort((a,b)=>a.t-b.t);const P0=PL;RAF=requestAnimationFrame(loop);paint();
  /* 音声はまるごと読みこんでから使う（どのサーバーでも途中から再生できるように） */
  return (BL[A.f]?Promise.resolve(BL[A.f]):fetch(A.f).then(r=>r.blob()).then(b=>BL[A.f]=URL.createObjectURL(b)).catch(()=>A.f)).then(u=>{if(PL!==P0)return false;AU.src=u;AU.playbackRate=RATE;return true})}
const BL={};
function go(k){if(!PL)return;const l=PL.A.l;k=Math.max(0,Math.min(l.length-1,k));const t0=l[k][0];if(PL.F&&!document.body.classList.contains("tate")&&!PL.kc.classList.contains("yplay")){PL.kc.classList.add("yplay");PL.kc.querySelector(".kfigs").style.top=navH()+"px"}
  EI=EV.findIndex(e=>e.t>=t0-.0005);if(EI<0)EI=EV.length;PL.k=k;PL.done=false;
  PL.kc.classList.remove("ypause");document.body.classList.remove("ypause");
  const doPlay=()=>{AU.currentTime=Math.max(0,t0-.02);AU.playbackRate=RATE;AU.play().catch(()=>{})};
  if(AU.readyState>=1)doPlay();else AU.addEventListener("loadedmetadata",doPlay,{once:true});paint()}
function main(kc){if(!PL||PL.kc!==kc){begin(kc).then(ok=>ok&&go(0));return}
  if(PL.done){stop();return}
  if(AU.paused){AU.play();PL.kc.classList.remove("ypause");document.body.classList.remove("ypause")}else{AU.pause();PL.kc.classList.add("ypause");document.body.classList.add("ypause")}paint()}
function step(kc,d){if(!PL||PL.kc!==kc){begin(kc).then(ok=>ok&&go(0));return}go(PL.k+d)}

/* ===== ボタン（5パターン） ===== */
const NAMES=["","白いピル","緑のピル","丸＋小さい三角","2つに分けた四角","わくなし"];
let PAT=1;   /* みや決定 2026-12-29：白いピル */
const I={play:"<svg viewBox='0 0 24 24'><path d='M7 5l12 7-12 7z' fill='currentColor'/></svg>",pause:"<svg viewBox='0 0 24 24'><path d='M6 5h4v14H6zM14 5h4v14h-4z' fill='currentColor'/></svg>",
 stop:"<svg viewBox='0 0 24 24'><rect x='6' y='6' width='12' height='12' rx='2' fill='currentColor'/></svg>",
 prev:"<svg viewBox='0 0 24 24'><path d='M6 5h2.5v14H6zM20 5v14L9.5 12z' fill='currentColor'/></svg>",next:"<svg viewBox='0 0 24 24'><path d='M15.5 5H18v14h-2.5zM4 5v14l10.5-7z' fill='currentColor'/></svg>",
 again:"<svg viewBox='0 0 24 24'><path d='M12 5a7 7 0 1 1-6.6 4.7' stroke='currentColor' stroke-width='2.6' fill='none' stroke-linecap='round'/><path d='M3 4.5l2.6 5.6 5.4-2.8z' fill='currentColor'/></svg>",spk:SPK};
const B=(a,c,ic,t)=>"<button data-act='"+a+"' class='"+c+"'>"+ic+"<span>"+t+"</span></button>";
/* 小さいスピーカーボタン（文字なし：スピーカー＋再生の三角）5パターン */
const SP="<svg class='sp' viewBox='0 0 24 24'><path d='M3 9v6h4l5 4V5L7 9H3z' fill='currentColor'/><path d='M15.5 8.5a5 5 0 0 1 0 7M18 6a8.5 8.5 0 0 1 0 12' stroke='currentColor' stroke-width='2' fill='none' stroke-linecap='round'/></svg>";
const ST={play:"<svg class='st' viewBox='0 0 24 24'><path d='M7 4.5l13 7.5-13 7.5z' fill='currentColor'/></svg>",pause:"<svg class='st' viewBox='0 0 24 24'><path d='M6 5h4.2v14H6zM13.8 5H18v14h-4.2z' fill='currentColor'/></svg>",stop:"<svg class='st' viewBox='0 0 24 24'><rect x='5.5' y='5.5' width='13' height='13' rx='2' fill='currentColor'/></svg>"};
function html(p){return "<button data-act='main' class='ib ib"+p+"' aria-label='読み上げ' title='読み上げ'></button>"}
function icon(p,st){const t=ST[st];if(p==3)return SP+"<i class='bd'>"+t+"</i>";if(p==4)return SP+"<i class='sep'></i>"+t;return SP+t}
const VMK={r:'<svg viewBox="0 0 40 40" fill="none" stroke="currentColor" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"><path d="M31.5 13.5A13 13 0 1 0 33 23"/><path d="M33 5v9h-9" /></svg>',s:'<svg viewBox="0 0 40 40"><path d="M12 7l22 13-22 13z" fill="currentColor" stroke="currentColor" stroke-width="3" stroke-linejoin="round"/></svg>',e:'<svg viewBox="0 0 40 40"><rect x="9" y="9" width="22" height="22" rx="4" fill="currentColor"/></svg>'};
/* 1行読み終わったら、その文の右下に小さく くりかえす・すすむ（歴史・地理の流れサイトと同じ形） */
function vpzoff(){document.querySelectorAll(".vpz").forEach(x=>x.remove())}
function vpzpos(){const b=document.querySelector(".vpz");if(!b||!PL)return;const t=PL.S[PL.k];if(!t)return;const r=t.getBoundingClientRect(),W=document.documentElement.clientWidth,x=r.left+uw(t)+8;
  if(TATE(t)){const kr=t.closest(".kv").getBoundingClientRect();let L=Math.max(kr.left+2,Math.min(r.left,kr.right-b.offsetWidth-2));b.style.left=(Math.max(4,L)+scrollX)+"px";b.style.top=(Math.min(r.top+uw(t)+6,kr.bottom+4)+scrollY)+"px";return}
  if(x+b.offsetWidth<=W-4){b.style.left=(x+scrollX)+"px";b.style.top=(r.bottom-b.offsetHeight-2+scrollY)+"px"}   /* 文の右に入るときは、文の右どなり */
  else{b.style.left=Math.max(4,W-b.offsetWidth-4+scrollX)+"px";b.style.top=(r.bottom+2+scrollY)+"px"}}
function vpz(){vpzoff();if(!PL||!PL.done)return;const k=PL.k,n=PL.A.l.length,b=document.createElement("div");b.className="vpz";
  b.innerHTML="<button type='button' class='r' data-z='0' aria-label='くりかえす' title='くりかえす'>"+VMK.r+"</button>"+(k<n-1?"<button type='button' class='s' data-z='1' aria-label='すすむ' title='すすむ'>"+VMK.s+"</button>":"<button type='button' class='e' data-z='end' aria-label='おわり' title='おわり'>"+VMK.e+"</button>");
  document.body.appendChild(b);vpzpos();const r=b.getBoundingClientRect();if(r.bottom>innerHeight-10-(document.getElementById("ybar")?80:0))scrollBy({top:r.bottom-innerHeight+90,behavior:"smooth"})}
addEventListener("resize",vpzpos);addEventListener("scroll",e=>{if(e.target&&e.target.classList&&e.target.classList.contains("kv"))vpzpos()},true);
function lbl(on,pa,dn){return !on?[I.play,"読み上げ"]:dn?[I.stop,"停止"]:pa?[I.play,"つづき"]:[I.pause,"一時停止"]}
function paint(){
  document.querySelectorAll(".yomi").forEach(y=>{const p=+y.dataset.p,kc=y.closest(".kc"),on=!!(PL&&PL.kc===kc),dn=on&&PL.done,pa=on&&AU.paused&&!dn;
    const st=y.dataset.st||(!on||pa?"play":dn?"stop":"pause");y.classList.toggle("on",on);
    y.querySelectorAll("[data-act=main]").forEach(m=>{if(m.dataset.st!==st){m.innerHTML=icon(p,st);m.dataset.st=st}})});
  if(PL&&PL.done){if(!document.querySelector('.vpz')||document.querySelector('.vpz').dataset.k!=PL.k){vpz();const z=document.querySelector('.vpz');if(z)z.dataset.k=PL.k}}else vpzoff()}
function act(a,kc){if(a=="main")main(kc);else if(a=="prev")step(kc,-1);else if(a=="next")step(kc,1);else if(a=="stop"){if(PL)stop()}}
function rates(){document.querySelectorAll(".yrate").forEach(e=>e.innerHTML="はやさ"+[0.8,0.9,1.0,1.1].map(r=>"<button data-yr='"+r+"' class='"+(r==RATE?"on":"")+"'>"+r.toFixed(1)+"</button>").join(""))}
function patBar(){return;const lv=document.querySelector(".lvbar");if(!lv||window.YCMP)return;let b=document.getElementById("ypat");
  if(!b){lv.insertAdjacentHTML("beforebegin","<div id='ypat'></div>");b=document.getElementById("ypat")}
  b.innerHTML="<a class='cmpl' href='cmp.html'>▶ 5つのスピーカーボタンを、ならべてくらべる</a><span><b>このページのボタン：</b>"+[1,2,3,4,5].map(i=>"<button data-yp='"+i+"' class='"+(i==PAT?"on":"")+"'>"+i+"</button>").join("")+"</span>"}
function add(){if(window.YCMP&&!cmpDone())return;
  document.querySelectorAll(".kxbody").forEach(kb=>{const kc=kb.closest(".kc");if(!kc||kc.querySelector(".kv .yomi"))return;
    if(!(window.AUD||{})[kb.dataset.q])return;const an=kc.querySelector(".ans");const h="<span class='yomi yp1 yans' data-p='1'>"+html(1)+"</span>";
    if(an)an.insertAdjacentHTML("beforeend",h);else kb.insertAdjacentHTML("beforebegin",h)});   /* 答えの右に小さく */
  const lv=document.querySelector(".lvbar");if(lv&&!lv.querySelector(".yrate")){lv.insertAdjacentHTML("beforeend","<span class='yrate'></span>");rates()}
  if(!document.getElementById("ypat"))patBar();paint()}
/* くらべるページ：同じ問題を5つならべる */
function cmpDone(){if(document.getElementById("ycmp"))return true;const Q=new URLSearchParams(location.search).get("q")||"1-(4)";
  const kb=[...document.querySelectorAll(".kxbody")].find(k=>k.dataset.q==Q);if(!kb)return false;const kc=kb.closest(".kc"),M=document.getElementById("main");
  const box=document.createElement("div");box.id="ycmp";box.innerHTML="<h2>スピーカーボタン　5パターン</h2><p>文字なしの小さいボタンです。下の表で、止まっているとき・読んでいるとき・読み終わったときの形を見くらべられます。その下に同じ問題を5つならべたので、押してためしてください。</p>";
  const cell=(p,st)=>"<span class='yomi yp"+p+" yprev' data-p='"+p+"' data-st='"+st+"'>"+html(p)+"</span>";
  box.innerHTML+="<table class='yqt'><tr><th></th><th>止まっている<br><small>（押すと読む）</small></th><th>読んでいる<br><small>（押すと一時停止）</small></th><th>行の終わり<br><small>（押すと停止）</small></th><th></th></tr>"+[1,2,3,4,5].map(p=>"<tr><td class='yqnm'><b>"+p+"</b>"+NAMES[p]+"</td><td>"+cell(p,"play")+"</td><td>"+cell(p,"pause")+"</td><td>"+cell(p,"stop")+"</td><td><a href='#yc"+p+"'>ためす↓</a></td></tr>").join("")+"</table>";
  for(let p=1;p<=5;p++){const c=kc.cloneNode(true);c.removeAttribute("id");c.dataset.yp=p;c.querySelectorAll(".yomi").forEach(x=>x.remove());const h=document.createElement("div");h.className="ycmph";h.id="yc"+p;h.innerHTML="<span>パターン "+p+"</span>"+NAMES[p];box.appendChild(h);box.appendChild(c)}
  [...M.children].forEach(e=>e.style.display="none");M.insertBefore(box,M.firstChild);document.querySelectorAll(".dnav,.lvbar,#ypat").forEach(e=>e.style.display="none");return true}
/* 図のポップアップは、図とボタンの外をタッチすると消える（くりかえす・すすむでまた出る） */
document.addEventListener("click",e=>{if(!PL||!PL.kc.classList.contains("yplay"))return;if(e.target.closest(".kfigs,.vpz,.yomi,#ybar,button,a,input,select,[data-act],[data-yp],[data-yr]"))return;PL.kc.classList.remove("yplay");if(PL.F){PL.F.s.innerHTML="";PL.F.cur=null;PL.F.w.classList.remove("on")}},true);
document.addEventListener("click",e=>{const z=e.target.closest(".vpz [data-z]");if(z&&PL){const v=z.dataset.z;if(v=="end")stop();else go(PL.k+(+v));return}
  const b=e.target.closest("[data-act]");if(b){const kc=b.closest(".kc")||(PL&&PL.kc);if(kc)act(b.dataset.act,kc);return}
  const p=e.target.closest("[data-yp]");if(p){stop();PAT=+p.dataset.yp;localStorage.setItem("nkYomiPat2",PAT);patBar();add();return}
  const r=e.target.closest("[data-yr]");if(r){RATE=+r.dataset.yr;localStorage.setItem("nkYomiRate",RATE);if(PL)AU.playbackRate=RATE;rates();return}
  if(e.target.closest(".easy,.lvbar button"))stop()});
setInterval(()=>{const n=document.querySelectorAll(".kxbody").length+"/"+document.querySelectorAll(".yomi").length;if(n!==add.n){add.n=n;add()}},600);
})();
