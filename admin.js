/* Chrome Shop admin: login, styles and product manager. Loaded by index.html */
(()=>{
"use strict";
const CODE="samin01",SK="shop_admin_ok",KEY=Shop.KEY;
const $=id=>document.getElementById(id);
const esc=s=>String(s).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const fmt=n=>"৳"+Number(n).toLocaleString("en-US");
const num=v=>Number.isFinite(+v)?+v:0;
const say=t=>{try{toast(t)}catch(e){}};
const st=document.createElement("style");
st.textContent=`.adminpage{position:fixed;inset:0;z-index:20;background:var(--bg);overflow:auto;padding:calc(16px + env(safe-area-inset-top,0px)) clamp(16px,4vw,48px) calc(40px + env(safe-area-inset-bottom,0px))}
.adminpage[hidden]{display:none}
.abar{display:flex;justify-content:space-between;align-items:center;margin-bottom:20px}.abar h2{font-size:1.4rem}
.stats{display:grid;grid-template-columns:repeat(auto-fit,minmax(150px,1fr));gap:12px;margin-bottom:20px}
.stat{background:var(--surface);border:1px solid var(--line);border-radius:14px;padding:14px 16px}.stat b{display:block;font:700 1.5rem "Unbounded",sans-serif}.stat span{color:var(--mute);font-size:.9rem}
.acols{display:grid;grid-template-columns:340px 1fr;gap:20px;align-items:start}
.panel{background:var(--surface);border:1px solid var(--line);border-radius:18px;padding:18px}.panel h3{font-size:1rem;margin-bottom:4px}
.panel label{display:block;font-weight:500;margin-top:12px;font-size:.9rem}
.panel input,.panel select{width:100%;margin-top:4px;padding:10px 12px;border:1px solid var(--line);border-radius:10px;background:var(--bg);color:var(--ink);font:inherit}
.two{display:grid;grid-template-columns:1fr 1fr;gap:10px}.btns{display:flex;gap:10px;margin-top:16px;align-items:center}
.panel .chip{margin-top:10px;width:auto}.btns .chip{margin:0}.btns .cta{flex:1}
.tools{display:grid;grid-template-columns:1fr 160px;gap:10px;margin-bottom:12px}
.scrollx{overflow-x:auto}table{width:100%;border-collapse:collapse;min-width:520px}
th{text-align:left;color:var(--mute);font-weight:500;font-size:.85rem;padding:8px;border-bottom:1px solid var(--line)}
td{padding:10px 8px;border-bottom:1px solid var(--line);vertical-align:middle}
.th{display:flex;align-items:center;gap:10px}.thumb{width:44px;height:44px;border-radius:10px;background:var(--tile);display:grid;place-items:center;font-size:1.5rem;overflow:hidden;flex:none}
.act button{border:0;background:none;color:var(--accent);font-weight:600;padding:4px 8px}.act .del{color:#d13b3b}
.low{color:#d13b3b;font-weight:600}.badge{font-size:.8rem;font-weight:600;color:#d13b3b}
@media (max-width:820px){.acols{grid-template-columns:1fr}}
.loginbox{position:fixed;inset:0;z-index:30;display:grid;place-items:center;background:rgba(0,0,0,.5);padding:16px}.loginbox[hidden]{display:none}.loginbox .panel{width:min(360px,100%)}.err{color:#d13b3b;min-height:1.2em;margin:8px 0 0;font-size:.9rem}`;
document.head.appendChild(st);
document.body.insertAdjacentHTML("beforeend",`<div class="loginbox" id="login" hidden><div class="panel"><h3>Admin login</h3><label for="code">Admin code<input id="code" type="password" autocomplete="off"></label><p class="err" id="err" role="alert"></p><div class="btns"><button class="cta" id="enter">Log in</button><button class="chip" id="lcancel">Cancel</button></div></div></div><section class="adminpage" id="admin" hidden aria-label="Admin">  <div class="abar"><h2>Shop admin</h2><div class="btns"><button class="chip" id="aclose">Back to shop</button><button class="chip" id="logout">Log out</button></div></div>  <div class="stats" id="stats"></div>  <div class="acols">    <div class="panel">      <h3 id="ftitle">Add a product</h3>      <label for="pn">Product name<input id="pn" maxlength="80"></label>      <label for="pc">Category<select id="pc"><option>Clothing</option><option>Accessories</option><option>Phones</option></select></label>      <div class="two"><label for="pp">Price (৳)<input id="pp" type="number" min="1"></label><label for="ps">In stock<input id="ps" type="number" min="0" value="10"></label></div>      <label for="pf">Photo (optional)<input id="pf" type="file" accept="image/*"></label>      <div class="btns"><button class="cta" id="save">Add product</button><button class="chip" id="cancel" hidden>Cancel</button></div>      <button class="chip" id="import" hidden>Import sample products</button>    </div>    <div class="panel">      <div class="tools"><input id="q" placeholder="Search products" aria-label="Search products"><select id="fc" aria-label="Filter by category"><option>All</option><option>Clothing</option><option>Accessories</option><option>Phones</option></select></div>      <div class="scrollx"><table><thead><tr><th>Item</th><th>Category</th><th>Price</th><th>Stock</th><th></th></tr></thead><tbody id="rows"></tbody></table></div>    </div>  </div></section>`);
const ft=document.querySelector("footer");
if(ft)ft.insertAdjacentHTML("beforeend",' <a href="#" class="alink" id="alink">Admin</a>');
let docs=[],editId=null,confirmId=null;
const pic=p=>p.img?`<img src="${esc(p.img)}" alt="" style="width:100%;height:100%;object-fit:cover">`:`<span class="mono">${esc((p.name||"?").trim().charAt(0).toUpperCase())}</span>`;
function read(){try{const d=JSON.parse(localStorage.getItem(KEY)||"[]");docs=Array.isArray(d)?d:[]}catch(e){docs=[]}}
function write(){try{localStorage.setItem(KEY,JSON.stringify(docs));Shop.refresh();return true}catch(e){say("Storage is full. Use smaller photos.");return false}}
const shrink=f=>new Promise((ok,no)=>{const r=new FileReader();r.onload=()=>{const i=new Image();i.onload=()=>{const k=Math.min(1,500/Math.max(i.width,i.height)),c=document.createElement("canvas");c.width=Math.round(i.width*k);c.height=Math.round(i.height*k);c.getContext("2d").drawImage(i,0,0,c.width,c.height);ok(c.toDataURL("image/jpeg",.8))};i.onerror=no;i.src=r.result};r.onerror=no;r.readAsDataURL(f)});
function adminList(){
  const cats=new Set(docs.map(d=>d.cat)).size,val=docs.reduce((t,d)=>t+num(d.price)*num(d.stock),0),low=docs.filter(d=>num(d.stock)<=3).length;
  $("stats").innerHTML=[[docs.length,"Products"],[cats,"Categories"],[fmt(val),"Stock value"],[low,"Low or out of stock"]].map(x=>`<div class="stat"><b>${x[0]}</b><span>${x[1]}</span></div>`).join("");
  const q=$("q").value.trim().toLowerCase(),fc=$("fc").value;
  const list=docs.filter(d=>(fc==="All"||d.cat===fc)&&String(d.name).toLowerCase().includes(q));
  $("rows").innerHTML=list.length?list.map(p=>`<tr><td><div class="th"><div class="thumb">${pic(p)}</div>${esc(p.name)}</div></td><td>${esc(p.cat)}</td><td>${fmt(p.price)}</td><td class="${num(p.stock)<=3?"low":""}">${esc(p.stock)}</td><td class="act"><button data-edit="${esc(p.id)}">Edit</button><button class="del" data-del="${esc(p.id)}">${confirmId===p.id?"Confirm delete":"Delete"}</button></td></tr>`).join(""):`<tr><td colspan="5" class="empty">${docs.length?"No products match your search.":"No products saved yet. Add one on the left or import the samples."}</td></tr>`;
  $("import").hidden=docs.length>0;
}
function resetForm(){editId=null;["pn","pp","pf"].forEach(i=>$(i).value="");$("ps").value=10;$("ftitle").textContent="Add a product";$("save").textContent="Add product";$("cancel").hidden=true}
const openAdmin=()=>{read();$("admin").hidden=false;adminList()};
const closeAdmin=()=>{$("admin").hidden=true;resetForm()};
$("alink").onclick=e=>{e.preventDefault();if(sessionStorage.getItem(SK)==="1")openAdmin();else{$("err").textContent="";$("code").value="";$("login").hidden=false;$("code").focus()}};
function tryLogin(){
  if($("code").value===CODE){sessionStorage.setItem(SK,"1");$("login").hidden=true;$("code").value="";openAdmin()}
  else $("err").textContent="Wrong code. Try again.";
}
$("enter").onclick=tryLogin;
$("code").onkeydown=e=>{if(e.key==="Enter")tryLogin()};
$("lcancel").onclick=()=>{$("login").hidden=true};
$("aclose").onclick=closeAdmin;
$("logout").onclick=()=>{sessionStorage.removeItem(SK);closeAdmin()};
$("cancel").onclick=resetForm;
$("q").oninput=adminList;$("fc").onchange=adminList;
$("save").onclick=async()=>{
  const name=$("pn").value.trim(),price=Math.round(num($("pp").value)),stock=Math.max(0,Math.round(num($("ps").value)));
  if(!name||price<1){say("Enter a name and a price");return}
  const old=docs.find(d=>d.id===editId);
  const rec={id:old?old.id:"p"+Date.now().toString(36)+Math.random().toString(36).slice(2,6),name,cat:$("pc").value,price,stock,img:old?old.img||"":""};
  const f=$("pf").files[0];
  if(f){try{rec.img=await shrink(f)}catch(e){say("Could not read that photo");return}}
  const prev=docs.slice();
  if(old)docs[docs.indexOf(old)]=rec;else docs.push(rec);
  if(write()){say(old?"Changes saved":"Product added");resetForm();adminList()}else docs=prev;
};
$("rows").onclick=e=>{
  const ed=e.target.dataset.edit,id=e.target.dataset.del;
  if(ed){const p=docs.find(d=>d.id===ed);if(!p)return;editId=ed;$("pn").value=p.name;$("pc").value=p.cat;$("pp").value=p.price;$("ps").value=p.stock;$("ftitle").textContent="Edit product";$("save").textContent="Save changes";$("cancel").hidden=false;$("pn").focus()}
  if(id){
    if(confirmId!==id){confirmId=id;adminList();return}
    confirmId=null;const prev=docs.slice();docs=docs.filter(d=>d.id!==id);
    if(write()){say("Product deleted");adminList()}else docs=prev;
  }
};
$("import").onclick=()=>{docs=Shop.SAMPLES.map((s,i)=>({id:"p"+Date.now().toString(36)+i,name:s.name,cat:s.cat,price:s.price,stock:10,img:""}));if(write()){say("Sample products imported");adminList()}};
})();
