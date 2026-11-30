const recipes = [
 {id:'rice', name:'Chicken Fried Rice', meals:['Lunch','Dinner'], time:25, ingredients:['Chicken','Rice','Eggs','Vegetables'], description:'A simple and delicious meal using ingredients you already have at home!', servings:2, items:['2 cups cooked rice','1 cup cooked chicken','2 eggs','1 cup mixed vegetables','2 tablespoons soy sauce','1 tablespoon cooking oil'], steps:['Heat oil in a large frying pan.','Scramble the eggs and set them aside.','Add chicken and vegetables to the pan.','Add cooked rice and soy sauce.','Mix everything together.','Add the scrambled eggs back into the pan.','Cook for 3 more minutes and serve!']},
 {id:'eggs', name:'Scrambled Eggs', meals:['Breakfast'], time:10, ingredients:['Eggs','Butter','Salt'], description:'Quick and easy scrambled eggs.', servings:1, items:['2 eggs','1 tablespoon butter','Salt to taste'], steps:['Beat the eggs in a bowl.','Melt butter in a pan over medium-low heat.','Add eggs and stir gently until set.','Season with salt and serve.']},
 {id:'pasta', name:'Chicken Pasta', meals:['Lunch','Dinner'], time:30, ingredients:['Chicken','Pasta','Tomatoes'], description:'A simple chicken and tomato pasta.', servings:2, items:['200 g pasta','1 cup cooked chicken','1 cup chopped tomatoes','1 tablespoon cooking oil'], steps:['Cook pasta according to package directions.','Heat oil and cook tomatoes until soft.','Add cooked chicken and heat thoroughly.','Toss with drained pasta and serve.']}
];
const read = key => {try{return JSON.parse(localStorage.getItem(key)) || [];}catch{return [];}};
const save = (key,value) => localStorage.setItem(key,JSON.stringify(value));
const norm = s => s.trim().toLowerCase();
const el = id => document.getElementById(id);
if(el('ingredient-list')) {
 const list=el('ingredient-list'); const selected=read('pantry');
 function addIngredient(name,checked=true){const label=document.createElement('label');const input=document.createElement('input');input.type='checkbox';input.value=name;input.checked=checked;label.append(input,document.createTextNode(' '+name));list.append(label);}
 list.querySelectorAll('input').forEach(input=>{input.value=input.parentElement.textContent.trim();input.checked=selected.some(s=>norm(s)===norm(input.value));});
 selected.forEach(name=>{if(!Array.from(list.querySelectorAll('input')).some(i=>norm(i.value)===norm(name)))addIngredient(name);});
 function addCustom(){const name=el('custom-ingredient').value.trim();if(!name)return;const existing=Array.from(list.querySelectorAll('input')).find(i=>norm(i.value)===norm(name));if(existing)existing.checked=true;else addIngredient(name);el('custom-ingredient').value='';}
 el('add-ingredient').addEventListener('click',addCustom);
 el('custom-ingredient').addEventListener('keydown',e=>{if(e.key==='Enter'){e.preventDefault();addCustom();}});
 el('find-recipes').addEventListener('click',()=>{addCustom();save('pantry',Array.from(list.querySelectorAll('input:checked')).map(i=>i.value));});
}
if(el('recipe-list')) {
 const pantry=read('pantry').map(norm);const match=r=>r.ingredients.filter(i=>pantry.includes(norm(i))).length;
 function render(){const category=el('category').value;const favorites=read('favorites');const filtered=recipes.filter(r=>(category==='All Recipes'||r.meals.includes(category))&&(!el('favorites-only').checked||favorites.includes(r.id))).sort((a,b)=>match(b)/b.ingredients.length-match(a)/a.ingredients.length);const list=el('recipe-list');list.replaceChildren();if(!filtered.length){list.textContent='No recipes match this filter.';return;}filtered.forEach(r=>{const card=document.createElement('div');card.className='recipe-card';const h=document.createElement('h3');h.textContent=r.name;const time=document.createElement('p');time.textContent='Cooking Time: '+r.time+' minutes';const ingredients=document.createElement('p');ingredients.textContent=r.ingredients.join(', ');const score=document.createElement('p');score.textContent=pantry.length?`${match(r)} of ${r.ingredients.length} listed ingredients available`: 'Select pantry ingredients for recommendations.';const a=document.createElement('a');a.className='button';a.href='details.html?id='+r.id;a.textContent='View Recipe';card.append(h,time,ingredients,score,a);list.append(card);});}
 el('category').addEventListener('change',render);el('favorites-only').addEventListener('change',render);render();
}
if(el('recipe-title')) {
 const r=recipes.find(r=>r.id===new URLSearchParams(location.search).get('id'))||recipes[0];el('recipe-title').textContent=r.name;el('recipe-description').textContent=r.description;el('recipe-time').textContent=r.time+' minutes';el('recipe-servings').textContent=r.servings;
 function fill(id,items){const list=el(id);list.replaceChildren();items.forEach(item=>{const li=document.createElement('li');li.textContent=item;list.append(li);});}fill('detail-ingredients',r.items);fill('detail-steps',r.steps);
 const button=el('favorite-button');function update(){const active=read('favorites').includes(r.id);button.textContent=active?'Remove from Favorites':'Save to Favorites';button.setAttribute('aria-pressed',String(active));}button.addEventListener('click',()=>{const favorites=read('favorites');save('favorites',favorites.includes(r.id)?favorites.filter(id=>id!==r.id):[...favorites,r.id]);update();});update();
}
