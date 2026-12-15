---
title: "Po co jednej osobie pięć serwerów"
cover: /blog/coolify-cluster.png
date: 2026-12-15
tags: [Coolify, Docker, ARM64, AMD64, Grafana]
summary: "W Coolify mam dwie duże maszyny ARM64 i trzy małe AMD64. Na samą stertę Javy w OpenSearch przeznaczyłem dwa razy tyle pamięci, ile ma cały serwer z moimi hasłami."
description: "W Coolify mam dwie duże maszyny ARM64 i trzy małe AMD64. Na samą stertę Javy w OpenSearch przeznaczyłem dwa razy tyle pamięci, ile ma cały serwer z moimi hasłami."
reading_time: "6 min"
---

Jeśli wszystko postawię na jednym VPS-ie, za jednym zamachem zrestartuję menedżer haseł, domowy budżet i program, który ma mnie poinformować, że serwer nie działa.

Wygodnie.

Pracuję na pełny etat i studiuję. Na hosting mam do wydania bardzo mało, za to dość dokładnie wiem, co chciałbym robić wieczorem. Powiedzmy, że mam ochotę pogrzebać w wyszukiwarce. Jak już skończę, chciałbym się jeszcze móc gdzieś zalogować.

Za zarządzany klaster Kubernetes też jakoś nie miałem ochoty płacić. Wybór miejsca na wyszukiwarkę nie wymagał specjalnie skomplikowanych obliczeń. Trzy z pięciu maszyn odpadały już po spojrzeniu na ilość RAM-u. Docker uruchamia aplikacje w kontenerach. W Coolify mam jeden panel, w którym mogę wybrać serwer, wdrożyć aplikację i sprawdzić, jak sobie radzi. Tyle mi wystarczy.

## Na co ja to wydałem?

To akurat pytanie do Firefly III. Prowadzę w nim domowy budżet. Do wczytywania transakcji mam importer, do ich przechowywania bazę MariaDB, a do prac, które trzeba wykonywać regularnie, zadanie w cronie. Sporo oprogramowania, żeby jeden człowiek mógł się dowiedzieć, gdzie się podziały jego pieniądze.

Vaultwarden to mój menedżer haseł. Syncthing pilnuje, żebym na różnych urządzeniach miał tę samą zawartość wybranych katalogów. Jeśli na jednym komputerze zmienię coś w ustawieniach edytora, chciałbym, żeby drugi też się o tym dowiedział. Podobnie z notatkami i katalogami z projektami. To ta mniej widowiskowa część mojej *produkcji*. I tej najszybciej by mi zabrakło.

Mam też dwie aplikacje, o których mógłbym zgodnie z prawdą powiedzieć, że to „tam trafia moje pytanie”.

**OmniRoute** to bramka, która kieruje zapytania do modeli AI. We wpisie o tym, [ile kosztował mnie prototyp szkolnej strony](/blog/cheap-agency-grade-web-dev/), pokazałem wykres z OmniRoute. Widać na nim, ile tokenów przypadło na każdego dostawcę. Obok bramki działają Redis, który trzyma dane w pamięci operacyjnej, i Qdrant, baza wektorowa pozwalająca wyszukać podobne wpisy.

**Onyx** pozwala zadawać pytania o treść dokumentów. Załóżmy, że dam mu do przeczytania ten wpis i zapytam: *ile miejsca odzyskam, jeśli posprzątam obrazy Dockera?* Wyszukiwarką jest tu OpenSearch. Wyszukuje odpowiedni fragment tekstu, żeby model językowy miał na czym oprzeć odpowiedź. Na tym polega RAG, czyli *retrieval-augmented generation*.

W akapicie o sprzątaniu są dwie bardzo ładne liczby: **29,6 GB** i **2,4 GB**. Wolałbym odzyskać 29,6 GB. Prawidłowa odpowiedź to 2,4.

## Gdzie postawić program, który sprawdza

Obie maszyny ARM64 mają po cztery wirtualne procesory i po około 24 GB RAM-u. Trzy maszyny AMD64 mają po mniej więcej 1 GB. Tak rozłożyłem na nich aplikacje.

<figure>
  <a href="/blog/coolify-cluster.svg"><img src="/blog/coolify-cluster.svg" width="720" height="624" alt="Pięć maszyn w sieci ZeroTier. Na node-arm-1 działają Coolify i Grafana, na node-arm-2 główne aplikacje i Alloy. Vaultwarden i Uptime Kuma mają po osobnej maszynie AMD64. Na node-micro-3 trafiają lekkie aplikacje."></a>
  <figcaption>Wybrane usługi na każdej z maszyn. Te dwie zaznaczone na żółto bez trudu zmieściłyby się na dowolnej z dwóch dużych.</figcaption>
</figure>

Firefly III, OmniRoute i Onyx trafiły na `node-arm-2`. Na sam Onyx składają się między innymi wyszukiwarka OpenSearch, dwa serwery do uruchamiania modeli i MinIO do przechowywania plików. Vaultwarden potrzebuje niewiele pamięci, a dane trzyma w bazie SQLite. Znalazłoby się tam dla niego miejsce.

Stoi na `node-micro-1`.

Więcej dało mi inne pytanie: *co jeszcze chciałbym wyłączyć przy okazji restartu tej maszyny?* Na czas dłubania przy serwerze mogę się obejść bez bramki do modeli AI. Szansa, że akurat wtedy będę potrzebował jakiegoś hasła, jest nieco większa niż zwykle.

Uptime Kuma co jakiś czas sprawdza, czy usługi odpowiadają. Gdybym ją postawił na tym samym serwerze co Onyx, mogłaby mnie powiadomić o awarii aplikacji. Wystarczyłoby jednak, żebym wyłączył cały serwer, i miałbym wyjątkowo spokojny wieczór. Dlatego Kuma ma `node-micro-2` dla siebie. Na `node-micro-3` trafiają lekkie aplikacje.

![Lista usług sprawdzanych przez Uptime Kuma na drugiej maszynie AMD64.](/blog/optional-coolify-uptime-kuma.webp)

Panel Coolify mam w dokładnie jednym egzemplarzu. Działa na `node-arm-1`, razem z Syncthingiem, moimi wykresami w Grafanie i kontrolerem prywatnej sieci łączącej maszyny. Jeśli stracę ten serwer, przez Coolify nie wdrożę niczego na *żadnym* z pięciu. Uruchomione wcześniej kontenery na pozostałych czterech będą działały dalej. Między „nie mogę niczego wdrożyć” a „nie mogę z niczego skorzystać” jest dla mnie dość istotna różnica.

## Co mi daje gwiazdka

Weźmy `grafana.srv1.example.dev`. Nazwy zmieniłem, numerację zostawiłem. Załóżmy, że żądanie dociera do serwera przez Cloudflare Tunnel. Na moim końcu tunelu działa program `cloudflared`. Przekazuje żądanie do Traefika, czyli odwrotnego proxy. Traefik ma dość istotne zadanie. Musi się zorientować, który z kontenerów na tej maszynie miałem na myśli, pisząc „grafana”. Sprawdza nazwę hosta w regułach zapisanych w etykietach Dockera i przekazuje żądanie dalej.

Jeden z moich ulubionych fragmentów tej konfiguracji to `exposedbydefault=false`. Samo uruchomienie kontenera na `node-arm-2` nie wystawia go od razu na świat. Jeśli udostępniam aplikację przez tunel, nie muszę otwierać dla niej na serwerze osobnego portu od strony internetu.

Traefika mam na pięciu maszynach. Czynne tunele na trzech: obu z ARM-em i tej z Vaultwardenem. Do Traefika można też trafić bezpośrednio na port `443`.

ZeroTier łączy maszyny w prywatną sieć. Tędy serwery komunikują się ze sobą, tędy też nimi administruję. ZTNet to panel do zarządzania tą siecią w przeglądarce. Nawet własny serwer Coolify zna pod prywatnym adresem ZeroTier.

A teraz dwa ustawienia w Coolify. Domena z gwiazdką, na przykład `*.srv1.example.dev`. Za wystawianie certyfikatów odpowiada `letsencrypt`. Gdybym na tym skończył sprawdzanie, zaoszczędziłbym sobie akapit.

Tak wygląda jedna z linijek konfiguracji, z którą działa Traefik na `node-arm-2`:

`--certificatesresolvers.letsencrypt.acme.httpchallenge=true`

W Coolify mam wpisane domeny od `*.srv1.example.dev` do `*.srv4.example.dev`. Gwiazdka jest w **ustawieniach domeny**. Na maszynie, którą sprawdziłem, Traefik automatycznie pobiera z Let’s Encrypt osobny certyfikat dla każdej nazwy hosta. Korzysta przy tym z HTTP-01, a certyfikaty zapisuje w `acme.json`. Nie ma tam skonfigurowanej weryfikacji DNS-01 dla certyfikatu z gwiazdką.

## Najwyraźniej mam dwie Grafany

Ta na `node-arm-1` ma bazę PostgreSQL i porządny wpis w Coolify. Drugą, `grafana-axiom`, uruchomiłem ręcznie w kontenerze na `node-arm-2`. Jest dostępna tylko wewnętrznie. O istnieniu drugiej Grafany wiem znacznie więcej niż Coolify.

Żeby sprawdzić, ile miejsca zostało na dysku, nie muszę nawet otwierać Grafany. Na każdej z pięciu maszyn działa mały program o nazwie Sentinel. Przesyła do Coolify między innymi informacje o zajętości dysku, obciążeniu procesora i zużyciu pamięci. To od niego wiem, ile RAM-u ma każda z maszyn.

Kiedy chcę zobaczyć na wykresie, jak to się zmieniało w czasie, otwieram Grafanę. Podobnie nazwana Grafana Alloy ma inne zajęcie. Zbiera dane z `node-arm-2` i działających tam kontenerów, a potem wysyła je przez OTLP do Axiom. Tam mam trzy osobne zbiory danych. W logach czytam, co się stało, w metrykach sprawdzam, ile i jak często, a w śladach mogę prześledzić drogę pojedynczego żądania.

![Panel Grafany z wykresami dla usług, które trzymam u siebie.](/blog/optional-coolify-grafana.webp)

Mam niezły przykład na to, po co mi więcej niż jedna odpowiedź. Kiedy sprawdzałem, Onyx był uruchomiony. Kontener z MinIO też. Tyle że MinIO nie przechodziło testu sprawności, dzięki czemu całość dorobiła się wyjątkowo zwięzłego opisu `running:unhealthy`.

## Nie ta kolumna

Gdyby ktoś mnie zapytał, z czym będę miał kłopot przy łączeniu ARM64 z AMD64, zacząłbym szukać obrazu Dockera zbudowanego pod inną architekturę. Wśród uruchomionych nie znalazłem ani jednego takiego przypadku. Na samą stertę Javy w OpenSearch przeznaczyłem **2 GB**. Nawet z właściwym obrazem na małej maszynie AMD64 zabrakłoby mi jeszcze jednej małej maszyny.

Przy dużej też patrzyłem nie w tę kolumnę. Na `node-arm-2` zajęte było **135 ze 145 GB dysku**. Codzienne sprzątanie w Dockerze mam ustawione z progiem 80%. Same obrazy zajmowały 29,6 GB. Z tego, zdaniem Dockera, do odzyskania było około 2,4 GB.

Kolejne 15 GB zajmował katalog z kopiami wolumenów. Ostatnia modyfikacja jakieś siedem tygodni przed tym, jak do niego zajrzałem. Wiem więc, ile miejsca zajmuje katalog. Z którego dnia udałoby mi się odtworzyć domowy budżet, muszę jeszcze sprawdzić. Dzięki Syncthingowi mam ustawienia edytora na drugim komputerze. Bazy MariaDB z Firefly III w ten sposób nie odzyskam.

Tyle się więc nazastanawiałem, co ma dalej działać, kiedy grzebię w wyszukiwarce. A bazę ze wszystkimi wydatkami i wyszukiwarkę trzymam na jednym, prawie pełnym dysku.

Przynajmniej hasło trzymam gdzie indziej.
