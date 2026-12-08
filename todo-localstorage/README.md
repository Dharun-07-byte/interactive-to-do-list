# Interactive To-Do List with LocalStorage

A modern, accessible, and fully interactive to-do list web app built with pure HTML, CSS, and vanilla JavaScript. Tasks are saved in your browser using LocalStorage, so your list stays even after you close or reload the page. Designed for learning and easy explanation in interviews or viva.

## Features
- Add tasks (with button or Enter key)
- Mark tasks complete/incomplete
- Delete tasks
- Edit tasks (double-click, Enter to save, Escape to cancel)
- Filter: All / Active / Completed
- Persistent storage with LocalStorage
- Light/dark mode toggle (remembers your choice)
- Responsive, mobile-first design
- Accessible: keyboard, screen reader, focus ring, aria-live counter
- Animations for adding/removing tasks
- Clear completed tasks, items left counter
- Friendly empty state and input validation

## Concepts Used
### 1. DOM Manipulation
We use JavaScript to create, update, and remove elements:
```js
const li = document.createElement('li');
li.textContent = 'My Task';
todoList.appendChild(li);
```
### 2. Event Listeners
We listen for user actions like clicks and key presses:
```js
document.getElementById('add-btn').addEventListener('click', addTask);
todoInput.addEventListener('keydown', (e) => {
  if (e.key === 'Enter') addTask();
});
```
### 3. LocalStorage
We save and load tasks so they persist:
```js
localStorage.setItem('todo.tasks.v1', JSON.stringify(tasks));
const saved = JSON.parse(localStorage.getItem('todo.tasks.v1'));
```

## How to Run
1. Download or clone this folder.
2. Open `index.html` in your browser (no server needed).

## Folder Structure
```
todo-localstorage/
  ├── index.html
  ├── style.css
  ├── script.js
  └── README.md
```

## Screenshots
_Add screenshots here after running the app._

## Deploying to GitHub Pages
1. Create a new GitHub repo and push your code:
   ```sh
   git init
   git add .
   git commit -m "Initial commit"
   git branch -M main
   git remote add origin https://github.com/yourusername/todo-localstorage.git
   git push -u origin main
   ```
2. On GitHub, go to Settings > Pages, set source to `main` branch and `/ (root)` folder.
3. After a minute, your app will be live at:
   `https://yourusername.github.io/todo-localstorage/`

---

Happy tasking!
