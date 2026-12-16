// Timeline line-up decks: 8 events each, with the commonly taught year. "about" = an approximate date.
// To add a deck: copy one block, keep 8 events, years as numbers (negative = BCE), no two events in the same year.
window.DECKS = [
  { id: "us", name: "U.S. history", blurb: "From 1776 to the Civil Rights Act", events: [
    { t: "The Declaration of Independence is signed", y: 1776 },
    { t: "The U.S. Constitution is signed", y: 1787 },
    { t: "The Louisiana Purchase doubles the country’s size", y: 1803 },
    { t: "The Civil War begins", y: 1861 },
    { t: "The Statue of Liberty is dedicated", y: 1886 },
    { t: "Women win the right to vote (19th Amendment)", y: 1920 },
    { t: "The Civil Rights Act becomes law", y: 1964 },
    { t: "Apollo 11 lands people on the Moon", y: 1969 },
  ]},
  { id: "inventions", name: "Inventions", blurb: "Printing press to smartphone", events: [
    { t: "Gutenberg’s printing press", y: 1440, about: true },
    { t: "Galileo points a telescope at the sky", y: 1609 },
    { t: "Edward Jenner’s smallpox vaccine", y: 1796 },
    { t: "Alexander Graham Bell patents the telephone", y: 1876 },
    { t: "The Wright brothers’ first powered flight", y: 1903 },
    { t: "Alexander Fleming discovers penicillin", y: 1928 },
    { t: "The World Wide Web opens to the public", y: 1991 },
    { t: "The first iPhone goes on sale", y: 2007 },
  ]},
  { id: "space", name: "Space exploration", blurb: "Sputnik to the James Webb telescope", events: [
    { t: "Sputnik, the first satellite, is launched", y: 1957 },
    { t: "Yuri Gagarin becomes the first person in space", y: 1961 },
    { t: "Apollo 11 lands on the Moon", y: 1969 },
    { t: "The first Space Shuttle flight", y: 1981 },
    { t: "The Hubble Space Telescope is launched", y: 1990 },
    { t: "The first crew moves into the International Space Station", y: 2000 },
    { t: "The Curiosity rover lands on Mars", y: 2012 },
    { t: "The James Webb Space Telescope is launched", y: 2021 },
  ]},
  { id: "colorado", name: "Colorado", blurb: "Gold rush to Denver’s airport", events: [
    { t: "Gold is found near today’s Denver: the Pikes Peak gold rush begins", y: 1858 },
    { t: "Colorado Agricultural College (now Colorado State University) is founded", y: 1870 },
    { t: "Colorado becomes a state: the “Centennial State”", y: 1876 },
    { t: "Katharine Lee Bates writes “America the Beautiful” after visiting Pikes Peak", y: 1893 },
    { t: "Mesa Verde becomes a national park", y: 1906 },
    { t: "Rocky Mountain National Park is created", y: 1915 },
    { t: "The U.S. Air Force Academy moves to Colorado Springs", y: 1958 },
    { t: "Denver International Airport opens", y: 1995 },
  ]},
];
