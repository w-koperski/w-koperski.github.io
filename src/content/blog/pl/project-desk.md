---
title: "Jak uruchomić pulpit na zdjęciu komputera?"
description: "Komputer na stronie głównej to nieruchomy obraz. Jego ekran jest małą stroną internetową. Najwięcej uwagi wymagała wersja na telefon."
date: 2026-12-13
---

Na [stronie głównej](/) kliknij ikonę **Ceny** na niebieskim ekranie. Przesuń suwak poniżej 42 zł. Alert zniknie. Na filmie można pokazać tę zmianę, ale to Ty wybierasz próg, więc zamiast filmu na stronie działa mały program.

## Granice ekranu

Punktem wyjścia był wygenerowany przez AI obraz komputera z pustym monitorem. Trzy ikony to zwykłe odnośniki umieszczone na tle kineskopu. Bez JavaScriptu każdy prowadzi do opisu projektu. Gdy JavaScript działa, ikona otwiera interaktywny przykład z testowymi danymi.

Najważniejsze są odległości od czterech krawędzi obrazu. Dzięki wartościom procentowym ekran zmienia rozmiar razem z obudową:

```css
.screen {
  position: absolute;
  inset: 17.2% 32.05% 48.8%;
}
```

## Co się zmienia na telefonie?

Żeby zmieścić w kadrze mysz i dyskietkę, trzeba było zmniejszyć przyciski. W wersji mobilnej zamiast tego przyciąłem obraz po bokach. Zmieniło to położenie lewej i prawej krawędzi monitora, dlatego na małym ekranie używam innych przesunięć w poziomie.

Jest też przycisk **Powiększ ekran**. Przenosi istniejące elementy do okna dialogowego. Spróbuj ustawić próg i powiększyć ekran. Suwak zostanie w tym samym miejscu, bo to wciąż ten sam element formularza.

Na pulpicie cena jest stała. Właściwy [Price Watcher](/projects/price-watcher/) to narzędzie w Pythonie, które pobiera ceny i zapisuje ich historię.
