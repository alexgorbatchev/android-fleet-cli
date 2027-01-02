// glossary/entries.ts
var title = "Android Fleet Glossary";
var intro = "Use a name or code to ask for changes, like “Make P01 narrower.” Each example lists what you can adjust.";
var app = { name: "Android Fleet" };
var size = { width: 480, height: 288 };
var groups = {
  G: "Whole page",
  R: "Waiting for you",
  P: "Phones",
  L: "Loans",
  A: "Access"
};
var entries = [
  {
    code: "G01",
    name: "Page title",
    description: "The fleet name and mark, in the header that stays in view while you scroll.",
    adjustments: [["Placement", "Stays visible at the top as the page scrolls."]],
    keywords: "header heading top"
  },
  {
    code: "G02",
    name: "Sections",
    description: "Switches between Phones, Loans and Access. Loans shows how many are current or waiting.",
    adjustments: [["Counts", "Only Loans has a count."]],
    keywords: "tabs navigation switch menu"
  },
  {
    code: "G03",
    name: "Theme switch",
    description: "Chooses a light or dark page, or follows the device. Open it in the header.",
    adjustments: [["Preference", "The browser remembers your choice."]],
    keywords: "dark mode light appearance menu"
  },
  {
    code: "G04",
    name: "Lost connection",
    description: "Appears when the page cannot reach the server or your sign-in ended. The last known phones and loans stay below it.",
    adjustments: [["Old data", "Stays as it was now; it could fade so that nobody takes it for current."]],
    keywords: "error offline not responding retry stale"
  },
  {
    code: "G05",
    name: "Mobile navigation",
    description: "Switches sections from the bottom of the window on narrow screens.",
    adjustments: [["Placement", "Moves to the header when the screen is wider."]],
    keywords: "bottom bar tabs mobile navigation"
  },
  {
    code: "R01",
    name: "Sign-in request",
    description: "Someone wants to use the fleet and waits for your answer. Compare its code with the one the computer shows before approving.",
    adjustments: [
      ["Code", "Shown on its own for comparison."],
      ["Choices", "Both kinds of approval show now; the cloud one could hide until a phone is off your home network."]
    ],
    keywords: "approve login code access cloud agent machine refuse notice"
  },
  {
    code: "R02",
    name: "Longer loan request",
    description: "An agent asks to keep a phone longer than usual and says why. It keeps the usual time meanwhile.",
    adjustments: [["Amount", "Allows exactly what was asked now; it could let you choose a shorter time."]],
    keywords: "time extension approve limit hold more minutes"
  },
  {
    code: "R03",
    name: "Expired sign-in link",
    description: "Shown when you open a sign-in link that was answered already or is too old.",
    adjustments: [["Leaving", "Stays until you reload now; it could have a button that closes it."]],
    keywords: "warning old link stale code"
  },
  {
    code: "R04",
    name: "Folded request",
    description: "On narrow screens, tap a request to see its details and answer it. A direct sign-in link opens its request.",
    adjustments: [["Direct link", "A sign-in link keeps its request open when you arrive."]],
    keywords: "pending mobile expand approval"
  },
  {
    code: "P01",
    name: "Phone card",
    description: "One phone with its last picture, state, model, battery and computer. Every phone in the fleet has one, and so does an emulator while it is on loan.",
    adjustments: [
      ["Order", "In the order they were added now; phones in use or in trouble could come first."],
      ["Width", "Several beside each other on a wide window; each could take a full row."],
      ["Details", "Model, battery and computer now; features or graphics could be added."]
    ],
    keywords: "device tile box"
  },
  {
    code: "P02",
    name: "Phone picture",
    description: "The last picture of the phone’s screen, in a frame. A connected phone offers Watch to open the live view.",
    adjustments: [
      ["Size", "Above the text on wide cards and beside it on narrow cards."],
      ["Age", "Not shown now; the card could say when the picture was taken."]
    ],
    keywords: "screenshot preview thumbnail screen image"
  },
  {
    code: "P03",
    name: "State label",
    description: "An icon with a few words that say how a phone, loan or step is doing. Its color and icon tell apart free, busy, in trouble and switched off.",
    adjustments: [["Emphasis", "Colored text now; it could be a filled badge that stands out more."]],
    keywords: "status badge free lent paused unplugged color icon"
  },
  {
    code: "P04",
    name: "Current loan on a phone",
    description: "Who has the phone, why, and their work reference if supplied. Its link opens the loan.",
    adjustments: [["Ending", "Only inside the loan now; the card could end it directly."]],
    keywords: "borrower task due back show loan link"
  },
  {
    code: "P05",
    name: "Phone actions",
    description: "The menu on each phone card for its live view, details, a new picture, its name, pausing and removing. An emulator has no name to change and cannot be paused or removed.",
    adjustments: [["Reach", "All in the menu now; pausing could be a button on the card."]],
    keywords: "menu dots more pause resume rename remove details"
  },
  {
    code: "P06",
    name: "New phone notice",
    description: "A phone that was plugged in but is not in the fleet. It says what is still missing, or offers to add the phone.",
    adjustments: [["Placement", "Above the phone cards now; it could join the requests at the top."]],
    keywords: "add phone unauthorized debugging allow plug"
  },
  {
    code: "P07",
    name: "Connect guide",
    description: "The steps for a new phone, opened with Connect a phone. The last two are ticked off by themselves as they happen.",
    adjustments: [
      ["Pace", "All steps at once now; it could show one at a time."],
      ["Help", "Words only now; steps could carry pictures of the phone's settings."]
    ],
    keywords: "onboarding setup steps instructions wizard usb debugging"
  },
  {
    code: "P08",
    name: "Phone details",
    description: "Everything an agent can ask a phone for, such as its Android version, graphics and features.",
    adjustments: [["Features", "A tree by family now, with the hardware open; a field could search it."]],
    keywords: "serial model memory processor screen build facts specifications"
  },
  {
    code: "P09",
    name: "Phone name dialog",
    description: "Asks for the name agents use for a phone, when you add or rename it.",
    adjustments: [["Checks", "Complains after saving now; it could say while you type that a name is taken."]],
    keywords: "rename add form input"
  },
  {
    code: "P10",
    name: "No phones yet",
    description: "Takes the place of the phone cards while the fleet is empty, with the button that opens the connect guide.",
    adjustments: [["Content", "One button now; the steps of the guide could show here directly."]],
    keywords: "empty state blank first start"
  },
  {
    code: "P11",
    name: "Live view",
    description: "The phone's screen, header and controls share one centered frame. The header shows the phone name, status or holder, available action and Close. Once you use the phone, your mouse, fingers and keyboard work on the picture.",
    adjustments: [
      ["Size", "Fills the window now; it could be a panel beside the phone cards."],
      [
        "Surroundings",
        "The phone name and Close sit at the picture edges. The controls can use the side gutters on short screens."
      ]
    ],
    keywords: "video stream mirror watch screen control remote"
  },
  {
    code: "P12",
    name: "Take over",
    description: "Opens the form to take the phone as it is. A free phone offers Use this phone.",
    adjustments: [["Reason", "Everyone entering a loan from the live view must give a reason."]],
    keywords: "use phone control end loan hand"
  },
  {
    code: "P13",
    name: "Phone controls",
    description: "Back, Home, Recent, Power and Type appear when the phone is in your hands. Type opens the field for sending text.",
    adjustments: [
      ["Labels", "Icons with tooltips now; the labels could always be visible."],
      ["Placement", "One row below the picture at every width, with room for touch targets on short screens."]
    ],
    keywords: "navigation back home recent power type keyboard finish give back"
  },
  {
    code: "P14",
    name: "Waiting for the phone’s screen",
    description: "Appears if the first picture takes a few seconds. It shows how to wake the screen and offers another connection attempt. The picture appears when the phone sends it.",
    adjustments: [["Timing", "Shows after five seconds without a picture."]],
    keywords: "asleep wake power video retry"
  },
  {
    code: "P15",
    name: "Typing on the phone",
    description: "Choose Type to open and focus the text field. Send enters the text on the phone. Hide typing keeps your draft.",
    adjustments: [["Visibility", "Hidden until you choose Type."]],
    keywords: "type text send keyboard"
  },
  {
    code: "P16",
    name: "Finish using the phone",
    description: "Opens from Finish in the header. The confirmation explains cleanup and the automatic return after closing the live view.",
    adjustments: [["Timing", "Cleanup starts when you confirm or 10 minutes after you close the live view."]],
    keywords: "return cleanup release cancel confirmation"
  },
  {
    code: "P17",
    name: "Live control error",
    description: "Appears over the top of the picture when a phone action fails. Dismiss it with the close button on the strip.",
    adjustments: [["Visibility", "Stays in view until you dismiss it."]],
    keywords: "alert error gesture command failed"
  },
  {
    code: "P18",
    name: "Phone counts",
    description: "Shows at a glance how many phones are ready, in use, or unavailable.",
    adjustments: [["States", "Only states with phones are shown."]],
    keywords: "dashboard fleet status counts ready busy offline"
  },
  {
    code: "P19",
    name: "Phone use form",
    description: "Requires a reason before you take or use a phone. You can add a thread link, issue link, or ticket number.",
    adjustments: [["Reference", "Optional in the web form."]],
    keywords: "takeover reason work reference form"
  },
  {
    code: "P20",
    name: "Current holder in live view",
    description: "The header shows the holder's name. Select it to see the reason, work reference and due time.",
    adjustments: [["Placement", "Details open over the frame on mobile and desktop."]],
    keywords: "live screen borrower owner task reference"
  },
  {
    code: "L01",
    name: "Loan row",
    description: "One loan with its task, state, borrower and phone picture. Current loans come first under Now, finished ones under Earlier.",
    adjustments: [
      ["Density", "Three lines each now; finished loans could take one."],
      ["Test results", "Inside the loan now; the row could say how many tests passed."]
    ],
    keywords: "history list line queue waiting entry"
  },
  {
    code: "L02",
    name: "Loan panel",
    description: "Slides in from the right with everything about one loan, when you choose it.",
    adjustments: [["Width", "About half of a wide window; it could fill it for long output."]],
    keywords: "sheet drawer side details"
  },
  {
    code: "L03",
    name: "Loan facts",
    description: "Who borrowed the phone and why, who took it over, what it had to have, and when it is due back.",
    adjustments: [["Time left", "Says when it is due now; it could show the time used as a bar."]],
    keywords: "borrower needs requested due back summary"
  },
  {
    code: "L04",
    name: "Step",
    description: "One thing that was done on the phone, with its result, how long it took and any failed tests.",
    adjustments: [
      ["Order", "Latest first now; it could run from first to last."],
      ["Failed tests", "All listed now; they could fold when there are many."]
    ],
    keywords: "job command install test result failure screenshot"
  },
  {
    code: "L05",
    name: "Step output",
    description: "What a step printed, opened with Show output. It grows while the step runs.",
    adjustments: [["Height", "Scrolls inside a limited box now; it could show its full length."]],
    keywords: "log console text terminal"
  },
  {
    code: "L06",
    name: "End loan button",
    description: "Takes the phone back from an agent after asking you once more. For a loan in line it says Take out of line.",
    adjustments: [["Message", "Agents hear only that you ended it; it could let you add a reason."]],
    keywords: "stop cancel take back kill footer"
  },
  {
    code: "A01",
    name: "Machine with phones",
    description: "A computer that offers its phones to the fleet, with its version, whether it is connected and which emulators it can run.",
    adjustments: [["Phones", "Not listed now; it could name the phones plugged into it."]],
    keywords: "host computer usb server connected"
  },
  {
    code: "A02",
    name: "Borrower",
    description: "A machine, cloud agent or access key that may borrow phones, which phones it may use, and when it was last used.",
    adjustments: [["Order", "Oldest first now; the last used could come first."]],
    keywords: "sign-in access remove cancel key laptop last used"
  },
  {
    code: "A03",
    name: "Access key dialog",
    description: "Names a new key for a sandbox that is thrown away, then shows the key one time.",
    adjustments: [["Lifetime", "Until you cancel it now; it could offer an end date."]],
    keywords: "token create make secret sandbox"
  }
];

// glossary/screens.ts
var screens = [
  {
    "name": "Phones",
    "file": "phones.webp",
    "width": 1280,
    "height": 800,
    "parts": [
      {
        "code": "G01",
        "x": 0,
        "y": 0,
        "width": 1280,
        "height": 57
      },
      {
        "code": "G02",
        "x": 208,
        "y": 0,
        "width": 325,
        "height": 56
      },
      {
        "code": "R01",
        "x": 904,
        "y": 121,
        "width": 352,
        "height": 307
      },
      {
        "code": "R02",
        "x": 904,
        "y": 440,
        "width": 352,
        "height": 181
      },
      {
        "code": "P01",
        "x": 24,
        "y": 205,
        "width": 275,
        "height": 583
      },
      {
        "code": "P04",
        "x": 25,
        "y": 697,
        "width": 273,
        "height": 90
      },
      {
        "code": "P06",
        "x": 24,
        "y": 125,
        "width": 856,
        "height": 64
      }
    ]
  },
  {
    "name": "Loans",
    "file": "loans.webp",
    "width": 1280,
    "height": 800,
    "parts": [
      {
        "code": "G01",
        "x": 0,
        "y": 0,
        "width": 1280,
        "height": 57
      },
      {
        "code": "G02",
        "x": 208,
        "y": 0,
        "width": 325,
        "height": 56
      },
      {
        "code": "R01",
        "x": 904,
        "y": 121,
        "width": 352,
        "height": 307
      },
      {
        "code": "R02",
        "x": 904,
        "y": 440,
        "width": 352,
        "height": 181
      },
      {
        "code": "L01",
        "x": 25,
        "y": 122,
        "width": 854,
        "height": 88
      }
    ]
  },
  {
    "name": "Live view",
    "file": "live-view.webp",
    "width": 1280,
    "height": 800,
    "parts": [
      {
        "code": "P11",
        "x": 0,
        "y": 0,
        "width": 1280,
        "height": 800
      },
      {
        "code": "P12",
        "x": 676,
        "y": 6,
        "width": 78,
        "height": 24
      }
    ]
  },
  {
    "name": "One loan",
    "file": "one-loan.webp",
    "width": 1280,
    "height": 800,
    "parts": [
      {
        "code": "L02",
        "x": 640,
        "y": 0,
        "width": 640,
        "height": 800
      },
      {
        "code": "L03",
        "x": 657,
        "y": 97,
        "width": 606,
        "height": 176
      },
      {
        "code": "L04",
        "x": 684,
        "y": 404,
        "width": 579,
        "height": 114
      },
      {
        "code": "L06",
        "x": 657,
        "y": 755,
        "width": 606,
        "height": 28
      }
    ]
  },
  {
    "name": "Access",
    "file": "access.webp",
    "width": 1280,
    "height": 800,
    "parts": [
      {
        "code": "G01",
        "x": 0,
        "y": 0,
        "width": 1280,
        "height": 57
      },
      {
        "code": "G02",
        "x": 208,
        "y": 0,
        "width": 325,
        "height": 56
      },
      {
        "code": "R01",
        "x": 904,
        "y": 121,
        "width": 352,
        "height": 307
      },
      {
        "code": "R02",
        "x": 904,
        "y": 440,
        "width": 352,
        "height": 181
      },
      {
        "code": "A01",
        "x": 25,
        "y": 122,
        "width": 854,
        "height": 63
      },
      {
        "code": "A02",
        "x": 25,
        "y": 301,
        "width": 854,
        "height": 63
      }
    ]
  }
];

// glossary/src/labels.ts
function overlap(a, b) {
  return Math.max(0, Math.min(a.x + a.width, b.x + b.width) - Math.max(a.x, b.x)) * Math.max(0, Math.min(a.y + a.height, b.y + b.height) - Math.max(a.y, b.y));
}
function detail(image, width, height) {
  const canvas = Object.assign(document.createElement("canvas"), { width, height });
  const context = canvas.getContext("2d", { willReadFrequently: true });
  if (!context)
    return () => 0;
  context.drawImage(image, 0, 0, width, height);
  const { data } = context.getImageData(0, 0, width, height);
  const differs = (a, b) => Math.abs(data[a] - data[b]) + Math.abs(data[a + 1] - data[b + 1]) + Math.abs(data[a + 2] - data[b + 2]) > 60;
  return (spot) => {
    let busy = 0;
    const [left, top] = [Math.floor(spot.x), Math.floor(spot.y)];
    const [right, bottom] = [Math.min(width - 1, left + spot.width), Math.min(height - 1, top + spot.height)];
    for (let y = top;y < bottom; y++) {
      for (let x = left;x < right; x++) {
        const at = 4 * (y * width + x);
        if (differs(at, at + 4) || differs(at, at + 4 * width))
          busy++;
      }
    }
    return busy / (spot.width * spot.height);
  };
}
function around({ x, y, width, height }) {
  return { x: x - 8, y: y - 8, width: width + 16, height: height + 16 };
}
function* spots(box, { width, height }) {
  const right = box.x + box.width;
  const bottom = box.y + box.height;
  for (let x = box.x;x <= Math.max(box.x, right - width); x += 6) {
    for (const y of [box.y, box.y - height, bottom - height, bottom])
      yield { x, y, width, height };
  }
  for (let y = box.y;y <= Math.max(box.y, bottom - height); y += 6) {
    for (const x of [box.x, box.x - width, right - width, right])
      yield { x, y, width, height };
  }
}
function placeLabels(map) {
  const image = map.querySelector("img");
  const { clientWidth: width, clientHeight: height } = map;
  if (!width || !image?.naturalWidth)
    return;
  const busy = detail(image, width, height);
  const parts = [...map.querySelectorAll(".part")].flatMap((part) => {
    const label = part.querySelector("strong");
    if (!label)
      return [];
    return [
      {
        label,
        box: { x: part.offsetLeft, y: part.offsetTop, width: part.offsetWidth, height: part.offsetHeight }
      }
    ];
  });
  const placed = [];
  const ordered = [...parts].sort((a, b) => a.box.width * a.box.height - b.box.width * b.box.height);
  for (const { label, box } of ordered) {
    const size = { width: label.offsetWidth, height: label.offsetHeight };
    const area = size.width * size.height;
    if (!area)
      continue;
    let best;
    for (const spot of spots(box, size)) {
      if (spot.x < 0 || spot.y < 0 || spot.x + spot.width > width || spot.y + spot.height > height)
        continue;
      const others = parts.filter((other) => other.box !== box);
      const cost = 8 * busy(spot) + placed.reduce((sum, other) => sum + 10 * overlap(spot, other) / area, 0) + others.reduce((sum, other) => {
        const holdsBoth = overlap(other.box, box) >= box.width * box.height && overlap(other.box, spot) >= area;
        return sum + (holdsBoth ? 0 : 2 * overlap(spot, around(other.box)) / area);
      }, 0) + 0.3 * (spot.x - box.x + Math.abs(spot.y - box.y)) / (box.width + box.height);
      if (!best || cost < best.cost)
        best = { ...spot, cost };
    }
    if (!best)
      continue;
    placed.push(best);
    label.style.left = `${best.x - box.x}px`;
    label.style.top = `${best.y - box.y}px`;
  }
}

// glossary/src/previews.ts
function previews(onChange) {
  const items = new Map;
  let hidden = false;
  function update(item) {
    const { video, toggle, name } = item;
    const play = item.enabled && item.visible && !hidden;
    toggle.classList.toggle("playing", play);
    toggle.setAttribute("aria-label", `${play ? "Pause " : "Play "}${name}`);
    toggle.querySelector("use")?.setAttribute("href", play ? "#pause" : "#play");
    if (play) {
      if (video.error)
        video.load();
      if (!video.src)
        video.src = item.source;
      video.play().catch((error) => {
        if (error instanceof Error && error.name === "AbortError")
          return;
        item.enabled = false;
        update(item);
        changed();
      });
      return;
    }
    video.pause();
    if (!item.visible && video.src) {
      video.removeAttribute("src");
      video.load();
    }
  }
  function changed() {
    onChange([...items.values()].some((item) => item.enabled));
  }
  return {
    add(card, source, name, enabled) {
      const toggle = card.querySelector(".toggle");
      const video = card.querySelector("video");
      if (!toggle || !video)
        return;
      const item = { name, source, toggle, video, enabled, visible: false };
      items.set(card, item);
      toggle.onclick = () => {
        item.enabled = !item.enabled;
        update(item);
        changed();
      };
      update(item);
    },
    visible(card, visible) {
      const item = items.get(card);
      if (!item)
        return;
      item.visible = visible;
      update(item);
    },
    hide(value) {
      hidden = value;
      for (const item of items.values())
        if (item.visible)
          update(item);
    },
    all(enabled) {
      for (const item of items.values()) {
        item.enabled = enabled;
        update(item);
      }
      changed();
    }
  };
}

// glossary/src/search.ts
var alike = [
  ["graph", "chart", "plot"],
  ["popup", "dialog", "modal", "popover"],
  ["dropdown", "menu", "select"],
  ["toggle", "switch", "checkbox"],
  ["tab", "segment"],
  ["toast", "notification", "snackbar", "banner"],
  ["sidebar", "drawer", "side panel"],
  ["header", "title bar", "top bar"],
  ["spinner", "loading", "progress"],
  ["badge", "pill", "tag", "chip"],
  ["picture", "image", "photo", "thumbnail"],
  ["delete", "remove"],
  ["color", "colour"]
];
function normalize(text) {
  return text.toLowerCase().replaceAll(/[#-]/g, " ").trim();
}
function singular(word) {
  return word.length > 3 && /[^s]s$/.test(word) ? word.slice(0, -1) : word;
}
function search(entries, groups, query, group = "") {
  const inGroup = entries.filter(({ code }) => code.startsWith(group));
  const words = normalize(query).split(/\s+/).filter(Boolean).map(singular);
  if (!words.length)
    return { found: inGroup, closest: false };
  const scored = inGroup.map((entry) => {
    const { code, name, description, adjustments, keywords = "" } = entry;
    const text = normalize([code, groups[code[0]] ?? "", name, description, ...adjustments.flat(), keywords].join(" "));
    const matched = words.filter((word) => (alike.find((set) => set.includes(word)) ?? [word]).some((other) => text.includes(other)));
    return { entry, count: matched.length };
  });
  const most = Math.max(0, ...scored.map(({ count }) => count));
  const found = most ? scored.filter(({ count }) => count === most).map(({ entry }) => entry) : [];
  return { found, closest: most > 0 && most < words.length };
}

// glossary/src/viewer.ts
function viewer({ list, onOpen }) {
  const dialog = document.getElementById("viewer");
  const heading = dialog.querySelector("h2");
  const figure = dialog.querySelector("figure");
  let current;
  function show(entry) {
    current = entry;
    const { code, name, clip } = entry;
    const codeElement = heading.querySelector("strong");
    const nameElement = heading.querySelector("span");
    if (codeElement)
      codeElement.textContent = code;
    if (nameElement)
      nameElement.textContent = name;
    if (clip) {
      const video = document.createElement("video");
      Object.assign(video, { muted: true, loop: true, autoplay: true, controls: true, playsInline: true });
      video.poster = `media/${code}.webp`;
      video.src = `media/${code}.webm`;
      figure.replaceChildren(video);
    } else {
      const image = document.createElement("img");
      image.src = `media/${code}.webp`;
      image.alt = name;
      figure.replaceChildren(image);
    }
  }
  function step(by) {
    const entries = list();
    if (!entries.length || !current)
      return;
    show(entries[(entries.indexOf(current) + by + entries.length) % entries.length]);
  }
  const previous = document.getElementById("previous");
  const next = document.getElementById("next");
  const close = document.getElementById("close");
  if (previous)
    previous.onclick = () => step(-1);
  if (next)
    next.onclick = () => step(1);
  if (close)
    close.onclick = () => dialog.close();
  figure.onclick = (event) => {
    if (event.target === figure)
      dialog.close();
  };
  dialog.onkeydown = (event) => {
    if (event.target instanceof Element && event.target.closest("video"))
      return;
    if (event.key === "ArrowLeft")
      step(-1);
    else if (event.key === "ArrowRight")
      step(1);
  };
  dialog.onclose = () => {
    figure.replaceChildren();
    onOpen(false);
  };
  return {
    open(entry) {
      show(entry);
      dialog.showModal();
      onOpen(true);
    }
  };
}

// glossary/src/glossary.ts
function byId(id) {
  const element = document.getElementById(id);
  if (!element)
    throw new Error(`Missing element #${id}`);
  return element;
}
var group = byId("group");
var search2 = byId("search");
var motion = byId("motion");
var toolbar = document.querySelector(".toolbar");
var cards = new Map;
var isScreens = (code) => code === "screens";
var nameOf = (code) => entries.find((entry) => entry.code === code)?.name ?? "";
document.title = `${title} · ${app.name}`;
var headingElement = document.querySelector("h1");
if (headingElement)
  headingElement.textContent = title;
for (const part of intro.split(/(“[^”]*”)/)) {
  const isQuote = part.startsWith("“");
  byId("intro").append(isQuote ? Object.assign(document.createElement("em"), { textContent: part }) : part);
}
byId("entries").style.setProperty("--ratio", String(size.width / size.height));
var appLink = byId("app");
var appLabel = appLink.querySelector("span");
if (appLabel)
  appLabel.textContent = app.name;
if (app.href)
  appLink.href = app.href;
appLink.querySelector("svg")?.toggleAttribute("hidden", !app.href || new URL(app.href, location.href).origin !== location.origin);
var player = previews((enabled) => {
  const label = enabled ? "Pause all clips" : "Play all clips";
  motion.querySelector("use")?.setAttribute("href", enabled ? "#pause" : "#play");
  motion.setAttribute("aria-label", label);
  motion.title = label;
  motion.onclick = () => player.all(!enabled);
});
var onScreen = new IntersectionObserver((changes) => {
  for (const change of changes)
    player.visible(change.target, change.isIntersecting);
});
var nearby = new IntersectionObserver((changes) => {
  for (const { target, isIntersecting } of changes) {
    if (!isIntersecting)
      continue;
    const video = target;
    if (video.dataset.poster)
      video.poster = video.dataset.poster;
    nearby.unobserve(target);
  }
}, { rootMargin: "400px" });
document.addEventListener("visibilitychange", () => player.hide(document.hidden));
var viewed = viewer({
  list: () => entries.filter((entry) => !cards.get(entry)?.hidden),
  onOpen: (isOpen) => player.hide(isOpen || document.hidden)
});
function reference(card, { code, name }) {
  const anchor = card.querySelector(".code");
  if (anchor) {
    const codeStrong = anchor.querySelector("strong");
    const groupSpan = anchor.querySelector("span");
    if (codeStrong)
      codeStrong.textContent = code;
    if (groupSpan)
      groupSpan.textContent = groups[code[0]] ?? "";
    anchor.href = `#${code}`;
    anchor.setAttribute("aria-label", `Link to ${code} ${name}`);
  }
  const copy = card.querySelector(".copy");
  const manual = card.querySelector(".manual");
  if (!copy || !manual)
    return;
  const text = [app.name, code, name].join(" ");
  copy.setAttribute("aria-label", `Copy ${text}`);
  let timer;
  function show(label, icon, done) {
    copy?.classList.toggle("done", done);
    const labelSpan = copy?.querySelector("span");
    if (labelSpan)
      labelSpan.textContent = label;
    copy?.querySelector("use")?.setAttribute("href", icon);
  }
  copy.onclick = async () => {
    try {
      await navigator.clipboard.writeText(text);
      show("Copied", "#tick", true);
      byId("notice").textContent = `Copied ${text}`;
      if (timer !== undefined)
        clearTimeout(timer);
      timer = setTimeout(() => show("Copy", "#copy", false), 2000);
    } catch {
      manual.value = text;
      manual.hidden = false;
      manual.focus();
      manual.select();
      manual.onblur = () => {
        manual.hidden = true;
      };
    }
  };
}
var slug = (screen) => `screen-${screen.file.replace(".webp", "")}`;
function anchorTo(href, ...content) {
  const anchor = document.createElement("a");
  anchor.href = href;
  anchor.append(...content);
  return anchor;
}
function strong(textContent) {
  return Object.assign(document.createElement("strong"), { textContent });
}
var reduced = matchMedia("(prefers-reduced-motion: reduce)");
var cardTemplate = byId("card");
for (const entry of entries) {
  const { code, name, description, adjustments, note, clip } = entry;
  const card = cardTemplate.content.firstElementChild?.cloneNode(true);
  card.id = code;
  const heading = card.querySelector("h2");
  if (heading) {
    heading.textContent = name;
    heading.id = `title-${code}`;
    card.setAttribute("aria-labelledby", heading.id);
  }
  const summary = card.querySelector("p");
  if (summary)
    summary.textContent = description;
  const list = card.querySelector("dl");
  for (const [term, meaning] of adjustments) {
    const row = document.createElement("div");
    const dt = document.createElement("dt");
    const dd = document.createElement("dd");
    dt.textContent = term;
    dd.textContent = meaning;
    row.append(dt, dd);
    list?.append(row);
  }
  const noteElement = card.querySelector(".note");
  if (noteElement) {
    noteElement.hidden = !note;
    noteElement.textContent = note ?? "";
  }
  reference(card, entry);
  const shown = card.querySelector(".shown");
  const places = screens.filter(({ parts }) => parts.some((part) => part.code === code));
  if (shown) {
    places.forEach((screen, i) => {
      const anchor = anchorTo(`#${slug(screen)}`, screen.name);
      anchor.onclick = () => mark(code);
      shown.append(i ? ", " : "Appears on ", anchor);
    });
    shown.hidden = !places.length;
  }
  const open = card.querySelector(clip ? ".zoom" : ".open");
  if (open) {
    open.setAttribute("aria-label", `Enlarge ${name}`);
    open.onclick = () => viewed.open(entry);
  }
  if (clip) {
    card.querySelector(".open")?.remove();
    const video = card.querySelector("video");
    if (video) {
      video.dataset.poster = `media/${code}.webp`;
      nearby.observe(video);
    }
    const toggle = card.querySelector(".toggle");
    if (toggle)
      toggle.hidden = false;
    motion.hidden = false;
    player.add(card, `media/${code}.webm`, name, !reduced.matches);
    onScreen.observe(card);
  } else {
    const image = card.querySelector("img");
    if (image) {
      image.src = `media/${code}.webp`;
      image.alt = name;
    }
    card.querySelector(".toggle")?.remove();
    card.querySelector(".zoom")?.remove();
  }
  byId("entries").append(card);
  cards.set(entry, card);
}
player.all(!reduced.matches);
reduced.addEventListener("change", () => player.all(!reduced.matches));
var screenTemplate = byId("screen");
for (const screen of screens) {
  const section = screenTemplate.content.firstElementChild?.cloneNode(true);
  section.id = slug(screen);
  const sectionTitle = section.querySelector("h2");
  if (sectionTitle)
    sectionTitle.textContent = screen.name;
  const map = section.querySelector(".map");
  if (!map)
    continue;
  map.style.setProperty("--width", `${screen.width}px`);
  const image = map.querySelector("img");
  if (image) {
    image.src = `screens/${screen.file}`;
    image.alt = screen.name;
    image.width = screen.width;
    image.height = screen.height;
    image.addEventListener("load", () => placeLabels(map));
  }
  const percent = (value, total) => `${100 * value / total}%`;
  const byArea = [...screen.parts].sort((a, b) => b.width * b.height - a.width * a.height);
  for (const part of byArea) {
    const box = anchorTo(`#${part.code}`, strong(part.code));
    box.className = "part";
    box.dataset.code = part.code;
    box.title = `${part.code} ${nameOf(part.code)}`;
    box.setAttribute("aria-label", box.title);
    box.style.left = percent(part.x, screen.width);
    box.style.top = percent(part.y, screen.height);
    box.style.width = percent(part.width, screen.width);
    box.style.height = percent(part.height, screen.height);
    map.append(box);
  }
  const byCode = [...screen.parts].sort((a, b) => a.code.localeCompare(b.code));
  const partsList = section.querySelector(".parts");
  for (const { code } of byCode) {
    const item = document.createElement("li");
    item.append(anchorTo(`#${code}`, strong(code), nameOf(code)));
    partsList?.append(item);
  }
  byId("screens").append(section);
  new ResizeObserver(() => placeLabels(map)).observe(map);
}
function mark(code) {
  for (const part of document.querySelectorAll(".part")) {
    part.classList.toggle("linked", part.dataset.code === code);
  }
}
function filter(code = "", query = "") {
  group.value = code;
  search2.value = query;
  for (const child of byId("groups").children) {
    const button = child;
    button.setAttribute("aria-pressed", String(button.value === code));
  }
  byId("screens").hidden = !isScreens(code);
  const { found, closest } = isScreens(code) ? { found: [], closest: false } : search(entries, groups, query, code);
  for (const [entry, card] of cards)
    card.hidden = !found.includes(entry);
  const count = `${found.length}${found.length === 1 ? " entry" : " entries"}`;
  let results = "";
  if (isScreens(code)) {
    results = "Choose a part to see its name and what can change. A picture wider than the page scrolls sideways.";
  } else if (closest) {
    results = `Nothing matches every word. Closest: ${count}`;
  } else if (!found.length) {
    results = "No entries match this search.";
  } else if (query.trim() || code) {
    results = count;
  }
  byId("results").textContent = results;
  byId("clear").hidden = found.length > 0 || isScreens(code);
}
function change(code, query) {
  link();
  const main = document.querySelector("main");
  if (main && main.getBoundingClientRect().top < 0)
    main.scrollIntoView();
  filter(code, query);
  const address = new URL(location.href);
  for (const [name, value] of Object.entries({ group: code, q: query.trim() })) {
    if (value)
      address.searchParams.set(name, value);
    else
      address.searchParams.delete(name);
  }
  address.hash = "";
  history.replaceState(null, "", address);
}
var tabs = {
  "": `All ${entries.length}`,
  ...screens.length ? { screens: "Screens" } : {},
  ...groups
};
for (const [code, name] of Object.entries(tabs)) {
  group.add(new Option(name, code));
  const button = document.createElement("button");
  button.value = code;
  button.textContent = name;
  button.onclick = () => change(code, isScreens(code) ? "" : search2.value);
  byId("groups").append(button);
}
function fit() {
  if (!toolbar)
    return;
  toolbar.classList.remove("compact");
  const list = byId("groups");
  toolbar.classList.toggle("compact", innerWidth <= 1040 || list.scrollWidth > list.clientWidth);
}
addEventListener("resize", fit);
document.fonts.ready.then(fit);
fit();
search2.oninput = () => change(isScreens(group.value) ? "" : group.value, search2.value);
group.onchange = () => change(group.value, isScreens(group.value) ? "" : search2.value);
byId("clear").onclick = () => {
  change("", "");
  search2.focus();
};
document.addEventListener("keydown", (event) => {
  if (event.key !== "/" || event.ctrlKey || event.metaKey || event.altKey)
    return;
  if (event.target instanceof Element && event.target.closest("input, select, dialog"))
    return;
  event.preventDefault();
  search2.focus();
  search2.select();
});
function link(card) {
  document.querySelector("article.linked")?.classList.remove("linked");
  card?.classList.add("linked");
}
function followLink() {
  const id = location.hash.slice(1);
  if (screens.some((screen) => slug(screen) === id)) {
    filter("screens");
    byId(id).scrollIntoView();
    return;
  }
  const code = id.toUpperCase();
  const entry = entries.find((candidate) => candidate.code === code);
  if (!entry)
    return;
  const card = cards.get(entry);
  if (!card)
    return;
  if (card.hidden)
    filter();
  link(card);
  card.scrollIntoView();
}
var address = new URLSearchParams(location.search);
var wanted = address.get("group") ?? "";
filter(wanted in tabs ? wanted : "", address.get("q") ?? "");
followLink();
window.addEventListener("hashchange", followLink);
