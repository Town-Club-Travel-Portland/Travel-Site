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
    [' We hope it opens the door to new destinations, lasting friendships and rich cultural experiences.', '']
  ];
  function fixText(t) {
    for (var i = 0; i < TEXT_FIXES.length; i++) t = t.split(TEXT_FIXES[i][0]).join(TEXT_FIXES[i][1]);
    return t;
  }
  /* Trip data updates for the main page, applied to its script before it runs: [old text, new text]. */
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
    ]
    ];
  function fixSrc(t) {
    for (var i = 0; i < SRC_FIXES.length; i++) t = t.split(SRC_FIXES[i][0]).join(SRC_FIXES[i][1]);
    return t;
  }
  function interp(str, scope) {
    return str.replace(RE, function (m, e) {
      var v = lookup(e, scope);
      return v == null || v === false ? '' : String(v);
    });
  }
  function whole(str) { var m = str.match(/^\s*\{\{([^}]+)\}\}\s*$/); return m ? m[1] : null; }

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
      out.push(v);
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
