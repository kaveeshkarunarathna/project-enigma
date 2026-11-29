# Store listing draft

For Google Play first, App Store later. Kaveesh should review and adjust the
voice before publishing. Everything Play Console asks for, from the data
safety form to the screenshot list, is under
[Google Play: everything else](#google-play-everything-else-play-console-asks-for).

## App name / title (30 characters max)

Stellibria: Reading Tracker

## Short description (Google Play, 80 characters max)

Track the paper books you read and watch your own night sky fill with stars.

## App Store subtitle (30 characters max)

Your reading, as a night sky

## Full description

Stellibria is a calm reading tracker for the books on your shelf.

Every night you read adds a star to your own sky. Log a session by the time
you read and the pages you turned, and watch each book's constellation fill
in, page by page. Nothing ever resets and nothing turns red: a quiet night is
just a night.

THE LAMP
Start a reading timer, read, then log the pages. Each session counts, not
only finished books.

MOON LOG
A gentle daily goal and a weekly target, shown as moons. No streaks to
break.

YOUR SHELF
Find books by title, author or the barcode on the back. Book facts and covers
come from Open Library.

READING PATHS
Follow curated paths through philosophy, classics, fantasy and science
fiction, or build your own.

THINKING JOURNAL
Answer a short reflection prompt after reading, or save a few lines you loved.
Scan a passage with your camera: the text is read on your phone and the photo
is never kept.

CLASSICS IN THE APP
Read public-domain classics right in the app (with Plus).

SHARE YOUR SKY
Share a picture of your sky as a story or a square, in your colour of the
night. Your journal never appears on it.

STELLIBRIA PLUS
The tracker is free, with no ads. Plus is for going further: unlimited books
on your shelf, every reading path at once and your own paths, quotes from
the page, search your journal by meaning, book suggestions, the classics
library, new colours of the night (Aurora, Rose dusk, Deep ocean), gold-foil
and star-chart share cards, and app icons of your own. Lifetime, yearly
(with a 7-day free trial) or monthly, through Google Play. No account.

PRIVATE BY DESIGN
Everything stays on your phone. No account, no ads, no tracking. Back up to a
file you keep, and restore it on a new phone.

## In-app purchases (Play Console "Contains in-app purchases")

Yes: Stellibria Plus (lifetime, yearly, monthly) and optional tips. See
[phase 28](features/28-plus.md) for the product ids.

## Keywords (App Store, 100 characters max)

reading tracker,book log,reading journal,books,reading habit,classics,fantasy,sci-fi,philosophy

## Category

Books & Reference


## Google Play: everything else Play Console asks for

The answers below match the app as it is. If a feature changes what leaves
the phone, update this section, [PRIVACY.md](PRIVACY.md) and the in-app
privacy screen together.

### Store settings

| Field | Answer |
| --- | --- |
| App or game | App |
| Free or paid | Free (with in-app purchases) |
| Category | Books & Reference |
| Tags | Reading, Books, Journal (pick up to five that Play offers) |
| Contact email | Your public support address (required, shown on the listing) |
| Website | Optional; leave empty until there is one |
| Privacy policy | https://github.com/kaveeshkarunarathna/project-enigma/blob/main/docs/PRIVACY.md (the same address the app opens, set in `src/content/links.ts`) |

### App content (Policy → App content)

| Question | Answer |
| --- | --- |
| Privacy policy | The URL above |
| Ads | No, the app does not contain ads |
| App access | All functionality is available without special access (no login) |
| Target audience | 13 and over (choose 13–15, 16–17 and 18+). Not designed for children, so the Families policy does not apply |
| Appeals to children | No |
| News app | No |
| COVID-19 contact tracing or status | No |
| Data safety | See below |
| Government app | No |
| Financial features | None |
| Health | None |

### Content rating (IARC questionnaire)

Category: **Reference, News, or Educational**. Answer **No** to everything
about violence, fear, sexuality, language, controlled substances, crude
humour and gambling. For the interactive questions:

| Question | Answer | Why |
| --- | --- | --- |
| Do users interact or exchange content with each other? | No | The journal is private; there is no feed, chat or profile |
| Does the app share the user's location? | No | Location is never read |
| Does the app allow purchases of digital goods? | Yes | Stellibria Plus and tips |
| Is the app a web browser or search engine? | No | Book search covers one catalogue |
| Unrestricted internet access? | No | |

Expected result: PEGI 3 / ESRB Everyone / USK 0, with an "In-app purchases"
notice.

### Data safety form

Recommended answers (they keep the "No data shared" label and are the
cautious reading of Google's rules):

**Does your app collect or share any of the required user data types?**
Yes, one: what you type into book search.

| Data type | Collected | Shared | Optional? | Purpose | Notes |
| --- | --- | --- | --- | --- | --- |
| App activity → In-app search history | Yes | No | Optional (books can be added by hand) | App functionality | The words of a book search, or a scanned ISBN, are sent to Open Library to find the book. Sending them is the user's own action and they expect it, which Google counts as not "sharing". |

- **Is all user data encrypted in transit?** Yes (HTTPS).
- **Do you provide a way for users to request that their data is deleted?**
  There is no account and no data on any server of ours; Play does not
  require a deletion link for apps without accounts. Answer No if asked, and
  say in the policy (it does) that deleting the app deletes everything.
- **Processed ephemerally?** Leave unticked: we cannot vouch for Open
  Library's logs.

Everything else is **not collected**:

- Journal, books, sessions, paths, settings: stored only on the phone.
- Photos from the page scanner: read on the phone, then deleted.
- Camera for barcodes: nothing is captured.
- Purchases: Google Play handles payment. Purchase history is not collected by
  the developer; the app only asks Play which products the account owns.
- Classics downloads (Project Gutenberg) and the search-by-meaning model
  (Hugging Face): plain file downloads that send nothing about the user.
- No analytics, crash reporting, advertising ID or third-party SDK that
  sends data.

A simpler alternative is "No data collected", reasoning that search words are
not tied to any user or device. It reads better on the listing but is the
less cautious reading, so it is not recommended.

### Graphics

| Asset | Size | Source |
| --- | --- | --- |
| App icon | 512 × 512 PNG, 32-bit | `assets/images/icon.png` scaled to 512 (`sips -z 512 512 assets/images/icon.png --out play-icon.png` on a Mac) |
| Feature graphic | 1024 × 500 PNG or JPG, no transparency | Crop of the promo poster (`promo/stellibria-promo-poster.jpg` in the project files): the moon, the wordmark and a constellation on indigo, no small text |
| Phone screenshots | 2 to 8, 1080 × 1920 (9:16) recommended | List below |

### Screenshots, in order

Take them on the Android emulator (Pixel 7, English, a sample sky from the
dev tools screen) and repeat for each language listing. A one-line caption
on each is optional; keep the words to the ones below.

1. **The Sky**, full of constellations: "Every night you read adds a star."
2. **The Lamp** mid-session with the page stepper: "Log the time and the
   pages. Every session counts."
3. **A book's constellation filling page by page** (the book screen):
   "Watch each book fill in, page by page."
4. **Moon Log** with the week of moons: "A gentle goal. No streaks to break."
5. **Paths**, a curated path open: "Follow a path through the classics, or
   build your own."
6. **Journal** with tonight's question and a quote: "A question each night,
   and the lines you loved."
7. **The share card** (story size): "Share your sky. Your journal never
   appears on it."
8. **Settings → Privacy**: "No account. Everything stays on your phone."

### Release notes for the first release

```
The first Stellibria. Track the paper books you read, one night at a time,
and watch your own sky fill with stars.
```

### In-app products to create

See [LAUNCH-CHECKLIST.md](LAUNCH-CHECKLIST.md#5-create-the-six-in-app-products)
for the six products, their ids and prices.

---

# Localized drafts

Drafts for the Play listing in the app's other languages. A native speaker
should read each before it goes live. Character limits are the same (title
30, short description 80); counts were checked for each.

## Español (es-419 and es-ES)

**Título:** Stellibria: lectura y diario

**Descripción breve:** Registra los libros en papel que lees y mira tu cielo nocturno llenarse.

**Descripción completa:**

Stellibria es un registro de lectura tranquilo para los libros de tu estante.

Cada noche que lees añade una estrella a tu propio cielo. Anota una sesión por
el tiempo que leíste y las páginas que pasaste, y mira cómo se llena la
constelación de cada libro, página a página. Nada se reinicia y nada se pone
en rojo: una noche tranquila es solo una noche.

LA LÁMPARA
Inicia un temporizador, lee y anota las páginas. Cada sesión cuenta, no solo
los libros terminados.

DIARIO LUNAR
Una meta diaria suave y un objetivo semanal, en forma de lunas. Sin rachas
que romper.

TU ESTANTE
Encuentra libros por título, autor o el código de barras de la contraportada.
Los datos y portadas vienen de Open Library.

RUTAS DE LECTURA
Sigue rutas por filosofía, clásicos, fantasía y ciencia ficción, o crea las
tuyas.

DIARIO PARA PENSAR
Responde una breve pregunta después de leer, o guarda unas líneas que te
gustaron. Escanea un pasaje con la cámara: el texto se lee en tu teléfono y la
foto nunca se guarda.

CLÁSICOS EN LA APP
Lee clásicos de dominio público directamente en la app (con Plus).

STELLIBRIA PLUS
El registro es gratis y sin anuncios. Plus es para ir más lejos: libros
ilimitados en tu estante, todas las rutas a la vez y las tuyas propias, citas
desde la página, búsqueda en tu diario por significado, sugerencias de libros,
la biblioteca de clásicos, nuevos colores de la noche, tarjetas doradas y de
carta estelar, e iconos propios. De por vida, anual (con 7 días gratis) o
mensual, a través de Google Play. Sin cuenta.

COMPARTE TU CIELO
Comparte una imagen de tu cielo como historia o en cuadrado. Tu diario nunca
aparece en ella.

PRIVADO POR DISEÑO
Todo se queda en tu teléfono. Sin cuenta, sin anuncios, sin rastreo. Haz una
copia de seguridad en un archivo que guardas tú y restáurala en un teléfono
nuevo.

## Português (pt-BR)

**Título:** Stellibria: leitura e diário

**Descrição curta:** Registre os livros de papel que você lê e veja seu céu noturno se encher.

**Descrição completa:**

Stellibria é um registro de leitura tranquilo para os livros da sua estante.

Cada noite de leitura acrescenta uma estrela ao seu próprio céu. Registre uma
sessão pelo tempo que você leu e pelas páginas que virou, e veja a
constelação de cada livro se completar, página por página. Nada zera e nada
fica vermelho: uma noite tranquila é só uma noite.

A LUMINÁRIA
Comece um cronômetro, leia e registre as páginas. Cada sessão conta, não só
os livros terminados.

DIÁRIO DA LUA
Uma meta diária leve e um objetivo semanal, mostrados como luas. Sem
sequências para quebrar.

SUA ESTANTE
Encontre livros por título, autor ou pelo código de barras da contracapa. Os
dados e capas vêm da Open Library.

TRILHAS DE LEITURA
Siga trilhas por filosofia, clássicos, fantasia e ficção científica, ou crie
as suas.

DIÁRIO PARA PENSAR
Responda a uma pergunta curta depois de ler, ou guarde algumas linhas que
você amou. Escaneie um trecho com a câmera: o texto é lido no seu celular e a
foto nunca é guardada.

CLÁSSICOS NO APP
Leia clássicos de domínio público direto no app (com o Plus).

STELLIBRIA PLUS
O registro é grátis e sem anúncios. O Plus é para ir além: livros
ilimitados na estante, todas as trilhas ao mesmo tempo e as suas próprias,
citações direto da página, busca no diário por significado, sugestões de
livros, a biblioteca de clássicos, novas cores da noite, cartões dourados e de
carta celeste, e ícones só seus. Vitalício, anual (com 7 dias grátis) ou
mensal, pelo Google Play. Sem conta.

COMPARTILHE SEU CÉU
Compartilhe uma imagem do seu céu como story ou quadrado. Seu diário nunca
aparece nela.

PRIVADO POR PRINCÍPIO
Tudo fica no seu celular. Sem conta, sem anúncios, sem rastreamento. Faça
backup num arquivo que fica com você e restaure em um celular novo.

## Français (fr-FR)

**Titre :** Stellibria : suivi de lecture

**Description courte :** Suis les livres papier que tu lis et regarde ton ciel nocturne se remplir.

**Description complète :**

Stellibria est un carnet de lecture apaisant pour les livres de ton étagère.

Chaque soir de lecture ajoute une étoile à ton propre ciel. Note une séance
par le temps lu et les pages tournées, et regarde la constellation de chaque
livre se remplir, page après page. Rien ne se remet à zéro et rien ne vire
au rouge : un soir tranquille n’est qu’un soir.

LA LAMPE
Lance un minuteur, lis, puis note les pages. Chaque séance compte, pas
seulement les livres terminés.

CARNET DE LUNE
Un objectif quotidien léger et un objectif hebdomadaire, sous forme de lunes.
Pas de série à briser.

TON ÉTAGÈRE
Trouve des livres par titre, auteur ou code-barres au dos. Les informations
et couvertures viennent d’Open Library.

PARCOURS DE LECTURE
Suis des parcours en philosophie, classiques, fantasy et science-fiction, ou
crée les tiens.

CARNET DE RÉFLEXION
Réponds à une courte question après ta lecture, ou garde quelques lignes que
tu as aimées. Scanne un passage avec l’appareil photo : le texte est lu sur
ton téléphone et la photo n’est jamais conservée.

LES CLASSIQUES DANS L’APP
Lis des classiques du domaine public directement dans l’app (avec Plus).

STELLIBRIA PLUS
Le suivi est gratuit, sans pub. Plus sert à aller plus loin : des livres
illimités sur ton étagère, tous les parcours à la fois et les tiens, des
citations tirées de la page, la recherche par le sens dans ton carnet, des
suggestions de livres, la bibliothèque de classiques, de nouvelles couleurs de
la nuit, des cartes dorées et carte du ciel, et des icônes à toi. À vie, à
l’année (avec 7 jours d’essai gratuit) ou au mois, via Google Play. Sans
compte.

PARTAGE TON CIEL
Partage une image de ton ciel en story ou en carré. Ton carnet n’y apparaît
jamais.

PRIVÉ PAR CONCEPTION
Tout reste sur ton téléphone. Pas de compte, pas de pub, pas de pistage.
Sauvegarde dans un fichier que tu gardes, et restaure-le sur un nouveau
téléphone.

## Deutsch (de-DE)

**Titel:** Stellibria: Lese-Tracker

**Kurzbeschreibung:** Verfolge deine gedruckten Bücher und sieh zu, wie sich dein Nachthimmel füllt.

**Vollständige Beschreibung:**

Stellibria ist ein ruhiger Lese-Tracker für die Bücher in deinem Regal.

Jeder Leseabend setzt einen Stern an deinen eigenen Himmel. Trag eine Sitzung
mit Lesezeit und gelesenen Seiten ein und sieh zu, wie sich das Sternbild
jedes Buchs füllt, Seite für Seite. Nichts wird zurückgesetzt, nichts wird
rot: Ein ruhiger Abend ist einfach ein Abend.

DIE LAMPE
Starte einen Timer, lies und trag dann die Seiten ein. Jede Sitzung zählt,
nicht nur beendete Bücher.

DAS MONDBUCH
Ein sanftes Tagesziel und ein Wochenziel, als Monde dargestellt. Keine
Serien, die reißen können.

DEIN REGAL
Finde Bücher nach Titel, Autor oder Strichcode auf der Rückseite. Buchangaben
und Cover stammen aus der Open Library.

LESEPFADE
Folge Pfaden durch Philosophie, Klassiker, Fantasy und Science-Fiction, oder
bau deine eigenen.

DEIN DENK-JOURNAL
Beantworte nach dem Lesen eine kurze Frage oder behalte ein paar Zeilen, die
du geliebt hast. Scanne eine Stelle mit der Kamera: Der Text wird auf deinem
Telefon gelesen, das Foto wird nie gespeichert.

KLASSIKER IN DER APP
Lies gemeinfreie Klassiker direkt in der App (mit Plus).

STELLIBRIA PLUS
Der Tracker ist kostenlos und werbefrei. Plus ist für mehr: unbegrenzt
Bücher im Regal, alle Pfade auf einmal und deine eigenen, Zitate direkt von
der Seite, Suche nach Bedeutung im Journal, Buchvorschläge, die
Klassiker-Bibliothek, neue Farben der Nacht, Goldfolien- und Sternkarten und
eigene App-Symbole. Dauerhaft, jährlich (mit 7 Tagen gratis) oder monatlich,
über Google Play. Kein Konto.

TEILE DEINEN HIMMEL
Teile ein Bild deines Himmels als Story oder Quadrat. Dein Journal erscheint
nie darauf.

PRIVAT VON GRUND AUF
Alles bleibt auf deinem Telefon. Kein Konto, keine Werbung, kein Tracking.
Sichere alles in einer Datei, die du selbst aufbewahrst, und stell sie auf
einem neuen Telefon wieder her.
