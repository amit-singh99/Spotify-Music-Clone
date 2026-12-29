// Songs are short note patterns played with the Web Audio API,
// so the project works without any mp3 files.
const playlists = [
  { name: "Late night", color: "#9d8df1", songs: [
    { title: "Slow Window", notes: [220, 262, 330, 262], length: 30 },
    { title: "Last Metro", notes: [196, 247, 294, 370], length: 24 },
  ]},
  { name: "Morning chai", color: "#ffb627", songs: [
    { title: "First Cup", notes: [330, 392, 440, 392], length: 28 },
    { title: "Open Balcony", notes: [294, 370, 440, 494], length: 32 },
  ]},
  { name: "Focus", color: "#5fd3bc", songs: [
    { title: "Deep Desk", notes: [262, 262, 330, 392], length: 40 },
    { title: "One More Tab", notes: [247, 294, 247, 330], length: 36 },
  ]},
];

const $ = (id) => document.getElementById(id);

let openList = playlists[0];
let queue = openList.songs;
let current = null;
let elapsed = 0;
let timer = null;
let audio;

function formatTime(seconds) {
  const s = Math.floor(seconds);
  return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, "0")}`;
}

function playNote(freq) {
  const osc = audio.createOscillator();
  const gain = audio.createGain();
  const level = $("volume").value * 0.2;
  osc.type = "triangle";
  osc.frequency.value = freq;
  gain.gain.setValueAtTime(level, audio.currentTime);
  gain.gain.linearRampToValueAtTime(0, audio.currentTime + 0.45);
  osc.connect(gain).connect(audio.destination);
  osc.start();
  osc.stop(audio.currentTime + 0.5);
}

function tick() {
  if (elapsed >= current.length) return step(1);
  playNote(current.notes[Math.round(elapsed * 2) % current.notes.length]);
  elapsed += 0.5;
  updateProgress();
}

function updateProgress() {
  $("seek").value = elapsed;
  $("elapsed").textContent = formatTime(elapsed);
}

function pause() {
  clearInterval(timer);
  timer = null;
  $("play").textContent = "Play";
}

function resume() {
  audio = audio || new AudioContext();
  audio.resume();
  clearInterval(timer);
  timer = setInterval(tick, 500);
  $("play").textContent = "Pause";
}

function load(song) {
  current = song;
  elapsed = 0;
  $("title").textContent = song.title;
  $("mood").textContent = playlists.find((p) => p.songs.includes(song)).name;
  $("seek").max = song.length;
  $("total").textContent = formatTime(song.length);
  updateProgress();
  renderTracks();
  resume();
}

function step(direction) {
  if (!current) return load(queue[0]);
  const i = queue.indexOf(current);
  load(queue[(i + direction + queue.length) % queue.length]);
}

function renderTracks() {
  const query = $("search").value.trim().toLowerCase();
  const songs = openList.songs.filter((s) => s.title.toLowerCase().includes(query));

  $("heading").textContent = openList.name;
  $("empty").hidden = songs.length > 0;
  $("trackList").replaceChildren(...songs.map((song) => {
    const li = document.createElement("li");
    const btn = document.createElement("button");
    btn.className = song === current ? "playing" : "";
    btn.innerHTML = `<span>${song.title}</span><span>${formatTime(song.length)}</span>`;
    btn.onclick = () => {
      queue = openList.songs;
      load(song);
    };
    li.append(btn);
    return li;
  }));
}

function openPlaylist(list) {
  openList = list;
  [...$("playlistNav").children].forEach((btn) =>
    btn.classList.toggle("active", btn.textContent === list.name));
  renderTracks();
}

playlists.forEach((list) => {
  const link = document.createElement("button");
  link.textContent = list.name;
  link.onclick = () => openPlaylist(list);
  $("playlistNav").append(link);

  const card = document.createElement("button");
  card.className = "card";
  card.style.background = list.color;
  card.textContent = list.name;
  card.onclick = () => openPlaylist(list);
  $("cards").append(card);
});

$("play").onclick = () => {
  if (!current) return load(queue[0]);
  timer ? pause() : resume();
};
$("prev").onclick = () => step(-1);
$("next").onclick = () => step(1);
$("search").oninput = renderTracks;
$("seek").oninput = (e) => {
  elapsed = Number(e.target.value);
  updateProgress();
};

openPlaylist(openList);
