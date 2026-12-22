const test = require("node:test");
const assert = require("node:assert/strict");
const crypto = require("node:crypto");
const app = require("../server");
const User = require("../model");

// Only replace database calls. Express, bcrypt and JWT run normally.
function mockDatabase() {
  const users = [];
  const query = value => ({select:()=>value});
  User.create = async data=>{
    const user = {_id:crypto.randomBytes(12).toString("hex"),skillsOffered:[],skillsWanted:[],...data};
    users.push(user);
    return user;
  };
  User.findOne = async ({email})=>users.find(u=>u.email===email);
  User.findById = id=>query(users.find(u=>u._id===id));
  User.findByIdAndUpdate = (id,data)=>query(Object.assign(users.find(u=>u._id===id),data));
  User.find = ()=>query({lean:async()=>users});
}
process.env.JWT_SECRET = crypto.randomBytes(32).toString("hex");
mockDatabase();
test("register, login, restrict edits and match only opted-in peers",async t=>{
  const server = app.listen(0,"127.0.0.1");
  t.after(()=>server.close());
  await require("node:events").once(server,"listening");
  const root = "http://127.0.0.1:"+server.address().port+"/api/";
  async function request(path,body,token,status=200) {
    const headers = {"Content-Type":"application/json"};
    if (token) headers.Authorization="Bearer "+token;
    const res = await fetch(root+path,{method:body?"POST":"GET",headers,body:body?JSON.stringify(body):undefined});
    const data = await res.json();
    assert.equal(res.status,status);
    if (res.ok) assert.doesNotMatch(JSON.stringify(data),/"password"|"email"/);
    return data;
  }
  const alice = {name:"Alice",email:"alice@example.test",password:"example1"};
  const a = await request("auth/register",alice,null,201);
  const b = await request("auth/register",{...alice,name:"Bob",email:"bob@example.test"},null,201);
  await request("auth/login",{...alice,password:"wrong"},null,401);
  const {token} = await request("auth/login",alice);
  assert.equal((await request("auth/me",null,token)).name,"Alice");
  const edit = "skills/add-skills/";
  const first = {skillsOffered:["Git","git"],skillsWanted:["Docker"],discoverable:true};
  const second = {skillsOffered:["docker"],skillsWanted:["Git"],discoverable:true};
  await request(edit+a.user._id,first,null,401);
  await request(edit+a.user._id,first,b.token,403);
  await request(edit+a.user._id,{...first,skillsWanted:[{}]},token,400);
  await request(edit+a.user._id,first,token);
  const matches = ()=>request("skills/matches",null,token);
  assert.deepEqual(await matches(),[]);
  await request(edit+b.user._id,{...second,skillsWanted:["CSS"]},b.token);
  assert.deepEqual(await matches(),[]);
  await request(edit+b.user._id,second,b.token);
  assert.deepEqual(await matches(),[{name:"Bob",learn:["Docker"],teach:["git"]}]);
  await request(edit+b.user._id,{...second,discoverable:false},b.token);
  assert.deepEqual(await matches(),[]);
});
