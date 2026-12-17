// Team Forge tables. Every table has exactly as many rows as the die that picks from it.
"use strict";
var TF = window.TF = {};
TF.DICE = [
  { sides: 4, color: "#e0405a", ink: "#ffffff" },
  { sides: 6, color: "#1f5fa8", ink: "#ffffff" },
  { sides: 8, color: "#2e8b6f", ink: "#ffffff" },
  { sides: 10, color: "#f2b632", ink: "#1d2433" },
  { sides: 12, color: "#6a3fa0", ink: "#ffffff" },
  { sides: 20, color: "#d35400", ink: "#ffffff" }
];
TF.KINDS = [ // d8
  { name: "Explorer", emoji: "🧭", does: "finds new paths" },
  { name: "Scientist", emoji: "🔬", does: "asks questions and tests ideas" },
  { name: "Artist", emoji: "🎨", does: "draws, paints and makes things beautiful" },
  { name: "Builder", emoji: "🧱", does: "builds bridges and towers" },
  { name: "Healer", emoji: "🩹", does: "takes care of friends" },
  { name: "Storyteller", emoji: "📖", does: "remembers and shares stories" },
  { name: "Inventor", emoji: "⚙️", does: "makes clever machines" },
  { name: "Ranger", emoji: "🌲", does: "looks after plants and animals" }
];
TF.LOOKS = ["Fox", "Owl", "Robot", "Dragon", "Bear", "Octopus", "Turtle", "Rabbit", "Cat", "Dog", "Space alien", "Unicorn"]; // d12
TF.STRENGTHS = ["Curiosity", "Kindness", "Courage", "Focus"];
TF.STRENGTH_DICE = [ // how strengths are rolled
  { label: "2d6", dice: [6, 6] }, { label: "3d4", dice: [4, 4, 4] }, { label: "1d12", dice: [12] }, { label: "1d20", dice: [20] }
];
TF.NAME_A = ["Pip", "Mo", "Za", "Bo", "Lu", "Ki", "Tam", "Fen", "Ri", "Wib", "Nox", "Dee"]; // d12
TF.NAME_B = ["ra", "bo", "li", "zy", "pin", "do", "ka", "mo", "tu", "nik", "bee", "lo"]; // d12
TF.TITLES = ["the Brave", "the Kind", "the Curious", "the Clever", "the Bright", "the Bold", "the Gentle", "the Speedy"]; // d8
TF.ADVENTURES = [
  { place: "Space", emoji: "🚀", kind: "Scientist", strength: "Focus", need: 9, task: "fix the wobbly telescope so the team can see Saturn’s rings", win: "The telescope is fixed! Everyone sees Saturn’s rings sparkle.", miss: "The telescope still wobbles. Not this time — try a different teammate!" },
  { place: "Ocean", emoji: "🐠", kind: "Ranger", strength: "Kindness", need: 8, task: "help a lost baby sea turtle find its way to the water", win: "The baby turtle paddles off happily. Bye, little turtle!", miss: "The turtle is shy. Not this time — try a different teammate!" },
  { place: "Forest", emoji: "🌳", kind: "Explorer", strength: "Curiosity", need: 9, task: "follow the tiny footprints to find who left them", win: "It was a family of hedgehogs! They wave hello.", miss: "The footprints are hard to see. Not this time — try a different teammate!" },
  { place: "Library", emoji: "📚", kind: "Storyteller", strength: "Focus", need: 10, task: "put the mixed-up storybook pages back in order", win: "The story makes sense again, and the whole class listens.", miss: "The pages are still jumbled. Not this time — try a different teammate!" },
  { place: "Mountains", emoji: "⛰️", kind: "Builder", strength: "Courage", need: 10, task: "build a safe rope bridge over the stream", win: "The bridge is strong! Everyone crosses safely.", miss: "The bridge needs more work. Not this time — try a different teammate!" },
  { place: "Museum", emoji: "🏛️", kind: "Artist", strength: "Curiosity", need: 8, task: "paint a sign so visitors can find the dinosaur room", win: "The sign looks great — visitors find the dinosaurs!", miss: "The paint is still wet. Not this time — try a different teammate!" },
  { place: "Space", emoji: "🛰️", kind: "Inventor", strength: "Focus", need: 11, task: "invent a gadget to call home from the Moon", win: "Beep beep! The gadget works and home says hello.", miss: "The gadget only buzzes. Not this time — try a different teammate!" },
  { place: "Ocean", emoji: "🐙", kind: "Healer", strength: "Kindness", need: 9, task: "help a dolphin with a tangle of string on its fin", win: "The dolphin is free and does a happy flip!", miss: "The dolphin swims too fast. Not this time — try a different teammate!" },
  { place: "Forest", emoji: "🍄", kind: "Explorer", strength: "Courage", need: 8, task: "walk through the dark tunnel of trees to the meadow", win: "The meadow is full of flowers and butterflies!", miss: "The tunnel is very dark. Not this time — try a different teammate!" },
  { place: "Museum", emoji: "🦖", kind: "Storyteller", strength: "Curiosity", need: 10, task: "tell the story of the big dinosaur skeleton", win: "Everyone gasps at the dinosaur story. What a tale!", miss: "The story needs a few more facts. Not this time — try a different teammate!" }
];
