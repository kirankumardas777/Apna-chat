const firebaseConfig = {
  apiKey: "AIzaSyDtyDD01h7r76tOU7oi-6cmBBGE-Zbt--0",
  authDomain: "apni-chat-80b80.firebaseapp.com",
  projectId: "apni-chat-80b80",
  storageBucket: "apni-chat-80b80.firebasestorage.app",
  messagingSenderId: "198149492668",
  appId: "1:198149492668:web:2067eca32718c605ba65b9",
  measurementId: "G-ZT2EWVTG80"
};
firebase.initializeApp(firebaseConfig);
const db = firebase.firestore();
let myUser=""; let chatWith=""; let wp=0; let walls=["#ECE5DD","#075E54","#1e1e2e","#FFE0B2"];

async function register(){ let u=document.getElementById("user").value.trim(), p=document.getElementById("pass").value.trim(); if(!u||!p) return alert("Username Password Dalo!"); await db.collection("users").doc(u).set({pass:p,bio:"Hey! Apni Chat use kar raha hu",online:true}); alert(u+" Ban Gaya! Ab LOGIN Dabao"); }
async function login(){ let u=document.getElementById("user").value.trim(), p=document.getElementById("pass").value.trim(); if(u==="kiran"&&p==="123456"){ await db.collection("users").doc(u).set({pass:p,bio:"Owner",online:true},{merge:true}); startApp(u); return; } let d=await db.collection("users").doc(u).get(); if(d.exists && d.data().pass===p){ await db.collection("users").doc(u).update({online:true}); startApp(u); } else document.getElementById("err").innerText="Galat! Pehle NEW ACCOUNT Dabao"; }
function startApp(u){ myUser=u; document.getElementById("loginBox").style.display="none"; document.getElementById("mainBox").style.display="block"; document.getElementById("myName").innerText=u; loadMsgs(); loadFriends(); loadRequests(); loadStatus(); }
async function logout(){ if(myUser) await db.collection("users").doc(myUser).update({online:false}).catch(()=>{}); location.reload(); }
function showTab(t){ document.getElementById("personalChat").style.display="none"; document.getElementById("tab-chat").style.display="block"; ["chat","friends","status"].forEach(x=>document.getElementById("tab-"+x).style.display=x===t?"block":"none"); }

// --- FRIEND REQUEST SYSTEM ---
async function sendRequest(){
  let to=document.getElementById("friendName").value.trim() || document.getElementById("searchUser").value.trim();
  if(!to) return alert("Username Likho!");
  if(to===myUser) return alert("Khud Ko Request Nahi Bhej Sakte!");
  await db.collection("requests").add({from:myUser, to:to, status:"pending", time:Date.now()});
  alert(to+" Ko Friend Request Bhej Di!");
  document.getElementById("friendName").value="";
}
async function searchFriend(){
  let q=document.getElementById("searchUser").value.trim(); if(!q) return;
  let d=await db.collection("users").doc(q).get();
  if(d.exists) document.getElementById("searchResult").innerHTML=`<div class="friendCard"><b>${q}</b> - ${d.data().bio||""}<br><button class="wa-btn" onclick="sendRequest()">📩 Friend Request Bhejo</button></div>`;
  else document.getElementById("searchResult").innerHTML=`<div class="friendCard">${q} Nahi Mila!</div>`;
}
function loadRequests(){
  db.collection("requests").where("to","==",myUser).where("status","==","pending").onSnapshot(s=>{
    let h=""; s.forEach(doc=>{ let x=doc.data(); h+=`<div class="friendCard"><b>${x.from}</b> Ne Request Bheji Hai<br><button class="wa-btn" onclick="acceptReq('${doc.id}','${x.from}')">✅ ACCEPT</button> <button onclick="rejectReq('${doc.id}')">❌ Reject</button></div>`});
    document.getElementById("requestsList").innerHTML=h||"Koi Request Nahi Hai";
  });
}
async function acceptReq(id, from){
  await db.collection("requests").doc(id).update({status:"accepted"});
  await db.collection("friends").add({user1:myUser, user2:from, time:Date.now()});
  alert(from+" Ab Tera Friend Hai!");
}
async function rejectReq(id){ await db.collection("requests").doc(id).update({status:"rejected"}); }
function loadFriends(){
  db.collection("friends").onSnapshot(async s=>{
    let h="", h2="";
    for(let doc of s.docs){ let x=doc.data(); let friend = x.user1===myUser?x.user2:(x.user2===myUser?x.user1:null); if(!friend) continue;
      let udoc=await db.collection("users").doc(friend).get(); let online=udoc.exists&&udoc.data().online;
      let card=`<div class="friendCard" onclick="openPersonal('${friend}')">${online?"🟢":"🔴"} <b>${friend}</b><br><small>Tap Karke Chat Kholo ➤</small></div>`;
      h+=card; h2+=card;
    }
    document.getElementById("friendsList").innerHTML=h||"Abhi Koi Friend Nahi";
    document.getElementById("friendsDashboard").innerHTML=h2||"Abhi Koi Friend Nahi - Pehle FRIENDS Tab Me Request Bhejo";
  });
}

// --- PERSONAL CHAT ---
function openPersonal(friend){
  chatWith=friend;
  document.getElementById("tab-chat").style.display="none";
  document.getElementById("personalChat").style.display="block";
  document.getElementById("chatWithName").innerText=friend;
  db.collection("users").doc(friend).get().then(d=>{ document.getElementById("chatWithStatus").innerText=d.exists&&d.data().online?"🟢 Online":"🔴 Offline"; });
  db.collection("personalMsgs").orderBy("time").onSnapshot(s=>{
    let h=""; s.forEach(doc=>{ let x=doc.data(); let isMine=x.from===myUser; let isChat=(x.from===myUser&&x.to===friend)||(x.from===friend&&x.to===myUser); if(!isChat) return; h+=`<div class="${isMine?"myMsg":"otherMsg"}"><b>${x.from}</b><br>${x.text}</div>`});
    document.getElementById("personalMsgs").innerHTML=h; document.getElementById("personalMsgs").scrollTop=99999;
  });
}
function backToChats(){ document.getElementById("personalChat").style.display="none"; document.getElementById("tab-chat").style.display="block"; }
async function sendPersonal(){ let t=document.getElementById("personalInput").value; if(!t||!chatWith) return; await db.collection("personalMsgs").add({from:myUser,to:chatWith,text:t,time:Date.now()}); document.getElementById("personalInput").value=""; }

// --- GROUP + STATUS + PROFILE ---
function sendMsg(){ let t=document.getElementById("msgInput").value; if(!t) return; db.collection("messages").add({user:myUser,text:t,time:Date.now()}); document.getElementById("msgInput").value=""; }
function loadMsgs(){ db.collection("messages").orderBy("time").onSnapshot(s=>{ let h=""; s.forEach(d=>{let x=d.data(); h+=`<div class="${x.user===myUser?"myMsg":"otherMsg"}"><b>${x.user}</b><br>${x.text}</div>`}); document.getElementById("msgs").innerHTML=h; document.getElementById("msgs").scrollTop=99999; }); }
async function addStatus(){ let t=document.getElementById("statusInput").value; let file=document.getElementById("statusFile").files[0]; let media="",mediaType=""; if(file){ media=await new Promise(r=>{let rd=new FileReader(); rd.onload=e=>r(e.target.result); rd.readAsDataURL(file)}); mediaType=file.type.startsWith("video")?"video":"image"; } if(!t&&!media) return alert("Text Ya Photo Dalo!"); await db.collection("status").add({user:myUser,text:t,media:media,mediaType:mediaType,likes:[],views:[],time:Date.now()}); document.getElementById("statusInput").value=""; alert("Status Dal Gaya!"); }
function loadStatus(){ db.collection("status").orderBy("time","desc").onSnapshot(s=>{ let h=""; s.forEach(doc=>{ let x=doc.data(), id=doc.id; if(!x.views?.includes(myUser)) db.collection("status").doc(id).update({views:firebase.firestore.FieldValue.arrayUnion(myUser)}).catch(()=>{}); let mh=x.media?(x.mediaType==="video"?`<video controls src="${x.media}"></video>`:`<img src="${x.media}">`):""; h+=`<div class="statusCard"><b>${x.user} 📸</b> • 👁️ ${x.views?x.views.length:0}<br>${x.text||""}${mh}<br><button class="likeBtn" onclick="likeStatus('${id}')">❤️ (${x.likes?x.likes.length:0})</button><input id="cmt-${id}" placeholder="Comment..." style="width:60%"><button class="likeBtn" onclick="commentStatus('${id}','${x.user}')">💬</button></div>`}); document.getElementById("statusList").innerHTML=h; }); }
async function likeStatus(id){ await db.collection("status").doc(id).update({likes:firebase.firestore.FieldValue.arrayUnion(myUser)}); }
async function commentStatus(id, owner){ let c=document.getElementById("cmt-"+id).value; if(!c) return alert("Comment Likho!"); await db.collection("personalMsgs").add({from:myUser,to:owner,text:`💬 Tere Status Pe Comment: ${c}`,time:Date.now()}); alert("Comment "+owner+" Ko Personal Me Chala Gaya!"); }
function changeWallpaper(){ wp=(wp+1)%walls.length; document.getElementById("msgs").style.background=walls[wp]; }
function openProfile(){ document.getElementById("profilePopup").style.display="block"; }
function closeProfile(){ document.getElementById("profilePopup").style.display="none"; }
async function saveBio(){ let b=document.getElementById("bioInput").value; await db.collection("users").doc(myUser).update({bio:b}); document.getElementById("myBioShow").innerText="Bio: "+b; alert("Bio Save!"); }
