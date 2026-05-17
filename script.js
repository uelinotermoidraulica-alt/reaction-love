const state = {
  page: "vicini",
  profile: JSON.parse(localStorage.getItem("mr_profile") || "{}"),
  game: Array(9).fill(""),
  turn: "X"
};

const view = document.getElementById("view");

function render(page = state.page){
  state.page = page;
  document.querySelectorAll(".nav").forEach(b=>b.classList.toggle("active", b.dataset.page === page));
  view.innerHTML = document.getElementById(`tpl-${page}`).innerHTML;

  if(page === "vicini") setupVicini();
  if(page === "profilo") setupProfilo();
  if(page === "tris") setupTris();
}

document.querySelectorAll(".nav").forEach(btn=>{
  btn.addEventListener("click",()=>render(btn.dataset.page));
});

function setupVicini(){
  document.querySelector(".go-profile")?.addEventListener("click",()=>render("profilo"));
  document.getElementById("gpsBtn")?.addEventListener("click",()=>{
    const status = document.getElementById("gpsStatus");
    if(!navigator.geolocation){
      status.textContent = "GPS non disponibile su questo dispositivo.";
      return;
    }
    status.textContent = "Richiesta posizione in corso...";
    navigator.geolocation.getCurrentPosition(pos=>{
      localStorage.setItem("mr_location", JSON.stringify({
        lat: pos.coords.latitude, lng: pos.coords.longitude, time: Date.now()
      }));
      status.textContent = "Posizione aggiornata. Visibilità attiva entro 300 metri.";
      fakeNearby();
    }, err=>{
      status.textContent = "Permesso GPS negato o non disponibile.";
    }, {enableHighAccuracy:true, timeout:10000});
  });
  fakeNearby();
}

function fakeNearby(){
  const list = document.getElementById("nearbyList");
  if(!list) return;
  const loc = localStorage.getItem("mr_location");
  list.innerHTML = loc ? `
    <div class="person"><div class="avatar">🙂</div><div><b>Profilo vicino</b><br><small>entro 300 metri</small></div></div>
  ` : "";
}

function setupProfilo(){
  const p = state.profile;
  const name = document.getElementById("nameInput");
  const age = document.getElementById("ageInput");
  const bio = document.getElementById("bioInput");
  const interests = document.getElementById("interestsInput");
  const preview = document.getElementById("photoPreview");
  name.value = p.name || "";
  age.value = p.age || "";
  bio.value = p.bio || "";
  interests.value = p.interests || "";
  if(p.photo) preview.innerHTML = `<img src="${p.photo}" alt="Foto profilo">`;

  document.getElementById("photoInput").addEventListener("change", e=>{
    const file = e.target.files[0];
    if(!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      state.profile.photo = reader.result;
      preview.innerHTML = `<img src="${reader.result}" alt="Foto profilo">`;
    };
    reader.readAsDataURL(file);
  });

  document.getElementById("saveProfile").addEventListener("click",()=>{
    state.profile = {
      ...state.profile,
      name: name.value.trim(),
      age: age.value.trim(),
      bio: bio.value.trim(),
      interests: interests.value.trim()
    };
    localStorage.setItem("mr_profile", JSON.stringify(state.profile));
    document.getElementById("profileStatus").textContent = "Profilo salvato.";
  });
}

function setupTris(){
  const board = document.getElementById("board");
  const status = document.getElementById("gameStatus");
  const wins = [[0,1,2],[3,4,5],[6,7,8],[0,3,6],[1,4,7],[2,5,8],[0,4,8],[2,4,6]];
  function draw(){
    board.innerHTML = "";
    state.game.forEach((v,i)=>{
      const b = document.createElement("button");
      b.className = "cell";
      b.textContent = v;
      b.onclick = () => {
        if(state.game[i] || check()) return;
        state.game[i] = state.turn;
        state.turn = state.turn === "X" ? "O" : "X";
        draw();
      };
      board.appendChild(b);
    });
    const winner = check();
    status.textContent = winner ? `Ha vinto ${winner}. Chi perde deve presentarsi 😄` : `Turno ${state.turn}`;
  }
  function check(){
    for(const [a,b,c] of wins){
      if(state.game[a] && state.game[a] === state.game[b] && state.game[a] === state.game[c]) return state.game[a];
    }
    return state.game.every(Boolean) ? "pareggio" : "";
  }
  document.getElementById("resetGame").onclick = ()=>{
    state.game = Array(9).fill("");
    state.turn = "X";
    draw();
  };
  draw();
}

document.getElementById("loginBtn").addEventListener("click",()=>{
  alert("Per il login reale bisogna inserire la configurazione Firebase in firebase-config.js");
});

render();
