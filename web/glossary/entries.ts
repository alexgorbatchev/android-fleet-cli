import type { IAppLink, IEntry, ISize } from "./types";

// Codes are permanent. Requests, links and media files all refer to them.
export const title = "Android Fleet Glossary";
export const intro =
  "Use a name or code to ask for changes, like “Make P01 narrower.” Each example lists what you can adjust.";
export const app: IAppLink = { name: "Android Fleet" };

// The part of the interface each example shows, in CSS pixels.
export const size: ISize = { width: 480, height: 288 };

// The first letter of each code selects its group.
export const groups: Readonly<Record<string, string>> = {
  G: "Whole page",
  R: "Waiting for you",
  P: "Phones",
  L: "Loans",
  A: "Access",
};

// Codes of removed entries. Never give one to something else.
export const retired: readonly string[] = [];

export const entries: readonly IEntry[] = [
  {
    code: "G01",
    name: "Page title",
    description: "The name of the page with one line about what it is for, above everything else.",
    adjustments: [["Extra facts", "Only a title and a line now; it could count free phones or waiting agents."]],
    keywords: "header heading top",
  },
  {
    code: "G02",
    name: "Sections",
    description: "Switches between Phones, Loans and Access. The requests that wait for you stay above it.",
    adjustments: [
      ["Placement", "Under the requests now; it could stay at the top of the window while you scroll."],
      ["Counts", "Names only now; each could show how many entries it holds."],
    ],
    keywords: "tabs navigation switch menu",
  },
  {
    code: "G03",
    name: "Theme switch",
    description: "Chooses a light or dark page, or follows the device. At the very bottom.",
    adjustments: [["Placement", "Below everything now; it could sit beside the page title."]],
    keywords: "dark mode light appearance footer",
  },
  {
    code: "G04",
    name: "Lost connection",
    description:
      "Appears when the page cannot reach the server or your sign-in ended. The last known phones and loans stay below it.",
    adjustments: [["Old data", "Stays as it was now; it could fade so that nobody takes it for current."]],
    keywords: "error offline not responding retry stale",
  },
  {
    code: "R01",
    name: "Sign-in request",
    description:
      "Someone wants to use the fleet and waits for your answer. Compare its code with the one the computer shows before approving.",
    adjustments: [
      ["Code", "Inside the sentence now; it could stand alone in large type for comparing."],
      ["Choices", "Both kinds of approval show now; the cloud one could hide until a phone is off your home network."],
    ],
    keywords: "approve login code access cloud agent machine refuse notice",
  },
  {
    code: "R02",
    name: "Longer loan request",
    description: "An agent asks to keep a phone longer than usual and says why. It keeps the usual time meanwhile.",
    adjustments: [["Amount", "Allows exactly what was asked now; it could let you choose a shorter time."]],
    keywords: "time extension approve limit hold more minutes",
  },
  {
    code: "R03",
    name: "Expired sign-in link",
    description: "Shown when you open a sign-in link that was answered already or is too old.",
    adjustments: [["Leaving", "Stays until you reload now; it could have a button that closes it."]],
    keywords: "warning old link stale code",
  },
  {
    code: "P01",
    name: "Phone card",
    description:
      "One phone with its last picture, state, model, battery and computer. Every phone in the fleet has one, and so does an emulator while it is on loan.",
    adjustments: [
      ["Order", "In the order they were added now; phones in use or in trouble could come first."],
      ["Width", "Several beside each other on a wide window; each could take a full row."],
      ["Details", "Model, battery and computer now; features or graphics could be added."],
    ],
    keywords: "device tile box",
  },
  {
    code: "P02",
    name: "Phone picture",
    description:
      "The last picture of the phone's screen, in the shape of that screen. Without one, a phone icon shows. While the phone is connected, it carries a play sign and opens the live view.",
    adjustments: [
      ["Size", "Beside the text now; it could be larger so that the screen can be read."],
      ["Age", "Not shown now; the card could say when the picture was taken."],
    ],
    keywords: "screenshot preview thumbnail screen image",
  },
  {
    code: "P03",
    name: "State label",
    description:
      "An icon with a few words that say how a phone, loan or step is doing. Its color and icon tell apart free, busy, in trouble and switched off.",
    adjustments: [["Emphasis", "Colored text now; it could be a filled badge that stands out more."]],
    keywords: "status badge free lent paused unplugged color icon",
  },
  {
    code: "P04",
    name: "Current loan on a phone",
    description: "What a lent phone is used for, by whom, and when it is due back. Its link opens the loan.",
    adjustments: [["Ending", "Only inside the loan now; the card could end it directly."]],
    keywords: "borrower task due back show loan link",
  },
  {
    code: "P05",
    name: "Phone actions",
    description:
      "The menu on each phone card for its live view, details, a new picture, its name, pausing and removing. An emulator has no name to change and cannot be paused or removed.",
    adjustments: [["Reach", "All in the menu now; pausing could be a button on the card."]],
    keywords: "menu dots more pause resume rename remove details",
  },
  {
    code: "P06",
    name: "New phone notice",
    description:
      "A phone that was plugged in but is not in the fleet. It says what is still missing, or offers to add the phone.",
    adjustments: [["Placement", "Above the phone cards now; it could join the requests at the top."]],
    keywords: "add phone unauthorized debugging allow plug",
  },
  {
    code: "P07",
    name: "Connect guide",
    description:
      "The steps for a new phone, opened with Connect a phone. The last two are ticked off by themselves as they happen.",
    adjustments: [
      ["Pace", "All steps at once now; it could show one at a time."],
      ["Help", "Words only now; steps could carry pictures of the phone's settings."],
    ],
    keywords: "onboarding setup steps instructions wizard usb debugging",
  },
  {
    code: "P08",
    name: "Phone details",
    description: "Everything an agent can ask a phone for, such as its Android version, graphics and features.",
    adjustments: [["Features", "A tree by family now, with the hardware open; a field could search it."]],
    keywords: "serial model memory processor screen build facts specifications",
  },
  {
    code: "P09",
    name: "Phone name dialog",
    description: "Asks for the name agents use for a phone, when you add or rename it.",
    adjustments: [["Checks", "Complains after saving now; it could say while you type that a name is taken."]],
    keywords: "rename add form input",
  },
  {
    code: "P10",
    name: "No phones yet",
    description:
      "Takes the place of the phone cards while the fleet is empty, with the button that opens the connect guide.",
    adjustments: [["Content", "One button now; the steps of the guide could show here directly."]],
    keywords: "empty state blank first start",
  },
  {
    code: "P11",
    name: "Live view",
    description:
      "The phone's screen fills the space below a slim header with its name, status and available action. Once you use the phone, your mouse, fingers and keyboard work on the picture.",
    adjustments: [
      ["Size", "Fills the window now; it could be a panel beside the phone cards."],
      ["Surroundings", "Plain bars beside the picture now; it could have the outline of a phone."],
    ],
    keywords: "video stream mirror watch screen control remote",
  },
  {
    code: "P12",
    name: "Take over",
    description:
      "Hands you the phone as it is. The confirmation names the borrower whose loan will end. A free phone offers Use this phone instead.",
    adjustments: [["Question", "Asks once more before it ends an agent's loan; it could act at once."]],
    keywords: "use phone control end loan hand",
  },
  {
    code: "P13",
    name: "Phone controls",
    description:
      "Back, Home, Recent, Power and Type appear when the phone is in your hands. Type opens the field for sending text.",
    adjustments: [
      ["Labels", "Icons with tooltips now; the labels could always be visible."],
      ["Placement", "A row below the picture on narrow displays and a strip beside it on wide displays."],
    ],
    keywords: "navigation back home recent power type keyboard finish give back",
  },
  {
    code: "P14",
    name: "Waiting for the phone’s screen",
    description:
      "Appears if the first picture takes a few seconds. It shows how to wake the screen and offers another connection attempt. The picture appears when the phone sends it.",
    adjustments: [["Timing", "Shows after five seconds without a picture."]],
    keywords: "asleep wake power video retry",
  },
  {
    code: "P15",
    name: "Typing on the phone",
    description:
      "Choose Type to open and focus the text field. Send enters the text on the phone. Hide typing keeps your draft.",
    adjustments: [["Visibility", "Hidden until you choose Type."]],
    keywords: "type text send keyboard",
  },
  {
    code: "P16",
    name: "Finish using the phone",
    description:
      "Opens from Finish in the header. The confirmation explains cleanup and the automatic return after closing the live view.",
    adjustments: [["Timing", "Cleanup starts when you confirm or 10 minutes after you close the live view."]],
    keywords: "return cleanup release cancel confirmation",
  },
  {
    code: "P17",
    name: "Live control error",
    description:
      "Appears just below the live view header when a phone action fails. Dismiss it with the close button on the strip.",
    adjustments: [["Visibility", "Stays in view until you dismiss it."]],
    keywords: "alert error gesture command failed",
  },
  {
    code: "L01",
    name: "Loan row",
    description:
      "One loan with its task, state, borrower and phone. Current loans come first under Now, finished ones under Earlier.",
    adjustments: [
      ["Density", "Three lines each now; finished loans could take one."],
      ["Test results", "Inside the loan now; the row could say how many tests passed."],
    ],
    keywords: "history list line queue waiting entry",
  },
  {
    code: "L02",
    name: "Loan panel",
    description: "Slides in from the right with everything about one loan, when you choose it.",
    adjustments: [["Width", "About half of a wide window; it could fill it for long output."]],
    keywords: "sheet drawer side details",
  },
  {
    code: "L03",
    name: "Loan facts",
    description: "Who borrowed which phone, what it had to have, and when it is due back.",
    adjustments: [["Time left", "Says when it is due now; it could show the time used as a bar."]],
    keywords: "borrower needs requested due back summary",
  },
  {
    code: "L04",
    name: "Step",
    description: "One thing that was done on the phone, with its result, how long it took and any failed tests.",
    adjustments: [
      ["Order", "Latest first now; it could run from first to last."],
      ["Failed tests", "All listed now; they could fold when there are many."],
    ],
    keywords: "job command install test result failure screenshot",
  },
  {
    code: "L05",
    name: "Step output",
    description: "What a step printed, opened with Show output. It grows while the step runs.",
    adjustments: [["Height", "Scrolls inside a limited box now; it could show its full length."]],
    keywords: "log console text terminal",
  },
  {
    code: "L06",
    name: "End loan button",
    description:
      "Takes the phone back from an agent after asking you once more. For a loan in line it says Take out of line.",
    adjustments: [["Message", "Agents hear only that you ended it; it could let you add a reason."]],
    keywords: "stop cancel take back kill footer",
  },
  {
    code: "A01",
    name: "Machine with phones",
    description:
      "A computer that offers its phones to the fleet, with its version, whether it is connected and which emulators it can run.",
    adjustments: [["Phones", "Not listed now; it could name the phones plugged into it."]],
    keywords: "host computer usb server connected",
  },
  {
    code: "A02",
    name: "Borrower",
    description:
      "A machine, cloud agent or access key that may borrow phones, which phones it may use, and when it was last used.",
    adjustments: [["Order", "Oldest first now; the last used could come first."]],
    keywords: "sign-in access remove cancel key laptop last used",
  },
  {
    code: "A03",
    name: "Access key dialog",
    description: "Names a new key for a sandbox that is thrown away, then shows the key one time.",
    adjustments: [["Lifetime", "Until you cancel it now; it could offer an end date."]],
    keywords: "token create make secret sandbox",
  },
];
