// DOM要素
const todoForm = document.getElementById('todo-form');
const todoInput = document.getElementById('todo-input');
const todoList = document.getElementById('todo-list');
const todoCount = document.getElementById('todo-count');
const clearCompletedBtn = document.getElementById('clear-completed');
const filterBtns = document.querySelectorAll('.filter-btn');

// 状態
let todos = [];
let currentFilter = 'all';

// ローカルストレージからTODOを読み込む
function loadTodos() {
  const stored = localStorage.getItem('todos');
  if (stored) {
    todos = JSON.parse(stored);
  }
}

// ローカルストレージにTODOを保存
function saveTodos() {
  localStorage.setItem('todos', JSON.stringify(todos));
}

// ユニークなIDを生成
function generateId() {
  return Date.now().toString(36) + Math.random().toString(36).substr(2);
}

// フィルタリングされたTODOを取得
function getFilteredTodos() {
  switch (currentFilter) {
    case 'active':
      return todos.filter(todo => !todo.completed);
    case 'completed':
      return todos.filter(todo => todo.completed);
    default:
      return todos;
  }
}

// TODOリストを描画
function renderTodos() {
  const filteredTodos = getFilteredTodos();

  if (filteredTodos.length === 0) {
    todoList.innerHTML = '<li class="empty-message">タスクがありません</li>';
  } else {
    todoList.innerHTML = filteredTodos.map(todo => `
      <li class="todo-item ${todo.completed ? 'completed' : ''}" data-id="${todo.id}">
        <div class="todo-checkbox" onclick="toggleTodo('${todo.id}')"></div>
        <span class="todo-text">${escapeHtml(todo.text)}</span>
        <button class="todo-delete" onclick="deleteTodo('${todo.id}')">&times;</button>
      </li>
    `).join('');
  }

  updateCount();
}

// HTMLエスケープ
function escapeHtml(text) {
  const div = document.createElement('div');
  div.textContent = text;
  return div.innerHTML;
}

// カウントを更新
function updateCount() {
  const activeCount = todos.filter(todo => !todo.completed).length;
  const suffix = activeCount === 1 ? '件の未完了タスク' : '件の未完了タスク';
  todoCount.textContent = `${activeCount} ${suffix}`;
}

// TODOを追加
function addTodo(text) {
  const trimmedText = text.trim();
  if (!trimmedText) return;

  todos.push({
    id: generateId(),
    text: trimmedText,
    completed: false,
    createdAt: new Date().toISOString()
  });

  saveTodos();
  renderTodos();
}

// TODOの完了状態を切り替え
function toggleTodo(id) {
  const todo = todos.find(t => t.id === id);
  if (todo) {
    todo.completed = !todo.completed;
    saveTodos();
    renderTodos();
  }
}

// TODOを削除
function deleteTodo(id) {
  todos = todos.filter(t => t.id !== id);
  saveTodos();
  renderTodos();
}

// 完了したTODOをすべて削除
function clearCompleted() {
  todos = todos.filter(t => !t.completed);
  saveTodos();
  renderTodos();
}

// フィルターを設定
function setFilter(filter) {
  currentFilter = filter;
  filterBtns.forEach(btn => {
    btn.classList.toggle('active', btn.dataset.filter === filter);
  });
  renderTodos();
}

// イベントリスナー
todoForm.addEventListener('submit', (e) => {
  e.preventDefault();
  addTodo(todoInput.value);
  todoInput.value = '';
  todoInput.focus();
});

clearCompletedBtn.addEventListener('click', clearCompleted);

filterBtns.forEach(btn => {
  btn.addEventListener('click', () => {
    setFilter(btn.dataset.filter);
  });
});

// 初期化
loadTodos();
renderTodos();
