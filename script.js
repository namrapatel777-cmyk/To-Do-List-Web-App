document.addEventListener('DOMContentLoaded', () => {
    // State
    let tasks = JSON.parse(localStorage.getItem('todo_tasks')) || [];
    let currentFilter = 'all';

    // DOM Elements
    const taskInput = document.getElementById('task-input');
    const addBtn = document.getElementById('add-btn');
    const taskList = document.getElementById('task-list');
    const emptyState = document.getElementById('empty-state');
    const taskCountStr = document.getElementById('task-count');
    const clearCompletedBtn = document.getElementById('clear-completed-btn');
    const filterBtns = document.querySelectorAll('.filter-btn');

    // Initialization
    renderTasks();

    // Event Listeners
    addBtn.addEventListener('click', addTask);
    taskInput.addEventListener('keypress', (e) => {
        if (e.key === 'Enter') addTask();
    });

    taskList.addEventListener('click', handleTaskAction);

    filterBtns.forEach(btn => {
        btn.addEventListener('click', (e) => {
            // Update active class
            filterBtns.forEach(b => b.classList.remove('active'));
            e.target.classList.add('active');
            
            // Set filter and render
            currentFilter = e.target.dataset.filter;
            renderTasks();
        });
    });

    clearCompletedBtn.addEventListener('click', clearCompleted);

    // Functions
    function saveTasks() {
        localStorage.setItem('todo_tasks', JSON.stringify(tasks));
        updateFooter();
    }

    function addTask() {
        const text = taskInput.value.trim();
        if (text === '') return;

        const newTask = {
            id: Date.now().toString(),
            text: text,
            completed: false
        };

        tasks.push(newTask);
        saveTasks();
        
        taskInput.value = '';
        taskInput.focus();
        
        renderTasks();
    }

    function handleTaskAction(e) {
        const item = e.target.closest('.task-item');
        if (!item) return;

        const id = item.dataset.id;

        // Toggle Complete
        if (e.target.matches('.task-checkbox')) {
            toggleTask(id);
        }
        
        // Delete Task
        if (e.target.closest('.delete-btn')) {
            deleteTask(id, item);
        }

        // Edit Task
        if (e.target.closest('.edit-btn')) {
            startEditing(id, item);
        }
    }

    function toggleTask(id) {
        tasks = tasks.map(task => 
            task.id === id ? { ...task, completed: !task.completed } : task
        );
        saveTasks();
        renderTasks();
    }

    function deleteTask(id, element) {
        element.classList.add('deleting');
        
        // Wait for animation to finish before removing from DOM and state
        setTimeout(() => {
            tasks = tasks.filter(task => task.id !== id);
            saveTasks();
            renderTasks();
        }, 300); // Matches CSS transition duration
    }

    function startEditing(id, item) {
        const textElement = item.querySelector('.task-text');
        const currentText = textElement.textContent;
        const isCompleted = item.querySelector('.task-checkbox').checked;
        
        if (isCompleted) return; // Optional: restrict editing completed tasks

        // Create input field
        const input = document.createElement('input');
        input.type = 'text';
        input.value = currentText;
        input.className = 'edit-input';

        // Replace text with input
        item.replaceChild(input, textElement);
        input.focus();

        // Save on enter or blur
        const saveEdit = () => {
            const newText = input.value.trim();
            if (newText !== '' && newText !== currentText) {
                tasks = tasks.map(t => t.id === id ? { ...t, text: newText } : t);
                saveTasks();
            }
            renderTasks();
        };

        input.addEventListener('blur', saveEdit);
        input.addEventListener('keypress', (e) => {
            if (e.key === 'Enter') saveEdit();
        });
    }

    function clearCompleted() {
        tasks = tasks.filter(task => !task.completed);
        saveTasks();
        renderTasks();
    }

    function renderTasks() {
        // Filter tasks
        let filteredTasks = tasks;
        if (currentFilter === 'pending') {
            filteredTasks = tasks.filter(t => !t.completed);
        } else if (currentFilter === 'completed') {
            filteredTasks = tasks.filter(t => t.completed);
        }

        // Clear current list
        taskList.innerHTML = '';

        // Handle Empty State
        if (filteredTasks.length === 0) {
            emptyState.classList.add('visible');
        } else {
            emptyState.classList.remove('visible');
            
            // Render items
            filteredTasks.forEach(task => {
                const li = document.createElement('li');
                li.className = 'task-item';
                li.dataset.id = task.id;

                li.innerHTML = `
                    <div class="task-content">
                        <input type="checkbox" class="task-checkbox" ${task.completed ? 'checked' : ''} aria-label="Toggle completed" />
                        <span class="task-text ${task.completed ? 'completed' : ''}">${escapeHTML(task.text)}</span>
                    </div>
                    <div class="task-actions">
                        ${!task.completed ? `<button class="action-btn edit-btn" aria-label="Edit task" title="Edit"><i class="fa-solid fa-pen"></i></button>` : ''}
                        <button class="action-btn delete-btn" aria-label="Delete task" title="Delete"><i class="fa-solid fa-trash"></i></button>
                    </div>
                `;
                taskList.appendChild(li);
            });
        }

        updateFooter();
    }

    function updateFooter() {
        const total = tasks.length;
        const completed = tasks.filter(t => t.completed).length;
        const pending = total - completed;

        if (total === 0) {
            taskCountStr.textContent = 'No tasks';
        } else {
            taskCountStr.textContent = `${pending} pending, ${completed} completed`;
        }

        // Show/hide clear completed button
        clearCompletedBtn.style.visibility = completed > 0 ? 'visible' : 'hidden';
    }

    // Utility: prevent XSS
    function escapeHTML(str) {
        const div = document.createElement('div');
        div.textContent = str;
        return div.innerHTML;
    }
});
