let todos = JSON.parse(localStorage.getItem('todos')) || [];
let currentFilter = 'all';
function saveTodos() {
    localStorage.setItem('todos', JSON.stringify(todos));
}

function addTodo() {
    const input = document.getElementById('todo-input');
    const text = input.value.trim();
    const priority = document.getElementById('priority-select').value;
    const dueDate = document.getElementById('due-date').value;

    if (text === '') {
        input.style.borderColor = '#dc3545';
        setTimeout(() => input.style.borderColor = '#e9ecef', 500);
        return;
    }

    const todo = {
        id: Date.now(),
        text: text,
        completed: false,
        priority: priority,
        dueDate: dueDate,
        createdAt: new Date().toISOString()
    };

    todos.unshift(todo);
    saveTodos();
    input.value = '';
    document.getElementById('due-date').value = '';
    renderTodos();
    updateStats();
}

function toggleTodo(id) {
    const todo = todos.find(t => t.id === id);
    todo.completed = !todo.completed;
    
    if (todo.completed && todos.filter(t => !t.completed).length === 0) {
        createConfetti();
    }
    
    saveTodos();
    renderTodos();
    updateStats();
}

function deleteTodo(id) {
    todos = todos.filter(t => t.id !== id);
    saveTodos();
    renderTodos();
    updateStats();
}

function filterTodos(filter) {
    currentFilter = filter;
    document.querySelectorAll('.filter-btn').forEach(btn => {
        btn.classList.remove('active');
    });
    event.target.closest('.filter-btn').classList.add('active');
    renderTodos();
}

function isOverdue(dueDate) {
    if (!dueDate) return false;
    const today = new Date();
    const due = new Date(dueDate);
    today.setHours(0, 0, 0, 0);
    due.setHours(0, 0, 0, 0);
    return due < today;
}

function getPriorityIcon(priority) {
    const icons = {
        high: 'fa-exclamation-circle',
        medium: 'fa-minus-circle',
        low: 'fa-arrow-circle-down'
    };
    return icons[priority] || 'fa-circle';
}

function renderTodos() {
    const todosList = document.getElementById('todos-list');
    let filteredTodos = todos;

    if (currentFilter === 'pending') {
        filteredTodos = todos.filter(t => !t.completed);
    } else if (currentFilter === 'completed') {
        filteredTodos = todos.filter(t => t.completed);
    } else if (['high', 'medium', 'low'].includes(currentFilter)) {
        filteredTodos = todos.filter(t => t.priority === currentFilter);
    }

    if (filteredTodos.length === 0) {
        todosList.innerHTML = `
            <div class="empty-state">
                <i class="fas fa-clipboard-list"></i>
                <h3>No tasks here!</h3>
                <p>Add a new task to get started</p>
            </div>
        `;
        return;
    }

    todosList.innerHTML = filteredTodos.map(todo => {
        const overdueClass = isOverdue(todo.dueDate) && !todo.completed ? 'overdue' : '';
        const priorityIcon = getPriorityIcon(todo.priority);
        
        return `
            <div class="todo-item ${todo.completed ? 'completed' : ''}">
                <div class="checkbox ${todo.completed ? 'checked' : ''}" onclick="toggleTodo(${todo.id})">
                    ${todo.completed ? '<i class="fas fa-check"></i>' : ''}
                </div>
                <div class="todo-content">
                    <div class="todo-text">${todo.text}</div>
                    <div class="todo-meta">
                        <span class="priority ${todo.priority}">
                            <i class="fas ${priorityIcon}"></i>
                            ${todo.priority.toUpperCase()}
                        </span>
                        ${todo.dueDate ? `
                            <span class="due-date ${overdueClass}">
                                <i class="fas fa-calendar-alt"></i>
                                ${new Date(todo.dueDate).toLocaleDateString()}
                            </span>
                        ` : ''}
                    </div>
                </div>
                <button class="delete-btn" onclick="deleteTodo(${todo.id})">
                    <i class="fas fa-trash"></i>
                </button>
            </div>
        `;
    }).join('');
}

function updateStats() {
    const total = todos.length;
    const completed = todos.filter(t => t.completed).length;
    const pending = total - completed;
    const progress = total === 0 ? 0 : (completed / total) * 100;

    document.getElementById('total-tasks').textContent = total;
    document.getElementById('completed-tasks').textContent = completed;
    document.getElementById('pending-tasks').textContent = pending;
    document.getElementById('progress-fill').style.width = progress + '%';
}

function createConfetti() {
    const colors = ['#667eea', '#764ba2', '#f093fb', '#4facfe', '#43e97b'];
    for (let i = 0; i < 50; i++) {
        setTimeout(() => {
            const confetti = document.createElement('div');
            confetti.className = 'confetti';
            confetti.style.left = Math.random() * window.innerWidth + 'px';
            confetti.style.background = colors[Math.floor(Math.random() * colors.length)];
            confetti.style.animationDuration = (Math.random() * 2 + 2) + 's';
            document.body.appendChild(confetti);
            setTimeout(() => confetti.remove(), 3000);
        }, i * 30);
    }
}

document.getElementById('todo-input').addEventListener('keypress', function(e) {
    if (e.key === 'Enter') {
        addTodo();
    }
});

renderTodos();
updateStats();
