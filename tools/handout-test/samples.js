"use strict";
// Text in the style of school handouts, for measuring link length. All invented or our own.
const pages = require("./pages.json");
module.exports = pages.filter((p) => p.text.length).map((p) => p.text.join("\n"));
