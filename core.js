/* 長野県公立高校入試 過去問サイト 共通部品 */
const NK={};
NK.GAS_URL="https://script.google.com/macros/s/AKfycbyFMzQEidHyzUzGPG0mCdHeUbnw_juxJbNooMaTdgniriGJGbKzR05iz2WACqHUz8yIgg/exec";            /* Googleスプレッドシート受け口（Apps Script）のURL。公開時に入れる */
NK.SUBJ=[["math","数学"],["eng","英語"],["sci","理科"],["soc","社会"],["jpn","国語"]];
NK.BAND={must:"平均ゾーン",plus:"平均プラスゾーン",hard:"差がつく問題"};
NK.BANDTIP={must:"正答率50%より高い。まずここを確実に取る",plus:"正答率40〜50%。取れると平均点を上回る",hard:"正答率40%より低い。上位を狙う人向け"};
NK.dh=(q,t)=>q&&q.dh&&t&&t.indexOf("【台本】")<0?t.replace(/【訳】[^【]*/,"").replace(/^(\s*【(?:かなりムズ|ムズ)】)?/,(m,a)=>(a||"")+"【台本】"+q.dh):t;
NK.rband=function(D){if(D&&D.q&&!D._rb){D.q.forEach(q=>{q.kx=NK.dh(q,q.kx);if(q.kxe)q.kxe=NK.dh(q,q.kxe);const r=q.rate==null?null:Math.round(q.rate);q.band=r==null||r>50?"must":(r>=40?"plus":"hard")});D._rb=1}return D};
NK.esc=s=>String(s??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
NK.ls={get(k,d){try{const v=localStorage.getItem(k);return v?JSON.parse(v):d}catch(e){return d}},set(k,v){try{localStorage.setItem(k,JSON.stringify(v))}catch(e){}}};
/* ---------- データ読み込み ---------- */
NK.loaded={};
NK.Y="R7";
NK.dkey=(key,y)=>{y=y||NK.Y||"R7";return y==="R7"?key:y+"-"+key};
NK.load=function(key0){const key=NK.dkey(key0);
  if(window.KK&&window.KK[key])return Promise.resolve(NK.rband(window.KK[key]));
  if(NK.loaded[key])return NK.loaded[key];
  NK.loaded[key]=new Promise((ok,ng)=>{const s=document.createElement("script");s.src="data-"+key+".js?v="+NK.VER;s.onload=()=>ok(NK.rband(window.KK[key]));s.onerror=ng;document.head.appendChild(s)});
  return NK.loaded[key];
};
NK.VER="48";
NK.DAICOL=["#e889a8","#5ea6dc","#5cba7d","#f0a050","#a58bd6","#4fb5b0","#d98fd0"];
NK.dbig=d=>{const m=String(d).match(/\d+/);return m?+m[0]:String(d)};
NK.dcol=d=>{const n=NK.dbig(d);return NK.DAICOL[((typeof n=="number"?n:0)-1+NK.DAICOL.length*9)%NK.DAICOL.length]};
/* ---------- 生徒・記録 ---------- */
/* みや指示 2026-12-28：名前の入力はなくした。記録は、前に入れた名前があればその名前、なければこの端末の自動の番号（nkDev）で残す。
   稲里アプリの入口が生徒コードとニックネームを渡せるようになったら（/_me が {nick} を返す）、そのニックネームに切りかえ、端末の記録を引きつぐ。 */
NK.dev=()=>{let d=NK.ls.get("nkDev","");if(!d){d="端末-"+Math.random().toString(36).slice(2,8);NK.ls.set("nkDev",d)}return d};
NK.name=()=>NK.ls.get("nkName","")||NK.dev();
NK.realName=()=>NK.ls.get("nkName","");
NK.useName=function(v){v=String(v||"").trim().slice(0,20);if(!v||v===NK.realName())return false;
  const from=NK.name(),A=NK.isTok(from)?{}:NK.ls.get("nkRec_"+from,{}),B=NK.ls.get("nkRec_"+v,{});  /* 別の生徒の印からは引きつがない（共用の端末で記録がまざらないように） */
  Object.keys(A).forEach(k=>{if(!B[k]||(A[k].t||0)>(B[k].t||0))B[k]=A[k]});NK.ls.set("nkRec_"+v,B);
  ["nkExamHist_"].forEach(p=>{const x=NK.isTok(from)?null:NK.ls.get(p+from,null);if(x&&!NK.ls.get(p+v,null))NK.ls.set(p+v,x)});
  NK.ls.set("nkName",v);document.dispatchEvent(new Event("nkname"));return true};
NK.askName=function(){
  if(NK._me)return NK._me;
  NK._me=fetch("/_me",{credentials:"same-origin"}).then(r=>r.ok&&/json/.test(r.headers.get("content-type")||"")?r.json():null).then(j=>{if(j&&j.nick)NK.useName(j.nick)}).catch(()=>{})
    .then(()=>NK.realName()?NK.pull():null).catch(()=>{}).then(()=>NK.name());
  return NK._me;
};
NK.recs=()=>NK.ls.get("nkRec_"+NK.name(),{});
NK.getRec=id=>NK.recs()[id]||null;
NK.setRec=function(id,obj){const R=NK.recs();R[id]=Object.assign(R[id]||{},obj,{t:Date.now()});NK.ls.set("nkRec_"+NK.name(),R);NK.send(Object.assign({qid:id},obj));document.dispatchEvent(new CustomEvent("nkrec",{detail:{id}}))};
NK.PAGE=document.currentScript&&document.currentScript.dataset.page||"site";
NK.queue=()=>NK.ls.get("nkQ",[]);
NK.send=function(o){
  const q=NK.queue();q.push(Object.assign({name:NK.name(),page:NK.PAGE,time:new Date().toISOString()},o));NK.ls.set("nkQ",q.slice(-500));NK.flush();
};
NK.flush=function(){
  if(!NK.GAS_URL)return;const q=NK.queue();if(!q.length||NK._fl)return;NK._fl=1;
  fetch(NK.GAS_URL,{method:"POST",mode:"no-cors",headers:{"Content-Type":"text/plain"},body:JSON.stringify({rows:q})})
   .then(()=>{const now=NK.queue();NK.ls.set("nkQ",now.slice(q.length));NK.syncMsg("記録を送りました")}).catch(()=>NK.syncMsg("オフライン：あとで送ります")).finally(()=>{NK._fl=0});
};
NK.pull=function(){
  if(!NK.GAS_URL||!NK.name())return Promise.resolve();
  return fetch(NK.GAS_URL+"?name="+encodeURIComponent(NK.name())).then(r=>r.json()).then(d=>{
    const R=NK.recs();(d.rows||[]).forEach(x=>{const o=R[x.qid]||{};if(!o.t||new Date(x.time).getTime()>o.t){R[x.qid]=Object.assign(o,x.r!=null?{r:String(x.r)}:{},x.save!=null&&x.save!==""?{save:x.save==="1"||x.save===true}:{},{t:new Date(x.time).getTime()})}});
    NK.ls.set("nkRec_"+NK.name(),R);NK.syncMsg("記録を読み込みました");
  }).catch(()=>{});
};
NK.syncMsg=function(t){const e=document.getElementById("sync");if(e){e.textContent=t;clearTimeout(NK._sm);NK._sm=setTimeout(()=>e.textContent="",3000)}};
window.addEventListener("online",()=>NK.flush());
/* ---------- 解説の型（mondai-kaisetsu） ---------- */
const KX_LB={"見る":["miru","ここを見る"],"根拠":["miru","ここを見る"],"解く":["toku","解き方"],"ちがう":["chigau","ほかの選択肢がちがう理由"],"ミス":["miss","よくある間違い"],"覚える":["oboeru","覚えるワンポイント"],"確認":["kakunin","念のため確認"],"訳":["yaku","日本語訳"],"台本":["daihon","放送台本"],"文法":["oboeru","文法・覚えるポイント"]};
function kcol(h){return h.replace(/!!([\s\S]+?)!!/g,"<b class='kc-r'>$1</b>").replace(/\^\^([\s\S]+?)\^\^/g,"<b class='kc-b'>$1</b>").replace(/==(.+?)==/g,"<mark class='kc-y'>$1</mark>")}
function kob(s){let h=kcol(s.trim());h=h.replace(/^([^＝<]{1,14})＝/,"<b class='kx-obk'>$1</b>＝");return h.replace(/→/g,"<span class='kx-ar'>→</span>")}
function muz(t){const m=(t||"").match(/^\s*【(かなりムズ|ムズ)】/);return m?"<span class='muz"+(m[1]==="かなりムズ"?" k":"")+"'>"+m[1]+"！</span>":""}
NK.kx=t=>kx(t);
/* 問題ボタン（ピル2段）の番号と短い内容。みや選択 2026-12-27 */NK.DSHORT={R1:{math:{"1":"小問集合","2a":"代表値・連立","2b":"対称・作図","2c":"関数 y=ax²","3I":"一次関数","3I3":"一次関数の利用","3II":"グラフ","4I":"回転体の体積","4II":"相似の証明","4II3":"相似と面積比"},
eng:{"1":"リスニング 絵","1b":"リスニング 応答","1c":"リスニング 発表","2I":"対話の空所","2I2":"パンフレット","2I3":"語順・語い","2II":"条件英作文","3":"長文 対話","3b":"長文 英作文","4":"長文 物語"},
sci:{"1I":"菌類・消化","1II":"花・ふえ方","2I":"酸化銅の還元","2II":"中和とイオン","3I":"月の満ち欠け","3II":"地震","4I":"電磁誘導","4II":"凸レンズ"},
soc:{"1I":"世界の国々","1II":"東北地方","2":"歴史 文化財","3":"人権・労働","3b":"財政・国際協力","4":"経済・エネルギー","4b":"産業革命・記述"},jpn:{}},
R2:{math:{"1":"小問集合","1b":"三角形と中点","2a":"度数分布表","2b":"円柱を切った立体","2c":"規則と方程式","3I":"一次関数","3I4":"一次関数の利用","3II":"割引きセール","4I":"円と相似","4II":"円と正三角形"},
eng:{"1":"リスニング 絵","1b":"リスニング 会話","1c":"リスニング 発表","2I":"対話の空所","2I2":"会話の読み取り","2I3":"ポスター","2II":"条件英作文","3a":"長文 Eメール","3b":"長文 記事","3c":"長文 対話","4":"長文 原稿"},
sci:{"1I":"光合成","1II":"手羽先と骨格","1II4":"前あしの骨","2I":"木炭電池","2II":"二酸化炭素","3I":"白夜と太陽","3II":"湿度と露点","4I":"大気圧","4II":"電力と電力量"},
soc:{"1a":"歴史 古代","1b":"歴史 中世","1c":"歴史 近世","1d":"歴史 近代・現代","2I":"レモンの生産","2I3":"出荷時期","2I4":"取扱量と価格","2I5":"かんきつ類","2II":"スイスの地形図","2II3":"地形図の会話","3I":"高度経済成長","3I2":"高齢化率","3II":"社会保障","3II2":"平均寿命","3III":"地域の課題"},jpn:{}}};
NK.dshort=(q,S,Y)=>{const DS=NK.DSHORT[Y||NK.Y]||{};const h=q.daiHead||"",t=q.daiTitle||"";
  let m=h.match(/^(問\S+)\s*(.*)$/)||["",h,""];let num=m[1],rest=m[2]||"";
  const r2=rest.match(/^([ⅠⅡⅢ]*(?:\(\d+\))*)\s*(.*)$/);let sub=r2?r2[1]:"",word=r2?r2[2]:rest;
  const w2=word.match(/^(.*?)(\(\d\))?$/);if(w2&&w2[2]){word=w2[1];sub=sub+w2[2]}
  num=num+(sub?(/^[ⅠⅡⅢ]/.test(sub)?" ":"")+sub:"");
  let c=word;if(!c){const p=t.match(/（([^）]+)）/);c=(p&&p[1].length<=10&&/[ぁ-んァ-ヶ一-龠]/.test(p[1])&&!/ノート|会話|原稿|インタビュー|説明/.test(p[1]))?p[1]:t.replace(/（.*$/,"")}
  c=c.replace(/^リスニングテスト$/,"リスニング");if(c.length>9)c=c.slice(0,8)+"…";if(DS[S]&&DS[S][q.dai])c=DS[S][q.dai];return {num,c}};
NK.easy=()=>NK.ls.get("nkEasy2",true);
NK.easyBtn=()=>"<span class='easysw'><button data-e='1' class='"+(NK.easy()?"on":"")+"'>平均ねらいの説明</button><button data-e='0' class='"+(NK.easy()?"":"on")+"'>高得点ねらいの説明</button></span>";
NK.bindEasy=function(el,redraw){el.querySelectorAll(".easysw button").forEach(b=>b.onclick=()=>{NK.ls.set("nkEasy2",b.dataset.e==="1");el.querySelectorAll(".easysw button").forEach(x=>x.classList.toggle("on",x.dataset.e===b.dataset.e));redraw()})};
function kx(t){if(!t)return"";t=t.replace(/^\s*【(?:かなりムズ|ムズ)】\s*/,"");
 t=t.indexOf("【見る】")>=0?t.replace(/【根拠】/g,"<br>"):t.replace(/【根拠】/,"【見る】").replace(/【根拠】/g,"<br>");
 if(t.indexOf("【")<0)return "<div class='kx-p'>"+kcol(t)+"</div>";
 const parts=t.split(/(?=【(?:台本|見る|根拠|解く|訳|文法|ちがう|ミス|覚える|確認|図)】)/);let h="",cg="";
 const bp=parts.find(p=>/^【文法】/.test(p)),hasOb=parts.some(p=>/^【覚える】/.test(p)&&p.length>5);const bpb=bp&&hasOb?bp.replace(/^【文法】/,"").trim():"";
 for(const p of parts){const m=p.match(/^【(台本|見る|根拠|解く|訳|文法|ちがう|ミス|覚える|確認|図)】([\s\S]*)$/);
  if(!m){if(p.trim())h+="<div class='kx-p'>"+kcol(p)+"</div>";continue}
  const k=m[1],b=m[2].trim();if(!b||k==="図"||k==="ミス")continue;const [c,lb]=KX_LB[k];let body;
  if(k==="台本"){const st=b.split(/\s*▶\s*/).filter(Boolean);const kk=/^〔聞き取り〕/.test(st[0]||"");if(kk)st[0]=st[0].replace(/^〔聞き取り〕/,"");body=(kk?"<span class='kx-dhn'>音声から聞き取ったものです</span>":"")+"<div class='kx-dh'>"+st.map(s=>{const i=s.indexOf("‖");let en=i<0?s:s.slice(0,i),ja=i<0?"":s.slice(i+1);const m=en.match(/^\s*((?:No\. ?\d|[A-Z][A-Za-z. ]{0,11})[:：]?)\s+(?=\S)/);let sp="";if(m&&/[:：]$|^No/.test(m[1])){sp="<b class='sp'>"+m[1].replace(/[:：]$/,"")+"</b>";en=en.slice(m[0].length)}return "<div class='kx-dl'><div class='en'>"+sp+kcol(en.trim())+"</div><div class='ja'>"+kcol(ja.trim())+"</div></div>"}).join("")+"</div>"}
  else if(k==="訳"){const st=b.split(/\s*▶\s*/).filter(Boolean);body="<ul class='kx-yl'>"+st.map(s=>"<li>"+kcol(s)+"</li>").join("")+"</ul>"}
  else if(k==="解く"){const st=b.split(/\s*▶\s*/).filter(Boolean);body=st.length>1?"<ol>"+st.map(s=>"<li>"+kcol(s)+"</li>").join("")+"</ol>":kcol(b)}
  else if(k==="ちがう"){cg="<details class='kx-chigau'><summary>他の選択肢は？</summary><ul>"+b.split(/\s*▶\s*/).filter(Boolean).map(s=>"<li>"+kcol(s)+"</li>").join("")+"</ul></details>";h+="%%CG%%";continue}
  else if(k==="文法"&&bpb)continue
  else if(k==="覚える"){const ls=b.split(/\s*[／▶]\s*/).filter(Boolean);body=ls.length>1?"<ul class='kx-ob'>"+ls.map(s=>"<li>"+kob(s)+"</li>").join("")+"</ul>":kob(b);if(bpb){body="<div class='kx-bp'>"+kcol(bpb)+"</div>"+(ls.length>1?body:"<ul class='kx-ob'><li>"+kob(b)+"</li></ul>");h+="<div class='kx-blk kx-oboeru'><span class='kx-lb'>文法・覚えるポイント</span>"+body+"</div>";continue}}
  else body=kcol(b);
  h+="<div class='kx-blk kx-"+c+"'><span class='kx-lb'>"+lb+"</span>"+body+(k==="解く"?"%%CGIN%%":"")+"</div>"}
 if(cg){if(h.indexOf("%%CGIN%%")>=0){h=h.replace("%%CGIN%%",cg).replace("%%CG%%","")}else h=h.replace("%%CG%%","<div class='kx-blk kx-cgwrap'>"+cg+"</div>")}
 return h.replace(/%%CGIN%%|%%CG%%/g,"")}
/* ---------- 問題カード ---------- */
NK.pct=r=>r==null?"−":Math.round(r)+"%";
NK.GCOL=g=>/中1/.test(g)&&!/中2|中3/.test(g)?"g1":/^中2$/.test(g)?"g2":/^中3$/.test(g)?"g3":"g0";
NK.FIELD=q=>q.subj==="数学"&&q.field==="方程式"?"数と式":q.field;
NK.header=function(q){
  return "<div class='qh'><span class='no'>"+NK.esc(q.subj)+" 問"+NK.esc(q.no)+"</span>"+(q.muz?"<span class='muz"+(q.muz==="かなりムズ"?" k":"")+"'>"+q.muz+"！</span>":"")+
   "<button class='tagbtn'>タグ</button><span class='rate'>県の正答率 <b>"+NK.pct(q.rate)+"</b></span></div>"+
   "<div class='taglist' hidden><span class='tag band "+q.band+"'>"+NK.BAND[q.band]+"</span><span class='tag "+NK.GCOL(q.grade)+"'>"+NK.esc(q.grade)+"</span><span class='tag'>"+NK.esc(NK.FIELD(q))+"</span><span class='tag unit'>"+NK.esc(q.unit)+"</span><span class='tag'>"+NK.esc(q.type)+"</span><span class='tag'>"+q.pt+"点</span></div>"};
NK.card=function(q,D,opt){
  opt=Object.assign({},opt||{});if(q.vt)opt.ctxOpen=false;const el=document.createElement("div");el.className="qcard";el.id="c_"+q.id;
  let h=NK.header(q);
  if(q.ctx&&D.ctx[q.ctx]){h+="<button class='ctxbtn'>"+(opt.ctxOpen?"▲ 大問の本文・図をかくす":"▼ 大問の本文・図を見る")+"</button><div class='ctximg'"+(opt.ctxOpen?"":" hidden")+">"+NK.qbody(D.ctx[q.ctx],"大問の本文")+"</div>"}
  if(q.audio)h+=NK.audioBar(q.audio);
  h+="<div class='qimg"+(q.vt?" vt":"")+"'>"+NK.qbody(q.qh||q.img,"問題")+"</div>";
  h+="<div class='btns'><button class='b-ans' data-p='an'>答えと解説</button>";
  if((q.rui||[]).length)h+="<button class='b-rui' data-p='ru'>類題</button>";
  h+="<span class='sp'></span>";
  if(!opt.noJudge)h+="<span class='judge'><button class='o' data-j='o' title='できた'>○</button><button class='s' data-j='s' title='あやしい'>△</button><button class='x' data-j='x' title='できなかった'>×</button></span>";
  h+="</div><div class='pnls'></div>";el.innerHTML=h;
  const tb=el.querySelector(".tagbtn");tb.onclick=()=>{const t=el.querySelector(".taglist");t.hidden=!t.hidden;tb.classList.toggle("open",!t.hidden)};
  const cb=el.querySelector(".ctxbtn");if(cb)cb.onclick=()=>{const im=el.querySelector(".ctximg");im.hidden=!im.hidden;cb.textContent=im.hidden?"▼ 大問の本文・図を見る":"▲ 大問の本文・図をかくす"};
  const order=["an","ru"];
  el.querySelectorAll(".btns [data-p]").forEach(b=>b.onclick=()=>{
    const p=b.dataset.p,box=el.querySelector(".pnls");let pn=box.querySelector("[data-k='"+p+"']");
    if(pn){pn.remove();b.classList.remove("open");return}
    pn=NK.panel(q,p);b.classList.add("open");
    const after=order.slice(order.indexOf(p)+1).map(k=>box.querySelector("[data-k='"+k+"']")).find(Boolean);box.insertBefore(pn,after||null);
    NK.send({qid:q.id,open:p});
  });
  const paint=()=>{const r=NK.getRec(q.id);el.querySelectorAll(".judge button").forEach(b=>b.classList.toggle("on",!!r&&r.r===b.dataset.j))};
  el.querySelectorAll(".judge button").forEach(b=>b.onclick=()=>{const r=NK.getRec(q.id);NK.setRec(q.id,{r:r&&r.r===b.dataset.j?"":b.dataset.j,subj:q.subj,rate:q.rate});paint();opt.onJudge&&opt.onJudge(q)});
  paint();if(opt.bindAudio!==false)NK.bindAudio(el);return el};
/* 問題の中身：打ち直しHTML（文字列）か画像（data:）か */
NK.qbody=(v,alt)=>!v?"":/^data:|\.(jpe?g|png)$/.test(v)?"<img loading='lazy' src='"+v+"' alt='"+alt+"'>":"<div class='qtx'>"+v+"</div>";
NK.panel=function(q,p){
  const d=document.createElement("div");d.dataset.k=p;
  if(p==="an"){d.className="pnl an";const multi=q.parts.length>1;
    d.innerHTML="<div class='ph'>答えと解説"+(q.kxe?NK.easyBtn():"")+"</div><div class='pb'><div class='anslist'>"+q.parts.map(x=>"<span class='chip'>"+(multi?"<b>"+NK.esc(x.l)+"</b>":"")+"<span>"+x.a+"</span>"+(multi?"<small>"+x.pt+"点・"+NK.pct(x.rate)+"</small>":"")+"</span>").join("")+"</div><div class='kxbody'>"+kx(NK.easy()&&q.kxe?q.kxe:q.kx)+"</div></div>";
    NK.bindEasy(d,()=>d.querySelector(".kxbody").innerHTML=kx(NK.easy()&&q.kxe?q.kxe:q.kx))}
  else{d.className="pnl ru";
    d.innerHTML="<div class='ph'>類題</div><div class='pb'>"+q.rui.map((r,i)=>"<div class='ruiq'><div class='ruihd'><b>類題"+(i+1)+"</b><span class='ruisrc"+(r.src==="past"?" past":"")+"'>"+(r.src==="past"?NK.esc(r.from||"過去問"):"新作")+"</span></div>"+(r.qh?"<div class='qtx'>"+r.qh+"</div>":r.img?"<div class='ruiimg'><img loading='lazy' src='"+r.img+"'></div>":"")+(q.vt?"<div class='vtq'>"+r.q+"</div>":r.q)+
      "<button class='reveal'>答えと解説を見る</button><div class='ruia' hidden><div class='anslist' style='margin:6px 0'><span class='chip'><span>"+r.a+"</span></span></div>"+kx(r.kx)+"</div></div>").join("")+"</div>";
    d.querySelectorAll(".reveal").forEach(b=>b.onclick=()=>{const a=b.nextElementSibling;a.hidden=!a.hidden;b.textContent=a.hidden?"答えと解説を見る":"答えと解説をかくす"})}
  return d};
/* ---------- リスニング ---------- */
NK.audioBar=function(a){return "<div class='listen' data-file='"+a.file+"'><button class='play' data-t='"+a.segs[0][1]+"' data-end='"+(a.end||"")+"'>▶ 放送を聞く</button>"+a.segs.map(s=>"<button data-t='"+s[1]+"' data-end='"+(s[2]||"")+"'>"+NK.esc(s[0])+"</button>").join("")+"<button data-stop='1'>■</button></div>"};
NK.audio=null;
NK.bindAudio=function(el){el.querySelectorAll(".listen").forEach(L=>L.querySelectorAll("button").forEach(b=>b.onclick=()=>{
  if(!NK.audio){NK.audio=new Audio();NK.audio.preload="auto";NK.audio.addEventListener("timeupdate",()=>{if(NK._end&&NK.audio.currentTime>=NK._end){NK.audio.pause();NK._end=0}})}
  if(b.dataset.stop){NK.audio.pause();return}
  const f=L.dataset.file;if(!NK.audio.src.endsWith(f))NK.audio.src=f;
  const t=+b.dataset.t;NK._end=+b.dataset.end||0;
  const go=()=>{NK.audio.currentTime=t;NK.audio.play()};
  if(NK.audio.readyState>=1)go();else NK.audio.addEventListener("loadedmetadata",go,{once:true});
}))};
/* ---------- 共通バー ---------- */
NK.logo="<span class='logo-sign'><span class='logo-tiles'><span class='t1'>学</span><span class='t2'>習</span><span class='t3'>空</span><span class='t4'>間</span></span><span class='logo-name'>稲里教室</span></span>";
NK.isTok=n=>/^生徒-/.test(n||"");  /* 稲里アプリの /_me が返す生徒ごとの印（名前ではない）。画面には出さない（みや 2026-12-28） */
NK.whoBtn=function(el){const upd=()=>{const r=NK.realName(),n=NK.isTok(r)?"":r;el.textContent="👤 "+n;el.hidden=!n;el.style.display=n?"":"none"};upd();document.addEventListener("nkname",upd);el.onclick=null};
NK.flush();

/* ---------- サイトの構成（年度・教科・モード） ---------- */
/* みや指示 2026-12-27：令和1年度だけ公開。ほかはカギ（OPENに足せば開く） */NK.OPEN=["R1"];/* 先生用のカギ：?sensei=1 で令和2〜7年も開く（その端末だけ、?sensei=0 で戻す） */try{const u=new URLSearchParams(location.search);if(u.get("sensei")==="1")localStorage.setItem("nkSensei","1");if(u.get("sensei")==="0")localStorage.removeItem("nkSensei");if(localStorage.getItem("nkSensei")==="1")NK.OPEN=["R1","R2","R3","R4","R5","R6","R7"]}catch(e){}NK.MOHAN=["R1","R2","R3","R4","R5","R6","R7"];NK.TEINEI=["R1","R2","R3","R4","R5","R6","R7"];/* ていねい解説（rN-kaisetsu.html）がある年度 */NK.Y0="R1";NK.YEARS=[["R8",2026],["F8",2026],["R7",2025],["R6",2024],["R5",2023],["R4",2022],["R3",2021],["R2",2020],["R1",2019]].map(([y,a])=>[y,a,NK.OPEN.includes(y)?1:0]);
NK.yname=y=>y==="F8"?"令和8年度 Fable版":"令和"+y.slice(1)+"年度";NK.by=y=>y==="F8"?"R8":y;
NK.METAY={};NK.METAY.R7={"math": {"avg": 54.3, "n": 31, "adv": "平均点（約54点）は、<b>問1の計算・小問集合</b>と<b>問2のデータの活用</b>、<b>問3の(1)(2)</b>でほぼ届きます。まずは問1を全問正解できるように。問4の(2)(3)や問3の最後は県全体でも正答率が低いので、後回しでかまいません。"}, "eng": {"avg": 51.7, "n": 29, "adv": "平均点（約52点）は<b>リスニング（問1）</b>でまず20点以上を取り、問2の文法・問3問4の内容理解の記号問題を落とさないことで届きます。自由英作文は正答率が低いですが部分点があるので、短くても必ず書きましょう。"}, "sci": {"avg": 52.1, "n": 33, "adv": "平均点（約52点）は、<b>各大問の(1)(2)の基本問題</b>で届きます。用語と実験の手順を正確に。計算（密度・電力・仕事）と、金星の見え方などの作図・思考問題は差がつく問題です。"}, "soc": {"avg": 67.9, "n": 31, "adv": "平均点（約68点）が高い教科です。<b>資料の読み取り問題は正答率が80〜90%台</b>なので確実に。歴史の並べかえ・選挙権の変化・条件作文が差がつきます。年代の順番を年表で覚えましょう。"}, "jpn": {"avg": 53.4, "n": 27, "adv": "平均点（約53点）は、<b>漢字の読み・話し合い（問二）・古典の基本（仮名遣い・内容）</b>で届きます。漢字の誤字訂正（問三）は正答率が低めなので、ここを取ると+10点。記述・作文は無答をなくし、部分点をねらいましょう。"}};
NK.METAY.R6={"math": {"avg": 49.0, "n": 32, "adv": "平均点（約49点）は、<b>問1の小問集合</b>（(4)(6)(9)①以外）と<b>問2Ⅰ(1)</b>、<b>問2Ⅱ(1)</b>、<b>問3Ⅰ(1)</b>、<b>問4(1)(2)①あ</b>でほぼ届きます。問3の後半や問4(3)(4)は県全体でも正答率が10%前後なので、後回しでかまいません。"}, "eng": {"avg": 59.1, "n": 29, "adv": "平均点（約59点）は、<b>リスニング（問1）</b>の(1)〜(3)で15点以上、<b>問2Ⅰ(1)・Ⅱ(1)</b>、<b>問3の(1)(3)(4)</b>などの記号問題を落とさないことで届きます。英作文（問2Ⅰ(2)(3)・問3(6)）は正答率が低めですが、主語を補う・for ～ing などの基本を押さえれば部分点も取れます。"}, "sci": {"avg": 49.2, "n": 35, "adv": "平均点（49.2点）は、<b>用語・基本の選択問題</b>（根毛、デンプン、生態系、堆積、火山岩、寒冷前線、水素の性質など）と、<b>問2Ⅰ(2)(4)・問3Ⅰ(3)・問4Ⅱ(1)</b>でほぼ届きます。問1は正答率データがないため、どれも「落とせない問題」として扱っています。電気分解の気体の計算やグラフ、力の作図は差がつく問題です。"}, "soc": {"avg": 61.7, "n": 35, "adv": "平均点（61.7点）が高い教科です。<b>資料の読み取り問題は正答率が80〜90%台</b>のものが多いので確実に。鎌倉時代のできごと・高度経済成長期・共助・法律ができるまで・観光の提案の記述は差がつく問題です。年代の順と、公民の用語（社会保険＝共助、金融政策など）を正確に覚えましょう。"}, "jpn": {"avg": 54.9, "n": 27, "adv": "平均点（54.9点）は、<b>漢字の読み・話し合い（問二(1)(2)）・古文の仮名遣い・慣用句や心情の選択問題</b>で届きます。誤字訂正（問三）は正答率が3割台なので、ここを取ると+6点。作文・記述は無答をなくし、部分点をねらいましょう。"}};
NK.METAY.R5={"math": {"avg": 48.7, "n": 35, "adv": "平均点（約49点・正答率からの計算値）は、<b>問1の小問集合</b>と<b>問2Ⅰの箱ひげ図</b>、<b>問3Ⅰ(1)の一次関数</b>でほぼ届きます。問3Ⅱ(3)の等積変形や問4(4)の面積比は差がつく問題なので後回しでかまいません。"}, "eng": {"avg": 42.6, "n": 32, "adv": "平均点（約43点・正答率からの計算値）は、<b>リスニング（問1）</b>で14点以上、<b>問2Ⅱ・問3(2)・問4(1)(3)</b>などの記号問題を落とさないことで届きます。英作文（問2Ⅰ(2)(3)）は3語以上の決まった形（be going to・have been ～ing）を覚えれば部分点も取れます。"}, "sci": {"avg": 52.6, "n": 36, "adv": "平均点（約53点・正答率からの計算値）は、<b>用語問題</b>（柱頭・感覚器官・発熱反応・露点・衛星・振幅）と<b>各大問の基本の選択問題</b>で届きます。対照実験の条件、反応時間・濃度・効率の計算は差がつく問題です。"}, "soc": {"avg": 55.1, "n": 38, "adv": "平均点（約55点・正答率からの計算値）は、<b>資料の読み取り・雨温図・北方領土・経済の循環</b>など正答率60〜80%台の問題で届きます。太閤検地と荘園・アイヌ文化振興法・エコツーリズム・条件作文は差がつく問題です。"}, "jpn": {"avg": 50.8, "n": 28, "adv": "平均点（約51点・正答率からの計算値）は、<b>漢字の読み書き・話し合い（問二(1)〜(3)(5)）・古文の仮名遣い・誤字訂正</b>で届きます。条件作文（問一(7)・問五(6)）や心情の記述は正答率が1割前後なので、無答をなくして部分点をねらいましょう。"}};
NK.METAY.R4={"math": {"avg": 46.5, "n": 33, "adv": "平均点（46.5点）は、<b>問1の小問集合</b>（(3)(8)以外）と<b>問2(1)(2)②</b>、<b>問3Ⅰ(1)・Ⅱ(2)</b>、<b>問4Ⅰ(1)</b>でほぼ届きます。問3Ⅱ(3)や問4Ⅱ(2)は県全体でも正答率が1割未満なので、後回しでかまいません。"}, "eng": {"avg": 51.3, "n": 34, "adv": "平均点（51.3点）は、<b>リスニング（問1）</b>で15点以上、<b>問2Ⅰ(1)(b)・Ⅱ</b>、<b>問3(1)(4)(6)・問4(1)(2)</b>などの記号問題を落とさないことで届きます。英作文（問2Ⅰ(3)・問4(7)）は正答率が低いですが、動名詞・There are・It takes の形を覚えれば部分点も取れます。"}, "sci": {"avg": 39.0, "n": 37, "adv": "平均点（39.0点）が低めの年です。<b>用語・基本の選択問題</b>（菌類・顕微鏡・蒸留・震度・震源の分布）と<b>問1Ⅰ(3)(5)・問4Ⅰ(1)</b>で届きます。浮力の計算・蒸散の割合・電磁誘導は差がつく問題です。"}, "soc": {"avg": 52.5, "n": 36, "adv": "平均点（52.5点）は、<b>参勤交代・利根川・資料の読み取り・関東地方の人口の動き</b>など正答率60〜80%台の問題で届きます。デカン高原・京都議定書とパリ協定・再開発の記述は差がつく問題です。"}, "jpn": {"avg": 47.8, "n": 26, "adv": "平均点（47.8点）は、<b>漢字の読み・話し合い（問二(1)〜(3)(5)）・古文の仮名遣いと場所の抜き出し・心情の選択問題</b>で届きます。品詞の識別や問一の抜き出し・記述は正答率が1〜2割なので、無答をなくして部分点をねらいましょう。"}};
NK.METAY.R2={"math": {"avg": 55.9, "n": 33, "adv": "平均点（55.9点）は、<b>問1の小問集合</b>（(7)(11)②以外もほぼ）と<b>問2(1)①②</b>、<b>問3Ⅰ(1)〜(3)</b>、<b>問4Ⅰ(1)(3)・Ⅱ(1)</b>で届きます。問2(3)②・問4Ⅱ(3)(4)は正答率が1割以下なので後回しでかまいません。"}, "eng": {"avg": 53.6, "n": 34, "adv": "平均点（53.6点）は、<b>リスニングの絵・対話問題</b>と<b>問2Ⅰの記号問題</b>（(1)(2)(b)(c)(3)）、<b>問4(1)</b>で届きます。受け身（are found）や長文の抜き出しは差がつく問題です。英作文は2文書けば部分点がとれます。"}, "sci": {"avg": 53.2, "n": 31, "adv": "平均点（53.2点）は、<b>用語問題</b>（細胞・タンパク質・下方置換法・露点・並列）と<b>問1Ⅱ(4)ⅱⅲ・問2Ⅰ(2)・Ⅱ(3)(5)</b>で届きます。湿度・大気圧・電力量の計算は差がつく問題です。"}, "soc": {"avg": 68.1, "n": 36, "adv": "平均点（68.1点）は、<b>口分田・北条政子の御恩・ヨーロッパ州・赤道・内陸国・生存権・名古屋圏</b>など正答率70%以上の問題と、<b>資料の読み取り記述</b>で届きます。平城京と長安の位置・高度経済成長の選択は差がつく問題です。"}, "jpn": {"avg": 72.7, "n": 24, "adv": "平均点（72.7点）は、<b>漢字の読み・書き</b>（9割以上）と<b>問一(4)・問二(1)(3)(4)・問四(1)(2)・問五(3)(4)B</b>で届きます。問五(5)(6)の記述は正答率2〜3割なので、条件に合わせて書き、無答をなくしましょう。"}};
NK.METAY.R8={"math": {"avg": 49.5, "n": 37, "adv": "平均点（49.5点）は、<b>問1の計算・小問</b>（(12)以外）と<b>問3Ⅰ(1)・Ⅱ(1)(2)①</b>、<b>問4Ⅰ(1)(2)i</b>で届きます。問2Ⅱ(2)の文字式・問2Ⅲ(2)・問4Ⅱ(2)(3)は正答率が1割前後なので後回しでかまいません。"}, "eng": {"avg": 48.9, "n": 32, "adv": "平均点（48.9点）は、<b>リスニング(1)(2)</b>と<b>問2Ⅰ(1)・Ⅱ</b>、<b>問3(1)〜(5)</b>、<b>問4(1)(7)</b>で届きます。※令和8年度は放送音声がないため、リスニングは問題と解説のみです。英作文は短くても2文書いて部分点をねらいましょう。"}, "sci": {"avg": 55.4, "n": 32, "adv": "平均点（55.4点）は、<b>用語問題</b>（酢酸オルセイン・アミラーゼ・柔毛・震央・衛星・等速直線運動）と<b>問1Ⅰ(2)ⅰ・Ⅱ(2)(3)</b>、<b>問3Ⅰ(2)(3)ⅱ</b>、<b>問4Ⅱ(2)</b>で届きます。中和のイオンのグラフ・質量比・月の見え方・平均の速さは差がつく問題です。"}, "soc": {"avg": 53.5, "n": 37, "adv": "平均点（53.5点）は、<b>地理の資料問題</b>（断面図・東北・地熱・夏祭り・地形図）と<b>問2Ⅰ(1)・Ⅱ(3)(4)</b>、<b>問3Ⅰ(1)①②・(2)②③・(3)③</b>で届きます。律令の2つ選び・吉宗の政治・社会権・国際司法裁判所は差がつく問題です。"}, "jpn": {"avg": 58.7, "n": 27, "adv": "平均点（58.7点）は、<b>漢字の読み</b>と<b>問一(2)〜(5)</b>、<b>問二(2)〜(4)</b>、<b>問三(1)</b>、<b>問五(1)(2)(4)(5)</b>で届きます。作文・記述（問一(6)・問二(5)・問五(3)(6)）は正答率が低いので、条件に合わせて書き、無答をなくしましょう。"}};
NK.METAY.R1={"math": {"avg": 50.9, "n": 32, "adv": "平均点（50.9点）は、<b>問1の計算・小問</b>（(9)以外）と<b>問2(1)①②・(2)①②</b>、<b>問3Ⅰ(1)</b>、<b>問4Ⅰ(1)</b>で届きます。問3Ⅰ(3)③・問4Ⅱ(3)は正答率が1割以下なので後回しでかまいません。"}, "eng": {"avg": 48.6, "n": 37, "adv": "平均点（48.6点）は、<b>リスニング</b>（ほぼ全問6割以上）と<b>問2Ⅰの記号問題</b>、<b>問3(1)(2)(b)(4)(a)</b>で届きます。問4の長文と英作文は差がつく問題です。英作文は短くても2文書いて部分点をねらいましょう。"}, "sci": {"avg": 43.5, "n": 35, "adv": "平均点（43.5点）は、<b>用語問題</b>（菌類・還元・衛星・電磁誘導・子房）と<b>問1Ⅰ(2)(3)ⅱ・問3Ⅰ(4)・Ⅱ(3)・問4Ⅰ(6)</b>で届きます。化学変化の質量計算・中和のイオン・凸レンズの作図は差がつく問題です。"}, "soc": {"avg": 55.2, "n": 32, "adv": "平均点（55.2点）は、<b>地理の基本</b>（大陸・海洋・東北の県・やませ）と<b>問2(2)②(4)①(5)①・問3(1)②(2)・問4(1)(2)</b>で届きます。人種・選択の2つ選び・記述（地方交付税・金の流出）は差がつく問題です。"}, "jpn": {"avg": 67.2, "n": 26, "adv": "平均点（67.2点）は、<b>漢字の読み・書き</b>（9割以上）と<b>問一(4)(5)(6)・問二(1)(2)(4)・問四</b>で届きます。問三(3)・問五(6)の記述は正答率1〜2割なので、条件に合わせて書き、無答をなくしましょう。"}};
NK.METAY.R3={"math": {"avg": 51.9, "n": 33, "adv": "平均点（51.9点）は、<b>問1の小問集合</b>（(5)(8)以外）と<b>問2Ⅰ(1)・Ⅱ(1)①</b>、<b>問3Ⅰ(1)(2)・Ⅱ(1)</b>、<b>問4Ⅰ(1)あい</b>でほぼ届きます。問4Ⅱ(2)(3)・Ⅲは県全体でも正答率が1割前後なので、後回しでかまいません。"}, "eng": {"avg": 59.9, "n": 32, "adv": "平均点（59.9点）は、<b>リスニング（問1）</b>で18点以上、<b>問2Ⅰ(1)・Ⅱ(1)</b>、<b>問3(1)(3)・問4(1)〜(3)(7)</b>などの記号問題を落とさないことで届きます。英作文（問2Ⅰ(3)・問3(6)）は正答率が低いので、It was ～ / could not の形を覚えて部分点をねらいましょう。"}, "sci": {"avg": 56.8, "n": 36, "adv": "平均点（56.8点）は、<b>用語・基本の選択問題</b>（消化酵素・対立形質・減数分裂・地層・風化と侵食・天気記号）と<b>問2Ⅱ(1)・問3Ⅱ(1)・問4Ⅰ(3)(4)記号</b>で届きます。遺伝の割合・回路の抵抗・海底の深さの計算は差がつく問題です。"}, "soc": {"avg": 63.5, "n": 36, "adv": "平均点（63.5点）は、<b>赤道・東南アジア・千利休・グローバル化</b>など正答率70〜90%台の問題と、<b>資料の読み取り記述</b>（米の消費量・選挙権年齢）で届きます。茶の三角貿易・綿の貿易の変化・普通選挙の年は差がつく問題です。"}, "jpn": {"avg": 57.6, "n": 29, "adv": "平均点（57.6点）は、<b>漢字の読み（9割以上）・抜き出し（問一(3)・問四(3)(4)）・話し合いの選択問題</b>で届きます。問一(5)・問二(5)・問五(6)の記述は正答率2割前後なので、条件に合わせて書き、無答をなくしましょう。"}};
NK.METAY.F8=NK.METAY.R8;NK.meta=y=>NK.METAY[y||NK.Y]||NK.METAY.R7;
NK.META=NK.METAY.R7;
NK.SCOL={math:"#5ea6dc",eng:"#e889a8",sci:"#5cba7d",soc:"#f0a050",jpn:"#a58bd6"};
NK.SICON={math:"📐",eng:"🔤",sci:"🔬",soc:"🗾",jpn:"📝"};
NK.MODES=[
 {k:"k",icon:"💡",name:"ふつう解説",col:"#f0a35e",when:"解き方を読んで理解したいとき",what:"問題は出さずに、解説だけを大問の順にならべます。何を聞かれているか・答え・図・解き方・覚えるワンポイントを読んで理解します。"},
 {k:"a",icon:"📖",name:"問題つき解説",col:"#e58fae",when:"はじめて解くとき",what:"大問の順に全部の問題がならびます。1問ずつ解いて「答えと解説」ボタンで確かめ、○△×をつけます。"},
 {k:"d",icon:"⏱",name:"問題のみ",col:"#6fb0e0",when:"時間を計って解きたいとき",what:"「スタート」で50分のタイマーが動きます。答えは紙に書き、終わったら○×をつけて点数を出します。"},
 {k:"e",icon:"🔁",name:"間違いなおし",col:"#a58bd6",when:"×と△を解き直したいとき",what:"×と△をつけた問題が集まります。解き直して○にすると、リストから外れます。"}];
NK.param=function(){const u=new URLSearchParams(location.search);
  let y=u.get("y")||NK.ls.get("nkYear","R7"),s=u.get("s")||NK.ls.get("nkSub","math");
  let t=u.get("t")||NK.ls.get("nkTheme","C");if(!NK.THEMES[t])t="C";NK.T=t;
  if(!NK.YEARS.some(x=>x[0]===y&&x[2]))y=NK.Y0;NK.Y=y;if(!NK.META[s])s="math";NK.ls.set("nkYear",y);NK.ls.set("nkSub",s);NK.ls.set("nkTheme",t);return {y,s,t}};
NK.THEMES={A:"top-a.html",B:"top-b.html",C:"index.html",D:"top-d.html",E:"top-e.html"};
NK.T=NK.ls.get("nkTheme","C");
NK.href=(m,s,y)=>m+".html?y="+y+"&s="+s+"&t="+(NK.T||"C");
NK.top=(y,s)=>(NK.THEMES[NK.T]||"index.html")+"#y="+y+(s?"&s="+s:"");

/* ---------- ページの枠 ---------- */
NK.shell=function(o){
  const P=NK.param(),M=NK.MODES.find(x=>x.k===o.mode);let cur=P.s;
  const el=document.getElementById("shell");document.body.classList.add("th-"+P.t);if(P.t==="E"&&!document.getElementById("kfont")){const l=document.createElement("link");l.id="kfont";l.rel="stylesheet";l.href="https://fonts.googleapis.com/css2?family=Klee+One:wght@600&display=swap";document.head.appendChild(l)}
  document.documentElement.style.setProperty("--main",M.col);
  const render=()=>{
   el.innerHTML="<div class='appbar'><a class='back' href='"+NK.top(P.y,o.subj?cur:"")+"'>🏠 トップ</a><span class='crumb'><a href='"+NK.top(P.y)+"'>"+NK.yname(P.y)+"</a> › "+(o.subj?"<a href='"+NK.top(P.y,cur)+"'>"+NK.SICON[cur]+" "+NK.subjName(cur)+"</a>":"全教科")+" › <b>"+M.icon+" "+M.name+"</b></span><span style='flex:1'></span>"+(P.y==="F8"?"<a class='gobt' style='margin-right:6px' href='"+location.pathname.split('/').pop()+"?y=R8"+(o.subj?"&s="+cur:"")+"'>↔ もとの令和8年度版</a>":"")+"<a class='gobt' href='botan.html?y="+NK.by(P.y)+(o.subj?"&s="+cur:"")+"'>🔘 ボタン解説サイトへ</a><span class='sync' id='sync'></span><button class='who' id='who'></button></div>"+
   "<nav class='modebar'><span class='mlab'>やること：</span>"+NK.MODES.map(x=>"<a class='"+(x.k===o.mode?"on":"")+"' style='--mc:"+x.col+"' href='"+NK.href(x.k,cur,P.y)+"'><span class='ic'>"+x.icon+"</span>"+x.name+"</a>").join("")+"</nav>"+
   (o.subj?"<nav class='subjbar2'><span class='sl'>"+NK.yname(P.y)+"の教科：</span>"+NK.SUBJ.map(([k,n])=>"<button data-k='"+k+"' class='"+(k===cur?"on":"")+"' style='--sc:"+NK.SCOL[k]+"'>"+NK.SICON[k]+" "+n+"</button>").join("")+"</nav>":"")+
   "<div class='hd'><div class='hdl'><h1 id='ttl'>"+M.icon+" "+M.name+(o.subj?"<span class='hsub'>"+NK.yname(P.y)+"　"+NK.subjName(cur)+"</span>":"")+"</h1><div class='sub' id='ttlsub'></div><div class='how'><b>このページでできること</b>"+M.what+"</div></div>"+
   "</div>";
   NK.whoBtn(document.getElementById("who"));
   if(o.subj)el.querySelectorAll(".subjbar2 button").forEach(b=>b.onclick=()=>{if(b.dataset.k===cur)return;cur=b.dataset.k;NK.ls.set("nkSub",cur);history.replaceState(null,"",NK.href(o.mode,cur,P.y));render();o.onSubj(cur)});
  };render();return cur};
NK.subjName=k=>(NK.SUBJ.find(x=>x[0]===k)||[,""])[1];
NK.score=D=>{const R=NK.recs();return D.q.filter(q=>R[q.id]&&R[q.id].r==="o").reduce((s,q)=>s+q.pt,0)};
NK.meter=function(got,avg,lab){return "<div class='meter'><div class='fill' style='width:"+got+"%'></div><div class='mk' style='left:"+avg+"%'><span>平均"+Math.round(avg)+"点</span></div><div class='lab'>"+(lab||"")+got+"点 / 100</div></div>"};
/* ---------- トップページ用 ---------- */
NK.PRE={math:"m",eng:"e",sci:"s",soc:"c",jpn:"j"};
NK.cnt=function(k,y){const R=NK.recs();let o=0,x=0;for(const id in R)if(id.startsWith((y||NK.Y)+NK.PRE[k])){if(R[id].r==="o")o++;else if(R[id].r==="x"||R[id].r==="s")x++}return{o,x}};
NK.topState=function(t){NK.T=t;NK.ls.set("nkTheme",t);const h=new URLSearchParams(location.hash.slice(1));
  let y=h.get("y")||NK.ls.get("nkYear","R7"),s=h.get("s")||"";if(!NK.YEARS.some(x=>x[0]===y&&x[2]))y=NK.Y0;NK.Y=y;
  return {y,s,save(){NK.Y=this.y;NK.ls.set("nkYear",this.y);if(this.s)NK.ls.set("nkSub",this.s);history.replaceState(null,"","#y="+this.y+(this.s?"&s="+this.s:""))}}};
