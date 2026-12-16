// Who lives here? Habitats (with a flat SVG scene, viewBox 0 0 400 160) and animals.
// Each animal: emoji, name, plural, habitat id, one kid-level adaptation fact (checked for accuracy).
// To add an animal: pick the ONE habitat it is best known for, and write a fact that is true of that animal.
(function () {
  const sky = (c) => `<rect width="400" height="160" fill="${c}"/>`;
  window.HABITATS = [
    { id: "ocean", name: "Ocean", the: "the ocean", set: "water",
      svg: sky("#bfe3ff") + `<circle cx="340" cy="34" r="18" fill="#ffd34d"/><rect y="50" width="400" height="110" fill="#2f7fc1"/>` +
        `<path d="M0 62 q25 -10 50 0 t50 0 t50 0 t50 0 t50 0 t50 0 t50 0 t50 0 v8 H0z" fill="#5aa9e6"/>` +
        `<path d="M0 140 q60 -18 120 -4 t140 -2 t140 -6 V160 H0z" fill="#e8d39a"/>` +
        `<path d="M60 140 v-30 M68 140 v-22 M300 136 v-34 M310 136 v-24" stroke="#2e8b6f" stroke-width="6" stroke-linecap="round"/>` },
    { id: "desert", name: "Desert", the: "the desert", set: "hot",
      svg: sky("#ffe6b8") + `<circle cx="330" cy="40" r="24" fill="#ffb627"/><path d="M0 110 q100 -40 200 -10 t200 -20 V160 H0z" fill="#e8b96a"/>` +
        `<path d="M0 130 q120 -20 240 0 t160 -6 V160 H0z" fill="#d9a04e"/>` +
        `<path d="M80 130 v-50 a10 10 0 0 1 20 0 v50z M80 104 h-12 v-16 a6 6 0 0 1 12 0z M100 98 h12 v-14 a6 6 0 0 0 -12 0z" fill="#3f8a4a"/>` +
        `<path d="M300 126 v-34 a8 8 0 0 1 16 0 v34z" fill="#3f8a4a"/>` },
    { id: "forest", name: "Forest", the: "the forest", set: "cold",
      svg: sky("#d6ecf7") + `<rect y="120" width="400" height="40" fill="#6b9a4b"/>` +
        [30, 110, 200, 290, 370].map((x, i) => `<rect x="${x - 6}" y="${80 + (i % 2) * 6}" width="12" height="44" fill="#7a5230"/>` +
          (i % 2 ? `<path d="M${x - 34} ${92} L${x} ${24} L${x + 34} ${92}z" fill="#2e6b3f"/>` : `<circle cx="${x}" cy="62" r="32" fill="#4f8f3a"/>`)).join("") +
        `<path d="M150 140 q20 -4 40 0 M240 146 q20 -4 40 0" stroke="#b8752e" stroke-width="5" fill="none"/>` },
    { id: "polar", name: "Polar lands", the: "the icy polar lands", set: "cold",
      svg: sky("#e6f1fb") + `<path d="M0 90 l60 -40 l40 26 l50 -36 l70 50 V160 H0z" fill="#ffffff"/>` +
        `<rect y="110" width="400" height="50" fill="#3d7bb8"/><path d="M0 104 h170 l-10 14 H0z M230 108 h120 l-6 10 h-110z" fill="#f4f9ff" stroke="#bcd3ea" stroke-width="2"/>` +
        `<path d="M300 104 l30 -24 l24 24z" fill="#ffffff" stroke="#bcd3ea" stroke-width="2"/>` },
    { id: "grassland", name: "Grassland", the: "the grassland", set: "hot",
      svg: sky("#cfe9ff") + `<circle cx="190" cy="38" r="20" fill="#ffc83d"/><path d="M0 100 q200 -24 400 0 V160 H0z" fill="#d8c25a"/>` +
        `<path d="M0 122 q200 -14 400 0 V160 H0z" fill="#c4a93f"/>` +
        `<rect x="296" y="62" width="8" height="40" fill="#7a5230"/><path d="M256 66 q44 -26 88 0z" fill="#5d8a35"/>` +
        Array.from({ length: 16 }, (_, i) => `<path d="M${12 + i * 25} 150 l4 -14 l4 14" stroke="#8a7a28" stroke-width="3" fill="none"/>`).join("") },
    { id: "rainforest", name: "Rainforest", the: "the rainforest", set: "hot",
      svg: sky("#a9d8b8") + `<rect width="400" height="160" fill="#2f6b3c"/>` +
        [20, 90, 170, 250, 330, 390].map((x, i) => `<rect x="${x - 7}" y="20" width="14" height="140" fill="#5b3a22"/><ellipse cx="${x}" cy="${18 + (i % 2) * 10}" rx="46" ry="26" fill="${i % 2 ? "#1f5a2f" : "#3d8a45"}"/>`).join("") +
        `<path d="M40 40 q10 50 0 100 M210 30 q-12 50 4 110 M300 44 q8 40 -4 96" stroke="#7fbf5a" stroke-width="4" fill="none"/>` +
        `<path d="M0 140 q50 -20 100 0 t100 0 t100 0 t100 0 V160 H0z" fill="#245a2c"/>` },
    { id: "pond", name: "Pond and wetland", the: "the pond", set: "water",
      svg: sky("#d9f0ff") + `<rect y="70" width="400" height="90" fill="#7fb35a"/><ellipse cx="200" cy="118" rx="160" ry="34" fill="#4f9ccf"/>` +
        `<ellipse cx="150" cy="112" rx="18" ry="6" fill="#3f8a4a"/><ellipse cx="250" cy="124" rx="16" ry="5" fill="#3f8a4a"/>` +
        `<path d="M30 120 v-46 M40 122 v-38 M360 118 v-44 M370 120 v-36" stroke="#5a7a2a" stroke-width="4"/>` +
        `<rect x="26" y="66" width="8" height="18" rx="4" fill="#7a4a1e"/><rect x="356" y="68" width="8" height="18" rx="4" fill="#7a4a1e"/>` }
  ];

  // [emoji, name, plural, habitat, fact]
  const A = [
    ["🦈", "shark", "Sharks", "ocean", "It breathes with gills that take oxygen out of the water."],
    ["🐙", "octopus", "Octopuses", "ocean", "It can change color to hide on the sea floor."],
    ["🐋", "whale", "Whales", "ocean", "It breathes air through a blowhole on top of its head, so it only has to come up a little to breathe."],
    ["🐬", "dolphin", "Dolphins", "ocean", "Its smooth, sleek body and strong tail help it swim fast."],
    ["🐢", "sea turtle", "Sea turtles", "ocean", "Its flippers work like paddles for swimming far across the sea."],
    ["🦀", "crab", "Crabs", "ocean", "A hard shell protects its body from waves and hungry animals."],
    ["🐡", "pufferfish", "Pufferfish", "ocean", "It can puff up into a big, spiky ball that is hard for other fish to eat."],
    ["🐫", "camel", "Camels", "desert", "It stores fat in its hump and can go days without water."],
    ["🦂", "scorpion", "Scorpions", "desert", "It hides under rocks during the hot day and hunts at night when it is cooler."],
    ["🐍", "rattlesnake", "Rattlesnakes", "desert", "It can sense the warmth of animals nearby, so it can hunt in the dark, cool night."],
    ["🦊", "fennec fox", "Fennec foxes", "desert", "Its huge ears let extra heat leave its body, which helps it stay cool."],
    ["🦎", "Gila monster", "Gila monsters", "desert", "It stores fat in its thick tail, so it can go a long time without eating."],
    ["🐦", "cactus wren", "Cactus wrens", "desert", "It builds its nest in spiny cactus, where the sharp spines help keep it safe."],
    ["🦌", "deer", "Deer", "forest", "Its brown coat blends in with tree trunks and fallen leaves."],
    ["🦉", "owl", "Owls", "forest", "Its soft feathers let it fly almost silently to catch food at night."],
    ["🐿️", "squirrel", "Squirrels", "forest", "It buries nuts and seeds in the fall to dig up and eat in winter."],
    ["🐻", "black bear", "Black bears", "forest", "It eats lots of food in the fall, then sleeps most of the winter in a den."],
    ["🦝", "raccoon", "Raccoons", "forest", "Its nimble front paws can grab, open and feel for food."],
    ["🐻‍❄️", "polar bear", "Polar bears", "polar", "Thick fur and a layer of fat keep it warm in the freezing cold."],
    ["🐧", "emperor penguin", "Emperor penguins", "polar", "Tightly packed feathers and fat keep it warm, and it huddles with other penguins."],
    ["🦭", "seal", "Seals", "polar", "A thick layer of blubber keeps it warm in icy water."],
    ["🐇", "arctic hare", "Arctic hares", "polar", "Its thick white fur keeps it warm and blends in with the snow."],
    ["🦁", "lion", "Lions", "grassland", "Its tan fur blends in with dry grass while it sneaks up on its food."],
    ["🦓", "zebra", "Zebras", "grassland", "It lives in a big herd, so many eyes and ears watch for danger."],
    ["🦒", "giraffe", "Giraffes", "grassland", "Its long neck reaches leaves high up in the few tall trees."],
    ["🐘", "elephant", "Elephants", "grassland", "It flaps its big ears to help cool off under the hot sun."],
    ["🦬", "bison", "Bison", "grassland", "Its thick, shaggy coat keeps it warm in snowy prairie winters."],
    ["🦏", "rhinoceros", "Rhinoceroses", "grassland", "It rolls in mud, which protects its skin from the sun and from bugs."],
    ["🦜", "macaw", "Macaws", "rainforest", "Its strong, curved beak cracks open hard nuts and seeds."],
    ["🐒", "spider monkey", "Spider monkeys", "rainforest", "Its long tail can grab branches like an extra hand."],
    ["🦥", "sloth", "Sloths", "rainforest", "It hangs from branches with long, curved claws and moves slowly to save energy."],
    ["🦧", "orangutan", "Orangutans", "rainforest", "Its very long arms help it climb and swing through the treetops."],
    ["🦍", "gorilla", "Gorillas", "rainforest", "It eats the leaves, stems and fruit that grow in the rainforest all year."],
    ["🐸", "frog", "Frogs", "pond", "It can breathe through its wet skin, and it lays its eggs in water."],
    ["🦆", "duck", "Ducks", "pond", "Webbed feet paddle like oars, and oily feathers keep it dry."],
    ["🦫", "beaver", "Beavers", "pond", "Its webbed back feet and flat tail help it swim, and its strong teeth cut wood to build its lodge."],
    ["🐊", "alligator", "Alligators", "pond", "Its eyes and nose are on top of its head, so it can see and breathe while hiding in the water."],
    ["🦢", "swan", "Swans", "pond", "Its long neck reaches down to eat plants under the water."]
  ];
  window.ANIMALS = A.map(([emoji, name, plural, habitat, fact]) => ({ emoji, name, plural, habitat, fact }));
})();
