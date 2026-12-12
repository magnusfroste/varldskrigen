# Världskrigen

Andra världskriget och Förintelsen för åk 7–9: lägg tidslinjer, sortera krigets orsaker, granska källor och se vad kriget ledde till.

![Världskrigen](https://www.skolappar.org/images/26a3cbd1462291c8057e5d64c87410e9.png)

**Spela:** https://varldskrigen.skolappar.org · **På Skolappar:** [skolappar.org/app/varldskrigen](https://www.skolappar.org/app/varldskrigen) · öppen källkod (MIT)

## Om appen

Världskrigen är en historieapp för högstadiet om andra världskriget och Förintelsen. Du drar händelser från 1919 till 1951 i rätt ordning på tidslinjen, sorterar orsakerna till kriget i ekonomiska, politiska och idéer (nazism, fascism, antisemitism) och följer steg för steg hur förföljelsen av judar trappades upp, från bojkotten 1933 till befrielsen av Auschwitz. I Källdetektiven tränar du källkritik på riktiga typer av källor som propaganda, Anne Franks dagbok och vittnesmål, och i Efter 1945 parar du ihop krigets följder: FN, Nürnbergrättegången, mänskliga rättigheter och kalla kriget. Ett slutprov med förklaringar knyter ihop allt, och appen tränar Lgr22 HI.7-9.2.2, 2.1 och 2.3.

## Läroplanen

Världskrigen följer Lgr22 och tränar det här centrala innehållet:

- **Historia, åk 7–9 – Imperialism och världskrig, cirka 1850–1950:** Europeisk nationalism, imperialism och framväxten av olika former av demokrati och diktatur. (HI.7-9.2.1)
- **Historia, åk 7–9 – Imperialism och världskrig, cirka 1850–1950:** De båda världskrigen, deras orsaker och konsekvenser. Förtryck, folkfördrivningar och folkmord. Förintelsen och Gulag. Människors motstånd mot förtryck. (HI.7-9.2.2)
- **Historia, åk 7–9 – Imperialism och världskrig, cirka 1850–1950:** Tolkning av historiska källor från tidsperioden och granskning utifrån källkritiska kriterier. Värdering av källornas relevans utifrån historiska frågor. (HI.7-9.2.3)

## Om Skolappar

Världskrigen är en av apparna på [Skolappar](https://www.skolappar.org) – enkla pedagogiska appar som föräldrar bygger för att göra lärande tillgängligt för alla barn. Apparna följer svensk läroplan (Lgr22), är gratis att använda och är öppen källkod. Världskrigen körs på [Shipholm](https://shipholm.com), som driftar appar på servrar i EU.

## Kör lokalt

Vanlig HTML, CSS och JavaScript utan byggsteg. Servera mappen med valfri webbserver:

```bash
python3 -m http.server 8080
```

## Stationer

1. **Tidslinjen** – dra fyra händelser i rätt ordning, en period i taget (1919–1939, 1939–1941, 1942–1945, 1945–1951). 36 händelser i banken.
2. **Varför krig?** – dra (eller tryck) orsakskort till ekonomisk, politisk eller idéer. 18 kort, 6 per omgång.
3. **Förintelsen steg för steg** – välj vad som hände härnäst; en trappa av steg byggs upp från bojkotten 1933 till befrielsen 1945. 15 steg, 6 per omgång. Inga fanfarer, inga klockor.
4. **Källdetektiven** – bedöm en källa: gjord under tiden eller senare, gjord för att påverka eller inte. 15 källor, 5 per omgång.
5. **Efter 1945** – para ihop det som hände med vad det ledde till. 12 par, 4 per omgång.
6. **Slutprovet** – 8 frågor ur en bank på 28, med förklaring.

## Så lär appen ut

- Varje svar får en förklaring; vid fel en förklaring av just det misstaget (t.ex. frågan som skiljer en ekonomisk från en politisk orsak).
- Källdetektiven börjar med ett genomgånget exempel (Vita rosens flygblad) och har en ledtråd.
- Missade orsakskort, källor och slutprovsfrågor kommer tillbaka en gång i slutet av omgången; poängen räknar första försöket.
- Ett spår med ✓/✗ och ”i rad” visar hur omgången går. En station är klar vid minst 80 %.
- Varje resultat slutar med ”Det här kan du nu” (med Lgr22-id) och en fråga till klassen.

## Bygg en egen app

Koppla din AI-agent (Claude, ChatGPT, Cursor med flera) till `https://www.skolappar.org/mcp`. Agenten får byggguiden, färdiga startmallar, maskoten Kotten och kontrollerna, och den skickar in den färdiga appen för granskning.

Appen kan publiceras var som helst med en publik https-adress. [Shipholm](https://shipholm.com) är gjort för det: agenten publicerar i ett steg, varje push till `main` blir en ny version och appen körs i Europa.

## Licens

Koden är öppen källkod under MIT-licensen – se [LICENSE](LICENSE).
