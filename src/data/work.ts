// Julija's case studies: the Work gallery (/work/) and one page each (/work/<id>/), in this order (the
// count, "previous" and "next" follow from it). Every fact, picture and screen comes from her own case
// studies on her earlier site (texts, screens, wireframes, moodboards and notes); nothing is made up,
// and there are no results she didn't measure. A page opens with its brief (problem, role, status, key
// decision, evidence) and that decision up close, before the longer story of how she got there.
// The pictures are masters in src/assets/work/ (scripts/work/import_masters.py and extract_screens.py).
import type { ImageMetadata } from "astro";

const assets = import.meta.glob<{ default: ImageMetadata }>("../assets/work/*/*.webp", { eager: true });
export const pic = (name: string): ImageMetadata => {
  const found = assets[`../assets/work/${name}.webp`];
  if (!found) throw new Error(`No work picture called ${name}`);
  return found.default;
};

/** A picture from the process (a moodboard, wireframes, a persona): shown framed, opens large. */
export interface Pic {
  image: ImageMetadata;
  alt: string;
  caption?: string;
  /** Span the whole picture grid instead of one column. */
  wide?: boolean;
}

/** One screen of the finished design, shown in a device frame (Device.astro). */
export interface Screen {
  image: ImageMetadata;
  alt: string;
  caption?: string;
  device: "phone" | "laptop";
  /** A page longer than the phone: it scrolls inside the phone. */
  long?: boolean;
}

/**
 * A close-up of a screen: the part that shows the decision, large enough to read. It opens the whole
 * screen. On a page, close-ups in a row should have about the same shape.
 */
export interface Closeup {
  screen: Screen;
  /** What the part you see shows, for people who can't see it. */
  alt: string;
  label: string;
  text: string;
  /** The part of the screen to show, from its top (0) to its bottom (1). */
  from: number;
  to: number;
  /** A ring around the detail that matters: left, top, width and height within the close-up (0 to 1). */
  ring?: [left: number, top: number, width: number, height: number];
}

export interface Project {
  id: string;
  /** Short name, for the gallery, the page bar and "next project". */
  name: string;
  /** Industry and platform, e.g. "Car sharing · Mobile app". */
  kind: string;
  title: string;
  summary: string;
  /** One line for the gallery card. */
  teaser: string;
  /** The project's own colours, for the stage behind its screens (from her moodboards). */
  theme: { stage: string; glow: string; dark?: boolean };
  /** The screens on the project's stage: three phones (left, front, right), or a laptop and a window behind it. */
  showcase: Screen[];
  /** The project in five lines, at the top of its page. `status` says plainly how far it got. */
  brief: { problem: string; role: string; status: string; decision: string; evidence: string };
  /** The one decision this case study is about, before the process. `notes`: what's open or missing. */
  decision: { title: string; text: string; steps?: boolean; views: Closeup[]; notes: { title: string; text: string }[] };
  start: { text: string; points?: string[]; pics?: Pic[] };
  did: { text: string; methods: string[]; pics: Pic[] };
  result: {
    text: string;
    /** The finished screens, in the order of the tour; `groups` name the parts of a long tour. */
    screens: Screen[];
    groups?: { label: string; first: number }[];
    pics?: Pic[];
    changes: { title: string; text: string }[];
  };
  learned?: string;
}

const phone = (name: string, alt: string, caption?: string, long = false): Screen => ({ image: pic(name), alt, caption, device: "phone", long });
const laptop = (name: string, alt: string, caption?: string): Screen => ({ image: pic(name), alt, caption, device: "laptop" });

// eloop's screens: the booking screen before, and the finished ones (shared by the stage, the close-ups and the tour)
const eloopBefore = phone(
  "eloop/before-booking",
  "The eloop app before the redesign: a bright turquoise map with a car picked, and a card with its range, its price per minute and a Book vehicle button.",
  "Before: a car picked on the map. The menu had only Book and Menu.",
);
const eloopBooking = phone(
  "eloop/after-booking",
  "The redesigned eloop app: a car picked on the map, with its price per minute and walking time, and a booking card with the range, the address, the payment card and a close button.",
  "Booking: price and walking time on the map; range, address and your payment card on the car’s card, and an X to close it.",
);
const eloopList = phone("eloop/screen-list", "The redesigned eloop list of cars: Filter and Help on top, then three cars with range, walking time, address and price per minute.", "The list: Filter and Help on top, and every car with its range, walking time and price per minute.");
const eloopMap = phone("eloop/screen-map", "The redesigned eloop map, with the closest car in a sheet below it and Search, Trips and Menu at the bottom.", "The map, with the closest car below it and Search, Trips and Menu always in reach.");

const swapy = {
  welcome1: phone("swapy/screen-welcome-1", "Swapy welcome screen: an illustration of books and a globe, and “Welcome to Swapy, your free knowledge exchange app”, with Sign Up and Log In.", "Welcome, 1 of 3: a free knowledge exchange."),
  welcome2: phone("swapy/screen-welcome-2", "Second Swapy welcome screen: “Explore new skills, refine existing ones, and help others to improve.”", "2 of 3: learn new skills, and help others improve."),
  welcome3: phone("swapy/screen-welcome-3", "Third Swapy welcome screen: “Study for exams or get homework help while helping others.”", "3 of 3: help with exams and homework, while helping others."),
  login: phone("swapy/screen-login", "Swapy log-in screen: username or email, password, Log In, Sign Up, Forgot Password and Sign in with Google.", "Log in, sign up, or continue with Google."),
  interests: phone("swapy/screen-interests", "Creating a Swapy profile, step 1: choose up to five interests, such as IT, chemistry, mathematics and geography.", "Your profile, step 1: pick up to five interests."),
  hobbies: phone("swapy/screen-hobbies", "Step 2: choose up to five hobbies, such as yoga, photography and sport.", "Step 2: pick up to five hobbies."),
  aboutYou: phone("swapy/screen-about-you", "Step 3: name, education, experience and skills, then Create a profile.", "Step 3: education, experience and skills."),
  done: phone("swapy/screen-done", "A celebration screen: “Congrats on completing your profile setup!!” and Let’s begin journey.", "Done: a small celebration, then the lessons."),
  home: phone("swapy/screen-home", "Swapy home: a search field, and lessons based on your skills and on your hobbies.", "Home: lessons based on your skills and your hobbies."),
  teaching: phone("swapy/screen-teaching", "Your teachings: the lessons you teach, such as a journey into Spanish, each with an Edit button.", "Your teachings: the lessons you give, ready to edit."),
  learning: phone("swapy/screen-learning", "Your learnings: the lessons you take, such as a physics primer, each with Go to Class.", "Your learnings: the lessons you take, one tap from class."),
  lessonAbout: phone("swapy/screen-lesson-about", "A lesson, Geometry: Shapes and Reasoning: about the teacher, the lesson’s length and place, what you’ll learn, and Message and Book.", "A lesson: who teaches it, how long it takes, where, and what you’ll learn."),
  curriculum: phone("swapy/screen-lesson-curriculum", "The lesson’s curriculum: each lesson with its length and the tools you need.", "Curriculum: lesson by lesson, with the time and tools each one needs."),
  forum: phone("swapy/screen-lesson-forum", "The lesson’s forum: learners’ questions with their answers, and a field to ask one.", "Forum: questions and answers from other learners."),
  reviews: phone("swapy/screen-lesson-reviews", "The lesson’s reviews: 4.5 stars, how the ratings split, and a learner’s review.", "Reviews: the rating, how it splits, and what learners say."),
};

/* Votura, switched off for now (19 December 2026). To bring it back, delete this line and the closing one, here and around its project below.
const votura = {
  overview: laptop("votura/screen-overview", "Votura's overview dashboard: purchases over time, visitors, earnings and uploads, searches, and a 43% region chart.", "Overview: purchases, visitors, searches and regions at a glance."),
  reports: laptop("votura/screen-reports", "Votura's reports: users, new users and browsing time, top countries, searches by source, and a written summary.", "Reports: users, browsing time, top countries and where searches come from, with a short summary."),
  projects: laptop("votura/screen-projects", "Votura's projects: digital marketing, e-mail marketing, B2B sales, B2C sales, finance and customer service, each with its reports.", "Projects by team: marketing, sales, finance and customer service."),
  sources: laptop("votura/screen-data-sources", "Votura's data sources: local data, Google Analytics and Aircall, and a button to add a new one.", "Data sources: local data, Google Analytics and Aircall, and room for more."),
  messages: laptop("votura/screen-messages", "Votura's messages: a list of conversations and an open chat about connecting a data source.", "Messages: talk about the data without leaving the platform."),
};
*/

const eshop = {
  search: phone("eshop/screen-search", "The e-shop's search: “face cleanser” with a filter button, and nine results with photos and prices.", "Search with filters: nine results for “face cleanser”."),
  product: phone("eshop/screen-product", "A product page for a face wash: the product photo, Vegan, Vitamin C and Herbal icons, 4.5 stars from 45 reviews, the price and Cart.", "A product: benefits as icons, the rating, the price and Cart."),
  bag: phone("eshop/screen-bag", "The shopping bag: three cleansers with quantities, a promo code, subtotal, shipping and total, and Pay.", "The bag: quantities, a promo code and the total, then Pay."),
};

const camera = {
  welcome: phone("camera/screen-welcome", "R&D Camera's welcome screen: “Discover quality photography” over a photo of a camera, with Learn More and Shop now.", "Welcome: discover quality photography."),
  find: phone("camera/screen-find", "R&D Camera's Find your camera page, from top to bottom: search, three categories (digital, mirrorless and system cameras), then four cameras with prices, Cart and Buy.", "Find your camera: search, three categories, then the cameras with their prices. It scrolls, like on a phone.", true),
  collection: phone("camera/screen-collection", "R&D Camera's About our cameras page, from top to bottom: the premium collection, versatile shooting options, pro all-in-ones, and Shop now.", "About our cameras: the premium collection, shooting options and all-in-ones. Scroll it too.", true),
};

export const projects: Project[] = [
  {
    id: "eloop",
    name: "eloop",
    kind: "Car sharing · Mobile app",
    title: "eloop: know which card you’ll pay with before you book",
    summary:
      "eloop rents out electric cars by the minute through its app. I reviewed the app against usability principles, then redesigned its booking screen, car list and map.",
    teaser: "A usability review of a car-sharing app, and a booking screen that shows how you’ll pay.",
    theme: { stage: "linear-gradient(150deg, #effcf8 0%, #c8f2e6 55%, #93e2cd 100%)", glow: "#5fd8bd" },
    showcase: [eloopList, eloopBooking, eloopMap],
    brief: {
      problem: "A car’s card had a “Book vehicle” button, but nothing on it said which payment card you’d use.",
      role: "UX research, UX/UI redesign",
      status: "Redesign proposal (prototype)",
      decision: "Show the payment card right beside the booking button.",
      evidence: "My heuristic evaluation of the app from February 2024, and the screens before and after.",
    },
    decision: {
      title: "Which card will I pay with?",
      text: "The old card showed the car, its range and its price, but not how you’d pay. I put the payment card beside the booking button: its last digits, and an arrow to change it. So drivers can check it, or switch it, before they book.",
      views: [
        {
          screen: eloopBefore,
          alt: "The old booking card for a Tesla Model 3: a range of 241 km, €0.36 per minute, and one wide button, Book vehicle, in white on turquoise. There is no payment method and no way to close the card.",
          label: "Before",
          text: "Range, price and one button. Nothing says which card pays.",
          from: 0.6195,
          to: 0.881,
        },
        {
          screen: eloopBooking,
          alt: "The redesigned booking card for a Tesla Model 3: a range of 148 km, the address, an X to close the card, and beside the Book vehicle button a payment card ending in 0000 with an arrow to change it. The payment card is ringed.",
          label: "After",
          text: "The payment card sits beside the button, whose text is now dark. An X closes the car’s card.",
          from: 0.6635,
          to: 0.9285,
          ring: [0.045, 0.662, 0.262, 0.215],
        },
      ],
      notes: [
        {
          title: "Why the button still says “Book vehicle”",
          text: "In my evaluation I suggested “Reserve”, because the button only holds the car for a limited time. That’s a proposal: the redesigned screens still say “Book vehicle”.",
        },
        { title: "What I’d test next", text: "Whether people notice the payment card before they tap, and whether “Reserve” is clearer to them than “Book vehicle”." },
      ],
    },
    start: {
      text: "The app did its job, but it made people work for it. People rarely went past the booking screen, so few of them found eloop’s tokens.",
      points: [
        "White text on bright turquoise was hard to read.",
        "Trips were hard to find.",
        "A car’s card didn’t say which payment card you’d use.",
        "Closing a car’s card meant tapping somewhere outside it.",
      ],
      pics: [
        { image: pic("eloop/before-list"), alt: "The eloop app before the redesign: the map with a car's booking card, and the list of cars in a dark header.", caption: "Before: the map with a car’s card, and the list of cars." },
      ],
    },
    did: {
      text: "I started with a heuristic evaluation in February 2024: I checked the app against Nielsen’s usability principles and rated each issue from cosmetic to catastrophe, with a recommendation for each. Then I looked at how people used the app, sketched wireframes with notes, gathered a moodboard in eloop’s colours, and tried several versions of the booking card side by side.",
      methods: ["Heuristic evaluation", "Analytics", "Wireframes", "Moodboard", "Design versions"],
      pics: [
        {
          image: pic("eloop/heuristic-evaluation"),
          alt: "Julija's heuristic evaluation of the eloop app, dated 2 February 2024: each usability principle with the issues found, a severity from 0 to 4 and a recommendation.",
          caption: "The heuristic evaluation. One finding: “Book” sounds final, but it only holds the car for a limited time, so I suggested “Reserve”. The redesign doesn’t show that change yet.",
          wide: true,
        },
        {
          image: pic("eloop/wireframes"),
          alt: "Low-fidelity wireframes of the eloop home and search screens, with Julija's notes beside each one.",
          caption: "Wireframes with notes: show the closest cars first, make Trips easy to reach, add a close button.",
        },
        {
          image: pic("eloop/moodboard"),
          alt: "Moodboard for the eloop redesign: photos of the cars, the brand's turquoise in shades, secondary and neutral colours, type and buttons.",
          caption: "The moodboard: eloop’s turquoise in readable shades, with type and buttons.",
        },
        {
          image: pic("eloop/explorations-early"),
          alt: "Early versions of the eloop map and car list in grey and turquoise, laid out in rows.",
          caption: "Early versions of the map and the car list, before the colours were settled.",
        },
        {
          image: pic("eloop/explorations"),
          alt: "Four versions of the eloop booking card on the map, with notes on readability and on adding the payment method.",
          caption: "Four versions of the booking card, with notes: darker button text, the payment card next to the booking.",
        },
      ],
    },
    result: {
      text: "Calmer screens, still unmistakably eloop: dark text on turquoise, a menu with Search, Trips and Menu, and the payment card in view before you book.",
      screens: [eloopBooking, eloopList, eloopMap],
      changes: [
        { title: "Colours you can read", text: "Dark text instead of white on bright turquoise, still in eloop’s colours." },
        { title: "Trips, one tap away", text: "The menu became Search, Trips and Menu, so past and current trips are always in reach." },
        { title: "Tokens up front", text: "The logo became a shortcut to eloop’s tokens, which people rarely found beyond the booking screen." },
        { title: "Payment in view", text: "A car’s booking card shows which card you’ll pay with, and an arrow to change it." },
        { title: "A clear way out", text: "An X closes a car’s card, instead of tapping somewhere outside it." },
        { title: "Within thumb reach", text: "The navigation button moved to the bottom of the screen, where thumbs are." },
      ],
    },
  },
  {
    id: "swapy",
    name: "Swapy",
    kind: "Education · Mobile app",
    title: "Swapy: from your interests to your first lesson",
    summary:
      "Swapy is a knowledge-exchange app: students and lifelong learners teach each other what they know, for free. I took it from the first interviews to a tested prototype.",
    teaser: "A learning app that turns a few interests and hobbies into lesson suggestions, from the first interviews to a tested prototype.",
    theme: { stage: "linear-gradient(150deg, #f1f6ff 0%, #d9e6ff 50%, #c4efd4 100%)", glow: "#7fa2ff" },
    showcase: [swapy.welcome1, swapy.home, swapy.lessonAbout],
    brief: {
      problem: "Private tutors are expensive, yet almost everyone knows something that someone else wants to learn.",
      role: "UX research, UX/UI design",
      status: "Prototype, tested with users",
      decision: "Ask what people like when they sign up, and open with lessons based on it.",
      evidence: "Surveys, interviews, user tests and a prototype. All 15 screens are below.",
    },
    decision: {
      title: "What could I learn here?",
      text: "When you sign up, Swapy asks for up to five interests, up to five hobbies and what you’re good at. The home screen then opens with lessons based on your skills and hobbies, and each lesson answers the practical questions before you book it.",
      steps: true,
      views: [
        {
          screen: swapy.interests,
          alt: "The first step of a Swapy profile: “Please choose from 1 up to 5 interests. Your selections will shape your personalized experience”, above tiles for IT, chemistry, mathematics and geography.",
          label: "Pick your interests",
          text: "One to five, and the screen says what they’re for.",
          from: 0.055,
          to: 0.735,
        },
        {
          screen: swapy.home,
          alt: "Swapy’s home screen: tabs for Home, Interests and Hobbies, then “Lessons based on my skills” with two lessons, their ratings and teachers, and “Lessons based on my hobbies” below.",
          label: "See lessons that fit",
          text: "Based on your skills and hobbies, each with its rating and teacher.",
          from: 0.232,
          to: 0.912,
        },
        {
          screen: swapy.lessonAbout,
          alt: "A lesson page, Geometry: Shapes and Reasoning: who teaches it, tabs for the curriculum, forum and reviews, a duration of 20 hours, London or online, and what the class is about.",
          label: "Check one before you book",
          text: "Who teaches it, how long it takes, where, and what you’ll learn.",
          from: 0.135,
          to: 0.815,
        },
      ],
      notes: [
        { title: "Still an open question", text: "Do one to five interests say enough to suggest a lesson someone would actually book? That’s what I’d test next." },
      ],
    },
    start: {
      text: "Private tutors are expensive, and plenty of students can’t afford one. Yet almost everyone knows something that someone else wants to learn. Swapy’s idea: let people swap what they know, whatever their age or background.",
    },
    did: {
      text: "I asked learners and teachers about their habits and frustrations in surveys and interviews, and turned the answers into personas and user journeys. Then I designed high-fidelity wireframes and an interactive prototype in Figma and Sketch, put it in front of users, and changed it over several rounds.",
      methods: ["Surveys", "Interviews", "Personas", "User journeys", "Prototype", "User tests"],
      pics: [
        {
          image: pic("swapy/moodboard"),
          alt: "Swapy's moodboard: photos of students and books, app references, a palette of blues, greens and yellows, and type styles.",
          caption: "The moodboard: calm blues and greens, friendly pictures and clear type, so learning feels easy.",
          wide: true,
        },
      ],
    },
    result: {
      text: "Your interests and hobbies shape what you see, every lesson shows who teaches it and what you’ll learn, and forums and reviews let learners help each other. Here’s the whole way through, from the welcome to a lesson.",
      screens: [swapy.welcome1, swapy.welcome2, swapy.welcome3, swapy.login, swapy.interests, swapy.hobbies, swapy.aboutYou, swapy.done, swapy.home, swapy.teaching, swapy.learning, swapy.lessonAbout, swapy.curriculum, swapy.forum, swapy.reviews],
      groups: [
        { label: "Welcome", first: 0 },
        { label: "Log in", first: 3 },
        { label: "Your profile", first: 4 },
        { label: "Home", first: 8 },
        { label: "A lesson", first: 11 },
      ],
      changes: [
        { title: "Personal from minute one", text: "You pick interests and hobbies when you sign up, and Swapy suggests lessons that fit." },
        { title: "Learning together", text: "Every lesson has a forum for questions and help from other learners." },
        { title: "Reviews before you book", text: "Ratings and reviews on every lesson show what you’re signing up for." },
        { title: "Bite-size", text: "A little information at a time, designed for the phone first, because people learn on the go." },
      ],
    },
    learned: "Swapy was a crash course in how people learn. What I learned about educational psychology shaped every screen, from the welcome to the reviews.",
  },
  /* Votura, switched off for now (19 December 2026). To bring it back, delete this line and the closing one.
  {
    id: "votura",
    name: "Votura",
    kind: "B2B · Data & security · Web app",
    title: "Votura: business data, collected and analysed safely",
    summary:
      "Votura, an Austrian start-up in its early days, helps businesses collect and analyse their data securely. I designed its platform: dashboards that fit how teams already work, with security and compliance built in.",
    teaser: "A platform for business data: dashboards teams can make their own, with security built in.",
    theme: { stage: "radial-gradient(110% 90% at 75% 10%, #5a45c4 0%, #23196f 45%, #0c0a33 100%)", glow: "#8f7bff", dark: true },
    showcase: [votura.overview, votura.reports],
    brief: {
      problem: "The platforms businesses used to collect and analyse data were full of inefficiencies and bottlenecks.",
      role: "UX research, product design",
      status: "Prototype, tested with business stakeholders",
      decision: "Dashboards each team can make their own, with security as part of the interface.",
      evidence: "Market analysis, surveys, interviews and stakeholder tests.",
    },
    decision: {
      title: "What does my team need to see first?",
      text: "Customisable dashboards put each team’s most relevant data first, and the security and compliance tools are part of the interface.",
      views: [
        { screen: votura.overview, alt: votura.overview.alt, label: "The overview", text: "Purchases, visitors, searches and regions at a glance.", from: 0, to: 1 },
        { screen: votura.projects, alt: votura.projects.alt, label: "Projects by team", text: "Marketing, sales, finance and customer service, each with its reports.", from: 0, to: 1 },
      ],
      notes: [],
    },
    start: {
      text: "The platforms businesses used to collect and analyse data were full of inefficiencies and bottlenecks, and with business data, security and compliance can’t be an afterthought. Votura needed one platform that slots into existing workflows, grows with the business and keeps the data safe.",
    },
    did: {
      text: "I analysed the market and ran surveys and interviews with potential business users to find where existing platforms fell short. From there I pinned down the core needs and the value proposition, sketched wireframes, built a prototype and tested it with business stakeholders. Their feedback led to several rounds of changes.",
      methods: ["Market analysis", "Surveys", "Interviews", "Wireframes", "Prototype", "Stakeholder tests"],
      pics: [
        { image: pic("votura/wireframe-sign-in"), alt: "Wireframe of Votura's sign-in screen: Welcome to Votura, your secure data analytics, with user name and password.", caption: "Wireframe: signing in." },
        { image: pic("votura/wireframe-dashboard"), alt: "Low-fidelity wireframe of the Votura dashboard: a menu of functions and placeholder panels.", caption: "Wireframe: the dashboard, before any colour." },
        { image: pic("votura/style-guide"), alt: "Votura's style guide: dashboard examples, a palette of navy, violet, pink and teal, type sizes and an icon set.", caption: "The style guide: deep navy and violet, type sizes and icons.", wide: true },
      ],
    },
    result: {
      text: "A dashboard teams can make their own: an overview, reports, projects by team, data sources like Google Analytics, and messages, all in one place, with security and compliance part of the interface rather than bolted on.",
      screens: [votura.overview, votura.reports, votura.projects, votura.sources, votura.messages],
      changes: [
        { title: "Fits how teams work", text: "Designed to slot into existing workflows, so it feels like part of the job, not one more tool." },
        { title: "Make it yours", text: "Customisable dashboards put each team’s most relevant data first." },
        { title: "Security you can see", text: "Security and compliance tools are part of the interface, for peace of mind." },
        { title: "Grows with the business", text: "Flexible enough for businesses of different sizes and models." },
      ],
    },
    learned: "Votura taught me B2B: how businesses work with each other, design thinking, and the technical side of a complex platform. Above all, that business users deserve as much empathy in design as anyone.",
  },
  */
  {
    id: "eshop",
    name: "Beauty e-shop",
    kind: "E-commerce · Mobile app",
    title: "Beauty e-shop: can she check what matters to her?",
    summary:
      "An online beauty shop, designed for the phone first. I started from one shopper, Emily, and followed her from the search field to the total in her bag.",
    teaser: "An online beauty shop designed around one shopper, from the search field to the total in her bag.",
    theme: { stage: "linear-gradient(150deg, #fbf8ef 0%, #e6ecdc 55%, #c6d6b8 100%)", glow: "#9cb886" },
    showcase: [eshop.search, eshop.product, eshop.bag],
    brief: {
      problem: "Emily, the persona, wants cruelty-free and eco-friendly products without having to hunt for them.",
      role: "UX/UI design",
      status: "Design concept (prototype)",
      decision: "Say what a product is with labels, above its name and price.",
      evidence: "A persona, wireframes and the finished screens, including what they still leave out.",
    },
    decision: {
      title: "Is this product right for me?",
      text: "On the product page, three labels sit above the name, the rating and the price: Vegan, Vitamin C and Herbal. In the bag, Emily sees what she’ll pay before she pays it.",
      views: [
        {
          screen: eshop.product,
          alt: "The lower half of a product page: three labels, Vegan, Vitamin C and Herbal (ringed), then Marie Veronique Face Wash, 4.5 stars from 45 reviews, 12.49 €, a quantity and Cart. Nothing says cruelty-free or eco-friendly.",
          label: "The product page",
          text: "The labels come first, then the rating, the number of reviews and the price.",
          from: 0.622,
          to: 0.99,
          ring: [0.035, 0.035, 0.93, 0.325],
        },
        {
          screen: eshop.bag,
          alt: "The lower half of the shopping bag: a promo code field, subtotal 47.89 €, shipping 5.00 €, total 52.89 € (ringed) and Pay.",
          label: "The bag",
          text: "Subtotal €47.89, shipping €5.00, total €52.89, right above Pay.",
          from: 0.597,
          to: 0.965,
          ring: [0.03, 0.65, 0.8, 0.135],
        },
      ],
      notes: [
        {
          title: "What’s still missing",
          text: "Nothing in this design says whether a product is cruelty-free or how it affects the environment, and that’s what Emily asked for. I’d add both, as labels on the product page and as filters in the search.",
        },
      ],
    },
    start: {
      text: "Online beauty shopping overwhelms: endless products, busy pages and decision fatigue long before checkout. So I started with the shopper: a busy marketing specialist who loves beauty, shops on her phone, and wants cruelty-free, eco-friendly products without hunting for them.",
      pics: [
        {
          image: pic("eshop/persona"),
          alt: "Persona card for Emily Carter, 29, a digital marketing specialist: her background, shopping behaviour, goals and needs, pain points and technology use.",
          caption: "The persona, Emily: she wants one shop for all her beauty needs, easy navigation and a quick checkout, and she’s short on time and spoilt for choice.",
          wide: true,
        },
      ],
    },
    did: {
      text: "With Emily in mind, I collected the look and feel in a moodboard, wireframed the key pages from the home page to checkout, and designed the interface in Figma and Sketch.",
      methods: ["Persona", "Moodboard", "Wireframes", "UI design"],
      pics: [
        { image: pic("eshop/moodboard"), alt: "Moodboard for the beauty e-shop: natural ingredients and products, brand references, a palette of greens, browns and yellows, and type styles.", caption: "The moodboard: natural greens, warm yellows and clean type, as fresh as the products." },
        { image: pic("eshop/wireframe"), alt: "Wireframes of the e-shop: a home page with the marketing message, a product page and checkout.", caption: "Wireframes: the home page, a product page and checkout." },
      ],
    },
    result: {
      text: "A calm, monochrome shop where the products are the stars: search with filters, product pages with the price, benefits and reviews up front, and a shopping bag with a promo code and a clear total.",
      screens: [eshop.search, eshop.product, eshop.bag],
      changes: [
        { title: "The products are the stars", text: "A monochrome palette and plenty of white space keep the focus on the products." },
        { title: "Search with filters", text: "A search field with a filter button, and results with photos and prices." },
        { title: "Details before the price", text: "Labels, the rating and the number of reviews on the product page." },
        { title: "Shop anywhere", text: "A responsive layout that works from phone to desktop." },
      ],
    },
    learned: "This project sharpened my eye for typography and icons, made mobile-first design second nature, and showed me how to work user feedback into every iteration.",
  },
  {
    id: "camera",
    name: "R&D Camera",
    kind: "E-commerce · Mobile app",
    title: "R&D Camera: one shop for a first camera and a fifth",
    summary:
      "An online camera shop for hobbyists and professional photographers. Some want to understand the cameras first, others want the list and the prices, so I gave each a way in.",
    teaser: "A camera shop with two ways in: one explains the cameras, the other goes straight to the list and the prices.",
    theme: { stage: "radial-gradient(110% 90% at 25% 10%, #9a6544 0%, #4c3024 50%, #22150f 100%)", glow: "#e9a66b", dark: true },
    showcase: [camera.collection, camera.welcome, camera.find],
    brief: {
      problem: "Camera shops show hundreds of models and specs at once, whether it’s your first camera or your fifth.",
      role: "UX/UI design",
      status: "Clickable prototype",
      decision: "Explain the cameras on one page, and list them with their prices on another.",
      evidence: "User research, two personas and a clickable prototype.",
    },
    decision: {
      title: "Two photographers, two ways in",
      text: "The first screen has two buttons: “Learn More” for someone choosing a first camera, and “Shop now” for someone who already knows what they’re after.",
      views: [
        {
          screen: camera.collection,
          alt: "R&D Camera’s About our cameras page: the Premium Collection, “Elite camera picks for discerning photographers”, and Versatile Shooting Options, “Explore versatile shooting modes for creative photography”.",
          label: "For a new photographer",
          text: "About our cameras sorts them into collections and describes each in a sentence, before any model, spec or price.",
          from: 0.332,
          to: 0.722,
        },
        {
          screen: camera.find,
          alt: "R&D Camera’s Find your camera page: three categories, digital, mirrorless and system camera, a sort menu, and the first camera, a Nikon R750, with its price, $1500.00 (ringed), Cart and Buy.",
          label: "For an experienced buyer",
          text: "Find your camera has the categories on top and a price on every card, with Cart and Buy beside it.",
          from: 0.197,
          to: 0.497,
          ring: [0.71, 0.826, 0.245, 0.075],
        },
      ],
      notes: [
        {
          title: "About the categories",
          text: "Digital, mirrorless and system overlap: a mirrorless camera is digital, and it’s a system camera too. I’d replace them with types that don’t: compact, mirrorless and DSLR.",
        },
      ],
    },
    start: {
      text: "Camera shops overwhelm: hundreds of models and specs everywhere. My research showed that people wanted quick access to the cameras without feeling overwhelmed, plus the detail they need to decide.",
    },
    did: {
      text: "I defined two personas, professional photographers and hobbyists, and designed for both: a mood board in warm, vintage tones, the screens in Figma, and a clickable prototype in InVision to try out the experience.",
      methods: ["User research", "Personas", "Moodboard", "Prototype"],
      pics: [
        { image: pic("camera/moodboard"), alt: "R&D Camera's colour and mood board: vintage camera ads, iconic type, and a palette of oranges, reds, browns and greys.", caption: "The mood board: warm oranges, reds and browns, and type with a vintage edge.", wide: true },
      ],
    },
    result: {
      text: "A warm, quiet shop: a page that explains the collections, a list with a price on every card, and search and categories on top.",
      screens: [camera.welcome, camera.find, camera.collection],
      changes: [
        { title: "A list you can narrow down", text: "Search, three categories and a sort menu above the cameras." },
        { title: "Prices up front", text: "A price on every camera’s card, next to Cart and Buy." },
        { title: "It looks like photography", text: "Quality pictures and a warm palette that match the cameras." },
        { title: "Any screen", text: "It adapts to every device, because people switch screens while they shop." },
      ],
    },
    learned: "Getting to know photographers who want quality gear let me make every design decision with them in mind. It also honed my skills in visual hierarchy, and showed me why responsive design matters so much.",
  },
];

/**
 * The two examples under "Selected work" on the home page: a product decision next to a design one. Keep
 * each to 45 words with its title, role and link.
 *
 * The product example is a short summary of a role, labelled "Experience", and links to that job in the
 * CV. Once Julija has a product case study of her own (a project above), put its id in `caseStudy`: the
 * label becomes "Case study" and the link leads there.
 */
export const selected = {
  product: {
    /** The company, as it starts in the CV; her job title there comes from the CV too. */
    company: "SignD",
    title: "SignD: identity verification",
    text: "I built SignD’s identity verification flow with product and compliance teams, from a customer’s first click to the final check.",
    caseStudy: undefined as string | undefined,
  },
  design: {
    project: "eloop",
    label: "Redesign proposal",
    title: "eloop: the booking screen",
    text: "Which card will I pay with? I put the payment method on eloop’s booking screen so drivers could check it before booking.",
    link: "Compare before and after",
  },
};

/** The projects before and after this one (the last leads on to the first). */
export const neighbours = (id: string) => {
  const i = projects.findIndex((p) => p.id === id);
  const n = projects.length;
  return { index: i, prev: projects[(i - 1 + n) % n]!, next: projects[(i + 1) % n]! };
};
