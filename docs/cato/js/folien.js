/* Inhalt der Präsentation. Koordinaten in Folien-Pixeln (1280 x 720), wie im PowerPoint-Original.
   Hier Texte ändern und Sprechnotizen ("notiz") eintragen. */
(function () {
  'use strict';
  const C = (window.CATO = window.CATO || {});

  const px = (x, y, w, h) => 'left:' + x + 'px;top:' + y + 'px;width:' + w + 'px;height:' + h + 'px';

  /* Textzeilen des Startbilds: x = linker Rand, jede Zeile = [Mitte-y, Zielbreite, Text] */
  const T = (cls, x, size, zeilen) => zeilen.map(([y, w, text]) =>
    '<div class="z ' + cls + '" data-w="' + w + '" style="left:' + x + 'px;top:' + (y - size) + 'px;font-size:' + size +
    'px;line-height:' + 2 * size + 'px">' + text + '</div>').join('');

  /* Aufbau des Startbilds (Folie 1) */
  const startbild =
    T('kopf cato', 161, 133, [[366, 276, 'Cato']]) +
    '<div class="box weiss" style="' + px(161, 479, 101, 3) + '"></div>' +
    T('text', 161, 24, [[534, 289, 'Von Leander, Josef und Luca']]) +
    '<div class="gruppe"><div class="box schwarz" style="' + px(661, 103, 942, 563) + '"></div>' +
    '<img class="bueste" src="media/bueste.png" alt="Marmorbüste" style="' + px(477, 107, 408, 612) + '"></div>';

  /* Bildszenen ab Folie 2.
     bild(nr, lage): media/szenen/NN.webp, lage = sichtbarer Ausschnitt von oben (0) bis unten (100 %).
     text(ort, inhalt): ort = 'lu' links unten, 'ru' rechts unten, 'lo' links oben, 'ro' rechts oben.
     klick(k, inhalt): erscheint beim k-ten Klick. */
  const bild = (nr, lage, cls) => '<div class="szene"><img class="' + (cls || '') + '" src="media/szenen/' + String(nr).padStart(2, '0') +
    '.webp" alt="" style="object-position:50% ' + lage + '%"></div>';
  const text = (ort, inhalt, w) => '<div class="text ' + ort + '"' + (w ? ' style="width:' + w + 'px"' : '') + '>' + inhalt + '</div>';
  const klick = (k, inhalt, bis) => '<div class="bau" data-k="' + k + '"' + (bis != null ? ' data-bis="' + bis + '"' : '') + '>' + inhalt + '</div>';
  const akt = (z) => '<p class="akt">Akt ' + z + '</p>';
  const h = (t) => '<h1>' + t + '</h1>';
  const p = (t, cls) => '<p' + (cls ? ' class="' + cls + '"' : '') + '>' + t + '</p>';
  const schatten = (ort) => '<div class="schatten ' + ort + '"></div>';

  C.folien = [
    { titel: 'Cato', uebergang: 'keiner', klicks: 0, notiz: `(0:36)
Es gibt Menschen, deren Leben sich nicht in Jahreszahlen erzählen lässt. Cato ist einer von ihnen. Deshalb bekommt ihr heute keine Aufzählung von Fakten, sondern eine Geschichte, erzählt als Comic. Denn er war ein Außenseiter in seiner eigenen Gesellschaft, und man versteht ihn nur, wenn man sich in seine Lage hineinversetzt. Sein Name: Marcus Porcius Cato. Auch bekannt als Cato der Jüngere.`,
      html: startbild },

    { titel: 'Utica', uebergang: 'aufloesen', klicks: 1, dunkel: true, notiz: `(1:58)
Die Folie ist zuerst schwarz.
▶ KLICK: Bild

Stellt euch eine Stadt in Nordafrika vor, im heutigen Tunesien. Sie heißt Utica, und wir schreiben das Jahr 46 vor Christus. In dieser Stadt sitzt ein Mann, der weiß, dass seine Welt gerade zusammengebrochen ist. Und der Mann, der das verursacht hat, bietet ihm trotzdem etwas an: Gnade. Er könnte weiterleben, er müsste es nur annehmen. Doch er lehnt ab.

– PAUSE –

Damit ihr versteht, warum das so ungewöhnlich ist, muss ich kurz erklären, was in dieser Zeit passiert ist. Rom war damals keine Monarchie, sondern eine Republik. Es gab keinen König, stattdessen teilten sich mehrere Institutionen die Macht, vor allem der Senat, also die Versammlung der einflussreichsten Männer Roms. Der Mann, der diese Ordnung bedrohte, hieß Gaius Julius Caesar. Er war ein erfolgreicher Feldherr und kämpfte mit seinen Legionen in einem Bürgerkrieg um die Alleinherrschaft. Seine Gegner nannten sich die Republikaner. Mit der amerikanischen Partei hat das nichts zu tun, gemeint sind schlicht die Anhänger der Republik. Sie wurden in Nordafrika bei einer Stadt namens Thapsus endgültig geschlagen. Damit war der Krieg praktisch entschieden, und Caesar hatte gewonnen. Und mitten in diesem Zusammenbruch steht Cato. Er hätte sich begnadigen lassen und weiterleben können, aber er entscheidet sich anders.

– PAUSE –

Schon das zeigt, was für ein Mensch das war: einer, der lieber starb, als sich von seinem größten Gegner begnadigen zu lassen. Von diesem Mann will ich euch heute erzählen, von seinem Leben und davon, wie er sich bis zum Ende treu geblieben ist. Dafür fangen wir ganz vorne an.`,
      html: klick(1, bild(2, 0) + schatten('r') + text('ro mitte', akt('I') + h('Utica') + p('46 v. Chr., Nordafrika'), 430)) },

    { titel: 'Cato der Jüngere', notiz: `(0:44)
Marcus Porcius Cato wurde 95 vor Christus geboren und starb 46 vor Christus in Utica, deshalb nennt man ihn auch „Uticensis“, den Mann aus Utica. Er stammte aus einer angesehenen Familie, sein Urgroßvater war Cato der Ältere, ebenfalls für seine strenge Moral bekannt. Deshalb sagt man „Cato der Jüngere“. Er wurde Politiker und einer der entschiedensten Verteidiger der Republik. Er war überzeugt, dass diese Ordnung geschützt werden muss, weil sie verhindert, dass ein Einzelner die ganze Macht an sich reißt. Genau daraus entstand sein Konflikt mit Caesar. Aber seine Überzeugungen reichen bis in seine Kindheit zurück.`,
      html: bild(3, 25) + schatten('u') + text('lu', akt('I') + h('Cato der Jüngere') + p('95 – 46 v. Chr., genannt „Uticensis“') + p('Verteidiger der Republik'), 620) },

    { titel: 'Kindheit', notiz: `(0:51)
Cato verlor früh seine Eltern und wuchs bei seinem Onkel auf. Aus dieser Zeit erzählt der griechische Schriftsteller Plutarch, der etwa 150 Jahre nach Catos Tod lebte, eine berühmte Geschichte. Cato war ungefähr 14, als der Diktator Sulla in Rom seine politischen Gegner hinrichten ließ. Der Junge fragte seinen Erzieher, warum niemand Sulla einfach töte. Der Erzieher antwortete, die Menschen hätten zu viel Angst vor ihm. Da verlangte Cato ein Schwert, um es selbst zu tun.

– PAUSE –

Ob das wirklich so war, wissen wir nicht. Aber es zeigt, wie Cato schon in der Antike gesehen wurde: als jemand, der sich mit der Macht der Mächtigen nicht abfinden wollte.`,
      html: bild(4, 10) + schatten('u') + text('ru', akt('II') + h('Kindheit') + p('Mit etwa 14 will er den Diktator Sulla töten.') + p('Überliefert von Plutarch', 'klein'), 470) },

    { titel: 'Stoiker', notiz: `(0:41)
Eine zweite Prägung war die Philosophie der Stoa, die aus Griechenland stammt. Die Stoiker vertraten die Auffassung, dass das höchste Gut die Tugend ist, also anständig und vernünftig zu handeln. Reichtum, Ansehen oder Gesundheit sollten darüber nicht entscheiden. Cato lebte das konsequent: einfache Kleidung, kein Luxus, manchmal ging er sogar barfuß durch Rom. Für einen Mann der Oberschicht war das ungeheuerlich.

– PAUSE –

Das war auch eine politische Aussage. Während andere ihren Reichtum zur Schau stellten, wollte Cato zeigen, dass ein Politiker vor allem unabhängig sein muss.`,
      html: bild(5, 0, 'fahrt') + schatten('u') + text('lu', akt('II') + h('Stoiker') + p('Tugend ist das höchste Gut.') + p('Einfache Kleidung, kein Luxus'), 320) },

    { titel: 'Unbestechlich', notiz: `(0:43)
Zu dieser Unabhängigkeit gehörte, dass Cato unbestechlich war. Als Quästor, also als Finanzbeamter, der für die Staatsgelder verantwortlich war, ging er hart gegen Betrug und Unregelmäßigkeiten vor. Das klingt selbstverständlich, war es im Rom dieser Zeit aber nicht, denn Korruption gehörte zum politischen Alltag. Beliebt hat er sich damit nicht gemacht, aber das schien ihn wenig zu stören. Er wollte nicht nach der Zustimmung anderer handeln, sondern nach seinen Grundsätzen.

– PAUSE –

Und damit sind wir bei dem Mann, der diese Grundsätze auf die härteste Probe stellen sollte: Julius Caesar.`,
      html: bild(6, 5) + schatten('u') + text('lu', akt('II') + h('Unbestechlich') + p('Als Quästor geht er hart gegen Betrug vor.'), 600) },

    { titel: 'Cato gegen Caesar', notiz: `(0:57)
Cato und Caesar waren in fast jeder Hinsicht Gegensätze. Cato verteidigte den Senat und die traditionellen Institutionen der Republik. Caesar dagegen war beim einfachen Volk beliebt, hatte seine Legionen hinter sich und baute seine Macht Schritt für Schritt aus. Für Cato war das keine Privatfehde. Er befürchtete, dass sich die Macht Roms am Ende in der Hand eines einzigen Mannes sammeln würde.

– PAUSE –

Schon 63 vor Christus standen sich die beiden im Senat gegenüber. Ein Adliger namens Catilina war mit einem Umsturzversuch gescheitert, und der Senat musste entscheiden, was mit den festgenommenen Verschwörern geschehen sollte. Cato forderte die Todesstrafe, Caesar war dagegen. Cato setzte sich durch. Doch schon hier zeigte sich, wie unterschiedlich die beiden darüber dachten, was ein Staat darf.`,
      html: bild(7, 10) + schatten('u') + text('lu', akt('III') + h('Cato') + p('Senat und Republik', 'spaet'), 520) +
        text('ru', h('Caesar') + p('Volk und Legionen', 'spaet'), 520) },

    { titel: 'Dauerrede im Senat', notiz: `(1:07)
Wir springen ins Jahr 60 vor Christus. Caesar wollte im Senat einen wichtigen Beschluss durchsetzen. Es gab aber ein Problem: Der Senat musste vor Sonnenuntergang fertig sein, danach konnte nicht mehr abgestimmt werden. Cato erkannte seine Chance. Er stand auf, begann zu reden und hörte einfach nicht mehr auf.

– PAUSE –

Er sprach, bis die Sonne unterging, und der Senat kam nicht mehr zur Abstimmung. So eine Verzögerung durch endlose Reden nennt man heute Filibuster. Cato brauchte dafür weder Armee noch Geld, nur das Recht zu sprechen.

– PAUSE –

Für Caesar hatte das Folgen. Er musste auf seinen Triumphzug verzichten, also den feierlichen Einzug, mit dem siegreiche Feldherren gefeiert wurden, um stattdessen für das Konsulat zu kandidieren, das höchste Amt der Republik. Ein einzelner Senator hatte einen der mächtigsten Männer Roms ausgebremst. Aber solche Widerstände würde Caesar nicht dauerhaft hinnehmen.`,
      html: bild(8, 30) + schatten('u') + text('lu', akt('III') + h('Dauerrede im Senat') + p('60 v. Chr.: Er redet bis zum Sonnenuntergang.'), 660) },

    { titel: 'Verhaftung', notiz: `(0:44)
Ein Jahr später war Caesar selbst Konsul. Er wollte ein Ackergesetz durchsetzen, das Land an bestimmte Bürger verteilte, und Cato stellte sich dagegen. Diesmal verlor Caesar die Geduld und ließ ihn ins Gefängnis bringen. Die Empörung war aber so groß, dass er ihn bald wieder freilassen musste.

– PAUSE –

Das zeigt, wie angespannt die Lage war. Es ging längst nicht mehr um einzelne Gesetze, sondern darum, wie viel Macht ein einzelner Politiker haben darf. Cato blieb bei seiner Haltung. Doch bald sollte ein Bürgerkrieg beginnen, der das Ende der Republik einleiten würde.`,
      html: bild(9, 35) + schatten('u') + text('lu', akt('III') + h('Verhaftung') + p('59 v. Chr.: Caesar lässt ihn ins Gefängnis bringen.'), 700) },

    { titel: 'Bürgerkrieg', notiz: `(0:47)
49 vor Christus überschritt Caesar mit seinen Truppen den Rubikon, einen kleinen Fluss an der Grenze zu Italien. Ein Feldherr durfte diese Grenze nicht mit einem Heer überqueren, wenn er auf Rom zumarschierte. Caesar tat es trotzdem und forderte die bestehende Ordnung damit offen heraus. Der Bürgerkrieg begann. Cato stellte sich auf die Seite von Pompeius, Caesars wichtigstem Gegner. 48 vor Christus kam es bei Pharsalos in Griechenland zur entscheidenden Schlacht, und Caesar besiegte Pompeius.

– PAUSE –

Doch der Widerstand war noch nicht zu Ende. Ein Teil der Republikaner sammelte sich in Nordafrika neu, und auch Cato zog dorthin.`,
      html: bild(10, 5) + schatten('r') + text('ro', akt('IV') + h('Bürgerkrieg') +
        p('<b>49 v. Chr.</b> Caesar überschreitet den Rubikon') + p('<b>48 v. Chr.</b> Sieg über Pompeius'), 470) },

    { titel: 'Nordafrika', notiz: `(0:40)
In Afrika übernahm Cato Verantwortung für die Truppen und lebte vor, was er predigte. Überliefert ist, dass er die Strapazen mit seinen Soldaten teilte und sie zu Fuß durch die Wüste führte. Das passt zur Stoa: Wer führt, muss bereit sein, dieselben Belastungen zu ertragen wie die, die ihm folgen.

– PAUSE –

Aber die Lage wurde immer aussichtsloser. 46 vor Christus kam es zur Schlacht bei Thapsus, und die republikanischen Truppen wurden geschlagen. Der Widerstand war praktisch zusammengebrochen, und Cato stand vor einer letzten Entscheidung.`,
      html: bild(11, 50) + schatten('u') + text('ru', akt('IV') + h('Nordafrika') + p('Zu Fuß durch die Wüste') + p('<b>46 v. Chr.</b> Niederlage bei Thapsus'), 520) },

    { titel: 'Evakuierung', notiz: `(0:37)
Cato war inzwischen in Utica und hatte dort das Kommando über die Stadt. Nach der Niederlage bei Thapsus war klar, dass Caesar bald auch diese Region kontrollieren würde. Cato dachte dabei nicht an sich, sondern an seine Anhänger und Soldaten. Er organisierte Schiffe, mit denen sie fliehen konnten. Für sich selbst plante er keine Flucht. Er blieb in Utica.

– PAUSE –

Warum? Weil er wusste, dass Caesar ihn begnadigen würde. Und genau das war für Cato das Problem.`,
      html: bild(12, 50) + schatten('u') + text('lu', akt('IV') + h('Evakuierung') + p('Er beschafft Schiffe für die Flucht. Er selbst bleibt.'), 660) },

    { titel: 'Tod in Utica und Nachleben', klicks: 4, notiz: `(2:03) · Rückblende zum Anfang, Utica · 4 weitere Klicks
Damit sind wir wieder am Anfang unserer Geschichte. Cato ist in Utica, Caesar hat gesiegt, und die Republik, die Cato verteidigt hat, existiert praktisch nicht mehr. Eine Begnadigung hätte für ihn eine politische Bedeutung gehabt. Er hätte akzeptieren müssen, dass Caesar über sein Schicksal entscheidet und dass der Sieger dem Verlierer das Leben schenken darf. Diese Abhängigkeit wollte Cato nicht akzeptieren. Er nahm sich mit einem Schwert das Leben.

▶ KLICK: Satz
– STILLE, 5 Sekunden –

Auf der Folie steht der Satz: „Nur Tyrannen haben Gnade auszuüben.“ Das ist kein gesichertes Zitat von Cato, sondern gibt sinngemäß wieder, wie die Überlieferung seine Entscheidung deutet.

– PAUSE –

▶ KLICK: Dante
Mit seinem Tod war Catos Wirkung aber nicht zu Ende. Im Mittelalter stellte ihn der italienische Dichter Dante in der „Göttlichen Komödie“ als Wächter am Läuterungsberg dar, einem Ort zwischen Hölle und Himmel. Das ist bemerkenswert, denn Cato war Heide und hatte sich selbst getötet. Dante machte ihn trotzdem zu einem Symbol der Freiheit.

▶ KLICK: USA
Jahrhunderte später wurde Cato auch in den amerikanischen Kolonien zum Vorbild. Ein Theaterstück des englischen Schriftstellers Joseph Addison über ihn war dort sehr beliebt, und George Washington ließ es 1778 im Winterlager Valley Forge für seine Soldaten aufführen.

– PAUSE –

Cato konnte Caesar nicht aufhalten, und die Republik wurde nicht gerettet. Trotzdem blieb er über Jahrhunderte eine Symbolfigur für alle, die sich gegen Alleinherrschaft und Machtmissbrauch gestellt haben.

– PAUSE –

▶ KLICK: Schlussfrage
Seine Geschichte stellt uns bis heute eine Frage: Wann ist ein Kompromiss klug, und ab wann verrät man damit sich selbst?

(Kurz warten.)

Vielen Dank für eure Aufmerksamkeit.`,
      html: bild(13, 50) + schatten('u') + text('lu', akt('IV') + h('Tod in Utica') +
          klick(1, p('„Nur Tyrannen haben Gnade auszuüben.“', 'zitat') + p('Er lehnt Caesars Begnadigung ab.') + p('Kein gesichertes Zitat, sinngemäß nach der Überlieferung', 'klein')), 820) +
        klick(2, bild(14, 50) + schatten('r') + text('ro', akt('V') + h('Dante') + p('Cato als Wächter am Läuterungsberg'), 470)) +
        klick(3, bild(15, 50) + schatten('u') + text('lu', akt('V') + h('USA') + p('1778: Washington lässt das Drama „Cato“ aufführen.'), 760)) +
        klick(4, bild(16, 50) + '<div class="frageblock">' + akt('V') + p('Wann ist ein Kompromiss klug –<br>und ab wann verrät man sich selbst?', 'schlussfrage') + '</div>') },
  ];

  /* Alle Klick-Zustände der Reihe nach: { f: Folie, k: Aufbauschritt } */
  C.zustaende = [];
  C.folien.forEach((folie, f) => { for (let k = 0; k <= (folie.klicks || 0); k++) C.zustaende.push({ f, k }); });

  C.name = (z) => {
    const folie = C.folien[z.f];
    return 'Folie ' + (z.f + 1) + (folie.klicks ? ' (' + z.k + '/' + folie.klicks + ')' : '') + ': ' + folie.titel;
  };
})();
