# App Store: "Classroom Games" (iPhone + iPad)

Rewritten 2026-12-24 to match the app as it is: eight native games in three languages (repo classroom-games-ios). Every length below was
checked against Apple's limits. The text describes only what is in the app; when a game is added, add its line in all three languages.

## Done
- One app, not many (App Review 4.3), works offline from the first launch, no third-party code.
- Privacy manifest (`PrivacyInfo.xcprivacy`): no tracking, nothing collected, UserDefaults for the app's own settings (CA92.1).
- Grown-up gate: the one link out asks a multiplication question first (`GrownUpGate.swift`, App Review 1.3).
- Encryption question answered in the build (`ITSAppUsesNonExemptEncryption = NO`). Languages declared: en, es, pt-BR. Icon 1024, no transparency.
- Support and privacy pages: support.html, privacy.html. Screenshots: `tools/store_shots.sh` in classroom-games-ios makes them again.

## Still to do
1. A native speaker reads the Spanish, and one reads the Portuguese (in the app and below).
2. The account holder signs in to App Store Connect, accepts the current agreements and makes the listing (bundle id com.arccodex.classroomgames).
   With an individual membership, the store shows the account holder's name as the seller.
3. A build goes up from Xcode, first to TestFlight, then the app is sent for review.

## The same in every language
- **Category:** Education. **Kids category:** ages 6–8. Think before ticking it: once an app is approved there, later versions must keep to the Kids rules.
- **Price:** free, no in-app purchases. **App Privacy:** Data Not Collected. **Age rating:** answer "none" to every item.
- **Support:** https://hapnesbitt.github.io/classroom-games/support.html
- **Privacy policy:** https://hapnesbitt.github.io/classroom-games/privacy.html
- **Marketing:** https://hapnesbitt.github.io/classroom-games/
- **Review notes:** No login. All content is inside the app and works offline. The only link that leaves the app ("More games on the web", at the
  bottom of the first screen) opens after a multiplication question for a grown-up. No data is collected. The language buttons are at the top of the first screen.
- **Screenshots:** iPhone 6.9" 1320×2868 and iPad 13" 2064×2752, eight each, per language. Never a real student's name or face.

## English (U.S.)
- **Name:** Classroom Games: Calm Practice
- **Subtitle:** Letters, math, reading, calm
- **Keywords:** `kindergarten,special education,autism,tracing,letters,subtraction,planets,signs,bilingual,español`
- **Promotional text:** Eight calm games for school and home, in English, Spanish and Portuguese. No ads, no accounts, no timers. Everything works offline.
- **What's new:** First release.

**Description**

```
Eight calm learning games for kindergarten to grade 5 and for special education. Play in English, Spanish or Brazilian Portuguese, and switch language in the middle of a game without losing your place.

Nothing is timed and nothing is scored. A wrong choice quietly fades away, so children practice the right answer.

INSIDE
• Trace a letter: A to Z, a to z and 0 to 9, one stroke at a time (with Ñ in Spanish)
• Concept pairs: big or little, full or empty, over or under
• Sign Match: read the signs you see around town
• Trade a ten: subtract with blocks, then pictures, then numbers
• Show me where: 30 short stories; find the sentence that proves the answer
• Planet line-up: put the planets in order from the Sun
• Winter I Spy: find every mitten or snowman, then count them
• Calm Corner: breathe with a lion, name a feeling, take a break

MADE FOR REAL CLASSROOMS
• Big buttons that work with touch, VoiceOver and Switch Control
• Read-aloud with the device's own voice, off until you turn it on
• A note for adults in most games
• Works offline from the first launch

PRIVATE
No ads. No accounts. No tracking. Nothing is collected, from anyone. The one link to our website is behind a question for a grown-up.

The Spanish and Portuguese were made with the help of AI. If you see something wrong, please tell us through the support page.
```

## Spanish (Mexico)
- **Name:** Juegos de clase en calma
- **Subtitle:** Letras, números y lectura
- **Keywords:** `niños,kínder,educación especial,autismo,letras,trazar,restas,planetas,letreros,bilingüe,calma`
- **Promotional text:** Ocho juegos tranquilos para la escuela y la casa, en español, inglés y portugués. Sin anuncios, sin cuentas, sin reloj. Todo funciona sin internet.
- **What's new:** Primera versión.

**Description**

```
Ocho juegos tranquilos para aprender, desde kínder hasta quinto grado y para educación especial. Juegue en español, inglés o portugués de Brasil, y cambie de idioma a la mitad de un juego sin perder su lugar.

No hay tiempo límite ni puntaje. Una respuesta equivocada solo se desvanece, así que los niños practican la respuesta correcta.

ADENTRO
• Traza una letra: de la A a la Z (con la Ñ) y del 0 al 9, un trazo a la vez
• Pares de conceptos: grande o pequeño, lleno o vacío, por encima o debajo
• Lee los letreros: los letreros que se ven en la calle
• Cambia una decena: restas con bloques, luego con dibujos y luego con números
• Muéstrame dónde: 30 cuentos cortos; busca la oración que prueba la respuesta
• Planetas en fila: pon los planetas en orden desde el Sol
• Veo, veo en invierno: busca todos los mitones o muñecos de nieve, y luego cuéntalos
• Rincón de calma: respira con un león, nombra lo que sientes, toma una pausa

HECHO PARA CLASES DE VERDAD
• Botones grandes que funcionan con el dedo, VoiceOver y Control por botón
• Lectura en voz alta con la voz del aparato, apagada hasta que usted la encienda
• Una nota para adultos en la mayoría de los juegos
• Funciona sin internet desde la primera vez

PRIVADO
Sin anuncios. Sin cuentas. Sin rastreo. No recopilamos nada, de nadie. El único enlace a nuestro sitio web está detrás de una pregunta para una persona adulta.

El español y el portugués se hicieron con ayuda de inteligencia artificial. Si ve algo equivocado, díganos en la página de ayuda.
```

## Portuguese (Brazil)
- **Name:** Jogos da turma com calma
- **Subtitle:** Letras, números e leitura
- **Keywords:** `crianças,educação infantil,educação especial,autismo,letras,traçar,subtração,planetas,placas,calma`
- **Promotional text:** Oito jogos tranquilos para a escola e a casa, em português, inglês e espanhol. Sem anúncios, sem contas, sem relógio. Tudo funciona sem internet.
- **What's new:** Primeira versão.

**Description**

```
Oito jogos tranquilos para aprender, da educação infantil ao quinto ano e para a educação especial. Jogue em português do Brasil, inglês ou espanhol, e troque de idioma no meio de um jogo sem perder o seu lugar.

Não há tempo limite nem pontuação. Uma resposta errada só se apaga, e assim as crianças praticam a resposta certa.

DENTRO DO APP
• Trace uma letra: de A a Z e de 0 a 9, um traço de cada vez
• Pares de conceitos: grande ou pequeno, cheio ou vazio, por cima ou embaixo
• Leia as placas: as placas que você vê na rua
• Troque uma dezena: subtração com blocos, depois com desenhos e depois com números
• Mostre onde está: 30 histórias curtas; encontre a frase que prova a resposta
• Planetas em fila: coloque os planetas em ordem a partir do Sol
• Encontre e conte: ache todas as luvas ou bonecos de neve, e depois conte
• Cantinho da calma: respire com um leão, diga o que sente, faça uma pausa

FEITO PARA TURMAS DE VERDADE
• Botões grandes que funcionam com o dedo, com o VoiceOver e com o Controle Assistivo
• Leitura em voz alta com a voz do aparelho, desligada até você ligar
• Uma nota para adultos na maioria dos jogos
• Funciona sem internet desde a primeira vez

PRIVADO
Sem anúncios. Sem contas. Sem rastreamento. Não coletamos nada, de ninguém. O único link para o nosso site fica atrás de uma pergunta para uma pessoa adulta.

O português e o espanhol foram feitos com a ajuda de inteligência artificial. Se você vir algo errado, conte para nós na página de ajuda.
```
