/* "What I've been up to": one trip, told as the route it took. The account
   is a DRAFT written from what the rest of the site and the story film say;
   the owner is correcting it, and the page labels it as a draft until then.
   Every leg is how that stretch was actually travelled. Lessons sit on the
   stop or leg where the account says they came from. */
export var RECENT = [
  {
    id: "kasol",
    kind: "Travel",
    title: "Solo: Mumbai to Kasol, the long way round",
    draft: true,
    intro: "I wanted to see how I travel when nobody else is deciding.",
    facts: [
      ["pin", "7 stops"],
      ["train", "3 trains, a truck, a bus"],
      ["foot", "4 days on foot"],
      ["mountain", "14,000 ft"],
      ["weight", "20–25 kg carried"]
    ],
    journey: [
      { stop: "Mumbai", photo: "mumbai", k: "Start", note: "No group, no fixed itinerary, no bike, no flights: Mumbai to Kasol, alone, the long way round." },
      { leg: "train", how: "Train", ft: "Mumbai → Udaipur" },
      { stop: "Udaipur", photo: "udaipur", note: "I planned the shape of the trip and decided each leg on the spot, with what I knew that day. When a plan stopped making sense, I changed it.", lesson: 0 },
      { leg: "truck", how: "Hitchhiked, in a truck", ft: "Udaipur → Jaipur", feature: true, note: "No ticket for this leg. I flagged down a truck and rode it to Jaipur.", lesson: 1 },
      { stop: "Jaipur", photo: "jaipur", note: "In by truck, out by train." },
      { leg: "train", how: "Train", ft: "Jaipur → Gurugram" },
      { way: "Gurugram" },
      { leg: "train", how: "Train", ft: "Gurugram → Delhi" },
      { stop: "Delhi", photo: "delhi", note: "The last city and the last train. From here the route turns north, into the hills." },
      { leg: "bus", how: "Overnight bus", ft: "Delhi → Kasol" },
      { stop: "Kasol", sub: "Parvati valley, Himachal Pradesh", photo: "kasol", note: "The end of the road, and the start of the walk." },
      { leg: "foot", how: "Four days on foot", ft: "To 14,000 ft, with 20–25 kg", feature: true, photo: "himalaya", note: "On the trail the plan got smaller: the next stretch, then the one after that.", lesson: 2 },
      { leg: "home", how: "Home", ft: "Kasol → Mumbai" },
      { stop: "Mumbai", photo: "mumbai", k: "Back home", note: "I made it up, and back home, with a much clearer sense of how I decide when the only person to defer to is me.", lesson: 3 }
    ],
    now: [
      { k: "Plan the shape, decide the step.", from: "Udaipur", p: "A roadmap sets the direction; the next call gets made with the freshest information, not last month's." },
      { k: "Ask plainly.", from: "The truck", p: "Flagging down a truck works because you ask clearly and early. So does asking a user, an engineer or a customer." },
      { k: "Carry what earns its place.", from: "The trail", p: "Twenty-odd kilos teaches you to cut. I scope features the same way." },
      { k: "Be wrong early, then better.", from: "The whole trip", p: "Going alone means being wrong alone until the decisions improve. I would rather find that out in week one than at launch." }
    ]
  }
];
