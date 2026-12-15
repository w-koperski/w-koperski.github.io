---
title: "Jak z mojego portfolio powstał Koperski OS"
cover: /blog/koperski-os-home-after.webp
date: 2026-12-15
tags: [projektowanie, Astro, Three.js, Blender, OpenCode]
summary: "Atrapa terminala ustąpiła miejsca beżowemu komputerowi, z którego da się korzystać. Najtrudniej było zdecydować, kiedy usunąć go z drogi."
description: "Atrapa terminala ustąpiła miejsca beżowemu komputerowi, z którego da się korzystać. Najtrudniej było zdecydować, kiedy usunąć go z drogi."
reading_time: "6 min"
---

O 3:26 nad ranem, kiedy już udało mi się uruchomić stronę internetową wewnątrz komputera 3D, poprosiłem o wyłączenie ekranu.

Tylko na stronie głównej. Tak długo pracowałem nad tym, żeby ekran wyglądał wiarygodnie, że przegapiłem największą frajdę z posiadania starego komputera: włączanie go.

Od jakiegoś czasu krążyłem wokół tego pomysłu. Na początku maja na stronie głównej unosił się terminal 3D otoczony drobinkami kodu. Jeszcze w tym samym miesiącu zastąpił go deszcz znaków z Matrixa, a potem ciemna siatka z atrapą wiersza poleceń. Można było przeczytać `whoami`, podziwiać migający kursor i kliknąć `PING contact`. Jak na terminal, w którym nie dało się nic wpisać, kursor miał sporo roboty.

Pracuję na pełny etat i studiuję. Takie rzeczy robię w wolnych chwilach. Chciałem, żeby już po pięciu sekundach na stronie było widać, nad czym lubię zarywać noce. Moje imię, nazwisko i dane kontaktowe miały być od razu pod ręką. Chciałem też, żeby przyszło ci do głowy pytanie: *czy ten komputer da się włączyć?*

![Przed zmianą: moje imię i nazwisko oraz zielony prostokątny kursor w atrapie terminala na tle ciemnej siatki.](/blog/koperski-os-home-before.webp)

![Po zmianie: moje imię i nazwisko zapisane granatowym krojem szeryfowym, a obok beżowy komputer 3D z ciemnym ekranem, spiralnym kablem klawiatury i niebieską dyskietką.](/blog/koperski-os-home-after.webp)

*Stara strona główna i Koperski OS. Tylko to, co widać zaraz po wejściu.*

## Najpierw porządek z przełącznikiem języka

Zacząłem od trybu Plan w OpenCode i od razu odesłałem pierwszy plan do poprawki. Poprosiłem o sprawdzenie działającej strony i poprawienie jej „nie tylko wizualnie, ale też funkcjonalnie”. I faktycznie: wystarczyło otworzyć polski adres w przeglądarce ustawionej na angielski, żeby czasem od razu wylądować w angielskiej wersji. Zbudowałem dwujęzyczną stronę, która wiedziała lepiej od ciebie, w jakim języku chcesz czytać.

Przekierowanie przetrwało pierwszą zmianę układu strony. Główny agent musiał jeszcze raz wysłać agenta od frontendu do pliku `Base.astro`, żeby ten usunął skrypt `lang_redirected`. O takie dopilnowanie sprawy chodziło mi od początku. Powierz agentowi konkretny plik, a potem sprawdź w przeglądarce, czy to, co cię irytowało, nadal się dzieje. Zostaliśmy przy Astro i GitHub Pages, z polską wersją pod `/` i angielską pod `/en/`.

## Proszę zostawić pusty ekran

Po pierwszej przebudowie strona nadal była granatowo-miętowa. Poprosiłem o kolejne podejście na osobnej gałęzi. Przeglądając pięć inspiracji, wciąż wracałem do pomysłu, żeby jakiś przedmiot służył też do nawigacji. Grafiki koncepcyjne przygotowałem w przeglądarkowej wersji Gemini, korzystając z `gemini-4-neon` i `Nano Banana 3`. W mojej wersji japandi pożyczyłem proporcje od jednego z pierwszych Macintoshy, detale od starej japońskiej elektroniki, a spokój z katalogu skandynawskich mebli. Plastik w ciepłym odcieniu, światło z lewej u góry, jedna niebieska dyskietka. Bez kwiatka w doniczce.

Najbardziej przydało się jedno zdanie z polecenia do generatora obrazów: „Na ekranie nie ma być absolutnie nic”. W ten pusty prostokąt miała trafić strona. W pierwszej wersji `Computer.astro` nakładał HTML na nieruchomy obraz za pomocą `inset: 17.2% 32.05% 48.8%`. Po powiększeniu ekranu te same przyciski trafiały do natywnego okna dialogowego. Świetne rozwiązanie, dopóki nikt nie ruszy kamery.

Chciałem ruszyć kamerą.

![Dziewięć ujęć referencyjnych: obudowa pod różnymi kątami, klawiatura, mysz i cała kompozycja na ciemnym biurku.](/blog/koperski-os-references.webp)

*Zestaw ujęć referencyjnych. Z widoku z przodu odczytałem kształt otworu na szybę, a z ujęć pod kątem wywnioskowałem, jak głęboka jest obudowa.*

Zależało mi na dokładnym kształcie otworu z przodu, więc zamiast konwertować obraz na model 3D, zdecydowałem się zbudować model od zera w Blenderze. Skrypt `scripts/computer.py` tworzy zaokrągloną krawędź i wgłębienie sięgające aż do szyby. Osobny agent dostał cudownie konkretne zadanie: zbudować urządzenia peryferyjne za pomocą dwóch funkcji, `box` i `tube`. Kabel klawiatury w `scripts/peripherals.py` to spirala nawinięta wokół lekko zwisającej krzywej. Oba skrypty wspólnie eksportują model do `public/computer.glb`.

Po prawej chciałem mieć biurko pogrążone w półmroku. Zaproponowałem nawet, żeby odwracać kolory poszczególnych liter mojego imienia i nazwiska tam, gdzie wchodziły na ciemne tło. Dla potomności zachowałem ten mniej udany fragment.

![Wczesna wersja w przeglądarce: ostatnie litery nazwiska zmieniają kolor z czarnego na biały na ostrej granicy tła obok świecącego na niebiesko monitora.](/blog/koperski-os-dark-desk.webp)

Podobał mi się ten trik. Nie podobało mi się to, co robił z literą *k* w nazwisku Koperski. Poprosiłem o białe tło, niewidoczne biurko i nagłówek, który zostaje na miejscu, kiedy kamera się rusza. Moja kolejna uwaga artystyczna brzmiała: „Z prawej ucina cień”. Długi cień na podłożu wyleciał. Teraz wystarczą cztery miękkie plamy pod sprzętem. Imię i nazwisko złożyłem dużym, szeryfowym krojem Fraunces, wstęp krojem DM Sans, a małe przyciski z literami o stałej szerokości zdradzają, co będzie dalej.

## „Wszystko po prostu miga”

Tak skomentowałem zbliżenie. Przy każdej klatce renderer zmieniał rozmiar powierzchni, na której rysował. Co gorsza, do końca ruchu kamery na monitorze wyświetlała się tekstura z napisem „Hello”, a potem w jej miejsce wskakiwał zupełnie inny pulpit. Było widać moment podmiany. Chciałem, żeby strona od początku była w komputerze.

Cały trik w [`src/desk.ts`](https://github.com/w-koperski/w-koperski.github.io/blob/6ad0e52/src/desk.ts#L116-L131) polega na tym, żeby pokazać CSS-owi, gdzie jest szyba. Three.js renderuje obudowę. W każdej klatce animacji umieszczam na wysokości szyby płaszczyznę wielkości pulpitu, przekształcam ją za pomocą macierzy widoku i projekcji kamery, a wynik przeliczam na piksele w przeglądarce. Do CSS trafia `matrix3d()` dla właściwego okna dialogowego. Bufor rysowania przez całe zbliżenie ma ten sam rozmiar. Tekst pozostaje tekstem.

Poprosiłem o chwilę pauzy. Przez 520 ms scena się rozszerza, przez 140 ms oglądamy szeroki plan, a przez kolejne 900 ms kamera się zbliża. Punkcik światła rozciąga się w linię, po czym obraz rozwija się w pionie. Przy oddalaniu wszystko dzieje się w odwrotnej kolejności. Jeśli w ustawieniach masz włączone ograniczenie ruchu, kamera od razu przeskakuje do końcowego ujęcia.

Ten mały spektakl ma swoją cenę. Sam model zajmuje 840 820 bajtów. W `Base.astro` trzymam Three.js w osobnej paczce. Scenę wczytuję tylko na stronie głównej, gdy obszar wyświetlania ma co najmniej 1024 piksele szerokości, a urządzenie zgłasza obsługę precyzyjnego wskaźnika i możliwość najechania nim na element. Jeśli wykryję renderowanie programowe, ograniczam szerokość bufora do 720 pikseli i upraszczam materiały. Na telefonie dostajesz ilustrację komputera i dotykowe menu aplikacji. Jeśli WebGL przestanie działać, ilustracja nadal jest na miejscu.

## Okno, w którym to czytasz

Podczas planowania padło pytanie: czy po wejściu z udostępnionego linku trzeba będzie oglądać całą sekwencję uruchamiania komputera? Wybrałem opcję „Od razu w zbliżeniu”. Jeśli ktoś podesłał ci ten artykuł, cała sekwencja cię ominęła. Na komputerze `Base.astro` umieszcza stronę w jednym oknie aplikacji, a CSS dokłada wokół niego ramkę z pliku `crt.webp`. Do maksymalizacji wystarczą klasa CSS i ustawienie w `sessionStorage`. Zamknięcie okna przenosi cię do `#desktop`. Przycisk **Oddal** prowadzi na stronę główną. Z jednym oknem i przyciskiem Wstecz w przeglądarce udało mi się zajść zaskakująco daleko.

To okno nauczyło mnie też, gdzie warto sprawdzać pracę agentów. GPT-6.3 Astra podzielił prace nad menu aplikacji i podstronami między dwóch agentów frontendowych Muse Ember. Podział plików był sensowny. Niestety ten sam pasek menu miał na pulpicie około 64 pikseli wysokości, a w aplikacji 46. Przy każdej zmianie strony komputer jakby się wzdrygał. Uznałem, że efekt kineskopu zostawię na moment włączania i wyłączania. Na komputerze oba paski mają teraz po 46 pikseli wysokości, a `scripts/check-reader.mjs` porównuje ich położenie i wymiary.

Była też część monitora, która *miała* się zmieniać: światło odbite od plastiku. Jeśli czytasz na komputerze, przewiń stronę w górę, mijając ciemny zrzut ekranu, i patrz na ramkę. Skrypt `src/bezel.ts` uśrednia po 27 próbek koloru wzdłuż każdej krawędzi. W przypadku lokalnych obrazów korzysta z kopii o wymiarach 8 × 8 pikseli. Zapamiętuje cztery kolory przy przechodzeniu między stronami, żeby przy każdym otwarciu okna nie trzeba było ustawiać oświetlenia od zera.

## Jeszcze jeden przycisk

Pod uśmiechniętą buźką na [pulpicie](/#desktop) kryje się mały salon gier. Wybrałem buźkę zamiast widocznego folderu, bo chciałem, żeby można było trafić tam przypadkiem. Na koniec poprosiłem, żeby było bardziej widać, że w ten sekretny przycisk da się kliknąć. Teraz jest przy nim napis „Kliknij mnie!”, a na telefonie „Dotknij mnie!”. Taki poziom tajności mi odpowiada.

W 2026 roku agent potrafi zbudować mi kolejną wersję strony szybciej, niż ja potrafię zdecydować, czy mi się podoba. Najlepiej spożytkowałem wolne godziny, siedząc przed kolejnymi wersjami, przełączając języki, zamykając okna i zastanawiając się, po co właściwie jest tam biurko. Spiralny kabel zostawiłem. Biurko wyrzuciłem. A tobie zostawiłem przyjemność włączenia komputera.
