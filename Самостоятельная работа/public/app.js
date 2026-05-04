// Роутинг на клиенте
const routes = {
  '/': renderHome,
  '/create': renderCreateForm
};

function navigateTo(path) {
  window.history.pushState({}, path, window.location.origin + path);
  renderRoute(path);
}

function renderRoute(path) {
  const routeHandler = routes[path] || routes['/'];
  routeHandler();
}

// Главная страница с таблицей пользователей
async function renderHome() {
  const app = document.getElementById('app');
  app.innerHTML = '<h2>Пользователи</h2><div id="loading">Загрузка...</div><table id="user-table"><thead><tr><th>ID</th><th>Имя</th><th>Email</th><th>Возраст</th></tr></thead><tbody></tbody></table>';
  
  try {
      const response = await fetch('/api/users');
      const users = await response.json();
      
      const tbody = document.querySelector('#user-table tbody');
      tbody.innerHTML = users.map(user => `
          <tr>
              <td>${user.id}</td>
              <td>${escapeHtml(user.name)}</td>
              <td>${escapeHtml(user.email)}</td>
              <td>${user.age || '-'}</td>
          </tr>
      `).join('');
      
      document.getElementById('loading').style.display = 'none';
  } catch (error) {
      app.innerHTML = `<p style="color:red">Ошибка загрузки: ${error.message}</p>`;
  }
}

// Форма создания пользователя
function renderCreateForm() {
  const app = document.getElementById('app');
  app.innerHTML = `
      <h2>Создать пользователя</h2>
      <form id="user-form">
          <div>
              <label>Имя *</label>
              <input type="text" name="name" required>
          </div>
          <div>
              <label>Email *</label>
              <input type="email" name="email" required>
          </div>
          <div>
              <label>Возраст</label>
              <input type="number" name="age">
          </div>
          <button type="submit">Создать</button>
      </form>
      <div id="message"></div>
  `;
  
  const form = document.getElementById('user-form');
  form.addEventListener('submit', async (e) => {
      e.preventDefault();
      
      const formData = new FormData(form);
      const userData = {
          name: formData.get('name'),
          email: formData.get('email'),
          age: formData.get('age') ? parseInt(formData.get('age')) : null
      };
      
      const messageDiv = document.getElementById('message');
      messageDiv.innerHTML = 'Отправка...';
      
      try {
          const response = await fetch('/api/users', {
              method: 'POST',
              headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify(userData)
          });
          
          if (response.ok) {
              messageDiv.innerHTML = '<span style="color:green">✓ Пользователь создан! Перенаправление...</span>';
              setTimeout(() => navigateTo('/'), 1500);
          } else {
              const error = await response.json();
              messageDiv.innerHTML = `<span style="color:red">Ошибка: ${error.error}</span>`;
          }
      } catch (error) {
          messageDiv.innerHTML = `<span style="color:red">Ошибка: ${error.message}</span>`;
      }
  });
}

// Защита от XSS
function escapeHtml(str) {
  return str.replace(/[&<>]/g, function(m) {
      if (m === '&') return '&amp;';
      if (m === '<') return '&lt;';
      if (m === '>') return '&gt;';
      return m;
  });
}

// Обработка навигации
window.addEventListener('popstate', () => {
  renderRoute(window.location.pathname);
});

document.addEventListener('click', (e) => {
  const link = e.target.closest('[data-link]');
  if (link) {
      e.preventDefault();
      const path = link.getAttribute('href');
      navigateTo(path);
  }
});

// Инициализация
renderRoute(window.location.pathname);