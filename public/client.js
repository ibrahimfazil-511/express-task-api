const form = document.querySelector('#task-form');
const titleInput = document.querySelector('#title');
const descriptionInput = document.querySelector('#description');
const taskList = document.querySelector('#tasks');
const message = document.querySelector('#message');
const submitButton = document.querySelector('#submit-button');
const cancelButton = document.querySelector('#cancel-button');
const totalCount = document.querySelector('#total-count');
const completedCount = document.querySelector('#completed-count');
const listCount = document.querySelector('#list-count');

let editingTaskId = null;

async function apiRequest(url, options = {}) {
    const response = await fetch(url, {
        ...options,
        headers: {
            'Content-Type': 'application/json',
            ...options.headers
        }
    });

    if (!response.ok) {
        const result = await response.json();
        throw new Error(result.error || 'The request failed.');
    }

    return response.status === 204 ? null : response.json();
}

function showMessage(text = '') {
    message.textContent = text;
}

function resetForm() {
    form.reset();
    editingTaskId = null;
    submitButton.textContent = 'Add task';
    cancelButton.hidden = true;
}

function createTaskElement(task) {
    const item = document.createElement('li');

    const title = document.createElement('strong');
    title.textContent = task.title;

    const description = document.createElement('p');
    description.textContent = task.description || 'No description';

    const toggleButton = document.createElement('button');
    toggleButton.type = 'button';
    toggleButton.textContent = task.completed ? 'Mark incomplete' : 'Mark complete';
    toggleButton.addEventListener('click', async () => {
        try {
            await apiRequest(`/api/tasks/${task.id}`, {
                method: 'PUT',
                body: JSON.stringify({ completed: !task.completed })
            });
            await loadTasks();
            showMessage(task.completed ? 'Task marked incomplete.' : 'Task completed.');
        } catch (error) {
            showMessage(error.message);
        }
    });

    const editButton = document.createElement('button');
    editButton.type = 'button';
    editButton.textContent = 'Edit';
    editButton.addEventListener('click', () => {
        editingTaskId = task.id;
        titleInput.value = task.title;
        descriptionInput.value = task.description;
        submitButton.textContent = 'Save changes';
        cancelButton.hidden = false;
        titleInput.focus();
        showMessage();
    });

    const deleteButton = document.createElement('button');
    deleteButton.type = 'button';
    deleteButton.textContent = 'Delete';
    deleteButton.addEventListener('click', async () => {
        try {
            await apiRequest(`/api/tasks/${task.id}`, { method: 'DELETE' });
            await loadTasks();
            showMessage('Task deleted.');
        } catch (error) {
            showMessage(error.message);
        }
    });

    item.append(title, description, toggleButton, editButton, deleteButton);
    return item;
}

async function loadTasks() {
    const tasks = await apiRequest('/api/tasks');
    const completedTasks = tasks.filter((task) => task.completed).length;

    totalCount.textContent = tasks.length;
    completedCount.textContent = completedTasks;
    listCount.textContent = tasks.length;
    taskList.replaceChildren();

    if (tasks.length === 0) {
        const emptyState = document.createElement('li');
        emptyState.textContent = 'No tasks yet. Add one above.';
        taskList.append(emptyState);
        return;
    }

    tasks.forEach((task) => taskList.append(createTaskElement(task)));
}

form.addEventListener('submit', async (event) => {
    event.preventDefault();
    showMessage();

    const wasEditing = editingTaskId !== null;
    const url = wasEditing ? `/api/tasks/${editingTaskId}` : '/api/tasks';

    try {
        await apiRequest(url, {
            method: wasEditing ? 'PUT' : 'POST',
            body: JSON.stringify({
                title: titleInput.value,
                description: descriptionInput.value
            })
        });
        resetForm();
        await loadTasks();
        showMessage(wasEditing ? 'Task updated.' : 'Task added.');
    } catch (error) {
        showMessage(error.message);
    }
});

cancelButton.addEventListener('click', () => {
    resetForm();
    showMessage();
});

loadTasks().catch((error) => showMessage(error.message));
