// Initialize localForage
localforage.config({
    driver: localforage.INDEXEDDB,
    name: 'FinancialTracker',
    version: 1.0,
    storeName: 'transactions',
    description: 'Store financial transactions'
});

// Global variables
let transactions = [];
let filteredTransactions = [];

// DOM Elements
const transactionList = document.getElementById('transactionList');
const totalBalanceEl = document.getElementById('totalBalance');
const totalIncomeEl = document.getElementById('totalIncome');
const totalExpensesEl = document.getElementById('totalExpenses');
const addTransactionBtn = document.getElementById('addTransactionBtn');
const transactionModal = new bootstrap.Modal(document.getElementById('transactionModal'));
const importModal = new bootstrap.Modal(document.getElementById('importModal'));
const mobileFiltersModal = new bootstrap.Modal(document.getElementById('mobileFiltersModal'));

// Chart variables
let categoryChart = null;
let incomeExpenseChart = null;
let dailyChart = null;

// Form elements
const transactionForm = document.getElementById('transactionForm');
const transactionId = document.getElementById('transactionId');
const transactionDate = document.getElementById('transactionDate');
const transactionDescription = document.getElementById('transactionDescription');
const transactionCategory = document.getElementById('transactionCategory');
const transactionType = document.getElementById('transactionType');
const transactionAmount = document.getElementById('transactionAmount');
const saveTransactionBtn = document.getElementById('saveTransactionBtn');

// Custom category elements
const customCategoryContainer = document.getElementById('customCategoryContainer');
const customCategory = document.getElementById('customCategory');

// Toast elements
const liveToast = document.getElementById('liveToast');
const toastTitle = document.getElementById('toastTitle');
const toastBody = document.getElementById('toastBody');
const toast = new bootstrap.Toast(liveToast);

// New feature modals
const budgetModal = new bootstrap.Modal(document.getElementById('budgetModal'));
const accountModal = new bootstrap.Modal(document.getElementById('accountModal'));
const transferModal = new bootstrap.Modal(document.getElementById('transferModal'));
const goalModal = new bootstrap.Modal(document.getElementById('goalModal'));
const reportsModal = new bootstrap.Modal(document.getElementById('reportsModal'));

// New feature elements
const budgetBtn = document.getElementById('budgetBtn');
const accountsBtn = document.getElementById('accountsBtn');
const goalsBtn = document.getElementById('goalsBtn');
const reportsBtn = document.getElementById('reportsBtn');
const searchInput = document.getElementById('searchInput');
const searchBtn = document.getElementById('searchBtn');

// Budget elements
const budgetCategory = document.getElementById('budgetCategory');
const budgetPeriod = document.getElementById('budgetPeriod');
const budgetAmount = document.getElementById('budgetAmount');
const saveBudgetBtn = document.getElementById('saveBudgetBtn');

// Account elements
const accountName = document.getElementById('accountName');
const accountType = document.getElementById('accountType');
const initialBalance = document.getElementById('initialBalance');
const saveAccountBtn = document.getElementById('saveAccountBtn');

// Transfer elements
const fromAccount = document.getElementById('fromAccount');
const toAccount = document.getElementById('toAccount');
const transferAmount = document.getElementById('transferAmount');
const transferDate = document.getElementById('transferDate');
const transferDescription = document.getElementById('transferDescription');
const saveTransferBtn = document.getElementById('saveTransferBtn');

// Goal elements
const goalName = document.getElementById('goalName');
const goalAmount = document.getElementById('goalAmount');
const currentAmount = document.getElementById('currentAmount');
const targetDate = document.getElementById('targetDate');
const saveGoalBtn = document.getElementById('saveGoalBtn');

// Report chart elements
const profitLossChartCtx = document.getElementById('profitLossChart')?.getContext('2d');
const expenseTrendChartCtx = document.getElementById('expenseTrendChart')?.getContext('2d');
const comparativeChartCtx = document.getElementById('comparativeChart')?.getContext('2d');

// New data structures
let budgets = [];
let accounts = [];
let goals = [];
// Note: filteredTransactions is already defined earlier in the code, so we don't redefine it

// Filter elements
const startDateFilter = document.getElementById('startDateFilter');
const endDateFilter = document.getElementById('endDateFilter');
const categoryFilter = document.getElementById('categoryFilter');
const typeFilter = document.getElementById('typeFilter');
const applyFilterBtn = document.getElementById('applyFilterBtn');

// Mobile filter elements
const mobileFilterBtn = document.getElementById('mobileFilterBtn');
const mobileStartDateFilter = document.getElementById('mobileStartDateFilter');
const mobileEndDateFilter = document.getElementById('mobileEndDateFilter');
const mobileCategoryFilter = document.getElementById('mobileCategoryFilter');
const mobileTypeFilter = document.getElementById('mobileTypeFilter');
const applyMobileFilterBtn = document.getElementById('applyMobileFilterBtn');

// Export/Import elements
const exportDataBtn = document.getElementById('exportDataBtn');
const importDataBtn = document.getElementById('importDataBtn');
const importFile = document.getElementById('importFile');
const confirmImportBtn = document.getElementById('confirmImportBtn');

// Initialize the app
document.addEventListener('DOMContentLoaded', async () => {
    // Set moment locale to Indonesian
    moment.locale('id');
    
    // Set today's date as default for new transactions
    const today = new Date().toISOString().split('T')[0];
    transactionDate.value = today;
    
    // Load transactions from localForage
    await loadTransactions();
    
    // Set up event listeners
    setupEventListeners();
    
    // Populate category filters with all available categories
    populateCategoryFilters();
    
    // Render transactions
    renderTransactions();
    updateSummary();
    
    // Initialize charts
    renderCharts();
    
    // Render dashboard elements
    renderDashboard();
});

// Set up all event listeners
function setupEventListeners() {
    // Add transaction button
    addTransactionBtn.addEventListener('click', () => {
        resetForm();
        document.getElementById('modalTitle').textContent = 'Tambah Transaksi Baru';
        transactionModal.show();
    });
    
    // Save transaction button
    saveTransactionBtn.addEventListener('click', saveTransaction);
    
    // Apply filter button
    applyFilterBtn.addEventListener('click', applyFilters);
    
    // Mobile filter button
    mobileFilterBtn.addEventListener('click', () => {
        // Sync mobile filters with desktop filters
        mobileStartDateFilter.value = startDateFilter.value;
        mobileEndDateFilter.value = endDateFilter.value;
        mobileCategoryFilter.value = categoryFilter.value;
        mobileTypeFilter.value = typeFilter.value;
        
        mobileFiltersModal.show();
    });
    
    // Apply mobile filter button
    applyMobileFilterBtn.addEventListener('click', () => {
        // Sync desktop filters with mobile filters
        startDateFilter.value = mobileStartDateFilter.value;
        endDateFilter.value = mobileEndDateFilter.value;
        categoryFilter.value = mobileCategoryFilter.value;
        typeFilter.value = mobileTypeFilter.value;
        
        applyFilters();
        mobileFiltersModal.hide();
    });
    
    // Export data button
    exportDataBtn.addEventListener('click', exportData);
    
    // Import data button
    importDataBtn.addEventListener('click', () => {
        importModal.show();
    });
    
    // Confirm import button
    confirmImportBtn.addEventListener('click', importData);
    
    // Add event listener for amount input to format with thousand separators
    transactionAmount.addEventListener('input', function(e) {
        let value = e.target.value.replace(/\D/g, ''); // Remove non-digits
        value = value.replace(/\B(?=(\d{3})+(?!\d))/g, '.'); // Add dots every 3 digits
        e.target.value = value;
    });
    
    // Add event listeners for other amount inputs
    budgetAmount.addEventListener('input', function(e) {
        let value = e.target.value.replace(/\D/g, ''); // Remove non-digits
        value = value.replace(/\B(?=(\d{3})+(?!\d))/g, '.'); // Add dots every 3 digits
        e.target.value = value;
    });
    
    initialBalance.addEventListener('input', function(e) {
        let value = e.target.value.replace(/\D/g, ''); // Remove non-digits
        value = value.replace(/\B(?=(\d{3})+(?!\d))/g, '.'); // Add dots every 3 digits
        e.target.value = value;
    });
    
    transferAmount.addEventListener('input', function(e) {
        let value = e.target.value.replace(/\D/g, ''); // Remove non-digits
        value = value.replace(/\B(?=(\d{3})+(?!\d))/g, '.'); // Add dots every 3 digits
        e.target.value = value;
    });
    
    goalAmount.addEventListener('input', function(e) {
        let value = e.target.value.replace(/\D/g, ''); // Remove non-digits
        value = value.replace(/\B(?=(\d{3})+(?!\d))/g, '.'); // Add dots every 3 digits
        e.target.value = value;
    });
    
    currentAmount.addEventListener('input', function(e) {
        let value = e.target.value.replace(/\D/g, ''); // Remove non-digits
        value = value.replace(/\B(?=(\d{3})+(?!\d))/g, '.'); // Add dots every 3 digits
        e.target.value = value;
    });
    
    // Add event listener for category selection to show/hide custom category input
    transactionCategory.addEventListener('change', function(e) {
        // Show custom category input when "Lainnya" is selected
        if (e.target.value === 'lainnya') {
            customCategoryContainer.style.display = 'block';
        } else {
            customCategoryContainer.style.display = 'none';
        }
    });
    
    // New feature buttons
    
    // Populate account dropdowns when transfer modal opens
    document.getElementById('transferModal').addEventListener('shown.bs.modal', function () {
        populateAccountDropdowns();
    });
    
    // Budget form
    saveBudgetBtn.addEventListener('click', saveBudget);
    
    // Account form
    saveAccountBtn.addEventListener('click', saveAccount);
    
    // Transfer form
    saveTransferBtn.addEventListener('click', saveTransfer);
    
    // Goal form
    saveGoalBtn.addEventListener('click', saveGoal);
    
    // Search functionality
    searchBtn.addEventListener('click', performSearch);
    searchInput.addEventListener('keyup', function(event) {
        if (event.key === 'Enter') {
            performSearch();
        }
    });
    
    // Dashboard buttons
    document.getElementById('viewAllBudgetsBtn').addEventListener('click', () => {
        budgetModal.show();
    });
    
    document.getElementById('viewAllAccountsBtn').addEventListener('click', () => {
        accountModal.show();
    });
    
    document.getElementById('viewAllGoalsBtn').addEventListener('click', () => {
        goalModal.show();
    });
    
    // Close modals when clicking outside
    document.querySelectorAll('.modal').forEach(modal => {
        modal.addEventListener('hide.bs.modal', () => {
            resetForm();
        });
    });
}

// Load transactions from localForage
async function loadTransactions() {
    try {
        // Load transactions
        const storedTransactions = await localforage.getItem('transactions');
        if (storedTransactions) {
            transactions = storedTransactions.map(t => ({
                ...t,
                date: new Date(t.date) // Convert string dates back to Date objects
            }));
        } else {
            // Initialize with sample data if no transactions exist
            transactions = [
                {
                    id: 1,
                    date: new Date(),
                    description: 'Gaji Bulanan',
                    category: 'pendapatan',
                    type: 'pemasukan',
                    amount: 5000000
                },
                {
                    id: 2,
                    date: new Date(Date.now() - 86400000),
                    description: 'Belanja Makanan',
                    category: 'makanan',
                    type: 'pengeluaran',
                    amount: 150000
                },
                {
                    id: 3,
                    date: new Date(Date.now() - 172800000),
                    description: 'Transportasi',
                    category: 'transportasi',
                    type: 'pengeluaran',
                    amount: 50000
                }
            ];
            await saveTransactions();
        }
        
        // Load budgets
        const storedBudgets = await localforage.getItem('budgets');
        if (storedBudgets) {
            budgets = storedBudgets;
        } else {
            // Initialize with sample budget
            budgets = [
                { id: 1, category: 'makanan', period: 'bulanan', amount: 1000000, spent: 150000 }
            ];
            await saveBudgets();
        }
        
        // Load accounts
        const storedAccounts = await localforage.getItem('accounts');
        if (storedAccounts) {
            accounts = storedAccounts;
        } else {
            // Initialize with sample account
            accounts = [
                { id: 1, name: 'Tabungan Utama', type: 'tabungan', balance: 5000000 }
            ];
            await saveAccounts();
        }
        
        // Load goals
        const storedGoals = await localforage.getItem('goals');
        if (storedGoals) {
            goals = storedGoals;
        } else {
            // Initialize with sample goal
            goals = [
                { id: 1, name: 'Liburan Akhir Tahun', targetAmount: 10000000, currentAmount: 2000000, targetDate: new Date(Date.now() + 15778463000) } // ~6 months from now
            ];
            await saveGoals();
        }
        
        filteredTransactions = [...transactions];
    } catch (error) {
        console.error('Error loading data:', error);
        showToast('Error', 'Error loading data. Please try again.');
    }
}

// Save transactions to localForage
async function saveTransactions() {
    try {
        await localforage.setItem('transactions', transactions);
    } catch (error) {
        console.error('Error saving transactions:', error);
        showToast('Error', 'Error saving transactions. Please try again.');
    }
}

// Save budgets to localForage
async function saveBudgets() {
    try {
        await localforage.setItem('budgets', budgets);
    } catch (error) {
        console.error('Error saving budgets:', error);
        showToast('Error', 'Error saving budgets. Please try again.');
    }
}

// Save accounts to localForage
async function saveAccounts() {
    try {
        await localforage.setItem('accounts', accounts);
    } catch (error) {
        console.error('Error saving accounts:', error);
        showToast('Error', 'Error saving accounts. Please try again.');
    }
}

// Save goals to localForage
async function saveGoals() {
    try {
        await localforage.setItem('goals', goals);
    } catch (error) {
        console.error('Error saving goals:', error);
        showToast('Error', 'Error saving goals. Please try again.');
    }
}

// Render transactions to the table
function renderTransactions() {
    // Clear the transaction list
    transactionList.innerHTML = '';
    
    if (filteredTransactions.length === 0) {
        transactionList.innerHTML = `
            <tr>
                <td colspan="6" class="text-center py-4">Tidak ada transaksi ditemukan</td>
            </tr>
        `;
        return;
    }
    
    // Sort transactions by date (newest first)
    const sortedTransactions = [...filteredTransactions].sort((a, b) => new Date(b.date) - new Date(a.date));
    
    sortedTransactions.forEach(transaction => {
        const row = document.createElement('tr');
        row.className = `transaction-item ${transaction.type === 'pemasukan' ? 'transaction-income' : 'transaction-expense'}`;
        
        // Format date in Indonesian format: Selasa, 13 Januari 2024
        const formattedDate = moment(transaction.date).locale('id').format('dddd, DD MMMM YYYY');
        
        // Format amount
        const formattedAmount = new Intl.NumberFormat('id-ID', {
            style: 'currency',
            currency: 'IDR'
        }).format(transaction.amount);
        
        // Get category name
        const categoryNames = {
            'pendapatan': 'Pendapatan',
            'makanan': 'Makanan',
            'transportasi': 'Transportasi',
            'hiburan': 'Hiburan',
            'kesehatan': 'Kesehatan',
            'lainnya': 'Lainnya'
        };
        
        row.innerHTML = `
            <td>${formattedDate}</td>
            <td>
                <div>${transaction.description}</div>
                <small class="text-muted">${getCategoryName(transaction.category)} • ${transaction.type === 'pemasukan' ? '<span class="badge bg-success">Pemasukan</span>' : '<span class="badge bg-danger">Pengeluaran</span>'}</small>
            </td>
            <td class="${transaction.type === 'pemasukan' ? 'amount-income' : 'amount-expense'}">${formattedAmount}</td>
            <td>
                <button class="btn btn-sm btn-outline-primary edit-btn" data-id="${transaction.id}">
                    <i class="fas fa-edit"></i>
                </button>
                <button class="btn btn-sm btn-outline-danger delete-btn" data-id="${transaction.id}">
                    <i class="fas fa-trash"></i>
                </button>
            </td>
        `;
        
        transactionList.appendChild(row);
    });
    
    // Add event listeners to edit and delete buttons
    document.querySelectorAll('.edit-btn').forEach(btn => {
        btn.addEventListener('click', (e) => {
            const id = parseInt(e.target.closest('.edit-btn').dataset.id);
            editTransaction(id);
        });
    });
    
    document.querySelectorAll('.delete-btn').forEach(btn => {
        btn.addEventListener('click', (e) => {
            const id = parseInt(e.target.closest('.delete-btn').dataset.id);
            deleteTransaction(id);
        });
    });
}

// Update summary statistics
function updateSummary() {
    const totalIncome = filteredTransactions
        .filter(t => t.type === 'pemasukan')
        .reduce((sum, t) => sum + t.amount, 0);
    
    const totalExpenses = filteredTransactions
        .filter(t => t.type === 'pengeluaran')
        .reduce((sum, t) => sum + t.amount, 0);
    
    const balance = totalIncome - totalExpenses;
    
    totalBalanceEl.textContent = formatCurrency(balance);
    totalIncomeEl.textContent = formatCurrency(totalIncome);
    totalExpensesEl.textContent = formatCurrency(totalExpenses);
    
    // Update colors based on values
    totalBalanceEl.className = balance >= 0 ? 'text-success' : 'text-danger';
    
    // Update total account balance if element exists
    const totalAccountBalanceEl = document.getElementById('totalAccountBalance');
    if (totalAccountBalanceEl) {
        const totalAccountBalance = accounts.reduce((sum, acc) => sum + acc.balance, 0);
        totalAccountBalanceEl.textContent = formatCurrency(totalAccountBalance);
    }
}

// Format currency in Indonesian Rupiah
function formatCurrency(amount) {
    return new Intl.NumberFormat('id-ID', {
        style: 'currency',
        currency: 'IDR'
    }).format(amount);
}

// Reset form fields
function resetForm() {
    transactionForm.reset();
    transactionId.value = '';
    transactionDate.value = new Date().toISOString().split('T')[0];
    transactionAmount.value = ''; // Reset amount field
    customCategory.value = ''; // Reset custom category field
    customCategoryContainer.style.display = 'none'; // Hide custom category container
    
    // Reset budget form
    budgetCategory.value = '';
    budgetPeriod.value = 'bulanan';
    budgetAmount.value = '';
    
    // Reset account form
    accountName.value = '';
    accountType.value = 'tabungan';
    initialBalance.value = '';
    
    // Reset transfer form
    fromAccount.value = '';
    toAccount.value = '';
    transferAmount.value = '';
    transferDate.value = new Date().toISOString().split('T')[0];
    transferDescription.value = '';
    
    // Reset goal form
    goalName.value = '';
    goalAmount.value = '';
    currentAmount.value = '';
    targetDate.value = '';
    
    // Reset search
    searchInput.value = '';
}

// Save or update transaction
async function saveTransaction() {
    const id = transactionId.value ? parseInt(transactionId.value) : null;
    const date = new Date(transactionDate.value);
    const description = transactionDescription.value.trim();
    let category = transactionCategory.value;
    const type = transactionType.value;
    
    // Parse the amount with thousand separators
    const rawAmount = transactionAmount.value.replace(/\./g, '');
    const amount = parseFloat(rawAmount);
    
    // Handle custom category if "Lainnya" is selected
    if (category === 'lainnya') {
        const customCatValue = customCategory.value.trim();
        if (!customCatValue) {
            showToast('Validasi Gagal', 'Silakan masukkan nama kategori baru');
            return;
        }
        category = customCatValue.toLowerCase().replace(/\s+/g, '_'); // Convert to lowercase and replace spaces with underscores
    }
    // If the selected category is not one of the predefined ones, treat it as a custom category
    else {
        const predefinedCategories = ['pendapatan', 'makanan', 'transportasi', 'hiburan', 'kesehatan', 'lainnya'];
        if (!predefinedCategories.includes(category)) {
            // This is already a custom category that exists in the dropdown
            // No need to modify it
        }
    }
    
    // Validate inputs
    if (!description || !category || isNaN(amount) || amount <= 0) {
        showToast('Validasi Gagal', 'Mohon lengkapi semua field dengan benar');
        return;
    }
    
    if (id) {
        // Update existing transaction
        const index = transactions.findIndex(t => t.id === id);
        if (index !== -1) {
            transactions[index] = {
                ...transactions[index],
                date,
                description,
                category,
                type,
                amount
            };
        }
    } else {
        // Add new transaction
        const newId = transactions.length > 0 ? Math.max(...transactions.map(t => t.id)) + 1 : 1;
        transactions.push({
            id: newId,
            date,
            description,
            category,
            type,
            amount
        });
    }
    
    // Save to localForage
    await saveTransactions();
    
    // Refresh the view
    applyFilters();
    
    // Update charts
    updateCharts();
    
    // Close modal
    transactionModal.hide();
    
    // Show success message
    showToast('Sukses', `Transaksi berhasil ${id ? 'diperbarui' : 'ditambahkan'}`);
    
    // Update category filters to include any new custom categories
    populateCategoryFilters();
    
    // Update dashboard
    renderDashboard();
}

// Edit transaction
function editTransaction(id) {
    const transaction = transactions.find(t => t.id === id);
    if (!transaction) return;
    
    // Fill form with transaction data
    transactionId.value = transaction.id;
    transactionDate.value = moment(transaction.date).format('YYYY-MM-DD');
    transactionDescription.value = transaction.description;
    
    // Check if the category is a custom one (not in the predefined list)
    const predefinedCategories = ['pendapatan', 'makanan', 'transportasi', 'hiburan', 'kesehatan', 'lainnya'];
    if (!predefinedCategories.includes(transaction.category)) {
        // This is a custom category
        // Check if the custom category exists in the dropdown options
        const optionExists = Array.from(transactionCategory.options).some(option => option.value === transaction.category);
        
        if (optionExists) {
            // If the custom category exists in the dropdown, select it directly
            transactionCategory.value = transaction.category;
            customCategoryContainer.style.display = 'none';
        } else {
            // If the custom category doesn't exist in the dropdown, select "lainnya" and populate the input
            transactionCategory.value = 'lainnya';
            customCategory.value = transaction.category.replace(/_/g, ' '); // Convert underscores back to spaces for display
            customCategoryContainer.style.display = 'block';
        }
    } else {
        transactionCategory.value = transaction.category;
        customCategoryContainer.style.display = 'none';
    }
    
    transactionType.value = transaction.type;
    // Format the amount with thousand separators
    transactionAmount.value = transaction.amount.toString().replace(/\B(?=(\d{3})+(?!\d))/g, ".");
    
    // Change modal title
    document.getElementById('modalTitle').textContent = 'Edit Transaksi';
    
    // Show modal
    transactionModal.show();
}

// Delete transaction
async function deleteTransaction(id) {
    if (!confirm('Apakah Anda yakin ingin menghapus transaksi ini?')) {
        return;
    }
    
    // Remove transaction from array
    transactions = transactions.filter(t => t.id !== id);
    
    // Save to localForage
    await saveTransactions();
    
    // Refresh the view
    applyFilters();
    
    // Update charts
    updateCharts();
    
    // Update category filters to remove any custom categories that are no longer used
    populateCategoryFilters();
    
    // Update dashboard
    renderDashboard();
    
    showToast('Sukses', 'Transaksi berhasil dihapus');
}

// Apply filters to transactions
function applyFilters() {
    const startDate = startDateFilter.value ? new Date(startDateFilter.value) : null;
    const endDate = endDateFilter.value ? new Date(endDateFilter.value) : null;
    const category = categoryFilter.value;
    const type = typeFilter.value;
    
    filteredTransactions = transactions.filter(transaction => {
        // Date filter
        if (startDate && new Date(transaction.date) < startDate) return false;
        if (endDate && new Date(transaction.date) > endDate) return false;
        
        // Category filter
        if (category && transaction.category !== category) return false;
        
        // Type filter
        if (type && transaction.type !== type) return false;
        
        return true;
    });
    
    renderTransactions();
    updateSummary();
    updateCharts();
    populateCategoryFilters(); // Update category filters to include any new custom categories
}

// Export data as JSON with improved UI feedback
async function exportData() {
    try {
        // Show loading state
        const exportBtn = document.getElementById('exportDataBtn');
        const originalText = exportBtn.innerHTML;
        exportBtn.innerHTML = '<span class="spinner-border spinner-border-sm me-2" role="status" aria-hidden="true"></span> Mengekspor...';
        exportBtn.disabled = true;
        
        // Prepare data for export
        // Prepare transactions with localized date strings for export
        const exportTransactions = transactions.map(t => ({
            ...t,
            date: t.date.toISOString(), // Keep ISO string for data consistency
            formattedDate: moment(t.date).format('dddd, DD MMMM YYYY') // Include localized date (using global locale)
        }));

        const exportData = {
            transactions: exportTransactions,
            exportedAt: new Date().toISOString(),
            version: '1.0'
        };
        
        const dataStr = JSON.stringify(exportData, null, 2);
        const dataUri = 'data:application/json;charset=utf-8,'+ encodeURIComponent(dataStr);
        
        const exportFileDefaultName = `catatan_keuangan_${moment().format('YYYYMMDD_HHmmss')}.json`;
        
        const linkElement = document.createElement('a');
        linkElement.setAttribute('href', dataUri);
        linkElement.setAttribute('download', exportFileDefaultName);
        linkElement.style.display = 'none';
        document.body.appendChild(linkElement);
        linkElement.click();
        document.body.removeChild(linkElement);
        
        // Show success message
        showToast('Export Sukses', `Data berhasil diekspor!\nJumlah transaksi: ${transactions.length}\nNama file: ${exportFileDefaultName}`, 7000);
    } catch (error) {
        console.error('Error exporting data:', error);
        showToast('Export Gagal', 'Terjadi kesalahan saat mengekspor data. Silakan coba lagi.');
    } finally {
        // Restore button state
        const exportBtn = document.getElementById('exportDataBtn');
        exportBtn.innerHTML = '<i class="fas fa-download me-1"></i>Ekspor';
        exportBtn.disabled = false;
    }
}

// Improved import data from JSON file with better validation and UI
async function importData() {
    const file = importFile.files[0];
    if (!file) {
        showToast('Import Gagal', 'Silakan pilih file terlebih dahulu');
        return;
    }
    
    // Validate file type
    if (file.type !== 'application/json' && !file.name.endsWith('.json')) {
        showToast('Import Gagal', 'Harap pilih file JSON yang valid');
        return;
    }
    
    try {
        // Show loading state
        const importBtn = document.getElementById('confirmImportBtn');
        const originalText = importBtn.innerHTML;
        importBtn.innerHTML = '<span class="spinner-border spinner-border-sm me-2" role="status" aria-hidden="true"></span> Mengimpor...';
        importBtn.disabled = true;
        
        const fileContent = await readFileAsText(file);
        const parsedData = JSON.parse(fileContent);
        
        // Handle both old format and new format
        let importedTransactions = [];
        if (Array.isArray(parsedData)) {
            // Old format: just an array of transactions
            importedTransactions = parsedData;
        } else if (parsedData.transactions && Array.isArray(parsedData.transactions)) {
            // New format: object with transactions array
            importedTransactions = parsedData.transactions;
        } else {
            throw new Error('Format file tidak dikenali. Harap pastikan file berasal dari aplikasi ini.');
        }
        
        // If the transactions have the formattedDate property, use the original date property
        importedTransactions = importedTransactions.map(t => {
            // If there's a date property (ISO string), use it; otherwise use the original format
            // Remove the formattedDate property as it's not needed for internal storage
            const { formattedDate, ...rest } = t;
            return rest;
        });
        
        if (importedTransactions.length === 0) {
            showToast('Import Gagal', 'File tidak berisi transaksi apapun');
            return;
        }
        
        // Validate each transaction
        for (const [index, item] of importedTransactions.entries()) {
            if (
                typeof item.id === 'undefined' ||
                typeof item.description !== 'string' ||
                typeof item.category !== 'string' ||
                typeof item.type !== 'string' ||
                typeof item.amount !== 'number' ||
                item.amount <= 0 ||
                !isValidDate(item.date)
            ) {
                throw new Error(`Transaksi pada baris ${index + 1} tidak valid. Harap periksa kembali formatnya.`);
            }
        }
        
        // Ask for confirmation before importing
        const confirmed = confirm(
            `Anda akan mengimpor ${importedTransactions.length} transaksi.\n` +
            `Lanjutkan?`
        );
        
        if (!confirmed) {
            return;
        }
        
        // Merge imported data with existing data
        // Find the highest ID to avoid conflicts
        const maxExistingId = transactions.length > 0 ? Math.max(...transactions.map(t => t.id)) : 0;
        
        const adjustedImportedData = importedTransactions.map((item, index) => ({
            ...item,
            id: maxExistingId + index + 1,
            date: new Date(item.date) // Ensure date is a Date object
        }));
        
        transactions = [...transactions, ...adjustedImportedData];
        
        // Save to localForage
        await saveTransactions();
        
        // Refresh the view
        applyFilters();
        
        // Close modal
        importModal.hide();
        
        // Reset file input
        importFile.value = '';
        
        showToast('Import Sukses', `Berhasil mengimpor ${importedTransactions.length} transaksi`);
    } catch (error) {
        console.error('Error importing data:', error);
        showToast('Import Gagal', `Error saat mengimpor data: ${error.message}`);
    } finally {
        // Restore button state
        const importBtn = document.getElementById('confirmImportBtn');
        importBtn.innerHTML = 'Impor';
        importBtn.disabled = false;
    }
}

// Helper function to read file as text
function readFileAsText(file) {
    return new Promise((resolve, reject) => {
        const reader = new FileReader();
        reader.onload = () => resolve(reader.result);
        reader.onerror = () => reject(reader.error);
        reader.readAsText(file);
    });
}

// Helper function to validate date
function isValidDate(dateString) {
    const date = new Date(dateString);
    return date instanceof Date && !isNaN(date);
}

// Render all charts
function renderCharts() {
    renderCategoryChart();
    renderIncomeExpenseChart();
    renderDailyChart();
}

// Render category distribution pie chart
function renderCategoryChart() {
    const ctx = document.getElementById('categoryChart').getContext('2d');
    
    // Destroy existing chart if it exists
    if (categoryChart) {
        categoryChart.destroy();
    }
    
    // Calculate totals by category
    const categoryTotals = {};
    const categoryColors = {};
    
    // Define colors for predefined categories
    const colorMap = {
        'pendapatan': '#2a9d8f',
        'makanan': '#e9c46a',
        'transportasi': '#f4a261',
        'hiburan': '#e76f51',
        'kesehatan': '#2a9d8f',
        'lainnya': '#8ac926'
    };
    
    filteredTransactions.forEach(transaction => {
        if (!categoryTotals[transaction.category]) {
            categoryTotals[transaction.category] = 0;
            // Use predefined color if available, otherwise generate a random one
            categoryColors[transaction.category] = colorMap[transaction.category] || getRandomColor();
        }
        categoryTotals[transaction.category] += transaction.amount;
    });
    
    const categories = Object.keys(categoryTotals);
    const amounts = Object.values(categoryTotals);
    const backgroundColors = categories.map(cat => categoryColors[cat]);
    
    // Create the chart
    categoryChart = new Chart(ctx, {
        type: 'pie',
        data: {
            labels: categories.map(cat => getCategoryName(cat)),
            datasets: [{
                data: amounts,
                backgroundColor: backgroundColors,
                borderWidth: 1
            }]
        },
        options: {
            responsive: true,
            plugins: {
                legend: {
                    position: 'bottom',
                },
                tooltip: {
                    callbacks: {
                        label: function(context) {
                            const label = context.label || '';
                            const value = context.parsed;
                            return `${label}: ${formatCurrency(value)}`;
                        }
                    }
                }
            }
        }
    });
}

// Render income vs expense bar chart
function renderIncomeExpenseChart() {
    const ctx = document.getElementById('incomeExpenseChart').getContext('2d');
    
    // Destroy existing chart if it exists
    if (incomeExpenseChart) {
        incomeExpenseChart.destroy();
    }
    
    // Calculate total income and expenses
    const totalIncome = filteredTransactions
        .filter(t => t.type === 'pemasukan')
        .reduce((sum, t) => sum + t.amount, 0);
    
    const totalExpenses = filteredTransactions
        .filter(t => t.type === 'pengeluaran')
        .reduce((sum, t) => sum + t.amount, 0);
    
    // Create the chart
    incomeExpenseChart = new Chart(ctx, {
        type: 'bar',
        data: {
            labels: ['Pemasukan', 'Pengeluaran'],
            datasets: [{
                label: 'Jumlah',
                data: [totalIncome, totalExpenses],
                backgroundColor: [
                    '#2a9d8f',  // Green for income
                    '#e76f51'   // Red-orange for expenses
                ],
                borderColor: [
                    '#218a79',  // Darker green
                    '#c75d41'   // Darker red-orange
                ],
                borderWidth: 1
            }]
        },
        options: {
            responsive: true,
            scales: {
                y: {
                    beginAtZero: true,
                    ticks: {
                        callback: function(value) {
                            return formatCurrency(value);
                        }
                    }
                }
            },
            plugins: {
                legend: {
                    display: false
                },
                tooltip: {
                    callbacks: {
                        label: function(context) {
                            return `Rp ${context.parsed.y.toLocaleString('id-ID')}`;
                        }
                    }
                }
            }
        }
    });
}

// Render daily transactions line chart
function renderDailyChart() {
    const ctx = document.getElementById('dailyChart').getContext('2d');
    
    // Destroy existing chart if it exists
    if (dailyChart) {
        dailyChart.destroy();
    }
    
    // Group transactions by date
    const dailyData = {};
    
    filteredTransactions.forEach(transaction => {
        const dateStr = moment(transaction.date).format('YYYY-MM-DD');
        if (!dailyData[dateStr]) {
            dailyData[dateStr] = { income: 0, expenses: 0 };
        }
        
        if (transaction.type === 'pemasukan') {
            dailyData[dateStr].income += transaction.amount;
        } else {
            dailyData[dateStr].expenses += transaction.amount;
        }
    });
    
    // Sort dates
    const sortedDates = Object.keys(dailyData).sort();
    
    // Prepare data for chart
    const incomeData = sortedDates.map(date => dailyData[date].income);
    const expensesData = sortedDates.map(date => dailyData[date].expenses);
    
    // Create the chart
    dailyChart = new Chart(ctx, {
        type: 'line',
        data: {
            labels: sortedDates.map(date => moment(date).format('DD MMM')),
            datasets: [
                {
                    label: 'Pemasukan',
                    data: incomeData,
                    borderColor: '#2a9d8f',
                    backgroundColor: 'rgba(42, 157, 143, 0.1)',
                    fill: false,
                    tension: 0.3
                },
                {
                    label: 'Pengeluaran',
                    data: expensesData,
                    borderColor: '#e76f51',
                    backgroundColor: 'rgba(231, 111, 81, 0.1)',
                    fill: false,
                    tension: 0.3
                }
            ]
        },
        options: {
            responsive: true,
            scales: {
                y: {
                    beginAtZero: true,
                    ticks: {
                        callback: function(value) {
                            return formatCurrency(value);
                        }
                    }
                }
            },
            plugins: {
                tooltip: {
                    callbacks: {
                        label: function(context) {
                            return `${context.dataset.label}: ${formatCurrency(context.parsed.y)}`;
                        }
                    }
                }
            }
        }
    });
}

// Helper function to get category name
function getCategoryName(category) {
    const categoryNames = {
        'pendapatan': 'Pendapatan',
        'makanan': 'Makanan',
        'transportasi': 'Transportasi',
        'hiburan': 'Hiburan',
        'kesehatan': 'Kesehatan',
        'lainnya': 'Lainnya'
    };
    
    // Return predefined name if available, otherwise return the category as is (with underscores converted to spaces)
    return categoryNames[category] || category.replace(/_/g, ' ');
}

// Update charts when transactions change
function updateCharts() {
    renderCharts();
}

// Populate category filters with all available categories
function populateCategoryFilters() {
    // Get all unique categories from transactions
    const allCategories = [...new Set(transactions.map(t => t.category))];
    
    // Predefined categories
    const predefinedCategories = [
        { value: '', text: 'Pilih Kategori' },
        { value: 'pendapatan', text: 'Pendapatan' },
        { value: 'makanan', text: 'Makanan' },
        { value: 'transportasi', text: 'Transportasi' },
        { value: 'hiburan', text: 'Hiburan' },
        { value: 'kesehatan', text: 'Kesehatan' },
        { value: 'lainnya', text: 'Lainnya' }
    ];
    
    // Separate predefined and custom categories
    const customCategories = allCategories.filter(cat => 
        !predefinedCategories.some(predef => predef.value === cat)
    );
    
    // Combine predefined and custom categories
    const allCategoryOptions = [
        ...predefinedCategories,
        ...customCategories.map(cat => ({ value: cat, text: getCategoryName(cat) }))
    ];
    
    // Populate desktop category filter
    const categoryFilterSelect = document.getElementById('categoryFilter');
    categoryFilterSelect.innerHTML = ''; // Clear existing options
    
    allCategoryOptions.forEach(option => {
        const optionElement = document.createElement('option');
        optionElement.value = option.value;
        optionElement.textContent = option.text;
        categoryFilterSelect.appendChild(optionElement);
    });
    
    // Populate mobile category filter
    const mobileCategoryFilterSelect = document.getElementById('mobileCategoryFilter');
    mobileCategoryFilterSelect.innerHTML = ''; // Clear existing options
    
    allCategoryOptions.forEach(option => {
        const optionElement = document.createElement('option');
        optionElement.value = option.value;
        optionElement.textContent = option.text;
        mobileCategoryFilterSelect.appendChild(optionElement);
    });
    
    // Also update the main transaction category dropdown
    const transactionCategorySelect = document.getElementById('transactionCategory');
    if (transactionCategorySelect) {
        // Store the currently selected value
        const currentValue = transactionCategorySelect.value;
        
        // Clear existing options except the "Lainnya" option which triggers custom input
        const optionsToKeep = ['pendapatan', 'makanan', 'transportasi', 'hiburan', 'kesehatan', 'lainnya'];
        const newOptions = [...predefinedCategories];
        
        // Add custom categories to the main dropdown as well
        const customCategoryOptions = customCategories.map(cat => ({ value: cat, text: getCategoryName(cat) }));
        newOptions.push(...customCategoryOptions);
        
        transactionCategorySelect.innerHTML = ''; // Clear existing options
        
        newOptions.forEach(option => {
            const optionElement = document.createElement('option');
            optionElement.value = option.value;
            optionElement.textContent = option.text;
            transactionCategorySelect.appendChild(optionElement);
        });
        
        // Restore the previously selected value if it still exists
        if (optionsToKeep.includes(currentValue) || customCategories.includes(currentValue)) {
            transactionCategorySelect.value = currentValue;
        }
    }
}

// Generate a random color for custom categories
function getRandomColor() {
    const letters = '0123456789ABCDEF';
    let color = '#';
    for (let i = 0; i < 6; i++) {
        color += letters[Math.floor(Math.random() * 16)];
    }
    return color;
}

// Show toast notification
function showToast(title, message, delay = 5000) {
    toastTitle.textContent = title;
    toastBody.textContent = message;
    toast.show();
    
    // Auto-hide after specified delay
    setTimeout(() => {
        if(toast._element.classList.contains('show')) {
            toast.hide();
        }
    }, delay);
}

// Populate budget category dropdown with all available categories
function populateBudgetCategoryDropdown() {
    // Get all unique categories from transactions
    const allCategories = [...new Set(transactions.map(t => t.category))];
    
    // Predefined categories
    const predefinedCategories = [
        { value: 'pendapatan', text: 'Pendapatan' },
        { value: 'makanan', text: 'Makanan' },
        { value: 'transportasi', text: 'Transportasi' },
        { value: 'hiburan', text: 'Hiburan' },
        { value: 'kesehatan', text: 'Kesehatan' },
        { value: 'lainnya', text: 'Lainnya' }
    ];
    
    // Separate predefined and custom categories
    const customCategories = allCategories.filter(cat => 
        !predefinedCategories.some(predef => predef.value === cat)
    );
    
    // Combine predefined and custom categories
    const allCategoryOptions = [
        ...predefinedCategories,
        ...customCategories.map(cat => ({ value: cat, text: getCategoryName(cat) }))
    ];
    
    // Populate budget category dropdown
    budgetCategory.innerHTML = '<option value="">Pilih Kategori</option>'; // Clear existing options
    
    allCategoryOptions.forEach(option => {
        const optionElement = document.createElement('option');
        optionElement.value = option.value;
        optionElement.textContent = option.text;
        budgetCategory.appendChild(optionElement);
    });
}

// Populate account dropdowns for transfers
function populateAccountDropdowns() {
    // Clear existing options
    fromAccount.innerHTML = '<option value="">Pilih Akun</option>';
    toAccount.innerHTML = '<option value="">Pilih Akun</option>';
    
    // Add accounts to both dropdowns
    accounts.forEach(account => {
        const fromOption = document.createElement('option');
        fromOption.value = account.id;
        fromOption.textContent = `${account.name} (${getAccountTypeName(account.type)})`;
        
        const toOption = document.createElement('option');
        toOption.value = account.id;
        toOption.textContent = `${account.name} (${getAccountTypeName(account.type)})`;
        
        fromAccount.appendChild(fromOption);
        toAccount.appendChild(toOption);
    });
}

// Helper function to get account type name
function getAccountTypeName(type) {
    const typeNames = {
        'tabungan': 'Tabungan',
        'kartu_kredit': 'Kartu Kredit',
        'dompet_digital': 'Dompet Digital',
        'tunai': 'Tunai'
    };
    
    return typeNames[type] || type;
}

// Save budget
async function saveBudget() {
    const category = budgetCategory.value;
    const period = budgetPeriod.value;
    const rawAmount = budgetAmount.value.replace(/\./g, '');
    const amount = parseFloat(rawAmount);
    
    if (!category || !period || isNaN(amount) || amount <= 0) {
        showToast('Validasi Gagal', 'Mohon lengkapi semua field dengan benar');
        return;
    }
    
    // Calculate spent amount for this category in the selected period
    const now = new Date();
    let startDate = new Date(now.getFullYear(), now.getMonth(), 1); // First day of current month
    let endDate = new Date(now.getFullYear(), now.getMonth() + 1, 0); // Last day of current month
    
    if (period === 'mingguan') {
        // Calculate start and end of current week (Monday to Sunday)
        const dayOfWeek = now.getDay();
        const diffToMonday = now.getDate() - dayOfWeek + (dayOfWeek === 0 ? -6 : 1); // Adjust when Sunday
        startDate = new Date(now.setDate(diffToMonday));
        endDate = new Date(startDate);
        endDate.setDate(startDate.getDate() + 6);
    }
    
    const spent = transactions
        .filter(t => 
            t.category === category && 
            t.type === 'pengeluaran' && 
            t.date >= startDate && 
            t.date <= endDate
        )
        .reduce((sum, t) => sum + t.amount, 0);
    
    const newBudget = {
        id: budgets.length > 0 ? Math.max(...budgets.map(b => b.id)) + 1 : 1,
        category,
        period,
        amount,
        spent
    };
    
    budgets.push(newBudget);
    await saveBudgets();
    
    budgetModal.hide();
    showToast('Sukses', 'Anggaran berhasil ditambahkan');
    
    // Update dashboard
    renderDashboard();
}

// Save account
async function saveAccount() {
    const name = accountName.value.trim();
    const type = accountType.value;
    const rawBalance = initialBalance.value.replace(/\./g, '');
    const balance = parseFloat(rawBalance);
    
    if (!name || !type || isNaN(balance) || balance < 0) {
        showToast('Validasi Gagal', 'Mohon lengkapi semua field dengan benar');
        return;
    }
    
    const newAccount = {
        id: accounts.length > 0 ? Math.max(...accounts.map(a => a.id)) + 1 : 1,
        name,
        type,
        balance
    };
    
    accounts.push(newAccount);
    await saveAccounts();
    
    accountModal.hide();
    showToast('Sukses', 'Akun berhasil ditambahkan');
    
    // Update dashboard
    renderDashboard();
}

// Save transfer
async function saveTransfer() {
    const fromAccId = parseInt(fromAccount.value);
    const toAccId = parseInt(toAccount.value);
    const rawAmount = transferAmount.value.replace(/\./g, '');
    const amount = parseFloat(rawAmount);
    const date = new Date(transferDate.value);
    const description = transferDescription.value.trim() || 'Transfer antar akun';
    
    if (!fromAccId || !toAccId || isNaN(amount) || amount <= 0 || !transferDate.value) {
        showToast('Validasi Gagal', 'Mohon lengkapi semua field dengan benar');
        return;
    }
    
    if (fromAccId === toAccId) {
        showToast('Validasi Gagal', 'Akun asal dan tujuan tidak boleh sama');
        return;
    }
    
    // Find accounts
    const fromAccountObj = accounts.find(acc => acc.id === fromAccId);
    const toAccountObj = accounts.find(acc => acc.id === toAccId);
    
    if (!fromAccountObj || !toAccountObj) {
        showToast('Error', 'Akun tidak ditemukan');
        return;
    }
    
    if (fromAccountObj.balance < amount) {
        showToast('Error', 'Saldo tidak mencukupi untuk transfer');
        return;
    }
    
    // Perform the transfer
    fromAccountObj.balance -= amount;
    toAccountObj.balance += amount;
    
    // Create transfer transactions
    const transferOutId = transactions.length > 0 ? Math.max(...transactions.map(t => t.id)) + 1 : 1;
    const transferInId = transactions.length > 0 ? Math.max(...transactions.map(t => t.id)) + 2 : 2;
    
    transactions.push({
        id: transferOutId,
        date,
        description: `${description} (keluar)`,
        category: 'transfer_keluar',
        type: 'pengeluaran',
        amount,
        accountId: fromAccId
    });
    
    transactions.push({
        id: transferInId,
        date,
        description: `${description} (masuk)`,
        category: 'transfer_masuk',
        type: 'pemasukan',
        amount,
        accountId: toAccId
    });
    
    await saveAccounts();
    await saveTransactions();
    
    transferModal.hide();
    showToast('Sukses', 'Transfer berhasil dilakukan');
    
    // Refresh the view
    applyFilters();
    updateSummary();
    updateCharts();
    
    // Update dashboard
    renderDashboard();
}

// Save goal
async function saveGoal() {
    const name = goalName.value.trim();
    const rawTargetAmount = goalAmount.value.replace(/\./g, '');
    const targetAmount = parseFloat(rawTargetAmount);
    const rawCurrentAmount = currentAmount.value.replace(/\./g, '');
    const currentAmountValue = parseFloat(rawCurrentAmount);
    const targetDateVal = targetDate.value ? new Date(targetDate.value) : new Date(Date.now() + 31536000000); // 1 year from now if not specified
    
    if (!name || isNaN(targetAmount) || targetAmount <= 0 || isNaN(currentAmountValue) || currentAmountValue < 0) {
        showToast('Validasi Gagal', 'Mohon lengkapi semua field dengan benar');
        return;
    }
    
    if (currentAmountValue > targetAmount) {
        showToast('Validasi Gagal', 'Jumlah saat ini tidak boleh melebihi target');
        return;
    }
    
    const newGoal = {
        id: goals.length > 0 ? Math.max(...goals.map(g => g.id)) + 1 : 1,
        name,
        targetAmount,
        currentAmount: currentAmountValue,
        targetDate: targetDateVal
    };
    
    goals.push(newGoal);
    await saveGoals();
    
    goalModal.hide();
    showToast('Sukses', 'Target keuangan berhasil ditambahkan');
    
    // Update dashboard
    renderDashboard();
}

// Perform search
function performSearch() {
    const searchTerm = searchInput.value.toLowerCase().trim();
    
    if (!searchTerm) {
        // If search is empty, show all transactions based on current filters
        filteredTransactions = [...transactions];
        applyFilters();
        return;
    }
    
    // Filter transactions based on search term
    filteredTransactions = transactions.filter(transaction => {
        return (
            transaction.description.toLowerCase().includes(searchTerm) ||
            getCategoryName(transaction.category).toLowerCase().includes(searchTerm) ||
            transaction.type.toLowerCase().includes(searchTerm) ||
            formatCurrency(transaction.amount).toLowerCase().includes(searchTerm)
        );
    });
    
    renderTransactions();
    updateSummary();
    updateCharts();
}

// Render reports
function renderReports() {
    // For now, just initialize the charts with sample data
    // In a real implementation, this would calculate actual data
    const profitLossChartCanvas = document.getElementById('profitLossChart');
    if (profitLossChartCanvas) {
        const ctx = profitLossChartCanvas.getContext('2d');
        // Destroy existing chart if it exists
        if (window.profitLossChart) {
            window.profitLossChart.destroy();
        }
        
        // Sample data for profit/loss chart
        window.profitLossChart = new Chart(ctx, {
            type: 'bar',
            data: {
                labels: ['Jan', 'Feb', 'Mar', 'Apr', 'Mei', 'Jun'],
                datasets: [
                    {
                        label: 'Pemasukan',
                        data: [5000000, 5200000, 4800000, 5500000, 5100000, 5300000],
                        backgroundColor: '#2a9d8f',
                        borderColor: '#218a79',
                        borderWidth: 1
                    },
                    {
                        label: 'Pengeluaran',
                        data: [3000000, 3500000, 3200000, 4000000, 3800000, 4200000],
                        backgroundColor: '#e76f51',
                        borderColor: '#c75d41',
                        borderWidth: 1
                    }
                ]
            },
            options: {
                responsive: true,
                scales: {
                    y: {
                        beginAtZero: true,
                        ticks: {
                            callback: function(value) {
                                return formatCurrency(value);
                            }
                        }
                    }
                }
            }
        });
    }
    
    const expenseTrendChartCanvas = document.getElementById('expenseTrendChart');
    if (expenseTrendChartCanvas) {
        const ctx = expenseTrendChartCanvas.getContext('2d');
        // Destroy existing chart if it exists
        if (window.expenseTrendChart) {
            window.expenseTrendChart.destroy();
        }
        
        // Sample data for expense trend chart
        const months = ['Jan', 'Feb', 'Mar', 'Apr', 'Mei', 'Jun', 'Jul', 'Agu', 'Sep', 'Okt', 'Nov', 'Des'];
        const currentYearData = [3000000, 3500000, 3200000, 4000000, 3800000, 4200000, 3900000, 4100000, 3700000, 4300000, 4500000, 4700000];
        const prevYearData = [2800000, 3100000, 2900000, 3600000, 3400000, 3800000, 3500000, 3700000, 3300000, 3900000, 4100000, 4300000];
        
        window.expenseTrendChart = new Chart(ctx, {
            type: 'line',
            data: {
                labels: months,
                datasets: [
                    {
                        label: 'Tahun Ini',
                        data: currentYearData,
                        borderColor: '#e76f51',
                        backgroundColor: 'rgba(231, 111, 81, 0.1)',
                        fill: false,
                        tension: 0.3
                    },
                    {
                        label: 'Tahun Lalu',
                        data: prevYearData,
                        borderColor: '#2a9d8f',
                        backgroundColor: 'rgba(42, 157, 143, 0.1)',
                        fill: false,
                        tension: 0.3
                    }
                ]
            },
            options: {
                responsive: true,
                scales: {
                    y: {
                        beginAtZero: true,
                        ticks: {
                            callback: function(value) {
                                return formatCurrency(value);
                            }
                        }
                    }
                }
            }
        });
    }
    
    const comparativeChartCanvas = document.getElementById('comparativeChart');
    if (comparativeChartCanvas) {
        const ctx = comparativeChartCanvas.getContext('2d');
        // Destroy existing chart if it exists
        if (window.comparativeChart) {
            window.comparativeChart.destroy();
        }
        
        // Sample data for comparative chart
        window.comparativeChart = new Chart(ctx, {
            type: 'bar',
            data: {
                labels: ['Makanan', 'Transportasi', 'Hiburan', 'Kesehatan', 'Lainnya'],
                datasets: [
                    {
                        label: 'Bulan Ini',
                        data: [1200000, 800000, 500000, 300000, 400000],
                        backgroundColor: '#e76f51',
                        borderColor: '#c75d41',
                        borderWidth: 1
                    },
                    {
                        label: 'Bulan Lalu',
                        data: [1000000, 700000, 600000, 250000, 350000],
                        backgroundColor: '#2a9d8f',
                        borderColor: '#218a79',
                        borderWidth: 1
                    }
                ]
            },
            options: {
                responsive: true,
                scales: {
                    y: {
                        beginAtZero: true,
                        ticks: {
                            callback: function(value) {
                                return formatCurrency(value);
                            }
                        }
                    }
                }
            }
        });
    }
}

// Render dashboard elements
function renderDashboard() {
    renderBudgetList();
    renderAccountList();
    renderGoalList();
}

// Render budget list in dashboard
function renderBudgetList() {
    const budgetListElement = document.getElementById('budgetList');
    if (!budgetListElement) return;
    
    // Get current month budgets
    const currentMonth = new Date().getMonth();
    const currentYear = new Date().getFullYear();
    
    // Filter budgets for current month
    const currentMonthBudgets = budgets.filter(budget => {
        // For now, just show all budgets
        return true;
    });
    
    if (currentMonthBudgets.length === 0) {
        budgetListElement.innerHTML = '<p class="text-muted">Tidak ada anggaran bulan ini</p>';
        return;
    }
    
    // Take only the first 3 budgets to display
    const displayBudgets = currentMonthBudgets.slice(0, 3);
    
    let budgetHTML = '';
    displayBudgets.forEach(budget => {
        const percentage = budget.amount > 0 ? (budget.spent / budget.amount) * 100 : 0;
        const progressBarClass = percentage > 90 ? 'bg-danger' : percentage > 75 ? 'bg-warning' : 'bg-success';
        
        budgetHTML += `
            <div class="mb-3">
                <div class="d-flex justify-content-between">
                    <span>${getCategoryName(budget.category)}</span>
                    <span>${formatCurrency(budget.spent)} / ${formatCurrency(budget.amount)}</span>
                </div>
                <div class="progress" style="height: 8px;">
                    <div class="progress-bar ${progressBarClass}" role="progressbar" 
                         style="width: ${Math.min(percentage, 100)}%" 
                         aria-valuenow="${percentage}" aria-valuemin="0" aria-valuemax="100"></div>
                </div>
            </div>
        `;
    });
    
    budgetListElement.innerHTML = budgetHTML;
}

// Render account list in dashboard
function renderAccountList() {
    const accountListElement = document.getElementById('accountList');
    if (!accountListElement) return;
    
    if (accounts.length === 0) {
        accountListElement.innerHTML = '<p class="text-muted">Tidak ada akun tersedia</p>';
        return;
    }
    
    // Take only the first 3 accounts to display
    const displayAccounts = accounts.slice(0, 3);
    
    let accountHTML = '';
    displayAccounts.forEach(account => {
        accountHTML += `
            <div class="d-flex justify-content-between mb-2">
                <span>${account.name}</span>
                <span class="fw-bold">${formatCurrency(account.balance)}</span>
            </div>
        `;
    });
    
    accountListElement.innerHTML = accountHTML;
}

// Render goal list in dashboard
function renderGoalList() {
    const goalListElement = document.getElementById('goalList');
    if (!goalListElement) return;
    
    if (goals.length === 0) {
        goalListElement.innerHTML = '<p class="text-muted">Tidak ada target keuangan</p>';
        return;
    }
    
    // Take only the first 3 goals to display
    const displayGoals = goals.slice(0, 3);
    
    let goalHTML = '';
    displayGoals.forEach(goal => {
        const percentage = goal.targetAmount > 0 ? (goal.currentAmount / goal.targetAmount) * 100 : 0;
        const progressBarClass = percentage >= 100 ? 'bg-success' : 'bg-info';
        const formattedTargetDate = moment(goal.targetDate).locale('id').format('DD MMM YYYY');
        
        goalHTML += `
            <div class="mb-3">
                <div class="d-flex justify-content-between">
                    <span>${goal.name}</span>
                    <span>${formatCurrency(goal.currentAmount)} / ${formatCurrency(goal.targetAmount)}</span>
                </div>
                <div class="d-flex justify-content-between text-muted">
                    <small>Target: ${formattedTargetDate}</small>
                    <small>${percentage.toFixed(1)}%</small>
                </div>
                <div class="progress" style="height: 8px;">
                    <div class="progress-bar ${progressBarClass}" role="progressbar" 
                         style="width: ${Math.min(percentage, 100)}%" 
                         aria-valuenow="${percentage}" aria-valuemin="0" aria-valuemax="100"></div>
                </div>
            </div>
        `;
    });
    
    goalListElement.innerHTML = goalHTML;
}