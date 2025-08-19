
/* ========= Local Storage ========= */
const LS_KEY = "simple_accounting_store_v3";
const SETTINGS_KEY = "simple_accounting_settings_v1";
function defaultStore(){
  return {
    customers:[], suppliers:[], products:[],
    sales:[], purchases:[], payments:[],
    counters:{sales:1001,purchases:2001,payments:3001,customers:1,suppliers:1,products:1},
    users:[{username:'admin', password:'admin123', role:'admin'}]
  };
}
function defaultSettings(){
  return {
    businessName:'مؤسستي',
    currency:'₪',
    vatRate:0,        // نسبة الضريبة %
    theme:'light'     // light | dark
  }
}
function loadStore(){ try{ return JSON.parse(localStorage.getItem(LS_KEY)) || defaultStore(); }catch(e){ return defaultStore(); } }
function saveStore(s){ localStorage.setItem(LS_KEY, JSON.stringify(s)); }
function loadSettings(){ try{ return JSON.parse(localStorage.getItem(SETTINGS_KEY)) || defaultSettings(); }catch(e){ return defaultSettings(); } }
function saveSettings(obj){ localStorage.setItem(SETTINGS_KEY, JSON.stringify(obj)); applyTheme(); }
function resetAll(){ localStorage.removeItem(LS_KEY); localStorage.removeItem(SETTINGS_KEY); location.reload(); }

/* ========= Helpers ========= */
function formatMoney(n){
  const cur = loadSettings().currency || '₪';
  n = Number(n||0);
  return n.toLocaleString('ar-EG',{minimumFractionDigits:2, maximumFractionDigits:2}) + ' ' + cur;
}
function today(){ return new Date().toISOString().slice(0,10); }
function byId(id){ return document.getElementById(id); }
function idv(id){ const el = byId(id); return el ? el.value : ""; }
function setv(id, v){ const el = byId(id); if(el) el.value = v; }
function setText(id, t){ const el = byId(id); if(el) el.textContent = t; }
function esc(s){ return (s||'').toString().replace(/[&<>"']/g, m=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#039;'}[m])); }
function nextId(store, key){ store.counters[key] = (store.counters[key]||1) + 1; saveStore(store); return store.counters[key]-1; }
function download(filename, text, type='text/plain'){
  const blob = new Blob([text], {type}); const url = URL.createObjectURL(blob);
  const a = document.createElement('a'); a.href=url; a.download=filename; a.click(); URL.revokeObjectURL(url);
}

/* ========= Theme ========= */
function applyTheme(){
  const s = loadSettings();
  if(s.theme==='dark'){ document.documentElement.classList.add('dark'); }
  else{ document.documentElement.classList.remove('dark'); }
}
applyTheme();

/* ========= Auth & Roles ========= */
function ensureAuth(role=null){
  if(!sessionStorage.getItem('authed')){ location.href='index.html'; return; }
  if(role){
    const r = sessionStorage.getItem('role');
    if(r!=='admin' && r!==role && role!=='any'){ alert('لا تملك صلاحية لهذه الصفحة'); history.back(); }
  }
}
function login(e){
  e.preventDefault();
  const u = idv('username').trim(), p = idv('password').trim();
  const s = loadStore();
  const user = s.users.find(x=>x.username===u && x.password===p);
  if(user){
    sessionStorage.setItem('authed','1'); sessionStorage.setItem('user',u); sessionStorage.setItem('role', user.role||'admin');
    location.href='home.html';
  }else alert('❌ بيانات الدخول غير صحيحة');
}
function logout(){ sessionStorage.clear(); location.href='index.html'; }

/* ========= Search filter for tables ========= */
function attachFilter(inputId, tableBodyId, cols=[1]){
  const input = byId(inputId), tbody = byId(tableBodyId);
  if(!input || !tbody) return;
  input.addEventListener('input', ()=>{
    const q = input.value.trim().toLowerCase();
    Array.from(tbody.rows).forEach(tr=>{
      const ok = cols.some(ci=> (tr.cells[ci]?.textContent||'').toLowerCase().includes(q));
      tr.style.display = ok ? '' : 'none';
    });
  });
}

/* ========= CRUD: Customers ========= */
function addCustomer(e){ e.preventDefault(); const s=loadStore();
  const obj = {id: nextId(s,'customers'), name:idv('c_name'), phone:idv('c_phone'), address:idv('c_address'), note:idv('c_note')};
  s.customers.push(obj); saveStore(s); clearForm('customerForm'); renderCustomers(); }
function renderCustomers(){ const s=loadStore(), tb=byId('customersBody'); if(!tb) return;
  tb.innerHTML = s.customers.map(c=>`<tr><td>${c.id}</td><td>${esc(c.name)}</td><td>${esc(c.phone||'')}</td><td>${esc(c.address||'')}</td>
  <td class="actions"><button onclick="editCustomer(${c.id})" class="btn-warning">تعديل</button>
  <button onclick="deleteCustomer(${c.id})" class="btn-danger">حذف</button></td></tr>`).join('');
  fillSelect('sale_customer', s.customers, 'اختر عميل');
  attachFilter('searchCustomers','customersBody',[1,2,3]);
}
function editCustomer(id){ const s=loadStore(), c=s.customers.find(x=>x.id===id); if(!c) return;
  setv('c_id',c.id); setv('c_name',c.name); setv('c_phone',c.phone||''); setv('c_address',c.address||''); setv('c_note',c.note||''); byId('saveCustomerBtn').textContent='تحديث'; }
function saveCustomer(e){ e.preventDefault(); const s=loadStore(), id=Number(idv('c_id')), i=s.customers.findIndex(x=>x.id===id);
  if(i>-1){ const c=s.customers[i]; c.name=idv('c_name'); c.phone=idv('c_phone'); c.address=idv('c_address'); c.note=idv('c_note'); saveStore(s); clearForm('customerForm'); byId('saveCustomerBtn').textContent='حفظ'; renderCustomers(); }}
function deleteCustomer(id){ if(!confirm('حذف هذا العميل؟')) return; const s=loadStore(); s.customers=s.customers.filter(x=>x.id!==id); saveStore(s); renderCustomers(); }

/* ========= CRUD: Suppliers ========= */
function addSupplier(e){ e.preventDefault(); const s=loadStore();
  const obj = {id: nextId(s,'suppliers'), name:idv('s_name'), phone:idv('s_phone'), address:idv('s_address'), note:idv('s_note')};
  s.suppliers.push(obj); saveStore(s); clearForm('supplierForm'); renderSuppliers(); }
function renderSuppliers(){ const s=loadStore(), tb=byId('suppliersBody'); if(!tb) return;
  tb.innerHTML = s.suppliers.map(c=>`<tr><td>${c.id}</td><td>${esc(c.name)}</td><td>${esc(c.phone||'')}</td><td>${esc(c.address||'')}</td>
  <td class="actions"><button onclick="editSupplier(${c.id})" class="btn-warning">تعديل</button>
  <button onclick="deleteSupplier(${c.id})" class="btn-danger">حذف</button></td></tr>`).join('');
  fillSelect('purchase_supplier', s.suppliers, 'اختر مورد');
  attachFilter('searchSuppliers','suppliersBody',[1,2,3]);
}
function editSupplier(id){ const s=loadStore(), c=s.suppliers.find(x=>x.id===id); if(!c) return;
  setv('s_id',c.id); setv('s_name',c.name); setv('s_phone',c.phone||''); setv('s_address',c.address||''); setv('s_note',c.note||''); byId('saveSupplierBtn').textContent='تحديث'; }
function saveSupplier(e){ e.preventDefault(); const s=loadStore(), id=Number(idv('s_id')), i=s.suppliers.findIndex(x=>x.id===id);
  if(i>-1){ const c=s.suppliers[i]; c.name=idv('s_name'); c.phone=idv('s_phone'); c.address=idv('s_address'); c.note=idv('s_note'); saveStore(s); clearForm('supplierForm'); byId('saveSupplierBtn').textContent='حفظ'; renderSuppliers(); }}
function deleteSupplier(id){ if(!confirm('حذف هذا المورد؟')) return; const s=loadStore(); s.suppliers=s.suppliers.filter(x=>x.id!==id); saveStore(s); renderSuppliers(); }

/* ========= CRUD: Products + CSV import ========= */
function addProduct(e){ e.preventDefault(); const s=loadStore();
  const obj = {id: nextId(s,'products'), name:idv('p_name'), sku:idv('p_sku'), cost:Number(idv('p_cost')||0), price:Number(idv('p_price')||0), qty:Number(idv('p_qty')||0), note:idv('p_note')};
  s.products.push(obj); saveStore(s); clearForm('productForm'); renderProducts(); refreshProductOptions(); }
function renderProducts(){ const s=loadStore(), tb=byId('productsBody'); if(!tb) return;
  tb.innerHTML = s.products.map(p=>`<tr><td>${p.id}</td><td>${esc(p.name)}</td><td>${esc(p.sku||'')}</td><td>${formatMoney(p.cost)}</td><td>${formatMoney(p.price)}</td><td>${p.qty}</td>
    <td class="actions"><button onclick="editProduct(${p.id})" class="btn-warning">تعديل</button><button onclick="deleteProduct(${p.id})" class="btn-danger">حذف</button></td></tr>`).join('');
  refreshProductOptions(); attachFilter('searchProducts','productsBody',[1,2]);
}
function editProduct(id){ const s=loadStore(), p=s.products.find(x=>x.id===id); if(!p) return;
  setv('p_id',p.id); setv('p_name',p.name); setv('p_sku',p.sku||''); setv('p_cost',p.cost); setv('p_price',p.price); setv('p_qty',p.qty); setv('p_note',p.note||''); byId('saveProductBtn').textContent='تحديث'; }
function saveProduct(e){ e.preventDefault(); const s=loadStore(), id=Number(idv('p_id')), i=s.products.findIndex(x=>x.id===id);
  if(i>-1){ const p=s.products[i]; p.name=idv('p_name'); p.sku=idv('p_sku'); p.cost=Number(idv('p_cost')||0); p.price=Number(idv('p_price')||0); p.qty=Number(idv('p_qty')||0); p.note=idv('p_note'); saveStore(s); clearForm('productForm'); byId('saveProductBtn').textContent='حفظ'; renderProducts(); }}
function deleteProduct(id){ if(!confirm('حذف هذا الصنف؟')) return; const s=loadStore(); s.products=s.products.filter(x=>x.id!==id); saveStore(s); renderProducts(); refreshProductOptions(); }
function importProductsCSV(ev){
  const f=ev.target.files[0]; if(!f) return; const r=new FileReader();
  r.onload=()=>{ const lines=r.result.split(/\r?\n/).filter(Boolean);
    const s=loadStore(); for(const ln of lines.slice(1)){ // skip header
      const [name,sku,cost,price,qty] = ln.split(','); if(!name) continue;
      s.products.push({id: nextId(s,'products'), name:name.trim(), sku:(sku||'').trim(), cost:Number(cost||0), price:Number(price||0), qty:Number(qty||0)});
    } saveStore(s); renderProducts(); };
  r.readAsText(f);
}

/* ========= Invoices (Sales/Purchases) with VAT & Discount + SKU quick add ========= */
function refreshProductOptions(){
  const s = loadStore();
  document.querySelectorAll('.productSelect').forEach(sel=>{
    const cur = sel.value;
    sel.innerHTML = '<option value="">اختر صنف</option>' + s.products.map(p=>`<option value="${p.id}">${esc(p.name)}</option>`).join('');
    if(cur) sel.value = cur;
  });
}
function addItemRow(containerId, preset=null){
  const el = byId(containerId);
  const row = document.createElement('div'); row.className='item-row';
  row.innerHTML = `
    <select class="productSelect" onchange="onItemChange(this)"></select>
    <input type="text" placeholder="SKU" onkeydown="skuEnter(event,this)">
    <input type="number" placeholder="الكمية" min="0" step="1" oninput="onItemChange(this)">
    <input type="number" placeholder="السعر" min="0" step="0.01" oninput="onItemChange(this)">
    <input type="number" placeholder="الإجمالي" min="0" step="0.01" readonly>
    <button type="button" class="btn-danger" onclick="this.parentElement.remove(); computeTotals()">حذف</button>
  `;
  el.appendChild(row); refreshProductOptions();
  if(preset){
    const [sel,sku,qty,price] = row.querySelectorAll('select,input');
    sel.value = String(preset.productId||''); sku.value = preset.sku||''; qty.value = preset.qty||1; price.value = preset.price||0;
  }
}
function skuEnter(ev, input){
  if(ev.key==='Enter'){
    const s=loadStore(); const val=input.value.trim();
    const p=s.products.find(x=>x.sku && x.sku.toLowerCase()===val.toLowerCase());
    const row=input.closest('.item-row'); if(p && row){
      row.querySelector('.productSelect').value = String(p.id);
      const priceEl = row.querySelectorAll('input')[3];
      const page = document.body.dataset.page || '';
      priceEl.value = (page==='sales') ? p.price : p.cost;
      onItemChange(input);
    }
  }
}
function onItemChange(input){
  const row = input.closest('.item-row'); if(!row) return;
  const [sel, skuEl, qtyEl, priceEl, totalEl] = row.querySelectorAll('select,input');
  const page = document.body.dataset.page || '';
  const s = loadStore();
  const p = s.products.find(x=>String(x.id)===String(sel.value));
  if(p && !priceEl.value){ priceEl.value = page==='sales' ? p.price : p.cost; }
  const qty = Number(qtyEl.value||0), price = Number(priceEl.value||0);
  totalEl.value = (qty*price).toFixed(2);
  computeTotals();
}
function computeTotals(){
  const sub = Array.from(document.querySelectorAll('.item-row')).reduce((sum,row)=>{
    const t = row.querySelectorAll('input')[4].value || 0; return sum + Number(t);
  },0);
  const disc = Number(idv('discount')||0); // %
  const vatRate = Number(idv('vat')||0);   // %
  const afterDisc = sub * (1 - disc/100);
  const vat = afterDisc * (vatRate/100);
  const total = afterDisc + vat;
  const paid = Number(idv('paid')||0);
  setText('subTotal', formatMoney(sub));
  setText('discAmount', formatMoney(sub - afterDisc));
  setText('vatAmount', formatMoney(vat));
  setText('total', formatMoney(total));
  setText('remain', formatMoney(Math.max(total - paid, 0)));
}
function submitInvoice(type){
  const s = loadStore(); const isSales = type==='sales';
  const partySel = byId(isSales ? 'sale_customer' : 'purchase_supplier');
  const partyId = Number(partySel.value); if(!partyId){ alert('اختر الطرف'); return; }
  const items = Array.from(document.querySelectorAll('.item-row')).map(row=>{
    const [sel, skuEl, qtyEl, priceEl, totalEl] = row.querySelectorAll('select,input');
    return { productId:Number(sel.value), sku:skuEl.value.trim(), qty:Number(qtyEl.value||0), price:Number(priceEl.value||0), total:Number(totalEl.value||0) };
  }).filter(i=>i.productId && i.qty>0);
  if(items.length===0){ alert('أضف بندًا واحدًا على الأقل'); return; }
  const sub = items.reduce((a,i)=>a+i.total,0);
  const inv = {
    id: isSales ? (s.counters.sales++) : (s.counters.purchases++),
    date: idv('date') || today(),
    partyId,
    items,
    discount:Number(idv('discount')||0),
    vatRate:Number(idv('vat')||loadSettings().vatRate||0),
    paid:Number(idv('paid')||0),
    note:idv('note')||''
  };
  inv.subTotal = sub;
  const afterDisc = sub * (1 - inv.discount/100);
  inv.vatAmount = afterDisc * (inv.vatRate/100);
  inv.total = afterDisc + inv.vatAmount;

  if(isSales){
    s.sales.push(inv);
    inv.items.forEach(it=>{ const p=s.products.find(x=>x.id===it.productId); if(p) p.qty -= it.qty; });
  }else{
    s.purchases.push(inv);
    inv.items.forEach(it=>{ const p=s.products.find(x=>x.id===it.productId); if(p) p.qty += it.qty; });
  }
  saveStore(s);
  alert('تم حفظ الفاتورة رقم: '+inv.id);
  location.href = `invoice_view.html?type=${isSales?'sales':'purchases'}&id=${inv.id}`;
}

/* ========= Payments ========= */
function addPayment(e){ e.preventDefault(); const s=loadStore();
  const kind = idv('pay_kind'); const partyId=Number(idv('pay_party')); const amount=Number(idv('pay_amount')||0);
  if(!partyId || !amount){ alert('أدخل الطرف والمبلغ'); return; }
  s.payments.push({id:s.counters.payments++, date:idv('pay_date')||today(), type:kind, partyType:(kind==='in'?'customer':'supplier'), partyId, amount, note:idv('pay_note')||''});
  saveStore(s); clearForm('paymentForm'); renderPayments();
}
function renderPayments(){
  const s=loadStore(), tb=byId('paymentsBody'); if(!tb) return;
  tb.innerHTML = s.payments.map(p=>{
    const name = p.partyType==='customer' ? (s.customers.find(c=>c.id===p.partyId)?.name||'') : (s.suppliers.find(c=>c.id===p.partyId)?.name||'');
    const dir = p.type==='in' ? 'من عميل' : 'إلى مورد';
    return `<tr><td>${p.id}</td><td>${esc(p.date)}</td><td>${esc(dir)}</td><td>${esc(name)}</td><td>${formatMoney(p.amount)}</td><td>${esc(p.note||'')}</td></tr>`;
  }).join('');
  fillSelect('pay_party', (idv('pay_kind')==='in' ? loadStore().customers : loadStore().suppliers), 'اختر الطرف');
}

/* ========= Reports ========= */
function calcPartyBalance(kind, id){
  const s=loadStore(); let bal=0;
  if(kind==='customer'){
    s.sales.filter(x=>x.partyId===id).forEach(inv=> bal += (inv.total - inv.paid));
    s.payments.filter(p=>p.partyType==='customer' && p.partyId===id && p.type==='in').forEach(p=> bal -= p.amount);
  }else{
    s.purchases.filter(x=>x.partyId===id).forEach(inv=> bal += (inv.total - inv.paid));
    s.payments.filter(p=>p.partyType==='supplier' && p.partyId===id && p.type==='out').forEach(p=> bal -= p.amount);
  }
  return bal;
}
function renderReports(){
  const s=loadStore();
  const k1=s.sales.reduce((a,x)=>a+x.total,0), k2=s.purchases.reduce((a,x)=>a+x.total,0);
  const k3=s.payments.reduce((a,x)=>a+(x.type==='in'?x.amount:0),0), k4=s.payments.reduce((a,x)=>a+(x.type==='out'?x.amount:0),0);
  setText('k_sales',formatMoney(k1)); setText('k_purchases',formatMoney(k2)); setText('k_in',formatMoney(k3)); setText('k_out',formatMoney(k4));
  setText('profit', formatMoney(k1 - k2));
  const cb=byId('rep_customers'); if(cb){ cb.innerHTML = s.customers.map(c=>`<tr><td>${c.id}</td><td>${esc(c.name)}</td><td>${formatMoney(calcPartyBalance('customer',c.id))}</td></tr>`).join(''); }
  const sb=byId('rep_suppliers'); if(sb){ sb.innerHTML = s.suppliers.map(c=>`<tr><td>${c.id}</td><td>${esc(c.name)}</td><td>${formatMoney(calcPartyBalance('supplier',c.id))}</td></tr>`).join(''); }
}
function exportCSV(){
  const s=loadStore();
  const rows=[['نوع','رقم','تاريخ','طرف','إجمالي','مدفوع','ملاحظة']];
  for(const inv of s.sales){ rows.push(['بيع',inv.id,inv.date,(s.customers.find(c=>c.id===inv.partyId)?.name||''),inv.total,inv.paid,inv.note||'']); }
  for(const inv of s.purchases){ rows.push(['شراء',inv.id,inv.date,(s.suppliers.find(c=>c.id===inv.partyId)?.name||''),inv.total,inv.paid,inv.note||'']); }
  const csv = rows.map(r=>r.map(x=>`"${String(x).replace(/"/g,'""')}"`).join(',')).join('\n');
  download('reports.csv', csv, 'text/csv');
}

/* ========= Invoices List & Printable ========= */
function renderInvoicesList(){
  const s=loadStore(); const t=byId('invBody'); if(!t) return;
  const type=idv('inv_type')||'sales'; const from=idv('from')||'', to=idv('to')||'';
  const data = (type==='sales'?s.sales:s.purchases).filter(inv=> (!from || inv.date>=from) && (!to || inv.date<=to));
  t.innerHTML = data.map(inv=>{
    const name = (type==='sales' ? (s.customers.find(c=>c.id===inv.partyId)?.name||'') : (s.suppliers.find(c=>c.id===inv.partyId)?.name||''));
    return `<tr>
      <td>${inv.id}</td><td>${esc(inv.date)}</td><td>${esc(name)}</td>
      <td>${formatMoney(inv.total)}</td><td>${formatMoney(inv.paid)}</td>
      <td class="actions">
        <button onclick="openInvoice('${type}',${inv.id})">عرض/طباعة</button>
      </td></tr>`;
  }).join('');
}
function openInvoice(type, id){ location.href = `invoice_view.html?type=${type}&id=${id}`; }
function renderInvoiceView(){
  const params = new URLSearchParams(location.search);
  const type = params.get('type')||'sales', id = Number(params.get('id')||0);
  const s=loadStore();
  const inv = (type==='sales'?s.sales:s.purchases).find(x=>x.id===id);
  if(!inv){ byId('invArea').innerHTML = '<div class="card">لم يتم العثور على الفاتورة</div>'; return; }
  const settings = loadSettings();
  const party = type==='sales' ? (s.customers.find(c=>c.id===inv.partyId)||{}) : (s.suppliers.find(c=>c.id===inv.partyId)||{});
  const rows = inv.items.map((it,i)=>{
    const p=s.products.find(x=>x.id===it.productId)||{};
    return `<tr><td>${i+1}</td><td>${esc(p.name||'')}</td><td>${esc(it.sku||'')}</td><td>${it.qty}</td><td>${formatMoney(it.price)}</td><td>${formatMoney(it.total)}</td></tr>`;
  }).join('');
  const afterDisc = inv.subTotal*(1 - (inv.discount||0)/100);
  const vatAmt = inv.vatAmount||0;
  const total = inv.total||afterDisc+vatAmt;
  byId('invArea').innerHTML = `
  <div class="print-area card">
    <h2>${esc(settings.businessName)} - ${type==='sales'?'فاتورة بيع':'فاتورة شراء'} <span class="badge">#${inv.id}</span></h2>
    <div class="small">التاريخ: ${esc(inv.date)}</div>
    <div class="small">الطرف: ${esc(party.name||'')}</div>
    <hr>
    <table class="table">
      <thead><tr><th>#</th><th>الصنف</th><th>SKU</th><th>الكمية</th><th>السعر</th><th>الإجمالي</th></tr></thead>
      <tbody>${rows}</tbody>
    </table>
    <div style="text-align:left">
      <div>الإجمالي قبل الخصم: <b>${formatMoney(inv.subTotal||0)}</b></div>
      <div>الخصم (${inv.discount||0}%): <b>${formatMoney((inv.subTotal||0)-afterDisc)}</b></div>
      <div>الضريبة (${inv.vatRate||0}%): <b>${formatMoney(vatAmt)}</b></div>
      <div>الإجمالي النهائي: <b>${formatMoney(total)}</b></div>
      <div>المدفوع: <b>${formatMoney(inv.paid||0)}</b></div>
      <div>المتبقي: <b>${formatMoney(Math.max(total - (inv.paid||0),0))}</b></div>
    </div>
    <div class="btn-row no-print" style="margin-top:8px">
      <button onclick="window.print()" class="btn-success">طباعة</button>
      <button onclick="download('invoice-'+${inv.id}+'.json', JSON.stringify(${JSON.stringify({})}.constructor(arguments), null, 2), 'application/json')" style="display:none"></button>
      <button onclick="download('invoice-'+${inv.id}+'.json', JSON.stringify(${''}.concat([JSON.stringify(inv)]).pop() && inv, null, 2), 'application/json')" class="btn-secondary">تنزيل JSON</button>
    </div>
  </div>`;
}

/* ========= Settings (business, VAT, currency, users) ========= */
function loadSettingsForm(){
  const st = loadSettings();
  setv('biz', st.businessName); setv('currency', st.currency); setv('vatRate', st.vatRate); setv('theme', st.theme);
  renderUsers();
}
function saveSettingsForm(e){
  e.preventDefault();
  const st = loadSettings();
  st.businessName = idv('biz'); st.currency=idv('currency')||'₪'; st.vatRate=Number(idv('vatRate')||0); st.theme=idv('theme')||'light';
  saveSettings(st); alert('تم الحفظ');
}
function renderUsers(){
  const s=loadStore(), tb=byId('usersBody'); if(!tb) return;
  tb.innerHTML = s.users.map(u=>`<tr><td>${esc(u.username)}</td><td>${esc(u.role)}</td>
    <td class="actions"><button onclick="deleteUser('${u.username}')" class="btn-danger">حذف</button></td></tr>`).join('');
}
function addUser(e){
  e.preventDefault(); const s=loadStore();
  const u=idv('u_username').trim(), p=idv('u_password').trim(), r=idv('u_role');
  if(!u||!p){ alert('أدخل المستخدم وكلمة المرور'); return; }
  if(s.users.find(x=>x.username===u)){ alert('المستخدم موجود'); return; }
  s.users.push({username:u,password:p,role:r}); saveStore(s); clearForm('userForm'); renderUsers();
}
function deleteUser(u){
  if(u==='admin'){ alert('لا يمكن حذف المستخدم الافتراضي'); return; }
  const s=loadStore(); s.users = s.users.filter(x=>x.username!==u); saveStore(s); renderUsers();
}

/* ========= Common DOM Ready ========= */
document.addEventListener('DOMContentLoaded', ()=>{
  const page = document.body.dataset.page || '';
  if(page && page!=='login'){ ensureAuth('any'); }
  if(page==='customers'){ renderCustomers(); }
  if(page==='suppliers'){ renderSuppliers(); }
  if(page==='products'){ renderProducts(); }
  if(page==='sales' || page==='purchases'){
    setv('vat', loadSettings().vatRate||0);
    addItemRow('items'); computeTotals(); refreshProductOptions();
  }
  if(page==='payments'){ renderPayments(); }
  if(page==='reports'){ renderReports(); }
  if(page==='invoices'){ renderInvoicesList(); }
  if(page==='invoice_view'){ renderInvoiceView(); }
  if(page==='settings'){ loadSettingsForm(); }
});
function fillSelect(id, list, placeholder){
  const sel=byId(id); if(!sel) return;
  sel.innerHTML = `<option value="">${placeholder||'اختر'}</option>` + (list||[]).map(x=>`<option value="${x.id}">${esc(x.name)}</option>`).join('');
}
function clearForm(formId){ const f=byId(formId); if(!f) return; f.reset(); const hid=f.querySelector('input[type=hidden]'); if(hid) hid.value=''; }
