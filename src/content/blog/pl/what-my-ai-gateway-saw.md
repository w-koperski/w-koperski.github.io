---
title: "Co moja bramka AI zobaczyła w 99 481 zapytaniach"
date: 2026-12-16
tags: [AI, OmniRoute, cache, logi, embeddingi]
description: "Chciałem policzyć, ile według cennika kosztowałyby mnie dwa tygodnie pracy z AI. Wyszło około 529 dolarów. Przy okazji znalazłem 7 129 zapytań z tą samą literówką. Własną."
draft: false
---

11 grudnia o 5:32 czasu polskiego moja bramka wysłała do jednego z modeli 848 528 tokenów. Po czterech sekundach dostała odpowiedź. Miała 54 tokeny.

Chętnie bym ją tu zacytował. W logach mam tylko liczniki.

Przez OmniRoute, moją bramkę do modeli AI, przechodzą też zapytania automatów i pamięci moich agentów. Zsumowałem ruch od 2 do 15 grudnia według godzin. Nawet na najspokojniejszą godzinę doby przypadło przez te dwa tygodnie 3 336 zapytań. Na najbardziej ruchliwą 5 023.

Z tych logów dość trudno ustalić, o której chodzę spać. Za to da się z nich wyczytać, co mam w notatkach.

## Skąd mi się wzięło 529 dolarów?

Za subskrypcje płacę w sumie około 100 zł miesięcznie. W tych dwóch tygodniach przez bramkę przeszło 1,98 mld tokenów wejściowych i 12 mln wyjściowych. Zaciekawiło mnie, ile zapłaciłbym za taki ruch, gdybym rozliczał się za każdy milion tokenów.

Dużo zależy od tego, który to milion. Kiedy agent wysyła po raz kolejny ten sam początek rozmowy, model może skorzystać z wyniku wcześniejszych obliczeń. Taki odczyt z pamięci podręcznej ma osobną stawkę. U mnie na odczyty z cache przypadło **1,23 mld tokenów, czyli 62% całego wejścia**.

Dla każdego modelu policzyłem więc osobno nowe tokeny wejściowe, odczyty z cache i odpowiedzi. Przemnożyłem je przez stawki za milion. Dwie największe pozycje to `gpt-6.3-astra` (229,18 dol.) i `inkling-2-small` (169,98 dol.). Po zsumowaniu wszystkich modeli wyszło mi około **529 dolarów za 14 dni**.

A gdybym całe wejście policzył po stawce za nowe tokeny? Musiałbym dopisać jeszcze 2 288 dolarów.

Miło byłoby napisać, że zaoszczędziłem 2 288 dolarów. Z konta w obu wariantach zeszłoby mi tyle samo za subskrypcje.

## Cztery próby rozłożenia ruchu

Do NVIDIA NIM trafiły 83 524 zapytania. Jedno z połączeń w puli dostało aż 56 919 z nich, czyli 68%. Na tym samym połączeniu naliczyłem też 8 451 odpowiedzi `429 Too Many Requests`.

Chciałem dać mu trochę odpocząć. W konfiguracji routingu w OmniRoute rozpisałem każde połączenie jako osobny krok. Zapisałem wszystkie trzynaście i wysłałem cztery próbne zapytania.

Wszystkie cztery trafiły tam, gdzie poprzednio.

Sam wybrałem strategię `cache-optimized`. Jeśli bramka ma powody sądzić, że na którymś połączeniu początek rozmowy jest już w cache, daje temu połączeniu pierwszeństwo. W dokumentacji doczytałem, że przy tej strategii moje trzynaście kroków może się zlać w jeden. Wróciłem do jednego kroku i zostawiłem wybór bramce.

## Ile razy trzeba napisać „nvidia”?

Przy okazji sprawdziłem, co poza `429` powtarza się w kolumnie błędów. Z 7 350 odpowiedzi `410 Gone` aż 7 337 dotyczyło jednego modelu do embeddingów. Mnemosyne, pamięć moich agentów, używa takich modeli do zamiany tekstu na ciąg liczb. Dzięki temu może znaleźć właściwą notatkę, nawet jeśli w pytaniu użyłem innych słów.

W lokalnych profilach został mi jeszcze wycofany model `nvidia/nvidia/nemotron-3-embed-1b`. Na drugiej maszynie wpisałem już nazwę jego następcy. Miałem ją w notatkach.

O ten model pamięć agentów zapytała **7 129 razy**. Za każdym razem dostała `404`:

`nvidia/nvidia/nvidia/nemotron-3.5-embed-8b`

A tak wyglądała nazwa modelu na liście pod `/v1/models`:

`nvidia/nvidia/nemotron-3.5-embed-8b`

Pamięć agenta wiernie odtwarzała mój błąd. Co do litery.

Jeszcze 90 razy dostałem `400`. Mój klient wysyłał nazwę modelu i tekst. Model chciał też wiedzieć, czy ma przed sobą pytanie (`input_type: query`), czy fragment, w którym później będę szukał odpowiedzi (`input_type: passage`).

Próbne zapytanie w końcu zwróciło `200` i wektor o 4 096 wymiarach. Poprzedni miał 2 048.

## Skasowałem siedem znaków. Co z 11 346 wspomnieniami?

W starym indeksie każdej notatce wciąż odpowiadał ciąg 2 048 liczb. Żeby móc porównywać notatki z nowymi pytaniami, musiałem przepuścić przez nowy model 11 274 wpisy z pamięci roboczej i 72 z epizodycznej.

Na początek `mnemosyne reindex` zwróciło mi `AttributeError: 'NoneType' object has no attribute 'array'`.

Skrypt uruchamiał systemowego Pythona 3.12, a `PYTHONPATH` prowadził do pakietów dla 3.14. NumPy się nie załadował, więc w kodzie zostało `np = None`. Uruchomiłem `mnemosyne` ze środowiska wirtualnego. Przebudowa największej bazy, tej z 4 253 wpisami, zajęła 4,4 minuty.

Wróciłem jeszcze do zapytania z 5:32. Z 848 528 tokenów wejściowych aż 846 592 pochodziły z cache. Nowych było 1 936. Według cennika cała wymiana kosztowałaby jakieś trzy centy.

Za te trzy centy najchętniej przeczytałbym teraz te 54 tokeny.
