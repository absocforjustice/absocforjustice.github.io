/* AFJ events — add one block per event, in any order.
   Past events move to "Past events" automatically the day after they happen.

   {
     title: "Event name",
     date: "2026-11-14",            // YYYY-MM-DD
     start: "18:30", end: "20:30",  // 24-hour times (optional)
     place: "Palestine House",      // venue (optional)
     city: "London",                // (optional)
     about: "One or two sentences about the event.",
     speakers: ["Name (role)", …],  // (optional)
     topics: ["…", "…"],            // bullet points (optional)
     image: "assets/img/events/poster.jpeg", // poster (optional)
     link: "https://…",             // sign-up / tickets / Instagram post (optional)
     linkText: "Register"           // button text (optional, default "More info")
   },
*/
window.AFJ_EVENTS = [

  {
    title: "Muslims in Britain: Navigating an Era of Rising Islamophobia",
    date: "2026-12-11",
    start: "18:00",
    place: "Bentham House, University College London, LG26",
    city: "London",
    about: "ABSoc For Justice \u2014 in collaboration with UCL, SOAS, Greenwich, LSE, Kingston and Imperial AhlulBayt Islamic Societies \u2014 invites you to join. How do we as a community combat the continued demonisation of Muslims? Join us as we explore the rise of the Islamophobic far-right in Britain \u2014 enabled by the manufactured environment of hate against Muslims.",
    speakers: ["Raza Kazim, campaigner and activist"],
    image: "assets/img/events/muslims-in-britain.jpeg"
  },

  {
    title: "A Muslim\u2019s Duty to Stand for Justice: What Would You Sacrifice for God?",
    date: "2026-12-03",
    start: "17:30",
    place: "Dreadnought Building, University of Greenwich",
    city: "London",
    about: "ABSoc For Justice x Greenwich ABSoc invite you to our Duaa Kumayl and Discussion Circle.",
    topics: ["How believers are required to renounce worldly attachments for a higher purpose.", "How this ties into supporting political struggles for justice."],
    image: "assets/img/events/duaa-kumayl-discussion-circle.jpeg"
  },

  {
    title: "Guide to Islamic Activism",
    date: "2026-11-14",
    start: "17:00",
    place: "Palestine House, 113 High Holborn",
    city: "London WC1V 6JQ",
    about: "Discussion, Q&A and workshop, hosted by ABSoc for Justice with Palestine House. Everyone welcome. Tickets £6. Plus an AFJ exclusive merch stall.",
    speakers: ["Aymun Moosavi, activist", "Batool Subeiti, analyst", "Ammar Kazmi, legal expert", "Zayn Ahmed, activist", "and more"],
    topics: ["What is Islamic activism?", "How can Muslims engage in lawfare against Zionists?", "Who should Muslims vote for?", "How should Muslims combat Islamophobia?", "Street activism, direct action and more"],
    image: "assets/img/events/guide-to-islamic-activism.jpeg",
    link: "https://www.tickettailor.com/events/palestinehouse/2506358",
    linkText: "Get tickets (£6)"
  },

];
