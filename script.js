const API = 'https://www.themealdb.com/api/json/v1/1';
const panel = document.getElementById('panel');
const mealsGrid = document.getElementById('mealsGrid');
const resultsTitle = document.getElementById('results-title');
const loadNote = document.getElementById('load-note');
const sidePanel = document.getElementById('sidePanel');
const railToggle = document.getElementById('railToggle');
const closeX = document.getElementById('closeX');


railToggle.addEventListener('click', () => {
  sidePanel.classList.remove('hidden'); 
  railToggle.style.display = 'none';
});
closeX.addEventListener('click', () => {
  sidePanel.classList.add('hidden');
  railToggle.style.display = 'flex';
});


document.querySelectorAll('.side-link').forEach(a=>{
  a.addEventListener('click', async (e)=>{
    e.preventDefault();
    const action = a.dataset.action;
    sidePanel.classList.add('hidden');
    railToggle.style.display = 'flex';
    await handleAction(action);
  });
});


function take20(arr){
  if(!arr) return [];
  const out = Array.isArray(arr) ? arr.slice(0,20) : [];
  return out;
}

document.addEventListener('DOMContentLoaded', async ()=>{
  await showInitialMeals();
});

async function showInitialMeals(){
  resultsTitle.textContent = 'meals';
  mealsGrid.innerHTML = '';
  loadNote.textContent = 'loading...';
  try{
    let res = await fetch(`${API}/search.php?s=`);
    let data = await res.json();
    if (!data.meals){
      res = await fetch(`${API}/search.php?f=a`);
      data = await res.json();
    }
    displayMeals(take20(data.meals || []));
    loadNote.textContent = '20 max';
  }catch(err){
    console.error(err);
    loadNote.textContent = 'error.';
  }
}

// handle actions
async function handleAction(action){
  clearPanel();
  if(action === 'search') renderSearch();
  else if(action === 'categories') await renderCategories();
  else if(action === 'area') await renderAreas();
  else if(action === 'ingredients') await renderIngredients();
  else if(action === 'contact') renderContactForm();
}

// clear injection panel
function clearPanel(){
  panel.innerHTML = '';
  resultsTitle.textContent = '';
  mealsGrid.innerHTML = '';
  loadNote.textContent = '';
}

// ========== Search ==============
function renderSearch(){
  panel.innerHTML = `
    <div class="card p-3 form-card">
      <h6 class="mb-2">Search Meals</h6>
      <div class="row g-2">
        <div class="col-12">
          <input id="search-name" class="form-control" placeholder="Search by meal name (مثال: Arrabiata)">
        </div>
        <div class="col-12">
          <input id="search-letter" maxlength="1" class="form-control" placeholder="Search by first letter (اكتب حرف واحد)">
        </div>
      </div>
    </div>
  `;
  document.getElementById('search-name').addEventListener('input', debounce(async (e)=>{
    const q = e.target.value.trim();
    if(q.length === 0){
      mealsGrid.innerHTML = '';
      resultsTitle.textContent = '';
      loadNote.textContent = '';
      return;
    }
    resultsTitle.textContent = `search: "${q}"`;
    loadNote.textContent = 'loading...';
    try{
      const res = await fetch(`${API}/search.php?s=${encodeURIComponent(q)}`);
      const data = await res.json();
      displayMeals(take20(data.meals || []));
      loadNote.textContent = '20 max.';
    }catch(err){
      console.error(err);
      loadNote.textContent = ' error.';
    }
  }, 400));

  document.getElementById('search-letter').addEventListener('input', async (e)=>{
    const v = e.target.value.trim();
    if(v.length === 0) return;
    const letter = v[0];
    resultsTitle.textContent = ` letter: "${letter}"`;
    loadNote.textContent = 'loading...';
    try{
      const res = await fetch(`${API}/search.php?f=${encodeURIComponent(letter)}`);
      const data = await res.json();
      displayMeals(take20(data.meals || []));
      loadNote.textContent = '20 max.';
    }catch(err){
      console.error(err);
      loadNote.textContent = 'error .';
    }
  });
}


function debounce(fn, delay){
  let t;
  return (...args) => {
    clearTimeout(t);
    t = setTimeout(()=> fn(...args), delay);
  };
}

// ========== Categories ============
async function renderCategories(){
  panel.innerHTML = `<div class="card p-3 form-card"><h6>Categories</h6><div id="cats" class="list-group list-animate"></div></div>`;
  resultsTitle.textContent = 'catog';
  loadNote.textContent = 'loading...';
  try{
    const res = await fetch(`${API}/categories.php`);
    const data = await res.jsonحدث();
    const list = document.getElementById('cats');
    data.categories.forEach((c,i)=>{
      const item = document.createElement('button');
      item.className = 'list-group-item list-group-item-action text-end';
      item.textContent = c.strCategory;
      item.style.animationDelay = `${i*40}ms`;
      item.addEventListener('click', ()=> fetchMealsByFilter('c', c.strCategory));
      list.appendChild(item);
    });
    loadNote.textContent = '';
  }catch(err){
    console.error(err);
    loadNote.textContent = 'error in catog.';
  }
}

// ========== Areas ============
async function renderAreas(){
  panel.innerHTML = `<div class="card p-3 form-card"><h6>Areas</h6><div id="areas" class="list-group list-animate"></div></div>`;
  resultsTitle.textContent = 'location';
  loadNote.textContent = 'loading...';
  try{
    const res = await fetch(`${API}/list.php?a=list`);
    const data = await res.json();
    const list = document.getElementById('areas');
    data.meals.forEach((a,i)=>{
      const item = document.createElement('button');
      item.className = 'list-group-item list-group-item-action text-end';
      item.textContent = a.strArea;
      item.style.animationDelay = `${i*40}ms`;
      item.addEventListener('click', ()=> fetchMealsByFilter('a', a.strArea));
      list.appendChild(item);
    });
    loadNote.textContent = '';
  }catch(err){
    console.error(err);
    loadNote.textContent = 'error.';
  }
}

// ========== Ingredients ============
async function renderIngredients(){
  panel.innerHTML = `<div class="card p-3 form-card"><h6>Ingredients (Main)</h6><div id="ings" class="list-group list-animate"></div></div>`;
  resultsTitle.textContent = 'Ingredients';
  loadNote.textContent = 'loading...';
  try{
    const res = await fetch(`${API}/list.php?i=list`);
    const data = await res.json();
    const list = document.getElementById('ings');
    data.meals.forEach((ing,i)=>{
      const item = document.createElement('button');
      item.className = 'list-group-item list-group-item-action text-end';
      item.textContent = ing.strIngredient;
      item.style.animationDelay = `${i*30}ms`;
      item.addEventListener('click', ()=> fetchMealsByFilter('i', ing.strIngredient));
      list.appendChild(item);
    });
    loadNote.textContent = '';
  }catch(err){
    console.error(err);
    loadNote.textContent = 'error in meal.';
  }
}


async function fetchMealsByFilter(type, value){
  resultsTitle.textContent = `Showing: ${value}`;
  loadNote.textContent = 'loading...';
  try{
    const res = await fetch(`${API}/filter.php?${type}=${encodeURIComponent(value)}`);
    const data = await res.json();
    displayMeals(take20(data.meals || []));
    loadNote.textContent = '20 max.';
  }catch(err){
    console.error(err);
    loadNote.textContent = 'error.';
  }
}

// =========== Display meals ============
function displayMeals(meals){
  mealsGrid.innerHTML = '';
  if(!meals || meals.length === 0){
    mealsGrid.innerHTML = `<div class="col-12"><div class="alert alert-warning">لا توجد نتائج.</div></div>`;
    return;
  }
  meals.forEach(m=>{
    const col = document.createElement('div');
    col.className = 'meal-card';
    col.innerHTML = `
      <img src="${m.strMealThumb}" alt="${escapeHtml(m.strMeal)}">
      <div class="meta">
        <h6>${escapeHtml(m.strMeal)}</h6>
        <p>${m.strCategory ? escapeHtml(m.strCategory) : ''} ${m.strArea ? ' • '+escapeHtml(m.strArea) : ''}</p>
      </div>
    `;
    col.addEventListener('click', ()=> showMealDetails(m.idMeal));
    mealsGrid.appendChild(col);
  });
}


function escapeHtml(str){
  if(!str) return '';
  return String(str).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;').replace(/'/g,'&#39;');
}

// ============ Meal details ============
async function showMealDetails(id){
  try{
    const res = await fetch(`${API}/lookup.php?i=${id}`);
    const data = await res.json();
    const meal = data.meals && data.meals[0];
    if(!meal) return;
    // ingredients
    const ingList = [];
    for(let i=1;i<=20;i++){
      const ing = meal['strIngredient'+i];
      const measure = meal['strMeasure'+i];
      if(ing && ing.trim()) ingList.push(`${ing}${measure ? ' - '+measure : ''}`);
    }
    const tags = meal.strTags ? meal.strTags.split(',').join(' • ') : '';
    const youtubeEmbed = meal.strYoutube ? `<a target="_blank" href="${meal.strYoutube}">YouTube Link</a>` : 'N/A';

    const html = `
      <div class="container-fluid">
        <div class="row g-3">
          <div class="col-md-5">
            <img src="${meal.strMealThumb}" class="img-fluid rounded" alt="${escapeHtml(meal.strMeal)}">
            <p class="mt-2"><strong>Category:</strong> ${meal.strCategory || 'N/A'}</p>
            <p><strong>Area:</strong> ${meal.strArea || 'N/A'}</p>
            <p><strong>Tags:</strong> ${tags || 'N/A'}</p>
            <p><strong>Source:</strong> ${meal.strSource ? `<a href="${meal.strSource}" target="_blank">Source</a>` : 'N/A'}</p>
            <p><strong>YouTube:</strong> ${youtubeEmbed}</p>
          </div>
          <div class="col-md-7">
            <h4>${escapeHtml(meal.strMeal)}</h4>
            <h6>Instructions</h6>
            <p style="white-space:pre-line;">${escapeHtml(meal.strInstructions || '')}</p>
            <h6>Ingredients</h6>
            <ul>${ingList.map(i=>`<li>${escapeHtml(i)}</li>`).join('')}</ul>
          </div>
        </div>
      </div>
    `;
    document.getElementById('meal-modal-body').innerHTML = html;
    document.getElementById('mealModalLabel').textContent = meal.strMeal;
    const modal = new bootstrap.Modal(document.getElementById('mealModal'));
    modal.show();
  }catch(err){
    console.error(err);
  }
}


function renderContactForm(){
  panel.innerHTML = `
    <div class="card p-3 form-card">
      <h6>Contact / Sign Up</h6>
      <form id="contactForm" novalidate>
        <div class="mb-2">
          <input id="name" class="form-control" placeholder="Name">
          <div class="invalid-feedback">Name must be 3-20 chars letters only.</div>
        </div>
        <div class="mb-2">
          <input id="email" class="form-control" placeholder="Email">
          <div class="invalid-feedback">Enter a valid email.</div>
        </div>
        <div class="mb-2">
          <input id="phone" class="form-control" placeholder="Phone (eg. +201234567890)">
          <div class="invalid-feedback">Enter valid phone.</div>
        </div>
        <div class="mb-2">
          <input id="age" class="form-control" placeholder="Age">
          <div class="invalid-feedback">Age must be between 10 and 120.</div>
        </div>
        <div class="mb-2">
          <input id="password" type="password" class="form-control" placeholder="Password">
          <div class="invalid-feedback">Password 6-12 chars with letters+numbers.</div>
        </div>
        <div class="mb-2">
          <input id="repassword" type="password" class="form-control" placeholder="Confirm Password">
          <div class="invalid-feedback">Passwords must match.</div>
        </div>
        <button id="submitBtn" class="btn btn-success" disabled>Submit</button>
      </form>
    </div>
  `;
  const form = document.getElementById('contactForm');
  const submitBtn = document.getElementById('submitBtn');

  const validators = {
    name: v => /^[A-Za-z\u0600-\u06FF ]{3,20}$/.test(v),
    email: v => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v),
    phone: v => /^\+?\d{8,15}$/.test(v),
    age: v => /^\d+$/.test(v) && +v >=10 && +v<=120,
    password: v => /^(?=.*[A-Za-z])(?=.*\d)[A-Za-z\d]{6,12}$/.test(v),
    repassword: (v, all) => v === all.password.value
  };

  const ids = ['name','email','phone','age','password','repassword'];
  const allEls = {};
  ids.forEach(id => allEls[id] = document.getElementById(id));

  ids.forEach(id=>{
    const el = allEls[id];
    el.addEventListener('input', ()=>{
      const isValid = validators[id](el.value, allEls);
      el.classList.toggle('is-invalid', !isValid);
      el.classList.toggle('is-valid', isValid);
      
      const allGood = ids.every(k => validators[k](allEls[k].value, allEls));
      submitBtn.disabled = !allGood;
    });
  });

  form.addEventListener('submit', (e)=>{
    e.preventDefault();
    alert('Form submitted (demo).');
    form.reset();
    submitBtn.disabled = true;
    ids.forEach(id => allEls[id].classList.remove('is-valid'));
  });
}


function showContactForm(){
  clearPanel();
  renderContactForm();
}


function loadSampleByLetters(letters = ['a','b','c','d','e','f']){
 
}

