// دوال مساعدة للتنسيق
function formatCurrency(num) {
    return Number(num).toLocaleString('en-IQ') + ' د.ع';
}

function removeCommas(str) {
    return str ? String(str).replace(/,/g, '') : '0';
}

function formatInputCurrency(input) {
    let value = input.value.replace(/,/g, '');
    if (!isNaN(value) && value !== '') {
        input.value = Number(value).toLocaleString('en-US');
    }
}

// تهيئة البيانات
let customers = JSON.parse(localStorage.getItem('customers')) || [];
let products = JSON.parse(localStorage.getItem('products')) || [];
let sales = JSON.parse(localStorage.getItem('sales')) || [];

window.onload = function() {
    // تعيين التاريخ الحالي
    const dateInput = document.getElementById('saleDate');
    if(dateInput) dateInput.valueAsDate = new Date();
    
    updateDropdowns();
    renderCustomerList();
    renderProductList();
    renderRecords();
    
    // تأكد من تحميل صف أول للسلع عند الفتح
    if(document.getElementById('productsContainer')) {
        addProductRow();
    }
};

function openTab(tabName) {
    const contents = document.querySelectorAll('.tab-content');
    contents.forEach(c => c.classList.remove('active'));
    const buttons = document.querySelectorAll('.tab-btn');
    buttons.forEach(b => b.classList.remove('active'));
    
    const target = document.getElementById(tabName);
    if(target) target.classList.add('active');
    
    const btnIndex = ['customers', 'sales', 'products', 'records'].indexOf(tabName);
    if(btnIndex !== -1 && buttons[btnIndex]) buttons[btnIndex].classList.add('active');
}

// إدارة العملاء
function saveCustomer() {
    const nameInput = document.getElementById('custName');
    const phoneInput = document.getElementById('custPhone');
    
    const name = nameInput.value;
    const phone = phoneInput.value;
    
    if (name === '') return alert('الاسم مطلوب');

    const newCustomer = { id: Date.now(), name: name, phone: phone };
    customers.push(newCustomer);
    localStorage.setItem('customers', JSON.stringify(customers));
    
    nameInput.value = '';
    phoneInput.value = '';
    
    updateDropdowns();
    renderCustomerList();
    
    openTab('sales');
    const saleCustSelect = document.getElementById('saleCustomer');
    if(saleCustSelect) saleCustSelect.value = newCustomer.id;
}

function deleteCustomer(id) {
    if(confirm('هل أنت متأكد من حذف هذا العميل؟')) {
        customers = customers.filter(c => c.id !== id);
        localStorage.setItem('customers', JSON.stringify(customers));
        renderCustomerList();
        updateDropdowns();
    }
}

function renderCustomerList() {
    const list = document.getElementById('customerListDisplay');
    if(!list) return;
    list.innerHTML = '';
    customers.forEach(c => {
        const div = document.createElement('div');
        div.className = 'list-item';
        div.innerHTML = `
            <span>${c.name} <small>(${c.phone})</small></span>
            <button class="btn-sm btn-delete" onclick="deleteCustomer(${c.id})">حذف</button>
        `;
        list.appendChild(div);
    });
}

// إدارة السلع
function saveProduct() {
    const nameInput = document.getElementById('prodName');
    const priceInput = document.getElementById('prodPrice');
    
    const name = nameInput.value;
    const price = removeCommas(priceInput.value);
    
    if (name === '') return alert('اسم السلعة مطلوب');

    const newProduct = { id: Date.now(), name: name, price: price };
    products.push(newProduct);
    localStorage.setItem('products', JSON.stringify(products));

    nameInput.value = '';
    priceInput.value = '';
    
    updateDropdowns();
    renderProductList();
    
    document.querySelectorAll('.prod-select').forEach(select => {
        const currentVal = select.value;
        populateProductSelect(select);
        select.value = currentVal;
    });
}

function deleteProduct(id) {
    if(confirm('حذف السلعة؟')) {
        products = products.filter(p => p.id !== id);
        localStorage.setItem('products', JSON.stringify(products));
        renderProductList();
        updateDropdowns();
    }
}

function renderProductList() {
    const list = document.getElementById('productListDisplay');
    if(!list) return;
    list.innerHTML = '';
    products.forEach(p => {
        const div = document.createElement('div');
        div.className = 'list-item';
        div.innerHTML = `
            <span>${p.name} - ${formatCurrency(p.price)}</span>
            <div>
                <button class="btn-sm btn-delete" onclick="deleteProduct(${p.id})">حذف</button>
            </div>
        `;
        list.appendChild(div);
    });
}

// إدارة البيع
function updateDropdowns() {
    const custSelect = document.getElementById('saleCustomer');
    if(!custSelect) return;
    
    custSelect.innerHTML = '<option value="">-- اختر العميل --</option>';
    customers.forEach(c => {
        const opt = document.createElement('option');
        opt.value = c.id;
        opt.textContent = c.name;
        custSelect.appendChild(opt);
    });
}

function populateProductSelect(selectElement) {
    selectElement.innerHTML = '<option value="">اختر السلعة</option>';
    products.forEach(p => {
        const opt = document.createElement('option');
        opt.value = p.id;
        opt.textContent = p.name;
        opt.dataset.price = p.price;
        selectElement.appendChild(opt);
    });
}

function addProductRow(existingItem = null) {
    const container = document.getElementById('productsContainer');
    if(!container) return;
    
    const rowId = Date.now() + Math.random();
    
    const div = document.createElement('div');
    div.className = 'product-row';
    div.id = `row-${rowId}`;
    div.innerHTML = `
        <div style="flex: 2;">
            <select class="prod-select" onchange="updateRowPrice(this)" style="padding: 8px;">
                </select>
        </div>
        <div style="flex: 1;">
            <input type="number" class="qty-input" value="1" min="1" placeholder="عدد" oninput="calculateTotals()" style="padding: 8px;">
        </div>
        <div style="flex: 1.5;">
            <input type="text" class="price-input" placeholder="سعر" oninput="formatInputCurrency(this); calculateTotals()" style="padding: 8px;">
        </div>
        <button class="remove-row-btn" onclick="removeRow('${rowId}')">×</button>
    `;
    
    container.appendChild(div);
    
    const select = div.querySelector('.prod-select');
    populateProductSelect(select);

    if (existingItem) {
        select.value = existingItem.id;
        div.querySelector('.qty-input').value = existingItem.qty;
        div.querySelector('.price-input').value = Number(existingItem.price).toLocaleString('en-US');
    }
}

function removeRow(rowId) {
    const rows = document.querySelectorAll('.product-row');
    if (rows.length > 1) {
        const row = document.getElementById(`row-${rowId}`);
        if(row) row.remove();
        calculateTotals();
    } else {
        alert("يجب وجود سلعة واحدة على الأقل");
    }
}

function updateRowPrice(select) {
    const row = select.closest('.product-row');
    const selectedOpt = select.options[select.selectedIndex];
    if (selectedOpt.dataset.price) {
        const priceInput = row.querySelector('.price-input');
        priceInput.value = Number(selectedOpt.dataset.price).toLocaleString('en-US');
        calculateTotals();
    }
}

function calculateTotals() {
    let grandTotal = 0;
    const rows = document.querySelectorAll('.product-row');
    
    rows.forEach(row => {
        const qty = parseFloat(row.querySelector('.qty-input').value) || 0;
        const price = parseFloat(removeCommas(row.querySelector('.price-input').value)) || 0;
        grandTotal += (qty * price);
    });

    const totalInput = document.getElementById('totalAmount');
    if(totalInput) totalInput.value = grandTotal.toLocaleString('en-US');

    const paidInput = document.getElementById('salePaid');
    const paid = parseFloat(removeCommas(paidInput.value));
    
    let remaining = 0;
    if (isNaN(paid) || paidInput.value === "") {
            remaining = grandTotal;
    } else {
            remaining = grandTotal - paid;
    }
    
    const remInput = document.getElementById('saleRemaining');
    if(remInput) remInput.value = remaining.toLocaleString('en-US');
}

function saveSale() {
    const custId = document.getElementById('saleCustomer').value;
    const date = document.getElementById('saleDate').value;
    const days = document.getElementById('saleDays').value || 1;
    const paid = removeCommas(document.getElementById('salePaid').value) || 0;
    const editId = document.getElementById('editingSaleId').value;

    if (!custId || !date) return alert('الرجاء اختيار العميل والتاريخ');

    const items = [];
    let hasError = false;
    document.querySelectorAll('.product-row').forEach(row => {
        const prodSelect = row.querySelector('.prod-select');
        const qty = row.querySelector('.qty-input').value;
        const price = removeCommas(row.querySelector('.price-input').value);
        
        if (!prodSelect.value || !qty || !price) {
            hasError = true;
        } else {
            items.push({
                id: prodSelect.value,
                name: prodSelect.options[prodSelect.selectedIndex].text,
                qty: Number(qty),
                price: price,
                returnedQty: 0 // حقل جديد لتتبع الإرجاع
            });
        }
    });

    if (hasError || items.length === 0) return alert('أكمل بيانات السلع');

    const custObj = customers.find(c => c.id == custId);

    // تسجيل سجل حركة الخروج الأولية
    const initialLog = {
        type: 'out',
        date: date,
        time: new Date().toLocaleTimeString('ar-IQ', {hour: '2-digit', minute:'2-digit', hour12: true}),
        note: 'خروج مواد (بدء العملية)'
    };

    const saleData = {
        id: editId ? Number(editId) : Date.now(),
        custId: custId,
        customerName: custObj.name,
        items: items,
        agreedDays: days,
        paid: paid,
        startDate: date,
        isActive: editId ? (sales.find(s=>s.id==editId).isActive) : true,
        stopDate: editId ? (sales.find(s=>s.id==editId).stopDate) : null,
        logs: editId ? (sales.find(s=>s.id==editId).logs || []) : [initialLog]
    };

    if (editId) {
        const index = sales.findIndex(s => s.id == editId);
        // الحفاظ على الكميات المرجعة سابقاً عند التعديل
        const oldItems = sales[index].items;
        saleData.items.forEach(newItem => {
            const oldItem = oldItems.find(oi => oi.id === newItem.id);
            if(oldItem) newItem.returnedQty = oldItem.returnedQty;
        });
        
        sales[index] = saleData;
        alert('تم التعديل بنجاح');
        cancelEdit();
    } else {
        sales.push(saleData);
        alert('تم الحفظ وخروج المواد');
        resetSaleForm();
    }

    localStorage.setItem('sales', JSON.stringify(sales));
    renderRecords();
    openTab('records');
}

function resetSaleForm() {
    document.getElementById('saleCustomer').value = '';
    const container = document.getElementById('productsContainer');
    if(container) container.innerHTML = '';
    addProductRow();
    document.getElementById('salePaid').value = '';
    document.getElementById('saleRemaining').value = '';
    document.getElementById('totalAmount').value = '';
    document.getElementById('saleDays').value = '1';
    
    const dateInput = document.getElementById('saleDate');
    if(dateInput) dateInput.valueAsDate = new Date();
}

function editSale(id) {
    const s = sales.find(x => x.id === id);
    if (!s) return;

    openTab('sales');
    document.getElementById('salesTitle').innerText = 'تعديل السجل: ' + s.customerName;
    document.getElementById('editingSaleId').value = s.id;
    document.getElementById('saveBtn').innerText = 'حفظ التعديلات';
    document.getElementById('cancelEditBtn').style.display = 'block';

    document.getElementById('saleCustomer').value = s.custId;
    document.getElementById('saleDays').value = s.agreedDays;
    document.getElementById('saleDate').value = s.startDate;
    document.getElementById('salePaid').value = Number(s.paid).toLocaleString('en-US');

    const container = document.getElementById('productsContainer');
    container.innerHTML = '';
    
    if (s.items && Array.isArray(s.items)) {
        s.items.forEach(item => addProductRow(item));
    } else {
        addProductRow({ id: s.productId, qty: s.qty, price: s.pricePerDay });
    }
    
    calculateTotals();
}

function cancelEdit() {
    document.getElementById('salesTitle').innerText = 'عملية جديدة';
    document.getElementById('editingSaleId').value = '';
    document.getElementById('saveBtn').innerText = 'حفظ وخروج المواد';
    document.getElementById('cancelEditBtn').style.display = 'none';
    resetSaleForm();
}

// السجلات وإدارة الإرجاع
function renderRecords() {
    const tbody = document.getElementById('recordsTableBody');
    const searchInput = document.getElementById('searchInput');
    if(!tbody || !searchInput) return;
    
    const search = searchInput.value.toLowerCase();
    tbody.innerHTML = '';
    
    let totalDebt = 0;

    sales.slice().reverse().forEach(s => {
        if (search && !s.customerName.toLowerCase().includes(search)) return;

        const start = new Date(s.startDate);
        const end = s.isActive ? new Date() : new Date(s.stopDate);
        const diffTime = Math.abs(end - start);
        let daysPassed = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
        if(daysPassed < 1) daysPassed = 1;

        let dailyTotal = 0;
        let itemsHtml = '';
        
        const itemsList = s.items || [];
        let allReturned = true;

        itemsList.forEach(item => {
            const itemDaily = item.qty * item.price;
            dailyTotal += itemDaily;
            
            const returned = item.returnedQty || 0;
            const remaining = item.qty - returned;
            
            if (remaining > 0) allReturned = false;

            // تنسيق عرض المادة: الاسم (كلي | متبقي)
            itemsHtml += `
            <div style="border-bottom:1px dashed #eee; padding:4px 0;">
                <span style="font-weight:bold">${item.name}</span>
                <br>
                <small>أخذ: ${item.qty} | <span style="color:#e67e22">باقي عنده: ${remaining}</span> | رجع: ${returned}</small>
            </div>`;
        });

        const grandTotal = daysPassed * dailyTotal;
        const moneyRemaining = grandTotal - s.paid;
        totalDebt += moneyRemaining;

        let alertHtml = '';
        if (s.isActive && daysPassed > s.agreedDays) {
            alertHtml = `<br><span class="alert-overdue">⚠️ تجاوز ${daysPassed - s.agreedDays} يوم</span>`;
        }
        
        // إذا تم إرجاع كل المواد، نعتبر السجل مكتمل (اختياري، حالياً يظل نشطاً للإيجار)
        const statusBadge = s.isActive 
            ? '<span style="color:green; font-weight:bold;">(جاري)</span>' 
            : '<span style="color:red; font-weight:bold">(مغلق)</span>';

        const tr = document.createElement('tr');
        tr.innerHTML = `
            <td>
                <strong>${s.customerName}</strong><br>
                <small style="color:#7f8c8d">${new Date(s.startDate).toLocaleDateString('en-IQ')}</small>
                <div style="margin-top:5px;">${statusBadge}</div>
            </td>
            <td style="text-align:right; max-width:300px;">
                ${itemsHtml}
                <div style="margin-top:5px; font-size:12px; border-top:2px solid #eee; padding-top:5px;">
                    المدة: ${daysPassed} يوم ${alertHtml} <br>
                    الحساب: <b>${formatCurrency(grandTotal)}</b> (واصل: ${formatCurrency(s.paid)}) <br>
                    <span style="color:red">المطلوب: ${formatCurrency(moneyRemaining)}</span>
                </div>
            </td>
            <td>
                <button class="btn-sm btn-return" onclick="openReturnModal(${s.id})">↩️ إرجاع</button>
                <button class="btn-sm btn-print" onclick="printBill(${s.id})">🖨</button>
                <button class="btn-sm btn-edit" onclick="editSale(${s.id})">✏️</button>
                ${s.isActive ? `<button class="btn-sm btn-stop" onclick="stopCounter(${s.id})">⏹ إنهاء</button>` : ''}
                <button class="btn-sm btn-delete" onclick="deleteSale(${s.id})">🗑</button>
            </td>
        `;
        tbody.appendChild(tr);
    });

    const debtDisplay = document.getElementById('totalDebtDisplay');
    if(debtDisplay) debtDisplay.innerText = formatCurrency(totalDebt);
}

// نافذة الإرجاع
let currentReturnSaleId = null;

function openReturnModal(id) {
    currentReturnSaleId = id;
    const sale = sales.find(s => s.id === id);
    const modalBody = document.getElementById('returnModalBody');
    const logDisplay = document.getElementById('returnLogDisplay');
    
    // بناء نموذج الإرجاع
    let html = `<p>العميل: <strong>${sale.customerName}</strong></p><table style="width:100%"><tr><th>المادة</th><th>باقي عنده</th><th>الكمية المرجعة الآن</th></tr>`;
    
    sale.items.forEach((item, index) => {
        const remaining = item.qty - (item.returnedQty || 0);
        if (remaining > 0) {
            html += `
                <tr>
                    <td>${item.name}</td>
                    <td style="text-align:center; color:#e67e22; font-weight:bold;">${remaining}</td>
                    <td>
                        <input type="number" id="return_qty_${index}" 
                               min="0" max="${remaining}" placeholder="0" 
                               style="width:80px; text-align:center;">
                    </td>
                </tr>
            `;
        }
    });
    
    html += `</table>`;
    
    // زر الحفظ
    html += `<button class="action-btn" onclick="submitReturn()" style="margin-top:15px;">حفظ الإرجاع وتسجيل الوقت</button>`;
    
    if(sale.items.every(i => (i.qty - (i.returnedQty||0)) <= 0)) {
        html = `<p style="text-align:center; color:green; font-weight:bold;">تم إرجاع جميع المواد بالكامل لهذا العميل.</p>`;
    }

    modalBody.innerHTML = html;
    
    // عرض سجل الحركات
    let logHtml = '<h4>سجل الحركات:</h4>';
    if(sale.logs && sale.logs.length > 0) {
        sale.logs.slice().reverse().forEach(log => {
            const cssClass = log.type === 'out' ? 'log-out' : 'log-in';
            logHtml += `
                <div class="log-entry ${cssClass}">
                    <strong>${log.type === 'out' ? '⬆️ خروج' : '⬇️ رجوع'}</strong> | 
                    ${log.date} - ${log.time} <br>
                    ${log.note || ''}
                </div>
            `;
        });
    } else {
        logHtml += '<p>لا يوجد سجلات سابقة</p>';
    }
    logDisplay.innerHTML = logHtml;

    document.getElementById('returnModal').style.display = "block";
}

function closeReturnModal() {
    document.getElementById('returnModal').style.display = "none";
    currentReturnSaleId = null;
}

function submitReturn() {
    if (!currentReturnSaleId) return;
    
    const sale = sales.find(s => s.id === currentReturnSaleId);
    let anyReturn = false;
    let logNote = '';
    const now = new Date();
    const dateStr = now.toLocaleDateString('en-IQ');
    const timeStr = now.toLocaleTimeString('ar-IQ', {hour: '2-digit', minute:'2-digit', hour12: true});

    sale.items.forEach((item, index) => {
        const input = document.getElementById(`return_qty_${index}`);
        if (input) {
            const val = parseInt(input.value) || 0;
            if (val > 0) {
                const remaining = item.qty - (item.returnedQty || 0);
                if (val > remaining) {
                    alert(`لا يمكن إرجاع كمية أكثر من المتبقي للمادة: ${item.name}`);
                    return;
                }
                item.returnedQty = (item.returnedQty || 0) + val;
                logNote += `• ${item.name}: ${val} | `;
                anyReturn = true;
            }
        }
    });

    if (anyReturn) {
        if (!sale.logs) sale.logs = [];
        sale.logs.push({
            type: 'in',
            date: dateStr,
            time: timeStr,
            note: 'رجع مواد: ' + logNote
        });
        
        localStorage.setItem('sales', JSON.stringify(sales));
        alert('تم تسجيل الإرجاع بنجاح');
        closeReturnModal();
        renderRecords();
    } else {
        alert('الرجاء إدخال كمية لإرجاعها');
    }
}

// إغلاق النافذة عند النقر خارجها
window.onclick = function(event) {
    const modal = document.getElementById('returnModal');
    if (event.target == modal) {
        closeReturnModal();
    }
}

function stopCounter(id) {
    if(confirm('هل تريد إيقاف العداد وإنهاء التأجير وحساب الفاتورة النهائية؟')) {
        const sale = sales.find(s => s.id === id);
        sale.isActive = false;
        sale.stopDate = new Date().toISOString();
        localStorage.setItem('sales', JSON.stringify(sales));
        renderRecords();
    }
}

function deleteSale(id) {
    if(confirm('حذف هذا السجل نهائياً؟')) {
        sales = sales.filter(s => s.id !== id);
        localStorage.setItem('sales', JSON.stringify(sales));
        renderRecords();
    }
}

function printBill(id) {
    const s = sales.find(x => x.id === id);
    
    const start = new Date(s.startDate);
    const end = s.isActive ? new Date() : new Date(s.stopDate);
    let daysPassed = Math.ceil(Math.abs(end - start) / (1000 * 60 * 60 * 24)) || 1;

    let itemsHtml = '';
    let dailyTotal = 0;
    const itemsList = s.items || [];
    
    itemsList.forEach(item => {
        const itemDaily = item.qty * item.price;
        dailyTotal += itemDaily;
        const returned = item.returnedQty || 0;
        const remaining = item.qty - returned;
        
        itemsHtml += `
            <tr>
                <td style="border:1px solid #333; padding:5px;">${item.name}</td>
                <td style="border:1px solid #333; padding:5px;">${item.qty} (باقي: ${remaining})</td>
                <td style="border:1px solid #333; padding:5px;">${formatCurrency(item.price)}</td>
                <td style="border:1px solid #333; padding:5px;">${formatCurrency(itemDaily * daysPassed)}</td>
            </tr>
        `;
    });

    const grandTotal = daysPassed * dailyTotal;
    const remaining = grandTotal - s.paid;

    const printContent = `
        <div style="direction: rtl; font-family: 'Cairo'; padding: 20px; text-align: center; border: 2px solid #333;">
            <h2>كشف حساب مواد</h2>
            <p>العميل: ${s.customerName}</p>
            <p>التاريخ: ${new Date().toLocaleDateString('en-IQ')}</p>
            <p>عدد الأيام: ${daysPassed}</p>
            <table style="width:100%; border-collapse:collapse; margin-top:10px;">
                <thead>
                    <tr style="background:#eee;">
                        <th style="border:1px solid #333;">المادة</th>
                        <th style="border:1px solid #333;">العدد</th>
                        <th style="border:1px solid #333;">سعر اليوم</th>
                        <th style="border:1px solid #333;">المجموع</th>
                    </tr>
                </thead>
                <tbody>${itemsHtml}</tbody>
            </table>
            <br>
            <h3>المجموع الكلي: ${formatCurrency(grandTotal)}</h3>
            <p>الواصل: ${formatCurrency(s.paid)}</p>
            <h2 style="border:2px solid black; padding:5px;">الباقي: ${formatCurrency(remaining)}</h2>
        </div>
    `;
    
    const w = window.open();
    w.document.write(printContent);
    w.print();
    w.close();
}

function exportData() {
    const data = {
        customers: customers,
        products: products,
        sales: sales
    };
    const dataStr = "data:text/json;charset=utf-8," + encodeURIComponent(JSON.stringify(data));
    const downloadAnchorNode = document.createElement('a');
    downloadAnchorNode.setAttribute("href", dataStr);
    downloadAnchorNode.setAttribute("download", "backup_" + new Date().toISOString().slice(0,10) + ".json");
    document.body.appendChild(downloadAnchorNode);
    downloadAnchorNode.click();
    downloadAnchorNode.remove();
}
