// ToDoの追加・完了・削除
// 保存先は、このブラウザ内のlocalStorageです。

const STORAGE_KEY = 'class-todo-items-v1';

const form = document.getElementById('todo-form');
const input = document.getElementById('todo-input');
const subjectSelect = document.getElementById('subject-select');
const dateInput = document.getElementById('todo-date');
const list = document.getElementById('todo-list');
const emptyMessage = document.getElementById('empty-message');

const subjects = ['国語', '数学', '英語', '生物', '地理', 'その他'];
let todos = loadTodos();

// 課題の進捗状況を更新する
function updateProgress() {

  const total = todos.length;

  const completed = todos.filter(todo => {
    return todo.completed;
  }).length;

  const remaining = total - completed;

  const rate = total === 0
    ? 0
    : Math.round(completed / total * 100);

  document.getElementById('total-count').textContent = total;

  document.getElementById('completed-count').textContent = completed;

  document.getElementById('remaining-count').textContent = remaining;

  document.getElementById('progress-rate').textContent = rate;

  document.getElementById('progress-fill').style.width = rate + '%';
}

render();

// ToDoを追加する
form.addEventListener('submit', (event) => {
  event.preventDefault();

  const text = input.value.trim();
  const subject = subjectSelect.value;
  const date = dateInput.value;

  if (!text) return;

  todos.push({
    id: crypto.randomUUID(),
    text,
    subject,
    date,
    completed: false
  });

  input.value = '';
  dateInput.value = '';

  saveAndRender();

  input.focus();
});

// 保存したToDoを読み込む
function loadTodos() {
  try {
    const stored = JSON.parse(
      localStorage.getItem(STORAGE_KEY) || '[]'
    );

    return Array.isArray(stored) ? stored : [];

  } catch {
    return [];
  }
}

// ToDoを保存して画面を更新する
function saveAndRender() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(todos));
  render();
}

// 日付を見やすい形式にする
function formatDate(date) {
  if (!date) {
    return '期限なし';
  }

  const parts = date.split('-');

  return Number(parts[1]) + '月' + Number(parts[2]) + '日';
}

// 今日の日付を取得する
function getToday() {
  const today = new Date();

  const year = today.getFullYear();
  const month = String(today.getMonth() + 1).padStart(2, '0');
  const day = String(today.getDate()).padStart(2, '0');

  return year + '-' + month + '-' + day;
}

// ToDoを教科別に表示する
function render() {
  list.replaceChildren();

  for (const subject of subjects) {

    const subjectTodos = todos.filter(todo => {
      return (todo.subject || 'その他') === subject;
    });

    if (subjectTodos.length === 0) continue;

    // 教科の見出しを作る
    const heading = document.createElement('li');

    heading.className = 'subject-heading';
    heading.textContent = subject;

    list.append(heading);

    // その教科のToDoを表示する
    for (const todo of subjectTodos) {

      const item = document.createElement('li');

      item.className =
        'todo-item' + (todo.completed ? ' completed' : '');

      // 完了チェックボックス
      const check = document.createElement('input');

      check.type = 'checkbox';
      check.checked = Boolean(todo.completed);

      check.setAttribute(
        'aria-label',
        todo.text + 'を完了にする'
      );

      check.addEventListener('change', () => {
        todo.completed = check.checked;
        saveAndRender();
      });

      // ToDoの文字
      const text = document.createElement('span');

      text.className = 'todo-text';
      text.textContent = todo.text;

      // 期限を表示する
      const date = document.createElement('span');

      date.className = 'todo-date';
      date.textContent = '期限：' + formatDate(todo.date);

      // 期限によって色を変える
      if (todo.date && !todo.completed) {

        const today = getToday();

        const tomorrowDate = new Date();
        tomorrowDate.setDate(tomorrowDate.getDate() + 1);

        const year = tomorrowDate.getFullYear();
        const month = String(tomorrowDate.getMonth() + 1).padStart(2, '0');
        const day = String(tomorrowDate.getDate()).padStart(2, '0');

        const tomorrow = year + '-' + month + '-' + day;

        if (todo.date < today) {
          date.classList.add('overdue');
        } else if (todo.date === today) {
          date.classList.add('today');
        } else if (todo.date === tomorrow) {
          date.classList.add('tomorrow');
        }
      }

      // 削除ボタン
      const deleteButton = document.createElement('button');

      deleteButton.type = 'button';
      deleteButton.className = 'delete-button';
      deleteButton.textContent = '削除';

      deleteButton.setAttribute(
        'aria-label',
        todo.text + 'を削除'
      );

      deleteButton.addEventListener('click', () => {
        todos = todos.filter(item => item.id !== todo.id);
        saveAndRender();
      });

      item.append(check, text, date, deleteButton);

      list.append(item);
    }
  }

  // ToDoがない場合のメッセージ
  emptyMessage.hidden = todos.length > 0;

  // 課題の進捗状況を更新
  updateProgress();
}
