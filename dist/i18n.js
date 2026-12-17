import { LANGUAGES } from './vocabulary.js';
// key | English | Deutsch | Italiano | Français | Español
const rows = `
customPages|Custom pages|Eigene Seiten|Pagine personalizzate|Pages personnalisées|Páginas personalizadas
customLearningHint|Choose a learning page to add word sections. Custom pages use free text, shapes and your pictures.|Wähle eine Lernseite für Wortabschnitte. Eigene Seiten nutzen freie Texte, Formen und deine Bilder.|Scegli una pagina didattica per le sezioni di parole. Le pagine libere usano testi, forme e immagini tue.|Choisissez une page d’apprentissage pour les sections de mots. Les pages libres utilisent du texte, des formes et vos images.|Elige una página de aprendizaje para añadir secciones de palabras. Las páginas libres usan texto, formas y tus imágenes.
customPage|Free design page|Freie Gestaltungsseite|Pagina a composizione libera|Page à créer librement|Página de diseño libre
coverPage|Book cover|Buchcover|Copertina|Couverture|Portada
customPagesHint|Create a cover or design a whole page with your own pictures and words.|Gestalte ein Cover oder eine ganze Seite mit eigenen Bildern und Texten.|Crea una copertina o un’intera pagina con immagini e testi tuoi.|Créez une couverture ou une page entière avec vos images et vos textes.|Crea una portada o una página completa con tus imágenes y textos.
coverTitle|My little book|Mein kleines Buch|Il mio piccolo libro|Mon petit livre|Mi pequeño libro
coverSubtitle|Made for little discoveries|Für kleine Entdeckungen|Per piccole scoperte|Pour de petites découvertes|Para pequeños descubrimientos
designTools|Your page, your ideas|Deine Seite, deine Ideen|La tua pagina, le tue idee|Votre page, vos idées|Tu página, tus ideas
designHint|Drag to move, use the corner to resize. Arrow keys move; Shift moves farther. Use the settings for precise placement.|Zum Verschieben ziehen, an der Ecke die Größe ändern. Pfeiltasten verschieben; mit Umschalt weiter. Die Einstellungen erlauben genaue Positionen.|Trascina per spostare e usa l’angolo per ridimensionare. Le frecce spostano; Maiusc aumenta il passo. Usa le impostazioni per posizioni precise.|Glissez pour déplacer et utilisez le coin pour redimensionner. Les flèches déplacent ; Maj augmente le pas. Les réglages permettent un placement précis.|Arrastra para mover y usa la esquina para cambiar el tamaño. Las flechas mueven; Mayús aumenta el paso. Usa los ajustes para colocar con precisión.
addDesignText|Add text|Text hinzufügen|Aggiungi testo|Ajouter du texte|Añadir texto
addDesignRectangle|Rectangle|Rechteck|Rettangolo|Rectangle|Rectángulo
addDesignEllipse|Oval|Oval|Ovale|Ovale|Óvalo
uploadGraphic|Upload a picture|Bild hochladen|Carica un’immagine|Importer une image|Subir una imagen
graphicLibrary|Your pictures · tap to reuse|Deine Bilder · zum Wiederverwenden antippen|Le tue immagini · tocca per riutilizzarle|Vos images · touchez pour réutiliser|Tus imágenes · toca para reutilizar
graphicInvalid|Choose a PNG, JPEG or WebP picture up to 20 MB and 40 megapixels.|Wähle ein PNG-, JPEG- oder WebP-Bild bis 20 MB und 40 Megapixel.|Scegli un’immagine PNG, JPEG o WebP fino a 20 MB e 40 megapixel.|Choisissez une image PNG, JPEG ou WebP de 20 Mo et 40 mégapixels maximum.|Elige una imagen PNG, JPEG o WebP de hasta 20 MB y 40 megapíxeles.
graphicBudget|Picture storage is full. Reuse a picture or remove unused pictures from your picture library.|Der Bildspeicher ist voll. Verwende ein Bild erneut oder entferne ungenutzte Bilder aus deiner Bildersammlung.|Lo spazio per le immagini è pieno. Riutilizza un’immagine o rimuovi quelle inutilizzate dalla raccolta.|L’espace des images est plein. Réutilisez une image ou retirez les images inutilisées de votre bibliothèque.|El espacio para imágenes está lleno. Reutiliza una imagen o elimina las que no uses de tu biblioteca.
graphicUploading|Preparing your picture…|Dein Bild wird vorbereitet…|Preparazione dell’immagine…|Préparation de votre image…|Preparando tu imagen…
graphicCancelled|The page changed. Choose the picture again on the page you want.|Die Seite wurde gewechselt. Wähle das Bild auf der gewünschten Seite erneut.|La pagina è cambiata. Scegli di nuovo l’immagine nella pagina desiderata.|La page a changé. Choisissez à nouveau l’image sur la page souhaitée.|La página ha cambiado. Elige de nuevo la imagen en la página que quieras.
designUploadHint|Pictures are optimized and saved inside your book, including backups. PNG, JPEG and WebP are supported.|Bilder werden optimiert und im Buch gespeichert, auch in Sicherungskopien. PNG, JPEG und WebP werden unterstützt.|Le immagini vengono ottimizzate e salvate nel libro, anche nei backup. Sono supportati PNG, JPEG e WebP.|Les images sont optimisées et conservées dans le livre, y compris les sauvegardes. PNG, JPEG et WebP sont acceptés.|Las imágenes se optimizan y se guardan en el libro, también en las copias de seguridad. Se admiten PNG, JPEG y WebP.
designText|Text|Text|Testo|Texte|Texto
designImage|Picture|Bild|Immagine|Image|Imagen
designShape|Shape|Form|Forma|Forme|Forma
designNoElements|Add a picture, text or a shape to get started.|Füge ein Bild, einen Text oder eine Form hinzu.|Aggiungi un’immagine, un testo o una forma per iniziare.|Ajoutez une image, du texte ou une forme pour commencer.|Añade una imagen, texto o una forma para empezar.
designBackground|Page background|Seitenhintergrund|Sfondo della pagina|Fond de la page|Fondo de la página
designPosition|Position & size (%)|Position und Größe (%)|Posizione e dimensioni (%)|Position et taille (%)|Posición y tamaño (%)
designX|Left (%)|Links (%)|Sinistra (%)|Gauche (%)|Izquierda (%)
designY|Top (%)|Oben (%)|Alto (%)|Haut (%)|Arriba (%)
designWidth|Width (%)|Breite (%)|Larghezza (%)|Largeur (%)|Ancho (%)
designHeight|Height (%)|Höhe (%)|Altezza (%)|Hauteur (%)|Alto (%)
designRotation|Rotation (°)|Drehung (°)|Rotazione (°)|Rotation (°)|Rotación (°)
designOpacity|Opacity (%)|Deckkraft (%)|Opacità (%)|Opacité (%)|Opacidad (%)
designColor|Color|Farbe|Colore|Couleur|Color
designFont|Typeface|Schriftart|Carattere|Police|Tipo de letra
designFontSize|Text size|Textgröße|Dimensione del testo|Taille du texte|Tamaño del texto
designFontrounded|Rounded|Rund|Arrotondato|Arrondie|Redondeada
designFontserif|Book serif|Buchschrift|Con grazie|Avec empattements|Con serifas
designFonthandwritten|Handwritten|Handschrift|Corsivo a mano|Manuscrite|Manuscrita
designFontplain|Simple|Schlicht|Semplice|Simple|Sencilla
designBold|Bold|Fett|Grassetto|Gras|Negrita
designItalic|Italic|Kursiv|Corsivo|Italique|Cursiva
designAlign|Text alignment|Textausrichtung|Allineamento del testo|Alignement du texte|Alineación del texto
designAlignleft|Left|Links|A sinistra|À gauche|Izquierda
designAligncenter|Center|Zentriert|Al centro|Centré|Centro
designAlignright|Right|Rechts|A destra|À droite|Derecha
designFit|Picture framing|Bildanpassung|Inquadratura|Cadrage|Encuadre
designFitcontain|Show the whole picture|Ganzes Bild anzeigen|Mostra l’immagine intera|Afficher l’image entière|Mostrar toda la imagen
designFitcover|Fill the frame · crop edges|Rahmen füllen · Ränder zuschneiden|Riempi il riquadro · ritaglia i bordi|Remplir le cadre · rogner les bords|Llenar el marco · recortar bordes
designAlt|Picture description|Bildbeschreibung|Descrizione dell’immagine|Description de l’image|Descripción de la imagen
designRadius|Round corners (%)|Runde Ecken (%)|Angoli arrotondati (%)|Coins arrondis (%)|Esquinas redondeadas (%)
designLayer|Layers · front to back|Ebenen · vorne nach hinten|Livelli · dal primo all’ultimo|Calques · de l’avant vers l’arrière|Capas · de delante hacia atrás
designForward|Bring forward|Eine Ebene vor|Porta avanti|Avancer|Adelantar
designBackward|Send backward|Eine Ebene zurück|Porta indietro|Reculer|Retroceder
designFront|Bring to front|Ganz nach vorne|Porta in primo piano|Mettre au premier plan|Traer al frente
designBack|Send to back|Ganz nach hinten|Porta in fondo|Mettre à l’arrière-plan|Enviar al fondo
designFillPage|Use as page background|Als Seitenhintergrund verwenden|Usa come sfondo della pagina|Utiliser comme fond de page|Usar como fondo de página
designResize|Resize this element|Größe dieses Elements ändern|Ridimensiona questo elemento|Redimensionner cet élément|Cambiar el tamaño de este elemento
designLimit|This page has 40 elements. Remove one before adding another.|Diese Seite hat 40 Elemente. Entferne eines, bevor du ein weiteres hinzufügst.|Questa pagina ha 40 elementi. Rimuovine uno prima di aggiungerne un altro.|Cette page contient 40 éléments. Retirez-en un avant d’en ajouter un autre.|Esta página tiene 40 elementos. Elimina uno antes de añadir otro.
bookTemplates|Book templates|Buchvorlagen|Modelli di libro|Modèles de livre|Plantillas de libro
bookTemplate|Template|Vorlage|Modello|Modèle|Plantilla
readyMadeTemplate|Ready to make your own|Bereit für eure Ideen|Pronto da personalizzare|Prêt à personnaliser|Listo para personalizar
toddlerAlphabetTitle|My A–Z picture book|Mein ABC-Bilderbuch|Il mio libro illustrato A–Z|Mon imagier de A à Z|Mi libro de imágenes de la A a la Z
toddlerAlphabetHint|A full alphabet, one letter per page, with one or two familiar pictures and a little tracing. Choose any of the five learning languages.|Das ganze Alphabet, ein Buchstabe pro Seite, mit ein oder zwei vertrauten Bildern und etwas zum Nachspuren. Wählt eine der fünf Lernsprachen.|L’alfabeto completo, una lettera per pagina, con una o due immagini familiari e lettere da ripassare. Scegliete una delle cinque lingue.|Tout l’alphabet, une lettre par page, avec une ou deux images familières et des lettres à repasser. Choisissez parmi les cinq langues.|Todo el abecedario, una letra por página, con una o dos imágenes familiares y letras para repasar. Elegid entre los cinco idiomas.
createAlphabetBook|Make an A–Z book|ABC-Buch erstellen|Crea un libro A–Z|Créer un livre de A à Z|Crear un libro de la A a la Z
savedTemplates|Your saved templates|Eure gespeicherten Vorlagen|I vostri modelli salvati|Vos modèles enregistrés|Vuestras plantillas guardadas
savedTemplatesHint|Reusable starting points for new books. Every copy can have its own words and child’s name.|Wiederverwendbare Ideen für neue Bücher. Jede Kopie kann eigene Wörter und einen eigenen Kindernamen haben.|Punti di partenza riutilizzabili. Ogni copia può avere parole e nome del bambino diversi.|Des points de départ réutilisables. Chaque copie peut avoir ses propres mots et le prénom d’un autre enfant.|Puntos de partida reutilizables. Cada copia puede tener sus propias palabras y el nombre de otro niño.
noSavedTemplates|To save your own template, open a book’s settings and turn on “Save as a reusable template”.|Öffnet die Bucheinstellungen und aktiviert „Als wiederverwendbare Vorlage speichern“.|Per salvare un modello, aprite le impostazioni di un libro e attivate «Salva come modello riutilizzabile».|Pour enregistrer un modèle, ouvrez les réglages d’un livre et cochez «Enregistrer comme modèle réutilisable».|Para guardar una plantilla, abrid los ajustes de un libro y activad «Guardar como plantilla reutilizable».
createFromTemplate|Create a book|Buch erstellen|Crea un libro|Créer un livre|Crear un libro
editTemplate|Edit template|Vorlage bearbeiten|Modifica modello|Modifier le modèle|Editar plantilla
editNamedTemplate|Edit template: {name}|Vorlage bearbeiten: {name}|Modifica modello: {name}|Modifier le modèle : {name}|Editar plantilla: {name}
chooseBookTemplate|Choose a starting point|Wählt einen Anfang|Scegliete un punto di partenza|Choisissez un point de départ|Elegid un punto de partida
templateCopyHint|Create an independent book, then change words, pictures, and pages in the editor. The template stays as it is.|Erstellt ein eigenständiges Buch und ändert dann Wörter, Bilder und Seiten im Editor. Die Vorlage bleibt erhalten.|Create un libro indipendente, poi modificate parole, immagini e pagine nell’editor. Il modello resta com’è.|Créez un livre indépendant, puis modifiez ses mots, images et pages dans l’éditeur. Le modèle reste intact.|Cread un libro independiente y después cambiad palabras, imágenes y páginas en el editor. La plantilla se conserva.
starterBookTitle|A little A–B–C starter|Ein kleines ABC zum Start|Un piccolo inizio A–B–C|Un petit début A–B–C|Un pequeño comienzo A–B–C
starterBookHint|Three letter pages to start small and build your own book.|Drei Buchstabenseiten als Anfang für euer eigenes Buch.|Tre pagine di lettere per iniziare e costruire il vostro libro.|Trois pages de lettres pour commencer et composer votre livre.|Tres páginas de letras para empezar y crear vuestro libro.
startingTemplate|Starting template|Ausgangsvorlage|Modello di partenza|Modèle de départ|Plantilla de partida
changeTemplate|Change template|Vorlage wechseln|Cambia modello|Changer de modèle|Cambiar plantilla
templateLanguagesKept|This copy keeps the template’s page languages and layout. You can edit each page afterward.|Die Kopie behält die Seitensprachen und das Layout der Vorlage. Ihr könnt jede Seite danach bearbeiten.|La copia mantiene le lingue e l’impaginazione delle pagine. Potete modificare ogni pagina in seguito.|La copie conserve les langues et la mise en page du modèle. Vous pourrez ensuite modifier chaque page.|La copia conserva los idiomas y el diseño de las páginas. Después podéis editar cada página.
templateWords|Picture words in the new book|Bildwörter im neuen Buch|Parole illustrate nel nuovo libro|Mots illustrés du nouveau livre|Palabras ilustradas del nuevo libro
templateKeepWords|Keep these words|Diese Wörter behalten|Mantieni queste parole|Garder ces mots|Conservar estas palabras
templateRandomWords|Choose new words where possible|Wenn möglich neue Wörter wählen|Scegli nuove parole dove possibile|Choisir de nouveaux mots si possible|Elegir nuevas palabras cuando sea posible
templateRandomHint|Choose new picture words with the same initials and themes where alternatives exist. Custom words, sentences, and page layouts stay the same.|Wählt neue Bildwörter mit denselben Anfangsbuchstaben und Themen, sofern es Alternativen gibt. Eigene Wörter, Sätze und Seitenlayouts bleiben erhalten.|Scegliete nuove parole illustrate con le stesse iniziali e gli stessi temi, dove esistono alternative. Le parole personali, le frasi e l’impaginazione restano uguali.|Choisissez de nouveaux mots illustrés avec les mêmes initiales et thèmes lorsque c’est possible. Les mots personnels, les phrases et la mise en page sont conservés.|Elegid nuevas palabras ilustradas con las mismas iniciales y temas cuando haya alternativas. Se conservan las palabras propias, las frases y el diseño.
alphabetRandomHint|Choose from a small collection of familiar picture words for each letter. Rare initials may keep the same word. Every page remains editable.|Wählt für jeden Buchstaben aus einer kleinen Sammlung vertrauter Bildwörter. Seltene Anfangsbuchstaben können dasselbe Wort behalten. Jede Seite bleibt bearbeitbar.|Scegliete da una piccola raccolta di parole illustrate familiari per ogni lettera. Le iniziali rare possono mantenere la stessa parola. Ogni pagina resta modificabile.|Choisissez parmi quelques mots illustrés familiers pour chaque lettre. Les initiales rares peuvent garder le même mot. Toutes les pages restent modifiables.|Elegid entre una pequeña colección de palabras ilustradas familiares para cada letra. Las iniciales poco comunes pueden conservar la misma palabra. Todas las páginas se pueden editar.
saveAsBookTemplate|Save as a reusable template|Als wiederverwendbare Vorlage speichern|Salva come modello riutilizzabile|Enregistrer comme modèle réutilisable|Guardar como plantilla reutilizable
saveAsBookTemplateHint|Keep this book in Saved templates and create fresh books from it whenever you like.|Bewahrt dieses Buch unter den Vorlagen auf und erstellt daraus jederzeit neue Bücher.|Conserva questo libro tra i modelli salvati e usalo per creare nuovi libri quando vuoi.|Gardez ce livre parmi vos modèles et créez de nouveaux livres à partir de celui-ci quand vous le souhaitez.|Guardad este libro entre las plantillas y cread nuevos libros a partir de él cuando queráis.
editingBookTemplate|You are editing a reusable template.|Ihr bearbeitet eine wiederverwendbare Vorlage.|State modificando un modello riutilizzabile.|Vous modifiez un modèle réutilisable.|Estáis editando una plantilla reutilizable.
geographyActivities|A little world to discover|Die Welt entdecken|Un mondo da scoprire|Un monde à découvrir|Un mundo por descubrir
cantonsGame|The Swiss cantons|Die Schweizer Kantone|I cantoni svizzeri|Les cantons suisses|Los cantones suizos
countriesGame|Countries of the world|Die Länder der Welt|I paesi del mondo|Les pays du monde|Los países del mundo
cantonsDescription|See Switzerland, spot a canton, and discover its coat of arms.|Schaut auf die Schweiz, findet einen Kanton und entdeckt sein Wappen.|Guardate la Svizzera, trovate un cantone e scoprite il suo stemma.|Observez la Suisse, repérez un canton et découvrez ses armoiries.|Mirad Suiza, localizad un cantón y descubrid su escudo.
countriesDescription|Turn the globe, look at a flag, and learn a country’s name.|Dreht den Globus, schaut auf die Flagge und lernt ein Land kennen.|Girate il globo, osservate la bandiera e imparate il nome di un paese.|Tournez le globe, observez le drapeau et apprenez le nom d’un pays.|Girad el globo, mirad la bandera y aprended el nombre de un país.
geoCantonPrompt|Which canton is highlighted? Look at its coat of arms.|Welcher Kanton ist markiert? Schau dir sein Wappen an.|Quale cantone è evidenziato? Guarda il suo stemma.|Quel canton est en surbrillance ? Observe ses armoiries.|¿Qué cantón está resaltado? Mira su escudo.
geoCountryPrompt|Which country is marked on the globe? Look at its flag.|Welches Land ist auf dem Globus markiert? Schau dir seine Flagge an.|Quale paese è segnato sul globo? Guarda la sua bandiera.|Quel pays est indiqué sur le globe ? Observe son drapeau.|¿Qué país está señalado en el globo? Mira su bandera.
geoSwissMap|Switzerland, with one canton highlighted and marked by a dot|Die Schweiz mit einem hervorgehobenen und durch einen Punkt markierten Kanton|La Svizzera con un cantone evidenziato e indicato da un punto|La Suisse avec un canton en surbrillance indiqué par un point|Suiza con un cantón resaltado e indicado con un punto
geoGlobe|Globe with the learning country highlighted and marked by a dot|Globus mit einem hervorgehobenen und durch einen Punkt markierten Land|Globo con il paese da scoprire evidenziato e indicato da un punto|Globe avec le pays à découvrir en surbrillance indiqué par un point|Globo con el país por descubrir resaltado e indicado con un punto
geoGlobeAway|Globe turned away from the marked country|Der Globus ist vom markierten Land weggedreht|Il globo è girato dall’altra parte rispetto al paese segnato|Le globe est tourné à l’opposé du pays indiqué|El globo está girado hacia el lado opuesto al país señalado
geoCoat|Coat of arms|Wappen|Stemma|Armoiries|Escudo
geoFlag|Flag|Flagge|Bandiera|Drapeau|Bandera
geoArea|World region|Weltregion|Regione del mondo|Région du monde|Región del mundo
geoContinentall|All 195 countries|Alle 195 Länder|Tutti i 195 paesi|Les 195 pays|Los 195 países
geoContinentEurope|Europe|Europa|Europa|Europe|Europa
geoContinentAfrica|Africa|Afrika|Africa|Afrique|África
geoContinentAsia|Asia|Asien|Asia|Asie|Asia
geoContinentNorthAmerica|North America|Nordamerika|America del Nord|Amérique du Nord|América del Norte
geoContinentSouthAmerica|South America|Südamerika|America del Sud|Amérique du Sud|América del Sur
geoContinentOceania|Oceania|Ozeanien|Oceania|Océanie|Oceanía
geoWest|Look west|Nach Westen schauen|Guarda a ovest|Regarder vers l’ouest|Mirar al oeste
geoEast|Look east|Nach Osten schauen|Guarda a est|Regarder vers l’est|Mirar al este
geoNorth|Look north|Nach Norden schauen|Guarda a nord|Regarder vers le nord|Mirar al norte
geoSouth|Look south|Nach Süden schauen|Guarda a sud|Regarder vers le sud|Mirar al sur
geoZoom|Zoom|Zoom|Zoom|Zoom|Ampliación
geoZoomReset|Reset zoom|Zoom zurücksetzen|Ripristina zoom|Réinitialiser le zoom|Restablecer ampliación
geoRecenter|Back to the marked country|Zurück zum markierten Land|Torna al paese segnato|Revenir au pays indiqué|Volver al país señalado
geoGlobeHint|Turn the globe with the arrows. Use + and − to zoom. The dot marks even tiny countries.|Drehe den Globus mit den Pfeilen. Mit + und − kannst du vergrößern und verkleinern. Der Punkt zeigt auch sehr kleine Länder.|Gira il globo con le frecce. Usa + e − per ingrandire e ridurre. Il punto indica anche i paesi molto piccoli.|Tourne le globe avec les flèches. Utilise + et − pour agrandir et réduire. Le point indique même les très petits pays.|Gira el globo con las flechas. Usa + y − para ampliar y reducir. El punto señala incluso los países muy pequeños.
geoRound|Discovery {n} of {total} in this set|Entdeckung {n} von {total} in dieser Auswahl|Scoperta {n} di {total} in questo gruppo|Découverte {n} sur {total} dans ce groupe|Descubrimiento {n} de {total} en este grupo
geoReference|Explore all the names|Alle Namen entdecken|Scopri tutti i nomi|Découvrir tous les noms|Descubre todos los nombres
geoCantonHint|All 26 cantons, on a map of Switzerland. Each coat of arms has its own story.|Alle 26 Kantone auf einer Karte der Schweiz. Jedes Wappen hat seine eigene Geschichte.|Tutti i 26 cantoni su una carta della Svizzera. Ogni stemma ha una storia.|Les 26 cantons sur une carte de la Suisse. Chaque blason a son histoire.|Los 26 cantones en un mapa de Suiza. Cada escudo tiene su historia.
geoCountryHint|195 countries: the 193 UN members, plus Vatican City and Palestine. Small countries use a dot on the globe.|195 Länder: die 193 UN-Mitglieder sowie die Vatikanstadt und Palästina. Kleine Länder werden auf dem Globus durch einen Punkt angezeigt.|195 paesi: i 193 membri dell’ONU, più Città del Vaticano e Palestina. I paesi piccoli sono indicati da un punto sul globo.|195 pays : les 193 membres de l’ONU, ainsi que la Cité du Vatican et la Palestine. Les petits pays sont indiqués par un point sur le globe.|195 países: los 193 miembros de la ONU, más Ciudad del Vaticano y Palestina. Los países pequeños se indican con un punto en el globo.
geoMapNote|Simplified learning map|Vereinfachte Lernkarte|Mappa semplificata per imparare|Carte simplifiée pour apprendre|Mapa simplificado para aprender
geoCredits|Map and symbol credits|Karten- und Wappennachweise|Fonti di mappe e simboli|Sources des cartes et des symboles|Fuentes de mapas y símbolos
geoOriginal|Original symbol and credits|Originalsymbol und Nachweise|Simbolo originale e crediti|Symbole original et crédits|Símbolo original y créditos
geoIconUnavailable|Symbol unavailable|Symbol nicht verfügbar|Simbolo non disponibile|Symbole indisponible|Símbolo no disponible
timeActivities|Days, months & time|Tage, Monate & Uhrzeit|Giorni, mesi e ore|Jours, mois et heure|Días, meses y horas
weekdaysGame|Days of the week|Die Wochentage|I giorni della settimana|Les jours de la semaine|Los días de la semana
monthsGame|Months of the year|Die Monate|I mesi dell’anno|Les mois de l’année|Los meses del año
clockGame|What time is it?|Wie spät ist es?|Che ore sono?|Quelle heure est-il ?|¿Qué hora es?
weekdaysDescription|Discover all seven days, then find what comes next.|Entdeckt alle sieben Tage und findet den nächsten.|Scoprite i sette giorni e trovate quello successivo.|Découvrez les sept jours et trouvez le suivant.|Descubrid los siete días y encontrad el siguiente.
monthsDescription|Explore twelve months and their order through the year.|Entdeckt zwölf Monate und ihre Reihenfolge im Jahr.|Scoprite i dodici mesi e il loro ordine nell’anno.|Découvrez les douze mois et leur ordre dans l’année.|Descubrid los doce meses y su orden en el año.
clockDescription|Read a little clock: hours, halves, and quarters.|Lest die Uhr: volle, halbe und Viertelstunden.|Leggete l’orologio: ore intere, mezze ore e quarti d’ora.|Lisez l’horloge : heures, demi-heures et quarts d’heure.|Leed el reloj: horas en punto, medias y cuartos.
calendarTask|Task|Aufgabe|Esercizio|Exercice|Ejercicio
calendarModeafter|What comes next?|Was kommt danach?|Cosa viene dopo?|Qu’est-ce qui vient après ?|¿Qué viene después?
calendarModebefore|What comes before?|Was kommt davor?|Cosa viene prima?|Qu’est-ce qui vient avant ?|¿Qué viene antes?
calendarModemissing|Find the missing word|Finde das fehlende Wort|Trova la parola mancante|Trouvez le mot manquant|Encuentra la palabra que falta
weekdaysafterPrompt|Which day comes next?|Welcher Wochentag kommt danach?|Quale giorno viene dopo?|Quel jour vient après ?|¿Qué día viene después?
weekdaysbeforePrompt|Which day comes before?|Welcher Wochentag kommt davor?|Quale giorno viene prima?|Quel jour vient avant ?|¿Qué día viene antes?
weekdaysmissingPrompt|Which day is missing?|Welcher Wochentag fehlt?|Quale giorno manca?|Quel jour manque ?|¿Qué día falta?
monthsafterPrompt|Which month comes next?|Welcher Monat kommt danach?|Quale mese viene dopo?|Quel mois vient après ?|¿Qué mes viene después?
monthsbeforePrompt|Which month comes before?|Welcher Monat kommt davor?|Quale mese viene prima?|Quel mois vient avant ?|¿Qué mes viene antes?
monthsmissingPrompt|Which month is missing?|Welcher Monat fehlt?|Quale mese manca?|Quel mois manque ?|¿Qué mes falta?
timeMissing|Missing word|Fehlendes Wort|Parola mancante|Mot manquant|Palabra que falta
timeGuide|Explore together|Gemeinsam entdecken|Scopriamo insieme|Découvrir ensemble|Descubrimos juntos
weekdaysCycle|Our week starts with Monday. After Sunday, Monday comes again.|Unsere Woche beginnt mit Montag. Nach Sonntag kommt wieder Montag.|La nostra settimana inizia con lunedì. Dopo domenica torna lunedì.|Notre semaine commence le lundi. Après dimanche, lundi revient.|Nuestra semana empieza el lunes. Después del domingo vuelve el lunes.
monthsCycle|January starts the year. After December, January comes again.|Januar beginnt das Jahr. Nach Dezember kommt wieder Januar.|L’anno inizia con gennaio. Dopo dicembre torna gennaio.|L’année commence en janvier. Après décembre, janvier revient.|El año empieza en enero. Después de diciembre vuelve enero.
timeSayTogether|Say it together|Sprecht es gemeinsam aus|Diciamolo insieme|Dites-le ensemble|Decidlo juntos
clockLevel|Clock practice|Uhr üben|Esercizi con l’orologio|Niveau de l’horloge|Práctica del reloj
clockLevelhours|Whole hours|Volle Stunden|Ore intere|Heures pleines|Horas en punto
clockLevelhalves|Hours & half hours|Volle & halbe Stunden|Ore intere e mezze ore|Heures et demi-heures|Horas y medias horas
clockLevelquarters|Hours, halves & quarters|Volle, halbe & Viertelstunden|Ore, mezze ore e quarti d’ora|Heures, demi-heures et quarts|Horas, medias y cuartos
clockPrompt|What time does the clock show?|Welche Uhrzeit zeigt die Uhr?|Che ora indica l’orologio?|Quelle heure indique l’horloge ?|¿Qué hora marca el reloj?
clockHourHand|Short hand: hours|Kurzer Zeiger: Stunden|Lancetta corta: ore|Petite aiguille : heures|Aguja corta: horas
clockMinuteHand|Long hand: minutes|Langer Zeiger: Minuten|Lancetta lunga: minuti|Grande aiguille : minutes|Aguja larga: minutos
clockHandsOn|Hour hand at {hour}. Minute hand at {mark}.|Stundenzeiger auf {hour}. Minutenzeiger auf {mark}.|Lancetta delle ore sul {hour}. Lancetta dei minuti sul {mark}.|Petite aiguille sur {hour}. Grande aiguille sur {mark}.|Aguja de las horas en {hour}. Aguja de los minutos en {mark}.
clockHandsBetween|Hour hand between {hour} and {next}. Minute hand at {mark}.|Stundenzeiger zwischen {hour} und {next}. Minutenzeiger auf {mark}.|Lancetta delle ore tra {hour} e {next}. Lancetta dei minuti sul {mark}.|Petite aiguille entre {hour} et {next}. Grande aiguille sur {mark}.|Aguja de las horas entre {hour} y {next}. Aguja de los minutos en {mark}.
clockTwelveHint|This clock uses 1–12. The same hands can show a morning or evening time.|Diese Uhr zeigt 1–12. Die Zeiger sehen morgens und abends gleich aus.|Questo orologio usa 1–12. Le stesse lancette possono indicare un’ora del mattino o della sera.|Cette horloge utilise les nombres de 1 à 12. Les aiguilles peuvent indiquer la même heure le matin et le soir.|Este reloj usa del 1 al 12. Las agujas pueden marcar la misma hora por la mañana y por la noche.
clockGuideHint|Start with the short hand, then look at the long hand. At 12: whole hour; at 3: quarter past; at 6: half past; at 9: quarter to the next hour.|Schaut zuerst auf den kurzen, dann auf den langen Zeiger. Auf 12: volle Stunde; auf 3: Viertel nach; auf 6: halb zur nächsten Stunde; auf 9: Viertel vor der nächsten Stunde.|Guardate prima la lancetta corta, poi quella lunga. Sul 12: ora intera; sul 3: e un quarto; sul 6: e mezza; sul 9: meno un quarto all’ora successiva.|Regardez la petite aiguille, puis la grande. Sur 12 : heure pleine ; sur 3 : et quart ; sur 6 : et demie ; sur 9 : moins le quart de l’heure suivante.|Mirad primero la aguja corta y luego la larga. En el 12: en punto; en el 3: y cuarto; en el 6: y media; en el 9: menos cuarto para la hora siguiente.
clockWordLinksHint|Underlined words open their base entry. Other words have no word link yet.|Unterstrichene Wörter öffnen ihren Grundeintrag. Andere Wörter sind noch nicht verknüpft.|Le parole sottolineate aprono la voce di base. Le altre parole non hanno ancora un collegamento.|Les mots soulignés ouvrent leur entrée de base. Les autres mots n’ont pas encore de lien.|Las palabras subrayadas abren su entrada base. Las demás palabras aún no tienen enlace.
books|My books|Meine Bücher|I miei libri|Mes livres|Mis libros
editor|Page editor|Seiteneditor|Editor di pagine|Éditeur de pages|Editor de páginas
vocabulary|Word library|Wörterwelt|Vocabolario|Bibliothèque de mots|Biblioteca de palabras
play|Learn together|Gemeinsam lernen|Impariamo insieme|Apprendre ensemble|Aprendemos juntos
activities|Activities|Aktivitäten|Attività|Activités|Actividades
homeNav|Home|Start|Home|Accueil|Inicio
homeHeading|What shall we discover today?|Was entdecken wir heute?|Che cosa scopriamo oggi?|Qu’allons-nous découvrir aujourd’hui ?|¿Qué descubrimos hoy?
homeHint|Words, nature, and little books to explore together.|Wörter, Natur und kleine Bücher gemeinsam entdecken.|Parole, natura e piccoli libri da scoprire insieme.|Des mots, la nature et de petits livres à explorer ensemble.|Palabras, naturaleza y pequeños libros para explorar juntos.
homeBooksHint|Pick a book to open its editor, or make something new.|Öffne ein Buch im Editor oder gestalte ein neues.|Scegli un libro da modificare o creane uno nuovo.|Choisissez un livre à modifier ou créez-en un nouveau.|Elige un libro para editarlo o crea uno nuevo.
homeCreateHint|A little book, made by you|Ein kleines Buch, von dir gestaltet|Un piccolo libro, creato da te|Un petit livre, créé par vous|Un pequeño libro, creado por ti
homeActivitiesHint|Match, notice, listen, and learn a word along the way.|Zuordnen, genau hinsehen, zuhören und dabei Wörter lernen.|Abbina, osserva, ascolta e impara nuove parole.|Associez, observez, écoutez et apprenez des mots.|Relaciona, observa, escucha y aprende palabras.
allBooks|All books|Alle Bücher|Tutti i libri|Tous les livres|Todos los libros
backToBooks|Back to books|Zurück zu den Büchern|Torna ai libri|Retour aux livres|Volver a los libros
natureActivities|Nature discoveries|Natur entdecken|Scoperte nella natura|Découvertes dans la nature|Descubrir la naturaleza
leavesGame|Nature detective|Naturdetektiv|Detective della natura|Détective nature|Detective de la naturaleza
tracksGame|Whose footprints?|Wessen Spuren sind das?|Di chi sono le impronte?|À qui sont ces empreintes ?|¿De quién son estas huellas?
leavesDescription|Match leaves, nuts, fruit, and other finds to trees and bushes. Learn both names together.|Ordne Blätter, Nüsse, Früchte und andere Fundstücke Bäumen und Sträuchern zu. Lernt beide Namen gemeinsam.|Abbina foglie, noci, frutti e altre scoperte ad alberi e arbusti. Imparate insieme entrambi i nomi.|Associez feuilles, noix, fruits et autres trouvailles aux arbres et aux arbustes. Apprenez les deux noms ensemble.|Relaciona hojas, nueces, frutos y otros hallazgos con árboles y arbustos. Aprended juntos ambos nombres.
tracksDescription|Follow a little track to its animal and word.|Ordne eine Spur dem Tier zu und lerne das Wort.|Abbina un’impronta al suo animale e impara la parola.|Associez une empreinte à son animal et apprenez le mot.|Relaciona una huella con su animal y aprende la palabra.
leafPrompt|Which tree does this leaf belong to?|Zu welchem Baum gehört dieses Blatt?|A quale albero appartiene questa foglia?|À quel arbre appartient cette feuille ?|¿A qué árbol pertenece esta hoja?
trackPrompt|Which animal made these tracks?|Welches Tier hat diese Spuren hinterlassen?|Quale animale ha lasciato queste impronte?|Quel animal a laissé ces empreintes ?|¿Qué animal ha dejado estas huellas?
natureLook|Look closely at the shape.|Schau dir die Form genau an.|Osserva bene la forma.|Observe bien la forme.|Observa bien la forma.
naturePhotoCredits|Photo credits|Bildnachweise|Crediti fotografici|Crédits photo|Créditos de las fotos
naturePhotoSources|Real plant and nature photographs from Wikimedia Commons. Images are resized by Commons and shown in full. Each photo keeps its own license.|Echte Pflanzen- und Naturfotos von Wikimedia Commons. Commons hat die Bilder verkleinert; sie werden vollständig angezeigt. Jedes Foto behält seine eigene Lizenz.|Fotografie reali di piante e natura da Wikimedia Commons. Le immagini sono ridimensionate da Commons e mostrate per intero. Ogni foto mantiene la propria licenza.|De vraies photos de plantes et de nature provenant de Wikimedia Commons. Les images sont redimensionnées par Commons et affichées en entier. Chaque photo conserve sa licence.|Fotografías reales de plantas y naturaleza de Wikimedia Commons. Commons ha reducido las imágenes y se muestran completas. Cada foto conserva su propia licencia.
naturePhotoOriginal|Original photo|Originalfoto|Foto originale|Photo originale|Foto original
natureLeafPhoto|leaf photo|Blattfoto|foto della foglia|photo de feuille|foto de la hoja
natureTreePhoto|tree photo|Baumfoto|foto dell’albero|photo d’arbre|foto del árbol
naturePhotoUnavailable|Photo unavailable. Showing a drawing.|Foto nicht verfügbar. Eine Zeichnung wird angezeigt.|Foto non disponibile. Viene mostrato un disegno.|Photo indisponible. Un dessin est affiché.|Foto no disponible. Se muestra un dibujo.
natureMatched|A match! Say the word together.|Das passt! Sprecht das Wort gemeinsam aus.|Un abbinamento! Dite la parola insieme.|C’est la bonne paire ! Dites le mot ensemble.|¡Una pareja! Decid la palabra juntos.
natureWord|Explore this word|Dieses Wort entdecken|Scopri questa parola|Découvrir ce mot|Descubre esta palabra
backToGame|Back to the game|Zurück zum Spiel|Torna al gioco|Retour au jeu|Volver al juego
leafHintOak|Look for rounded lobes along the edge.|Achte auf die abgerundeten Lappen am Blattrand.|Cerca i lobi arrotondati lungo il margine.|Observe les lobes arrondis sur le bord.|Busca los lóbulos redondeados del borde.
leafHintMaple|The leaf spreads out like a hand.|Das Blatt ist wie eine Hand geformt.|La foglia si apre come una mano.|La feuille s’étale comme une main.|La hoja se abre como una mano.
leafHintBirch|A pointed, triangular leaf with a toothed edge.|Ein spitzes, dreieckiges Blatt mit gezähntem Rand.|Una foglia triangolare e appuntita con il margine dentato.|Une feuille triangulaire et pointue au bord denté.|Una hoja triangular y puntiaguda con el borde dentado.
leafHintBeech|An oval leaf with gently wavy edges and clear veins.|Ein ovales Blatt mit leicht gewelltem Rand und deutlichen Blattadern.|Una foglia ovale con il margine leggermente ondulato e nervature visibili.|Une feuille ovale au bord légèrement ondulé et aux nervures visibles.|Una hoja ovalada con el borde suavemente ondulado y nervios visibles.
leafHintChestnut|Several leaflets spread from one point like fingers.|Mehrere Blättchen gehen wie Finger von einem Punkt aus.|Più foglioline partono da un unico punto, come le dita di una mano.|Plusieurs folioles partent d’un même point, comme les doigts d’une main.|Varios folíolos parten de un mismo punto, como los dedos de una mano.
leafHintGinkgo|Veins spread out through a fan-shaped leaf.|Die Blattadern breiten sich fächerförmig aus.|Le nervature si aprono a ventaglio nella foglia.|Les nervures s’étalent dans une feuille en éventail.|Los nervios se abren en una hoja con forma de abanico.
naturePlantPrompt|Which tree or bush does this belong to?|Zu welchem Baum oder Strauch gehört das?|A quale albero o arbusto appartiene?|À quel arbre ou arbuste cela appartient-il ?|¿A qué árbol o arbusto pertenece?
naturePlantGroup|Plants|Pflanzen|Piante|Plantes|Plantas
natureClueGroup|What to match|Was wird zugeordnet?|Cosa abbinare|Éléments à associer|Qué relacionar
natureFilterall|All|Alle|Tutti|Tous|Todos
natureFiltertrees|Trees|Bäume|Alberi|Arbres|Árboles
natureFilterbushes|Bushes & hedgerows|Sträucher & Hecken|Arbusti e siepi|Arbustes et haies|Arbustos y setos
natureFilterleaf|Leaves|Blätter|Foglie|Feuilles|Hojas
natureFilternuts-fruit|Nuts & fruit|Nüsse & Früchte|Noci e frutti|Noix et fruits|Nueces y frutos
natureFilterseeds-cones|Seeds & cones|Samen & Zapfen|Semi e pigne|Graines et cônes|Semillas y piñas
natureFilterflower|Flowers|Blüten|Fiori|Fleurs|Flores
natureFilterbark|Bark|Rinde|Corteccia|Écorce|Corteza
natureNoClues|No photo clues for this combination yet. Try another plant or clue group.|Für diese Kombination gibt es noch keine Fotohinweise. Wähle eine andere Pflanzen- oder Hinweisgruppe.|Non ci sono ancora indizi fotografici per questa combinazione. Scegli un altro gruppo di piante o di indizi.|Il n’y a pas encore d’indices photo pour cette combinaison. Essayez un autre groupe de plantes ou d’indices.|Todavía no hay pistas fotográficas para esta combinación. Elige otro grupo de plantas o de pistas.
naturePhotoKindleaf|leaf photo|Blattfoto|foto della foglia|photo de feuille|foto de la hoja
naturePhotoKindtree|tree photo|Baumfoto|foto dell’albero|photo d’arbre|foto del árbol
naturePhotoKindplant|plant photo|Pflanzenfoto|foto della pianta|photo de plante|foto de la planta
naturePhotoKindnut|nut photo|Nussfoto|foto del frutto con guscio|photo de noix|foto del fruto con cáscara
naturePhotoKindfruit|fruit photo|Fruchtfoto|foto del frutto|photo du fruit|foto del fruto
naturePhotoKindseed|seed photo|Samenfoto|foto del seme|photo de graine|foto de la semilla
naturePhotoKindcone|cone photo|Zapfenfoto|foto della pigna|photo de cône|foto de la piña
naturePhotoKindflower|flower photo|Blütenfoto|foto del fiore|photo de fleur|foto de la flor
naturePhotoKindbark|bark photo|Rindenfoto|foto della corteccia|photo d’écorce|foto de la corteza
findLeafWalnut|Several oval leaflets grow along one stalk.|Mehrere ovale Blättchen wachsen an einem Stiel.|Più foglioline ovali crescono lungo un unico picciolo.|Plusieurs folioles ovales poussent le long d’un même axe.|Varios folíolos ovalados crecen a lo largo de un mismo tallo.
findLeafSweetChestnut|A long, pointed leaf with sharp teeth along its edge.|Ein langes, spitzes Blatt mit scharfen Zähnen am Rand.|Una foglia lunga e appuntita con denti marcati lungo il margine.|Une longue feuille pointue avec des dents bien marquées sur le bord.|Una hoja larga y puntiaguda con dientes marcados en el borde.
findLeafHazel|A broad leaf with a heart-shaped base and a toothed edge.|Ein breites Blatt mit herzförmigem Grund und gezähntem Rand.|Una foglia larga con la base a forma di cuore e il margine dentato.|Une large feuille à la base en forme de cœur et au bord denté.|Una hoja ancha con la base en forma de corazón y el borde dentado.
findLeafHolly|Look at the glossy leaf and its pointed, prickly edge.|Schau dir das glänzende Blatt und seinen spitzen, stacheligen Rand an.|Osserva la foglia lucida e il suo margine spinoso.|Observe la feuille brillante et son bord épineux.|Observa la hoja brillante y su borde espinoso.
findAcorn|The smooth nut wears a small, rough cup like a hat.|Die glatte Nuss trägt einen kleinen, rauen Becher wie einen Hut.|Il frutto liscio ha una piccola cupola ruvida, come un cappello.|Le fruit lisse porte une petite cupule rugueuse, comme un chapeau.|El fruto liso lleva una pequeña cúpula rugosa, como un sombrero.
findBeechNut|These small, brown nuts have three sides.|Diese kleinen, braunen Nüsse haben drei Seiten.|Questi piccoli frutti marroni hanno tre lati.|Ces petits fruits bruns ont trois faces.|Estos pequeños frutos marrones tienen tres caras.
findWalnut|A hard, wrinkled shell surrounds the kernel.|Eine harte, runzelige Schale umgibt den Kern.|Un guscio duro e rugoso racchiude il gheriglio.|Une coque dure et ridée entoure le cerneau.|Una cáscara dura y rugosa rodea la parte interior.
findChestnut|The shiny nuts grow inside a case with many fine spines.|Die glänzenden Nüsse wachsen in einer Hülle mit vielen feinen Stacheln.|I frutti lucidi crescono in un riccio con tante spine sottili.|Les fruits brillants poussent dans une bogue couverte de nombreuses épines fines.|Los frutos brillantes crecen dentro de un erizo con muchas espinas finas.
findHazelnut|A small, round nut with a smooth brown shell.|Eine kleine, runde Nuss mit glatter, brauner Schale.|Un piccolo frutto rotondo con un guscio marrone e liscio.|Un petit fruit rond à la coque brune et lisse.|Un pequeño fruto redondo con una cáscara marrón y lisa.
findConker|A shiny brown seed with a pale patch. Its green case has short spikes.|Ein glänzender, brauner Samen mit einem hellen Fleck. Seine grüne Hülle hat kurze Stacheln.|Un seme marrone e lucido con una macchia chiara. Il suo involucro verde ha spine corte.|Une graine brune et brillante avec une tache claire. Son enveloppe verte porte de courtes épines.|Una semilla marrón y brillante con una mancha clara. Su cubierta verde tiene espinas cortas.
findMapleSeed|Two seed wings join together like a little pair of propellers.|Zwei Samenflügel treffen sich wie ein kleines Propellerpaar.|Due ali unite formano una piccola coppia di eliche.|Deux ailes sont réunies comme une petite paire d’hélices.|Dos alas se unen como un pequeño par de hélices.
findAshSeed|Long, narrow seed wings hang together in bunches.|Lange, schmale Samenflügel hängen in Büscheln zusammen.|Le ali lunghe e strette dei semi pendono in mazzetti.|Les longues ailes étroites des graines pendent en grappes.|Las alas largas y estrechas de las semillas cuelgan en racimos.
findPineCone|A woody cone has many overlapping scales.|Ein holziger Zapfen hat viele übereinanderliegende Schuppen.|Una pigna legnosa ha tante squame sovrapposte.|Un cône ligneux porte de nombreuses écailles qui se chevauchent.|Una piña leñosa tiene muchas escamas superpuestas.
findApple|Round fruit grows on branches among oval leaves.|Runde Früchte wachsen an Zweigen zwischen ovalen Blättern.|I frutti rotondi crescono sui rami tra foglie ovali.|Les fruits ronds poussent sur les branches parmi les feuilles ovales.|Los frutos redondos crecen en las ramas entre hojas ovaladas.
findPear|The fruit is wider at the bottom and narrower near the stalk.|Die Frucht ist unten breiter und wird zum Stiel hin schmaler.|Il frutto è più largo in basso e si restringe vicino al picciolo.|Le fruit est plus large en bas et plus étroit près de la tige.|El fruto es más ancho por abajo y más estrecho cerca del rabillo.
findElderberry|Many tiny, dark berries gather on branching reddish stalks.|Viele kleine, dunkle Beeren sitzen an verzweigten, rötlichen Stielen.|Tante piccole bacche scure sono raccolte su peduncoli ramificati e rossastri.|De nombreuses petites baies sombres sont réunies sur des tiges ramifiées rougeâtres.|Muchas bayas pequeñas y oscuras se agrupan en tallos ramificados y rojizos.
findHaw|Small red fruits sit beside leaves with rounded lobes.|Kleine, rote Früchte sitzen neben Blättern mit abgerundeten Lappen.|Piccoli frutti rossi crescono accanto a foglie con lobi arrotondati.|De petits fruits rouges poussent près de feuilles aux lobes arrondis.|Pequeños frutos rojos crecen junto a hojas con lóbulos redondeados.
findSloe|Round, blue-black fruits grow on thorny branches.|Runde, blauschwarze Früchte wachsen an dornigen Zweigen.|I frutti rotondi, blu scuro, crescono sui rami spinosi.|Les fruits ronds, bleu-noir, poussent sur des branches épineuses.|Los frutos redondos, de color negro azulado, crecen en ramas espinosas.
findHollyBerry|Bright red berries grow beside glossy, prickly leaves.|Leuchtend rote Beeren wachsen neben glänzenden, stacheligen Blättern.|Bacche rosso vivo crescono accanto a foglie lucide e spinose.|Des baies rouge vif poussent près de feuilles brillantes et épineuses.|Las bayas de color rojo vivo crecen junto a hojas brillantes y espinosas.
findRosehip|These red fruits grow where the wild rose flowers used to be.|Diese roten Früchte wachsen dort, wo vorher die Wildrosenblüten waren.|Questi frutti rossi crescono dove prima c’erano i fiori della rosa selvatica.|Ces fruits rouges poussent à la place des fleurs de rose sauvage.|Estos frutos rojos crecen donde antes estaban las flores del rosal silvestre.
findElderflower|Many tiny, creamy-white flowers grow together in branching clusters.|Viele kleine, cremeweiße Blüten wachsen in verzweigten Gruppen zusammen.|Tanti piccoli fiori bianco crema crescono insieme in gruppi ramificati.|De nombreuses petites fleurs blanc crème sont réunies en bouquets ramifiés.|Muchas flores diminutas de color blanco crema crecen juntas en grupos ramificados.
findRoseFlower|Five pale petals surround a yellow centre.|Fünf helle Blütenblätter umgeben eine gelbe Mitte.|Cinque petali chiari circondano un centro giallo.|Cinq pétales pâles entourent un cœur jaune.|Cinco pétalos claros rodean un centro amarillo.
findBirchBark|Pale bark has dark marks and thin, peeling layers.|Helle Rinde hat dunkle Striche und dünne, abblätternde Schichten.|La corteccia chiara ha segni scuri e sottili strati che si staccano.|L’écorce claire porte des marques sombres et de fines couches qui se détachent.|La corteza clara tiene marcas oscuras y capas finas que se desprenden.
trackHintDog|Four toes and small claw marks in front.|Vier Zehen und kleine Krallenabdrücke davor.|Quattro dita e piccoli segni di unghie davanti.|Quatre doigts et de petites marques de griffes à l’avant.|Cuatro dedos y pequeñas marcas de uñas delante.
trackHintCat|Four toes and a wide paw pad. No claw marks here.|Vier Zehen und ein breiter Pfotenballen. Hier sind keine Krallenabdrücke zu sehen.|Quattro dita e un ampio cuscinetto. Qui non ci sono segni di unghie.|Quatre doigts et un large coussinet. Ici, pas de marques de griffes.|Cuatro dedos y una almohadilla ancha. Aquí no hay marcas de uñas.
trackHintDeer|A split hoof leaves two pointed marks.|Ein gespaltener Huf hinterlässt zwei spitze Abdrücke.|Uno zoccolo diviso lascia due segni appuntiti.|Un sabot fendu laisse deux marques pointues.|Una pezuña partida deja dos marcas puntiagudas.
trackHintDuck|Three front toes are joined by webbing.|Drei vordere Zehen sind durch Schwimmhäute verbunden.|Tre dita anteriori sono unite da una membrana.|Trois doigts à l’avant sont reliés par une palmure.|Tres dedos delanteros están unidos por una membrana.
trackHintHorse|One broad, rounded hoof makes this print.|Ein breiter, runder Huf hinterlässt diesen Abdruck.|Uno zoccolo largo e arrotondato lascia questa impronta.|Un large sabot arrondi laisse cette empreinte.|Un casco ancho y redondeado deja esta huella.
trackHintRabbit|Two long back-foot prints land ahead of two smaller front ones.|Zwei lange Hinterpfotenabdrücke liegen vor zwei kleineren Vorderpfotenabdrücken.|Due lunghe impronte delle zampe posteriori si trovano davanti a due impronte anteriori più piccole.|Deux longues empreintes des pattes arrière se trouvent devant deux petites empreintes des pattes avant.|Dos huellas alargadas de las patas traseras quedan delante de dos huellas más pequeñas de las patas delanteras.
activitiesEyebrow|A little discovery, every day|Jeden Tag etwas entdecken|Una piccola scoperta ogni giorno|Une petite découverte chaque jour|Un pequeño descubrimiento cada día
activitiesHeading|Time to explore and play.|Zeit zum Entdecken und Spielen.|È ora di esplorare e giocare.|Un moment pour explorer et jouer.|Hora de explorar y jugar.
activitiesHint|Pick a little game. All you need is a moment together.|Wählt ein kleines Spiel. Ihr braucht nur einen gemeinsamen Moment.|Scegliete un piccolo gioco. Basta un momento insieme.|Choisissez un petit jeu. Il suffit d’un moment ensemble.|Elegid un pequeño juego. Solo hace falta un momento juntos.
anytimeActivities|Play any time|Jederzeit spielen|Gioca quando vuoi|Jouer à tout moment|Juega cuando quieras
activityStart|Let’s play|Los geht’s|Giochiamo|C’est parti|Vamos a jugar
backToActivities|Back to activities|Zurück zu den Aktivitäten|Torna alle attività|Retour aux activités|Volver a las actividades
dailyWord|Daily word|Wort des Tages|Parola del giorno|Mot du jour|Palabra del día
dailyBadge|A new word every day|Jeden Tag ein neues Wort|Una nuova parola ogni giorno|Un nouveau mot chaque jour|Una palabra nueva cada día
dailyDescription|A five-letter puzzle for growing readers. Take your time, with a picture clue if you need one.|Ein Worträtsel mit fünf Buchstaben für kleine Leser. Nehmt euch Zeit; ein Bild hilft bei Bedarf.|Un gioco di cinque lettere per chi sta imparando a leggere. Con calma, e con un’immagine se serve.|Un jeu de cinq lettres pour les lecteurs en herbe. Prenez votre temps et demandez un indice illustré si besoin.|Un juego de cinco letras para quienes aprenden a leer. Sin prisas, con una pista visual si hace falta.
dailyReady|Today’s word is waiting.|Das heutige Wort wartet auf euch.|La parola di oggi vi aspetta.|Le mot d’aujourd’hui vous attend.|La palabra de hoy os espera.
dailyPlay|Play today’s word|Heutiges Wort spielen|Gioca con la parola di oggi|Jouer au mot du jour|Jugar a la palabra de hoy
dailyResume|Keep guessing|Weiterraten|Continua a indovinare|Continuer à chercher|Seguir adivinando
dailyView|View today’s puzzle|Heutiges Rätsel ansehen|Vedi il gioco di oggi|Voir le jeu du jour|Ver el juego de hoy
dailyDone|Today’s word discovered!|Heutiges Wort entdeckt!|Parola di oggi scoperta!|Mot du jour découvert !|¡Palabra de hoy descubierta!
dailyFinished|Today’s puzzle is complete.|Das heutige Rätsel ist abgeschlossen.|Il gioco di oggi è terminato.|Le jeu du jour est terminé.|El juego de hoy ha terminado.
dailyAttempts|{n} of {total} guesses used|{n} von {total} Versuchen genutzt|{n} tentativi su {total} usati|{n} essais sur {total} utilisés|{n} de {total} intentos usados
dailyRules|Guess the five-letter word in six tries. Explore together at your own pace.|Errate das Wort mit fünf Buchstaben in sechs Versuchen. Entdeckt gemeinsam in eurem Tempo.|Indovina la parola di cinque lettere in sei tentativi. Esplorate insieme, senza fretta.|Devinez le mot de cinq lettres en six essais. Explorez ensemble à votre rythme.|Adivina la palabra de cinco letras en seis intentos. Explorad juntos a vuestro ritmo.
dailyBoard|Six guesses, five letters each|Sechs Versuche mit je fünf Buchstaben|Sei tentativi di cinque lettere|Six essais de cinq lettres|Seis intentos de cinco letras
dailyRow|Guess {n}|Versuch {n}|Tentativo {n}|Essai {n}|Intento {n}
dailyCorrect|Right letter, right place|Richtiger Buchstabe am richtigen Platz|Lettera giusta al posto giusto|Bonne lettre, bonne place|Letra correcta en el lugar correcto
dailyPresent|Right letter, another place|Richtiger Buchstabe, anderer Platz|Lettera giusta, altro posto|Bonne lettre, autre place|Letra correcta en otro lugar
dailyAbsent|This letter is not in the word|Dieser Buchstabe kommt nicht vor|Questa lettera non è nella parola|Cette lettre n’est pas dans le mot|Esta letra no está en la palabra
dailyPrompt|What could today’s word be?|Welches Wort könnte es heute sein?|Quale sarà la parola di oggi?|Quel pourrait être le mot du jour ?|¿Cuál será la palabra de hoy?
dailyInput|Your five-letter word|Dein Wort mit fünf Buchstaben|La tua parola di cinque lettere|Votre mot de cinq lettres|Tu palabra de cinco letras
dailyGuess|Try word|Wort prüfen|Prova la parola|Essayer le mot|Probar palabra
dailyKeyboard|Letter keyboard|Buchstabentastatur|Tastiera delle lettere|Clavier des lettres|Teclado de letras
dailyDelete|Delete a letter|Buchstaben löschen|Cancella una lettera|Effacer une lettre|Borrar una letra
dailyHow|Follow the little clues|Folge den kleinen Hinweisen|Segui i piccoli indizi|Suivez les petits indices|Sigue las pequeñas pistas
dailySpelling|Use five-letter words from the word library. Keep accents and special letters.|Nutze Wörter mit fünf Buchstaben aus der Wörterwelt. Umlaute und andere Sonderbuchstaben zählen mit.|Usa parole di cinque lettere del vocabolario. Mantieni gli accenti e le lettere speciali.|Utilisez des mots de cinq lettres de la bibliothèque. Gardez les accents et les lettres particulières.|Usa palabras de cinco letras de la biblioteca. Conserva las tildes y las letras especiales, como la ñ.
dailyHint|Show a picture clue|Bildhinweis zeigen|Mostra un indizio illustrato|Voir un indice illustré|Ver una pista visual
dailyStarts|Starts with {letter}|Beginnt mit {letter}|Inizia con {letter}|Commence par {letter}|Empieza por {letter}
dailyWon|Word discovered! {n} / 6|Wort entdeckt! {n} / 6|Parola scoperta! {n} / 6|Mot découvert ! {n} / 6|¡Palabra descubierta! {n} / 6
dailyReveal|Today’s word was {word}. Thanks for exploring!|Das heutige Wort war {word}. Schön, dass du mitgerätselt hast!|La parola di oggi era {word}. Grazie per aver giocato!|Le mot du jour était {word}. Merci d’avoir joué !|La palabra de hoy era {word}. ¡Gracias por jugar!
dailyTomorrow|A new word arrives tomorrow. Try another activity while you wait.|Morgen gibt es ein neues Wort. Bis dahin wartet eine andere Aktivität auf euch.|Domani arriva una nuova parola. Nel frattempo, provate un’altra attività.|Un nouveau mot vous attend demain. Essayez une autre activité en attendant.|Mañana habrá una palabra nueva. Mientras tanto, probad otra actividad.
dailyDiscovered|{n} words discovered in this language|{n} Wörter in dieser Sprache entdeckt|{n} parole scoperte in questa lingua|{n} mots découverts dans cette langue|{n} palabras descubiertas en este idioma
dailyDiscoveredOne|{n} word discovered in this language|{n} Wort in dieser Sprache entdeckt|{n} parola scoperta in questa lingua|{n} mot découvert dans cette langue|{n} palabra descubierta en este idioma
dailyLocalHint|Daily progress stays in this browser, separately from your books.|Der tägliche Spielfortschritt bleibt in diesem Browser, getrennt von deinen Büchern.|I progressi giornalieri restano in questo browser, separati dai tuoi libri.|Les progrès quotidiens restent dans ce navigateur, séparément de vos livres.|El progreso diario se guarda en este navegador, separado de tus libros.
dailyLength|Try a word with exactly five letters.|Versuche ein Wort mit genau fünf Buchstaben.|Prova una parola di esattamente cinque lettere.|Essayez un mot de cinq lettres exactement.|Prueba una palabra de exactamente cinco letras.
dailyUnknown|This word isn’t in our word library yet. Try another one.|Dieses Wort ist noch nicht in unserer Wörterwelt. Versuche ein anderes.|Questa parola non è ancora nel nostro vocabolario. Provane un’altra.|Ce mot n’est pas encore dans notre bibliothèque. Essayez-en un autre.|Esta palabra aún no está en nuestra biblioteca. Prueba otra.
dailyRepeated|You’ve tried that word. Choose a new one.|Dieses Wort hast du schon versucht. Wähle ein neues.|Hai già provato questa parola. Scegline un’altra.|Vous avez déjà essayé ce mot. Choisissez-en un autre.|Ya has probado esa palabra. Elige otra.
dailyNewDay|A new day, a new word. Ready to explore?|Ein neuer Tag, ein neues Wort. Bereit zum Entdecken?|Un nuovo giorno, una nuova parola. Pronti a scoprire?|Un nouveau jour, un nouveau mot. Prêts à explorer ?|Un nuevo día, una nueva palabra. ¿Listos para explorar?
dailySaveError|Daily progress couldn’t be saved. You can keep playing in this tab.|Der tägliche Fortschritt konnte nicht gespeichert werden. Du kannst in diesem Tab weiterspielen.|Non è stato possibile salvare i progressi giornalieri. Puoi continuare a giocare in questa scheda.|Les progrès quotidiens n’ont pas pu être enregistrés. Vous pouvez continuer dans cet onglet.|No se pudo guardar el progreso diario. Puedes seguir jugando en esta pestaña.
saved|Saved in this browser|In diesem Browser gespeichert|Salvato in questo browser|Enregistré dans ce navigateur|Guardado en este navegador
serverConnecting|Opening your saved workspace…|Dein gespeicherter Arbeitsbereich wird geöffnet…|Apertura del tuo spazio salvato…|Ouverture de votre espace enregistré…|Abriendo tu espacio guardado…
serverSaving|Saved on this device; saving to your workspace…|Auf diesem Gerät gespeichert; wird im Arbeitsbereich gesichert…|Salvato su questo dispositivo; salvataggio nello spazio in corso…|Enregistré sur cet appareil ; sauvegarde dans votre espace…|Guardado en este dispositivo; guardando en tu espacio…
serverSaved|Saved to your workspace|In deinem Arbeitsbereich gespeichert|Salvato nel tuo spazio|Enregistré dans votre espace|Guardado en tu espacio
serverDailyHint|Daily progress is saved in your workspace, separately from your books.|Der tägliche Fortschritt wird in deinem Arbeitsbereich gespeichert, getrennt von deinen Büchern.|I progressi giornalieri vengono salvati nel tuo spazio, separati dai tuoi libri.|Les progrès quotidiens sont enregistrés dans votre espace, séparément de vos livres.|El progreso diario se guarda en tu espacio, separado de tus libros.
serverBooksHint|Books are saved in your private workspace. Keep a downloaded backup too.|Bücher werden in deinem privaten Arbeitsbereich gespeichert. Bewahre auch eine heruntergeladene Sicherung auf.|I libri sono salvati nel tuo spazio privato. Conserva anche una copia scaricata.|Les livres sont enregistrés dans votre espace privé. Gardez aussi une sauvegarde téléchargée.|Los libros se guardan en tu espacio privado. Conserva también una copia descargada.
serverOffline|Saved on this device. The server is unavailable; changes will sync when it returns.|Auf diesem Gerät gespeichert. Der Server ist nicht erreichbar; Änderungen werden später übertragen.|Salvato su questo dispositivo. Il server non è disponibile; le modifiche verranno sincronizzate quando tornerà online.|Enregistré sur cet appareil. Le serveur est indisponible ; les modifications seront synchronisées à son retour.|Guardado en este dispositivo. El servidor no está disponible; los cambios se sincronizarán cuando vuelva.
serverConflict|This workspace changed elsewhere. Download this device’s copy before loading the saved server copy.|Dieser Arbeitsbereich wurde anderswo geändert. Lade zuerst die Kopie dieses Geräts herunter, bevor du die Serverkopie öffnest.|Questo spazio è stato modificato altrove. Scarica la copia di questo dispositivo prima di caricare quella del server.|Cet espace a été modifié ailleurs. Téléchargez la copie de cet appareil avant de charger celle du serveur.|Este espacio ha cambiado en otra sesión. Descarga la copia de este dispositivo antes de cargar la del servidor.
serverLocalRecovery|Existing device data needs recovery before it can be migrated. The original has been preserved.|Die vorhandenen Gerätedaten müssen vor der Übertragung wiederhergestellt werden. Das Original bleibt erhalten.|I dati di questo dispositivo devono essere recuperati prima della migrazione. L’originale è conservato.|Les données de cet appareil doivent être récupérées avant la migration. L’original est conservé.|Hay que recuperar los datos de este dispositivo antes de migrarlos. Se ha conservado el original.
downloadDeviceCopy|Download device copy|Gerätekopie herunterladen|Scarica copia del dispositivo|Télécharger la copie de l’appareil|Descargar copia del dispositivo
useServerCopy|Load saved server copy|Gespeicherte Serverkopie laden|Carica copia salvata sul server|Charger la copie du serveur|Cargar copia guardada del servidor
retryServer|Try connection again|Verbindung erneut versuchen|Riprova la connessione|Réessayer la connexion|Reintentar conexión
unsaved|Download a backup to save|Zum Sichern eine Kopie herunterladen|Scarica una copia per salvare|Téléchargez une sauvegarde|Descarga una copia para guardar
preview|Preview|Vorschau|Anteprima|Aperçu|Vista previa
print|Print book|Buch drucken|Stampa il libro|Imprimer le livre|Imprimir libro
printPdf|Print / Save PDF|Drucken / PDF speichern|Stampa / Salva PDF|Imprimer / Enregistrer en PDF|Imprimir / Guardar PDF
uiLanguage|Interface language|Sprache der Oberfläche|Lingua dell’interfaccia|Langue de l’interface|Idioma de la interfaz
learningLanguage|Learning language|Lernsprache|Lingua di apprendimento|Langue d’apprentissage|Idioma de aprendizaje
languages|Learning languages|Lernsprachen|Lingue di apprendimento|Langues d’apprentissage|Idiomas de aprendizaje
languageHint|The interface and learning languages are independent.|Oberfläche und Lernsprachen lassen sich unabhängig wählen.|L’interfaccia e le lingue di apprendimento sono indipendenti.|L’interface et les langues d’apprentissage sont indépendantes.|La interfaz y los idiomas de aprendizaje son independientes.
compareHint|Use these languages on multilingual cards and matching activities.|Diese Sprachen werden für mehrsprachige Karten und Zuordnungen verwendet.|Usa queste lingue per le schede multilingue e gli abbinamenti.|Utilisez ces langues pour les cartes multilingues et les associations.|Usa estos idiomas en tarjetas multilingües y actividades de asociación.
primaryLanguage|Main language|Hauptsprache|Lingua principale|Langue principale|Idioma principal
elements|Elements|Elemente|Elementi|Éléments|Elementos
pages|Pages|Seiten|Pagine|Pages|Páginas
sections|Sections|Abschnitte|Sezioni|Sections|Secciones
words|Words|Wörter|Parole|Mots|Palabras
sectionIntro|A little of this. A little of that.|Ein bisschen hiervon. Ein bisschen davon.|Un po’ di questo. Un po’ di quello.|Un peu de ceci. Un peu de cela.|Un poco de esto. Un poco de aquello.
sectionHint|Drag a section onto the page, or tap to add.|Abschnitt auf die Seite ziehen oder zum Hinzufügen antippen.|Trascina una sezione sulla pagina o tocca per aggiungerla.|Glissez une section sur la page ou touchez pour l’ajouter.|Arrastra una sección a la página o toca para añadirla.
smallWonder|A little learning. A lot of wonder.|Ein bisschen lernen. Viel entdecken.|Un po’ di studio. Tante scoperte.|Un peu d’apprentissage. Beaucoup de découvertes.|Un poco de aprendizaje. Muchas sorpresas.
hero|Letter spotlight|Buchstaben entdecken|Scopri la lettera|Découvrir la lettre|Descubre la letra
wordCards|Word cards|Wortkarten|Schede di parole|Cartes de mots|Tarjetas de palabras
trace|Letter tracing|Buchstaben nachspuren|Ripassa le lettere|Tracer les lettres|Repasa las letras
find|Find the letter|Buchstaben suchen|Trova la lettera|Trouver la lettre|Encuentra la letra
draw|Drawing space|Platz zum Malen|Spazio per disegnare|Espace de dessin|Espacio para dibujar
text|Text & notes|Text & Notizen|Testo e note|Texte et notes|Texto y notas
translate|One word, many languages|Ein Wort, viele Sprachen|Una parola, tante lingue|Un mot, plusieurs langues|Una palabra, muchos idiomas
pictureMatch|Match picture to word|Bild und Wort zuordnen|Abbina figura e parola|Associer image et mot|Relaciona imagen y palabra
pictureMatchHint|An adult reads the words. Point or draw a line from each picture to its word. Some words may be unused.|Ein Erwachsener liest die Wörter vor. Zeige auf das passende Wort oder verbinde Bild und Wort. Manche Wörter bleiben übrig.|Un adulto legge le parole. Indica o collega ogni figura alla sua parola. Alcune parole possono restare inutilizzate.|Un adulte lit les mots. Montre ou relie chaque image à son mot. Certains mots peuvent rester inutilisés.|Un adulto lee las palabras. Señala o une cada imagen con su palabra. Pueden sobrar palabras.
pictureMatchEmpty|Add picture words to make a matching game.|Füge Bildwörter für ein Zuordnungsspiel hinzu.|Aggiungi parole illustrate per creare un gioco di abbinamento.|Ajoutez des mots illustrés pour créer un jeu d’association.|Añade palabras ilustradas para crear un juego de relacionar.
matchingLayout|Matching layout|Anordnung der Zuordnung|Disposizione degli abbinamenti|Disposition des associations|Diseño de las parejas
matchingLines|Pictures beside words|Bilder neben Wörtern|Figure accanto alle parole|Images à côté des mots|Imágenes junto a palabras
matchingCards|Pictures above word cards|Bilder über Wortkarten|Figure sopra le parole|Images au-dessus des mots|Imágenes encima de palabras
matchingPictureCount|Number of pictures|Anzahl der Bilder|Numero di figure|Nombre d’images|Número de imágenes
matchingWordsHint|The first words supply the pictures. All words become choices. Add an extra word for a distractor.|Die ersten Wörter liefern die Bilder. Alle Wörter sind zur Auswahl. Ein zusätzliches Wort kann ablenken.|Le prime parole forniscono le figure. Tutte le parole sono tra le scelte. Aggiungi una parola in più come alternativa.|Les premiers mots fournissent les images. Tous les mots sont proposés. Ajoutez un mot de plus comme autre choix.|Las primeras palabras aportan las imágenes. Todas aparecen como opciones. Añade otra palabra como alternativa.
pageLayout|Page layout|Seitenlayout|Impaginazione|Mise en page|Diseño de página
standardLayout|Spacious picture page|Großzügige Bilderseite|Pagina illustrata spaziosa|Page d’images aérée|Página de imágenes espaciosa
workbookLayout|Full-page activities|Ganzseitiges Übungsblatt|Attività a pagina intera|Activités pleine page|Actividades a página completa
traceFreeSpace|Space for your own marks|Platz für deine eigenen Spuren|Spazio per i tuoi segni|Espace pour tes propres traces|Espacio para tus propios trazos
workbookTraceHint|Try with a finger or crayon|Mit Finger oder Wachsmalstift versuchen|Prova con un dito o un pastello|Essaie avec un doigt ou un crayon|Prueba con un dedo o una cera
letterDrawing|Draw or add colour|Malen oder bunt machen|Disegna o colora|Dessine ou colorie|Dibuja o colorea
match|Match the words|Wörter zuordnen|Abbina le parole|Associer les mots|Relaciona las palabras
sentence|Picture sentences|Bildsätze|Frasi illustrate|Phrases en images|Frases con imágenes
conjugate|Verb practice|Verben üben|Esercita i verbi|Pratiquer les verbes|Practica los verbos
sort|Sort word types|Wortarten sortieren|Ordina le parole|Trier les mots|Clasifica las palabras
count|Count & discover|Zählen & entdecken|Conta e scopri|Compter et découvrir|Cuenta y descubre
languagePages|Language pages|Sprachseiten|Pagine di lingua|Pages de langue|Páginas de idiomas
numberPages|Number pages|Zahlenseiten|Pagine dei numeri|Pages de nombres|Páginas de números
languagePageHint|Letters, words, and all your language activities.|Buchstaben, Wörter und alle Sprachübungen.|Lettere, parole e tutte le attività linguistiche.|Lettres, mots et toutes vos activités de langue.|Letras, palabras y todas tus actividades de idiomas.
numberPageHint|Little number adventures. Start with 1–5 and discover at their pace.|Kleine Zahlenabenteuer. Beginnt mit 1–5 und entdeckt im eigenen Tempo.|Piccole avventure con i numeri. Iniziate da 1 a 5, con calma.|De petites aventures avec les nombres. Commencez de 1 à 5, à leur rythme.|Pequeñas aventuras con números. Empezad del 1 al 5, a su ritmo.
letterTemplates|Letter pages|Buchstabenseiten|Pagine delle lettere|Pages de lettres|Páginas de letras
languageTemplates|Language activities|Sprachübungen|Attività linguistiche|Activités de langue|Actividades de idiomas
pictureStyle|Page picture style|Bildstil der Seite|Stile delle immagini della pagina|Style des images de la page|Estilo de imágenes de la página
fullColor|Full color|Farbig|A colori|En couleur|A todo color
coloringOutline|Outlines for coloring|Konturen zum Ausmalen|Contorni da colorare|Contours à colorier|Contornos para colorear
coloringHint|Applies to all pictures on this page. Outlines leave white space for coloring.|Gilt für alle Bilder dieser Seite. Konturen lassen Platz zum Ausmalen.|Si applica a tutte le immagini della pagina. I contorni lasciano spazio da colorare.|S’applique à toutes les images de cette page. Les contours laissent de la place pour colorier.|Se aplica a todas las imágenes de esta página. Los contornos dejan espacio para colorear.
outlineUnavailable|An outline is unavailable for this picture on this device. Try another picture.|Für dieses Bild ist auf diesem Gerät keine Kontur verfügbar. Wähle ein anderes Bild.|Il contorno di questa immagine non è disponibile sul dispositivo. Prova un’altra immagine.|Le contour de cette image n’est pas disponible sur cet appareil. Essayez une autre image.|El contorno de esta imagen no está disponible en este dispositivo. Prueba otra imagen.
shufflePictures|Shuffle pictures|Bilder mischen|Mescola le immagini|Mélanger les images|Mezclar imágenes
shuffleHint|Picture positions stay the same until you shuffle them.|Die Bilder bleiben an ihrem Platz, bis du sie neu mischst.|Le immagini restano al loro posto finché non le mescoli.|Les images restent à leur place jusqu’à ce que vous les mélangiez.|Las imágenes se quedan en su sitio hasta que las mezcles.
numberPlay|Number play|Zahlenspaß|Giochiamo con i numeri|Jouons avec les nombres|Jugamos con los números
numberPage|My little numbers|Meine kleinen Zahlen|I miei piccoli numeri|Mes petits nombres|Mis pequeños números
numberTask|Number activity|Zahlenübung|Attività con i numeri|Activité avec les nombres|Actividad con números
numberValue|Number to discover|Zahl zum Entdecken|Numero da scoprire|Nombre à découvrir|Número para descubrir
numberTrace|Trace a number|Eine Zahl nachspuren|Ripassa un numero|Tracer un nombre|Repasa un número
numberChoose|Count & circle|Zählen und einkreisen|Conta e cerchia|Compter et entourer|Cuenta y rodea
numberColor|Color some pictures|Bilder ausmalen|Colora le immagini|Colorier des images|Colorea imágenes
numberSequence|Find the missing number|Fehlende Zahl finden|Trova il numero mancante|Trouver le nombre manquant|Encuentra el número que falta
numberMore|Which group has more?|Welche Gruppe hat mehr?|Quale gruppo ne ha di più?|Quel groupe en a le plus ?|¿Qué grupo tiene más?
numberTraceHint|Trace the number. Then count the pictures.|Spure die Zahl nach. Zähle dann die Bilder.|Ripassa il numero. Poi conta le immagini.|Repassez le nombre, puis comptez les images.|Repasa el número. Después cuenta las imágenes.
numberChooseHint|Count the pictures. Circle the right number.|Zähle die Bilder. Kreise die passende Zahl ein.|Conta le immagini. Cerchia il numero giusto.|Comptez les images. Entourez le bon nombre.|Cuenta las imágenes. Rodea el número correcto.
numberColorHint|Color {n} pictures.|Male {n} Bilder aus.|Colora {n} immagini.|Coloriez {n} images.|Colorea {n} imágenes.
numberColorHintOne|Color {n} picture.|Male {n} Bild aus.|Colora {n} immagine.|Coloriez {n} image.|Colorea {n} imagen.
numberSequenceHint|Say the numbers. Write the missing one.|Sage die Zahlen. Schreibe die fehlende Zahl.|Di’ i numeri. Scrivi quello mancante.|Dites les nombres. Écrivez celui qui manque.|Di los números. Escribe el que falta.
numberMoreHint|Count both groups. Circle the group with more pictures.|Zähle beide Gruppen. Kreise die Gruppe mit mehr Bildern ein.|Conta i due gruppi. Cerchia quello con più immagini.|Comptez les deux groupes. Entourez celui qui contient le plus d’images.|Cuenta los dos grupos. Rodea el que tiene más imágenes.
countGame|How many pictures?|Wie viele Bilder?|Quante immagini?|Combien d’images ?|¿Cuántas imágenes?
moreGame|Find the bigger group|Größere Gruppe finden|Trova il gruppo più numeroso|Trouver le plus grand groupe|Encuentra el grupo más numeroso
sequenceGame|Find the missing number|Fehlende Zahl finden|Trova il numero mancante|Trouver le nombre manquant|Encuentra el número que falta
numberRange|Number range|Zahlenraum|Intervallo di numeri|Plage de nombres|Rango de números
numbersToFive|1–5 · First little numbers|1–5 · Erste kleine Zahlen|1–5 · I primi numeri|1–5 · Les premiers nombres|1–5 · Los primeros números
numbersToTen|1–10 · A little more counting|1–10 · Etwas weiter zählen|1–10 · Contiamo ancora|1–10 · Compter un peu plus|1–10 · Contamos un poco más
pictureGroup|Group {n}|Gruppe {n}|Gruppo {n}|Groupe {n}|Grupo {n}
possibleAnswer|One possible answer|Eine mögliche Lösung|Una possibile risposta|Une réponse possible|Una posible respuesta
letterPage|Letter {letter}|Buchstabe {letter}|Lettera {letter}|Lettre {letter}|Letra {letter}
activityPage|Little discoveries|Kleine Entdeckungen|Piccole scoperte|Petites découvertes|Pequeños descubrimientos
newPage|Add a page|Seite hinzufügen|Aggiungi una pagina|Ajouter une page|Añadir página
blankPage|Start with a blank page|Mit einer leeren Seite beginnen|Inizia con una pagina vuota|Commencer avec une page vierge|Empieza con una página en blanco
activityPageButton|Create an activity page|Eine Übungsseite erstellen|Crea una pagina di attività|Créer une page d’activités|Crear una página de actividades
fullAlphabet|Add all missing alphabet pages|Alle fehlenden Buchstabenseiten hinzufügen|Aggiungi tutte le pagine alfabetiche mancanti|Ajouter toutes les pages alphabétiques manquantes|Añadir todas las páginas alfabéticas que faltan
alphabetComplete|This book already has every letter in this language.|Dieses Buch enthält bereits alle Buchstaben dieser Sprache.|Questo libro contiene già tutte le lettere di questa lingua.|Ce livre contient déjà toutes les lettres de cette langue.|Este libro ya contiene todas las letras de este idioma.
chooseLetter|What shall we learn next?|Was entdecken wir als Nächstes?|Che cosa impariamo adesso?|Que découvrirons-nous ensuite ?|¿Qué aprendemos ahora?
letterHint|Choose a letter in the learning language.|Wähle einen Buchstaben der Lernsprache.|Scegli una lettera nella lingua di apprendimento.|Choisissez une lettre dans la langue d’apprentissage.|Elige una letra del idioma de aprendizaje.
pageName|Page name|Seitenname|Nome della pagina|Nom de la page|Nombre de la página
letter|Letter|Buchstabe|Lettera|Lettre|Letra
pageSettings|Page settings|Seiteneinstellungen|Impostazioni della pagina|Paramètres de la page|Ajustes de la página
bookSettings|Book details|Buchdetails|Dettagli del libro|Détails du livre|Detalles del libro
newBook|Create a book|Buch erstellen|Crea un libro|Créer un livre|Crear un libro
bookName|Book name|Buchtitel|Titolo del libro|Titre du livre|Título del libro
bookDefault|My little world|Meine kleine Welt|Il mio piccolo mondo|Mon petit monde|Mi pequeño mundo
madeFor|Made for|Für|Creato per|Créé pour|Creado para
optional|optional|optional|facoltativo|facultatif|opcional
paperSize|Print size|Papierformat|Formato di stampa|Format d’impression|Tamaño de impresión
save|Save|Speichern|Salva|Enregistrer|Guardar
cancel|Cancel|Abbrechen|Annulla|Annuler|Cancelar
close|Close|Schließen|Chiudi|Fermer|Cerrar
add|Add|Hinzufügen|Aggiungi|Ajouter|Añadir
remove|Remove|Entfernen|Rimuovi|Retirer|Quitar
delete|Delete|Löschen|Elimina|Supprimer|Eliminar
duplicate|Duplicate|Duplizieren|Duplica|Dupliquer|Duplicar
copy|copy|Kopie|copia|copie|copia
moveUp|Move up|Nach oben|Sposta su|Monter|Subir
moveDown|Move down|Nach unten|Sposta giù|Descendre|Bajar
dragSection|Drag section|Abschnitt ziehen|Trascina la sezione|Déplacer la section|Arrastrar sección
undo|Undo|Rückgängig|Annulla|Annuler|Deshacer
redo|Redo|Wiederholen|Ripristina|Rétablir|Rehacer
zoomIn|Zoom in|Vergrößern|Ingrandisci|Agrandir|Ampliar
zoomOut|Zoom out|Verkleinern|Riduci|Réduire|Reducir
fit|Fit page|Seite einpassen|Adatta pagina|Ajuster la page|Ajustar página
dropHere|Drop a little learning here|Hier Neues entdecken|Aggiungi una piccola scoperta|Ajoutez une petite découverte ici|Añade un pequeño descubrimiento aquí
emptyPage|A blank page. Endless possibilities.|Eine leere Seite. Unendlich viele Ideen.|Una pagina vuota. Infinite possibilità.|Une page vierge. Mille possibilités.|Una página en blanco. Infinitas posibilidades.
emptyPageHint|Add a section from the Elements panel to begin.|Füge zum Start einen Abschnitt aus den Elementen hinzu.|Aggiungi una sezione dal pannello Elementi per iniziare.|Ajoutez une section depuis le panneau Éléments pour commencer.|Añade una sección del panel Elementos para empezar.
sectionHeading|Section heading|Überschrift|Titolo della sezione|Titre de la section|Título de la sección
customTextHint|Custom text stays as you write it.|Eigene Texte bleiben so, wie du sie schreibst.|Il testo personalizzato resta come lo scrivi.|Votre texte personnalisé reste tel que vous l’écrivez.|El texto personalizado se mantiene tal como lo escribas.
note|Your note|Deine Notiz|La tua nota|Votre note|Tu nota
layout|Layout|Anordnung|Disposizione|Disposition|Distribución
columns|{n} columns|{n} Spalten|{n} colonne|{n} colonnes|{n} columnas
showLabels|Show word labels|Wörter anzeigen|Mostra le parole|Afficher les mots|Mostrar las palabras
showTranslations|Show selected languages|Ausgewählte Sprachen anzeigen|Mostra le lingue selezionate|Afficher les langues choisies|Mostrar los idiomas seleccionados
showAnswers|Show answers on the page|Lösungen auf der Seite zeigen|Mostra le risposte sulla pagina|Afficher les réponses sur la page|Mostrar las respuestas en la página
case|Letter case|Groß- und Kleinschreibung|Maiuscole e minuscole|Casse des lettres|Mayúsculas y minúsculas
bothCases|Uppercase & lowercase|Groß- und Kleinbuchstaben|Maiuscole e minuscole|Majuscules et minuscules|Mayúsculas y minúsculas
upperCase|Uppercase|Großbuchstaben|Maiuscole|Majuscules|Mayúsculas
lowerCase|Lowercase|Kleinbuchstaben|Minuscole|Minuscules|Minúsculas
palette|Page palette|Seitenfarben|Colori della pagina|Couleurs de la page|Colores de la página
lavender|Lavender|Lavendel|Lavanda|Lavande|Lavanda
sage|Sage|Salbei|Salvia|Sauge|Salvia
peach|Peach|Pfirsich|Pesca|Pêche|Melocotón
sky|Sky|Himmelblau|Cielo|Bleu ciel|Azul cielo
butter|Butter|Buttergelb|Giallo burro|Jaune beurre|Amarillo mantequilla
addWord|Add a word|Wort hinzufügen|Aggiungi una parola|Ajouter un mot|Añadir palabra
fillLetter|Fill with {letter} words|Mit {letter}-Wörtern füllen|Riempi con parole con {letter}|Remplir avec des mots en {letter}|Rellenar con palabras con {letter}
search|Search any language…|In allen Sprachen suchen…|Cerca in tutte le lingue…|Chercher dans toutes les langues…|Buscar en todos los idiomas…
allTypes|All word types|Alle Wortarten|Tutti i tipi di parole|Toutes les catégories|Todos los tipos de palabras
allTopics|All topics|Alle Themen|Tutti i temi|Tous les thèmes|Todos los temas
allLetters|All letters|Alle Buchstaben|Tutte le lettere|Toutes les lettres|Todas las letras
noun|Noun|Nomen|Nome|Nom|Sustantivo
verb|Verb|Verb|Verbo|Verbe|Verbo
adjective|Adjective|Adjektiv|Aggettivo|Adjectif|Adjetivo
adverb|Adverb|Adverb|Avverbio|Adverbe|Adverbio
pronoun|Pronoun|Pronomen|Pronome|Pronom|Pronombre
preposition|Preposition|Präposition|Preposizione|Préposition|Preposición
conjunction|Conjunction|Konjunktion|Congiunzione|Conjonction|Conjunción
determiner|Determiner / article|Begleiter / Artikel|Determinante / articolo|Déterminant / article|Determinante / artículo
interjection|Interjection|Ausruf|Interiezione|Interjection|Interjección
numeral|Number word|Zahlwort|Numerale|Nombre|Numeral
expression|Everyday phrase|Alltagsausdruck|Espressione quotidiana|Expression courante|Expresión cotidiana
animals|Animals|Tiere|Animali|Animaux|Animales
food|Food & drinks|Essen & Trinken|Cibo e bevande|Aliments et boissons|Comida y bebida
nature|Nature|Natur|Natura|Nature|Naturaleza
home|Home & play|Zuhause & Spielen|Casa e giochi|Maison et jeux|Casa y juegos
people|People & body|Menschen & Körper|Persone e corpo|Personnes et corps|Personas y cuerpo
places|Places & transport|Orte & Verkehr|Luoghi e trasporti|Lieux et transports|Lugares y transporte
actions|Actions|Tätigkeiten|Azioni|Actions|Acciones
describing|Colors & describing|Farben & Eigenschaften|Colori e qualità|Couleurs et descriptions|Colores y cualidades
position|Time & position|Zeit & Ort|Tempo e posizione|Temps et position|Tiempo y posición
grammar|Connecting words|Wörter verbinden|Collegare le parole|Relier les mots|Conectar palabras
numbers|Numbers|Zahlen|Numeri|Nombres|Números
everyday|Everyday moments|Alltag|Momenti quotidiani|Au quotidien|Momentos cotidianos
noResults|No words found. Try another filter.|Keine Wörter gefunden. Versuche einen anderen Filter.|Nessuna parola trovata. Prova un altro filtro.|Aucun mot trouvé. Essayez un autre filtre.|No se han encontrado palabras. Prueba otro filtro.
resetFilters|Reset filters|Filter zurücksetzen|Azzera i filtri|Réinitialiser les filtres|Restablecer filtros
loadMore|Show more words|Mehr Wörter anzeigen|Mostra altre parole|Afficher plus de mots|Mostrar más palabras
wordCount|{n} words|{n} Wörter|{n} parole|{n} mots|{n} palabras
catalogStats|{n} concepts · 5 languages · 11 word types|{n} Begriffe · 5 Sprachen · 11 Wortarten|{n} concetti · 5 lingue · 11 tipi di parole|{n} concepts · 5 langues · 11 catégories|{n} conceptos · 5 idiomas · 11 tipos de palabras
libraryTitle|A whole world of words.|Eine ganze Welt voller Wörter.|Un mondo intero di parole.|Tout un monde de mots.|Todo un mundo de palabras.
libraryHint|Explore words, hear them, and build learning activities.|Wörter entdecken, anhören und Lernaufgaben gestalten.|Scopri le parole, ascoltale e crea attività.|Explorez les mots, écoutez-les et créez des activités.|Explora palabras, escúchalas y crea actividades.
selectedLanguages|Selected languages|Ausgewählte Sprachen|Lingue selezionate|Langues choisies|Idiomas seleccionados
multilingualCard|Add multilingual card|Mehrsprachige Karte hinzufügen|Aggiungi scheda multilingue|Ajouter une carte multilingue|Añadir tarjeta multilingüe
wordAdded|Word added to the page|Wort zur Seite hinzugefügt|Parola aggiunta alla pagina|Mot ajouté à la page|Palabra añadida a la página
alreadyAdded|This word is already in the section.|Dieses Wort ist bereits im Abschnitt.|Questa parola è già nella sezione.|Ce mot figure déjà dans la section.|Esta palabra ya está en la sección.
sectionFull|This section has 12 words. Add another section for more.|Dieser Abschnitt hat 12 Wörter. Füge einen weiteren hinzu.|Questa sezione ha 12 parole. Aggiungi un’altra sezione.|Cette section contient 12 mots. Ajoutez une autre section.|Esta sección tiene 12 palabras. Añade otra sección.
pageFull|This page has 30 sections. Add a new page.|Diese Seite hat 30 Abschnitte. Füge eine neue Seite hinzu.|Questa pagina ha 30 sezioni. Aggiungi una pagina.|Cette page contient 30 sections. Ajoutez une page.|Esta página tiene 30 secciones. Añade otra página.
limitBooks|You can keep up to 100 books in this browser.|Du kannst bis zu 100 Bücher in diesem Browser speichern.|Puoi conservare fino a 100 libri in questo browser.|Vous pouvez garder jusqu’à 100 livres dans ce navigateur.|Puedes guardar hasta 100 libros en este navegador.
limitPages|This book has 100 pages. Start another book.|Dieses Buch hat 100 Seiten. Beginne ein weiteres.|Questo libro ha 100 pagine. Inizia un altro libro.|Ce livre contient 100 pages. Commencez un autre livre.|Este libro tiene 100 páginas. Empieza otro libro.
keepPage|Keep at least one page in your book.|Behalte mindestens eine Seite im Buch.|Mantieni almeno una pagina nel libro.|Gardez au moins une page dans votre livre.|Mantén al menos una página en tu libro.
keepBook|Keep one book, or create another before deleting this one.|Behalte ein Buch oder erstelle zuerst ein weiteres.|Mantieni un libro o creane un altro prima di eliminarlo.|Gardez un livre ou créez-en un autre avant de supprimer celui-ci.|Mantén un libro o crea otro antes de eliminar este.
deleteQuestion|Delete “{name}”?|„{name}“ löschen?|Eliminare «{name}»?|Supprimer « {name} » ?|¿Eliminar «{name}»?
deleteHint|You can restore this with Undo.|Du kannst dies mit Rückgängig wiederherstellen.|Puoi ripristinarlo con Annulla.|Vous pouvez le restaurer avec Annuler.|Puedes recuperarlo con Deshacer.
changed|Changes saved|Änderungen gespeichert|Modifiche salvate|Modifications enregistrées|Cambios guardados
undone|Change undone|Änderung rückgängig gemacht|Modifica annullata|Modification annulée|Cambio deshecho
redone|Change restored|Änderung wiederhergestellt|Modifica ripristinata|Modification rétablie|Cambio recuperado
backup|Download backup|Sicherung herunterladen|Scarica una copia|Télécharger une sauvegarde|Descargar copia
import|Import backup|Sicherung importieren|Importa una copia|Importer une sauvegarde|Importar copia
downloaded|Backup downloaded|Sicherung heruntergeladen|Copia scaricata|Sauvegarde téléchargée|Copia descargada
imported|{n} books imported|{n} Bücher importiert|{n} libri importati|{n} livres importés|{n} libros importados
invalidFile|Choose a valid Little Pages backup, up to 5 MB.|Wähle eine gültige Little-Pages-Sicherung bis 5 MB.|Scegli una copia valida di Little Pages fino a 5 MB.|Choisissez une sauvegarde Little Pages valide de 5 Mo maximum.|Elige una copia válida de Little Pages de hasta 5 MB.
storageError|Your browser could not save. Download a backup to keep your work.|Der Browser konnte nicht speichern. Lade eine Sicherung herunter.|Il browser non ha salvato. Scarica una copia del tuo lavoro.|Le navigateur n’a pas pu enregistrer. Téléchargez une sauvegarde.|El navegador no ha podido guardar. Descarga una copia de tu trabajo.
storageRecovery|Saved data could not be read. It has been preserved; download it before starting fresh.|Gespeicherte Daten konnten nicht gelesen werden. Sie bleiben erhalten; lade sie vor einem Neustart herunter.|I dati salvati non sono leggibili. Sono stati conservati: scaricali prima di ricominciare.|Les données enregistrées sont illisibles. Elles ont été conservées : téléchargez-les avant de recommencer.|No se pueden leer los datos guardados. Se han conservado: descárgalos antes de empezar de nuevo.
otherTab|Another tab changed these books. Reload before editing further.|Ein anderer Tab hat die Bücher geändert. Lade vor dem Weiterbearbeiten neu.|Un’altra scheda ha modificato i libri. Ricarica prima di continuare.|Un autre onglet a modifié les livres. Rechargez avant de continuer.|Otra pestaña ha modificado los libros. Recarga antes de seguir editando.
localHint|Books stay in this browser. Use backups to move them to another device.|Bücher bleiben in diesem Browser. Mit Sicherungen kannst du sie auf ein anderes Gerät übertragen.|I libri restano in questo browser. Usa le copie per trasferirli su un altro dispositivo.|Les livres restent dans ce navigateur. Les sauvegardes permettent de les transférer.|Los libros se guardan en este navegador. Usa copias para pasarlos a otro dispositivo.
booksHeading|Their next adventure starts with a page.|Das nächste Abenteuer beginnt mit einer Seite.|La prossima avventura inizia con una pagina.|Leur prochaine aventure commence par une page.|Su próxima aventura empieza con una página.
booksHint|Little books, made with love by you.|Kleine Bücher, von dir mit Liebe gestaltet.|Piccoli libri creati con amore da te.|De petits livres créés avec amour par vous.|Pequeños libros creados con cariño por ti.
newAdventure|A new little adventure|Ein neues kleines Abenteuer|Una nuova piccola avventura|Une nouvelle petite aventure|Una nueva pequeña aventura
pageCount|{n} pages|{n} Seiten|{n} pagine|{n} pages|{n} páginas
previous|Previous|Zurück|Precedente|Précédent|Anterior
next|Next|Weiter|Successivo|Suivant|Siguiente
pageOf|Page {n} of {total}|Seite {n} von {total}|Pagina {n} di {total}|Page {n} sur {total}|Página {n} de {total}
createdByYou|Created by you. Discovered by them.|Von dir gestaltet. Von ihnen entdeckt.|Creato da te. Scoperto da loro.|Créé par vous. Découvert par eux.|Creado por ti. Descubierto por ellos.
customWord|A word of your own|Ein eigenes Wort|Una parola tutta tua|Un mot à vous|Una palabra tuya
customWordHint|Add translations you know. Missing languages are shown as a dash.|Ergänze bekannte Übersetzungen. Fehlende Sprachen erscheinen als Strich.|Aggiungi le traduzioni che conosci. Le lingue mancanti appaiono con un trattino.|Ajoutez les traductions connues. Les langues manquantes affichent un tiret.|Añade las traducciones que conozcas. Los idiomas que falten muestran un guion.
phraseWordsHint|Tap a linked word to open its base-word cards. Some forms do not have a separate card yet.|Klicke auf ein verknüpftes Wort, um seine Grundformen zu öffnen. Manche Formen haben noch keine eigene Karte.|Tocca una parola collegata per aprire le sue forme base. Alcune forme non hanno ancora una scheda separata.|Touchez un mot lié pour ouvrir ses formes de base. Certaines formes n’ont pas encore de fiche distincte.|Toca una palabra enlazada para abrir sus formas base. Algunas formas aún no tienen una tarjeta propia.
openPhraseWord|Open base words for {word}|Grundformen für {word} öffnen|Apri le forme base di {word}|Ouvrir les formes de base de {word}|Abrir las formas base de {word}
phraseBaseWords|Base words|Grundformen|Forme base|Formes de base|Formas base
backToPhrase|Back to phrase|Zurück zum Ausdruck|Torna alla frase|Retour à l’expression|Volver a la frase
phraseLinksUnavailable|Base-word links are not available for this phrase yet.|Für diesen Ausdruck sind noch keine Grundformen verknüpft.|Le forme base non sono ancora collegate per questa frase.|Les formes de base ne sont pas encore liées pour cette expression.|Las formas base aún no están enlazadas para esta frase.
phraseFormContext|Word cards show dictionary forms. A word’s form or role can change within a phrase.|Wortkarten zeigen Grundformen. In einem Ausdruck können Form und Funktion anders sein.|Le schede mostrano le forme base. Forma e funzione possono cambiare nella frase.|Les fiches donnent les formes de base. La forme et le rôle peuvent changer dans une phrase.|Las tarjetas muestran las formas base. La forma y la función pueden cambiar en una frase.
dictionaryHint|Words use dictionary forms. Articles, adjective endings, and some meanings depend on the sentence.|Wörter stehen in ihrer Grundform. Artikel, Adjektivendungen und manche Bedeutungen hängen vom Satz ab.|Le parole sono nella forma base. Articoli, desinenze degli aggettivi e alcuni significati dipendono dalla frase.|Les mots sont donnés sous leur forme de base. Articles, accords des adjectifs et certains sens dépendent de la phrase.|Las palabras están en su forma base. Los artículos, las terminaciones de los adjetivos y algunos significados dependen de la frase.
wordType|Word type|Wortart|Tipo di parola|Catégorie grammaticale|Tipo de palabra
visual|Visual (emoji)|Bild (Emoji)|Immagine (emoji)|Image (émoji)|Imagen (emoji)
missingTranslation|Translation not added|Übersetzung fehlt|Traduzione mancante|Traduction manquante|Falta la traducción
listen|Listen|Anhören|Ascolta|Écouter|Escuchar
audioUnavailable|Speech is not available in this browser.|Sprachausgabe ist in diesem Browser nicht verfügbar.|La voce non è disponibile in questo browser.|La lecture vocale n’est pas disponible dans ce navigateur.|La voz no está disponible en este navegador.
voiceUnavailable|No voice for this language is installed on this device.|Auf diesem Gerät ist keine Stimme für diese Sprache installiert.|Su questo dispositivo non è installata una voce per questa lingua.|Aucune voix pour cette langue n’est installée sur cet appareil.|No hay ninguna voz de este idioma instalada en este dispositivo.
chooseActivity|A little play. A lot of learning.|Ein bisschen spielen. Viel lernen.|Un po’ di gioco. Tante scoperte.|Un peu de jeu. Beaucoup d’apprentissage.|Un poco de juego. Mucho aprendizaje.
activityHint|Choose something to explore together. There is no timer.|Wählt etwas zum gemeinsamen Entdecken. Ganz ohne Zeitdruck.|Scegliete qualcosa da esplorare insieme. Non c’è il cronometro.|Choisissez une activité à découvrir ensemble. Sans chronomètre.|Elegid algo para explorar juntos. Sin cronómetro.
translationGame|Word matching|Wörter zuordnen|Abbina le traduzioni|Associer les traductions|Relacionar traducciones
sentenceGame|Build a sentence|Einen Satz bauen|Costruisci una frase|Construire une phrase|Construye una frase
verbGame|Complete the verb|Verb ergänzen|Completa il verbo|Compléter le verbe|Completa el verbo
sortGame|Find the word type|Wortart finden|Trova il tipo di parola|Trouver la catégorie|Encuentra el tipo de palabra
letterGame|Find the first letter|Anfangsbuchstaben finden|Trova la lettera iniziale|Trouver la première lettre|Encuentra la letra inicial
targetLanguage|Answer language|Antwortsprache|Lingua della risposta|Langue de réponse|Idioma de respuesta
whichWord|Which word matches the picture?|Welches Wort passt zum Bild?|Quale parola corrisponde all’immagine?|Quel mot correspond à l’image ?|¿Qué palabra corresponde a la imagen?
tapWords|Tap the words to build the sentence.|Tippe die Wörter in der richtigen Reihenfolge an.|Tocca le parole per costruire la frase.|Touchez les mots pour construire la phrase.|Toca las palabras para construir la frase.
clear|Start again|Neu beginnen|Ricomincia|Recommencer|Empezar de nuevo
check|Check answer|Antwort prüfen|Controlla la risposta|Vérifier la réponse|Comprobar respuesta
correct|Lovely! You found it.|Prima! Du hast es gefunden.|Benissimo! Hai trovato la risposta.|Bravo ! Vous avez trouvé.|¡Muy bien! Has acertado.
tryAgain|Have another look. You can try again.|Schau noch einmal. Du kannst es wieder versuchen.|Guarda ancora. Puoi riprovare.|Regardez encore. Vous pouvez réessayer.|Mira otra vez. Puedes intentarlo de nuevo.
nextQuestion|Next little discovery|Nächste kleine Entdeckung|Prossima piccola scoperta|Prochaine petite découverte|Siguiente pequeño descubrimiento
progress|{n} discoveries|{n} Entdeckungen|{n} scoperte|{n} découvertes|{n} descubrimientos
progressOne|{n} discovery|{n} Entdeckung|{n} scoperta|{n} découverte|{n} descubrimiento
wordCountOne|{n} word|{n} Wort|{n} parola|{n} mot|{n} palabra
pageCountOne|{n} page|{n} Seite|{n} pagina|{n} page|{n} página
importedOne|{n} book imported|{n} Buch importiert|{n} libro importato|{n} livre importé|{n} libro importado
chooseScene|Choose a picture sentence|Bildsatz wählen|Scegli una frase illustrata|Choisir une phrase illustrée|Elige una frase con imágenes
chooseVerb|Choose a verb|Verb wählen|Scegli un verbo|Choisir un verbe|Elige un verbo
present|Present tense|Präsens|Presente|Présent|Presente
presentHint|Six present-tense forms. Other tenses are not generated.|Sechs Formen im Präsens. Andere Zeiten werden nicht erzeugt.|Sei forme del presente. Gli altri tempi non vengono generati.|Six formes du présent. Les autres temps ne sont pas générés.|Seis formas del presente. No se generan otros tiempos.
noConjugation|No reviewed conjugation is available for this verb yet.|Für dieses Verb liegen noch keine geprüften Formen vor.|Non sono ancora disponibili forme verificate per questo verbo.|Aucune conjugaison vérifiée n’est encore disponible pour ce verbe.|Todavía no hay formas revisadas para este verbo.
sentenceMode|Sentence activity|Satzübung|Attività con le frasi|Activité de phrase|Actividad de frases
pictureMode|Read with pictures|Mit Bildern lesen|Leggi con le immagini|Lire avec les images|Lee con imágenes
orderMode|Put the words in order|Wörter ordnen|Metti le parole in ordine|Remettre les mots dans l’ordre|Ordena las palabras
matchNeedLanguages|Choose at least two learning languages for matching.|Wähle zum Zuordnen mindestens zwei Lernsprachen.|Scegli almeno due lingue per gli abbinamenti.|Choisissez au moins deux langues pour les associations.|Elige al menos dos idiomas para relacionar palabras.
noLetterWords|No words start with {letter} in this language yet. Try another letter or add your own.|Für {letter} gibt es in dieser Sprache noch keine Wörter. Wähle einen anderen Buchstaben oder ergänze eigene.|Non ci sono ancora parole con {letter} in questa lingua. Scegli un’altra lettera o aggiungine una.|Aucun mot en {letter} dans cette langue pour le moment. Choisissez une autre lettre ou ajoutez un mot.|Todavía no hay palabras con {letter} en este idioma. Elige otra letra o añade una palabra.
regenerateHint|Filling a letter section replaces its current word selection.|Beim Füllen werden die bisherigen Wörter dieses Abschnitts ersetzt.|Riempi la sezione per sostituire la selezione attuale di parole.|Remplir la section remplace sa sélection actuelle de mots.|Rellenar la sección sustituye la selección actual de palabras.
exportVocabulary|Export vocabulary (CSV)|Wortschatz exportieren (CSV)|Esporta il vocabolario (CSV)|Exporter le vocabulaire (CSV)|Exportar vocabulario (CSV)
customRequired|Add at least a word in the main learning language.|Füge mindestens ein Wort in der Hauptlernsprache hinzu.|Aggiungi almeno una parola nella lingua principale.|Ajoutez au moins un mot dans la langue principale.|Añade al menos una palabra en el idioma principal.
answerKey|Answer key|Lösungen|Soluzioni|Corrigé|Soluciones
printHint|Use Save as PDF in your print dialog. Enable background graphics for colors.|Wähle im Druckdialog „Als PDF speichern“. Aktiviere Hintergrundgrafiken für die Farben.|Usa Salva come PDF nella finestra di stampa. Attiva gli sfondi per i colori.|Choisissez Enregistrer en PDF dans la fenêtre d’impression. Activez les arrière-plans pour les couleurs.|Elige Guardar como PDF en la ventana de impresión. Activa los fondos para los colores.
transferPage|Copy to another book|In ein anderes Buch kopieren|Copia in un altro libro|Copier dans un autre livre|Copiar a otro libro
destinationBook|Destination book|Zielbuch|Libro di destinazione|Livre de destination|Libro de destino
noOtherBooks|Create another book first.|Erstelle zuerst ein weiteres Buch.|Crea prima un altro libro.|Créez d’abord un autre livre.|Crea primero otro libro.
recoverData|Download preserved data|Erhaltene Daten herunterladen|Scarica i dati conservati|Télécharger les données conservées|Descargar los datos conservados
startFresh|Start a new workspace|Neuen Arbeitsbereich starten|Inizia un nuovo spazio|Créer un nouvel espace|Crear un espacio nuevo
resetWarning|Download your preserved data first. Starting fresh replaces the unreadable local workspace.|Lade zuerst die erhaltenen Daten herunter. Ein Neustart ersetzt den unlesbaren lokalen Arbeitsbereich.|Scarica prima i dati conservati. Ricominciare sostituisce lo spazio locale illeggibile.|Téléchargez d’abord les données conservées. Recommencer remplace l’espace local illisible.|Descarga primero los datos conservados. Empezar de nuevo sustituye el espacio local ilegible.
wordLimit|Up to 12 words per section|Bis zu 12 Wörter pro Abschnitt|Fino a 12 parole per sezione|Jusqu’à 12 mots par section|Hasta 12 palabras por sección
letterChangedHint|Words are translated by meaning. Use Fill with letter words to choose new initial-letter words.|Wörter werden nach ihrer Bedeutung übersetzt. Mit „Mit Buchstabenwörtern füllen“ wählst du neue Anfangswörter.|Le parole vengono tradotte per significato. Usa Riempi con parole per scegliere parole con la lettera iniziale.|Les mots sont traduits par leur sens. Utilisez Remplir pour choisir de nouveaux mots commençant par la lettre.|Las palabras se traducen por su significado. Usa Rellenar para elegir palabras con la letra inicial.
heroEyebrow|A LITTLE LETTER. A BIG ADVENTURE.|EIN KLEINER BUCHSTABE. EIN GROSSES ABENTEUER.|UNA PICCOLA LETTERA. UNA GRANDE AVVENTURA.|UNE PETITE LETTRE. UNE GRANDE AVENTURE.|UNA PEQUEÑA LETRA. UNA GRAN AVENTURA.
heroHeading|Let’s discover {letter}!|Entdecken wir {letter}!|Scopriamo la {letter}!|Découvrons la lettre {letter} !|¡Descubramos la {letter}!
wordsHeading|Little words, big discoveries|Kleine Wörter, große Entdeckungen|Piccole parole, grandi scoperte|Petits mots, grandes découvertes|Pequeñas palabras, grandes descubrimientos
traceHeading|Let’s write {letter}|Wir schreiben {letter}|Scriviamo la {letter}|Écrivons la lettre {letter}|Escribimos la {letter}
traceHint|Follow the little lines|Spure die Linien nach|Segui le linee|Suivez les lignes|Sigue las líneas
findHeading|Can you find every {letter}?|Findest du jedes {letter}?|Riesci a trovare tutte le {letter}?|Pouvez-vous trouver tous les {letter} ?|¿Puedes encontrar todas las {letter}?
findHint|Find and circle the letter {letter}.|Suche den Buchstaben {letter} und kreise ihn ein.|Trova la lettera {letter} e cerchiala.|Trouvez et entourez la lettre {letter}.|Busca la letra {letter} y rodéala.
drawHeading|Draw something that starts with {letter}|Male etwas, das mit {letter} beginnt|Disegna qualcosa che inizia con {letter}|Dessinez quelque chose qui commence par {letter}|Dibuja algo que empiece por {letter}
drawHint|Let your imagination play|Lass deine Fantasie spielen|Libera la tua fantasia|Laissez jouer votre imagination|Deja volar tu imaginación
noteHeading|A little moment together|Ein kleiner Moment zusammen|Un piccolo momento insieme|Un petit moment ensemble|Un pequeño momento juntos
noteDefault|Say the words out loud. What else can you find around you?|Sprecht die Wörter laut aus. Was entdeckt ihr noch in eurer Umgebung?|Dite le parole ad alta voce. Che cos’altro trovate intorno a voi?|Dites les mots à voix haute. Que trouvez-vous d’autre autour de vous ?|Decid las palabras en voz alta. ¿Qué más encontráis a vuestro alrededor?
translateHeading|One picture. Many ways to say it.|Ein Bild. Viele Wörter dafür.|Un’immagine. Tanti modi per dirlo.|Une image. Plusieurs façons de le dire.|Una imagen. Muchas formas de decirlo.
translateHint|Say each word in every language.|Sprecht jedes Wort in jeder Sprache aus.|Dite ogni parola in tutte le lingue.|Dites chaque mot dans toutes les langues.|Decid cada palabra en todos los idiomas.
matchHeading|Words that belong together|Wörter, die zusammengehören|Parole che stanno insieme|Des mots qui vont ensemble|Palabras que van juntas
matchHint|Draw a line between words with the same meaning.|Verbinde die Wörter mit derselben Bedeutung.|Collega le parole con lo stesso significato.|Reliez les mots qui ont le même sens.|Une las palabras que tienen el mismo significado.
sentenceHeading|Let’s build a little sentence|Wir bauen einen kleinen Satz|Costruiamo una piccola frase|Construisons une petite phrase|Construimos una pequeña frase
conjugateHeading|A verb changes with you|Ein Verb verändert sich|Un verbo cambia con te|Un verbe change avec vous|Un verbo cambia contigo
conjugateHint|Say the pronoun. Complete the verb.|Sprich das Pronomen aus. Ergänze das Verb.|Leggi il pronome. Completa il verbo.|Dites le pronom. Complétez le verbe.|Di el pronombre. Completa el verbo.
sortHeading|What kind of word is it?|Was für ein Wort ist das?|Che tipo di parola è?|Quel type de mot est-ce ?|¿Qué tipo de palabra es?
sortHint|Put each word in its word-type group.|Ordne jedes Wort seiner Wortart zu.|Metti ogni parola nel gruppo giusto.|Placez chaque mot dans sa catégorie.|Coloca cada palabra en su grupo.
countHeading|How many can you find?|Wie viele findest du?|Quanti ne trovi?|Combien en trouvez-vous ?|¿Cuántos encuentras?
countHint|Count the pictures. Say the number.|Zähle die Bilder. Nenne die Zahl.|Conta le immagini. Di’ il numero.|Comptez les images. Dites le nombre.|Cuenta las imágenes. Di el número.
footer|little pages, big discoveries|kleine Seiten, große Entdeckungen|piccole pagine, grandi scoperte|petites pages, grandes découvertes|pequeñas páginas, grandes descubrimientos
ageHint|Explore together at your child’s pace.|Entdeckt gemeinsam im Tempo eures Kindes.|Esplorate insieme al ritmo del vostro bambino.|Explorez ensemble au rythme de votre enfant.|Explorad juntos al ritmo de vuestro peque.
sceneHint|Complete sentences are curated in each language, including articles and agreement.|Vollständige Sätze sind je Sprache mit Artikeln und passenden Formen hinterlegt.|Le frasi sono curate in ogni lingua, con articoli e concordanze.|Les phrases sont rédigées dans chaque langue, avec articles et accords.|Las frases están redactadas en cada idioma, con artículos y concordancia.
pageWordHint|Add any word type. Letter sections can be refilled for the main language.|Füge jede Wortart hinzu. Buchstabenabschnitte lassen sich für die Hauptsprache neu füllen.|Aggiungi ogni tipo di parola. Le sezioni alfabetiche si possono riempire nella lingua principale.|Ajoutez toutes les catégories. Les sections alphabétiques peuvent être remplies dans la langue principale.|Añade cualquier tipo de palabra. Las secciones alfabéticas se pueden rellenar en el idioma principal.
addActivity|Add an activity|Übung hinzufügen|Aggiungi un’attività|Ajouter une activité|Añadir actividad
topic|Topic|Thema|Tema|Thème|Tema
selected|selected|ausgewählt|selezionate|sélectionnés|seleccionadas
selectWord|Choose a word|Wort wählen|Scegli una parola|Choisir un mot|Elige una palabra
fromPage|From this page|Von dieser Seite|Da questa pagina|De cette page|De esta página
allVocabulary|Whole word library|Gesamte Wörterwelt|Tutto il vocabolario|Toute la bibliothèque|Toda la biblioteca
scope|Practice words|Übungswörter|Parole da esercitare|Mots à pratiquer|Palabras para practicar
tooFewWords|Add more translated words to this page, or use the whole word library.|Füge mehr übersetzte Wörter hinzu oder nutze die gesamte Wörterwelt.|Aggiungi altre parole tradotte o usa tutto il vocabolario.|Ajoutez des mots traduits ou utilisez toute la bibliothèque.|Añade más palabras traducidas o usa toda la biblioteca.
resetSession|Choose another activity|Andere Übung wählen|Scegli un’altra attività|Choisir une autre activité|Elegir otra actividad
countNumber|Number to count|Zu zählende Zahl|Numero da contare|Nombre à compter|Número para contar
voiceNote|Voices depend on your browser and installed languages.|Stimmen hängen vom Browser und den installierten Sprachen ab.|Le voci dipendono dal browser e dalle lingue installate.|Les voix dépendent du navigateur et des langues installées.|Las voces dependen del navegador y de los idiomas instalados.
`;
export const messages=Object.fromEntries(Object.keys(LANGUAGES).map(lang=>[lang,{}]));
for(const row of rows.trim().split('\n')){
  const [key,...values]=row.split('|');
  if(values.length!==5||values.some(v=>!v))throw new Error(`Incomplete locale key: ${key}`);
  Object.keys(LANGUAGES).forEach((lang,i)=>messages[lang][key]=values[i]);
}
export function t(lang,key,params={}){
  const effectiveKey=params.n===1&&messages.en[`${key}One`]?`${key}One`:key;
  const value=messages[lang]?.[effectiveKey]??messages.en[effectiveKey];
  if(value===undefined)throw new Error(`Unknown translation key: ${key}`);
  return value.replace(/\{(\w+)\}/g,(_,name)=>String(params[name]??`{${name}}`));
}
