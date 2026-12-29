# Sendō

App gratuita per la palestra: stima il recupero muscolo per muscolo, consiglia la seduta di oggi e registra scheda, serie e progressi. I dati restano sul telefono di chi la usa.

- `app/`: versione alpha, per chi la sta provando
- `prova/`: anteprima delle modifiche, prima che arrivino agli altri
- `src/`: i sorgenti. `app/` e `prova/` si costruiscono da qui e non si modificano a mano

## Sorgenti

- `src/pagina.html`: struttura e stili della pagina
- `src/js/`: il codice, un file per argomento. Si uniscono in ordine di nome dentro un solo blocco, quindi funzioni e costanti sono comuni a tutti i file
- `src/risorse/`: caratteri, icone, immagini del combattimento, privacy, funzionamento senza internet
- `src/build.py`: unisce tutto in un unico `index.html`

| File | Contenuto |
|---|---|
| `01-recupero` | calcolo del recupero di ogni muscolo, indolenzimento, fatica generale |
| `02-base` | utilità, stato iniziale, scheda di partenza vuota |
| `03-catalogo` | esercizi e ricerca |
| `04-cicli-cardio` | durata del ciclo, cardio |
| `05-profili` | salvataggi, profili, controllo del giorno |
| `06-oggi` | consiglio della seduta e schermata Oggi |
| `07-sfondi` | scenari del lottatore |
| `08-statistiche` | Forza, Resistenza, Massa, Disciplina, Recupero, obiettivi |
| `09-lottatore-disegni` | dati dei disegni del lottatore |
| `10-lottatore` | disegno e sezione del lottatore |
| `11-arena` | regole degli incontri a turni, avversari |
| `12-storia` | capitolo 1, allenamento con G |
| `13-incontro` | schermata degli incontri a turni |
| `14-home` | punteggio e tabellone della schermata iniziale |
| `15-gesti-regole` | regole del combattimento a gesti |
| `16-segni` | riconoscimento dei segni tracciati col dito |
| `17-gesti-tempi` | immagini e tempi delle mosse |
| `18-banco` | banco di prova: riquadro dei segni, calcio girato, diretto destro |
| `19-gesti-schermo` | combattimento a gesti: scena, combo, ultimate, comandi |
| `20-gioco` | suoni, record, medaglie, esperienza e livelli |
| `21-seduta` | seduta dal vivo, K.O., progressione |
| `22-timer` | recupero tra le serie e sveglia |
| `23-scheda` | salvataggio della seduta, modifica della scheda |
| `24-analisi` | analisi delle tendenze |
| `25-dati` | backup, ripristino, installazione, aggiornamenti |
| `26-storico` | sedute registrate, settimana per settimana |
| `27-avvio` | navigazione, tocchi, tasto indietro, avvio |

## Costruire

```
python3 src/build.py prova 2026.12.28.5
python3 src/build.py prova 2026.12.28.5 --in /tmp/sendo-prova
```

Serve solo Python 3. Con `--in` scrive in un'altra cartella, per provare senza toccare il sito.

## Regole

- Ogni modifica si fa in `src/` e si pubblica insieme alla cartella costruita.
- Le novità passano prima da `prova/`; `app/` si aggiorna solo dopo l'approvazione dell'autore.
- Il repository è pubblico: niente schede personali, dati o chiavi. Lo script si ferma se la scheda di partenza non è vuota.
