// ToDoの追加・完了・削除
// 保存先は、このブラウザ内のlocalStorageです。

const STORAGE_KEY = 'class-todo-items-v1';

const form = document.getElementById('todo-form');
const input = document.getElementById('todo-input');
const subjectSelect = document.getElementById('subject-select');
const dateInput = document.getElementById('todo-date');
const repeatSelect = document.getElementById('todo-repeat');
const list = document.getElementById('todo-list');
const emptyMessage = document.getElementById('empty-message');

// 緊急課題表示用
const urgentSection = document.getElementById('urgent-section');
const urgentMessage = document.getElementById('urgent-message');
const urgentList = document.getElementById('urgent-list');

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


// 最初に画面を表示する
render();


// ToDoを追加する
// ToDoを追加する
form.addEventListener('submit', (event) => {

  event.preventDefault();

  const text = input.value.trim();
  const subject = subjectSelect.value;
  const date = dateInput.value;
  const repeat = repeatSelect.value;

  if (!text) return;

  // 繰り返しを設定した場合、期限を必須にする
  if (repeat !== 'none' && !date) {
    alert('繰り返しを設定する場合は、期限を入力してください。');
    return;
  }

  todos.push({
    id: crypto.randomUUID(),
    text,
    subject,
    date,
    repeat,
    completed: false,
    nextCreated: false
  });

  // 入力欄をリセット
  input.value = '';
  dateInput.value = '';
  repeatSelect.value = 'none';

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


// 期限までの日数を計算する
// 期限までの日数を計算する
function getDaysUntil(date) {

  const today = new Date(getToday() + 'T00:00:00');
  const target = new Date(date + 'T00:00:00');

  const difference = target - today;

  return Math.round(difference / (1000 * 60 * 60 * 24));

}


// 繰り返しタスクの次の期限を計算する
function getNextDate(date, repeat) {

  const [year, month, day] = date.split('-').map(Number);

  let next;

  if (repeat === 'daily') {

    next = new Date(year, month - 1, day + 1);

  } else if (repeat === 'weekly') {

    next = new Date(year, month - 1, day + 7);

  } else if (repeat === 'monthly') {

    const lastDay = new Date(year, month + 1, 0).getDate();

    next = new Date(year, month, Math.min(day, lastDay));

  } else {

    return '';

  }

  const y = next.getFullYear();
  const m = String(next.getMonth() + 1).padStart(2, '0');
  const d = String(next.getDate()).padStart(2, '0');

  return `${y}-${m}-${d}`;

}


// 緊急課題を取得する
function getUrgentTodos() {

  return todos
    .filter(todo => {

      if (todo.completed || !todo.date) {
        return false;
      }

      const days = getDaysUntil(todo.date);

      return days <= 2;

    })
    .sort((a, b) => {

      return a.date.localeCompare(b.date);

    });

}


// 緊急課題を画面に表示する
function updateUrgentSection() {

  const urgentTodos = getUrgentTodos();

  urgentList.replaceChildren();

  // 緊急課題がない場合
  if (urgentTodos.length === 0) {

    urgentSection.hidden = true;

  } else {

    urgentSection.hidden = false;

    urgentMessage.textContent =
      urgentTodos.length + '件の課題に注意してください！';

    // 課題を1件ずつ表示
    for (const todo of urgentTodos) {

      const item = document.createElement('li');

      item.className = 'urgent-item';

      const days = getDaysUntil(todo.date);

      if (days < 0) {

        item.classList.add('urgent-overdue');

      } else if (days === 0) {

        item.classList.add('urgent-today');

      } else {

        item.classList.add('urgent-soon');

      }

      const text = document.createElement('span');

      text.className = 'urgent-text';
      text.textContent = todo.text;

      const subject = document.createElement('span');

      subject.className = 'urgent-subject';
      subject.textContent = todo.subject || 'その他';

      const date = document.createElement('span');

      date.className = 'urgent-date';

      if (days < 0) {

        date.textContent = '期限切れ！';

      } else if (days === 0) {

        date.textContent = '今日が期限！';

      } else if (days === 1) {

        date.textContent = '明日が期限';

      } else {

        date.textContent = '明後日が期限';

      }

      item.append(text, subject, date);

      urgentList.append(item);

    }

  }

  // 背景色を変更する
  updateDangerLevel(urgentTodos.length);

}


// 課題数に応じて背景色を変更する
function updateDangerLevel(count) {

  document.body.classList.remove(
    'danger-1',
    'danger-2',
    'danger-3',
    'danger-4'
  );

  if (count === 1) {

    document.body.classList.add('danger-1');

  } else if (count <= 3 && count >= 2) {

    document.body.classList.add('danger-2');

  } else if (count <= 5 && count >= 4) {

    document.body.classList.add('danger-3');

  } else if (count >= 6) {

    document.body.classList.add('danger-4');

  }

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

  // タスクを完了にしたとき
  if (
    check.checked &&
    todo.repeat &&
    todo.repeat !== 'none' &&
    !todo.nextCreated
  ) {
    const nextDate = getNextDate(todo.date, todo.repeat);

    // 次回のタスクを追加
    todos.push({
      id: crypto.randomUUID(),
      text: todo.text,
      subject: todo.subject,
      date: nextDate,
      repeat: todo.repeat,
      completed: false,
      nextCreated: false
    });

    // 二重に作成されないようにする
    todo.nextCreated = true;
  }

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

        const days = getDaysUntil(todo.date);

        if (days < 0) {

          date.classList.add('overdue');

        } else if (days === 0) {

          date.classList.add('today');

        } else if (days === 1) {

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

  // 緊急課題を更新
  updateUrgentSection();

}