import { EDUCATION, CERTS } from "../content/profile.mjs";
import { secHead, portraitMarkup } from "./parts.mjs";
import { esc } from "../core/dom.mjs";
import { journeyMarkup } from "../features/road.mjs";

export function viewAbout() {
  var edu = EDUCATION.map(function (e, i) {
    return '<div class="rv rv-l" style="--i:' + i + '"><div class="entry-t">' + esc(e.t) + '</div>' +
      '<div class="entry-s">' + esc(e.s) + '</div>' +
      '<div class="entry-m">' + esc(e.m) + '</div></div>';
  }).join("");

  var certs = CERTS.map(function (c, i) {
    return '<div class="rv rv-r" style="--i:' + i + '"><div class="entry-t">' + esc(c.t) + '</div>' +
      '<div class="entry-s">' + esc(c.s) + '</div>' +
      '<div class="entry-m">' + esc(c.m) + '</div></div>';
  }).join("");

  var chapters = [
    { phase: "Leadership and business development", title: "Learning to see what matters to someone else", text: "Sponsorship work at College Fest and business development at AIESEC put me in conversations with people who had different priorities. Gathering requirements, building partnerships and coordinating execution gave me an early reason to look beyond my own view. I carry that into product work: before I propose something, I want to understand what the other person is trying to achieve." , from: "my own view of a deal", to: "what the other person is trying to achieve" },
    { phase: "Design and Yapita Health", title: "Moving from my assumptions to the customer's journey", text: "My UX courses and the healthcare chatbot work at Yapita Health brought structure to that curiosity. User journeys, wireframes and prototypes gave me ways to examine an experience before committing to it. I began connecting what I was learning in courses with the decisions in front of me: where might someone hesitate, what do they need to understand, and what could make the next step easier?" , from: "my assumptions about a screen", to: "the customer’s whole journey" },
    { phase: "Cordelia Cruises and Chat360", title: "Seeing the customer and the team together", text: "Building a customer-facing app, internal systems and Voice AI widened the set of questions I ask. A customer experiences the result, while engineering, design, support and operations each see a different part of making it work. Having worked across these roles helps me understand those perspectives together. I want a decision to make sense for the person using the product and the people responsible for delivering it." , from: "the customer on their own", to: "the customer and the team that delivers" },
    { phase: "Nosh House Cafe", title: "Taking responsibility for the whole experience", text: "Running Nosh House brought acquisition, ordering, service, retention and costs into the same picture. It made the connection between a good customer experience and a sustainable business much more immediate. I think about the consequences after a decision is made: can the team deliver it consistently, will customers come back, and does the business have the resources to keep doing it?" , from: "making the decision", to: "living with its consequences" },
    { phase: "Events Fusion", title: "Making an idea understandable to different people", text: "Working on enterprise decks and stakeholder communication added another perspective. The same idea needs to be understandable to people with different buying criteria. I see a connection here with UX: the order of information and the clarity of the message affect whether someone can make a decision. It keeps me asking whose question I am actually answering." , from: "one message for everyone", to: "whose question I am actually answering" },
    { phase: "Learning that continues", title: "Connecting the next lesson to a real decision", text: "My computer science background, design certifications, BITS Pilani course in Generative and Agentic AI, and my Post Graduate Program in Technology and Business Management at Masters’ Union give me different ways to examine a problem. I want to put those ideas to work alongside what I learn from customers and teams. For me, learning becomes useful when it changes a question I ask, an assumption I test, or a choice I make." , from: "learning as something I know", to: "learning that changes a question I ask" }
  ];
  var chaptersHtml = journeyMarkup(chapters);

  return '<section class="portrait-layout about-intro"><div class="portrait-copy">' +
    secHead("about", "Different experiences. A wider way of thinking.") +
    '<p class="lede rv">I am Avinash. My curiosity takes me across design, technology, business and human behaviour. ' +
    'Each role has added another lens to how I understand people and make decisions. What connects those experiences ' +
    'is a desire to understand the customer, listen to the team and keep questioning my own assumptions.</p>' +
    '</div>' + portraitMarkup(false) + '</section>' +
    '<section class="journey-sec">' + secHead("my development", "What each experience changed in how I think",
      "A road, not a ladder. Scroll and ride it: each checkpoint is what I learnt there and how my point of view moved.") +
    chaptersHtml + '</section>' +
    '<section>' + secHead("my mindset", "Curiosity, with a habit of reflection") +
    '<div class="cols">' +
      '<article class="about-chapter rv"><h3>Philomath: following questions across subjects</h3>' +
      '<p>I enjoy learning about more than one field. Design makes me curious about behaviour; technology makes me ask what is possible; business makes me examine what can last. Moving between them helps me notice connections and consider more than one way forward.</p></article>' +
      '<article class="about-chapter rv"><h3>Metacognist: examining my own thinking</h3>' +
      '<p>I try to notice the assumptions behind my first answer. Am I favouring a familiar solution? Have I listened to the person affected? What would change my mind? That reflection helps me choose more deliberately and avoid spending effort on the wrong problem.</p></article>' +
    '</div></section>' +
    '<section>' + secHead("outside work", "Making room for unfamiliar experiences") +
    '<p class="lede rv">Solo travel gives me another setting for making my own choices. My four-day Himalayan trek to 14,000 feet is part of that story. Alongside travel, interests such as abacus and sport reflect the same curiosity that draws me to different subjects at work. I want to keep learning from experiences beyond a job title.</p>' +
    '<a class="xp-link" href="#/beyond">Explore my interests →</a></section>' +
    '<section>' + secHead("learning", "The foundations I keep building on") +
    '<div class="cols">' +
      '<div><h3 class="rv foundation-heading">Education</h3><div class="stack">' + edu + '</div></div>' +
      '<div><h3 class="rv foundation-heading">Certifications</h3><div class="stack">' + certs + '</div></div>' +
    '</div></section>' +
    '<section>' + secHead("today", "The perspective I bring") +
    '<p class="lede rv">I bring the curiosity to explore widely, the empathy to consider different people, and the willingness to revisit my own reasoning. In product work, I use that combination to connect customer needs, team realities and business outcomes, then learn from what happens next.</p><p class="lede rv">My design work encourages me to examine the journey from the customer’s side. Product and AI work make me consider what engineering, support and operations need to deliver that journey. Running Nosh House brought costs, service and repeat customers into the same decision. I use those perspectives together when deciding which problem deserves attention and what a useful result would look like.</p><p class="lede rv">Being a philomath keeps me curious about unfamiliar approaches. Being a metacognist reminds me to examine why I prefer one of them. I ask what I might be assuming, whose perspective is missing and what evidence would change my mind. I want the next decision to be clearer because of what I learned from the last one.</p>' +
    '<div class="hero-acts"><a class="hero-act primary" href="#/work">See that thinking in my work</a><a class="hero-act" href="#/contact">Start a conversation</a></div>' +
    '</section>';
}
