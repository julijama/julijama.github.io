// Julija's five case studies: the Work gallery (/work/) and one page each (/work/<id>/).
// Every fact, picture and screen comes from her own case studies on her earlier site (texts, screens,
// wireframes, moodboards and notes); nothing is made up, and there are no results she didn't measure.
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
  /** A single tall phone screen: shown in a phone, not too big. */
  phone?: boolean;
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
  facts: { label: string; value: string }[];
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

// eloop's finished screens, shared by the stage and the tour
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
    title: "eloop: easier to read, quicker to book",
    summary:
      "eloop rents out electric cars by the minute through its app. I evaluated the app, found where it slowed people down, and redesigned the screens around what I found.",
    teaser: "A usability review of a car-sharing app, then a calmer, quicker way to book a car.",
    theme: { stage: "linear-gradient(150deg, #effcf8 0%, #c8f2e6 55%, #93e2cd 100%)", glow: "#5fd8bd" },
    showcase: [eloopList, eloopBooking, eloopMap],
    facts: [
      { label: "My role", value: "UX research, UX/UI redesign" },
      { label: "Platform", value: "Mobile app" },
      { label: "Methods", value: "Heuristic evaluation, analytics, wireframes" },
      { label: "Delivered", value: "Evaluation, wireframes, redesigned screens" },
    ],
    start: {
      text: "The app did its job, but it made people work for it. People rarely went past the booking screen, so few of them found eloop’s tokens.",
      points: [
        "White text on bright turquoise was hard to read.",
        "Trips were hard to find.",
        "A car’s card didn’t say which payment card you’d use.",
        "Closing a car’s card meant tapping somewhere outside it.",
      ],
      pics: [
        { image: pic("eloop/before-booking"), alt: "The eloop app before the redesign: a bright turquoise map with a car picked and a Book vehicle button.", caption: "Before: a car picked on the map. The menu had only Book and Menu.", phone: true },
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
          caption: "The heuristic evaluation. One finding: “Book” sounds final, but it only holds the car for a limited time, so I suggested “Reserve”.",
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
      text: "A calmer app that’s easier to read and quicker to use, and still unmistakably eloop.",
      screens: [eloopBooking, eloopList, eloopMap],
      changes: [
        { title: "Colours you can read", text: "Dark text instead of white on bright turquoise, still in eloop’s colours." },
        { title: "Trips, one tap away", text: "The menu became Search, Trips and Menu, so past and current trips are always in reach." },
        { title: "Tokens up front", text: "The logo became a shortcut to eloop’s tokens, which people rarely found beyond the booking screen." },
        { title: "Pay your way", text: "A car’s booking card shows which card you’ll pay with, and changing it is easy." },
        { title: "A clear way out", text: "An X closes a car’s card, instead of tapping somewhere outside it." },
        { title: "Within thumb reach", text: "The navigation button moved to the bottom of the screen, where thumbs are." },
      ],
    },
  },
  {
    id: "swapy",
    name: "Swapy",
    kind: "Education · Mobile app",
    title: "Swapy: learn something, teach something",
    summary:
      "Swapy is a knowledge-exchange app: students and lifelong learners teach each other what they know, for free. I took it from the first interviews to a tested prototype.",
    teaser: "A learning app where people swap what they know, from the first interviews to a tested prototype.",
    theme: { stage: "linear-gradient(150deg, #f1f6ff 0%, #d9e6ff 50%, #c4efd4 100%)", glow: "#7fa2ff" },
    showcase: [swapy.welcome1, swapy.home, swapy.lessonAbout],
    facts: [
      { label: "My role", value: "UX research, UX/UI design" },
      { label: "Platform", value: "Mobile app, mobile-first" },
      { label: "Methods", value: "Surveys, interviews, personas, user tests" },
      { label: "Tools", value: "Figma, Sketch" },
    ],
    start: {
      text: "Private tutors are expensive, and plenty of students can’t afford one. Yet almost everyone knows something that someone else wants to learn. Swapy’s idea: let people swap what they know, whatever their age or background.",
    },
    did: {
      text: "I asked learners and teachers about their habits and frustrations in surveys and interviews, and turned the answers into personas and user journeys. Then I designed high-fidelity wireframes and an interactive prototype and put it in front of users. Every round of testing made it simpler.",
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
      text: "An app that’s easy to start and easy to come back to. Your interests and hobbies shape what you see, every lesson shows who teaches it and what you’ll learn, and forums and reviews make it a community. Here’s the whole way through, from the welcome to a lesson.",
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
        { title: "Reviews you can trust", text: "Ratings and reviews on every lesson show what you’re signing up for." },
        { title: "Bite-size", text: "A little information at a time, so nobody feels overwhelmed. Built for the phone first, because people learn on the go." },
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
    facts: [
      { label: "My role", value: "UX research, product design" },
      { label: "Platform", value: "Web app" },
      { label: "Methods", value: "Market analysis, surveys, interviews, user tests" },
      { label: "Tools", value: "Figma, Sketch" },
    ],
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
    title: "A beauty e-shop that’s calm, clear and quick to buy from",
    summary:
      "An online beauty shop designed for easy browsing and buying. I designed it from who it’s for to the last screen: simpler navigation and search, a calm look that lets the products shine, and a quick checkout.",
    teaser: "An online beauty shop where the products are the stars, and checkout is quick.",
    theme: { stage: "linear-gradient(150deg, #fbf8ef 0%, #e6ecdc 55%, #c6d6b8 100%)", glow: "#9cb886" },
    showcase: [eshop.search, eshop.product, eshop.bag],
    facts: [
      { label: "My role", value: "UX/UI design" },
      { label: "Platform", value: "Mobile-first, responsive" },
      { label: "Methods", value: "Persona, moodboard, wireframes" },
      { label: "Tools", value: "Figma, Sketch" },
    ],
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
        { title: "Find it fast", text: "Clear categories, simple navigation, and search with filters." },
        { title: "Decide with confidence", text: "Price, benefits and reviews up front on every product page." },
        { title: "Shop anywhere", text: "A responsive layout that works from phone to desktop." },
      ],
    },
    learned: "This project sharpened my eye for typography and icons, made mobile-first design second nature, and showed me how to work user feedback into every iteration.",
  },
  {
    id: "camera",
    name: "R&D Camera",
    kind: "E-commerce · Mobile app",
    title: "R&D Camera: the right camera, without the overwhelm",
    summary:
      "An online camera shop for professional photographers and hobbyists. Too much choice makes people freeze, so I designed a shop that guides them to the right camera in a few steps.",
    teaser: "A camera shop that guides photographers to the right camera in a few steps.",
    theme: { stage: "radial-gradient(110% 90% at 25% 10%, #9a6544 0%, #4c3024 50%, #22150f 100%)", glow: "#e9a66b", dark: true },
    showcase: [camera.collection, camera.welcome, camera.find],
    facts: [
      { label: "My role", value: "UX/UI design" },
      { label: "Platform", value: "Mobile app, responsive" },
      { label: "Methods", value: "User research, personas, prototyping" },
      { label: "Tools", value: "Figma, InVision" },
    ],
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
      text: "A clean, warm shop that mirrors the precision of photography: cameras grouped by type, details and prices up front, and fewer steps from “just looking” to “that one”.",
      screens: [camera.welcome, camera.find, camera.collection],
      changes: [
        { title: "Guided choice", text: "Cameras grouped into digital, mirrorless and system, so people find theirs without drowning in choice." },
        { title: "Prices up front", text: "Details and prices right away, so deciding takes fewer steps." },
        { title: "It looks like photography", text: "Quality pictures and a warm palette that match the cameras." },
        { title: "Any screen", text: "It adapts to every device, because people switch screens while they shop." },
      ],
    },
    learned: "Getting to know photographers who want quality gear let me make every design decision with them in mind. It also honed my skills in visual hierarchy, and showed me why responsive design matters so much.",
  },
];

/** The project before and after this one (the gallery wraps around). */
export const neighbours = (id: string) => {
  const i = projects.findIndex((p) => p.id === id);
  const n = projects.length;
  return { index: i, prev: projects[(i - 1 + n) % n]!, next: projects[(i + 1) % n]! };
};
