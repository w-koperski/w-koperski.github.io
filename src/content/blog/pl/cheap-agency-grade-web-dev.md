---
title: "Ile kosztował mnie prototyp szkolnej strony jak z agencji"
date: 2026-12-15
cover: /sp23/duck-cutout-comparison.jpg
tags: [WordPress, OpenCode, AI, Projektowanie, Wolontariat]
description: "Z własnej inicjatywy zaprojektowałem pro bono nową wersję strony szkoły na lokalnej instalacji WordPressa. Na projektanta miałem 0 zł. Najwięcej zaoszczędziłem, gdy odrzuciłem pierwszy plan i postawiłem kaczkę na ciemnym tle."
reading_time: "7 min"
---

Kiedy moja piękna biała kaczka po raz pierwszy pojawiła się na granatowym tle, zniknęła jej większa część głowy.

![Dwie wersje tej samej kaczki w jednym czerwonym trampku. Po lewej przez głowę prześwituje tło, po prawej wszystkie białe pióra są na swoim miejscu.](/sp23/duck-cutout-comparison.jpg)

Tym obrazkiem odpowiadam na dwa pytania o tworzenie stron z pomocą AI. Czy stać mnie już na ilustracje na zamówienie do całej witryny? Tak. Czy mogę iść spać, gdy tylko agent zamelduje, że zapisał sześć plików WebP z przezroczystym tłem? Najwyraźniej nie.

Pomysł przyszedł mi do głowy pewnego popołudnia, ot tak. Pracuję na pełny etat i studiuję. W przerwach między jednym a drugim chciałem sprawdzić, jak daleko zajdę, projektując od nowa publiczną stronę Szkoły Podstawowej nr 23 w Rudzie Śląskiej.

To był mój własny **eksperyment projektowy pro bono**. Sam spisałem założenia, a na projektanta miałem **0 zł**. Nie pokazywałem tej koncepcji szkole.

Jeszcze tego samego wieczoru miałem działający prototyp na lokalnej instalacji testowej WordPressa. Był już ilustrowany motyw, archiwum aktualności i polskojęzyczny panel dla pracowników szkoły. Do sprawdzenia, jak przebiega publikacja, użyłem dwóch kont: nauczyciela i redaktora. W wersji do portfolio zamieściłem fikcyjne wiadomości i ilustracje zamiast prawdziwych zdjęć uczniów. Taki zakres prac tu wyceniam.

![Ilustrowany nagłówek strony SP23: budynek szkoły, cztery skróty i kaczka. Tuż przy jej dziobie wisi niebieski przecinek prawie tak duży jak ona sama.](/sp23/sp23-masthead.webp)

Na arkuszu ze szkicami model z własnej inicjatywy dorysował kaczce wielki niebieski przecinek. W podstawówce imienia Jana Brzechwy jakoś żal mi było poprawiać interpunkcję.

## Ile kosztuje drugie podejście

Sprawdziłem, ile w Polsce trzeba zapłacić za zbliżony zakres prac. Poniżej podaję ceny wyjściowe netto z opublikowanych cenników. Każda oferta obejmuje co innego.

| Zakres prac | Cena od |
| --- | ---: |
| [PAGIX](https://pagix.pl/assets/price-list/cennik-stron-internetowych-wordpress.pdf): projekt UX/UI i autorski motyw WordPressa obejmujący stronę główną, jeden szablon podstrony i kontakt | 10 500 zł |
| [The New Look](https://thenewlook.pl/strony-internetowe-cennik/): dedykowany motyw WordPressa, do dziesięciu indywidualnie zaprojektowanych podstron, własne wtyczki i integracje | 13 650 zł |
| [Aphrodi](https://aphrodi.eu/uslugi/grafiki-i-ilustracje): pięć ilustracji dla marki w jednym stylu | 2200 zł |

Pierwszy pakiet i seria ilustracji kosztują razem **12 700 zł netto**. To orientacyjny punkt odniesienia dla kogoś, kto chciałby zamówić takie usługi. Nic nam nie mówi o tym, ile wydałaby SP23. W pakiecie ilustracji są rundy poprawek i uzgodniony zakres praw do grafik. Moje rundy poprawek odbywały się w folderze tymczasowym o nazwie `duckwork`.

A tak wygląda mój rachunek:

- **Planowanie i integracja:** `gpt-6.3-astra` z wysokim poziomem rozumowania w OpenCode, w ramach dwóch subskrypcji ChatGPT Plus. Według [amerykańskiego cennika](https://help.openai.com/en/articles/6950777-what-is-chatgpt-plus) każda kosztuje 20 dolarów, czyli razem **40 dolarów miesięcznie**. Przypisanie kosztu całego miesiąca do jednego popołudnia byłoby kreatywną księgowością.
- **Wykonanie:** chciałem skorzystać z `muse-ember-1.1` z maksymalnym poziomem rozumowania w bezpłatnym wariancie OpenCode Go. Logi projektu potwierdzają, że dużą część prac wykonał Muse w bezpłatnym wariancie, ale przy tych zleceniach widnieje domyślny poziom rozumowania (`default`). Za poszczególne zadania nie płaciłem dodatkowo.
- **Ilustracje:** w przeglądarkowej wersji Gemini korzystałem z `gemini-4-neon` z najwyższym poziomem rozumowania oraz z `Nano Banana 3`. Gotowe pliki PNG przeniosłem do projektu. Mam plan Google AI Pro ze zniżką studencką, więc nie płaciłem osobno za każdy obrazek.
- **Robocizna:** mój wolny czas. Nie włączałem stopera. Prototyp działa tylko w środowisku testowym, więc w rachunku nie ma kosztów hostingu produkcyjnego ani obsługi strony.

Przy samej SP23 OpenCode odnotował około **2,91 mln tokenów wejściowych, 197 tys. tokenów wyjściowych i 37,44 mln tokenów odczytanych z pamięci podręcznej**. Te trzy liczniki traktuję osobno. Żaden nie mówi mi, ile przydatnego kodu dostałem.

<figure>
  <a href="/sp23/omniroute-analytics.png"><img src="/sp23/omniroute-analytics.png" width="1008" height="701" loading="lazy" alt="OmniRoute, wszystkie projekty. Udział w ruchu liczonym w tokenach: OpenCode Go 53,8%, OpenAI Codex 38,6%, NVIDIA NIM 7,6%. Z 57,3 mln tokenów wejściowych 46,6 mln pochodziło z pamięci podręcznej, a 10,7 mln spoza niej. Na wyjściu: 463,6 tys. tokenów."></a>
  <figcaption>OmniRoute, 14 grudnia, 18:00–20:15 czasu polskiego. Tu widać całe konto z podziałem na dostawców. Model potrafi po raz kolejny wczytać z pamięci podręcznej cały arkusz stylów, żeby oddać mi jedną linijkę CSS-u.</figcaption>
</figure>

Dla mnie zmienił się przede wszystkim koszt kolejnej próby. Mogłem poprosić o ponowne dopracowanie konturów piór na sześciu rysunkach, niezależny przegląd importera i test przy wyjątkowo kłopotliwej szerokości ekranu tabletu. Nie musiałem za każdym razem zamawiać kolejnej rundy prac. Zaczęło mi za to brakować czasu, żeby obejrzeć wyniki i zdecydować, co warto jeszcze raz poprawić.

Oto ta kłopotliwa szerokość. Przy 768 pikselach strona idealnie mieściła się na ekranie. W drugim wierszu pierwszych trzech skrótów można było przeczytać kolejno: „a”, „a”, „y”.

![Dwa zrzuty ekranu o szerokości 768 pikseli. Przed poprawką ostatnie litery słów „Stołówka”, „Świetlica” i „Dokumenty” trafiają do osobnych wierszy. Po poprawce każde słowo mieści się w całości.](/sp23/tablet-shortcuts.webp)

Wystarczyło usunąć `overflow-wrap:anywhere` i dać odnośnikowi do kalendarza trochę więcej miejsca. Dobrze, że oprócz sprawdzenia, czy coś wystaje poza ekran, poprosiłem też o zrzut.

## Dlaczego „zrób mi stronę” wychodzi drogo

Mam wrażenie, że gdy strona zrobiona metodą vibe codingu wygląda tandetnie, przyczyna jest zwykle ta sama. Model musi w trakcie pisania CSS-u wymyślić klienta, identyfikację wizualną i powód istnienia każdej sekcji. A potem cały wieczór spędzasz na usuwaniu rzeczy ze strony.

Mój pierwszy pomysł na SP23 nazywał się *Dziś w 23*. Był naprawdę uroczy. Dwie strony szkolnego terminarza, dzisiejsza data, najbliższe terminy, odręcznie narysowana liczba 23, która zmieniała się w zakładkę. Odrzuciłem go. Szkoła już korzystała do tego celu z systemu VULCAN. Każdy termin na mojej ślicznej nowej stronie głównej oznaczałby dla kogoś w szkole jeszcze jedno miejsce do aktualizowania.

Znacznie taniej jest usunąć akapit niż kalendarz.

Na telefonie rozłożyłem skróty na dwa rzędy. Wystarczy raz dotknąć kafelka *Stołówka*, żeby zobaczyć czytelny jadłospis. Warzywom wystarczy kąt.

![Trzy zrzuty z wersji demonstracyjnej na telefonie o szerokości ekranu 390 pikseli: skróty na stronie głównej, zaczytany hipopotam w bibliotece i ilustrowana stołówka z przykładowym jadłospisem w formie tekstu.](/sp23/phone-sections.webp)

Za drugim razem zacząłem od patrona szkoły, Jana Brzechwy. Chciałem, żeby strona wyglądała jak polska książka dla dzieci. Do dużych tytułów wybrałem Brygadę 1918, do dłuższych tekstów Source Sans 3. Do tego ciemny atrament, papier w ciepłym odcieniu, odrobina żółtego i czerwieni. Najpierw wygenerowałem ilustrację szkoły. Gdy rysunek już mi się spodobał, dołączałem go jako wzór do **każdego** polecenia dotyczącego pozostałych ilustracji. Krój pisma, kolorystykę i styl ilustracji ustaliłem z OpenCode przed rozpoczęciem prac nad motywem. Kolory dopracowałem w przeglądarce.

Najbardziej przydatna wskazówka, jakiej udzieliłem przy tworzeniu ilustracji, dotyczyła pustego miejsca. Z jednego arkusza musiałem wyciąć kaczkę w sześciu pozach. Wystarczy zostawić dość miejsca wokół każdej sylwetki, żeby ta sama kaczka mogła roznosić pocztę na stronie kontaktowej i z lupą w skrzydle szukać zaginionych stron.

![Kontakt i strona błędu 404 w mobilnej wersji demo. Na jednej stronie kaczka niesie kopertę, na drugiej szuka zaginionej strony przez lupę.](/sp23/duck-mobile-pages.webp)

Budynek, kaczkę i niebo też zostawiłem na osobnych warstwach. Dzięki temu za pomocą CSS-u mogłem wysunąć słońce zza dachu, wpuścić w kadr papierowy samolot i narysować podkreślenie pod *nr 23*. Rysunek budynku ani drgnie.

![Nadlatuje papierowy samolot, wschodzi słońce, pod „nr 23” pojawia się czerwona kreska. Na swoje miejsce drepcze kaczka. Niebieski przecinek też.](/sp23/masthead-motion.gif)

## Co właściwie zleciłem agentom

Każdemu z agentów Muse wskazałem pliki, w których mógł pracować. Jeden dostał `assets/kaczka.png` i sześć wycinanek. Drugi hipopotama i warzywa. Trzeci testował eksport treści w uzgodnionym formacie JSON. W zleceniu dotyczącym stopki wymieniłem nawet z nazwy dwa pliki, które agent mógł zmienić. Podłączeniem arkusza stylów miała się zająć Astra.

Dziś podobne zlecenie napisałbym tak. To nowy przykład, nie cytat z prac nad stroną:

> Z arkusza z sześcioma rysunkami kaczki przygotuj po jednym pliku WebP z przezroczystym tłem na każdą pozę. Pracuj tylko w katalogu na gotowe ilustracje. Ułóż wszystkie wycięte kaczki na granatowym tle i wyślij mi taki arkusz do podglądu. Jeśli przez oko albo pióro prześwituje tło, popraw maskę, zanim uznasz zadanie za skończone.

Dwóch agentów DeepSeek V4.1 Flash zajęło się wtyczką dla pracowników szkoły i lokalną konfiguracją WordPressa. Astrze zostały motyw widoczny dla odwiedzających i połączenie wszystkich elementów. To ostatnie okazało się ważne: wtyczka bez problemu publikowała wpisy typu `sp23_story`, ale pierwotne zapytanie na stronie głównej pobierało tylko zwykłe wpisy. Nauczyciel mógł zrobić wszystko jak należy i nadal nic nie zobaczyć na stronie głównej.

Sprawdziłem, jak to razem działa, na dwóch fikcyjnych kontach. Autor zaczyna z pustym pulpitem. Kiedy wysyłam tekst o papierowym samolocie, na redaktora czeka dokładnie jeden wpis do sprawdzenia. Potem najważniejsze: trzeba jeszcze zobaczyć, co po publikacji widzi osoba odwiedzająca stronę.

![Panele testowe przed wysłaniem tekstu i po nim. „Autor demo” nie ma szkiców, a na koncie „Redakcja demo” na sprawdzenie czeka jedna fikcyjna wiadomość o papierowym samolocie.](/sp23/editorial-handoff.webp)

Dzięki krótkim zleceniom w głównej rozmowie łatwo było się połapać. Wystarczyło znać nazwy plików i wiedzieć, czy kaczka przetrwała próbę na ciemnym tle. Relacja na żywo z każdej próby ratowania jednego bladego warzywa korzeniowego była zbędna.

## Kto co wyłapał

**Agent od ilustracji wyłapał problem z kaczką.** Przy wypełnianiu obszaru kolor przedostał się przez przerwy w konturze wokół czubka głowy. Wystarczyło domknąć kontur przed wypełnieniem wnętrza. Agent zauważył swój błąd, bo w zleceniu wymagałem pokazania efektu na ciemnym tle. Na białym brak bieli wyglądał bez zarzutu.

**Agent, który spojrzał na stronę świeżym okiem, wyłapał dwa aktywne linki do tej samej strony.** *Rekrutacja* była i w menu głównym, i w sekcji *Rodzic*. Oba linki zgłaszały, że prowadzą do bieżącej strony. Zostawiliśmy ten w menu głównym. Przy okazji poprawiliśmy też wyszukiwarkę w nagłówku, która zapominała, co przed chwilą wpisałem.

**Ja wyłapałem problem ze stopką.** Wszystkie testy przeszły. I tak wysłałem do OpenCode zrzut ekranu. Nad żółtą falą był pasek błękitu, a pod nią dwa różne odcienie granatu. Potem poprosiłem, żeby kaczka do mnie pomachała, kiedy przewinę stronę w dół. Przy pierwszym ustawieniu progu już machała, gdy widziałem ledwie jedną czwartą kaczki. Ostatecznie stanęło na trzech czwartych. Agent napisał poprawki. Ja dostarczyłem wysoce techniczne kryterium odbioru: chciałbym widzieć kaczkę.

![Przy odnośniku do kroniki zaczytana kaczka unosi się i opada. Pod żółtą falą kaczka w stopce delikatnie się kołysze, a dwie gwiazdki rozbłyskują na zmianę.](/sp23/chronicle-footer-motion.gif)

Tutaj oba GIF-y odtwarzają się w pętli, żeby dało się wychwycić szczegóły. Na stronie animacje u dołu ruszają dopiero wtedy, gdy widać 75% ilustracji, i odtwarzają się raz. Wracają do pozycji wyjściowej, gdy znikną z ekranu. Przy włączonym ograniczeniu ruchu ilustracje pozostają nieruchome.

## Moja lista na następny raz

1. Przejdź się po starej stronie. Znajdź trzy rzeczy, do których odwiedzający potrzebują szybkiego dostępu, i jedno zadanie, które ktoś wykonuje co tydzień.
2. Przejrzyj plan, zanim dasz zielone światło na realizację. Wykreśl wszystko, z czym już dobrze radzi sobie inny system.
3. Wybierz kroje pisma, ustal, do czego służy każdy kolor, i wybierz jedną ilustrację wzorcową. Spisz cały zestaw poleceń, uwzględniając kadrowanie, tła i miejsce każdej grafiki na stronie.
4. Każdemu agentowi wskaż pliki, które może zmieniać, pokaż przykład oczekiwanego wyniku i powiedz, jak ma potwierdzić, że wszystko działa. Jednemu powierz połączenie całości.
5. Sprawdź, jak elementy współpracują: wyślij tekst jako nauczyciel, opublikuj go jako redaktor i znajdź jako odwiedzający. Przetestuj stronę na telefonie i tablecie, sprawdź obsługę klawiaturą i zajrzyj do pustego archiwum.
6. Osobno policz abonamenty, zużycie, godziny wolnego czasu i koszty utrzymania. Zaznacz, co udało się sprawdzić w środowisku testowym i jakie koszty doszłyby po uruchomieniu strony.

Chętnie popracowałbym tak jeszcze raz. Najbardziej broniłbym czasu, który poświęciłem na kłótnie o pierwszy plan. Stać mnie było na zbudowanie drugiego kalendarza. Nie mogłem za to zgłosić nauczyciela na ochotnika do jego aktualizowania.

[Przeczytaj analizę techniczną projektu SP23 (po angielsku)](/projects/sp23-redesign/)
