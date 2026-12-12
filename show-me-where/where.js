// Show me where. Everything stays in this page: no storage, no network, no sound, no timers.
'use strict';
const $ = (id) => document.getElementById(id);

// Each passage: lit = a literal question (one proof sentence); inf = an inference question (two proof sentences).
const PASSAGES = [
  { t: 'The lost mitten', s: ['Maya walked home from school in the snow.', 'At the door, she saw that one hand was bare and red.', 'She ran back down the sidewalk, looking at the ground.', 'Near the bus stop, a blue mitten lay in the snow.', 'Maya smiled and pulled it on.'],
    lit: { q: 'Where did Maya find the mitten?', a: 'Near the bus stop', w: ['At the door', 'In her backpack'], p: [3] },
    inf: { q: 'How did Maya feel at the end?', a: 'Glad', w: ['Angry', 'Bored'], p: [3, 4], clue: 'She found the mitten, and she smiled. People smile when they feel glad.' } },
  { t: 'Rain day', s: ['Leo had planned to play soccer on Saturday.', 'When he woke up, rain was pounding on the window.', 'The park field was covered in puddles.', 'Leo sighed and sat down by the window.', 'He did not want to do anything at all.'],
    lit: { q: 'What did Leo plan to do on Saturday?', a: 'Play soccer', w: ['Read a book', 'Go swimming'], p: [0] },
    inf: { q: 'How did Leo feel?', a: 'Disappointed', w: ['Excited', 'Scared'], p: [3, 4], clue: 'His plan could not happen. He sighed and did not want to do anything. That is how disappointed feels.' } },
  { t: 'The new tank', s: ['Ms. Diaz brought a fish tank to class.', 'Inside were three orange fish and one striped snail.', 'The class named the snail Speedy.', 'Speedy took all morning to cross the glass.', 'The children laughed every time they checked on him.'],
    lit: { q: 'How many fish were in the tank?', a: 'Three', w: ['One', 'Four'], p: [1] },
    inf: { q: 'Why was the name Speedy funny?', a: 'Because the snail was very slow', w: ['Because the snail was fast', 'Because the snail was orange'], p: [2, 3], clue: 'Speedy means fast. But the snail took all morning to move. The name is the opposite of the snail.' } },
  { t: 'Bread for the ducks', s: ['Grandpa and Sam went to the pond with a bag of oats.', 'Grandpa said bread is not good for ducks.', 'Sam tossed the oats onto the water.', 'Six ducks paddled over quickly.', 'Soon the bag was empty and the ducks swam away.'],
    lit: { q: 'What did Sam feed the ducks?', a: 'Oats', w: ['Bread', 'Corn'], p: [2] },
    inf: { q: 'Why did the ducks swim away?', a: 'The food was gone', w: ['They were scared of Sam', 'It started to rain'], p: [3, 4], clue: 'The ducks came for the oats. When the bag was empty, there was no more food, so they left.' } },
  { t: 'The science fair', s: ['Ava built a small car that ran on a balloon.', 'At the fair, she let the air out and the car zoomed across the table.', 'Then it hit a cup and stopped.', 'Ava taped the balloon tighter and tried again.', 'This time the car rolled all the way to the end.'],
    lit: { q: 'What made Ava’s car move?', a: 'A balloon', w: ['A battery', 'A string'], p: [0] },
    inf: { q: 'What kind of person is Ava?', a: 'She keeps trying', w: ['She gives up fast', 'She does not like science'], p: [3, 4], clue: 'The car stopped, but Ava fixed it and tried again. Trying again after a problem shows she keeps trying.' } },
  { t: 'Night sounds', s: ['Ben was camping in a tent for the first time.', 'In the dark, he heard a scratching sound outside.', 'He pulled his sleeping bag up to his nose.', 'His dad shined a flashlight and found a small raccoon.', 'Ben let out a long breath and lay back down.'],
    lit: { q: 'What made the scratching sound?', a: 'A raccoon', w: ['The wind', 'His dad'], p: [3] },
    inf: { q: 'How did Ben feel when he heard the sound?', a: 'Worried', w: ['Happy', 'Sleepy'], p: [1, 2], clue: 'He heard a strange sound in the dark, and he hid in his sleeping bag. People hide when they feel worried.' } },
  { t: 'The garden', s: ['In April, Nora planted ten bean seeds.', 'She watered them every morning before school.', 'By June, the plants were taller than her.', 'Nora picked a full bowl of beans.', 'She shared them with her neighbor, Mr. Ito.'],
    lit: { q: 'When did Nora plant the seeds?', a: 'In April', w: ['In June', 'In winter'], p: [0] },
    inf: { q: 'Why did the plants grow so well?', a: 'Nora took care of them', w: ['Mr. Ito planted them', 'They grew by themselves'], p: [1, 2], clue: 'She watered them every day, and then they grew tall. Her care helped them grow.' } },
  { t: 'Library day', s: ['Every Friday, the class walked to the library.', 'Jay always went straight to the shelf of space books.', 'He had read every book about planets twice.', 'This week, the librarian handed him a new book about Mars.', 'Jay hugged it and found a quiet corner to read.'],
    lit: { q: 'What day did the class go to the library?', a: 'Friday', w: ['Monday', 'Saturday'], p: [0] },
    inf: { q: 'What does Jay like?', a: 'Learning about space', w: ['Books about animals', 'Playing outside'], p: [1, 2], clue: 'He always goes to the space books and has read the planet books twice. People read things again when they like them.' } },
  { t: 'The bake sale', s: ['The school needed money for new art paints.', 'Lily and her mom baked forty muffins.', 'At the sale, people bought them fast.', 'By lunch, only two muffins were left.', 'The art teacher thanked Lily with a big grin.'],
    lit: { q: 'How many muffins did Lily and her mom bake?', a: 'Forty', w: ['Two', 'Ten'], p: [1] },
    inf: { q: 'Why did the art teacher thank Lily?', a: 'Her muffins helped buy paints', w: ['Lily painted a picture', 'Lily ate the muffins'], p: [0, 2], clue: 'The sale was to get money for paints, and people bought the muffins. So Lily helped get the paints.' } },
  { t: 'First day', s: ['Omar was new at Pine Hill School.', 'He stood by the wall at recess and watched the others play.', 'A girl named Rosa walked over with a ball.', 'She asked if he wanted to play four square.', 'By the end of recess, Omar and Rosa were laughing together.'],
    lit: { q: 'What game did Rosa ask Omar to play?', a: 'Four square', w: ['Tag', 'Soccer'], p: [3] },
    inf: { q: 'How did Omar feel at the start of recess?', a: 'Alone', w: ['Silly', 'Proud'], p: [0, 1], clue: 'He was new and stood by himself, only watching. Being by yourself when others play can feel lonely.' } },
];

let step = 1, round = [], idx = 0, p = null;
function shuffled(xs) { return xs.map((x) => [Math.random(), x]).sort((m, n) => m[0] - n[0]).map((x) => x[1]); }
function show(id) { for (const s of ['home', 'play', 'done']) $(s).hidden = s !== id; $('tohome').hidden = id === 'home'; }
function say(t) { $('say').textContent = t; }

function newRound() { round = shuffled(PASSAGES).slice(0, 5); idx = 0; }
function drawPassage(pickable) {
  const box = $('passage'); box.innerHTML = ''; box.classList.toggle('pick', pickable);
  p.text.s.forEach((line, i) => {
    const b = document.createElement('button'); b.type = 'button'; b.textContent = line;
    if (p.found.includes(i)) b.classList.add('proof');
    else if (p.faded.includes(i)) b.classList.add('faded');
    if (p.glow && p.q.p.includes(i) && !p.found.includes(i)) b.classList.add('hint');
    b.addEventListener('click', () => tapSentence(i));
    box.appendChild(b);
  });
}
function startPassage() {
  const text = round[idx];
  p = { text, q: step >= 3 ? text.inf : text.lit, phase: 'a', found: [], faded: [], glow: false };
  $('progress').innerHTML = round.map((_, i) => `<span class="${i < idx ? 'on' : ''}"></span>`).join('');
  $('ptitle').textContent = text.t;
  $('next').hidden = true; $('help').hidden = step === 1;
  drawPassage(false);
  $('part').textContent = 'Part A';
  say(p.q.q);
  const box = $('choices'); box.innerHTML = '';
  for (const c of shuffled([p.q.a, ...p.q.w])) {
    const b = document.createElement('button'); b.type = 'button'; b.textContent = c;
    b.addEventListener('click', () => {
      if (c === p.q.a) partB();
      else b.classList.add('faded'); // a wrong choice just fades away; nothing is marked wrong
    });
    box.appendChild(b);
  }
}
function need() { return step === 4 ? 2 : 1; }
function partB() {
  p.phase = 'b'; $('choices').innerHTML = '';
  $('part').textContent = 'Part B';
  const n = need();
  say(`“${p.q.a}.” Which ${n === 2 ? 'two sentences show' : 'sentence shows'} it? Tap ${n === 2 ? 'two sentences' : 'it'}.`);
  p.glow = step === 1; drawPassage(true);
}
function tapSentence(i) {
  if (p.phase !== 'b' || p.found.includes(i)) return;
  if (!p.q.p.includes(i)) { p.faded.push(i); drawPassage(true); return; }
  p.found.push(i); drawPassage(true);
  if (p.found.length < need()) { say('Yes, that is one. Tap one more.'); return; }
  p.phase = 'done'; p.glow = false; drawPassage(false);
  $('part').textContent = '';
  say(`${p.q.a}. The passage shows it.`);
  $('help').hidden = true; $('next').hidden = false; $('next').focus();
}
function helpPress() {
  if (p.phase === 'a') {
    if (step >= 3) say(`${p.q.q} Clue: ${p.q.clue}`);
    else say(`${p.q.q} Read each sentence. The answer uses words from the story.`);
  } else if (p.phase === 'b') {
    p.glow = true; drawPassage(true);
    if (step >= 3) say(p.q.clue);
  }
}
function next() { idx += 1; if (idx >= round.length) show('done'); else startPassage(); }
function begin(s) { step = s; newRound(); show('play'); startPassage(); }

document.addEventListener('DOMContentLoaded', () => {
  document.querySelectorAll('[data-step]').forEach((b) => b.addEventListener('click', () => begin(Number(b.dataset.step))));
  $('next').addEventListener('click', next);
  $('help').addEventListener('click', helpPress);
  $('again').addEventListener('click', () => begin(step));
  $('home2').addEventListener('click', () => show('home'));
  $('tohome').addEventListener('click', () => show('home'));
});
