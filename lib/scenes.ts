export const stages = ["First steps", "Everyday", "Going further"] as const;
type Line = [english: string, german: string, chinese: string];
type Scene = {
  id: string;
  art: "food" | "travel" | "culture" | "work" | "everyday" | "ideas";
  title: string;
  goal: string;
  twist: string;
  tip: { german: string; chinese: string };
  turns: [Line, Line][];
};

export const scenes: Scene[] = [
  {
    id: "coffee", art: "food", title: "At the café", goal: "Order a drink, add a snack and ask for the bill.",
    twist: "Order something other than coffee and ask what it costs.",
    tip: { german: "Ich hätte gern means “I’d like”. Follow it with what you want. Der Kaffee becomes einen Kaffee here.", chinese: "Wǒ xiǎng yào means “I’d like”. Use bēi for a cup and kuài for a piece." },
    turns: [
      [["What would you like to drink?", "Was möchten Sie trinken?", "Nín xiǎng hē shénme?"], ["I’d like a coffee.", "Ich hätte gern einen Kaffee.", "Wǒ xiǎng yào yì bēi kāfēi."]],
      [["Anything else?", "Sonst noch etwas?", "Hái yào bié de ma?"], ["A piece of cake, please.", "Ein Stück Kuchen, bitte.", "Qǐng gěi wǒ yí kuài dàngāo."]],
      [["How was it?", "Wie war es?", "Wèidào zěnmeyàng?"], ["Very good! The bill, please.", "Sehr gut! Die Rechnung, bitte.", "Hěn hǎo! Qǐng jiézhàng."]]
    ]
  },
  {
    id: "train", art: "travel", title: "Catch a train", goal: "Buy a ticket and find your train.",
    twist: "Buy tickets for two people going to a different city.",
    tip: { german: "Use nach before most city names. Um wie viel Uhr asks for a clock time.", chinese: "Zhāng counts flat objects like tickets. Jǐ diǎn asks what time." },
    turns: [
      [["Where are you going?", "Wohin fahren Sie?", "Nín qù nǎr?"], ["I’m going to Berlin.", "Ich fahre nach Berlin.", "Wǒ qù Bólín."]],
      [["How many tickets?", "Wie viele Fahrkarten?", "Jǐ zhāng piào?"], ["Just one ticket, please.", "Nur eine Fahrkarte, bitte.", "Wǒ zhǐ yào yì zhāng piào."]],
      [["Here’s your ticket.", "Hier ist Ihre Fahrkarte.", "Zhè shì nín de piào."], ["What time does the train leave?", "Um wie viel Uhr fährt der Zug ab?", "Huǒchē jǐ diǎn kāi?"]]
    ]
  },
  {
    id: "meet", art: "everyday", title: "Meet a neighbor", goal: "Introduce yourself and find common ground.",
    twist: "Use your own name and ask where your neighbor is from.",
    tip: { german: "Ich heiße literally means “I’m called”. Use in for where you live and aus for where you’re from.", chinese: "Jiào introduces your name. Put yě (also) before the verb." },
    turns: [
      [["Hi! What’s your name?", "Hallo! Wie heißt du?", "Nǐ hǎo! Nǐ jiào shénme míngzi?"], ["My name is Anna.", "Ich heiße Anna.", "Wǒ jiào Ānnà."]],
      [["Do you live here?", "Wohnst du hier?", "Nǐ zhù zài zhèr ma?"], ["Yes, I live upstairs.", "Ja, ich wohne oben.", "Duì, wǒ zhù zài lóushàng."]],
      [["I’m from Spain.", "Ich komme aus Spanien.", "Wǒ láizì Xībānyá."], ["I’m from Spain too!", "Ich komme auch aus Spanien!", "Wǒ yě láizì Xībānyá!"]]
    ]
  },
  {
    id: "music", art: "culture", title: "A night of music", goal: "Invite a friend and agree on a time.",
    twist: "Invite your friend to come along and suggest a different time.",
    tip: { german: "In a yes or no question, put the verb first. Use um for the time.", chinese: "Add ma to turn a statement into a yes or no question. Ba softens a suggestion." },
    turns: [
      [["What are you doing tonight?", "Was machst du heute Abend?", "Nǐ jīnwǎn zuò shénme?"], ["I’m going to a concert.", "Ich gehe zu einem Konzert.", "Wǒ qù tīng yīnyuèhuì."]],
      [["I love music!", "Ich liebe Musik!", "Wǒ hěn xǐhuan yīnyuè!"], ["Are you coming along?", "Kommst du mit?", "Nǐ yìqǐ lái ma?"]],
      [["Sure! When?", "Gern! Wann?", "Hǎo a! Jǐ diǎn?"], ["Let’s meet at seven.", "Wir treffen uns um sieben.", "Wǒmen qī diǎn jiàn ba."]]
    ]
  },
  {
    id: "office", art: "work", title: "First day at work", goal: "Find your desk and ask for help.",
    twist: "Ask a colleague where you can get lunch.",
    tip: { german: "Mein goes with masculine or neuter nouns here. Use mir when someone helps you.", chinese: "De marks possession. Wǒ de means “my”. Bāng means “help”." },
    turns: [
      [["Welcome!", "Willkommen!", "Huānyíng!"], ["Where is my desk?", "Wo ist mein Schreibtisch?", "Wǒ de bàngōngzhuō zài nǎr?"]],
      [["Right here.", "Genau hier.", "Jiù zài zhèr."], ["Is this my computer?", "Ist das mein Computer?", "Zhè shì wǒ de diànnǎo ma?"]],
      [["Yes. Is everything okay?", "Ja. Alles in Ordnung?", "Duì. Hái hǎo ma?"], ["Can you help me?", "Kannst du mir helfen?", "Nǐ néng bāng wǒ ma?"]]
    ]
  },
  {
    id: "study", art: "ideas", title: "Lost in translation", goal: "Keep talking when you miss a word.",
    twist: "Ask your partner to explain an unfamiliar word with an example.",
    tip: { german: "Put the second verb at the end after kannst. Noch einmal means “once more”.", chinese: "Zài before a verb means “again”. Yí biàn means one time from start to finish." },
    turns: [
      [["Do you understand?", "Verstehst du das?", "Nǐ tīng dǒng le ma?"], ["Only a little.", "Nur ein bisschen.", "Zhǐ tīng dǒng le yìdiǎn."]],
      [["Am I speaking too fast?", "Spreche ich zu schnell?", "Wǒ shuō de tài kuài le ma?"], ["Please speak more slowly.", "Bitte sprich langsamer.", "Qǐng shuō màn yìdiǎn."]],
      [["Better now?", "Jetzt besser?", "Xiànzài hǎo yìdiǎn le ma?"], ["Can you say that again?", "Kannst du das noch einmal sagen?", "Nǐ néng zài shuō yí biàn ma?"]]
    ]
  },
  {
    id: "late", art: "travel", title: "Running late", goal: "Explain a delay and change your plans.",
    twist: "Explain a delay and suggest a new meeting place.",
    tip: { german: "With weil, move the conjugated verb to the end of the reason.", chinese: "Yīnwèi introduces a reason. Use zài … hòu or simply a duration plus hòu for “in” that much time." },
    turns: [
      [["Where are you?", "Wo bist du?", "Nǐ zài nǎr?"], ["I’m still at the station.", "Ich bin noch am Bahnhof.", "Wǒ hái zài huǒchēzhàn."]],
      [["Why?", "Warum?", "Wèishénme?"], ["Because my train is late.", "Weil mein Zug Verspätung hat.", "Yīnwèi wǒ de huǒchē wǎndiǎn le."]],
      [["When will you arrive?", "Wann kommst du an?", "Nǐ shénme shíhou dào?"], ["I’ll be there in twenty minutes.", "Ich bin in zwanzig Minuten da.", "Wǒ èrshí fēnzhōng hòu dào."]]
    ]
  },
  {
    id: "market", art: "food", title: "Market morning", goal: "Ask about prices and buy fruit.",
    twist: "Buy a different fruit and ask for a smaller amount.",
    tip: { german: "Wie viel asks about a price. Wie viele asks about a count.", chinese: "Duōshao qián asks for the price. Gōngjīn means kilogram." },
    turns: [
      [["What are you looking for?", "Was suchen Sie?", "Nín zhǎo shénme?"], ["I’m looking for fresh apples.", "Ich suche frische Äpfel.", "Wǒ zài zhǎo xīnxiān de píngguǒ."]],
      [["These are very sweet.", "Diese sind sehr süß.", "Zhèxiē hěn tián."], ["How much is a kilo?", "Wie viel kostet ein Kilo?", "Yì gōngjīn duōshao qián?"]],
      [["Three euros.", "Drei Euro.", "Sān ōuyuán."], ["I’ll take two kilos.", "Ich nehme zwei Kilo.", "Wǒ yào liǎng gōngjīn."]]
    ]
  },
  {
    id: "weekend", art: "culture", title: "Weekend stories", goal: "Tell a friend what you did yesterday.",
    twist: "Describe something you actually did last weekend.",
    tip: { german: "Use war for “was”. For a completed activity, pair habe with a participle at the end.", chinese: "Put the time before the action. Le after a verb can mark a completed action." },
    turns: [
      [["How was your weekend?", "Wie war dein Wochenende?", "Nǐ zhōumò guò de zěnmeyàng?"], ["I was at the cinema yesterday.", "Ich war gestern im Kino.", "Wǒ zuótiān qù le diànyǐngyuàn."]],
      [["What did you see?", "Was hast du gesehen?", "Nǐ kàn le shénme?"], ["I saw a comedy.", "Ich habe eine Komödie gesehen.", "Wǒ kàn le yí bù xǐjù."]],
      [["Was it funny?", "War sie lustig?", "Hǎoxiào ma?"], ["We laughed a lot.", "Wir haben viel gelacht.", "Wǒmen xiào de hěn kāixīn."]]
    ]
  },
  {
    id: "keys", art: "everyday", title: "Missing keys", goal: "Retrace your steps with a friend.",
    twist: "Describe a different missing object and where you last saw it.",
    tip: { german: "For a fixed location, auf and unter take the dative. Der Tisch becomes dem Tisch.", chinese: "Location words follow the object. Zhuōzi shàng is on the table and shāfā xià is under the sofa." },
    turns: [
      [["What’s wrong?", "Was ist los?", "Zěnme le?"], ["I can’t find my keys.", "Ich finde meine Schlüssel nicht.", "Wǒ zhǎo bú dào wǒ de yàoshi."]],
      [["Where were they?", "Wo waren sie?", "Gāngcái zài nǎr?"], ["They were on the table.", "Sie lagen auf dem Tisch.", "Gāngcái zài zhuōzi shàng."]],
      [["Look over there!", "Schau mal da!", "Kàn nàbiān!"], ["They’re under the sofa!", "Sie sind unter dem Sofa!", "Zài shāfā xiàmiàn!"]]
    ]
  },
  {
    id: "meeting", art: "work", title: "Move a meeting", goal: "Suggest another time politely.",
    twist: "Turn down Monday and suggest two other times.",
    tip: { german: "Könnten wir is a polite way to suggest a change. The action goes last.", chinese: "Use kěyǐ … ma to ask permission. Gǎi dào introduces the new time." },
    turns: [
      [["Does Monday work?", "Passt Montag?", "Zhōuyī kěyǐ ma?"], ["Unfortunately I’m busy on Monday.", "Am Montag habe ich leider keine Zeit.", "Wǒ zhōuyī kǒngpà méi kòng."]],
      [["What do you suggest?", "Was schlagen Sie vor?", "Nín yǒu shénme jiànyì?"], ["Could we move the meeting to Tuesday?", "Könnten wir das Treffen auf Dienstag verschieben?", "Wǒmen kěyǐ bǎ huìyì gǎi dào zhōu'èr ma?"]],
      [["In the morning?", "Vormittags?", "Shàngwǔ ma?"], ["Ten would be perfect.", "Zehn Uhr wäre perfekt.", "Shí diǎn jiù tài hǎo le."]]
    ]
  },
  {
    id: "gift", art: "ideas", title: "A birthday surprise", goal: "Choose a present together.",
    twist: "Suggest a different gift and explain why it suits Mia.",
    tip: { german: "With schenken, the person receiving the gift takes the dative. Ihr means “to her”.", chinese: "After sòng, put the recipient before the gift. Tài … le expresses “too” or “so”." },
    turns: [
      [["What should we give Mia?", "Was schenken wir Mia?", "Wǒmen sòng Mǐyà shénme?"], ["How about a book?", "Wie wäre es mit einem Buch?", "Sòng yì běn shū zěnmeyàng?"]],
      [["She already has so many.", "Sie hat schon so viele.", "Tā yǐjīng yǒu hěn duō le."], ["Then let’s give her flowers.", "Dann schenken wir ihr Blumen.", "Nà wǒmen sòng tā huā ba."]],
      [["Roses?", "Rosen?", "Méigui ma?"], ["Those are too expensive.", "Die sind zu teuer.", "Nàxiē tài guì le."]]
    ]
  },
  {
    id: "remote", art: "work", title: "Work from home", goal: "Weigh the trade-offs of remote work.",
    twist: "Describe your ideal workplace and ask about a flexible schedule.",
    tip: { german: "Zwar sets up a concession. Aber introduces the counterpoint. Trotzdem starts a new thought with the verb next.", chinese: "Pair suīrán (although) with dànshì (but). Háishi expresses “still” here." },
    turns: [
      [["Where do you prefer to work?", "Wo arbeitest du lieber?", "Nǐ gèng xǐhuan zài nǎr gōngzuò?"], ["I can concentrate better at home.", "Zu Hause kann ich mich besser konzentrieren.", "Wǒ zài jiā gèng néng jízhōng zhùyìlì."]],
      [["Don’t you miss the office?", "Fehlt dir das Büro nicht?", "Nǐ bù xiǎngniàn bàngōngshì ma?"], ["Although I save time, I miss my colleagues.", "Ich spare zwar Zeit, aber meine Kollegen fehlen mir.", "Suīrán wǒ shěng le shíjiān, dànshì wǒ hěn xiǎngniàn tóngshì."]],
      [["So you’re coming back?", "Kommst du also zurück?", "Nà nǐ yào huílái ma?"], ["I’d still prefer to stay at home.", "Trotzdem würde ich lieber zu Hause bleiben.", "Wǒ háishi gèng xiǎng dāi zài jiā."]]
    ]
  },
  {
    id: "hotel", art: "travel", title: "A room mix-up", goal: "Explain a booking error and negotiate a solution.",
    twist: "Explain that you booked a quieter room and ask to change rooms.",
    tip: { german: "Use hätte … gebucht for “would have booked”, but habe … gebucht for what you actually booked. Mit takes the dative.", chinese: "Use shì … de to highlight a detail of your booking. Rúguǒ introduces a condition." },
    turns: [
      [["Here is your single room.", "Hier ist Ihr Einzelzimmer.", "Zhè shì nín de dānrénjiān."], ["I booked a double room.", "Ich habe ein Doppelzimmer gebucht.", "Wǒ dìng de shì shuāngrénjiān."]],
      [["We only have one with a balcony.", "Wir haben nur noch eins mit Balkon.", "Wǒmen zhǐ shèng yì jiān dài yángtái de le."], ["Would I have to pay extra for that?", "Müsste ich dafür extra bezahlen?", "Nà wǒ xūyào éwài fùfèi ma?"]],
      [["No, the price stays the same.", "Nein, der Preis bleibt gleich.", "Bú yòng, jiàgé bú biàn."], ["If the price stays the same, I’ll take it.", "Wenn der Preis gleich bleibt, nehme ich es.", "Rúguǒ jiàgé bú biàn, wǒ jiù yào zhè jiān."]]
    ]
  },
  {
    id: "noise", art: "everyday", title: "Down the hall", goal: "Bring up a noise problem without starting a fight.",
    twist: "Explain why you need quiet and negotiate when the music can start again.",
    tip: { german: "Würdest du … makes a request gentler. Nach zehn means after ten.", chinese: "Néng bu néng asks “could you?” Add yìdiǎn to request a small change." },
    turns: [
      [["Is the music bothering you?", "Stört dich die Musik?", "Yīnyuè chǎo dào nǐ le ma?"], ["Actually, I have to get up early tomorrow.", "Ehrlich gesagt muss ich morgen früh aufstehen.", "Qíshí wǒ míngtiān děi zǎo qǐ."]],
      [["Should I turn it off?", "Soll ich sie ausmachen?", "Yào wǒ guān diào ma?"], ["Could you turn it down a little?", "Würdest du sie etwas leiser machen?", "Nǐ néng bu néng bǎ yīnyuè tiáo xiǎo yìdiǎn?"]],
      [["Of course!", "Natürlich!", "Dāngrán!"], ["Thanks for understanding.", "Danke für dein Verständnis.", "Xièxie nǐ de lǐjiě."]]
    ]
  },
  {
    id: "dinner", art: "food", title: "Dinner for everyone", goal: "Plan a meal around different preferences.",
    twist: "Plan a vegetarian meal for a friend who dislikes tofu.",
    tip: { german: "Statt takes the genitive here. Damit introduces a purpose with the verb last.", chinese: "Use yòng A dàitì B to replace B with A. Zhèyàng introduces the result." },
    turns: [
      [["What shall we cook?", "Was sollen wir kochen?", "Wǒmen zuò shénme cài ne?"], ["I suggest we make soup.", "Ich schlage vor, dass wir Suppe kochen.", "Wǒ jiànyì wǒmen zuò tāng."]],
      [["With chicken?", "Mit Hähnchen?", "Jiā jīròu ma?"], ["We could use tofu instead of meat.", "Wir könnten statt des Fleisches Tofu nehmen.", "Wǒmen kěyǐ yòng dòufu dàitì ròu."]],
      [["Why tofu?", "Warum Tofu?", "Wèishénme yòng dòufu?"], ["So that everyone can eat with us.", "Damit alle mitessen können.", "Zhèyàng dàjiā dōu néng yìqǐ chī."]]
    ]
  },
  {
    id: "film", art: "culture", title: "After the credits", goal: "Disagree about the ending of a film.",
    twist: "Give your opinion of a real film without spoiling the ending.",
    tip: { german: "Use hätte mir … gewünscht for something you wish had been different. After dass, the verb comes last.", chinese: "Juéde means “think” or “feel”. Use gèng before an adjective to say “more”." },
    turns: [
      [["Did you like the film?", "Hat dir der Film gefallen?", "Nǐ xǐhuan zhè bù diànyǐng ma?"], ["The beginning was more exciting than the ending.", "Der Anfang war spannender als das Ende.", "Kāitóu bǐ jiéwěi gèng jīngcǎi."]],
      [["I thought the ending was perfect.", "Ich fand das Ende perfekt.", "Wǒ juéde jiéwěi hěn wánměi."], ["I would have liked a surprise.", "Ich hätte mir eine Überraschung gewünscht.", "Wǒ běnlái xīwàng néng yǒu yí ge jīngxǐ."]],
      [["And the music?", "Und die Musik?", "Yīnyuè ne?"], ["I think the music was wonderful.", "Ich finde, dass die Musik wunderbar war.", "Wǒ juéde yīnyuè hěn měimiào."]]
    ]
  },
  {
    id: "dream", art: "ideas", title: "A year away", goal: "Imagine what you’d do with a year off.",
    twist: "Describe a project you would start and how you would pay for it.",
    tip: { german: "Pair wenn … hätte with würde plus an infinitive to imagine a possibility.", chinese: "Use rúguǒ for “if” and huì for what you would do. Xiān and ránhòu put events in order." },
    turns: [
      [["What would you do with a year off?", "Was würdest du mit einem freien Jahr machen?", "Rúguǒ yǒu yì nián jià, nǐ huì zuò shénme?"], ["If I had time, I’d travel.", "Wenn ich Zeit hätte, würde ich reisen.", "Rúguǒ wǒ yǒu shíjiān, wǒ huì qù lǚxíng."]],
      [["Where would you start?", "Wo würdest du anfangen?", "Nǐ huì cóng nǎr kāishǐ?"], ["First I’d visit my friends abroad.", "Zuerst würde ich meine Freunde im Ausland besuchen.", "Wǒ huì xiān qù kàn wǒ zài guówài de péngyou."]],
      [["And then?", "Und dann?", "Ránhòu ne?"], ["Then I’d learn a new language.", "Dann würde ich eine neue Sprache lernen.", "Ránhòu wǒ huì xué yì mén xīn de yǔyán."]]
    ]
  }
];
