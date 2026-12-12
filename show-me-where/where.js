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
  { t: 'How bees make honey', s: ['Honeybees visit flowers to drink a sweet liquid called nectar.', 'They carry the nectar back to the hive in a special stomach.', 'Inside the hive, the bees put the nectar into wax cells.', 'They fan their wings over the cells to dry the nectar out.', 'Slowly, the thin nectar turns into thick honey.'],
    lit: { q: 'Where do bees put the nectar in the hive?', a: 'Into wax cells', w: ['Into flowers', 'Into the ground'], p: [2] },
    inf: { q: 'Why do bees fan their wings over the cells?', a: 'To help nectar become honey', w: ['To keep warm', 'To fly away'], p: [3, 4], clue: 'Fanning dries the nectar. Then the nectar turns into thick honey. So fanning helps make honey.' } },
  { t: 'Penguin dads', s: ['Emperor penguins live in Antarctica, one of the coldest places on Earth.', 'The mother lays one egg and then goes to sea to eat.', 'The father holds the egg on his feet under a warm fold of skin.', 'He does not eat for about two months while he waits.', 'When the mother comes back, the chick has hatched.'],
    lit: { q: 'Where does the father keep the egg?', a: 'On his feet', w: ['In a nest', 'In the sea'], p: [2] },
    inf: { q: 'Why does the father hold the egg on his feet?', a: 'To keep the egg off the cold ice', w: ['Because he is hungry', 'To hide it from the mother'], p: [0, 2], clue: 'Antarctica is very cold. His feet and warm skin keep the egg warm and off the ice.' } },
  { t: 'The first library card', s: ['Today Ana was old enough to get her own library card.', 'She wrote her name on the line in her best letters.', 'The librarian stamped the card and handed it to her.', 'Ana held it with both hands all the way to the shelves.', 'She checked out five books, the most she was allowed.'],
    lit: { q: 'How many books did Ana check out?', a: 'Five', w: ['One', 'Ten'], p: [4] },
    inf: { q: 'How did Ana feel about her card?', a: 'Proud', w: ['Bored', 'Angry'], p: [1, 3], clue: 'She wrote her best letters and held the card carefully with both hands. People do that with things they are proud of.' } },
  { t: 'Why leaves change color', s: ['Leaves are green because of something called chlorophyll.', 'Chlorophyll helps a tree make food from sunlight.', 'In fall, the days get shorter and colder.', 'The tree stops making chlorophyll, and the green fades away.', 'Then the yellow and orange colors that were hiding can be seen.'],
    lit: { q: 'What makes leaves green?', a: 'Chlorophyll', w: ['Rain', 'Orange paint'], p: [0] },
    inf: { q: 'Why do leaves turn yellow in fall?', a: 'The green fades and shows hidden colors', w: ['The leaves get wet', 'Animals paint them'], p: [3, 4], clue: 'The green goes away. The yellow was there all along, hiding under the green.' } },
  { t: 'The spelling bee', s: ['Kai had practiced his spelling words every night for two weeks.', 'On the stage, his hands were shaking.', 'The judge said, "Please spell planet."', 'Kai closed his eyes and spelled it slowly and correctly.', 'He walked back to his seat with a big smile.'],
    lit: { q: 'What word did Kai spell?', a: 'Planet', w: ['Practice', 'Stage'], p: [2] },
    inf: { q: 'How did Kai feel on the stage at first?', a: 'Nervous', w: ['Sleepy', 'Silly'], p: [1, 3], clue: 'His hands were shaking, and he closed his eyes to focus. Shaking hands often mean someone is nervous.' } },
  { t: 'Recycling cans', s: ['An aluminum can can be recycled again and again.', 'At a recycling plant, cans are cleaned and melted down.', 'The melted metal is pressed into thin sheets.', 'The sheets are made into new cans.', 'A recycled can can be back on a store shelf in about two months.'],
    lit: { q: 'What happens to cans after they are cleaned?', a: 'They are melted down', w: ['They are buried', 'They are painted'], p: [1] },
    inf: { q: 'Why is recycling cans useful?', a: 'Old cans become new cans', w: ['Cans taste better', 'It makes more trash'], p: [0, 3], clue: 'Cans can be recycled again and again, and they are made into new cans. Nothing is wasted.' } },
  { t: 'The broken vase', s: ['Mila was throwing a ball inside, even though she knew the rule.', 'The ball hit Mom’s blue vase, and it fell and cracked.', 'Mila stared at the pieces and her face got hot.', 'When Mom came in, Mila said, "I did it. I am sorry."', 'Mom hugged her and they cleaned up together.'],
    lit: { q: 'What did the ball hit?', a: 'A blue vase', w: ['A window', 'The TV'], p: [1] },
    inf: { q: 'How did Mila feel after the vase broke?', a: 'Sorry', w: ['Happy', 'Brave'], p: [2, 3], clue: 'Her face got hot, and she said "I am sorry." She knew she broke the rule.' } },
  { t: 'Desert plants', s: ['Deserts get very little rain.', 'A cactus can store water inside its thick stem.', 'Its sharp spines keep thirsty animals from biting it.', 'Many cactus roots spread out wide, just under the ground.', 'When rain does fall, the roots soak it up fast.'],
    lit: { q: 'Where does a cactus store water?', a: 'In its thick stem', w: ['In its spines', 'In the sky'], p: [1] },
    inf: { q: 'Why are cactus roots wide and close to the top of the ground?', a: 'To catch rain quickly', w: ['To hold up the spines', 'To scare animals'], p: [3, 4], clue: 'The roots are just under the ground, and they soak up rain fast. Rain is rare, so catching it fast matters.' } },
  { t: 'Sharing the swing', s: ['There was only one swing left at the park.', 'Theo got to it first and started to swing.', 'He saw a little boy standing nearby, watching.', 'Theo counted ten more swings and then hopped off.', '"Your turn," he said, and held the swing still.'],
    lit: { q: 'How many more swings did Theo count?', a: 'Ten', w: ['Two', 'Twenty'], p: [3] },
    inf: { q: 'What kind of person is Theo?', a: 'Kind', w: ['Mean', 'Lazy'], p: [2, 4], clue: 'He noticed the boy waiting and gave him a turn. Giving others a turn is kind.' } },
  { t: 'The Moon’s light', s: ['The Moon looks bright at night, but it does not make its own light.', 'Sunlight shines on the Moon.', 'The Moon’s surface bounces that light toward Earth.', 'As the Moon moves around Earth, we see different amounts of its sunny side.', 'That is why the Moon seems to change shape.'],
    lit: { q: 'Does the Moon make its own light?', a: 'No', w: ['Yes', 'Only in summer'], p: [0] },
    inf: { q: 'Why does the Moon seem to change shape?', a: 'We see different parts of its sunny side', w: ['It breaks into pieces', 'Clouds cut it'], p: [3, 4], clue: 'The Moon moves, so we see more or less of its lit side. That makes it look like it changes shape.' } },
  { t: 'Making pancakes', s: ['On Sunday, Dad and Zoe made pancakes.', 'Zoe cracked two eggs into the bowl.', 'She forgot to stir the flour well, so the batter was lumpy.', 'The first pancake came out flat and hard.', 'Zoe stirred the batter again, and the next ones were fluffy.'],
    lit: { q: 'How many eggs did Zoe crack?', a: 'Two', w: ['One', 'Six'], p: [1] },
    inf: { q: 'Why was the first pancake hard?', a: 'The batter was not stirred well', w: ['The pan was cold', 'Dad dropped it'], p: [2, 4], clue: 'The batter was lumpy because she did not stir it. After she stirred it, the pancakes were good.' } },
  { t: 'Animal helpers', s: ['Some dogs are trained to help people who cannot see.', 'These guide dogs learn to stop at curbs and steps.', 'They lead their owners around holes and poles.', 'When a guide dog wears its harness, it is working.', 'People should not pet a guide dog that is working.'],
    lit: { q: 'What do guide dogs stop at?', a: 'Curbs and steps', w: ['Every tree', 'Food stores'], p: [1] },
    inf: { q: 'Why should people not pet a working guide dog?', a: 'It needs to pay attention to its job', w: ['It bites', 'It is sleeping'], p: [3, 4], clue: 'The harness means it is working. Petting could distract it from keeping its owner safe.' } },
  { t: 'The kite', s: ['Grandma gave Eli a red kite for his birthday.', 'On the first try, the kite crashed into the grass.', 'Eli ran faster and let the string out slowly.', 'The wind caught the kite, and it rose high over the trees.', 'Eli shouted, "Grandma, look!"'],
    lit: { q: 'What color was the kite?', a: 'Red', w: ['Blue', 'Green'], p: [0] },
    inf: { q: 'How did Eli feel when the kite flew?', a: 'Excited', w: ['Sad', 'Tired'], p: [3, 4], clue: 'The kite rose high, and he shouted for Grandma to look. Shouting "look!" shows excitement.' } },
  { t: 'Sleep', s: ['Kids need about nine to twelve hours of sleep each night.', 'While you sleep, your brain sorts what you learned that day.', 'Your body also grows and heals during sleep.', 'Without enough sleep, it is harder to pay attention.', 'Screens at bedtime can make it harder to fall asleep.'],
    lit: { q: 'How many hours of sleep do kids need?', a: 'About nine to twelve', w: ['About two', 'About twenty'], p: [0] },
    inf: { q: 'Why is sleep important for school?', a: 'It helps you learn and pay attention', w: ['It makes you taller at school', 'It is a school rule'], p: [1, 3], clue: 'Sleep helps your brain sort what you learned, and without it, paying attention is harder.' } },
  { t: 'The puppy', s: ['Jada’s family brought home a puppy named Biscuit.', 'Biscuit chewed one of Jada’s shoes on the first day.', 'Jada put her shoes in the closet and gave Biscuit a chew toy.', 'After that, Biscuit chewed only the toy.', 'Jada patted him and said, "Good choice."'],
    lit: { q: 'What is the puppy’s name?', a: 'Biscuit', w: ['Jada', 'Cookie'], p: [0] },
    inf: { q: 'How did Jada solve the problem?', a: 'She gave Biscuit something else to chew', w: ['She sent Biscuit away', 'She bought new shoes'], p: [2, 3], clue: 'She hid the shoes and gave a chew toy. Then Biscuit only chewed the toy.' } },
  { t: 'Volcanoes', s: ['Deep under the ground, it is hot enough to melt rock.', 'Melted rock under the ground is called magma.', 'Sometimes magma pushes up through a crack in the Earth.', 'When it comes out, it is called lava.', 'Over many years, cooled lava can build a mountain.'],
    lit: { q: 'What is melted rock under the ground called?', a: 'Magma', w: ['Lava', 'Sand'], p: [1] },
    inf: { q: 'How can a volcano become a mountain?', a: 'Lava cools and piles up over time', w: ['People build it', 'Snow piles up'], p: [3, 4], clue: 'Lava comes out and cools. Over many years, the cooled lava builds up into a mountain.' } },
  { t: 'The class play', s: ['Noah wanted to be the king in the class play.', 'The teacher picked Noah to be a tree instead.', 'Noah looked at the floor and did not say anything.', 'Later, his friend said trees get to stand on stage the whole time.', 'Noah stood up straight and practiced holding his branches high.'],
    lit: { q: 'What part did Noah get?', a: 'A tree', w: ['The king', 'A dog'], p: [1] },
    inf: { q: 'How did Noah feel at the end?', a: 'Better about his part', w: ['Still upset', 'Angry at his friend'], p: [3, 4], clue: 'His friend said something good about being a tree. Then he stood up straight and practiced. His feelings changed.' } },
  { t: 'Hummingbirds', s: ['Hummingbirds are some of the smallest birds in the world.', 'Their wings can beat more than fifty times each second.', 'Flying this way uses a lot of energy.', 'So hummingbirds must eat many times every hour.', 'They drink nectar from flowers with their long beaks.'],
    lit: { q: 'How do hummingbirds drink nectar?', a: 'With their long beaks', w: ['With their feet', 'With their wings'], p: [4] },
    inf: { q: 'Why do hummingbirds eat so often?', a: 'Their fast wings use lots of energy', w: ['They are bored', 'Flowers are big'], p: [1, 3], clue: 'Their wings beat very fast, which uses energy. So they must eat many times an hour.' } },
  { t: 'Snow day', s: ['Isla looked out the window and saw deep white snow.', 'The radio said school was closed for the day.', 'She pulled on her boots, hat and two pairs of mittens.', 'She and her brother built a snowman taller than the mailbox.', 'They came in with red cheeks and cups of cocoa.'],
    lit: { q: 'What did they build?', a: 'A snowman', w: ['A fort', 'A sled'], p: [3] },
    inf: { q: 'Why did Isla wear two pairs of mittens?', a: 'It was very cold', w: ['She lost one pair', 'They were new'], p: [0, 4], clue: 'There was deep snow, and they came back with red cheeks. It was cold, so she kept her hands warm.' } },
  { t: 'Saving water', s: ['People use clean water every day for drinking, cooking and washing.', 'Some places do not get much rain.', 'Turning off the tap while you brush your teeth saves water.', 'Fixing a dripping faucet can save many gallons a week.', 'Small steps like these help make sure there is enough water for everyone.'],
    lit: { q: 'What can save water while you brush your teeth?', a: 'Turning off the tap', w: ['Brushing faster', 'Using hot water'], p: [2] },
    inf: { q: 'What is the main idea?', a: 'Small steps help save water', w: ['Rain is bad', 'Faucets are fun'], p: [3, 4], clue: 'The passage gives ways to save water, and the last sentence says small steps help. That is the big idea.' } },
];

let step = 1, round = [], idx = 0, p = null;
function shuffled(xs) { return xs.map((x) => [Math.random(), x]).sort((m, n) => m[0] - n[0]).map((x) => x[1]); }
function show(id) { for (const s of ['home', 'play', 'done']) $(s).hidden = s !== id; $('tohome').hidden = id === 'home'; }
function say(t) { $('say').textContent = t; }

// A deck: every passage is used once before any repeats (kept only while the page is open).
let deck = [];
function newRound() {
  round = [];
  while (round.length < 5) {
    if (!deck.length) deck = shuffled(PASSAGES.filter((x) => !round.includes(x)));
    round.push(deck.pop());
  }
  idx = 0;
}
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
