const grid = document.getElementById("grid");
const filters = document.getElementById("filters");
const searchInput = document.getElementById("search");
document.getElementById("year").textContent = new Date().getFullYear();

let all = [];
let activeCategory = "Tout";
let query = "";

function uniq(arr){ return [...new Set(arr)]; }
function normalize(s){
  return (s || "")
    .toLowerCase()
    .normalize("NFD").replace(/[\u0300-\u036f]/g, "");
}

function match(project){
  const q = normalize(query);
  const hay = normalize([
    project.title, project.desc, project.category,
    ...(project.tags || [])
  ].join(" "));
  const okText = q === "" || hay.includes(q);
  const okCat = activeCategory === "Tout" || project.category === activeCategory;
  return okText && okCat;
}

function buildFilters(categories){
  filters.innerHTML = "";
  ["Tout", ...categories].forEach(cat => {
    const b = document.createElement("button");
    b.className = "btn" + (cat === activeCategory ? " active" : "");
    b.textContent = cat;
    b.onclick = () => {
      activeCategory = cat;
      buildFilters(categories);
      render();
    };
    filters.appendChild(b);
  });
}

function card(project){
  const el = document.createElement("article");
  el.className = "card";

  const thumb = document.createElement("div");
  thumb.className = "thumb";
  thumb.innerHTML = project.thumb
    ? `<img src="${project.thumb}" alt="">`
    : `<span style="color:#6b7280;font-size:13px">Aperçu</span>`;

  const content = document.createElement("div");
  content.className = "content";

  const titleRow = document.createElement("div");
  titleRow.className = "titleRow";
  titleRow.innerHTML = `
    <h3 class="title">${project.title}</h3>
    <span class="meta">${project.date || ""}</span>
  `;

  const desc = document.createElement("p");
  desc.className = "desc";
  desc.textContent = project.desc || "";

  const tags = document.createElement("div");
  tags.className = "tags";
  (project.tags || []).slice(0, 6).forEach(t => {
    const s = document.createElement("span");
    s.className = "tag";
    s.textContent = t;
    tags.appendChild(s);
  });

  const actions = document.createElement("div");
  actions.className = "actions";

  if (project.type === "pdf") {
    actions.innerHTML = `
      <a class="link primary" href="${project.pdf}" target="_blank" rel="noopener">Lire le PDF</a>
      <a class="link" href="${project.pdf}" download>Télécharger</a>
    `;
  } else {
    actions.innerHTML = `
      <a class="link primary" href="${project.url}" target="_blank" rel="noopener">Voir le site</a>
      <a class="link" href="${project.url}" target="_blank" rel="noopener">Ouvrir</a>
    `;
  }

  content.appendChild(titleRow);
  if ((project.desc || "").trim() !== "") content.appendChild(desc);
  content.appendChild(tags);

  el.appendChild(thumb);
  el.appendChild(content);
  el.appendChild(actions);
  return el;
}

function render(){
  grid.innerHTML = "";
  const items = all.filter(match);
  items.forEach(p => grid.appendChild(card(p)));
}

async function init(){
  const res = await fetch("assets/data/projects.json");
  all = await res.json();

  const cats = uniq(all.map(p => p.category)).sort((a,b)=>a.localeCompare(b,"fr"));
  buildFilters(cats);

  searchInput.addEventListener("input", (e) => {
    query = e.target.value;
    render();
  });

  render();
}
init();
