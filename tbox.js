/* 解説の下の「○ できた／✕ まちがえた／先生に質問」ボックスと、トップの「解きなおし」「先生に質問」ボックス（みや指示 2026-12-28、千葉ドリルをまねる）。
   ふつう解説（k.html）・ていねい解説（r1-kaisetsu.html）・トップで使う。core.js がなくても動く（ていねい解説は core.js を読まない）。
   記録は core.js と同じところ（nkRec_<名前>）に入れる：r＝"o"（できた）／"x"（まちがえた）、ask＝1（先生に質問）・askT＝入れた時刻。
   設問のidは「年度＋教科の1文字＋問題番号」（例 R1m1-(1)①）。質問の数は TB.askN() で数えられる（ドミトリーの「Q9」用）。 */
(function(){
const TB={};
const LS={get(k,d){try{const v=localStorage.getItem(k);return v?JSON.parse(v):d}catch(e){return d}},set(k,v){try{localStorage.setItem(k,JSON.stringify(v))}catch(e){}}};
TB.PRE={math:"m",eng:"e",sci:"s",soc:"c",jpn:"j"};
TB.SUBJ=[["math","数学"],["eng","英語"],["sci","理科"],["soc","社会"],["jpn","国語"]];
const KEY={m:"math",e:"eng",s:"sci",c:"soc",j:"jpn"};
TB.id=(y,s,no)=>y+TB.PRE[s]+no;
TB.subjOf=id=>KEY[(String(id).match(/^[A-Z]\d+([a-z])/)||[])[1]];
TB.yearOf=id=>(String(id).match(/^([A-Z]\d+)/)||[])[1];
const name=()=>window.NK?NK.name():(LS.get("nkName","")||(()=>{let d=LS.get("nkDev","");if(!d){d="端末-"+Math.random().toString(36).slice(2,8);LS.set("nkDev",d)}return d})());
TB.recs=()=>window.NK?NK.recs():LS.get("nkRec_"+name(),{});
TB.get=id=>TB.recs()[id]||null;
TB.set=function(id,o){
  if(window.NK){NK.setRec(id,o);return}
  const R=TB.recs();R[id]=Object.assign(R[id]||{},o,{t:Date.now()});LS.set("nkRec_"+name(),R);
  const q=LS.get("nkQ",[]);q.push(Object.assign({name:name(),page:"teinei",time:new Date().toISOString(),qid:id},o));LS.set("nkQ",q.slice(-500));  /* 送るのは、つぎにカコモンのページを開いたとき */
};
const bad=r=>r&&(r.r==="x"||r.r==="s");
TB.isX=id=>bad(TB.get(id));
TB.isAsk=id=>{const r=TB.get(id);return !!(r&&r.ask)};
TB.askN=y=>{const R=TB.recs();return Object.keys(R).filter(id=>R[id]&&R[id].ask&&(!y||TB.yearOf(id)===y)).length};
TB.xN=y=>{const R=TB.recs();return Object.keys(R).filter(id=>bad(R[id])&&(!y||TB.yearOf(id)===y)).length};
/* 教科ごとの数 */
TB.by=(y,f)=>{const R=TB.recs(),c={};Object.keys(R).forEach(id=>{if(TB.yearOf(id)!==y||!f(R[id]))return;const s=TB.subjOf(id);if(s)c[s]=(c[s]||0)+1});return c};

/* 1問ぶんのボックス。meta＝{subj:"数学",rate:正答率}（記録シート用） */
TB.box=(id,meta)=>"<div class='tbj' data-tb='"+id+"'"+(meta?" data-m='"+JSON.stringify(meta).replace(/'/g,"&#39;")+"'":"")+"><button class='o' data-j='o'><i>○</i>できた</button><button class='x' data-j='x'><i>✕</i>まちがえた</button><button class='ask' data-j='ask'></button></div>";
TB.paint=function(root){(root||document).querySelectorAll(".tbj").forEach(el=>{const r=TB.get(el.dataset.tb)||{};
  el.querySelector(".o").classList.toggle("sel",r.r==="o");el.querySelector(".x").classList.toggle("sel",bad(r));
  const a=el.querySelector(".ask");a.classList.toggle("sel",!!r.ask);a.innerHTML=r.ask?"質問に<br>入れた":"先生に<br>質問"})};
document.addEventListener("click",e=>{const b=e.target.closest(".tbj button");if(!b)return;const el=b.closest(".tbj"),id=el.dataset.tb,r=TB.get(id)||{};
  let m={};try{m=JSON.parse(el.dataset.m||"{}")}catch(x){}
  if(b.dataset.j==="ask"){const on=!r.ask;TB.set(id,Object.assign({ask:on?1:0,askT:on?Date.now():0},m))}
  else{const j=b.dataset.j,now=j==="x"?bad(r):r.r==="o";TB.set(id,Object.assign({r:now?"":j},m))}
  TB.paint(el.parentNode);document.dispatchEvent(new CustomEvent("tbchange",{detail:{id}}))});

/* トップの2つのボックス。go＝{x:教科→URL, xall:URL, q:教科→URL, qall:URL} */
TB.two=function(y,go){
  const one=(cls,nm,c,f,all)=>{const n=Object.values(c).reduce((a,b)=>a+b,0);
    return "<div class='tbx "+cls+"'><div class='bh'><b>"+nm+"</b><em>"+n+"問</em>"+(n&&all?"<a class='go' href='"+all+"'>まとめて</a>":"")+"</div>"+
      (n?"<div class='us'>"+TB.SUBJ.filter(([k])=>c[k]).map(([k,s])=>"<a href='"+f(k)+"'><span>"+s+"</span><u>"+c[k]+"問</u></a>").join("")+"</div>":"")+"</div>"};
  return "<div class='tbtwo'>"+one("bx1","解きなおし",TB.by(y,bad),go.x,go.xall)+one("bx2","先生に質問",TB.by(y,r=>r.ask),go.q,go.qall)+"</div>"};

const css=document.createElement("style");css.textContent=
".tbj{display:grid;grid-template-columns:repeat(3,calc((100% - 50px) / 6));justify-content:end;gap:10px;margin:12px 0 4px;writing-mode:horizontal-tb}"+
".tbj button{height:56px;min-height:0;border-radius:14px;font:inherit;font-size:19px;font-weight:700;border:3px solid;background:transparent;cursor:pointer;line-height:1.3}"+
".tbj .o,.tbj .x{font-size:15px;padding:2px 0;letter-spacing:-.04em;white-space:nowrap}.tbj button i{display:block;font-style:normal;font-size:1.1em;line-height:1.05}.tbj .o,.tbj .x{line-height:1.15}.tbj .o{border-color:#2e8b57;color:#2e8b57}.tbj .x{border-color:#d9534f;color:#d9534f}.tbj .ask{margin:0;background:transparent;border-color:#6a2c8c;color:#6a2c8c;font-size:16px;padding:2px 0}"+
".tbj .o.sel{background:#2e8b57;color:#fff}.tbj .x.sel{background:#d9534f;color:#fff}.tbj .ask.sel{background:#6a2c8c!important;color:#fff}"+
"@media(max-width:600px){.tbj{gap:6px;grid-template-columns:repeat(3,calc((100% - 24px) / 5))}.tbj button{font-size:16px;padding:4px 2px}.tbj .ask,.tbj .o,.tbj .x{font-size:13px;border-width:2px;padding:0;letter-spacing:-.02em}.tbj .x{font-size:11px;letter-spacing:-.06em}}"+
".tbtwo{display:grid;grid-template-columns:1fr 1fr;gap:12px;margin:14px 0 6px;text-align:left}"+
".tbx{--c:#d9534f;border:2px solid var(--c);border-radius:14px;background:#fff;padding:8px 12px}.tbx.bx2{--c:#6a2c8c}"+
".tbx .bh{display:flex;align-items:center;gap:8px;min-height:36px}.tbx .bh b{font-size:17px;color:var(--c)}.tbx .bh em{font-style:normal;font-weight:700;font-size:16px;color:#231815}"+
".tbx .go{margin-left:auto;border-radius:10px;background:var(--c);color:#fff;font-size:14px;font-weight:700;padding:6px 12px;text-decoration:none}"+
".tbx .us a{display:flex;align-items:center;gap:8px;border-top:1px solid #eee;min-height:36px;color:#231815;text-decoration:none;font-size:15px}.tbx .us span{flex:1}.tbx .us u{text-decoration:none;font-size:13px;color:#777}"+
"@media(max-width:600px){.tbtwo{gap:8px}.tbx{padding:6px 8px}.tbx .bh{flex-wrap:wrap;gap:4px 6px}.tbx .bh b{font-size:16px}}";
document.head.appendChild(css);
window.TB=TB;
})();
