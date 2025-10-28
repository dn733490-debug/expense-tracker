 const transactionForm = document.getElementById('transaction-form');
        const transactionList = document.getElementById('transaction-list');
        const totalIncomeEl = document.getElementById('total-income');
        const totalExpenseEl = document.getElementById('total-expense');
        const balanceEl = document.getElementById('balance');
        const addBtn = document.getElementById('add-btn');
        const themeToggle = document.getElementById('theme-toggle');
        const filterBtns = document.querySelectorAll('.filter-btn');
        let transactions = JSON.parse(localStorage.getItem('transactions')) || [];
        let editingId = null;
        let currentFilter = 'all';// Theme toggle
        themeToggle.addEventListener('click', () => {
            document.body.dataset.theme = document.body.dataset.theme === 'dark' ? 'light' : 'dark';
            themeToggle.innerHTML = document.body.dataset.theme === 'dark' ? '<i class="fas fa-sun"></i>' : '<i class="fas fa-moon"></i>';
            localStorage.setItem('theme', document.body.dataset.theme);
        });

        // Load theme
        document.body.dataset.theme = localStorage.getItem('theme') || 'light';
        themeToggle.innerHTML = document.body.dataset.theme === 'dark' ? '<i class="fas fa-sun"></i>' : '<i class="fas fa-moon"></i>';

        // Form submit
        transactionForm.addEventListener('submit', (e) => {
            e.preventDefault();
            const title = document.getElementById('title').value.trim();
            const amount = parseFloat(document.getElementById('amount').value);
            const type = document.getElementById('type').value;
if (!title || isNaN(amount) || !type) {
                alert('Please fill in all fields correctly.');
                return;
            }

            if (editingId) {
                const transaction = transactions.find(t => t.id === editingId);
                transaction.title = title;
                transaction.amount = amount;
                transaction.type = type;
                editingId = null;addBtn.textContent = 'Add Transaction';
            } else {
                const transaction = {
                    id: Date.now(),
                    title,
                    amount,
                    type
                };
                transactions.push(transaction);
            }

            saveTransactions();
            renderTransactions();
            updateSummary();
            updateChart();
            transactionForm.reset(); });

        // Render transactions
        function renderTransactions() {
            transactionList.innerHTML = '';
            const filteredTransactions = transactions.filter(t => currentFilter === 'all' || t.type === currentFilter);
            filteredTransactions.forEach(transaction => {
                const li = document.createElement('li');
                li.className = `transaction-item ${transaction.type}`;
                li.innerHTML = `
                    <div>
                        <strong>${transaction.title}</strong> - $${transaction.amount.toFixed(2)}
                    </div>
                    <div class="transaction-buttons">
                        <button class="edit-btn" data-id="${transaction.id}">✏️ Edit</button>
                        <button class="delete-btn" data-id="${transaction.id}">🗑️ Delete</button>
                    </div>
                `;
                transactionList.appendChild(li);
            });
        }

        // Edit transaction
        transactionList.addEventListener('click', (e) => {
            if (e.target.classList.contains('edit-btn')) {
                const id = parseInt(e.target.dataset.id);
                const transaction = transactions.find(t => t.id === id);
                document.getElementById('title').value = transaction.title;
                document.getElementById('amount').value = transaction.amount;
                document.getElementById('type').value = transaction.type;
                editingId = id;
                addBtn.textContent = 'Update Transaction';
            } else if (e.target.classList.contains('delete-btn')) {
                const id = parseInt(e.target.dataset.id);
                transactions = transactions.filter(t => t.id !== id);
                saveTransactions();
                renderTransactions();
                updateSummary();
                updateChart();
            }
        });

        // Filter transactions
        filterBtns.forEach(btn => {
            btn.addEventListener('click', () => {
                filterBtns.forEach(b => b.classList.remove('active'));
                btn.classList.add('active');
                currentFilter = btn.dataset.filter;
                renderTransactions();
            });
        });

        // Update summary
        function updateSummary() {
            const income = transactions.filter(t => t.type === 'income').reduce((sum, t) => sum + t.amount, 0);
            const expense = transactions.filter(t => t.type === 'expense').reduce((sum, t) => sum + t.amount, 0);
            const balance = income - expense;

            totalIncomeEl.textContent = `$${income.toFixed(2)}`;
            totalExpenseEl.textContent = `$${expense.toFixed(2)}`;
            balanceEl.textContent = `$${balance.toFixed(2)}`;
        }

        // Save to localStorage
        function saveTransactions() {
            localStorage.setItem('transactions', JSON.stringify(transactions));
        }

        // Update chart
        function updateChart() {
            const income = transactions.filter(t => t.type === 'income').reduce((sum, t) => sum + t.amount, 0);
            const expense = transactions.filter(t => t.type === 'expense').reduce((sum, t) => sum + t.amount, 0);

            const ctx = document.getElementById('expense-chart').getContext('2d');
            new Chart(ctx, {
                type: 'pie',
                data: {
                    labels: ['Income', 'Expense'],
                    datasets: [{
                        data: [income, expense],
                        backgroundColor: ['#4CAF50', '#f44336']
                    }]
                },
                options: {
                    responsive: true
                }
            });
        }

        // Initial render
        renderTransactions();
        updateSummary();
        updateChart();