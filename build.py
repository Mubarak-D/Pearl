"""Writes index.html and menu.html. Run: python3 build.py"""
from html import escape
from pathlib import Path

HERE = Path(__file__).parent
PHONE = "077 777 8410"
TEL = "tel:+94777778410"
WA = "https://wa.me/94777778410"
FACEBOOK = "https://www.facebook.com/pearlbeachparadise/"
MAPS = "https://www.google.com/maps/search/?api=1&query=Pearl+Beach+Paradise+81%2FA+Ramakrishna+Rd+Colombo"
V = "17"

# Copied from a customer's photo of the menu on Restaurant Guru, late 2026. Two prices = two portion sizes.
MENU = [
    ("rice", "Fried rice", [
        ("Pearl Beach special rice", 3670, 3970), ("Seafood fried rice", 2970, 3370), ("Mixed fried rice", 3470, 3770),
        ("Chicken fried rice", 2570, 2970), ("Vegetable fried rice", 2270, 2570)]),
    ("mongolian", "Mongolian rice", [
        ("Seafood Mongolian rice", 3170, 3570), ("Mixed Mongolian rice", 3370, 3870), ("Chicken Mongolian rice", 2970, 3370)]),
    ("nasi", "Nasi goreng", [
        ("Seafood nasi goreng", 3070, 3370), ("Mixed nasi goreng", 3570, 3970), ("Chicken nasi goreng", 2770, 3070),
        ("Vegetable nasi goreng", 2370, 2670)]),
    ("noodles", "Noodles", [
        ("Seafood fried noodles", 2670, 3070), ("Mixed fried noodles", 3470, 3870), ("Chicken fried noodles", 2570, 2970),
        ("Vegetable fried noodles", 2270, 2570)]),
    ("chopsuey", "Chopsuey", [
        ("Seafood chopsuey rice", 3270, 3670), ("Seafood chopsuey noodles", 3270, 3870), ("Mixed chopsuey rice", 3670, 3970),
        ("Chicken chopsuey rice", 2670, 3070), ("Chicken chopsuey noodles", 2670, 3070), ("Vegetable chopsuey rice", 2270, 2470)]),
    ("kottu", "Kottu", [
        ("Seafood kottu", 2370, None), ("Seafood cheese kottu", 2870, None), ("Mixed kottu", 2770, None),
        ("Chicken kottu", 2170, None), ("Chicken cheese kottu", 2570, None), ("Seafood chopsuey kottu", 2770, None),
        ("Vegetable kottu", 1870, None)]),
    ("pasta", "Pasta", [
        ("Spaghetti seafood", 2770, None), ("Spaghetti mixed", 2870, None), ("Spaghetti chicken", 2170, None),
        ("Penne seafood", 2770, None), ("Penne chicken", 2170, None), ("Penne vegetable", 1970, None)]),
    ("omelette", "Omelettes", [
        ("Prawn omelette", 2070, None), ("Chicken and cheese omelette", 2270, None), ("Masala omelette", 1770, None),
        ("Sri Lankan omelette", 1570, None)]),
    ("burgers", "Sandwiches and burgers", [
        ("Fish burger", 2470, None), ("Chicken burger", 2270, None), ("Club sandwich", 2070, None),
        ("Tuna sandwich", 1970, None), ("Vegetable burger", 1870, None)]),
    ("juice", "Fresh juice", [
        ("Passion fruit", 1070, None), ("Watermelon", 1070, None), ("Mango", 1070, None), ("Pineapple", 1070, None),
        ("Lime", 970, None), ("Mixed fruit", 1170, None)]),
    ("dessert", "Dessert", [
        ("Fruit platter", 1970, None), ("Mango and vanilla ice cream", 1170, None), ("Chocolate ice cream", 770, None),
        ("Vanilla ice cream", 670, None)]),
]

PICKS = ["Pearl Beach special rice", "Seafood Mongolian rice", "Seafood nasi goreng", "Seafood kottu", "Fruit platter"]

# Lucide paths (ISC)
ICONS = {
    "phone": '<path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.8 19.8 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.8 19.8 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72c.13.96.36 1.9.7 2.81a2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45c.91.34 1.85.57 2.81.7A2 2 0 0 1 22 16.92z"/>',
    "chat": '<path d="M7.9 20A9 9 0 1 0 4 16.1L2 22Z"/>',
    "arrow": '<path d="M5 12h14M12 5l7 7-7 7"/>',
    "pin": '<path d="M20 10c0 5-5.54 10.19-7.4 11.8a1 1 0 0 1-1.2 0C9.54 20.19 4 15 4 10a8 8 0 0 1 16 0"/><circle cx="12" cy="10" r="3"/>',
    "sun": '<path d="M12 2v2M4.93 4.93l1.41 1.41M2 12h2M19.07 4.93l-1.41 1.41M22 12h-2M16 12a4 4 0 0 0-8 0M3 20h18M7 16h10"/>',
}


def icon(name):
    return f'<svg class="icon" viewBox="0 0 24 24" aria-hidden="true">{ICONS[name]}</svg>'


def find(name):
    for _, _, items in MENU:
        for item in items:
            if item[0] == name:
                return item
    raise KeyError(f"{name} is not on the menu")


def shell(file, css, font, theme, body, title="Pearl Beach Paradise, book a sunset table in Wellawatte",
          desc="Seafood on the beach at Marine Drive, Colombo 6. Pick an evening and book a sunset table on WhatsApp.", skip=("#book", "Skip to booking")):
    html = f"""<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="robots" content="noindex">
<title>{title}</title>
<meta name="description" content="{desc}">
<meta name="theme-color" content="{theme}">
<link rel="icon" href="favicon.svg">
<link rel="preload" href="fonts/{font}" as="font" type="font/woff2" crossorigin>
<link rel="stylesheet" href="css/{css}?v={V}">
</head>
<body>
<a class="skip" href="{skip[0]}">{skip[1]}</a>
{body}
<script src="js/site.js?v={V}" defer></script>
</body>
</html>
"""
    (HERE / file).write_text(html)


def booking(seats, split=False):
    radios = "".join(
        f'<label class="seat"><input type="radio" name="seat" value="{v}"{" checked" if i == 0 else ""}>{t}</label>'
        for i, (v, t) in enumerate(seats))
    return f"""<form class="form" data-book novalidate>
      <label class="f">Name<input name="name" autocomplete="name" required></label>
      <div class="f2">
        <label class="f">Date<input type="date" name="date" required></label>
        <label class="f">Guests<input type="number" name="guests" min="1" max="80" value="2" inputmode="numeric" required></label>
      </div>
      <label class="f">Time<select name="time">
        <option>12:30 pm, lunch</option><option selected>5:30 pm, before sunset</option>
        <option>7:00 pm, dinner</option><option>8:30 pm, late dinner</option></select></label>
      <fieldset class="seats"><legend>Where to sit</legend>{radios}</fieldset>
      <label class="f">Occasion<select name="occasion">
        <option value="">Just dinner</option><option>a birthday</option><option>an anniversary</option>
        <option>a family get-together</option><option>an office party</option></select></label>
      {'<div class="side">' if split else ''}<div class="msg" aria-live="polite"><p class="msg__label">Your WhatsApp message</p><p data-preview></p></div>
      <p class="err" data-error hidden></p>
      <button class="go" type="submit">{icon("chat")}Send on WhatsApp</button>
      <p class="alt">Rather talk? Call <a href="{TEL}">{PHONE}</a>.</p>{'</div>' if split else ''}
    </form>"""


SEATS = [("the upstairs deck", "Upstairs deck"), ("beach level", "Beach level"), ("", "Any table")]
board = "".join(f'<li><span>{escape(n)}</span><b>{a:,}</b></li>' for n, a, b in map(find, PICKS))
FINE = ("Concept site by Mubarak for Pearl Beach Paradise. Not the official website. "
        "Photos are from the restaurant's own Facebook page. Menu prices are copied from a customer's photo of the menu and may have changed.")

def bar(find="#find"):
    return f"""<header class="bar">
  <a class="word" href="index.html">Pearl Beach <span>Paradise</span></a>
  <nav aria-label="Main"><a href="menu.html">Menu</a><a href="{find}">Find us</a></nav>
  <a class="bar__call" href="{TEL}" aria-label="Call {PHONE}">{icon("phone")}<span class="n">{PHONE}</span><span class="m">Call</span></a>
</header>"""


FOOT = f"""<footer class="foot">
  <p class="word">Pearl Beach <span>Paradise</span></p>
  <p class="foot__fine">{FINE}</p>
</footer>"""

c_body = f"""{bar()}

<main>
<section class="hero" aria-labelledby="title">
  <div class="hero__panel">
    <h1 id="title">Sunset tables on the sand at Wellawatte</h1>
    <p class="hero__sun">Tonight the sun sets at <b data-sunset-time>5:57 pm</b></p>
    <p class="hero__sub">Seafood, fried rice and cold juice by the water on Marine Drive. Open every day, 10 am to 11 pm.</p>
    <div class="hero__cta">
      <a class="go" href="#book">Book a sunset table</a>
      <a class="ghost" href="{TEL}">{icon("phone")}Call us</a>
    </div>
  </div>
  <div class="stripe" aria-hidden="true"></div>
  <figure class="hero__photo" data-waves><img src="img/fb-sunset.webp" width="1086" height="1216" alt="Sunset over the sea from a table on the deck" fetchpriority="high"></figure>
</section>

<section class="book" id="book" aria-labelledby="book-title">
  <div class="book__head">
    <h2 id="book-title">Pick your evening</h2>
    <p>Sunset times for the next two weeks, worked out for the beach at Wellawatte.</p>
  </div>
  <div class="evenings" data-evenings role="group" aria-label="Pick an evening"></div>
  <p class="sunline">{icon("sun")}<span data-sunset>Sunset tonight is around 6 pm.</span></p>
  {booking(SEATS, split=True)}
</section>

<section class="eat" aria-labelledby="eat-title">
  <img class="eat__a" src="img/fb-plate.webp" width="1087" height="1447" alt="Fried seafood with green chutney and onion rings" loading="lazy">
  <div class="eat__list">
    <h2 id="eat-title">What people order</h2>
    <ul>{board}</ul>
    <p>LKR, regular portion. Larger portions and a 10% service charge on the <a href="menu.html">full menu</a>.</p>
  </div>
  <img class="eat__b" src="img/fb-drinks.webp" width="1087" height="1447" alt="Two red drinks with mint beside a plate of devilled wings" loading="lazy">
</section>

<section class="find" id="find" aria-labelledby="find-title">
  <img src="img/fb-fireworks.webp" width="2048" height="1159" alt="Fireworks over the lit Pearl Beach sign at night" loading="lazy">
  <div class="find__text">
    <h2 id="find-title">Follow the lights on Marine Drive</h2>
    <p>81/A Ramakrishna Rd, Colombo 6<br>Every day, 10 am to 11 pm</p>
    <div class="find__cta">
      <a class="go" href="{MAPS}" target="_blank" rel="noopener">{icon("pin")}Directions</a>
      <a class="ghost" href="{FACEBOOK}" target="_blank" rel="noopener">Facebook</a>
    </div>
  </div>
</section>
</main>

{FOOT}"""

shell("index.html", "site.css", "gloock-latin.woff2", "#35596d", c_body)

def course(a, t, items):
    two = any(q for _, _, q in items)
    head = '<p class="course__sizes" aria-hidden="true"><span>Regular</span><span>Large</span></p>' if two else ""
    rows = "".join(
        f'<li><span>{escape(n)}</span><b>{p:,}</b>' + (f'<b class="lg"><span class="sr">large </span>{q:,}</b>' if two else "") + "</li>"
        for n, p, q in items)
    return f'<section class="course" id="{a}" aria-labelledby="{a}-h"><h2 id="{a}-h">{t}</h2>{head}<ul class="{"two" if two else ""}">{rows}</ul></section>'


# Photos sit between courses they belong to, so the grid reads as a menu, not a gallery.
SHOTS = {
    "nasi": ("fb-plate.webp", 1087, 1447, "Fried seafood with green chutney and onion rings"),
    "juice": ("fb-drinks.webp", 1087, 1447, "Two red drinks with mint beside a plate of devilled wings"),
}
cards = "".join(
    course(a, t, items) + (f'<figure class="shot"><img src="img/{SHOTS[a][0]}" width="{SHOTS[a][1]}" height="{SHOTS[a][2]}" alt="{SHOTS[a][3]}" loading="lazy"></figure>' if a in SHOTS else "")
    for a, t, items in MENU)
jumps_c = "".join(f'<a href="#{a}">{t}</a>' for a, t, _ in MENU)

menu_body = f"""{bar("index.html#find")}

<main>
<section class="mhead" aria-labelledby="title">
  <h1 id="title">The menu</h1>
  <p>Prices in LKR. Where there are two, the second is the large portion. A 10% service charge is added to the bill.</p>
</section>
<nav class="jumps" aria-label="Menu sections" data-jumps>{jumps_c}</nav>
<div class="courses" id="courses">{cards}</div>
<section class="mend">
  <h2>Seen something you like?</h2>
  <p>Book a table for sunset and order when you get here.</p>
  <a class="go" href="index.html#book">Book a sunset table</a>
</section>
</main>

{FOOT}"""

shell("menu.html", "site.css", "gloock-latin.woff2", "#35596d", menu_body, title="Menu, Pearl Beach Paradise",
      desc="Fried rice, Mongolian rice, kottu, noodles and fresh juice at Pearl Beach Paradise, Wellawatte.",
      skip=("#courses", "Skip to the menu"))

print("built")
