# Ekorrit AB – roadmap

## Byt lösenord i admin
- [x] Lägg till dialog för nuvarande och nytt lösenord på dator och mobil
- [x] Använd befintlig Supabase-inloggning och visa tydliga fel utan att lämna pågående redigering
- [x] Testa lösenordsregler och kontrollera att sidan bygger

## Dra-och-släpp i admin
- [x] Sortera medarbetare, dokument, tjänster och frågor & svar med draghandtag
- [x] Spara ordningen till befintlig Supabase eller demoläget och uppdatera sajten
- [x] Behåll inkorgen i datumordning
- [x] Stöd mus, pekskärm och tangentbord

## Manuell ordning för Aktuellt
- [x] Aktivera dra-och-släpp och samma ordning i admin, Aktuellt och startsidan
- [x] Förbered SQL-uppgradering för den befintliga databasen
- [x] Testa sorteringen och kontrollera att sidan bygger
- [ ] Kör SQL-uppgraderingen i befintlig databas (väntar på Fredrik; ingen direkt databasåtkomst)

## Dokumentuppladdning
- [x] Ladda upp dokument från admin till den befintliga Supabase-bucketen
- [x] Spara den publika filadressen och öppna uppladdade dokument från Dokument-sidan

## Hero och sidhuvud
- [x] Bredda sidhuvudet och herons certifieringsrad på större skärmar
- [x] Flytta herotexten åt vänster och koncentrera bildtoningen bakom texten
- [x] Behåll övriga sidsektioners bredd
- [x] Ladda upp startsidans herobild som orörd originalfil utan beskärning eller komprimering

## Certifieringar
- [x] Lägg till valfri logga per certifiering i Företagsuppgifter
- [x] Låt certifieringarna dela rad när de får plats och radbrytas på mindre skärmar

## Lokala landningssidor
- [x] Skapa separata sidor för Strömsund och Östersund med lokala texter och kontaktvägar
- [x] Ge varje sida unik metadata och länka från sidfoten
- [x] Kontrollera sidor och kontaktlänkar på mobil och dator

## Förenklad navigering
- [x] Samla sidhuvudets länkar med dropdownmenyer och utfällbara grupper på mobil
- [x] Kontrollera menyval, sidbyten och mobilutseende

## Kundcasebilder
- [x] Generera och visa branschanpassade bilder för de tre exempelcasen
- [x] Kontrollera bilder på översikten och caseundersidorna
- [x] Visa casebilderna i startsidans referenssektion med bransch- och ortstagg


## Innehållsanpassning
- [x] Uppdatera kärnbudskap och metadata
- [x] Anpassa tjänster, om oss och gemensamma uppmaningar
- [x] Rätta kontorsbeskrivningar och geografisk räckvidd
- [x] Anpassa FAQ, nyheter och kundreferenser
- [x] Verifiera alla publika sidor och responsiva vyer

## Aktuellt – felsökning av nya artiklar
- [x] Förifyll svenskt publiceringsdatum och standardbild
- [x] Skapa unika länknamn automatiskt från rubriken
- [x] Visa tydliga fältfel före sparning
- [x] Testa reglerna och kontrollera publiceringsflödet i demoläge

## Adminpanel + förberedd Supabase-koppling
- [x] Tillbaka, kategoriöversikt och bekräftelse vid osparade ändringar
- [x] Bekräftelsefråga innan poster och textavsnitt raderas i adminpanelen
- [x] Dubbelmode för publika sidor (Supabase om kopplat, annars demoläge)
- [x] Adminpanel: auth, sektioner, tabell- och JSON-redigering, bilduppladdning
- [x] Fixa formulärs-/layoutbuggar (tomRad, AdminShell, gömma sajmensy på /admin)
- [x] supabase/setup.sql (tabeller, RLS, grants, roller, bucket media, seed)
- [x] supabase/GUIDE.md + .env.example (steg-för-steg för användarens eget projekt)
- [x] Ersätt kodredigering för Sidtexter och Företagsuppgifter med lättanvända formulär
- [x] Verifiera formulärens sparning, mobilvy och admininloggning
- [x] Skapa publik medarbetarsida med porträtt, roller och presentationer
- [x] Lägg till enkel medarbetarredigering i adminpanelen och Supabase-scriptet
- [x] Förhandsgranskning före publicering: delad vy, enhetsväxling, utkast i sessionStorage
- [x] Eget Supabase-projekt och publika nycklar är kopplade av användaren
- [x] Riktig admininloggning med Supabase Auth + user_roles är obligatorisk och demoåtkomsten borttagen
- [ ] Kör supabase/admin-info.sql för att ge info@ekorrit.se adminrollen (väntar på Fredrik; ingen skrivåtkomst till databasen)

## Fler bilder på sidorna
- [x] Extra avsnitt med text och bild samt fotogalleri på Om oss
- [ ] Samma verktyg på övriga sidor (väntar på att Fredrik testat Om oss)
- [x] Dra-och-släpp för att byta plats på boxar i sidtexter och företagsuppgifter

## Klickbara länkar i texter
- [x] Webbadresser och [Länktext](adress) blir klickbara i Aktuellt, Om oss, Frågor & svar, Tjänster, Medarbetare och Kundreferenser
- [x] Hjälprad om länkar under textrutorna i admin

## Delningsbild
- [x] Anpassa aktuell teamfoto till 1200 × 630 utan att ändra startsidans bild
- [x] Lägg till standardbild på publika sidor och behåll befintliga kundcasebilder
- [x] Använd ekorrit.se i sidornas delningsadresser
- [x] Kontrollera sidornas delningsuppgifter och att ändringarna bygger
