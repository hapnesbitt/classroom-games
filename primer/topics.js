// Primer: what each page says and what you can do on it. Every fact is checked against the sources in SOURCES.md.
// Page "do" types (primer.js): tap (tap the picture to step through it), count, choose, order, sort, explore, slider,
// sound and find. A step's "say" is shown under the picture and read aloud when "Read to me" is on.
window.PRIMER = [
  {
    id: "space", name: "Space", color: "#2f3f8f", cover: "coverSpace",
    pages: [
      { title: "The Sun", art: "sun",
        facts: ["The Sun is a star.", "It is the closest star to Earth.", "It gives us light and keeps us warm."],
        do: { type: "tap", prompt: "Tap the Sun.", steps: [
          "The Sun shines! Never look right at it. It can hurt your eyes.",
          "Light from the Sun takes about 8 minutes to get to Earth."] } },
      { title: "Day and night", art: "earthSpin",
        facts: ["Earth spins around and around.", "It spins one time every day.", "When your side of Earth faces the Sun, it is day. When it faces away, it is night."],
        do: { type: "slider", prompt: "Slide to spin the Earth.", label: "Spin the Earth", min: 0, max: 360, value: 0, hook: "spin" } },
      { title: "The Moon", art: "moon",
        facts: ["The Moon goes around the Earth.", "The Moon has no light of its own. Sunlight bounces off it.", "So it seems to change shape from night to night."],
        do: { type: "tap", prompt: "Tap the Moon to see its shapes.", steps: [
          "New moon. We can hardly see it.", "Crescent moon. A thin slice.", "Half moon.",
          "Gibbous moon. It is almost full.", "Full moon. A big, round circle!"] } },
      { title: "The planets", art: "planets",
        facts: ["Eight planets go around the Sun.", "Earth is our home planet.", "Jupiter is the biggest planet."],
        do: { type: "choose", prompt: "Which planet is the biggest?", options: [
          { art: "iMars", label: "Mars", say: "That is Mars. It is small and red." },
          { art: "iJupiter", label: "Jupiter", right: true, say: "Yes! Jupiter is the biggest. More than 1,000 Earths could fit inside it." },
          { art: "iEarth", label: "Earth", say: "That is Earth, our home." }] },
        link: { href: "../planet-line-up/", label: "Play Planet line-up" } },
      { title: "Astronauts", art: "rocket",
        facts: ["Astronauts are people who travel to space.", "They ride in a rocket.", "In space, they float!"],
        do: { type: "tap", prompt: "Tap to count down.", steps: ["3", "2", "1", "Liftoff!", "The astronaut floats in space."] } }
    ],
    more: [{ href: "../planet-line-up/", label: "Planet line-up" }, { href: "../timeline-line-up/", label: "Timeline line-up (space exploration)" }]
  },
  {
    id: "animals", name: "Animals", color: "#3d8a4c", cover: "coverAnimals",
    pages: [
      { title: "Animal sounds", art: null,
        facts: ["Animals make sounds to talk to each other.", "What sound does each one make?"],
        do: { type: "sound", prompt: "Tap an animal.", animals: [
          { art: "iCow", label: "Cow", sound: "Moo!", say: "A cow says moo." },
          { art: "iDuck", label: "Duck", sound: "Quack!", say: "A duck says quack." },
          { art: "iSheep", label: "Sheep", sound: "Baa!", say: "A sheep says baa." },
          { art: "iDog", label: "Dog", sound: "Woof!", say: "A dog says woof." },
          { art: "iCat", label: "Cat", sound: "Meow!", say: "A cat says meow." },
          { art: "iOwl", label: "Owl", sound: "Hoo, hoo!", say: "An owl says hoo, hoo." }] } },
      { title: "Spiders", art: "spider",
        facts: ["A spider has eight legs.", "An insect, like an ant, has six legs.", "So a spider is not an insect!"],
        do: { type: "count", prompt: "Tap each leg to count.", noun: "legs", done: "8 legs! A spider has eight legs." } },
      { title: "Baby animals", art: null,
        facts: ["Baby animals have their own names.", "A baby dog is a puppy. A baby cat is a kitten.", "A baby cow is a calf. A baby chicken is a chick."],
        do: { type: "sort", prompt: "Help each baby find its grown-up. Tap a baby, then tap its grown-up.",
          bins: [{ id: "dog", art: "iDog", label: "Dog" }, { id: "cat", art: "iCat", label: "Cat" }, { id: "cow", art: "iCow", label: "Cow" }, { id: "hen", art: "iHen", label: "Hen" }],
          items: [
            { art: "iPuppy", label: "Puppy", bin: "dog", say: "A puppy grows up to be a dog." },
            { art: "iKitten", label: "Kitten", bin: "cat", say: "A kitten grows up to be a cat." },
            { art: "iCalf", label: "Calf", bin: "cow", say: "A calf grows up to be a cow." },
            { art: "iChick", label: "Chick", bin: "hen", say: "A chick grows up to be a chicken." }] } },
      { title: "Tall and small", art: null,
        facts: ["A giraffe is the tallest animal on land.", "It uses its long neck to eat leaves high up in trees."],
        do: { type: "order", prompt: "Tap the animals from the shortest to the tallest.", first: "shortest", last: "tallest", items: [
          { art: "iMouse", label: "Mouse" }, { art: "iCat", label: "Cat" }, { art: "iHorse", label: "Horse" }, { art: "iGiraffe", label: "Giraffe" }],
          done: "Mouse, cat, horse, giraffe. The giraffe is the tallest!" } },
      { title: "Hide and seek", art: "hide",
        facts: ["Some animals have colors that match their home.", "This helps them hide.", "It is called camouflage."],
        do: { type: "find", prompt: "Find 3 hidden animals.", button: "Show me one", done: "You found them all! Their colors help them hide.",
          found: ["You found the frog!", "You found the moth!", "You found the owl!"] } }
    ],
    more: [{ href: "../concept-pairs/", label: "Concept pairs (big and small, more and less)" }, { href: "../trace-letters/", label: "Trace a letter" }]
  },
  {
    id: "dinosaurs", name: "Dinosaurs", color: "#b8661f", cover: "coverDinos",
    pages: [
      { title: "Dinosaur eggs", art: "egg",
        facts: ["Dinosaurs lived a very, very long time ago.", "Baby dinosaurs hatched from eggs.", "Birds come from dinosaurs!"],
        do: { type: "tap", prompt: "Tap the egg.", steps: ["Crack!", "Crack, crack!", "Hello, baby dinosaur!"] } },
      { title: "T. rex", art: "trex",
        facts: ["Tyrannosaurus rex ate meat.", "It had big, sharp teeth, as long as bananas.", "It was about as long as a school bus."],
        do: { type: "tap", prompt: "Tap to stand next to T. rex.", steps: [
          "That small one is you, next to T. rex!",
          "T. rex was about 40 feet long. That is about 10 kids lying down in a row."] } },
      { title: "Plants or meat?", art: null,
        facts: ["Many dinosaurs ate only plants.", "Some dinosaurs ate meat.", "Triceratops ate plants. T. rex ate meat."],
        do: { type: "sort", prompt: "What did each dinosaur eat? Tap a dinosaur, then tap its food.",
          bins: [{ id: "plants", art: "iLeaf", label: "Ate plants" }, { id: "meat", art: "iMeat", label: "Ate meat" }],
          items: [
            { art: "iTrex", label: "T. rex", bin: "meat", say: "T. rex ate meat." },
            { art: "iTrike", label: "Triceratops", bin: "plants", say: "Triceratops ate plants." },
            { art: "iStego", label: "Stegosaurus", bin: "plants", say: "Stegosaurus ate plants." },
            { art: "iRaptor", label: "Velociraptor", bin: "meat", say: "Velociraptor ate meat. It was about as big as a turkey." },
            { art: "iBrachio", label: "Brachiosaurus", bin: "plants", say: "Brachiosaurus ate plants from the tops of trees." }] } },
      { title: "Long necks", art: "brachio",
        facts: ["Brachiosaurus had a very long neck.", "It could reach leaves at the tops of tall trees.", "It was taller than a house!"],
        do: { type: "tap", prompt: "Tap to help it eat.", steps: ["Stretch up high. Munch, munch!", "Back down again."], loop: 1 } },
      { title: "Fossils", art: "dig",
        facts: ["We know about dinosaurs from fossils.", "Fossils are old bones and footprints, turned to stone.", "Scientists dig them up very carefully."],
        do: { type: "find", prompt: "Tap the sand to dig.", button: "Dig a little", done: "You dug up a dinosaur skeleton!", found: [] } }
    ],
    more: [{ href: "../trace-letters/", label: "Trace a letter (D is for dinosaur)" }, { href: "../timeline-line-up/", label: "Timeline line-up" }]
  },
  {
    id: "ocean", name: "Ocean", color: "#1d6f99", cover: "coverOcean",
    pages: [
      { title: "Our ocean planet", art: "ocean10",
        facts: ["Most of Earth is covered by ocean.", "If Earth were 10 squares, about 7 would be ocean."],
        do: { type: "count", prompt: "Tap each square.", noun: "squares", plain: true, done: "7 blue ocean squares and 3 green land squares." } },
      { title: "The blue whale", art: null,
        facts: ["The blue whale is the biggest animal that has ever lived.", "It is even bigger than the biggest dinosaurs.", "It can be as long as two school buses."],
        do: { type: "order", prompt: "Tap from the smallest to the biggest.", first: "smallest", last: "biggest", items: [
          { art: "iClownfish", label: "Clownfish" }, { art: "iTurtle", label: "Sea turtle" }, { art: "iDolphin", label: "Dolphin" }, { art: "iWhale", label: "Blue whale" }],
          done: "Clownfish, sea turtle, dolphin, blue whale. The blue whale is the biggest!" } },
      { title: "Whales breathe air", art: "whale",
        facts: ["A whale is not a fish.", "It breathes air, like you do.", "It breathes through a blowhole on top of its head."],
        do: { type: "tap", prompt: "Tap the whale.", steps: ["Whoosh! The whale comes up and breathes out.", "Now it dives down again."], loop: 1 } },
      { title: "The octopus", art: "octopus",
        facts: ["An octopus has eight arms.", "It can change its color to hide.", "It has three hearts!"],
        do: { type: "tap", prompt: "Tap the octopus.", steps: ["Now it is red.", "Now it is sandy, like the sea floor. Can you still see it?", "Now it is orange again."], loop: 1 } },
      { title: "Fish or not?", art: null,
        facts: ["Fish breathe underwater with gills.", "A shark is a fish. A seahorse is a fish too!", "Dolphins and whales are not fish. They breathe air."],
        do: { type: "sort", prompt: "Is it a fish? Tap an animal, then tap Fish or Not a fish.",
          bins: [{ id: "fish", art: "iClownfish", label: "Fish" }, { id: "not", art: "iNot", label: "Not a fish" }],
          items: [
            { art: "iShark", label: "Shark", bin: "fish", say: "A shark is a fish. It breathes with gills." },
            { art: "iSeahorse", label: "Seahorse", bin: "fish", say: "A seahorse is a fish!" },
            { art: "iDolphin", label: "Dolphin", bin: "not", say: "A dolphin is not a fish. It breathes air." },
            { art: "iOctopus", label: "Octopus", bin: "not", say: "An octopus is not a fish. It has no bones at all." },
            { art: "iWhale", label: "Whale", bin: "not", say: "A whale is not a fish. It breathes air." }] } }
    ],
    more: [{ href: "../concept-pairs/", label: "Concept pairs" }, { href: "../trace-letters/", label: "Trace a letter" }]
  },
  {
    id: "weather", name: "Weather", color: "#2f86c4", cover: "coverWeather",
    pages: [
      { title: "Where rain comes from", art: "rain",
        facts: ["The Sun warms water in lakes and the sea.", "The water rises into the air and makes clouds.", "When the drops in a cloud get big and heavy, they fall as rain."],
        do: { type: "tap", prompt: "Tap to see how rain is made.", steps: ["The Sun warms the water.", "Water rises up into the air.", "It makes a cloud.", "Drip, drop! Rain falls."] } },
      { title: "Rainbows", art: "rainbow",
        facts: ["You see a rainbow when sunlight shines through raindrops.", "To see one, stand with the Sun behind you.", "Red is always on the outside."],
        do: { type: "order", prompt: "Tap the colors in order, from the top.", first: "top", last: "bottom", keep: true, items: [
          { swatch: "#e0403a", label: "Red" }, { swatch: "#f08a24", label: "Orange" }, { swatch: "#f5cf2e", label: "Yellow" },
          { swatch: "#4caf50", label: "Green" }, { swatch: "#3b7fd9", label: "Blue" }, { swatch: "#7b4bc4", label: "Purple" }],
          done: "Red, orange, yellow, green, blue, purple. A rainbow!" } },
      { title: "Ice, water and steam", art: "thermo",
        facts: ["Water can be ice, water, or steam.", "When water gets very cold, it freezes into ice.", "When it gets very hot, it boils and turns into steam."],
        do: { type: "slider", prompt: "Slide to make it colder or hotter.", label: "Temperature", min: 0, max: 100, value: 45, hook: "water" } },
      { title: "Snowflakes", art: "snow",
        facts: ["Snowflakes are made of ice.", "Most snowflakes have six sides or six points.", "Each one grows in its own way, so they all look a little different."],
        do: { type: "tap", prompt: "Tap to make a snowflake.", hook: "snow", steps: ["A new snowflake! Count its points: six."], loop: 1 } },
      { title: "Dress for the weather", art: null,
        facts: ["Weather can be sunny, rainy, or snowy.", "We wear different clothes for different weather."],
        do: { type: "sort", prompt: "What do you wear? Tap a thing, then tap the weather.",
          bins: [{ id: "sun", art: "iSunny", label: "Sunny" }, { id: "rain", art: "iRainy", label: "Rainy" }, { id: "snow", art: "iSnowy", label: "Snowy" }],
          items: [
            { art: "iSunhat", label: "Sun hat", bin: "sun", say: "A sun hat keeps the sun off your face." },
            { art: "iUmbrella", label: "Umbrella", bin: "rain", say: "An umbrella keeps the rain off." },
            { art: "iMittens", label: "Mittens", bin: "snow", say: "Mittens keep your hands warm in the snow." },
            { art: "iSunglasses", label: "Sunglasses", bin: "sun", say: "Sunglasses help your eyes on a bright day." },
            { art: "iBoots", label: "Rain boots", bin: "rain", say: "Rain boots keep your feet dry in puddles." },
            { art: "iCoat", label: "Winter coat", bin: "snow", say: "A winter coat keeps you warm in the snow." }] } }
    ],
    more: [{ href: "../calm-corner/", label: "Calm corner (rainbow breathing)" }, { href: "../concept-pairs/", label: "Concept pairs (hot and cold)" }]
  },
  {
    id: "body", name: "My body", color: "#c4485f", cover: "coverBody",
    pages: [
      { title: "Your heart", art: "heart",
        facts: ["Your heart is a muscle.", "It pumps blood all around your body.", "It is about the size of your fist."],
        do: { type: "tap", prompt: "Tap the heart.", steps: ["Thump-thump! Put your hand on your chest. Can you feel it?", "Your heart beats faster when you run and play."] } },
      { title: "Breathing", art: "lungs",
        facts: ["You breathe air in through your nose and mouth.", "The air goes into your two lungs.", "Slow breaths can help you feel calm."],
        do: { type: "tap", prompt: "Tap to breathe in. Tap again to breathe out.", steps: ["Breathe in slowly...", "Breathe out slowly..."], loop: 1 },
        link: { href: "../calm-corner/", label: "Try lion and bunny breathing" } },
      { title: "Your bones", art: "skeleton",
        facts: ["Bones hold you up and help you move.", "A grown-up has 206 bones.", "Your skull keeps your brain safe."],
        do: { type: "explore", prompt: "Tap a bone to learn about it.", parts: [
          { id: "skull", label: "Skull", say: "Your skull keeps your brain safe." },
          { id: "ribs", label: "Ribs", say: "Your ribs keep your heart and lungs safe." },
          { id: "hand", label: "Hand", say: "Each hand has 27 bones." },
          { id: "thigh", label: "Thigh bone", say: "Your thigh bone is the longest bone in your body." }] } },
      { title: "Your five senses", art: "senses",
        facts: ["You learn about the world with your five senses.", "You see, hear, smell, taste, and touch."],
        do: { type: "explore", prompt: "Tap a part to find its sense.", parts: [
          { id: "eyes", label: "Eyes", say: "I see with my eyes." },
          { id: "ears", label: "Ears", say: "I hear with my ears." },
          { id: "nose", label: "Nose", say: "I smell with my nose." },
          { id: "tongue", label: "Tongue", say: "I taste with my tongue." },
          { id: "skin", label: "Skin", say: "I touch and feel with my skin. My fingertips feel a lot!" }] } },
      { title: "Your brain", art: "brain",
        facts: ["Your brain is the boss of your body.", "It sends messages along nerves to tell your body what to do.", "It keeps working even while you sleep."],
        do: { type: "tap", prompt: "Tap the brain to send a message.", steps: ["Your brain says: wave your hand!", "Your brain says: wiggle your toes!"], loop: 1 } }
    ],
    more: [{ href: "../calm-corner/", label: "Calm corner" }, { href: "../concept-pairs/", label: "Concept pairs" }]
  }
];
