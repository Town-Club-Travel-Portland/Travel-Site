/* Town Club Travel Program: small page runtime.
   Renders the page template in <template id="dc-tpl"> using the Component class
   in <script type="text/x-dc">, and sends form entries to Netlify Forms. */
(function () {
  'use strict';
  var comp = null, tplRoot = null, mount = null, queued = false;

  function DCLogic(props) { this.props = props || {}; this.state = {}; }
  DCLogic.prototype.setState = function (patch) {
    var p = typeof patch === 'function' ? patch(this.state) : patch;
    for (var k in p) this.state[k] = p[k];
    schedule();
  };
  window.DCLogic = DCLogic;

  function schedule() {
    if (queued) return;
    queued = true;
    requestAnimationFrame(function () { queued = false; render(); });
  }

  function lookup(expr, scope) {
    expr = expr.trim();
    if (expr === 'true') return true;
    if (expr === 'false') return false;
    if (expr === 'null') return null;
    if (/^-?\d+(\.\d+)?$/.test(expr)) return +expr;
    var parts = expr.split('.'), v;
    for (var i = scope.length - 1; i >= 0; i--) {
      var s = scope[i];
      if (s != null && typeof s === 'object' && parts[0] in s) { v = s[parts[0]]; break; }
    }
    for (var j = 1; j < parts.length; j++) v = v == null ? undefined : v[parts[j]];
    return v;
  }
  var RE = /\{\{([^}]+)\}\}/g;
  /* Wording updates applied as pages draw: [old text, new text]. */
  var TEXT_FIXES = [
    ['A confirmation is on its way to your email. ', ''],
    ['to offer new, shared experiences', 'to offer exciting, shared experiences'],
    ['Dates may shift, and nothing', 'Dates may shift slightly, and nothing'],
    [' We hope it opens the door to new destinations, lasting friendships and rich cultural experiences.', ''],
    ['Upcoming Trips', 'Potential Trips']
  ];
  function fixText(t) {
    for (var i = 0; i < TEXT_FIXES.length; i++) t = t.split(TEXT_FIXES[i][0]).join(TEXT_FIXES[i][1]);
    return t;
  }
  /* Trip data updates, applied to each page's script before it runs: [old text, new text]. */
  var SRC_FIXES = [
    [
    "\n      { id: 'r1', page: 'rovos-rail.html', name: 'Rovos Rail: Southern Africa by Luxury Train', by: 'With Rovos Rail', dates: 'November 2028', photo: 'images/999cf47ac7280e2cd87874a297ee5117.jpg', photoAlt: 'A Rovos Rail carriage beside a lily pond and fountain' },",
    ""
    ],
    [
    "      { id: 'a1',",
    "      { id: 'r1', page: 'rovos-rail.html', name: 'Rovos Rail Golf Safari', by: 'With Rovos Rail', dates: 'September 6 to 15, 2028', photo: 'images/999cf47ac7280e2cd87874a297ee5117.jpg', photoAlt: 'A Rovos Rail carriage beside a lily pond and fountain' },\n      { id: 'a1',"
    ],
    [
    "\"r1\": {\"length\": \"Route to be chosen\", \"route\": \"Southern Africa\", \"level\": \"Restored Edwardian carriages, up to 72 guests\", \"overview\": \"Travel through southern Africa aboard restored Edwardian carriages, with fine dining and all meals and drinks included. The classic route links Pretoria and Cape Town through the Great Karoo and the Winelands.\", \"highlights\": [\"Pretoria to Cape Town through the Karoo and the Winelands\", \"Elegant suites with private bathrooms\", \"Restaurant and observation cars\", \"Meals, drinks, and excursions included\", \"A formal dinner each evening\"], \"days\": [], \"note\": \"Rovos Rail also runs longer journeys to Victoria Falls, Namibia, and beyond. The route and day by day plan will follow once chosen.\", \"source\": \"https://rovos.com\", \"sourceName\": \"Rovos Rail\"}",
    "\"r1\": {\"length\": \"10 days, 9 nights\", \"route\": \"Pretoria round trip\", \"level\": \"Restored Edwardian carriages\", \"overview\": \"Play South Africa's finest courses by luxury train. Tee off at Sun City, the Drakensberg, Durban and Eswatini, with game drives in Hluhluwe and Kruger. Non golfers have their own outings each day.\", \"highlights\": [\"Five rounds of golf, green fees and carts included\", \"Gary Player Country Club at Sun City\", \"Game drives in Hluhluwe and Kruger\", \"Royal Swazi in the Kingdom of Eswatini\", \"A full program for non golfers\"], \"days\": [[\"Day 1\", \"Depart Pretoria\"], [\"Days 2 to 5\", \"Sun City, the Drakensberg and Durban\"], [\"Days 6 to 8\", \"Hluhluwe, Eswatini and Kruger\"], [\"Day 9\", \"Golf at Highland Gate\"], [\"Day 10\", \"Return to Pretoria\"]], \"note\": \"Approx. $8,500 to $12,000 per person, depending on suite.\", \"source\": \"https://rovos.com\", \"sourceName\": \"Rovos Rail\"}"
    ],
    [
    "\"t10\": {\"length\": \"5 days, 4 nights\", \"route\": \"Salt Lake City to Denver\", \"level\": \"Aboard the glass domed Canyon Spirit\", \"overview\": \"Ride by daylight from Salt Lake City through Utah's canyons to Moab, then into the Rockies and on to Denver. Each night is spent in a different town, with time to explore.\", \"highlights\": [\"Daylight only rail views of canyons and mountain passes\", \"Red rock country around Moab\", \"Hot springs in Glenwood Springs\", \"Crossing the Continental Divide\", \"Time to explore Denver\"], \"days\": [[\"Day 1\", \"Arrive in Salt Lake City\"], [\"Day 2\", \"By rail through Price River Canyon to Moab\"], [\"Day 3\", \"Morning in Moab, then on to Glenwood Springs\"], [\"Day 4\", \"Along the Colorado River and over the Divide to Denver\"], [\"Day 5\", \"Free time in Denver, then home\"]], \"note\": \"The package you linked adds national park visits. This outline shows the base rail journey.\", \"source\": \"https://www.canyonspirit.com/packages/rockies-red-rocks-threeday-rail-classic-national-parks\", \"sourceName\": \"Canyon Spirit\"}",
    "\"t10\": {\"length\": \"4 days, 3 nights\", \"route\": \"Moab to Denver\", \"level\": \"Aboard the glass domed Canyon Spirit\", \"overview\": \"Start in Moab, gateway to Arches and Canyonlands. Two days of daylight rail carry you into Colorado and on to Denver. Each night is spent in a different town.\", \"highlights\": [\"Daylight only rail views of canyons and mountain passes\", \"Red rock country around Moab\", \"Hot springs in Glenwood Springs\", \"Crossing the Continental Divide\", \"A free day in Denver\"], \"days\": [[\"Day 1\", \"Arrive in Moab\"], [\"Day 2\", \"Afternoon train to Glenwood Springs\"], [\"Day 3\", \"By rail over the Divide to Denver\"], [\"Day 4\", \"Free day in Denver, then home\"]], \"note\": \"From approx. $2,200 per person. Park tours near Moab can be added.\", \"source\": \"https://www.canyonspirit.com/packages/rockies-red-rocks-twoday-rail-classic\", \"sourceName\": \"Canyon Spirit\"}"
    ],
    [
    "A discounted member rate on rooms",
    "Discounted rooms and rounds of golf"
    ],
    [
    "      { id: 't3',",
    "      { id: 'ic1', page: 'iceland.html', name: 'Iceland Adventure', by: 'With Classic Journeys', dates: 'July 25 to 30, 2027', photo: 'iceland-photo.jpg', photoAlt: 'A wide horseshoe waterfall pouring into a turquoise river in Iceland' },\n      { id: 't3',"
    ],
    [
    "      { id: 't3', stage: 'interest', page: 'finger-lakes.html', name: 'New York\\'s Finger Lakes Bike Tour', by: 'With Backroads', dates: 'September 20, 2027', photo: 'images/317f27e818e6acb4fb63f51a1e5cede9.jpg', photoAlt: 'Waterfall in a Finger Lakes gorge' },",
    "      { id: 't3', stage: 'interest', page: 'finger-lakes.html', name: 'New York\\'s Finger Lakes Bike Tour', by: 'With Backroads', dates: 'September 20 to 24, 2027', photo: 'images/317f27e818e6acb4fb63f51a1e5cede9.jpg', photoAlt: 'Waterfall in a Finger Lakes gorge' },"
    ],
    [
    "      { id: 't4', page: 'peru.html', stage: 'interest', name: 'Peru: Machu Picchu & the Sacred Valley', by: 'With Abercrombie & Kent', dates: 'October 22, 2027', photo: 'images/e4601b6ea06af2ec7b8c0910e04efab5.jpg', photoAlt: 'Machu Picchu at sunrise with Huayna Picchu behind' },",
    "      { id: 't4', page: 'peru.html', stage: 'interest', name: 'Peru: Machu Picchu & the Sacred Valley', by: 'With Abercrombie & Kent', dates: 'October 22 to 29, 2027', photo: 'images/e4601b6ea06af2ec7b8c0910e04efab5.jpg', photoAlt: 'Machu Picchu at sunrise with Huayna Picchu behind' },"
    ],
    [
    "      { id: 't5', page: 'polar-bears.html', name: 'Polar Bears: Tundra Lodge & Town Adventure', by: 'With Natural Habitat Adventures', dates: 'November 2027', photo: 'images/83375a43f131a7c560be456e1f707deb.jpg', photoAlt: 'A polar bear mother and two cubs walking across the snow' },",
    "      { id: 't5', page: 'polar-bears.html', name: 'Polar Bears: Tundra Lodge & Town Adventure', by: 'With Natural Habitat Adventures', dates: 'November 14 to 20, 2027', photo: 'images/83375a43f131a7c560be456e1f707deb.jpg', photoAlt: 'A polar bear mother and two cubs walking across the snow' },"
    ],
    [
    "      { id: 'u1', page: 'holiday-markets.html', name: 'European Holiday Markets River Cruise', by: 'With Uniworld \\u00b7 Nuremberg to Vienna', dates: 'December 2027', photo: 'images/7c9275e36ea87a8c1c896f2585650767.jpg', photoAlt: 'Vienna Christmas market glowing in front of City Hall at dusk' },",
    "      { id: 'u1', page: 'holiday-markets.html', name: 'A Merry Danube Christmas', by: 'With Riverside \\u00b7 Vienna round trip', dates: 'December 8 to 15, 2027', photo: 'images/7c9275e36ea87a8c1c896f2585650767.jpg', photoAlt: 'Vienna Christmas market glowing in front of City Hall at dusk' },"
    ],
    [
    "      { id: 't6', page: 'monarchs.html', name: 'Monarch Butterfly Migration', by: 'With Natural Habitat Adventures', dates: 'January 2028', photo: 'images/3a3919a541c6d83636c4b6374c36dae9.jpg', photoAlt: 'Monarch butterflies resting on purple flowers' },",
    "      { id: 't6', page: 'monarchs.html', name: 'Monarch Butterfly Migration', by: 'With Natural Habitat Adventures', dates: 'January 9 to 14, 2028', photo: 'images/3a3919a541c6d83636c4b6374c36dae9.jpg', photoAlt: 'Monarch butterflies resting on purple flowers' },"
    ],
    [
    "      { id: 't8', page: 'galapagos.html', name: 'Galápagos Cruise', by: 'With Aqua Expeditions', dates: 'April 2028', photo: 'images/a1bade75bdc3b3de4d75505209043b1a.jpg', photoAlt: 'Expedition yacht cruising past Pinnacle Rock in the Galápagos' },",
    "      { id: 't8', page: 'galapagos.html', name: 'Galápagos Cruise', by: 'With Aqua Expeditions', dates: 'April 14 to 21, 2028', photo: 'images/a1bade75bdc3b3de4d75505209043b1a.jpg', photoAlt: 'Expedition yacht cruising past Pinnacle Rock in the Galápagos' },"
    ],
    [
    "      { id: 't1',",
    "      { id: 'ce1', page: 'central-europe.html', name: 'Wonders of Budapest, Vienna and Prague', by: 'With Abercrombie & Kent', dates: 'June 7 to 16, 2028', photo: 'vienna-photo.jpg', photoAlt: 'Belvedere gardens in Vienna with St. Stephen\\'s Cathedral beyond' },\n      { id: 't1',"
    ],
    [
    "      { id: 't1', page: 'alaska-bears.html', stage: 'interest', name: 'Alaska Bear Camp', by: 'With Natural Habitat Adventures', dates: 'July 2028', photo: 'images/b6c61572c41a4ee29ae9099f0afd43bb.jpg', photoAlt: 'Brown bear crossing a tidal flat below snowy Alaska peaks' },",
    "      { id: 't1', page: 'alaska-bears.html', stage: 'interest', name: 'Alaska Bear Camp', by: 'With Natural Habitat Adventures', dates: 'July 15 to 20, 2028', photo: 'images/b6c61572c41a4ee29ae9099f0afd43bb.jpg', photoAlt: 'Brown bear crossing a tidal flat below snowy Alaska peaks' },"
    ],
    [
    "      { id: 't2', page: 'great-lakes.html', stage: 'interest', name: 'A Voyage Along the Great Lakes', by: 'With Ponant and Smithsonian Journeys', dates: 'August 2028', photo: 'images/93b0d66b86bda29fbf19164d2c1894ea.jpg', photoAlt: 'Ponant expedition ship at sea' },",
    "      { id: 't2', page: 'great-lakes.html', stage: 'interest', name: 'A Voyage Along the Great Lakes', by: 'With Ponant and Smithsonian Journeys', dates: 'August 26 to September 3, 2028', photo: 'images/93b0d66b86bda29fbf19164d2c1894ea.jpg', photoAlt: 'Ponant expedition ship at sea' },"
    ],
    [
    "      { id: 'm1',",
    "      { id: 'fp1', page: 'tahiti.html', name: 'French Polynesia: Raiatea and Bora Bora', by: 'With Silversea aboard Silver Whisper', dates: 'November 19 to 26, 2028', photo: 'tahiti-photo.jpg', photoAlt: 'Bora Bora peak above a deep blue lagoon and coral reef' },\n      { id: 'm1',"
    ],
    [
    "      { id: 'm1', page: 'mekong.html', name: 'Mekong River Cruise: Vietnam and Cambodia', by: 'With Aqua Expeditions aboard Aqua Mekong', dates: 'December 2028', photo: 'images/768678c3b7cf4a7de7c3c0658f9dfc25.jpg', photoAlt: 'Aqua Mekong glowing on the river under a violet sunset sky' },",
    "      { id: 'm1', page: 'mekong.html', name: 'Mekong River Cruise: Vietnam and Cambodia', by: 'With Aqua Expeditions aboard Aqua Mekong', dates: 'December 8 to 15, 2028', photo: 'images/768678c3b7cf4a7de7c3c0658f9dfc25.jpg', photoAlt: 'Aqua Mekong glowing on the river under a violet sunset sky' },"
    ],
    [
    "'With Backroads · September 2027 · Rochester, New York, roun",
    "'With Backroads · September 20 to 24, 2027 · Rochester, New York, roun"
    ],
    [
    "Abercrombie & Kent · October 2027 · Lima round trip\",",
    "Abercrombie & Kent · October 22 to 29, 2027 · Lima round trip\","
    ],
    [
    " \"Dates\", \"value\": \"October 22, 2027\"}, {\"label\": \"Length\", ",
    " \"Dates\", \"value\": \"October 22 to 29, 2027\"}, {\"label\": \"Length\", "
    ],
    [
    "Habitat Adventures · November 2027 · Winnipeg round trip\",",
    "Habitat Adventures · November 14 to 20, 2027 · Winnipeg round trip\","
    ],
    [
    ": \"Dates\", \"value\": \"November 2027\"}, {\"label\": \"Length\", \"v",
    ": \"Dates\", \"value\": \"November 14 to 20, 2027\"}, {\"label\": \"Length\", \"v"
    ],
    [
    " Habitat Adventures · January 2028 · Mexico City round trip\"",
    " Habitat Adventures · January 9 to 14, 2028 · Mexico City round trip\""
    ],
    [
    "\": \"Dates\", \"value\": \"January 2028\"}, {\"label\": \"Length\", \"v",
    "\": \"Dates\", \"value\": \"January 9 to 14, 2028\"}, {\"label\": \"Length\", \"v"
    ],
    [
    "With Aqua Expeditions · April 2028 · Baltra, Galápagos\",",
    "With Aqua Expeditions · April 14 to 21, 2028 · Baltra, Galápagos\","
    ],
    [
    "el\": \"Dates\", \"value\": \"April 2028\"}, {\"label\": \"Length\", \"value\": \"7 or 14 nights\"}, {\"label\": \"Route\", ",
    "el\": \"Dates\", \"value\": \"April 14 to 21, 2028\"}, {\"label\": \"Length\", \"value\": \"8 days, 7 nights\"}, {\"label\": \"Route\", "
    ],
    [
    "ral Habitat Adventures · July 2028 · Anchorage to Homer\",",
    "ral Habitat Adventures · July 15 to 20, 2028 · Anchorage to Homer\","
    ],
    [
    "bel\": \"Dates\", \"value\": \"July 2028\"}, {\"label\": \"Length\", \"v",
    "bel\": \"Dates\", \"value\": \"July 15 to 20, 2028\"}, {\"label\": \"Length\", \"v"
    ],
    [
    "mithsonian Journeys · August 2028 · Milwaukee to Toronto\",",
    "mithsonian Journeys · August 26 to September 3, 2028 · Milwaukee to Toronto\","
    ],
    [
    "\": \"Dates\", \"value\": \"August 2028\"}, {\"label\": \"Length\", \"va",
    "\": \"Dates\", \"value\": \"August 26 to September 3, 2028\"}, {\"label\": \"Length\", \"va"
    ],
    [
    "h Aqua Expeditions · December 2028 · Ho Chi Minh City, Phnom Penh or Siem Reap\",",
    "h Aqua Expeditions · December 8 to 15, 2028 · Ho Chi Minh City to Phnom Penh\","
    ],
    [
    ": \"Dates\", \"value\": \"December 2028\"}, {\"label\": \"Length\", \"value\": \"3 to 7 nights\"}, {\"label\": \"Route\", \"value\": \"Vietnam and Cambodia\"}, {\"label\": \"Price Range\", \"",
    ": \"Dates\", \"value\": \"December 8 to 15, 2028\"}, {\"label\": \"Length\", \"value\": \"8 days, 7 nights\"}, {\"label\": \"Route\", \"value\": \"Ho Chi Minh City to Phnom Penh\"}, {\"label\": \"Price Range\", \""
    ],
    [
    "e\": \"Getting there\", \"body\": \"Start and end in Ho Chi Minh City, Phnom Penh or Siem Reap.\"}, {\"title\": \"Good to know\",",
    "e\": \"Getting there\", \"body\": \"Fly into Ho Chi Minh City and home from Phnom Penh.\"}, {\"title\": \"Good to know\","
    ],
    [
    "      days: [{\"d\": \"Itinerary\", \"t\": \"A day by day plan will follow once the cruise length is chosen\"}],",
    "      days: [{\"d\": \"Day 1\", \"t\": \"Board in Ho Chi Minh City\"}, {\"d\": \"Day 2\", \"t\": \"Sa Dec and the Mekong Delta\"}, {\"d\": \"Days 3 to 4\", \"t\": \"Chau Doc and the Cambodian border\"}, {\"d\": \"Day 5\", \"t\": \"Phnom Penh\"}, {\"d\": \"Day 6\", \"t\": \"Kampong Chhnang\"}, {\"d\": \"Day 7\", \"t\": \"Kampong Tralach\"}, {\"d\": \"Day 8\", \"t\": \"Disembark in Phnom Penh\"}],"
    ],
    [
    "Dates\", \"value\": \"October 2028\"}, {\"label\": \"Length\", \"value",
    "Dates\", \"value\": \"October 2028, exact dates to follow\"}, {\"label\": \"Length\", \"value"
    ],
    [
    "\": \"Dates\", \"value\": \"May 2028\"}, {\"label\": \"Length\", \"value",
    "\": \"Dates\", \"value\": \"May 2028, exact dates to follow\"}, {\"label\": \"Length\", \"value"
    ],
    [
    ": \"Dates\", \"value\": \"June 2028\"}, {\"label\": \"Length\", \"value",
    ": \"Dates\", \"value\": \"June 2028, exact dates to follow\"}, {\"label\": \"Length\", \"value"
    ],
    [
    "      facts: [{\"label\": \"Dates\", \"value\": \"February 2028\"}, {\"label\": \"Length\", \"value\": \"8 days, 7 nights\"}, {\"labe",
    "      facts: [{\"label\": \"Dates\", \"value\": \"February 2028, exact dates to follow\"}, {\"label\": \"Length\", \"value\": \"8 days, 7 nights\"}, {\"labe"
    ],
    [
    "      name: \"European Holiday Markets River Cruise\",",
    "      name: \"A Merry Danube Christmas\","
    ],
    [
    "      subtitle: \"With Uniworld · December 2027 · Nuremberg to Vienna\",",
    "      subtitle: \"With Riverside aboard Riverside Mozart · December 8 to 15, 2027 · Vienna round trip\","
    ],
    [
    ": \"Dates\", \"value\": \"December 2027\"}, {\"label\": \"Length\", \"value\": \"8 days, 7 nights\"}, {\"label\": \"Route\", \"value\": \"Nuremberg to Vienna\"}, {\"label\": \"Price Range\", \"value\": \"From $4,549 per person\", \"star\": true}, {\"label\": \"Group Size\", \"value\": \"Uniworld river ship\"}, {\"label\": \"Activity Level\"",
    ": \"Dates\", \"value\": \"December 8 to 15, 2027\"}, {\"label\": \"Length\", \"value\": \"8 days, 7 nights\"}, {\"label\": \"Route\", \"value\": \"Vienna round trip\"}, {\"label\": \"Price Range\", \"value\": \"From approx. $5,050 per person\", \"star\": true}, {\"label\": \"Group Size\", \"value\": \"Ship of up to 162 guests\"}, {\"label\": \"Activity Level\""
    ],
    [
    "iew: \"A festive Danube cruise through Germany and Austria. Call at Christmas markets, historic towns and the Wachau Valley. Sip mulled wine and shop for handmade gifts along the way.\",",
    "iew: \"A festive Danube cruise from Vienna aboard Riverside Mozart, one of Europe's most spacious river ships. Visit Christmas markets in Austria and Germany. Sip mulled wine, shop for handmade gifts and return to Vienna's 17 markets.\","
    ],
    [
    "      highlights: [\"Nuremberg's famous Christmas market\", \"Regensburg and its castle market\", \"Passau, Linz and the Wachau Valley\", \"A guided Taste of Christmas program\", \"Vienna's markets and the Belvedere\"],",
    "      highlights: [\"Two days in Vienna and its Christmas markets\", \"Melk Abbey above the Danube\", \"Linz and Passau markets\", \"Krems in the Wachau Valley\", \"All suite ship with butler service\"],"
    ],
    [
    "etting there\", \"body\": \"Fly into Nuremberg and home from Vienna. Flights and transfers are extra.\"}, {\"title\": \"Goo",
    "etting there\", \"body\": \"Fly in and out of Vienna. Flights are extra.\"}, {\"title\": \"Goo"
    ],
    [
    "      days: [{\"d\": \"Day 1\", \"t\": \"Embark in Nuremberg\"}, {\"d\": \"Day 2\", \"t\": \"Nuremberg's Old Town and Christmas market\"}, {\"d\": \"Day 3\", \"t\": \"Regensburg by day and the castle market by night\"}, {\"d\": \"Day 4\", \"t\": \"The Bavarian Forest, then Passau\"}, {\"d\": \"Day 5\", \"t\": \"Linz and its two markets\"}, {\"d\": \"Day 6\", \"t\": \"The Wachau Valley and Dürnstein\"}, {\"d\": \"Day 7\", \"t\": \"Vienna and a farewell dinner\"}, {\"d\": \"Day 8\", \"t\": \"Disem",
    "      days: [{\"d\": \"Days 1 to 2\", \"t\": \"Board in Vienna and visit its Christmas markets\"}, {\"d\": \"Day 3\", \"t\": \"Melk and its abbey\"}, {\"d\": \"Day 4\", \"t\": \"Mauthausen and Linz\"}, {\"d\": \"Day 5\", \"t\": \"Passau, Germany\"}, {\"d\": \"Day 6\", \"t\": \"Linz\"}, {\"d\": \"Day 7\", \"t\": \"Linz and Krems\"}, {\"d\": \"Day 8\", \"t\": \"Disem"
    ],
    [
    "      stayTitle: \"S.S. Beatrice or S.S. Emilie\",",
    "      stayTitle: \"Riverside Mozart\","
    ],
    [
    "      stayBody: \"Uniworld's boutique river ships. Riverview staterooms and suites with Savoir beds and fine linens.\",",
    "      stayBody: \"An all suite ship for up to 162 guests. Suites are among the largest on any river, and every suite has a butler.\","
    ],
    [
    "\"k\": \"Per person\", \"v\": \"From $4,549\"}, {\"k\": \"Solo travelers\", \"v\": \"Single supplement applies\"}, {\"k\": \"Based on\", \"v\": \"Double occupancy\"}, {\"k\": \"Airfare\", \"v\": \"Not",
    "\"k\": \"Per person\", \"v\": \"From approx. $5,050\"}, {\"k\": \"Solo travelers\", \"v\": \"To be confirmed\"}, {\"k\": \"Fare options\", \"v\": \"Full board to all inclusive\"}, {\"k\": \"Airfare\", \"v\": \"Not"
    ],
    [
    "uded: [\"All meals on board\", \"Unlimited drinks, including wine and spirits\", \"Six days of guided excursions\", \"Gratuities for crew and cruise manager\", \"Bikes and walking sticks\", \"Free Wi-Fi\"],",
    "uded: [\"All meals on board\", \"Butler service\", \"Gratuities\", \"Free Wi-Fi\", \"Drinks and excursions with the all inclusive fare\"],"
    ],
    [
    "      excluded: \"airfare, airport transfers and optional Prague extensions\"",
    "      excluded: \"airfare and transfers\""
    ],
    [
    "      { id: 't2',",
    "      { id: 'sc1', page: 'scotland.html', name: 'Scottish Highland Fling', by: 'With Globus', dates: 'August 10 to 19, 2028', photo: 'scotland-photo.jpg', photoAlt: 'Green Highland valley with heather and yellow wildflowers below misty hills' },\n      { id: 't2',"
    ],
    [
    "      { id: 'ic1',",
    "      { id: 'qc1', page: 'quebec.html', name: 'Québec and Charlevoix', by: 'With Classic Journeys', dates: 'June 13 to 18, 2027', photo: 'quebec-photo.jpg', photoAlt: 'The Château Frontenac above Old Québec and the St. Lawrence River at sunset' },\n      { id: 'ic1',"
    ],
    [
    "      { id: 't3',",
    "      { id: 'pe1', page: 'peaks-europe.html', name: 'Peaks of Europe: The Alps to the Dolomites', by: 'With Collette', dates: 'August 6 to 18, 2027', photo: 'peaks-photo.jpg', photoAlt: 'Flower lined river in Chamonix with snowy Mont Blanc behind' },\n      { id: 't3',"
    ]
    ];
  /* Main page trip details to add or replace, by trip id. */
  var DETAILS_PATCH = {"qc1": {"length": "6 days, 5 nights", "route": "Québec City round trip", "level": "Small group, up to 18 guests", "overview": "A walking tour of Old Québec and the Charlevoix region, with whale watching in the Saguenay Fjord and two national parks.", "highlights": ["Old Québec and the Château Frontenac", "Whale watching in the Saguenay Fjord", "Fairmont Le Manoir Richelieu", "Grands-Jardins National Park", "Île d'Orléans and Montmorency Falls"], "days": [["Day 1", "Québec City"], ["Days 2 to 3", "La Malbaie and Tadoussac"], ["Days 4 to 5", "Baie-St-Paul and Grands-Jardins"], ["Day 6", "Île d'Orléans, then depart"]], "note": "From $5,095 per person.", "source": "https://www.classicjourneys.com/trip/quebec-charlevoix/", "sourceName": "Classic Journeys"}, "pe1": {"length": "13 days, 11 nights", "route": "Chamonix to Venice", "level": "Guided coach tour", "overview": "Cross the Alps through France, Switzerland, Liechtenstein, Austria and Italy, from Mont Blanc to the Dolomites.", "highlights": ["Chamonix below Mont Blanc", "The Jungfraujoch, Top of Europe", "The GoldenPass train", "Lucerne, Innsbruck and Cortina", "Prosecco and a Venetian villa"], "days": [["Day 1", "Overnight flight to Europe"], ["Days 2 to 4", "Chamonix and Annecy"], ["Days 5 to 7", "Gstaad, Grindelwald and the Jungfraujoch"], ["Days 8 to 9", "Lucerne and Seefeld"], ["Days 10 to 12", "Innsbruck, the Dolomites and Cortina"], ["Day 13", "Depart from Venice"]], "note": "From $6,999 per person.", "source": "https://www.gocollette.com/en-us/tours/europe/switzerland/peaks-of-europe", "sourceName": "Collette"}, "sc1": {"length": "10 days, 9 nights", "route": "Edinburgh to Glasgow", "level": "Guided coach tour", "overview": "Loop through the Highlands from Edinburgh to Glasgow. Visit Orkney, Skye and Iona, with the Royal Edinburgh Military Tattoo in August.", "highlights": ["The Royal Edinburgh Military Tattoo", "Edinburgh Castle", "A day in the Orkney Islands", "The Isle of Skye", "Iona Abbey and a whisky distillery"], "days": [["Days 1 to 2", "Edinburgh and the Tattoo"], ["Days 3 to 5", "Inverness, Thurso and Orkney"], ["Days 6 to 7", "Gairloch, Skye and Glencoe"], ["Day 8", "Mull and Iona"], ["Days 9 to 10", "Loch Lomond and Glasgow"]], "note": "From approx. $5,000 per person.", "source": "https://www.globusjourneys.com/tour/scottish-highland-fling/gm/", "sourceName": "Globus"}, "ce1": {"length": "10 days, 9 nights", "route": "Budapest to Prague", "level": "Small group, up to 18 guests", "overview": "Discover three grand capitals of Central Europe: Budapest, Vienna and Prague. Local experts lead every visit, with a winery stop in Moravia on the way.", "highlights": ["A private Danube night cruise in Budapest", "A Mozarthaus concert in Vienna", "Klimt at the Belvedere", "A Moravian winery", "Prague's Strahov Monastery library"], "days": [["Days 1 to 3", "Budapest"], ["Days 4 to 6", "Bratislava and Vienna"], ["Day 7", "Moravia, then Prague"], ["Days 8 to 10", "Prague"]], "note": "From approx. $11,000 per person.", "source": "https://www.abercrombiekent.com/journeys/small-group-journeys/wonders-of-budapest-vienna-and-prague", "sourceName": "Abercrombie & Kent"}, "ic1": {"length": "6 days, 5 nights", "route": "Reykjavik round trip", "level": "Small group, up to 15 guests", "overview": "Explore Iceland's south coast under the midnight sun. Walk to waterfalls and black sand beaches, step onto a glacier and see icebergs in the Glacier Lagoon.", "highlights": ["Thingvellir and the Golden Circle", "Waterfalls and black sand beaches", "A guided glacier walk", "Jökulsárlón Glacier Lagoon", "Long summer days"], "days": [["Day 1", "Meet in Reykjavik"], ["Days 2 to 3", "Golden Circle and the south coast"], ["Day 4", "Glacier walk and Jökulsárlón"], ["Days 5 to 6", "Back to Reykjavik"]], "note": "From $8,500 per person.", "source": "https://www.classicjourneys.com/trip/iceland-adventure-tour/", "sourceName": "Classic Journeys"}, "fp1": {"length": "8 days, 7 nights", "route": "Papeete round trip", "level": "Aboard Silver Whisper", "overview": "Sail the Society Islands on the all inclusive Silver Whisper. Call at Moorea, Taha'a, Raiatea and Huahine, then end with two days in Bora Bora.", "highlights": ["Two days in Bora Bora", "Vanilla scented Taha'a", "Sacred Raiatea", "Moorea's dramatic peaks", "Lagoons for swimming and snorkeling"], "days": [["Day 1", "Board in Papeete"], ["Days 2 to 5", "Moorea, Taha'a, Raiatea and Huahine"], ["Days 6 to 7", "Bora Bora"], ["Day 8", "Disembark in Papeete"]], "note": "From approx. $3,500 per person, all inclusive.", "source": "https://www.silversea.com/destinations/french-polynesia-pacific-cruise/papeete-tahiti-to-papeete-tahiti-wh281119007.html", "sourceName": "Silversea"}, "u1": {"length": "8 days, 7 nights", "route": "Vienna round trip", "level": "Aboard Riverside Mozart", "overview": "A festive Danube cruise from Vienna aboard the all suite Riverside Mozart. Visit Christmas markets in Austria and Germany, with two days in Vienna.", "highlights": ["Vienna and its Christmas markets", "Melk Abbey above the Danube", "Linz and Passau markets", "Krems in the Wachau Valley", "Butler service in every suite"], "days": [["Days 1 to 2", "Board in Vienna and visit its markets"], ["Day 3", "Melk"], ["Day 4", "Mauthausen and Linz"], ["Day 5", "Passau, Germany"], ["Days 6 to 7", "Linz and Krems"], ["Day 8", "Disembark in Vienna"]], "note": "From approx. $5,050 per person.", "source": "https://riverside-cruises.com/en/routen/27-X-VP4PV3", "sourceName": "Riverside Luxury Cruises"}, "t8": {"length": "8 days, 7 nights", "route": "Baltra or Santa Cruz Island", "level": "Aboard the superyacht Aqua Mare", "overview": "Small group expedition cruising through the Galápagos on a luxury superyacht. Days bring guided hikes, snorkeling, and close wildlife encounters, with fine dining back on board.", "highlights": ["Just eight guests per naturalist guide", "Hikes, snorkeling, kayaking, and paddle boarding", "Penguins, blue footed boobies, giant tortoises, and sea lions", "A sun deck, jacuzzi, and panoramic lounge", "Menus by chef Pedro Miguel Schiaffino"], "days": [], "note": "Choose the East or West route, or combine both for 14 nights. A day by day plan will follow once a route is chosen.", "source": "https://www.aquaexpeditions.com/destinations/galapagos-cruise", "sourceName": "Aqua Expeditions"}, "m1": {"length": "8 days, 7 nights", "route": "Ho Chi Minh City to Phnom Penh", "level": "Aboard the 40 guest Aqua Mekong", "overview": "Cruise the lower Mekong through Cambodia and Vietnam on an intimate expedition ship. Small group outings include kayaking, cycling, and village visits.", "highlights": ["A traditional Khmer Apsara dance", "Floating villages and markets on Tonle Sap Lake", "Silk weaving on Silk Island", "A silversmith village", "A monk's blessing in a floating village"], "days": [], "note": "A day by day plan will follow once the cruise length is chosen.", "source": "https://www.aquaexpeditions.com/destinations/mekong-river-cruise", "sourceName": "Aqua Expeditions"}};
  function fixSrc(t) {
    for (var i = 0; i < SRC_FIXES.length; i++) t = t.split(SRC_FIXES[i][0]).join(SRC_FIXES[i][1]);
    var k = t.indexOf('const details = ');
    if (k >= 0) {
      var s = k + 16, e = t.indexOf(';\n', s);
      try {
        var det = JSON.parse(t.slice(s, e));
        for (var id in DETAILS_PATCH) det[id] = DETAILS_PATCH[id];
        t = t.slice(0, s) + JSON.stringify(det) + t.slice(e);
      } catch (err) {}
    }
    return t;
  }
  function interp(str, scope) {
    return str.replace(RE, function (m, e) {
      var v = lookup(e, scope);
      return v == null || v === false ? '' : String(v);
    });
  }
  function whole(str) { var m = str.match(/^\s*\{\{([^}]+)\}\}\s*$/); return m ? m[1] : null; }

  /* Questions? pop-up: shows the travel email, with Open Email and Copy Address buttons. */
  var EMAIL = 'travel@thetownclub.org';
  function questionsButton(size, spacing, height) {
    return { tag: 'button', ns: 'http://www.w3.org/1999/xhtml', attrs: { type: 'button', style: 'display: inline-flex; align-items: center; padding: 0; border: none; background: transparent; color: #284D6A; font-family: inherit; font-size: ' + size + 'px; letter-spacing: ' + spacing + '; text-transform: uppercase; cursor: pointer; min-height: ' + height }, on: { click: openQuestions }, kids: [{ text: 'Questions?' }] };
  }
  var qaBox = null;
  function el(tag, style, text) {
    var e = document.createElement(tag);
    if (style) e.setAttribute('style', style);
    if (text) e.textContent = text;
    return e;
  }
  function closeQuestions() { if (qaBox) { qaBox.remove(); qaBox = null; } }
  function openQuestions() {
    closeQuestions();
    var back = el('div', 'position: fixed; top: 0; left: 0; right: 0; bottom: 0; z-index: 60; background: rgba(15, 34, 51, 0.62); display: flex; align-items: center; justify-content: center; padding: 24px; box-sizing: border-box');
    back.addEventListener('click', function (e) { if (e.target === back) closeQuestions(); });
    var box = el('div', "position: relative; width: 100%; max-width: 540px; background: #FFFFFF; border-top: 4px solid #284D6A; box-shadow: 0 24px 60px rgba(0, 0, 0, 0.3); padding: 40px 36px 36px; box-sizing: border-box; display: flex; flex-direction: column; gap: 14px; font-family: 'Palatino Linotype', Palatino, 'Book Antiqua', Georgia, serif; color: #1E2422; text-align: left");
    box.setAttribute('role', 'dialog'); box.setAttribute('aria-modal', 'true'); box.setAttribute('aria-label', 'Questions');
    var x = el('button', 'position: absolute; top: 14px; right: 14px; width: 44px; height: 44px; border: none; border-radius: 50%; background: #F3EFE6; color: #284D6A; cursor: pointer; font-size: 20px; line-height: 1', '\u00d7');
    x.type = 'button'; x.setAttribute('aria-label', 'Close'); x.addEventListener('click', closeQuestions);
    var addr = el('div', 'padding: 16px 18px; background: #FBF9F4; border: 1px solid #CCA558; font-size: 22px; color: #284D6A; user-select: all; -webkit-user-select: all; word-break: break-all', EMAIL);
    var row = el('div', 'display: flex; flex-wrap: wrap; gap: 12px');
    var open = el('a', 'display: inline-flex; align-items: center; justify-content: center; min-height: 48px; padding: 0 24px; background: #F2B33D; color: #1D3A51; border: 1px solid #F2B33D; font-size: 13px; font-weight: bold; letter-spacing: 0.2em; text-transform: uppercase; text-decoration: none', 'Open Email');
    open.href = 'mailto:' + EMAIL;
    var copy = el('button', 'min-height: 48px; padding: 0 24px; background: transparent; color: #284D6A; border: 1px solid #284D6A; font-family: inherit; font-size: 13px; letter-spacing: 0.2em; text-transform: uppercase; cursor: pointer', 'Copy Address');
    copy.type = 'button';
    copy.addEventListener('click', function () {
      try { navigator.clipboard.writeText(EMAIL); } catch (e) {}
      try { var r = document.createRange(); r.selectNodeContents(addr); var sel = window.getSelection(); sel.removeAllRanges(); sel.addRange(r); } catch (e) {}
      copy.textContent = 'Copied';
    });
    row.appendChild(open); row.appendChild(copy);
    box.appendChild(x);
    box.appendChild(el('span', 'font-size: 12px; letter-spacing: 0.22em; text-transform: uppercase; color: #49607F', 'Questions?'));
    box.appendChild(el('h2', 'margin: 0; padding-right: 48px; font-size: 30px; line-height: 1.2; font-weight: normal', 'We would love to hear from you.'));
    box.appendChild(el('p', 'margin: 0; font-size: 17px; line-height: 1.6; color: #3A423F', 'Email the Travel & Reciprocity Committee at:'));
    box.appendChild(addr); box.appendChild(row);
    box.appendChild(el('p', 'margin: 0; font-size: 15px; font-style: italic; line-height: 1.6; color: #4A524F', 'If your email does not open, copy the address above. Then paste it into a new message.'));
    back.appendChild(box);
    document.body.appendChild(back);
    qaBox = back;
    x.focus();
  }
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape') closeQuestions(); });

  /* Build a light virtual tree from the template. */
  function build(nodes, scope, out) {
    for (var i = 0; i < nodes.length; i++) {
      var n = nodes[i];
      if (n.nodeType === 3) { out.push({ text: fixText(interp(n.data, scope)) }); continue; }
      if (n.nodeType !== 1) continue;
      /* Phone numbers are not collected, so the phone field is left out. */
      if (n.localName === 'label' && /^\s*Phone/.test(n.textContent)) continue;
      /* The opening intro line on the main page was removed. */
      if (n.localName === 'p' && /^\s*The Town Club is developing this program/.test(n.textContent)) continue;
      /* The Questions contact block in the footer was removed. */
      if (n.localName === 'div' && n.firstElementChild && n.firstElementChild.textContent.trim() === 'Questions?') continue;
      /* The footer with the club name and address was removed. */
      if (n.localName === 'footer') continue;
      if (n.localName === 'template' && n.hasAttribute('data-if')) {
        if (lookup(whole(n.getAttribute('data-if')) || 'false', scope)) build(n.content.childNodes, scope, out);
        continue;
      }
      if (n.localName === 'template' && n.hasAttribute('data-for')) {
        var list = lookup(whole(n.getAttribute('data-for')) || '', scope) || [];
        var as = n.getAttribute('data-as') || 'item';
        for (var k = 0; k < list.length; k++) {
          var frame = {}; frame[as] = list[k];
          build(n.content.childNodes, scope.concat([frame]), out);
        }
        continue;
      }
      var v = { tag: n.localName, ns: n.namespaceURI, attrs: {}, on: {}, kids: [] };
      for (var a = 0; a < n.attributes.length; a++) {
        var at = n.attributes[a], name = at.name;
        if (name.indexOf('hint-') === 0) continue;
        if (/^on[a-z]+$/.test(name)) {
          var w = whole(at.value);
          if (w) { var fn = lookup(w, scope); if (typeof fn === 'function') v.on[name.slice(2)] = fn; }
          continue;
        }
        v.attrs[name] = interp(at.value, scope);
      }
      build((n.localName === 'template' ? n.content : n).childNodes, scope, v.kids);
      var label = n.textContent.replace(/\s+/g, ' ').trim();
      /* A Questions? button in the menu at the top of every page. */
      if (n.localName === 'a' && label === 'Club Home' && n.parentNode && n.parentNode.localName === 'nav') {
        out.push(questionsButton(13, '0.18em', '24px'));
        out.push(v);
        continue;
      }
      if (n.localName === 'a' && label === 'All Trips') {
        out.push({ tag: 'div', ns: v.ns, attrs: { style: 'display: flex; flex-wrap: wrap; align-items: center; gap: 8px 32px' }, on: {}, kids: [questionsButton(15, '0.08em', '44px'), v] });
        continue;
      }
      out.push(v);
      /* A line with the travel email under the main page introduction. */
      if (n.localName === 'p' && /^Each trip is real\./.test(label)) {
        out.push({ tag: 'p', ns: v.ns, attrs: { style: 'margin: 0; font-size: 17px; line-height: 1.6; color: #4A524F' }, on: {}, kids: [
          { text: 'Questions? Write to us at ' },
          { tag: 'a', ns: v.ns, attrs: { href: 'mailto:' + EMAIL, style: 'color: #284D6A' }, on: {}, kids: [{ text: EMAIL }] },
          { text: '.' }] });
      }
    }
    return out;
  }

  function listen(el, type) {
    el.addEventListener(type, function (e) {
      if (type === 'submit') {
        e.preventDefault();
        sendToNetlify(el);
      }
      var f = el._on && el._on[type];
      if (f) f(e);
    });
  }
  function setEvents(el, on) {
    el._on = on;
    el._types = el._types || {};
    for (var t in on) if (!el._types[t]) { el._types[t] = 1; listen(el, t); }
    if (el.localName === 'form' && !el._types.submit) { el._types.submit = 1; listen(el, 'submit'); }
  }
  function create(v) {
    if ('text' in v) return document.createTextNode(v.text);
    var el = document.createElementNS(v.ns, v.tag);
    for (var a in v.attrs) el.setAttribute(a, v.attrs[a]);
    setEvents(el, v.on);
    for (var i = 0; i < v.kids.length; i++) el.appendChild(create(v.kids[i]));
    return el;
  }
  function same(n, v) {
    if ('text' in v) return n.nodeType === 3;
    return n.nodeType === 1 && n.localName === v.tag && n.namespaceURI === v.ns;
  }
  function update(n, v) {
    if ('text' in v) { if (n.data !== v.text) n.data = v.text; return; }
    var old = n.attributes;
    for (var i = old.length - 1; i >= 0; i--) if (!(old[i].name in v.attrs)) n.removeAttribute(old[i].name);
    for (var a in v.attrs) if (n.getAttribute(a) !== v.attrs[a]) n.setAttribute(a, v.attrs[a]);
    setEvents(n, v.on);
    patch(n, v.kids);
  }
  function patch(el, kids) {
    var old = Array.prototype.slice.call(el.childNodes);
    for (var i = 0; i < kids.length; i++) {
      var n = old[i];
      if (!n) el.appendChild(create(kids[i]));
      else if (!same(n, kids[i])) el.replaceChild(create(kids[i]), n);
      else update(n, kids[i]);
    }
    for (var j = kids.length; j < old.length; j++) el.removeChild(old[j]);
  }

  function render() {
    var vals = comp.renderVals();
    if (vals && vals.name && vals.subtitle && document.title !== vals.name) document.title = vals.name;
    patch(mount, build(tplRoot.content.childNodes, [vals], []));
  }

  /* Form entries go to Netlify Forms. Each answer gets its own field, so the
     notification email reads clearly.
     The forms are declared for Netlify in netlify-forms.html.
     trip-interest: trip, name, email, travelers, preferences, comments
     trip-suggestion: name, email, destination, styles, traveling, comments */
  function labelText(field) {
    var lab = field.closest('label');
    if (!lab) return field.name || '';
    var t = '';
    lab.childNodes.forEach(function (c) { if (c.nodeType === 3) t += c.data; });
    return t.replace(/\s+/g, ' ').replace(/\*/g, '').trim();
  }
  function sendToNetlify(form) {
    var isSuggest = /trip idea/i.test(form.textContent);
    var dialog = form.closest('[role=dialog]');
    var h2 = dialog && dialog.querySelector('h2');
    var data = isSuggest
      ? { 'form-name': 'trip-suggestion', name: '', email: '', destination: '', styles: '', traveling: '', comments: '' }
      : { 'form-name': 'trip-interest', trip: h2 ? h2.textContent.trim() : '', name: '', email: '', travelers: '', preferences: '', comments: '' };
    var first = '', last = '', prefs = [], groups = {};
    Array.prototype.forEach.call(form.elements, function (f) {
      if (!f.localName || f.type === 'submit' || f.type === 'button') return;
      var label = labelText(f);
      if (f.type === 'checkbox') {
        if (!f.checked) return;
        var fs = f.closest('fieldset'), lg = fs && fs.querySelector('legend');
        var q = lg ? lg.textContent : '';
        var k = /style/i.test(q) ? 'styles' : 'traveling';
        (groups[k] = groups[k] || []).push(label);
        return;
      }
      var val = (f.value || '').trim();
      if (!val) return;
      if (/^first name/i.test(label)) first = val;
      else if (/^last name/i.test(label)) last = val;
      else if (/^email/i.test(label)) data.email = val;
      else if (/^phone/i.test(label)) return;
      else if (isSuggest && /destination|trip idea/i.test(label)) data.destination = val;
      else if (isSuggest) data.comments = val;
      else if (/how many travelers/i.test(label)) data.travelers = val;
      else if (/questions|wishes|ideas/i.test(label)) data.comments = val;
      else prefs.push(label + ' ' + val);
    });
    for (var g in groups) data[g] = groups[g].join(', ');
    if (!isSuggest) data.preferences = prefs.join('\n');
    data.name = (first + ' ' + last).trim();
    var body = Object.keys(data).map(function (k) { return encodeURIComponent(k) + '=' + encodeURIComponent(data[k]); }).join('&');
    try {
      fetch('/', { method: 'POST', headers: { 'Content-Type': 'application/x-www-form-urlencoded' }, body: body })
        .catch(function () {});
    } catch (e) { /* preview without Netlify */ }
  }

  function start() {
    tplRoot = document.getElementById('dc-tpl');
    if (!tplRoot && window.TRIP_TPL) { tplRoot = document.createElement('template'); tplRoot.innerHTML = window.TRIP_TPL; }
    mount = document.getElementById('dc-root');
    var src = document.querySelector('script[type="text/x-dc"]');
    var props = {};
    try {
      var defs = JSON.parse(src.getAttribute('data-props') || '{}');
      for (var k in defs) if (k.charAt(0) !== '$' && defs[k] && 'default' in defs[k]) props[k] = defs[k]['default'];
    } catch (e) {}
    var Component = new Function('DCLogic', fixSrc(src.textContent) + '\nreturn Component;')(DCLogic);
    comp = new Component(props);
    render();
    if (location.hash) {
      var t = document.getElementById(location.hash.slice(1));
      if (t) t.scrollIntoView();
    }
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start);
  else start();
})();
