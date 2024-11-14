# #1 - Vraag, met een juist SQL-statement, een lijst aan bij de hoofddetective met alle namen van alle personen in het gebouw.
SELECT * FROM personen;

# #2 - Vraag, met een juist SQL-statement, een lijst aan waar je alleen Sara in de tabel personen ziet (tip: gebruik een WHERE)
SELECT * FROM personen WHERE naam LIKE "%sara%";

# #3 - Vraag, met een juist SQL-statement, een lijst aan met alle personen en hun functie (tip: gebruik een JOIN)
SELECT personen.id, personen.naam, functies.omschrijving
FROM personen 
INNER JOIN functies ON personen.functie_id=functies.id

# #4 - Vraag, met een juist SQL-statement, een lijst aan met alle studenten
SELECT personen.id, personen.naam, functies.omschrijving
FROM personen 
INNER JOIN functies ON personen.functie_id=functies.id
WHERE functies.omschrijving = "Student";

# #5 - Vraag, met een juist SQL-statement, een lijst aan met alle studenten met hun tasinhoud (tip: gebruik twee JOINs)
SELECT personen.id, personen.naam, functies.omschrijving, tasinhoud.omschrijving
FROM personen 
INNER JOIN functies ON personen.functie_id=functies.id
INNER JOIN tasinhoud on personen.id=tasinhoud.id
WHERE functies.omschrijving = "Student";

# #6 - Vraag, met een juist SQL-statement, bij de hoofddetective aan in welke ruimte en hoe laat Sara is gezien.
SELECT personen.id, personen.naam, functies.omschrijving, beveiligingslogboek.tijdstip_begin, locaties.omschrijving
FROM personen 
INNER JOIN functies ON personen.functie_id=functies.id
INNER JOIN beveiligingslogboek ON personen.id=beveiligingslogboek.id
INNER JOIN locaties on personen.id=locaties.id
WHERE personen.naam = "Sara Bogaerts";

# #7 - Vraag, met een juist SQL-statement, een lijst aan met iedereen die zich op dezelfde locatie als Sara bevond op het tijdstip van haar dood
SELECT personen.id, personen.naam, functies.omschrijving, beveiligingslogboek.tijdstip_begin, locaties.omschrijving
FROM personen 
INNER JOIN functies ON personen.functie_id=functies.id
INNER JOIN beveiligingslogboek ON personen.id=beveiligingslogboek.id
INNER JOIN locaties on personen.id=locaties.id
WHERE beveiligingslogboek.tijdstip_begin >= "2024-01-01 14:00:00" AND functies.omschrijving = "Student"

# #8 -= 
