(function () {
  "use strict";
  var TOP = 12, ROUND = 12;
  function r(a, b) { return a + Math.floor(Math.random() * (b - a + 1)); }
  function pick(a) { return a[r(0, a.length - 1)]; }
  function shuffle(a) { a = a.slice(); for (var i = a.length - 1; i > 0; i--) { var j = r(0, i); var t = a[i]; a[i] = a[j]; a[j] = t; } return a; }
  function cap(s) { return s.charAt(0).toUpperCase() + s.slice(1); }
  function uniq(list, not) { var out = [], seen = {}; seen[not] = 1; list.forEach(function (x) { if (!seen[x]) { seen[x] = 1; out.push(x); } }); return out; }
  function mc(prompt, ans, wrongs, why, sent) { var w = uniq(wrongs, ans).slice(0, 3); return { type: "mc", prompt: prompt, sent: sent, options: shuffle([ans].concat(w)), answer: ans, why: why }; }
  function multi(prompt, right, wrong, why, sent) { return { type: "multi", prompt: prompt, sent: sent, options: shuffle(right.concat(wrong)), answer: right.slice(), why: why }; }
  function order(prompt, labels, sorted, why) { return { type: "order", prompt: prompt, labels: labels, options: shuffle(sorted), answer: sorted.slice(), why: why }; }

  var GIRLS = ["Ava", "Mia", "Zoe", "Lily", "Nora", "Ruby"], BOYS = ["Leo", "Sam", "Max", "Ben", "Eli", "Owen"], NAMES = GIRLS.concat(BOYS);
  function two() { var a = shuffle(NAMES); return [a[0], a[1]]; }
  var DAYS = ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];
  var MONTHS = ["January", "March", "April", "May", "June", "October", "November"];

  // ---------- Language usage templates: [lowest step, highest step, generator] ----------
  var L = [
    // 1 capitalization: whole sentence
    [1, 4, function () { var n = pick(NAMES), d = pick(DAYS), act = pick(["played soccer", "read a book", "visited the zoo", "went swimming", "baked bread"]);
      var words = act.split(" "), last = words.pop(), actCap = words.concat([cap(last)]).join(" ");
      var ok = "On " + d + ", " + n + " " + act + ".";
      return mc("Which sentence uses capital letters correctly?", ok, shuffle(["on " + d + ", " + n + " " + act + ".", "On " + d.toLowerCase() + ", " + n + " " + act + ".", "On " + d + ", " + n.toLowerCase() + " " + act + ".", "On " + d + ", " + n + " " + actCap + "."]),
        "Capitalize the first word of a sentence, names, and days of the week. Other words like “" + last + "” stay lowercase."); }],
    // 2 end punctuation
    [1, 5, function () { var qs = ["Where is my blue pencil", "Can we go outside now", "Do you like pizza", "What time is lunch", "Who left the door open", "How tall is that tree", "Is it going to snow"];
      var st = ["Mia reads a book every night", "The bus stops at the corner", "Our class has a pet fish", "Leo walks his dog after school", "The library opens at nine"];
      var isQ = Math.random() < 0.5, s = pick(isQ ? qs : st);
      return { type: "mc", prompt: "Which mark belongs at the end of this sentence?", sent: s + " ___", options: [".", "?", ","], answer: isQ ? "?" : ".", why: isQ ? "This sentence asks something, so it ends with a question mark." : "This sentence tells something, so it ends with a period." }; }],
    // 3 commas in a series
    [2, 7, function () { var n = pick(NAMES), it = shuffle(["a hat", "a map", "a snack", "a book", "a flashlight", "a water bottle", "an apple", "a jacket"]).slice(0, 3);
      return mc("Which sentence uses commas correctly?", n + " packed " + it[0] + ", " + it[1] + ", and " + it[2] + ".",
        [n + " packed " + it[0] + " " + it[1] + " and " + it[2] + ".", n + " packed, " + it[0] + " " + it[1] + ", and " + it[2] + ".", n + ", packed " + it[0] + ", " + it[1] + " and, " + it[2] + "."],
        "In a list of three things, put a comma after each item before “and”: " + it[0] + ", " + it[1] + ", and " + it[2] + "."); }],
    // 4 subject-verb agreement
    [2, 7, function () { var V = [["jump", "jumps", "over the puddle"], ["sing", "sings", "in the music room"], ["read", "reads", "after lunch"], ["walk", "walks", "to school"], ["paint", "paints", "a picture"], ["play", "plays", "outside at recess"], ["watch", "watches", "the birds"], ["catch", "catches", "the ball"], ["fix", "fixes", "the broken chair"], ["carry", "carries", "the heavy box"]];
      var v = pick(V), one = Math.random() < 0.5, s = one ? pick(["Mia", "Leo", "My sister", "The teacher", "Our coach"]) : pick(["The kids", "Ava and Sam", "My cousins", "We", "They"]);
      return mc("Which word correctly completes the sentence?", one ? v[1] : v[0], [one ? v[0] : v[1], v[0] + "ing", "to " + v[0]], one ? "“" + s + "” is one person, so the verb ends in -s: " + v[1] + "." : "“" + s + "” means more than one, so use " + v[0] + ".", s + " ___ " + v[2] + "."); }],
    // 5 irregular past tense
    [2, 8, function () { var V = [["go", "went", "goes", "goed", "to the park"], ["see", "saw", "sees", "seed", "a rainbow"], ["eat", "ate", "eats", "eated", "a sandwich"], ["run", "ran", "runs", "runned", "around the track"], ["swim", "swam", "swims", "swimmed", "across the pool"], ["write", "wrote", "writes", "writed", "a letter"], ["sing", "sang", "sings", "singed", "a song"], ["take", "took", "takes", "taked", "the bus"], ["make", "made", "makes", "maked", "a card"], ["find", "found", "finds", "finded", "a shell"], ["bring", "brought", "brings", "bringed", "lunch"], ["catch", "caught", "catches", "catched", "a fish"], ["teach", "taught", "teaches", "teached", "us a game"], ["fly", "flew", "flies", "flied", "a kite"]];
      var v = pick(V), n = pick(NAMES); if (v[0] === "sing") v = ["sing", "sang", "sings", "sunged", "a song"];
      return mc("Which word correctly completes the sentence?", v[1], [v[0], v[2], v[3]], "“Yesterday” means the past. The past tense of " + v[0] + " is " + v[1] + ".", "Yesterday, " + n + " ___ " + v[4] + "."); }],
    // 6 future vs past tense
    [3, 8, function () { var V = [["plant", "planted", "planting", "a tree"], ["visit", "visited", "visiting", "Grandma"], ["clean", "cleaned", "cleaning", "the room"], ["paint", "painted", "painting", "the fence"], ["bake", "baked", "baking", "muffins"]];
      var v = pick(V), n = pick(NAMES);
      if (Math.random() < 0.5) return mc("Which verb correctly completes the sentence?", "will " + v[0], [v[1], "has " + v[1], "was " + v[2]], "“Tomorrow” is in the future, so use “will " + v[0] + ".”", "Tomorrow, " + n + " ___ " + v[3] + ".");
      return mc("Which verb correctly completes the sentence?", v[1], ["will " + v[0], "is " + v[2], v[0]], "“Last week” is in the past, so use “" + v[1] + ".”", "Last week, " + n + " ___ " + v[3] + "."); }],
    // 7 regular plurals
    [1, 6, function () { var W = [["box", "boxes"], ["fox", "foxes"], ["bus", "buses"], ["dish", "dishes"], ["bench", "benches"], ["lunch", "lunches"], ["glass", "glasses"], ["puppy", "puppies"], ["berry", "berries"], ["city", "cities"], ["story", "stories"], ["baby", "babies"], ["toy", "toys"], ["day", "days"], ["key", "keys"], ["bike", "bikes"]];
      var w = pick(W), b = w[0], y = b.slice(-1) === "y";
      return mc("What is the plural of “" + b + "”? (more than one)", w[1], [b + "s", b + "es", y ? b.slice(0, -1) + "ies" : b + "ies", b + "en"],
        /(s|x|ch|sh)$/.test(b) ? "Words that end in s, x, ch, or sh add -es." : y && !/[aeiou]y$/.test(b) ? "When a word ends in a consonant and y, change y to i and add -es." : "Most words just add -s."); }],
    // 8 irregular plurals
    [4, 9, function () { var W = [["mouse", "mice", ["mouses", "mices", "meese"]], ["child", "children", ["childs", "childrens", "childes"]], ["tooth", "teeth", ["tooths", "teeths", "toothes"]], ["foot", "feet", ["foots", "feets", "footes"]], ["goose", "geese", ["gooses", "geeses", "goosen"]], ["man", "men", ["mans", "mens", "mannes"]], ["woman", "women", ["womans", "womens", "womanes"]], ["sheep", "sheep", ["sheeps", "sheepes", "shoop"]], ["deer", "deer", ["deers", "deeres", "deeren"]]];
      var w = pick(W); return mc("Which word correctly completes the phrase?", w[1], w[2], w[0] === w[1] ? "“" + w[0] + "” stays the same for one or many." : "“" + w[0] + "” has a special plural: " + w[1] + ".", "one " + w[0] + ", two ___"); }],
    // 9 pronouns
    [3, 8, function () { var p = two(), g = pick(GIRLS), b = pick(BOYS), k = r(0, 7), c;
      c = [[p[0] + " and " + p[1], p[0] + " and " + p[1] + " built a fort.", "They", ["Them", "Their", "Theirs"], "subject"],
        [p[0] + " and I", p[0] + " and I built a fort.", "We", ["Us", "Our", "They"], "subject"],
        [p[0] + " and " + p[1], "The coach gave " + p[0] + " and " + p[1] + " a high five.", "them", ["they", "their", "theirs"], "object"],
        [p[0] + " and me", "Grandma hugged " + p[0] + " and me.", "us", ["we", "our", "them"], "object"],
        [g, g + " found a shiny rock.", "She", ["Her", "Hers", "He"], "subject"],
        [b, b + " found a shiny rock.", "He", ["Him", "His", "She"], "subject"],
        [g, "The coach gave " + g + " a high five.", "her", ["she", "hers", "him"], "object"],
        [b, "The coach gave " + b + " a high five.", "him", ["he", "his", "her"], "object"]][k];
      return mc("Which word can take the place of “" + c[0] + "”?", c[2], c[3], c[4] === "subject" ? "“" + c[0] + "” does the action, so use “" + c[2] + ".”" : "“" + c[0] + "” receives the action, so use “" + c[2] + ".”", c[1]); }],
    // 10 homophones
    [4, 10, function () { var T = ["there", "their", "they're"], T2 = ["to", "too", "two"], Y = ["your", "you're"], I = ["its", "it's"], H = ["hear", "here"], R = ["write", "right"];
      var B = [["The kids put ___ coats on the hooks.", "their", T, "“their” means belonging to them."], ["Look over ___ by the big rock.", "there", T, "“there” tells a place."], ["___ going to the library after lunch.", "they're", T, "“they're” is short for “they are.”"], ["___ are three eggs in the nest.", "there", T, "“There are” tells that something exists."],
        ["I want to go ___ the zoo.", "to", T2, "“to” shows where you are going."], ["Mia has ___ cats and a dog.", "two", T2, "“two” is the number 2."], ["Leo wants to come ___.", "too", T2, "“too” means also."],
        ["Is this ___ backpack?", "your", Y, "“your” means belonging to you."], ["___ the fastest runner in our class.", "you're", Y, "“you're” is short for “you are.”"],
        ["The dog wagged ___ tail.", "its", I, "“its” means belonging to it. No apostrophe."], ["___ cold outside today.", "it's", I, "“it's” is short for “it is.”"], ["The tree lost all of ___ leaves.", "its", I, "“its” means belonging to it."],
        ["Can you ___ the birds singing?", "hear", H, "You hear with your ear."], ["Please put your shoes ___.", "here", H, "“here” tells a place."],
        ["Please ___ your name on the paper.", "write", R, "“write” means to put words on paper."], ["Turn ___ at the stop sign.", "right", R, "“right” is a direction."]];
      var b = pick(B), start = b[0].indexOf("___") === 0, f = start ? cap : function (x) { return x; };
      return mc("Which word correctly completes the sentence?", f(b[1]), b[2].map(f), b[3], b[0]); }],
    // 11 combining sentences
    [7, 12, function () { var B = [["Ava has a cat. Ava has a dog.", "Ava has a cat and a dog.", ["Ava has a cat, Ava has a dog.", "Ava has a cat a dog.", "Ava has a cat and has Ava a dog."]],
        ["The sky was dark. The wind was strong.", "The sky was dark, and the wind was strong.", ["The sky was dark the wind was strong.", "The sky was dark, the wind was strong.", "The sky and the wind was dark and strong."]],
        ["Leo likes soccer. He does not like basketball.", "Leo likes soccer, but he does not like basketball.", ["Leo likes soccer but, he does not like basketball.", "Leo likes soccer he does not like basketball.", "Leo likes soccer, so he does not like basketball."]],
        ["The puppy is small. The puppy is fluffy.", "The puppy is small and fluffy.", ["The puppy is small, the puppy is fluffy.", "The small puppy is fluffy small.", "The puppy is small and is a puppy fluffy."]],
        ["We went to the park. Then it started to rain.", "We went to the park, and then it started to rain.", ["We went to the park then it started to rain.", "We went to the park, because it started to rain.", "We went to the park, then, and it started to rain."]],
        ["Mia was tired. She went to bed early.", "Mia was tired, so she went to bed early.", ["Mia was tired, but she went to bed early.", "Mia was tired she went to bed early.", "Mia was tired, or she went to bed early."]],
        ["The museum has dinosaur bones. The museum is in Denver.", "The museum in Denver has dinosaur bones.", ["The museum has dinosaur bones the museum is in Denver.", "The museum has dinosaur bones, is in Denver, the museum.", "The dinosaur bones are in Denver has a museum."]],
        ["Sam brought juice. Sam brought crackers.", "Sam brought juice and crackers.", ["Sam brought juice, Sam brought crackers.", "Sam brought juice crackers.", "Sam brought and juice crackers."]]];
      var b = pick(B); return mc("Which is the best way to combine these two sentences?", b[1], b[2], "“" + b[1] + "” keeps the meaning, is one complete sentence, and uses commas correctly.", b[0]); }],
    // 12 transitions
    [8, 12, function () { var B = [["Leo wanted to play outside. ___, it was raining too hard.", "However", ["For example", "Also", "As a result"], "“However” shows a contrast: he wanted to play, but it rained."],
        ["First, we mixed the flour and eggs. ___, we poured the batter into a pan.", "Next", ["However", "For example", "Instead"], "“Next” shows the following step."],
        ["Bats help farmers in many ways. ___, they eat insects that harm crops.", "For example", ["However", "Finally", "Instead"], "The second sentence gives an example of how bats help."],
        ["Mia studied her spelling words every night. ___, she spelled every word right on the test.", "As a result", ["However", "For example", "Instead"], "Her good test is the result of studying."],
        ["We planned to have a picnic in the park. ___, we ate inside because of the storm.", "Instead", ["For example", "Also", "Next"], "They did something in place of the plan, so “Instead” fits."],
        ["Our class collected cans for the food bank. ___, we wrote cards for people at the senior center.", "Also", ["However", "As a result", "Instead"], "“Also” adds another thing the class did."],
        ["The hike was long and steep. ___, we reached the top and saw the whole valley.", "Finally", ["For example", "Instead", "Because"], "“Finally” shows the end of a long effort."],
        ["Owls can see well in the dark. ___, they have very good hearing.", "In addition", ["However", "Instead", "For example"], "“In addition” adds another strength of owls."],
        ["Ben forgot his lunch at home. ___, his friend shared half a sandwich with him.", "Luckily", ["For example", "In addition", "First"], "Something good happened after a problem, so “Luckily” fits."]];
      var b = pick(B); return mc("Which word or phrase best fills the blank?", b[1], b[2], b[3], b[0]); }],
    // 13 spelling
    [3, 10, function () { var B = [["because", "becuase", "becaus", "beacause"], ["friend", "freind", "frend", "friennd"], ["said", "sed", "siad", "saide"], ["would", "woud", "wolud", "wuold"], ["beautiful", "beutiful", "beautifull", "butiful"], ["different", "diffrent", "differant", "diferent"], ["favorite", "favrite", "faverite", "favorit"], ["people", "peeple", "poeple", "peopel"], ["again", "agen", "agian", "agan"], ["through", "throogh", "thruogh", "throuh"], ["enough", "enuff", "enouf", "enogh"], ["tomorrow", "tommorow", "tomorow", "tommorrow"], ["library", "libary", "librery", "liberry"], ["separate", "seperate", "separete", "seprate"], ["science", "sience", "sciense", "scince"], ["answer", "anser", "answar", "ansewr"], ["believe", "beleive", "belive", "beleve"], ["neighbor", "nieghbor", "neighbur", "naybor"], ["ocean", "ocian", "oshun", "ocaen"]];
      var b = pick(B); return mc("Which word is spelled correctly?", b[0], b.slice(1), "The correct spelling is “" + b[0] + ".”"); }],
    // 14 synonyms
    [3, 9, function () { var G = [["big", "large"], ["small", "tiny"], ["happy", "glad"], ["begin", "start"], ["shout", "yell"], ["smart", "clever"], ["scared", "afraid"], ["tired", "sleepy"], ["gift", "present"], ["rock", "stone"], ["simple", "easy"], ["angry", "mad"], ["jump", "leap"], ["finish", "end"], ["choose", "pick"], ["fast", "speedy"]];
      var i = r(0, G.length - 1), g = shuffle(G[i]), others = shuffle(G.filter(function (x, j) { return j !== i; })).slice(0, 3).map(function (x) { return pick(x); });
      return mc("Which word means almost the same as “" + g[0] + "”?", g[1], others, "“" + g[0] + "” and “" + g[1] + "” have almost the same meaning."); }],
    // 15 antonyms
    [3, 9, function () { var G = [["hot", "cold"], ["early", "late"], ["empty", "full"], ["loud", "quiet"], ["wet", "dry"], ["heavy", "light"], ["rough", "smooth"], ["push", "pull"], ["win", "lose"], ["arrive", "leave"], ["ask", "answer"], ["sharp", "dull"], ["ancient", "modern"], ["above", "below"], ["remember", "forget"]];
      var i = r(0, G.length - 1), g = shuffle(G[i]), others = shuffle(G.filter(function (x, j) { return j !== i; })).slice(0, 3).map(function (x) { return pick(x); });
      return mc("Which word means the opposite of “" + g[0] + "”?", g[1], others, "“" + g[0] + "” and “" + g[1] + "” are opposites."); }],
    // 16 prefixes
    [4, 10, function () { var W = [["un", "kind"], ["un", "safe"], ["un", "happy"], ["un", "fair"], ["dis", "like"], ["dis", "agree"], ["dis", "obey"], ["re", "read"], ["re", "tell"], ["re", "build"], ["re", "fill"], ["pre", "heat"], ["pre", "view"], ["mis", "spell"], ["mis", "read"]];
      var M = { un: "not ", dis: "not ", re: " again", pre: " before", mis: " wrongly" };
      function mean(p, root) { return p === "re" || p === "pre" || p === "mis" ? root + M[p] : M[p] + root; }
      var w = pick(W), ans = mean(w[0], w[1]);
      return mc("What does the word “" + w[0] + w[1] + "” mean?", ans, shuffle([mean("un", w[1]), mean("re", w[1]), mean("pre", w[1]), mean("mis", w[1]), "very " + w[1]]),
        "The prefix " + w[0] + "- means “" + M[w[0]].trim() + ",” so " + w[0] + w[1] + " means " + ans + "."); }],
    // 17 suffixes
    [4, 10, function () { var S = { ful: ["full of", ["hopeful", "joyful", "helpful", "colorful"]], less: ["without", ["careless", "fearless", "spotless", "harmless"]], er: ["a person who", ["teacher", "painter", "farmer", "baker"]], able: ["able to be", ["washable", "breakable", "bendable", "fixable"]] };
      var k = pick(Object.keys(S)), word = pick(S[k][1]);
      return { type: "mc", prompt: "What does the suffix -" + k + " mean in the word “" + word + "”?", options: shuffle(["full of", "without", "a person who", "able to be"]), answer: S[k][0], why: "The suffix -" + k + " means “" + S[k][0] + ".”" }; }],
    // 18 was / were
    [1, 6, function () { var P = [["The puppy", "The puppies", "asleep on the rug"], ["The cookie", "The cookies", "still warm from the oven"], ["My friend", "My friends", "at the game last night"], ["The bird", "The birds", "singing in the tree"], ["The window", "The windows", "open all day"]];
      var p = pick(P), one = Math.random() < 0.5;
      return mc("Which word correctly completes the sentence?", one ? "was" : "were", [one ? "were" : "was", "be", "been"], one ? "Use “was” for one." : "Use “were” for more than one.", (one ? p[0] : p[1]) + " ___ " + p[2] + "."); }],
    // 19 capitalization, choose all words
    [4, 9, function () { var d = pick(DAYS).toLowerCase(), n = pick(NAMES).toLowerCase(), pl = pick(["denver", "boulder", "utah", "canada", "mexico", "texas"]);
      var words = ["on", d, "friend", n, "went", pl];
      return { type: "multi", prompt: "Which words need a capital letter? Choose all that apply.", sent: "on " + d + ", my friend " + n + " went to " + pl + ".", options: words, answer: ["on", d, n, pl], why: "Capitalize the first word, the day, the name, and the place: On " + cap(d) + ", my friend " + cap(n) + " went to " + cap(pl) + "." }; }],
    // 20 complete sentences, choose all
    [6, 11, function () { var C = ["The dog barked at the mail truck.", "We ate soup for dinner.", "After lunch, the class went outside.", "She laughed.", "The tall pine trees swayed in the wind."], F = ["Running down the hall.", "Because it was raining.", "The big red barn.", "After the game on Saturday.", "Under the bridge by the river."];
      var nc = r(1, 3); return multi("Which of these are complete sentences? Choose all that apply.", shuffle(C).slice(0, nc), shuffle(F).slice(0, 4 - nc), "A complete sentence has a subject and tells what the subject does or is. The others are missing a part."); }],
    // 21 comparatives / superlatives
    [5, 9, function () { var A = [["small", "smaller", "smallest"], ["big", "bigger", "biggest"], ["fast", "faster", "fastest"], ["happy", "happier", "happiest"], ["funny", "funnier", "funniest"], ["good", "better", "best"], ["fluffy", "fluffier", "fluffiest"], ["quiet", "quieter", "quietest"], ["loud", "louder", "loudest"]];
      var a = pick(A);
      if (Math.random() < 0.5) return mc("Which word correctly completes the sentence?", a[1], [a[2], a[0], "more " + a[1]], "Comparing two puppies uses “" + a[1] + ".”", "Pip is ___ than Max.");
      return mc("Which word correctly completes the sentence?", a[2], [a[1], a[0], "most " + a[2]], "Comparing three or more uses “" + a[2] + ".”", "Of the three puppies, Pip is the ___ one."); }],
    // 22 possessives
    [6, 11, function () { var N = [["dog", "bone"], ["cat", "bowl"], ["girl", "backpack"], ["bird", "nest"], ["teacher", "desk"], ["horse", "saddle"], ["kitten", "toy"]];
      var n = pick(N), w = n[0], t = n[1];
      if (Math.random() < 0.5) return mc("Which shows that the " + t + " belongs to one " + w + "?", "the " + w + "'s " + t, ["the " + w + "s " + t, "the " + w + "s' " + t, "the " + w + "s's " + t], "For one owner, add 's: " + w + "'s.");
      return mc("Which shows that the " + t + "s belong to more than one " + w + "?", "the " + w + "s' " + t + "s", ["the " + w + "'s " + t + "s", "the " + w + "s " + t + "s", "the " + w + "s's " + t + "s"], "For more than one owner that ends in s, add only an apostrophe: " + w + "s'."); }],
    // 23 commas in dates and places
    [6, 10, function () { if (Math.random() < 0.5) { var m = pick(MONTHS), d = r(2, 28), y = r(2019, 2027);
        return mc("Which date is written correctly?", m + " " + d + ", " + y, [m + ", " + d + " " + y, m + " " + d + " " + y, m + ", " + d + ", " + y], "Put a comma between the day and the year: " + m + " " + d + ", " + y + "."); }
      var c = pick([["Denver", "Colorado"], ["Boise", "Idaho"], ["Austin", "Texas"], ["Tucson", "Arizona"], ["Salem", "Oregon"], ["Omaha", "Nebraska"]]);
      return mc("Which sentence is written correctly?", "We got a letter from " + c[0] + ", " + c[1] + ".", ["We got a letter from " + c[0] + " " + c[1] + ".", "We got a letter from " + c[0] + ", " + c[1].toLowerCase() + ".", "We got a letter from " + c[0].toLowerCase() + ", " + c[1] + "."], "Capitalize the city and the state, with a comma between them."); }],
    // 24 quotation marks
    [8, 12, function () { var n = pick(NAMES), qs = [["Let's go to the park", 0], ["I found a shell", 0], ["The bus is here", 0], ["Can I borrow a pencil", 1], ["Where did you put the map", 1]], q = pick(qs), v = q[1] ? "asked" : "said", e = q[1] ? "?" : ".";
      return mc("Which sentence uses quotation marks correctly?", n + " " + v + ", “" + q[0] + e + "”", [n + " " + v + ", " + q[0] + e, "“" + n + " " + v + ", " + q[0] + e + "”", n + " " + v + ", “" + q[0] + "”" + e],
        "Put a comma after " + v + ", and put quotation marks around the exact words, with the end mark inside."); }],
    // 25 ABC order
    [1, 6, function (lv) { var g;
      if (lv < 4) g = shuffle(["apple", "bear", "cloud", "drum", "frog", "goat", "hill", "kite", "lamp", "moon", "nest", "rain", "sock", "tree", "wagon"]).slice(0, 4);
      else g = shuffle(pick([["sand", "seal", "ship", "snow", "sun", "sled", "star"], ["map", "milk", "moon", "mud", "meet"], ["pan", "pet", "pig", "pond", "puddle", "plum"], ["bat", "bed", "bird", "bone", "bug", "blue"]])).slice(0, 4);
      var s = g.slice().sort(); return order("Put these words in ABC order.", ["first", "last"], s, lv < 4 ? "Look at the first letter of each word." : "They all start with the same letter, so look at the second letter."); }],
    // 26 contractions
    [2, 6, function () { var C = [["do not", "don't"], ["cannot", "can't"], ["is not", "isn't"], ["I am", "I'm"], ["we are", "we're"], ["they will", "they'll"], ["she is", "she's"], ["did not", "didn't"], ["was not", "wasn't"], ["I will", "I'll"], ["have not", "haven't"]];
      var c = pick(C), a = c[1], i = a.indexOf("'"), noA = a.replace("'", ""), moved = noA.slice(0, i - 1) + "'" + noA.slice(i - 1), joined = c[0].replace(" ", "'");
      return mc("What is the contraction for “" + c[0] + "”?", a, [noA, moved, joined, noA + "'"], "The apostrophe takes the place of the missing letters: " + a + "."); }],
    // 27 parts of speech
    [3, 8, function () { var P = { noun: ["kitten", "river", "mountain", "teacher", "garden", "banana", "giraffe", "library"], verb: ["jumped", "laughed", "swam", "threw", "shouted", "climbed", "whispered", "ate"], adjective: ["tiny", "noisy", "soft", "sleepy", "shiny", "gentle", "fuzzy", "purple"] };
      var D = { noun: "A noun names a person, place, animal, or thing.", verb: "A verb is an action word.", adjective: "An adjective describes a noun." };
      var k = pick(["noun", "verb", "adjective"]), rest = ["noun", "verb", "adjective"].filter(function (x) { return x !== k; });
      var right = shuffle(P[k]).slice(0, 2), wrong = [pick(P[rest[0]]), pick(P[rest[1]])];
      return multi("Which words are " + k + "s? Choose all that apply.", right, wrong, D[k] + " " + right.join(" and ") + " are " + k + "s."); }],
    // 28 multiple-meaning words
    [8, 12, function () { var B = [["bat", "a flying animal", "A bat flew out of the cave at dusk.", ["Leo swung the bat and hit the ball.", "Max put the bat back in the equipment bag.", "Mia picked up a wooden bat at practice."]],
        ["bark", "the outside covering of a tree", "The tree's bark felt rough under my hand.", ["The dog will bark at the mail carrier.", "I heard a bark from the yard.", "Puppies bark when they want to play."]],
        ["light", "not heavy", "The box was light enough to carry.", ["Please turn on the light.", "The light from the lamp was warm.", "We saw a light in the window."]],
        ["ring", "jewelry worn on a finger", "Ruby wore a silver ring on her finger.", ["I heard the phone ring.", "The bells ring at noon.", "Did you hear the doorbell ring?"]],
        ["fall", "the season after summer", "Fall is my favorite season.", ["Be careful not to fall on the ice.", "Leaves fall from the trees.", "The cup might fall off the table."]]];
      var b = pick(B); return mc("In which sentence does “" + b[0] + "” mean “" + b[1] + "”?", b[2], b[3], "In “" + b[2] + "” the word " + b[0] + " means " + b[1] + "."); }]
  ];

  // ---------- Reading ----------
  var PASS = window.CR_PASSAGES || [], used = {};
  function readingItem(level) {
    var pool = [];
    [0, -1, 1, -2, 2].some(function (d) { PASS.forEach(function (p, pi) { if (p.s === level + d) p.q.forEach(function (q, qi) { if (!used[pi + "." + qi]) pool.push([pi, qi]); }); }); return pool.length > 0; });
    if (!pool.length) { used = {}; return readingItem(level); }
    var c = pick(pool), p = PASS[c[0]], q = p.q[c[1]]; used[c[0] + "." + c[1]] = 1;
    var it, base = { prompt: q.q, why: q.why, passage: p };
    if (q.t === "mc") it = { type: "mc", options: shuffle([q.a].concat(q.w)), answer: q.a };
    else if (q.t === "multi") it = { type: "multi", options: shuffle(q.a.concat(q.w)), answer: q.a.slice() };
    else if (q.t === "order") it = { type: "order", labels: ["first", "last"], options: shuffle(q.items), answer: q.items.slice() };
    else it = { type: "tap", options: p.p.slice(), answer: p.p[q.a] };
    for (var k in base) it[k] = base[k];
    it.strand = "reading"; it.key = c[0] + "." + c[1];
    return it;
  }
  function langItem(level) {
    var t = L.filter(function (x) { return level >= x[0] && level <= x[1]; });
    var i = r(0, t.length - 1), it = t[i][2](level); it.strand = "language"; it.tpl = L.indexOf(t[i]); return it;
  }
  var lastStrand = "";
  function gen(level) {
    var s = Math.random() < 0.55 ? "reading" : "language";
    if (s === lastStrand && Math.random() < 0.5) s = s === "reading" ? "language" : "reading";
    lastStrand = s; return s === "reading" ? readingItem(level) : langItem(level);
  }

  // ---------- UI ----------
  var $ = function (id) { return document.getElementById(id); };
  var start = 4, level, qn, best, cur, sel, placed, answered, aloud = false;
  var canSpeak = typeof window.speechSynthesis !== "undefined" && typeof window.SpeechSynthesisUtterance !== "undefined";
  var KIND = { mc: "Choose one answer.", multi: "Choose all that apply.", order: "Tap each one in order. Tap a placed one to take it back.", tap: "Tap a sentence in the passage." };
  function show(id) { ["home", "play", "done"].forEach(function (s) { $(s).hidden = s !== id; }); if (canSpeak) window.speechSynthesis.cancel(); }
  function ladder() { var ol = $("ladder"); ol.textContent = ""; for (var i = 1; i <= TOP; i++) { var li = document.createElement("li"); li.textContent = i; if (i === level) li.className = "here"; else if (i === best && best > level) li.className = "top"; ol.appendChild(li); } }
  function btn(text, cls) { var b = document.createElement("button"); b.type = "button"; b.className = cls; b.textContent = text; return b; }
  function el(tag, cls, text) { var e = document.createElement(tag); if (cls) e.className = cls; if (text) e.textContent = text; return e; }
  function textBlock(title, lines, poem) {
    var box = el("div", "text"); box.appendChild(el("h3", "", title));
    if (poem) lines.forEach(function (l) { box.appendChild(el("p", "line", l)); });
    else box.appendChild(el("p", "", lines.join(" ")));
    return box;
  }
  function drawPassage() {
    var pa = $("passage"); pa.textContent = ""; pa.hidden = !cur.passage && !cur.sent;
    if (cur.sent) { pa.appendChild(el("p", "sent", cur.sent)); return; }
    if (!cur.passage) return;
    var p = cur.passage;
    if (cur.type === "tap") {
      var box = el("div", "text tapbox"); box.appendChild(el("h3", "", p.ti));
      var g = el("div", "sents"); g.setAttribute("role", "radiogroup"); g.setAttribute("aria-label", "Sentences in the passage");
      p.p.forEach(function (s) { var b = btn(s, "sentence"); b.dataset.v = s; b.setAttribute("aria-pressed", "false");
        b.addEventListener("click", function () { if (answered) return; sel = [s]; Array.prototype.forEach.call(g.children, function (c) { c.setAttribute("aria-pressed", c === b ? "true" : "false"); }); });
        g.appendChild(b); });
      box.appendChild(g); pa.appendChild(box); return;
    }
    pa.appendChild(textBlock(p.ti, p.p, !!p.poem));
    if (p.p2) pa.appendChild(textBlock(p.ti2, p.p2, false));
  }
  function render() {
    cur = gen(level); sel = []; placed = []; answered = false; ladder();
    $("where").textContent = "Question " + (qn + 1) + " of " + ROUND + " · Step " + level + " · " + (cur.strand === "reading" ? "Reading" : "Language");
    drawPassage();
    $("prompt").textContent = cur.prompt; $("kind").textContent = cur.type === "tap" && cur.passage.poem ? "Tap a line in the poem." : KIND[cur.type];
    $("say").textContent = ""; $("say").className = "say"; $("submit").hidden = false; $("next").hidden = true;
    $("speak").hidden = !(aloud && canSpeak);
    var area = $("area"); area.textContent = "";
    if (cur.type === "order") {
      var slots = el("ol", "slots"); slots.id = "slots"; slots.setAttribute("aria-label", "Your order, " + cur.labels[0] + " first"); area.appendChild(slots);
      var pool = el("div", "opts wide"); pool.id = "pool"; area.appendChild(pool); drawOrder();
    } else if (cur.type !== "tap") {
      var g = el("div", "opts" + (cur.options.some(function (o) { return o.length > 22; }) ? " wide" : "")); g.setAttribute("role", cur.type === "mc" ? "radiogroup" : "group"); g.setAttribute("aria-label", "Answers");
      cur.options.forEach(function (o) {
        var b = btn(o, "opt"); b.dataset.v = o; b.setAttribute(cur.type === "mc" ? "aria-pressed" : "aria-checked", "false"); if (cur.type === "multi") b.setAttribute("role", "checkbox");
        b.addEventListener("click", function () { if (answered) return; var i = sel.indexOf(o);
          if (cur.type === "mc") sel = [o]; else if (i < 0) sel.push(o); else sel.splice(i, 1);
          Array.prototype.forEach.call(g.children, function (c) { c.setAttribute(cur.type === "mc" ? "aria-pressed" : "aria-checked", sel.indexOf(c.dataset.v) >= 0 ? "true" : "false"); }); });
        g.appendChild(b); });
      area.appendChild(g);
    }
    if (aloud && canSpeak) speak();
    $("prompt").focus();
  }
  function drawOrder() {
    var slots = $("slots"), pool = $("pool"); slots.textContent = ""; pool.textContent = "";
    slots.appendChild(el("li", "lab", cur.labels[0] + " →"));
    for (var i = 0; i < cur.options.length; i++) { var li = document.createElement("li");
      if (placed[i] !== undefined) { li.className = "filled"; var b = btn(placed[i], "opt"); b.setAttribute("aria-label", "Place " + (i + 1) + ": " + placed[i] + ". Tap to take back"); (function (k) { b.addEventListener("click", function () { if (answered) return; placed.splice(k, 1); drawOrder(); }); })(i); b.disabled = answered; li.appendChild(b); }
      else li.textContent = String(i + 1);
      slots.appendChild(li); }
    slots.appendChild(el("li", "lab", "→ " + cur.labels[1]));
    cur.options.forEach(function (o) { if (placed.indexOf(o) >= 0) return; var b = btn(o, "opt"); b.disabled = answered;
      b.addEventListener("click", function () { if (answered) return; placed.push(o); drawOrder(); var p = $("pool").querySelector("button"); (p || $("submit")).focus(); }); pool.appendChild(b); });
  }
  function grade() {
    if (cur.type === "order") { if (placed.length < cur.options.length) return null; return placed.join("|") === cur.answer.join("|"); }
    if (!sel.length) return null;
    if (cur.type === "mc" || cur.type === "tap") return sel[0] === cur.answer;
    return sel.length === cur.answer.length && sel.every(function (s) { return cur.answer.indexOf(s) >= 0; });
  }
  function answerText() { if (cur.type === "multi" || cur.type === "order") return cur.answer.join(", "); if (cur.type === "tap") return "“" + cur.answer + "”"; return cur.answer; }
  function check() {
    var ok = grade(), say = $("say");
    if (ok === null) { say.className = "say"; say.textContent = cur.type === "order" ? "Place all of them first." : cur.type === "tap" ? "Tap a sentence first." : "Choose an answer first."; return; }
    answered = true; best = Math.max(best, level);
    if (ok) { say.className = "say yay"; say.textContent = "Yes! Up one step."; level = Math.min(TOP, level + 1); }
    else { var a = answerText(); say.className = "say calm"; say.textContent = "The answer is " + a + (/[.?!”]$/.test(a) ? " " : ". ") + cur.why; level = Math.max(1, level - 1); }
    document.querySelectorAll("#area button, #passage button").forEach(function (b) { b.disabled = true; if (cur.type !== "order" && (b.dataset.v === cur.answer || (cur.type === "multi" && cur.answer.indexOf(b.dataset.v) >= 0))) b.classList.add("right"); });
    best = Math.max(best, level); qn++; ladder();
    $("submit").hidden = true; $("next").hidden = false; $("next").textContent = qn >= ROUND ? "See how high you climbed" : "Next"; $("next").focus();
  }
  function speak() {
    if (!canSpeak) return; var parts = [], p = cur.passage;
    window.speechSynthesis.cancel();
    if (p) { parts.push(p.ti + ". " + p.p.join(" ")); if (p.p2) parts.push(p.ti2 + ". " + p.p2.join(" ")); }
    if (cur.sent) parts.push(cur.sent.replace(/___/g, "blank"));
    parts.push(cur.prompt);
    if (cur.type !== "tap") parts.push(cur.options.join(". "));
    var u = new window.SpeechSynthesisUtterance(parts.join(" ... ")); u.rate = 0.9; u.lang = "en-US";
    window.speechSynthesis.speak(u);
  }
  function finish() {
    show("done"); $("done-h").textContent = "You reached step " + best + "!";
    $("done-p").textContent = best >= TOP ? "That is the top of the ladder. Wonderful reading." : best >= 8 ? "That is a big climb. Every question helped your brain grow." : "Nice climbing. Each try makes the next step easier.";
    $("done-h").focus();
  }
  function begin() { level = start; best = start; qn = 0; used = {}; show("play"); render(); }
  function setAloud(v) { aloud = v; $("aloud").setAttribute("aria-pressed", v ? "true" : "false"); $("aloud").textContent = "Read aloud: " + (v ? "On" : "Off"); }
  document.addEventListener("DOMContentLoaded", function () {
    if (!$("ladder")) return;   // loaded by Primer Practice (primer/practice/) only for its questions
    document.querySelectorAll(".start").forEach(function (b) { b.addEventListener("click", function () { start = Number(b.dataset.l); document.querySelectorAll(".start").forEach(function (c) { c.setAttribute("aria-pressed", c === b ? "true" : "false"); }); }); });
    if (!canSpeak) $("aloud").hidden = true;
    $("aloud").addEventListener("click", function () { setAloud(!aloud); });
    $("speak").addEventListener("click", speak);
    $("go").addEventListener("click", begin); $("again").addEventListener("click", begin);
    $("home2").addEventListener("click", function () { show("home"); });
    $("submit").addEventListener("click", check);
    $("next").addEventListener("click", function () { if (qn >= ROUND) finish(); else render(); });
  });
  window.ClimbReading = { gen: gen, lang: L, langItem: langItem, readingItem: readingItem, passages: PASS, levels: TOP, state: function () { return { level: level, qn: qn, best: best, cur: cur }; } };
})();
