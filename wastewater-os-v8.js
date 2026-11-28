
/* AI WASTEWATER OS - VERSION 8.0
   NETWORK + REVENUE MANAGEMENT
*/

(() => {
"use strict";

const $ = id => document.getElementById(id);

const esc = value =>
String(value ?? "").replace(/[&<>"']/g, c => ({
"&":"&amp;",
"<":"&lt;",
">":"&gt;",
'"':"&quot;",
"'":"&#39;"
}[c]));

const today = () => {
const d = new Date();
return `${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,"0")}-${String(d.getDate()).padStart(2,"0")}`;
};

const money = n => Number(n || 0).toLocaleString("fa-IR");

const uid = () => Date.now().toString(36) + Math.random().toString(36).slice(2);

function init() {

if (!window.db || typeof window.save !== "function") {
console.error("Wastewater OS database not found");
return;
}

db.networkRecords = db.networkRecords || [];
db.revenueRecords = db.revenueRecords || [];

save();

const style = document.createElement("style");

style.textContent = `
.v8-grid {
display:grid;
grid-template-columns:repeat(4,minmax(0,1fr));
gap:12px;
margin:15px 0;
}
.v8-card {
background:#102b43;
border:1px solid #286080;
border-radius:12px;
padding:15px;
color:white;
}
.v8-card small {color:#9ec8e2}
.v8-card strong {
display:block;
font-size:20px;
margin-top:8px;
color:#42c8a5;
}
.v8-form {
display:grid;
grid-template-columns:repeat(3,minmax(0,1fr));
gap:10px;
}
.v8-form label {
display:block;
font-size:12px;
margin-bottom:5px;
}
.v8-form input,
.v8-form select,
.v8-form textarea {
width:100%;
padding:10px;
border-radius:7px;
border:1px solid #36566d;
background:#102b43;
color:white;
box-sizing:border-box;
}
.v8-wide {grid-column:1/-1}
.v8-table {
width:100%;
border-collapse:collapse;
white-space:nowrap;
}
.v8-table th,.v8-table td {
padding:10px;
border-bottom:1px solid #36566d;
text-align:right;
font-size:12px;
}
.v8-table th {background:#173e5c}
.v8-wrap {overflow:auto}
@media(max-width:750px) {
.v8-grid {grid-template-columns:repeat(2,1fr)}
.v8-form {grid-template-columns:repeat(2,1fr)}
}
@media(max-width:430px) {
.v8-form {grid-template-columns:1fr}
}
`;

document.head.appendChild(style);

const nav = document.querySelector(".nav");
const content = document.querySelector(".content");

if (!nav || !content) return;

function addNav(page,label) {
const b = document.createElement("button");
b.dataset.page = page;
b.textContent = label;

b.addEventListener("click",() => {
if (typeof window.navigate === "function") {
window.navigate(page);
}
});

const backup = nav.querySelector('[data-page="backup"]');
nav.insertBefore(b,backup || null);
}

addNav("network-v8","مدیریت شبکه فاضلاب");
addNav("revenue-v8","مدیریت درآمد و وصول");

function page(id,title,html) {
return `
<section class="page" id="page-${id}">
<h2>${title}</h2>
${html}
</section>`;
}

content.insertAdjacentHTML("beforeend",

page("network-v8","مدیریت شبکه فاضلاب",`

<div class="v8-grid" id="netKpis"></div>

<div class="panel">
<h3>ثبت عملکرد شبکه</h3>

<form id="netForm" class="v8-form">

<div>
<label>تاریخ عملیات</label>
<input type="date" id="nDate" required>
</div>

<div>
<label>نوع فعالیت</label>
<select id="nType">
<option>رفع گرفتگی</option>
<option>شست‌وشوی شبکه</option>
<option>بازدید منهول</option>
<option>لایروبی</option>
<option>رفع شکستگی</option>
<option>اصلاح انشعاب</option>
<option>توسعه شبکه</option>
<option>حادثه ۱۲۲</option>
<option>همسطح‌سازی دریچه</option>
<option>سایر</option>
</select>
</div>

<div>
<label>محدوده / خیابان</label>
<input id="nArea" required>
</div>

<div>
<label>طول عملیات (متر)</label>
<input type="number" id="nLength" min="0">
</div>

<div>
<label>تعداد منهول</label>
<input type="number" id="nManholes" min="0">
</div>

<div>
<label>شماره حادثه ۱۲۲</label>
<input id="nTicket">
</div>

<div>
<label>گروه اجرایی</label>
<input id="nTeam">
</div>

<div>
<label>وضعیت</label>
<select id="nStatus">
<option>انجام‌شده</option>
<option>در حال انجام</option>
<option>نیازمند پیگیری</option>
</select>
</div>

<div>
<label>هزینه عملیات (ریال)</label>
<input type="number" id="nCost" min="0">
</div>

<div class="v8-wide">
<label>فعالیت انجام شده / عملکرد</label>
<textarea id="nPerformance"></textarea>
</div>

<div class="v8-wide">
<button type="submit" class="btn primary">
ذخیره عملکرد شبکه
</button>
</div>

</form>
</div>

<div class="panel">
<h3>سوابق عملیات شبکه</h3>

<input id="nSearch" placeholder="جست‌وجو">

<div class="v8-wrap">
<table class="v8-table">
<thead>
<tr>
<th>تاریخ</th>
<th>فعالیت</th>
<th>محدوده</th>
<th>طول</th>
<th>منهول</th>
<th>وضعیت</th>
<th>عملکرد</th>
</tr>
</thead>
<tbody id="netRows"></tbody>
</table>
</div>

<button class="btn" id="nExport">خروجی Excel</button>
</div>
`),

page("revenue-v8","مدیریت درآمد و وصول",`

<div class="v8-grid" id="revKpis"></div>

<div class="panel">
<h3>ثبت پرونده درآمدی</h3>

<form id="revForm" class="v8-form">

<div>
<label>تاریخ شناسایی</label>
<input type="date" id="rDate" required>
</div>

<div>
<label>نوع پرونده</label>
<select id="rType">
<option>انشعاب غیرمجاز</option>
<option>فروش انشعاب</option>
<option>اصلاح انشعاب</option>
<option>مطالبات معوق</option>
<option>سایر درآمدها</option>
</select>
</div>

<div>
<label>شناسه اشتراک</label>
<input id="rCode">
</div>

<div>
<label>نام مشترک</label>
<input id="rCustomer">
</div>

<div>
<label>نشانی</label>
<input id="rAddress">
</div>

<div>
<label>وضعیت</label>
<select id="rStatus">
<option>شناسایی‌شده</option>
<option>در حال بررسی</option>
<option>ابلاغ‌شده</option>
<option>قابل وصول</option>
<option>بخشی وصول‌شده</option>
<option>تسویه‌شده</option>
</select>
</div>

<div>
<label>درآمد شناسایی‌شده (ریال)</label>
<input type="number" id="rIdentified" min="0" required>
</div>

<div>
<label>درآمد قابل وصول (ریال)</label>
<input type="number" id="rCollectible" min="0" required>
</div>

<div>
<label>درآمد وصول‌شده (ریال)</label>
<input type="number" id="rCollected" min="0" value="0" required>
</div>

<div>
<label>مسئول پیگیری</label>
<input id="rOwner">
</div>

<div class="v8-wide">
<label>توضیحات</label>
<textarea id="rNotes"></textarea>
</div>

<div class="v8-wide">
<button type="submit" class="btn primary">
ذخیره پرونده درآمدی
</button>
</div>

</form>
</div>

<div class="panel">
<h3>دفتر درآمد و وصول</h3>

<input id="rSearch" placeholder="جست‌وجوی پرونده">

<div class="v8-wrap">
<table class="v8-table">
<thead>
<tr>
<th>تاریخ</th>
<th>نوع پرونده</th>
<th>شناسه</th>
<th>مشترک</th>
<th>شناسایی‌شده</th>
<th>قابل وصول</th>
<th>وصول‌شده</th>
<th>مانده</th>
</tr>
</thead>
<tbody id="revRows"></tbody>
</table>
</div>

<button class="btn" id="rExport">خروجی Excel</button>
</div>
`)
);

$("nDate").value = today();
$("rDate").value = today();

$("netForm").onsubmit = e => {
e.preventDefault();

const x = {
id:uid(),
date:$("nDate").value,
type:$("nType").value,
area:$("nArea").value,
length:Number($("nLength").value || 0),
manholes:Number($("nManholes").value || 0),
ticket:$("nTicket").value,
team:$("nTeam").value,
status:$("nStatus").value,
cost:Number($("nCost").value || 0),
performance:$("nPerformance").value
};

db.networkRecords.unshift(x);
save();
e.target.reset();
$("nDate").value=today();
renderNet();
};

$("revForm").onsubmit = e => {
e.preventDefault();

const identified=Number($("rIdentified").value);
const collectible=Number($("rCollectible").value);
const collected=Number($("rCollected").value);

if(collectible>identified)
return alert("قابل وصول بیشتر از شناسایی‌شده است.");

if(collected>collectible)
return alert("وصول‌شده بیشتر از قابل وصول است.");

const x={
id:uid(),
date:$("rDate").value,
type:$("rType").value,
code:$("rCode").value,
customer:$("rCustomer").value,
address:$("rAddress").value,
status:$("rStatus").value,
identified,collectible,collected,
owner:$("rOwner").value,
notes:$("rNotes").value
};

db.revenueRecords.unshift(x);
save();
e.target.reset();
$("rDate").value=today();
$("rCollected").value=0;
renderRev();
};

$("nSearch").oninput=renderNet;
$("rSearch").oninput=renderRev;

function renderNet(){
const q=$("nSearch").value.toLowerCase();
const a=db.networkRecords.filter(x =>
JSON.stringify(x).toLowerCase().includes(q)
);

$("netKpis").innerHTML=`
<div class="v8-card"><small>تعداد عملیات</small><strong>${money(db.networkRecords.length)}</strong></div>
<div class="v8-card"><small>طول عملیات (متر)</small><strong>${money(db.networkRecords.reduce((s,x)=>s+Number(x.length||0),0))}</strong></div>
<div class="v8-card"><small>هزینه ثبت‌شده (ریال)</small><strong>${money(db.networkRecords.reduce((s,x)=>s+Number(x.cost||0),0))}</strong></div>
<div class="v8-card"><small>عملیات انجام‌شده</small><strong>${money(db.networkRecords.filter(x=>x.status==="انجام‌شده").length)}</strong></div>`;

$("netRows").innerHTML=a.map(x=>`
<tr>
<td>${esc(x.date)}</td>
<td>${esc(x.type)}</td>
<td>${esc(x.area)}</td>
<td>${money(x.length)}</td>
<td>${money(x.manholes)}</td>
<td>${esc(x.status)}</td>
<td>${esc(x.performance)}</td>
</tr>`).join("");
}

function renderRev(){
const q=$("rSearch").value.toLowerCase();
const a=db.revenueRecords.filter(x =>
JSON.stringify(x).toLowerCase().includes(q)
);

const sum=k=>db.revenueRecords.reduce((s,x)=>s+Number(x[k]||0),0);

$("revKpis").innerHTML=`
<div class="v8-card"><small>درآمد شناسایی‌شده</small><strong>${money(sum("identified"))}</strong></div>
<div class="v8-card"><small>درآمد قابل وصول</small><strong>${money(sum("collectible"))}</strong></div>
<div class="v8-card"><small>درآمد وصول‌شده</small><strong>${money(sum("collected"))}</strong></div>
<div class="v8-card"><small>مانده قابل وصول</small><strong>${money(sum("collectible")-sum("collected"))}</strong></div>`;

$("revRows").innerHTML=a.map(x=>`
<tr>
<td>${esc(x.date)}</td>
<td>${esc(x.type)}</td>
<td>${esc(x.code)}</td>
<td>${esc(x.customer)}</td>
<td>${money(x.identified)}</td>
<td>${money(x.collectible)}</td>
<td>${money(x.collected)}</td>
<td>${money(x.collectible-x.collected)}</td>
</tr>`).join("");
}

function exportCSV(name,headers,rows){
const cell=v=>'"'+String(v??"").replace(/"/g,'""')+'"';
const csv="\uFEFF"+[headers,...rows].map(r=>r.map(cell).join(",")).join("\r\n");
const blob=new Blob([csv],{type:"text/csv;charset=utf-8"});
const url=URL.createObjectURL(blob);
const a=document.createElement("a");
a.href=url;a.download=name;a.click();
URL.revokeObjectURL(url);
}

$("nExport").onclick=()=>exportCSV("Network.csv",
["Date","Activity","Area","Length","Manholes","Status","Performance"],
db.networkRecords.map(x=>[x.date,x.type,x.area,x.length,x.manholes,x.status,x.performance]));

$("rExport").onclick=()=>exportCSV("Revenue.csv",
["Date","Type","Code","Customer","Identified","Collectible","Collected","Balance"],
db.revenueRecords.map(x=>[x.date,x.type,x.code,x.customer,x.identified,x.collectible,x.collected,x.collectible-x.collected]));

renderNet();
renderRev();

}

if(document.readyState==="loading")
document.addEventListener("DOMContentLoaded",init);
else init();

})();
