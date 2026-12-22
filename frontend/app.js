"use strict";
const $ = id => document.getElementById(id);
const form = $("auth");
const lists = ["skillsOffered","skillsWanted"];
const person = (_id,name,skillsOffered,skillsWanted) => ({_id,name,skillsOffered,skillsWanted,discoverable:true});
const samples = [
  person("1","Mira",["Docker","Figma"],["Python","SQL"]),
  person("2","Kabir",["Figma","CSS"],["Git"]),
  person("3","Asha",["Linux","SQL"],["Python"]),
  person("4","Dev",["JavaScript","React"],["Git","CSS"])
];
let registering = false, demo = false, token = "", me, draft, generation = 0, lookup = 0;
function element(tag,text,style) {
  const node = document.createElement(tag);
  node.textContent = text;
  if (style) node.className = style;
  return node;
}
function switchTab(create) {
  registering = create;
  $("login").setAttribute("aria-pressed",String(!create));
  $("register").setAttribute("aria-pressed",String(create));
  $("nameRow").hidden = !create;
  form.elements.name.required = create;
  const pass = form.elements.password;
  pass.autocomplete = create ? "new-password" : "current-password";
  pass.minLength = create ? 8 : 1;
  pass.placeholder = create ? "At least 8 characters" : "Enter password";
  $("title").textContent = create ? "Join Skill Exchange" : "Welcome back";
  $("submit").textContent = create ? "Create account →" : "Sign in →";
  $("error").textContent = "";
}
$("login").onclick = () => switchTab(false);
$("register").onclick = () => switchTab(true);

async function api(path,data) {
  const headers = {"Content-Type":"application/json"};
  if (token) headers.Authorization = "Bearer " + token;
  const version = generation;
  const response = await fetch("/api/"+path,{method:data?"POST":"GET",headers,body:JSON.stringify(data)});
  const result = await response.json();
  if (!response.ok) {
    if (response.status === 401 && token && version === generation) {
      logout();
      $("error").textContent = "Session expired. Please sign in again.";
    }
    throw new Error(result.error || "Request failed.");
  }
  return result;
}
function problem(err) {
  return err instanceof TypeError || err instanceof SyntaxError ? "Cannot reach the API. Start the backend or use the demo." : err.message;
}
form.onsubmit = async event => {
  event.preventDefault();
  $("error").textContent = "";
  const buttons = document.querySelectorAll("#welcome button");
  buttons.forEach(b=>b.disabled=true);
  try {
    const result = await api(registering?"auth/register":"auth/login",Object.fromEntries(new FormData(form)));
    token = result.token;
    enter(result.user,false);
  } catch (err) {
    $("error").textContent = problem(err);
  } finally { buttons.forEach(b=>b.disabled=false); }
};
$("demo").onclick = () => enter(person("0","Alex",["Python","Git"],["Docker","Figma"]),true);
function enter(user,preview) {
  generation++;
  demo = preview;
  me = user;
  form.reset();
  $("welcome").hidden = true;
  $("dashboard").hidden = $("exit").hidden = false;
  $("exit").textContent = demo ? "Exit demo" : "Sign out";
  $("mode").textContent = demo ? "Demo · Changes reset on exit" : "My dashboard";
  $("greeting").textContent = "Hello, "+me.name;
  $("status").textContent = "";
  renderEditor();
  matches();
  window.scrollTo(0,0);
}
function logout() {
  generation++;
  lookup++;
  me = draft = null;
  token = "";
  demo = false;
  $("dashboard").hidden = $("exit").hidden = true;
  $("welcome").hidden = false;
  $("matches").replaceChildren();
  $("fields").replaceChildren();
  $("greeting").textContent = "";
  switchTab(false);
}
$("exit").onclick = logout;
function notice(message,ok=false) {
  $("status").className = ok ? "ok" : "";
  $("status").textContent = message;
}
function renderEditor() {
  draft = structuredClone(me);
  $("visible").checked = !!draft.discoverable;
  $("fields").replaceChildren();
  lists.forEach((key,i)=>{
    const label = element("label",i?"I want to learn":"I can teach");
    label.htmlFor = key;
    const line = element("div","","add");
    const input = element("input","");
    input.id = key;
    input.maxLength = 40;
    input.placeholder = i ? "e.g. Docker" : "e.g. Python";
    const plus = element("button","+","soft");
    plus.type = "button";
    plus.setAttribute("aria-label",i?"Add wanted skill":"Add offered skill");
    plus.onclick = ()=>addSkill(key);
    input.onkeydown = e=>{
      if (e.key === "Enter" && !e.isComposing) {e.preventDefault();addSkill(key);}
    };
    line.append(input,plus);
    $("fields").append(label,line);
    paintTags(key);
  });
}
function paintTags(key) {
  const container = element("div","",key===lists[1]?"tags wanted":"tags");
  for (const skill of draft[key]) {
    const remove = element("button",skill+" ×");
    remove.type = "button";
    remove.setAttribute("aria-label","Remove "+skill);
    remove.onclick = ()=>{
      draft[key] = draft[key].filter(s=>s!==skill);
      paintTags(key);
      notice("Save to update your matches.",true);
      $(key).focus();
    };
    container.append(remove);
  }
  container.id = key+"List";
  $(container.id)?.remove();
  $(key).parentNode.after(container);
}
function addSkill(key) {
  const input = $(key);
  const skill = input.value.trim();
  if (!skill) {input.focus();return true;}
  if (draft[key].length >= 12 || draft[key].some(s=>s.toLowerCase()===skill.toLowerCase())) {
    notice("Use up to 12 different skills in each list.");
    input.focus();
    return false;
  }
  draft[key].push(skill);
  input.value = "";
  paintTags(key);
  notice("Save to update your matches.",true);
  input.focus();
  return true;
}
$("editor").onsubmit = async event=>{
  event.preventDefault();
  if (!lists.every(key=>!$(key).value.trim() || addSkill(key))) return;
  const version = generation;
  const data = {skillsOffered:draft.skillsOffered,skillsWanted:draft.skillsWanted,discoverable:$("visible").checked};
  const controls = $("editor").querySelectorAll("button,input");
  controls.forEach(el=>el.disabled=true);
  try {
    const saved = demo ? {...me,...data} : await api("skills/add-skills/"+me._id,data);
    if (version !== generation) return;
    me = saved;
    renderEditor();
    notice(demo?"Updated for this demo.":"Changes saved.",true);
    matches();
  } catch (err) { if (version===generation) notice(problem(err)); }
  finally {controls.forEach(el=>el.disabled=false);}
};
$("refresh").onclick = matches;
async function matches() {
  const request = ++lookup;
  const box = $("matches");
  const message = text => box.replaceChildren(element("div",text,"empty"));
  $("count").textContent = "0";
  if (!me.discoverable) return message("To join matching, enable profile sharing and save your changes.");
  if (!me.skillsOffered.length || !me.skillsWanted.length) return message("Add at least one skill in each list and save your changes.");
  message("Looking for matches…");
  try {
    const found = demo ? rankMatches(me,samples) : await api("skills/matches");
    if (request !== lookup) return;
    box.replaceChildren();
    $("count").textContent = found.length;
    if (!found.length) return message("No mutual matches yet. Try another skill or check back when more people join.");
    for (const match of found) {
      const card = element("article","");
      card.append(element("h3",match.name));
      for (const key of ["learn","teach"]) {
        const tags = element("div","",key==="learn"?"tags wanted":"tags");
        match[key].forEach(s=>tags.append(element("span",s)));
        card.append(element("b",key==="learn"?"You learn":"You teach"),tags);
      }
      box.append(card);
    }
  } catch (err) {if (request===lookup) message(problem(err));}
}

// Opening index.html directly is useful for a quick, offline walkthrough.
if (location.protocol === "file:") {
  document.querySelector(".tabs").hidden = true;
  form.hidden = true;
  $("title").textContent = "Try Skill Exchange";
  $("demo").after(element("small","For real accounts, start the server and visit http://127.0.0.1:5000/"));
}
