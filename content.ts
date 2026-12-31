// Every word, name and photo on the site lives here. Edit this file to make it yours.
// Photos: drop JPG, PNG or WebP files into public/photos/ and point the paths below at them,
// for example "/photos/beach.jpg". The site makes the small versions for phones by itself.
// Art: names such as "venues/pavilion" are files in public/watercolor/ without ".png".

const prenup = (n: number) => `/photos/IMG_${n}.jpg`;

export const couple = {
  groom: "Jack",
  bride: "Nam",
  hashtag: "#YourHashtagHere",
};

export const date = {
  day: "24th",
  month: "April",
  year: "2027",
  long: "Saturday, April 24, 2027",
  short: "04.24.2027",
  time: "at 3 in the afternoon",
};

// The address of the live site, for example "https://jackandnam.com". Link previews need it to find their photo. Vercel fills it in by itself, so there it can stay empty.
export const siteUrl = "";

export const invitation = "Please join us as we celebrate the wedding of";

// Link the blue "Kindly RSVP here" card to your form (Google Form, Tally, etc.).
export const rsvpUrl = "https://forms.gle/your-form-id";

// A song starts when a guest opens the invitation. The order is random and new for each visit. The player on the details page shows the title and artist.
// The files are in public/music/. Cut any silence at the start of a file, or the music seems late.
export const music = [
  { src: "/music/dulo-ng-pahina.mp3", title: "Dulo Ng Pahina", artist: "Wilbert Ross" },
  { src: "/music/miracle.mp3", title: "Miracle", artist: "Riley Clemmons" },
  { src: "/music/libu-libong-buwan.mp3", title: "Libu-Libong Buwan (Uuwian)", artist: "Kyle Raphael" },
];

export const photos = {
  cover: prenup(3487), // phone cover, behind the envelope
  envelope: prenup(3553), // large photo on the invitation page
  details: prenup(3984), // wide
  dressCode: [prenup(3782), prenup(3853)], // wide, phones only
  timeline: prenup(3835), // wide, phones only
  faq: prenup(3704),
  entourage: prenup(3945), // wide
  party: [prenup(3763), prenup(3969)], // round
  footer: prenup(3980), // wide
  share: prenup(3980), // wide, in the preview when someone shares a link
  // The first two photos also show on the invitation page. `focus` is the point that stays in view when a photo is cropped. `verse` (World English Bible) shows under the large photo; `alt` is read to guests who cannot see it.
  gallery: [
    { src: prenup(3902), alt: "A warm hug at the picnic", focus: "50% 28%", verse: "Love is patient and is kind.", ref: "1 Corinthians 13:4" },
    { src: prenup(3835), alt: "Forehead to forehead at sunset", focus: "50% 50%", verse: "I found him whom my soul loves.", ref: "Song of Solomon 3:4" },
    { src: prenup(3553), alt: "Together under the trees by the sea", focus: "50% 25%", verse: "Let all that you do be done in love.", ref: "1 Corinthians 16:14" },
    { src: prenup(3481), alt: "A kiss on the hand in the tall grass", focus: "50% 50%", verse: "I am my beloved’s, and my beloved is mine.", ref: "Song of Solomon 6:3" },
    { src: prenup(3487), alt: "Holding each other close in the field", focus: "50% 20%", verse: "Set me as a seal on your heart.", ref: "Song of Solomon 8:6" },
    { src: prenup(3615), alt: "Running hand in hand through the grass", focus: "50% 50%", verse: "Rise up, my love, my beautiful one, and come away.", ref: "Song of Solomon 2:10" },
    { src: prenup(3635), alt: "A quiet moment in black and white", focus: "50% 10%", verse: "They will be one flesh.", ref: "Genesis 2:24" },
    { src: prenup(3656), alt: "The bride in a sun hat", focus: "50% 10%", verse: "You are all beautiful, my love.", ref: "Song of Solomon 4:7" },
    { src: prenup(3689), alt: "Showing off matching sneakers", focus: "50% 0%", verse: "Two are better than one.", ref: "Ecclesiastes 4:9" },
    { src: prenup(3700), alt: "Laughing with the bouquet", focus: "70% 50%", verse: "His banner over me is love.", ref: "Song of Solomon 2:4" },
    { src: prenup(3704), alt: "A kiss on the cheek", focus: "60% 50%", verse: "Whoever finds a wife finds a good thing.", ref: "Proverbs 18:22" },
    { src: prenup(3708), alt: "Dancing along the curb", focus: "100% 50%", verse: "He will rejoice over you with singing.", ref: "Zephaniah 3:17" },
    { src: prenup(3715), alt: "Walking hand in hand down the street", focus: "50% 70%", verse: "Where you go, I will go; and where you stay, I will stay.", ref: "Ruth 1:16" },
    { src: prenup(3736), alt: "Sitting on the curb in sunglasses", focus: "50% 50%", verse: "This is my beloved, and this is my friend.", ref: "Song of Solomon 5:16" },
    { src: prenup(3737), alt: "Matching sunglasses and a bouquet", focus: "50% 25%", verse: "Don’t let kindness and truth forsake you.", ref: "Proverbs 3:3" },
    { src: prenup(3745), alt: "A piggyback ride under the trees", focus: "50% 90%", verse: "Bears all things, believes all things, hopes all things, endures all things.", ref: "1 Corinthians 13:7" },
    { src: prenup(3746), alt: "A piggyback ride down the road", focus: "50% 15%", verse: "With patience, bearing with one another in love.", ref: "Ephesians 4:2" },
    { src: prenup(3763), alt: "Smiling cheek to cheek in sunglasses", focus: "50% 35%", verse: "Beloved, let us love one another, for love is of God.", ref: "1 John 4:7" },
    { src: prenup(3782), alt: "Matching caps and suits", focus: "50% 50%", verse: "Walk in love, which is the bond of perfection.", ref: "Colossians 3:14" },
    { src: prenup(3787), alt: "Laughing together among the agaves", focus: "50% 55%", verse: "That your love may abound yet more and more.", ref: "Philippians 1:9" },
    { src: prenup(3802), alt: "Crossing the road in front of the tower", focus: "50% 50%", verse: "Let’s not love in word only, or with the tongue only, but in deed and truth.", ref: "1 John 3:18" },
    { src: prenup(3810), alt: "Hand in hand in front of the tower", focus: "50% 50%", verse: "What therefore God has joined together, let no man separate.", ref: "Mark 10:9" },
    { src: prenup(3853), alt: "A toast by the sea", focus: "50% 50%", verse: "The Lord make you to increase and abound in love one toward another.", ref: "1 Thessalonians 3:12" },
    { src: prenup(3855), alt: "Sipping wine at the picnic", focus: "50% 50%", verse: "Love covers a multitude of sins.", ref: "1 Peter 4:8" },
    { src: prenup(3858), alt: "Resting together by the water", focus: "30% 50%", verse: "God is love, and he who remains in love remains in God.", ref: "1 John 4:16" },
    { src: prenup(3859), alt: "Looking out at the view together", focus: "20% 50%", verse: "I have loved you with an everlasting love.", ref: "Jeremiah 31:3" },
    { src: prenup(3883), alt: "Laughing together at the picnic", focus: "40% 50%", verse: "They seemed to him but a few days, for the love he had for her.", ref: "Genesis 29:20" },
    { src: prenup(3886), alt: "A gentle touch on the cheek", focus: "50% 50%", verse: "There is no fear in love; but perfect love casts out fear.", ref: "1 John 4:18" },
    { src: prenup(3894), alt: "A kiss on the hand by the sea", focus: "50% 55%", verse: "Love one another, even as I have loved you.", ref: "John 15:12" },
    { src: prenup(3932), alt: "An embrace by the water in black and white", focus: "50% 12%", verse: "Many waters can’t quench love, neither can floods drown it.", ref: "Song of Solomon 8:7" },
    { src: prenup(3933), alt: "Pointing out to sea", focus: "60% 50%", verse: "Cause me to hear your loving kindness in the morning.", ref: "Psalm 143:8" },
    { src: prenup(3945), alt: "Lifted off the ground by the shore", focus: "50% 50%", verse: "We love him, because he first loved us.", ref: "1 John 4:19" },
    { src: prenup(3964), alt: "A walk at dusk", focus: "50% 40%", verse: "A threefold cord is not quickly broken.", ref: "Ecclesiastes 4:12" },
    { src: prenup(3969), alt: "Leaning on a shoulder at dusk", focus: "50% 35%", verse: "If we love one another, God remains in us.", ref: "1 John 4:12" },
    { src: prenup(3980), alt: "Hand in hand on the rocks as a boat goes by", focus: "35% 50%", verse: "The greatest of these is love.", ref: "1 Corinthians 13:13" },
    { src: prenup(3984), alt: "Together on the rocks at sunset", focus: "50% 50%", verse: "Love never fails.", ref: "1 Corinthians 13:8" },
  ],
};

export const venue = {
  label: "Ceremony & Reception",
  name: "The Bellavista Hotel",
  address: "Lapu-Lapu City",
  art: "venues/pavilion",
  // Opens directions from where the guest is. The numbers are the latitude and longitude of the venue.
  map: "https://www.google.com/maps/dir/?api=1&destination=10.321669383744268,123.9677468675058",
};
// To change the color of a suit, edit it here. `wear` is the text and `outfit` is the painting.
// To change the color of a suit, edit it here. `wear` is the text, `outfit` is the painting, and `color` is the circle in the row of wedding colors.
const bestMan = { wear: "Light beige suit", outfit: "formal/light-beige-suit" };
const groomsmen = { wear: "Dark blue suit", outfit: "formal/navy-suit" };

// `child: true` paints the outfit smaller than the outfits of the adults.
export const dressCode = [
  { group: "Parents", wear: "Silver-gray formal gown and suit", outfits: ["formal/gray-gown", "formal/father-gray-suit"] },
  { group: "Principal Sponsors", wear: "Beige formal attire", outfits: ["formal/beige-gown", "formal/khaki-suit"] },
  { group: "Secondary Sponsors", wear: "Any pastel color", outfits: ["formal/lilac-gown", "formal/blue-gown"] },
  { group: "Maid of Honor", wear: "Floral pastel long gown", outfits: ["formal/floral-pink"] },
  { group: "Best Man", wear: bestMan.wear, outfits: [bestMan.outfit] },
  { group: "Bridesmaids", wear: "Plain pastel long gowns", outfits: ["formal/lilac-gown", "formal/blue-gown", "guests/blush-dress"] },
  { group: "Groomsmen", wear: groomsmen.wear, outfits: [groomsmen.outfit] },
  { group: "Flower Girls", wear: "Any pastel-colored dress", outfits: ["formal/flower-girl-mint"], child: true },
  { group: "Ring & Bible Bearers", wear: "Dark blue suit", outfits: ["formal/bearer-navy-suit"], child: true },
  { group: "Guests", wear: "Pastel or floral pastel long gowns, or plain pastel polos with dress pants", outfits: ["guests/blush-dress", "guests/sage-polo-khaki-pants", "formal/floral-yellow"] },
];

export const dressCodeNote = "As always, we respectfully request no white attire, as this color is reserved for the bride.";

// Peach orange, pastel yellow, pink, lavender, sky blue, soft green.
export const palette = ["#f3b17f", "#f8e4a7", "#f599ae", "#dcbef0", "#a7d2f3", "#cee0b6"];

export const timeline = [
  { time: "2:30 PM", label: "Calling Time", icon: "schedule/clock" },
  { time: "3:00 PM", label: "Wedding Ceremony", icon: "schedule/rings" },
  { time: "4:00 PM", label: "Photo Op", icon: "schedule/camera" },
  { time: "5:00 PM", label: "Cocktail Hour", icon: "schedule/glass" },
  { time: "6:00 PM", label: "Reception", icon: "schedule/cake" },
  { time: "9:00 PM", label: "Send Off", icon: "schedule/car" },
] as const;

export const faqs = [
  {
    icon: "schedule/rings",
    q: "What time should we arrive?",
    a: "We kindly ask that you arrive no later than 2:30 PM, as the procession will begin promptly at 3:00 PM. Please allow some extra time for travel and traffic so you don't miss a moment!",
  },
  {
    icon: "ceremony/guests",
    q: "Can I bring a plus one?",
    a: "Your invitation comes with a specified number of seats reserved for you. We kindly ask that you keep within the allotted count shared with you. Thank you for your understanding and for celebrating with us.",
  },
  {
    icon: "ceremony/child",
    q: "Can we bring our kids to the wedding?",
    a: "As much as we love and adore your little ones, we are hoping to keep our celebration as intimate and adults-only as possible. We understand, however, that in certain circumstances this may not be possible — please reach out to us if so.",
  },
  {
    icon: "schedule/car",
    q: "Are there parking lots available in the area?",
    a: "You'll find plenty of parking available at the venue for your convenience.",
  },
  {
    icon: "schedule/glass",
    q: "What should we do while we wait for the reception?",
    a: "Snacks and refreshments will be available as you wait for the reception hall to open. Feel free to use this time to sign our guestbook, catch up with family and friends, find your seat, have fun at the photobooth, or simply wander around the venue.",
  },
  {
    icon: "schedule/heart",
    q: "Can I sit wherever I want?",
    a: "We've arranged it thoughtfully for you! The seats you're assigned to have good vibes and even better company.",
  },
  {
    icon: "ceremony/gift",
    q: "A note on gifts",
    a: "With all that we have, we've been truly blessed. Your presence and prayers are all that we request. But if you desire to give nonetheless, monetary gift is one we humbly suggest.",
  },
  {
    icon: "schedule/phone-off",
    q: "Unplugged ceremony — redefined",
    a: "Your presence makes our celebration even more meaningful, and we'd love for you to be fully present with us in every moment. To capture our day beautifully, we've invited professional photographers and videographers. We would truly appreciate your help in giving them the space they need.",
  },
  {
    icon: "schedule/camera",
    q: "Snap and share",
    a: `Our wedding day will be filled with countless moments — from laughter and happy tears to every small detail. Once the ceremony is over, feel free to take photos and share them using ${couple.hashtag}.`,
  },
  {
    icon: "schedule/clock",
    q: "Is RSVP really important?",
    a: "Yes, confirming your RSVP is important to us. It helps us finalize the headcount, seating, meals and make sure everyone has a comfortable seat.",
  },
  {
    icon: "ceremony/check",
    q: "How to RSVP?",
    a: "RSVP is easy! Go back to the home page, open the RSVP section, and let us know if you'll be attending on or before the deadline.",
  },
  {
    icon: "schedule/clock",
    q: "When is the appropriate time to leave?",
    a: "Our wedding has been over a year in the making, and we'd love for you to stay until the end of the celebration. Please don't eat and run!",
  },
] as const;

export const reminders = [
  { icon: "schedule/clock", label: "Be on time" },
  { icon: "schedule/phone-off", label: "Unplugged ceremony" },
  { icon: "schedule/heart", label: "Enjoy and have fun" },
] as const;

export const helpList = [
  "Join us in prayer for blessings and provisions",
  "Let us know if you'll be attending",
  "Dress in appropriate attire",
  "Be there on time",
  "Stay with us until the end of the program",
  "Participate, enjoy, and have fun!",
];

const names = (n: number, who: string) => Array.from({ length: n }, (_, i) => `${who} ${i + 1}`);

export const entourage = {
  parentsOfGroom: ["Mr. Groom's Father", "Mrs. Groom's Mother"],
  parentsOfBride: ["Mr. Bride's Father", "Mrs. Bride's Mother"],
  principalSponsors: { ninongs: names(10, "Mr. Ninong"), ninangs: names(10, "Mrs. Ninang") },
  bestMan: "Best Man Name",
  maidOfHonor: "Maid of Honor Name",
  secondarySponsors: [
    { role: "Candle", icon: "ceremony/candle", note: "To light our path", names: ["Mr. Candle Sponsor", "Ms. Candle Sponsor"] },
    { role: "Veil", icon: "ceremony/veil", note: "To clothe us as one", names: ["Mr. Veil Sponsor", "Ms. Veil Sponsor"] },
    { role: "Cord", icon: "ceremony/cord", note: "To bind us together", names: ["Mr. Cord Sponsor", "Ms. Cord Sponsor"] },
  ],
  groomsmen: names(4, "Groomsman"),
  bridesmaids: names(4, "Bridesmaid"),
  bearers: [
    { role: "Ring Bearer", icon: "schedule/rings", name: "Ring Bearer Name" },
    { role: "Coin Bearer", icon: "ceremony/coins", name: "Coin Bearer Name" },
    { role: "Bible Bearer", icon: "ceremony/bible", name: "Bible Bearer Name" },
  ],
  flowerGirls: names(3, "Flower Girl"),
};
