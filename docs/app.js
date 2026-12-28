/* A receipt for a year of medical costs. The whole model is the price list in model.js, its test is in test.js. */

const person = { age: 41, height: 172, weight: 83, children: 2, smokes: "No", sex: "Female", region: "Southeast" };

const SLIDERS = [
  { key: "age", name: "Age", from: 18, to: 64, unit: "" },
  { key: "height", name: "Height", from: 145, to: 200, unit: "cm" },
  { key: "weight", name: "Weight", from: 42, to: 150, unit: "kg" },
];
const CHOICES = [
  { key: "smokes", name: "Smokes", options: ["No", "Yes"] },
  { key: "children", name: "Children", options: [0, 1, 2, 3, 4, 5] },
  { key: "sex", name: "Sex", options: ["Female", "Male"] },
  { key: "region", name: "Part of the US", options: ["Northwest", "Northeast", "Southwest", "Southeast"] },
];

const CALM = matchMedia("(prefers-reduced-motion: reduce)");
const find = id => document.getElementById(id);
const money = amount => amount.toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 }).replace("-", "−");
const cents = amount => Math.round(amount * 100) / 100;

function make(tag, className, parent, text) {
  const element = document.createElement(tag);
  if (className) element.className = className;
  if (text !== undefined) element.textContent = text;
  parent.append(element);
  return element;
}

// ------------------------------------------------------------ the bill

/* The model was trained on whole numbers, 27.9 counts as 27. */
const bmi = () => Math.floor(person.weight / (person.height / 100) ** 2);

function bill() {
  const smokes = person.smokes === "Yes";
  return [
    { name: "Age", count: person.age, price: PRICES.age, printed: true },
    { name: "BMI", count: bmi(), price: PRICES.bmi, printed: true },
    { name: "Children", count: person.children, price: PRICES.children, printed: person.children > 0 },
    { name: "Smoking", count: Number(smokes), price: PRICES.smoker, printed: smokes },
    { name: "Female", count: Number(person.sex === "Female"), price: PRICES.female, printed: person.sex === "Female" },
    { name: "Southeast", count: Number(person.region === "Southeast"), price: PRICES.southeast, printed: person.region === "Southeast" },
    { name: "Off for everyone", count: 1, price: PRICES.start, printed: true },
  ].map(line => ({ ...line, amount: cents(line.count * line.price) }));
}

// ------------------------------------------------------------ the order form

for (const { key, name, from, to, unit } of SLIDERS) {
  const label = make("label", "slider", find("form"));
  make("span", "name", label, name);
  const value = make("output", "", label);
  const input = make("input", "", label);
  Object.assign(input, { type: "range", min: from, max: to, value: person[key] });
  const show = () => {
    person[key] = input.valueAsNumber;
    value.textContent = `${person[key]} ${unit}`.trim();
    input.style.setProperty("--part", (person[key] - from) / (to - from));
    input.setAttribute("aria-valuetext", value.textContent);
  };
  input.oninput = () => { show(); update(); };
  show();
}

for (const { key, name, options } of CHOICES) {
  const group = make("fieldset", key, find("form"));
  make("legend", "name", group, name);
  for (const option of options) {
    const label = make("label", "", group);
    const input = make("input", "", label);
    Object.assign(input, { type: "radio", name: key, checked: option === person[key] });
    make("span", "", label, option);
    input.onchange = () => { person[key] = option; update(); };
  }
}
make("p", "hint", find("form"), "Only the Southeast has a price of its own. The other three cost the same.");

// ------------------------------------------------------------ the receipt

const lines = bill().map(({ name }) => {
  const box = make("div", `line ${name.split(" ")[0].toLowerCase()}`, find("lines"));
  const inner = make("p", "", box);
  make("span", "item", inner, name);
  return { box, count: make("span", "count", inner), amount: make("span", "amount", inner), shown: 0 };
});
let totalShown = 0, now = [], last = 0, running = false;

function update() {
  now = bill();
  now.forEach((line, i) => {
    lines[i].box.classList.toggle("printed", line.printed);
    lines[i].box.ariaHidden = String(!line.printed);
    if (["Age", "BMI", "Children"].includes(line.name)) lines[i].count.textContent = `${line.count} × ${money(line.price)}`;
  });

  const total = cents(now.reduce((sum, line) => sum + line.amount, 0));
  const smokes = person.smokes === "Yes";
  find("saved").textContent = smokes ? `Without smoking: ${money(total - PRICES.smoker)}` : `You saved ${money(PRICES.smoker)} by not smoking`;
  find("receipt").classList.toggle("below", total < 0);
  drawBarcode(`${person.age}${bmi()}${person.children}${Number(smokes)}`);
  now.total = total;
  if (!running) {
    running = true;
    last = performance.now();
    requestAnimationFrame(roll);
  }
}

/* The amounts roll to their new value, like on a till. */
function roll(time) {
  const part = CALM.matches ? 1 : 1 - Math.exp(-Math.max(0, time - last) / 80);
  last = time;
  running = false;
  const closer = (from, to) => {
    if (Math.abs(to - from) < 3) return to;
    running = true;
    return from + (to - from) * part;
  };
  now.forEach((line, i) => {
    lines[i].shown = closer(lines[i].shown, line.amount);
    lines[i].amount.textContent = money(lines[i].shown);
  });
  totalShown = closer(totalShown, now.total);
  find("total").textContent = find("bar").textContent = money(totalShown);
  moveMarker(totalShown);
  if (running) requestAnimationFrame(roll);
}

/* A real barcode (Code 39) of age, BMI, children and smoking. n is narrow, w is wide, every second one is a gap. */
function drawBarcode(text) {
  const CODES = { 0: "nnnwwnwnn", 1: "wnnwnnnnw", 2: "nnwwnnnnw", 3: "wnwwnnnnn", 4: "nnnwwnnnw", 5: "wnnwwnnnn", 6: "nnwwwnnnn", 7: "nnnwnnwnw", 8: "wnnwnnwnn", 9: "nnwwnnwnn", "*": "nwnnwnwnn" };
  let x = 0, bars = "";
  for (const character of `*${text}*`) {
    [...`${CODES[character]}n`].forEach((width, i) => {
      const size = width === "w" ? 2.6 : 1;
      if (i % 2 === 0) bars += `M${x.toFixed(1)} 0h${size}v30h-${size}z`;
      x += size;
    });
  }
  find("barcode").innerHTML = `<svg viewBox="0 0 ${x.toFixed(1)} 30" preserveAspectRatio="none"><path d="${bars}"/></svg><span>${text}</span>`;
}

// ------------------------------------------------------------ the test: estimates against real bills

const X = { from: -3000, to: 42000 }, Y = { from: 0, to: 64000 };      // dollars
const across = dollars => (dollars - X.from) / (X.to - X.from) * 100;
const up = dollars => 100 - (dollars - Y.from) / (Y.to - Y.from) * 100;
let marker;

function drawChart() {
  const chart = find("chart");
  const plot = make("div", "plot", chart);
  plot.innerHTML = `<svg viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true"><path d="M${across(0)} ${up(0)}L${across(X.to)} ${up(X.to)}"/></svg>`;
  for (const dollars of [0, 20000, 40000, 60000]) make("span", "y", plot, `$${dollars.toLocaleString("en-US")}`).style.top = `${up(dollars)}%`;
  for (const dollars of [0, 10000, 20000, 30000, 40000]) make("span", "x", plot, `$${dollars.toLocaleString("en-US")}`).style.left = `${across(dollars)}%`;
  make("span", "title-y", plot, "Real bill");
  make("span", "title-x", plot, "Estimate");
  const perfect = make("span", "perfect", plot, "perfect");
  perfect.style.cssText = `left:${across(39000)}%; top:${up(39000)}%`;

  make("span", "group heavier", plot, "BMI from 30");
  make("span", "group", plot, "BMI below 30");

  const dots = TEST.map(([estimate, real, smokes, index]) => {
    const dot = make("i", smokes ? "smokes" : "", plot);
    dot.style.cssText = `left:${across(estimate)}%; top:${up(real)}%`;
    return { estimate, real, smokes, index, dot };
  });
  marker = make("div", "marker", plot, "this bill");

  // the nearest dot answers, so nobody has to hit it exactly
  const tip = make("div", "tip", plot);
  let nearest;
  const leave = () => { nearest?.dot.classList.remove("on"); nearest = undefined; tip.classList.remove("on"); };
  plot.onpointermove = event => {
    const area = plot.getBoundingClientRect();
    const away = ({ estimate, real }) => Math.hypot(across(estimate) / 100 * area.width + area.left - event.clientX, up(real) / 100 * area.height + area.top - event.clientY);
    const found = dots.reduce((best, dot) => away(dot) < away(best) ? dot : best);
    leave();
    if (away(found) > 40) return;
    nearest = found;
    found.dot.classList.add("on");
    tip.replaceChildren();
    make("b", "", tip, `$${found.real.toLocaleString("en-US")}`);
    make("span", "", tip, `estimated $${found.estimate.toLocaleString("en-US")}`);
    make("span", "", tip, `${found.smokes ? "smokes" : "doesn't smoke"}, BMI ${found.index}`);
    tip.style.cssText = `left:${across(found.estimate)}%; top:${up(found.real)}%`;
    tip.classList.toggle("left", across(found.estimate) > 65);
    tip.classList.add("on");
  };
  plot.onpointerleave = leave;
}

function moveMarker(total) {
  marker.style.left = `${Math.min(100, Math.max(0, across(total)))}%`;
}

drawChart();
update();
