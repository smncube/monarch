import define1 from "./a2e58f97fd5e8d7c@814.js";

function _1(md){return(
md`# Mapping Monarch Butterflies and Common Milkweed, 2024–2025

*An exploration of recorded monarch butterfly observations, seasonal patterns, and potential habitat relationships across the United States and New England.*

### Following the Monarch

Every year, monarch butterflies (Danaus plexippus) move across landscapes shaped by weather, vegetation, development, and the availability of suitable habitat. Their distinctive orange and black wings make them easy to recognize, but understanding where monarchs live, when they appear, and how their distributions change requires more than individual sightings. It requires looking at patterns across space and time.

This project investigates the geography of recorded monarch butterfly observations during 2024 and 2025, with a closer examination of New England. It asks three questions: Where have monarchs been observed? And how do recorded observations vary across months and states? 

### The Geography of Observation

A map of wildlife observations is more than a picture of a species' distribution. It is also a record of where people have looked, what they have documented, and which observations have entered a scientific database.

By mapping monarch records across the United States, we can examine the broad geographic concentration of documented sightings and investigate how those patterns vary across states. A closer look at New England provides a more focused view of regional variation, where differences in recorded observations can be explored.

### The Data Behind the Map

The occurrence records used in this project come from the Global Biodiversity Information Facility (GBIF), an international research infrastructure that provides open access to biodiversity data from institutions, researchers, and citizen science initiatives.

The analysis focuses on georeferenced records of monarch butterflies within the study period. Geographic coordinates allow the records to be mapped and compared across locations. Dates make it possible to investigate seasonal patterns, while state level information supports regional comparisons.

These records have important limitations. GBIF observations are not evenly distributed across space or time, and a missing record does not establish that a species is absent. `
)}

function _L(require){return(
require("leaflet@1.9.4")
)}

function _leafletCSS(html){return(
html`<link rel="stylesheet" href="https://unpkg.com/leaflet@1.9.4/dist/leaflet.css">`
)}

async function _monarchRaw(FileAttachment,d3)
{
  const text = await FileAttachment("monarch_clean.csv").text();
  return d3.dsvFormat(";").parse(text, d3.autoType);
}


function _6(monarchRaw){return(
monarchRaw[0]
)}

function _monarch(monarchRaw)
{
  const cleanState = raw => {
    if (!raw) return null;
    let s = String(raw)
      .replace(/\s*\([^)]*\)/g, "") 
      .replace(/\s+State$/i, "")     
      .trim();

    if (!s) return null;

    s = s.replace(/\w\S*/g, w => w.charAt(0).toUpperCase() + w.slice(1).toLowerCase());

    const abbrMap = {
      AL: "Alabama", AK: "Alaska", AZ: "Arizona", AR: "Arkansas", CA: "California",
      CO: "Colorado", CT: "Connecticut", DE: "Delaware", FL: "Florida", GA: "Georgia",
      HI: "Hawaii", ID: "Idaho", IL: "Illinois", IN: "Indiana", IA: "Iowa",
      KS: "Kansas", KY: "Kentucky", LA: "Louisiana", ME: "Maine", MD: "Maryland",
      MA: "Massachusetts", MI: "Michigan", MN: "Minnesota", MS: "Mississippi",
      MO: "Missouri", MT: "Montana", NE: "Nebraska", NV: "Nevada", NH: "New Hampshire",
      NJ: "New Jersey", NM: "New Mexico", NY: "New York", NC: "North Carolina",
      ND: "North Dakota", OH: "Ohio", OK: "Oklahoma", OR: "Oregon", PA: "Pennsylvania",
      RI: "Rhode Island", SC: "South Carolina", SD: "South Dakota", TN: "Tennessee",
      TX: "Texas", UT: "Utah", VT: "Vermont", VA: "Virginia", WA: "Washington",
      WV: "West Virginia", WI: "Wisconsin", WY: "Wyoming", DC: "District of Columbia"
    };

    const upper = s.toUpperCase();
    return abbrMap[upper] || s;
  };

  return monarchRaw
    .filter(d => String(d.species || "").toLowerCase().includes("danaus plexippus"))
    .map(d => {
      let parsedMonth = Number(d.month);

      if (!Number.isFinite(parsedMonth) || parsedMonth < 1 || parsedMonth > 12) {
        if (d.eventDate instanceof Date && !isNaN(d.eventDate)) {
          parsedMonth = d.eventDate.getUTCMonth() + 1;
        } else if (d.eventDate) {
          const dt = new Date(String(d.eventDate));
          parsedMonth = !isNaN(dt) ? dt.getUTCMonth() + 1 : NaN;
        }
      }

      return {
        latitude: +d.decimalLatitude,
        longitude: +d.decimalLongitude,
        year: +d.year,
        month: parsedMonth,
        state: cleanState(d.stateProvince),
        species: "Danaus plexippus"
      };
    })
    .filter(d =>
      Number.isFinite(d.latitude) &&
      Number.isFinite(d.longitude) &&
      Number.isFinite(d.year) &&
      Number.isFinite(d.month) &&
      d.month >= 1 &&
      d.month <= 12 &&
      d.year >= 2023 &&
      d.year <= 2025 &&
      d.latitude !== 0 &&
      d.longitude !== 0
    );
}


function _monarchTheme(html){return(
html`<style>
  body, .observablehq {
    background-color: #FDF8F2;
    color: #1A1412;
  }
  h1, h2, h3 {
    color: #1A1412;
    border-bottom: 2px solid #F47B20;
    padding-bottom: 4px;
  }
  select, input[type="range"] {
    accent-color: #F47B20;
    border: 1.5px solid #1A1412;
    border-radius: 6px;
    background: #FFFFFF;
    color: #1A1412;
  }
</style>`
)}

function _selectedYear(Inputs){return(
Inputs.select(
  ["2023-2025", 2023, 2024, 2025],
  {
    label: "Observation year",
    value: "All years"
  }
)
)}

function _selectedMonth(Inputs){return(
Inputs.select(
  new Map([
    ["All months", null],
    ["Jan", 1],
    ["Feb", 2],
    ["Mar", 3],
    ["Apr", 4],
    ["May", 5],
    ["Jun", 6],
    ["Jul", 7],
    ["Aug", 8],
    ["Sep", 9],
    ["Oct", 10],
    ["Nov", 11],
    ["Dec", 12],
   ]),
  {
    label: "Observation month",
    value: null
  }
)
)}

function _selectedState(Inputs,monarch){return(
Inputs.select(
  ["All", ...new Set(monarch.map(d => d.state).filter(Boolean).sort())],
  { label: "State:",
    value: "All"}
)
)}

function _filteredData(monarch,selectedYear,selectedMonth,selectedState){return(
monarch.filter(d => {
  const matchesYear = typeof selectedYear !== "number" || d.year === selectedYear;
  const matchesMonth = selectedMonth === null || d.month === selectedMonth;
  const matchesState = selectedState === "All" || d.state === selectedState;

  return matchesYear && matchesMonth && matchesState;
})
)}

function* _map(DOM,L,filteredData)
{
  const container = DOM.element("div", {
    style: "height: 600px; width: 100%;"
  });

  yield container;

  const map = L.map(container).setView([43.5, -71.5], 6);

  L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", {
    attribution: "&copy; OpenStreetMap contributors",
    maxZoom: 18
  }).addTo(map);

  const monarchLayer = L.layerGroup();
  
  filteredData.forEach(d => {
    const marker = L.circleMarker([d.latitude, d.longitude], {
      radius: 4.5,
      color: "#1A1412",
      fillColor: "#F47B20",
      fillOpacity: 0.65,
      weight: 1
    });

    marker.bindPopup(`
      <strong>${d.species}</strong><br>
      Year: ${d.year}<br>
      State: ${d.state || "Not recorded"}<br>
      Latitude: ${d.latitude.toFixed(4)}<br>
      Longitude: ${d.longitude.toFixed(4)}
    `);

    marker.addTo(monarchLayer);
  });

  monarchLayer.addTo(map);

  L.control.layers(
    null,
    {
      "Monarch butterflies": monarchLayer
    },
    { collapsed: false }
  ).addTo(map);

  L.control.scale().addTo(map);
}


function _annualCounts(d3,monarch){return(
d3.rollups(
  monarch.filter(d => d.year >= 2023 && d.year <= 2025),
  records => records.length,
  d => d.year
).map(([year, count]) => ({
  year,
  species: "Monarch butterfly",
  count
})).sort((a, b) => d3.ascending(a.year, b.year))
)}

function _15(md){return(
md`### Monthly Monarch Occurrences by Year — New England, 2023–2025

Monarch activity changes throughout the year. In New England, seasonal temperatures and the timing of migration influence when monarchs are likely to be observed. Monthly records provide a way to examine these seasonal rhythms and compare recorded activity between years.

The visualization groups observations by calendar month and year, allowing readers to compare the timing and magnitude of recorded sightings. Months with no records are retained as zero count months so that the annual patterns can be read continuously across the calendar.

The important question is not simply which month has the highest number of records. It is whether the timing of recorded observations appears consistent across years, whether some seasons have more observations than others, and where the patterns diverge.`
)}

function _monthlyTimeline(d3,monarch)
{
  const countsMap = d3.rollup(
    monarch,
    records => records.length,
    d => `${d.year}-${d.month}`
  );

  const years = [2023, 2024, 2025];
  const months = d3.range(1, 13);

  return years.flatMap(year =>
    months.map(month => ({
      date: new Date(year, month - 1, 1),
      species: "Monarch butterfly",
      count: countsMap.get(`${year}-${month}`) ?? 0
    }))
  );
}


function _17(Plot,monthlyTimeline){return(
Plot.plot({
  title: "Monthly Monarch Butterfly Occurrences Over Time",
  subtitle: "New England, Jan 2023 – Dec 2025",
  width: 800,
  height: 400,

  x: {
    label: "Month",
    type: "utc",
    tickFormat: "%b %Y"
  },

  y: {
    label: "Number of records",
    grid: true,
    zero: true
  },

  color: {
    domain: ["Monarch butterfly"],
    range: ["#F7A81B", "#F47B20", "#1A1412"],
    legend: true
  },

  marks: [
    Plot.lineY(monthlyTimeline, {
      x: "date",
      y: "count",
      stroke: "species",
      strokeWidth: 2.5
    }),
    Plot.dot(monthlyTimeline, {
      x: "date",
      y: "count",
      fill: "species",
      r: 3.5,
      tip: true
    }),
    Plot.ruleY([0])
  ]
})
)}

function _18(md){return(
md`### Recorded Occurrences by New England State

Geographic patterns can look very different when the national picture is divided into smaller regions. Comparing recorded occurrences across Connecticut, Maine, Massachusetts, New Hampshire, Rhode Island, and Vermont allows us to examine how documented monarch observations are distributed across New England. `
)}

function _stateMonthCounts(d3,monarch)
{
  const stateOrder = [
    "Maine",
    "New Hampshire",
    "Vermont",
    "Massachusetts",
    "Rhode Island",
    "Connecticut"
  ];

  const grouped = d3.rollups(
    monarch.filter(d => stateOrder.includes(d.state)),
    v => v.length,
    d => d.state,
    d => d.month
  );

  return grouped.flatMap(([state, months]) =>
    months.map(([month, count]) => ({ state, month, count }))
  );
}


function _20(Plot,monarch){return(
Plot.plot({
  title: "Monthly Monarch Butterfly Occurrences Over Time",
  subtitle: "New England, Jan 2024 – Dec 2025",
  width: 800,
  height: 400,
  y: { label: "Number of records", grid: true, zero: true },
  marks: [
    Plot.lineY(monarch, Plot.binX({ y: "count" }, {
      x: d => new Date(Date.UTC(d.year, d.month - 1, 1)),
      interval: "month",
      stroke: "#F47B20",
      strokeWidth: 2.5,
      tip: true
    })),
    Plot.dot(monarch, Plot.binX({ y: "count" }, {
      x: d => new Date(Date.UTC(d.year, d.month - 1, 1)),
      interval: "month",
      fill: "#F47B20",
      r: 3.5
    })),
    Plot.ruleY([0])
  ]
})
)}

function _butterflyCursor(html,invalidation,md)
{
  const existing = document.getElementById("monarch-cursor-follower");
  if (existing) existing.remove();

  const follower = html`<div id="monarch-cursor-follower" style="
    position: fixed;
    top: 0;
    left: 0;
    width: 44px;
    height: 44px;
    pointer-events: none;
    z-index: 9999;
    transform: translate(-100px, -100px);
    filter: drop-shadow(0 3px 5px rgba(26, 20, 18, 0.25));
  ">
    <svg viewBox="-60 -55 120 110" width="44" height="44" style="overflow: visible;">
      <!-- Left Wing -->
      <g id="monarch-left-wing">
        <path d="M 0,-4 C -20,-42 -54,-46 -56,-18 C -58,-2 -40,10 0,6 Z" fill="#F47B20" stroke="#1A1412" stroke-width="3.5"/>
        <path d="M 0,5 C -32,7 -46,28 -33,44 C -20,54 -6,40 0,20 Z" fill="#F7941D" stroke="#1A1412" stroke-width="3.5"/>
        <path d="M 0,-2 L -50,-20 M 0,1 L -44,-5 M -12,-10 L -36,-32 M 0,10 L -31,36" stroke="#1A1412" stroke-width="2"/>
        <circle cx="-51" cy="-18" r="2.2" fill="#FFFDF9"/>
        <circle cx="-47" cy="-9" r="2" fill="#FFFDF9"/>
        <circle cx="-32" cy="38" r="2" fill="#FFFDF9"/>
        <circle cx="-24" cy="44" r="1.8" fill="#FFFDF9"/>
      </g>
      <!-- Right Wing -->
      <g id="monarch-right-wing">
        <path d="M 0,-4 C 20,-42 54,-46 56,-18 C 58,-2 40,10 0,6 Z" fill="#F47B20" stroke="#1A1412" stroke-width="3.5"/>
        <path d="M 0,5 C 32,7 46,28 33,44 C 20,54 6,40 0,20 Z" fill="#F7941D" stroke="#1A1412" stroke-width="3.5"/>
        <path d="M 0,-2 L 50,-20 M 0,1 L 44,-5 M 12,-10 L 36,-32 M 0,10 L 31,36" stroke="#1A1412" stroke-width="2"/>
        <circle cx="51" cy="-18" r="2.2" fill="#FFFDF9"/>
        <circle cx="47" cy="-9" r="2" fill="#FFFDF9"/>
        <circle cx="32" cy="38" r="2" fill="#FFFDF9"/>
        <circle cx="24" cy="44" r="1.8" fill="#FFFDF9"/>
      </g>
      <!-- Body & Antennae -->
      <ellipse cx="0" cy="5" rx="3.5" ry="22" fill="#1A1412"/>
      <circle cx="-1.3" cy="-5" r="1.1" fill="#FFFDF9"/>
      <circle cx="1.3" cy="-5" r="1.1" fill="#FFFDF9"/>
      <path d="M -1,-12 Q -6,-24 -12,-25 M 1,-12 Q 6,-24 12,-25" stroke="#1A1412" stroke-width="1.6" fill="none" stroke-linecap="round"/>
    </svg>
  </div>`;

  document.body.appendChild(follower);

  const leftWing = follower.querySelector("#monarch-left-wing");
  const rightWing = follower.querySelector("#monarch-right-wing");

  let targetX = -100, targetY = -100;
  let currentX = -100, currentY = -100;
  let angle = 0;
  let flapPhase = 0;
  let speedBoost = 0;
  let animId;

  const onMouseMove = e => {
    targetX = e.clientX + 18;
    targetY = e.clientY - 18;
    speedBoost = 0.28;
  };

  window.addEventListener("mousemove", onMouseMove);

  const animate = () => {
    const dx = targetX - currentX;
    const dy = targetY - currentY;
    currentX += dx * 0.12;
    currentY += dy * 0.12;

    if (Math.hypot(dx, dy) > 0.5) {
      const desiredAngle = Math.atan2(dy, dx) * (180 / Math.PI) + 90;
      angle += (desiredAngle - angle) * 0.15;
    }

    flapPhase += 0.14 + speedBoost;
    speedBoost *= 0.94;

    const wingScale = 0.32 + 0.68 * Math.abs(Math.sin(flapPhase));
    leftWing.setAttribute("transform", `scale(${wingScale}, 1)`);
    rightWing.setAttribute("transform", `scale(${wingScale}, 1)`);  follower.style.transform = `translate(${currentX - 22}px, ${currentY - 22}px) rotate(${angle.toFixed(1)}deg)`;
    animId = requestAnimationFrame(animate);
  };

  animId = requestAnimationFrame(animate);

  invalidation.then(() => {
    cancelAnimationFrame(animId);
    window.removeEventListener("mousemove", onMouseMove);
    follower.remove();
  });

  return md`*Monarch butterfly cursor follower active — move your mouse across the notebook!*`;
}


export default function define(runtime, observer) {
  const main = runtime.module();
  function toString() { return this.url; }
  const fileAttachments = new Map([
    ["monarch_clean.csv", {url: new URL("./files/c2ae757102bf2f873b451c86f0ca04beabc850b9d3985891dfaeed7017ae371b529b57621eeadad9bda9a4c5d6c6c01a61bb94ce074dd1603501f79dd2367a6d.csv", import.meta.url), mimeType: "text/csv", toString}]
  ]);
  main.builtin("FileAttachment", runtime.fileAttachments(name => fileAttachments.get(name)));
  main.variable(observer()).define(["md"], _1);
  main.variable(observer("L")).define("L", ["require"], _L);
  main.variable(observer("leafletCSS")).define("leafletCSS", ["html"], _leafletCSS);
  const child1 = runtime.module(define1);
  main.import("Inputs", child1);
  main.variable(observer("monarchRaw")).define("monarchRaw", ["FileAttachment","d3"], _monarchRaw);
  main.variable(observer()).define(["monarchRaw"], _6);
  main.variable(observer("monarch")).define("monarch", ["monarchRaw"], _monarch);
  main.variable(observer("monarchTheme")).define("monarchTheme", ["html"], _monarchTheme);
  main.variable(observer("viewof selectedYear")).define("viewof selectedYear", ["Inputs"], _selectedYear);
  main.variable(observer("selectedYear")).define("selectedYear", ["Generators", "viewof selectedYear"], (G, _) => G.input(_));
  main.variable(observer("viewof selectedMonth")).define("viewof selectedMonth", ["Inputs"], _selectedMonth);
  main.variable(observer("selectedMonth")).define("selectedMonth", ["Generators", "viewof selectedMonth"], (G, _) => G.input(_));
  main.variable(observer("viewof selectedState")).define("viewof selectedState", ["Inputs","monarch"], _selectedState);
  main.variable(observer("selectedState")).define("selectedState", ["Generators", "viewof selectedState"], (G, _) => G.input(_));
  main.variable(observer("filteredData")).define("filteredData", ["monarch","selectedYear","selectedMonth","selectedState"], _filteredData);
  main.variable(observer("map")).define("map", ["DOM","L","filteredData"], _map);
  main.variable(observer("annualCounts")).define("annualCounts", ["d3","monarch"], _annualCounts);
  main.variable(observer()).define(["md"], _15);
  main.variable(observer("monthlyTimeline")).define("monthlyTimeline", ["d3","monarch"], _monthlyTimeline);
  main.variable(observer()).define(["Plot","monthlyTimeline"], _17);
  main.variable(observer()).define(["md"], _18);
  main.variable(observer("stateMonthCounts")).define("stateMonthCounts", ["d3","monarch"], _stateMonthCounts);
  main.variable(observer()).define(["Plot","monarch"], _20);
  main.variable(observer("butterflyCursor")).define("butterflyCursor", ["html","invalidation","md"], _butterflyCursor);
  return main;
}
