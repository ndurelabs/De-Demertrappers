# De Demertrappers – Android-app

Deze versie werkt zelfstandig op **één smartphone**. De gegevens worden lokaal op het toestel bewaard; er is geen Google Sheets-, Apps Script- of accountverbinding nodig.

## Wat zit erin?
- Ritten registreren, wijzigen en verwijderen
- Aanwezige ploegleden per rit aanduiden
- Twee aparte klassementen: kilometers en aantal ritten
- Ploegleden toevoegen, hernoemen en (de)activeren
- Jaaroverzicht
- Excel-back-up met tabbladen `Ploegleden`, `Alle ritten`, `Klassement kilometers` en `Klassement ritten`

## APK bouwen via GitHub
1. Maak op GitHub een nieuw, leeg repository aan, bijvoorbeeld `demertrappers-app`.
2. Upload de volledige inhoud van deze map naar de hoofdmap van het repository (niet de map er nog eens als submap in plaatsen).
3. Open in GitHub het tabblad **Actions**. De workflow `Android APK bouwen` start automatisch na upload.
4. Wanneer de workflow groen is: open de run, scroll naar **Artifacts** en download `demertrappers-debug-apk`.
5. Pak het ZIP-bestand uit. Installeer `app-debug.apk` op de Android-smartphone. Android kan vragen om installatie vanuit deze bron toe te staan.

## Belangrijke opmerkingen
- De workflow maakt een debug-APK om op de eigen smartphone te installeren. Voor publicatie in Google Play is een aparte ondertekende release-build nodig.
- Bewaar regelmatig de Excel-back-up buiten de telefoon (bijvoorbeeld op een computer of USB-stick). De app bewaart gegevens lokaal; bij verlies of defect van de telefoon kan de data anders verloren gaan.
- De app start met een lege ledenlijst. Voeg de ploegleden toe via **Ploegleden**. Bestaande Google Sheets-gegevens worden niet automatisch overgezet; die kunnen later via een aparte importstap worden ingelezen.
