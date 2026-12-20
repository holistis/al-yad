<p align="center">
  <img src="packages/extension/public/icons/icon-128.png" alt="Yad logo" width="96" height="96">
</p>

<h1 align="center">Yad (يد)</h1>

<h3 align="center">Je eigen hand in de browser.</h3>

<p align="center">
  Een gratis, open-source AI-agent met privacy voorop die taken op websites voor je doet.<br>
  Hij klikt en typt in je eigen ingelogde Chrome of Brave, en jij houdt de controle.
</p>

<p align="center">
  <a href="https://chromewebstore.google.com/detail/dacfhekkemkiikecbjffmbdcohddodea"><b>Haal Yad in de Chrome Web Store</b></a>
  &nbsp;|&nbsp;
  <a href="https://yadagent.com/yad-nl"><b>yadagent.com</b></a>
  &nbsp;|&nbsp;
  <a href="https://yadagent.com/yad-invoice-demo-en.mp4">Bekijk de demo (Engelstalig)</a>
  &nbsp;|&nbsp;
  <a href="https://www.npmjs.com/package/yadagent">npm</a>
</p>

<p align="center">
  <a href="https://yadagent.com/yad-nl"><img alt="Website: yadagent.com" src="https://img.shields.io/badge/website-yadagent.com-1F4FD1"></a>
  <a href="https://chromewebstore.google.com/detail/dacfhekkemkiikecbjffmbdcohddodea"><img alt="Versie in de Chrome Web Store" src="https://img.shields.io/chrome-web-store/v/dacfhekkemkiikecbjffmbdcohddodea?label=Chrome%20Web%20Store"></a>
  <a href="https://www.npmjs.com/package/yadagent"><img alt="npm-versie" src="https://img.shields.io/npm/v/yadagent?label=npm"></a>
  <a href="https://github.com/holistis/al-yad/actions/workflows/ci.yml"><img alt="CI-status" src="https://github.com/holistis/al-yad/actions/workflows/ci.yml/badge.svg"></a>
  <a href="LICENSE"><img alt="MIT-licentie" src="https://img.shields.io/badge/license-MIT-2EA043"></a>
</p>

<p align="center"><sub><a href="README.md">English version</a></sub></p>

<p align="center">
  <img src="docs/winkelplaatjes/yad-3-klaar-met-resultaat.png" alt="Het zijpaneel van Yad naast een demo-leveranciersportaal. Yad heeft zes facturen van 2026 opgehaald, meldt samen 1598,65 euro en wijst de ene factuur aan die nog openstaat." width="880">
</p>
<p align="center"><sub>Een demo-portaal met verzonnen facturen. Opdracht: haal alle facturen van 2026 op en bewaar ze in mijn downloadmap.</sub></p>

## Waarom mensen voor Yad kiezen

- <b>Hij werkt waar jij al bent.</b> Yad gebruikt je echte, ingelogde browser. Geen nieuwe accounts en geen gekopieerde logins. Je cookies en sessies blijven op je eigen computer.
- <b>Hij maakt het karwei af.</b> Hij plant de stappen, voert ze uit, controleert het resultaat en herstelt zichzelf als hij vastloopt, met een plafond zodat hij nooit eindeloos blijft proberen. Een taak die hij eerder heeft opgelost, speelt hij 7 dagen lang opnieuw af vanuit een cache, zonder modelaanroepen.
- <b>Hij leest pagina's licht.</b> Hij gebruikt de toegankelijkheidsboom van de pagina in plaats van schermafbeeldingen, dus een taak heeft veel minder tokens nodig. Hij begrijpt ook keuzelijsten, leest open shadow DOM en klikt met echte, vertrouwde muisklikken.
- <b>De veiligheid zit in de code, niet in een prompt.</b> Betalen, bestellen, afrekenen en verwijderen voert hij nooit uit. Onomkeerbare acties vragen eerst jouw toestemming, ook in autonome modus. Een scope-bewaker voorkomt dat hij naar een andere website wordt gestuurd en een uitgavenbewaker begrenst wat een run mag kosten.
- <b>Gratis om mee te beginnen.</b> Gratis modelaanbieders, een lokale Ollama of je eigen sleutel. Je API-sleutel wordt op je eigen apparaat versleuteld. Een betaalde terugvaloptie bestaat alleen als jij hem aanzet.
- <b>Open en controleerbaar.</b> MIT-licentie, releases die in CI worden gebouwd en een benchmark waarvan de taken en de ruwe uitslagen in deze repository staan.
- <b>Andere tools kunnen hem aansturen.</b> [`yad-agent-mcp`](https://www.npmjs.com/package/yad-agent-mcp) is een MCP-server waarmee Claude Code, Cursor en vergelijkbare tools Yad als hun browser gebruiken.

### Waar hij goed in is

Dit zijn de soorten taken uit onze benchmark.

- Documenten ophalen uit een portaal waar je bent ingelogd, zoals facturen (zie hierboven).
- Producten onderzoeken in een webwinkel: zoeken, vergelijken en rangschikken.
- De kern uit lange pagina's halen.
- De laatste nieuwskoppen opzoeken op nieuwssites.

## In drie stappen aan de slag

1. <b>Voeg de extensie toe.</b> Installeer Yad via de [Chrome Web Store](https://chromewebstore.google.com/detail/dacfhekkemkiikecbjffmbdcohddodea). Het is gratis en werkt in Chrome en Brave.
2. <b>Start de companion.</b> Download de kleine companion-app via [yadagent.com](https://yadagent.com/yad-nl) en start hem één keer, of voer `npx yadagent pair` uit. Daarna verbindt hij zichzelf. Voorlopig alleen voor Windows, zie Goed om te weten.
3. <b>Typ een taak.</b> Open het zijpaneel, zeg wat je wilt en kijk hoe hij werkt.

## Bewijs, geen beloftes

We hebben Yad op 29 augustus 2026 gemeten tegen browser-use, op dezelfde 12 taken, met gratis modellen en één run per opstelling.

| | Yad | browser-use |
|---|---|---|
| Helemaal goed | 11 van 12 | 12 van 12 volgens onze trefwoordscore, maar één antwoord was fout |
| Gemiddeld aantal stappen per taak | 1,5 | 3,25 |
| Gemiddelde tijd per taak | 10,9 s | 21,9 s |

Bij de ene taak waar het antwoord als sterretjes in beeld getekend stond, zei Yad dat hij het niet uit de paginatekst kon bevestigen, in plaats van te gokken. browser-use gaf met vertrouwen een antwoord en dat was fout. Dit is een kleine steekproef die we zelf hebben beoordeeld. Lees dus de kanttekeningen onder [Benchmark](README.md#benchmark) in de Engelse README voordat je een getal citeert. Elke run staat in [docs/benchmark](docs/benchmark), ook de runs die aan onze kant misgingen.

We hebben ook onze eigen code aangevallen. Onze eigen hercontrole in september 2026, waarbij we als aanvaller naar onze code keken, vond 23 bevestigde problemen. De vijf kritieke en hoge zijn eerst opgelost en de rest volgde. Dat was onze eigen controle, geen onafhankelijke audit.

### Geloof ons niet op ons woord

| Wat je kunt nagaan | Waar |
|---|---|
| De code | Deze repository, MIT-licentie |
| De releases | `yadagent` wordt vanuit CI gepubliceerd met npm-provenance, zie het [pakket](https://www.npmjs.com/package/yadagent) |
| Het beveiligingsproces | [SECURITY.md](SECURITY.md), plus updates van afhankelijkheden, codescanning en een SBOM in CI |
| De licenties van wat we gebruiken | [LICENSES.md](LICENSES.md), bij elke push gecontroleerd |
| De benchmark | Taakbestanden in `data/`, het scorescript in `scripts/` en de ruwe uitslagen in [docs/benchmark](docs/benchmark) |

## Goed om te weten

- De companion draait voorlopig alleen op Windows. macOS en Linux zijn openstaande taken, zie [CONTRIBUTING.md](CONTRIBUTING.md). `npx yadagent serve` draait op elk systeem in zelfstandige modus, met een headless browser en je eigen Ollama.
- Chrome en Brave werken nu. Edge: op 26 augustus 2026 ingediend bij Edge Add-ons. Firefox en Safari zijn niet gebouwd.
- Het model dat jij kiest ziet de pagina-inhoud die een taak nodig heeft. Met een lokale Ollama blijft alles op je eigen machine.
- Windows kan waarschuwen dat de companion-installer niet vaak is gedownload. Het is een klein open-source programma zonder betaald ondertekeningscertificaat. Lees gerust eerst de broncode.
- Yad is jong: versie 0.1.x, één beheerder en een kleine benchmark. Dat zeggen we liever dan het te verbergen.

## Hoe het in elkaar zit

Yad ("de hand" in het Arabisch) is een dunne Chrome-extensie (de Hand) die wordt aangestuurd door een lokaal draaiend brein (de Companion). Hij werkt binnen je echte, ingelogde browsersessie, leert een taak één keer en herhaalt hem daarna voorspelbaar tegen bijna nul kosten.

Yad bestaat bewust uit twee losse installaties. Deel A, de extensie, via de [Chrome Web Store](https://chromewebstore.google.com/detail/dacfhekkemkiikecbjffmbdcohddodea). Deel B, de companion, als npm-pakket: `npx yadagent pair` (native messaging, koppelt aan deel A en je echte ingelogde browser) of `npx yadagent serve` (zelfstandig, zonder extensie, met headless Chromium en je eigen Ollama). Zie [packages/companion/npm-package](packages/companion/npm-package) of het [pakket op npm](https://www.npmjs.com/package/yadagent).

De technische documentatie staat in de Engelse README: de benchmark in detail, de architectuur en hoe je zelf bouwt. Zie [README.md](README.md).

## Links

- Website in het Nederlands: [yadagent.com](https://yadagent.com/yad-nl)
- Chrome Web Store: [installeer Yad](https://chromewebstore.google.com/detail/dacfhekkemkiikecbjffmbdcohddodea)
- npm: [yadagent](https://www.npmjs.com/package/yadagent) en [yad-agent-mcp](https://www.npmjs.com/package/yad-agent-mcp)
- Beveiliging uitgelegd: [yadagent.com/yad-security-nl](https://yadagent.com/yad-security-nl)
- Privacy: [yadagent.com/yad-privacy-nl](https://yadagent.com/yad-privacy-nl)
- Gedateerd bouwlogboek (Engels): [docs/MIJLPALEN.md](docs/MIJLPALEN.md)

## Gebruik je Yad?

Ik wil heel graag weten of Yad nuttig voor je is. Een ster of een review in de Chrome Web Store laat me dat zien en vertelt me waar ik de volgende ronde werk in stop. Ging er iets mis, dan is dat nog nuttiger dan een ster. Open een issue met wat er gebeurde.

<p align="center">Gebouwd door <a href="https://github.com/holistis">Abdellah Ouadoudi</a></p>
