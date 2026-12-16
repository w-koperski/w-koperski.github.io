---
title: "Jak na stronie klubu szachowego wstawiłem poniedziałek pod wtorek"
description: "Pierwszą stronę RKS „Mat” napisałem ręcznie. Przy drugiej wyrzuciłem nieużywany panel aktualności i spędziłem podejrzanie dużo czasu nad cieniem wieży."
date: 2026-12-16
cover: /mat-bykowina-media/cover.webp
tags: [Szachy, SvelteKit, OpenCode, Bykowina]
draft: false
---

Treningi są we wtorki i czwartki. Otworzyłem kalendarz na stronie klubu. Czerwone pola z napisem „Zajęcia” wypadały we wtorki i czwartki.

Potem spojrzałem na numerki.

![Grudzień 2026 w starym kalendarzu. Jedynka pod środą, zajęcia drugiego pod czwartkiem i siódmego pod wtorkiem.](/mat-bykowina-media/calendar-dec2026-rksmat.webp)

Pierwszy grudnia 2026 roku był we wtorek. Siódmy, ten w czerwonym polu pod „Wt”, był w poniedziałek.

Wiem nawet, do kogo zgłosić błąd. Sam napisałem tę stronę od zera.

## Dwa błędy w sam raz na jeden trening

W [kodzie kalendarza z 2023 roku](https://github.com/w-koperski/rks-mat/blob/00260e300f74331bf9000a917b017e91e00fb029/src/routes/%28home%29/calendar/%2Bpage.svelte#L57-L76) znalazłem taki fragment:

```js
if (date.day() === 1) {
  tuesdays.push(date.date());
}
```

W bibliotece Day.js niedziela ma numer zero. Do tablicy `tuesdays` sumiennie odkładałem więc poniedziałki. Do `thursdays` trafiały środy.

Dlaczego pola były w dobrych kolumnach? Tym samym sposobem liczyłem, ile pustych kratek zostawić przed pierwszym dniem miesiąca. Grudzień zaczynał się we wtorek, więc zostawiłem dwie. Tyle że [nagłówki zaczynałem od poniedziałku](https://github.com/w-koperski/rks-mat/blob/00260e300f74331bf9000a917b017e91e00fb029/src/routes/%28home%29/calendar/%2Bpage.svelte#L283-L301). Wystarczyła jedna.

Drugi błąd przesunął pierwszy o kolumnę w prawo. Gdybym poprawił tylko `tuesdays`, klub zacząłby trenować w środy.

## Drugi etat dla klubu

Opiekuję się pro bono stroną Rudzkiego Klubu Sportowego „Mat” w Rudzie Śląskiej. Wróciłem do niej, bo po wyglądzie było już widać jej wiek, a z panelu do pisania aktualności nikt nie korzystał. Relacje z zawodów trafiały na Facebooka. Do sprawdzenia wyników i tak trzeba było zajrzeć do ChessArbitra albo ChessManagera.

Na stronie wciąż zapraszałem na turniej z okazji dwudziestolecia klubu. Odbył się 13 grudnia 2025 roku. Zrzut starej strony mam z 15 grudnia 2026. Kto skorzystałby wtedy z zaproszenia, spóźniłby się o rok i dwa dni.

Żal mi było wyrzucać ten wpis. Były w nim cztery przydatne linki do wyników, po jednym dla każdej grupy. W nowej wersji turniej trafił do historii klubu, a linki do archiwum wyników. Miejsce na stronie głównej dostało pytanie, które można zadać również za rok: **kiedy mogę przyjść na pierwszy trening?**

![Dwa zrzuty przy szerokości 390 pikseli. Po lewej „Dołącz do klubu!” na tle drewnianych figur, po prawej „Zapytaj o pierwszy trening” obok porcelanowego skoczka.](/mat-bykowina-media/mat-phones.webp)

## Został mi koń z herbu

W pierwszej propozycji z OpenCode obok nagłówka miało być zdjęcie jednej z osób prowadzących zajęcia. W kolejnej wróciły drewniane figury w owalnym wycięciu i jedna fala ze starej strony.

Tu akurat wiedziałem, czego chcę. Mamy troje szkoleniowców. Nie będę układem strony ustalał, kto z nich jest najważniejszy. Wszyscy dostali tyle samo miejsca. Zostało do rozstrzygnięcia, co postawić obok nagłówka.

Odpowiedź znalazła się na spodku pod filiżanką.

[Muzeum Miejskie w Rudzie Śląskiej](https://muzeum.rsl.pl/wystawy/zbiory/eksponat-miesiaca-aktualna-wystawa) opisuje filiżankę ze spodkiem z Huty Franciszka. Fabryka porcelany działała na Bykowinie, w tej samej dzielnicy, w której trenujemy. Mieszkańcy mówili na nią „Porcelanka”. A biały skoczek od początku był w naszym herbie.

Poprosiłem agenta w OpenCode o opis takiej figury dla generatora obrazów. Do repozytorium wrzuciłem wygenerowanego skoczka na szarym tle. Potem dorzuciłem wieżę i piona z takim samym cienkim bordowym paskiem. Agent wyciął figury z tła i dorobił im cienie w CSS-ie. Skoczek mógł teraz podskoczyć, a jego cień zostać na szachownicy.

**Porównaj obie wersje.** „Przed” i „Po” pokazują zrzuty strony przy szerokości 1440 pikseli. W zakładce „Ruchy figur” możesz powtórzyć każdy ruch. „Na żywo” otwiera aktualną stronę klubu.

<div style="position:relative;width:100%;aspect-ratio:1440/726;padding-bottom:56px;box-sizing:content-box;outline:1.5px solid currentColor;border-radius:4px;overflow:hidden"><iframe src="/mat-bykowina-media/preview.html#pl" title="RKS Mat: porównanie, ruchy figur i strona na żywo" loading="lazy" style="position:absolute;inset:0;width:100%;height:100%;border:0"></iframe></div>

[Otwórz rksmat.pl w pełnym rozmiarze](https://rksmat.pl/) · [Porównaj kod obu wersji](https://github.com/w-koperski/rks-mat/compare/00260e300f74331bf9000a917b017e91e00fb029...68678ee1e93dbb7e45016206b1b2639e1f758bb4)

## Kto uciął cień wieży?

Na zrzucie ekranu zauważyłem, że cień wieży kończy się jak od linijki. Dokładnie w tym miejscu biegła w górę ledwie widoczna kreska. Tę samą kreskę znalazłem przy pionie i skoczku.

![Dwa zbliżenia podstawy wieży. Po lewej cień urywa się na pionowej linii. Po prawej łagodnie zanika na tym samym polu.](/mat-bykowina-media/mat-rook.webp)

Element do rysowania cienia dostał klasę `shadow`. W Tailwindzie to gotowe polecenie: dodaj cień do całego prostokąta. Cień miał własny cień.

Zmiana nazwy na `floor-shadow` usunęła kreskę. Zostało jeszcze cięcie. Środek plamy wypadał na 68% szerokości elementu, a jej promień wynosił 40%. Na ostatnie 8% zabrakło prostokąta. W [poprawionej wersji](https://github.com/w-koperski/rks-mat/blob/dc16d25a0623c6c4d52fe723e8c6585b8943536f/src/lib/Piece.svelte#L222-L234) tę część cienia rysuje osobny element, który może wystawać poza krawędź.

## A jeśli w czwartek nie gramy?

Porcelanowy skoczek stoi już na [rksmat.pl](https://rksmat.pl/). SvelteKit generuje gotowe strony HTML, które publikuję na GitHub Pages. W zakładce „Treningi” na razie pokazuję rozkład z domu kultury. Chcę, żeby odwołanie jednego czwartku wymagało od prowadzącego tylko zmiany w Kalendarzu Google.

Drugi agent napisał skrypt, który pobiera terminy i zapisuje je w pliku `schedule.json`. Na danych testowych sprawdziłem [dwa przypadki](https://github.com/w-koperski/rks-mat/blob/68678ee1e93dbb7e45016206b1b2639e1f758bb4/src/lib/schedule.ts#L102-L126). **Brak planu** oznacza, że pokazuję zwykły rozkład i proszę o potwierdzenie godziny. **Aktualny plan bez zajęć** oznacza „Przerwa w zajęciach”. Gdybym w obu przypadkach wstawił zwykły plan, wystarczyłoby odwołać wszystkie treningi, żeby wróciły na stronę.

Została mi jeszcze jedna próba z kimś z klubu. Dam tej osobie telefon i poproszę, żeby odwołała jeden czwartek. Potem otworzę stronę i sprawdzę, czy następny czwartek został na swoim miejscu.

Tym razem przeczytam też datę.

[Przeczytaj analizę techniczną projektu RKS „Mat” (po angielsku)](/projects/rks-mat/)
