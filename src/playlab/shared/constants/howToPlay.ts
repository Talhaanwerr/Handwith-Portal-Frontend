/**
 * The "How to Play" lines for every game: one or two short, concrete lines
 * that say what the child actually does. Shown by HowToPlay before a game
 * mounts (see GamePlayer). Keep each game to two lines at most.
 */
/** A game's lines: one list for the whole game, or one list per module. */
export type HowToPlayEntry =
  | readonly string[]
  | { default: readonly string[]; modules: Readonly<Record<string, readonly string[]>> };

export const HOW_TO_PLAY: Readonly<Record<string, HowToPlayEntry>> = {
  "animal-repair": {
    default: [
      "Look carefully at the toy animal on the screen.",
      "Then fix its parts so the toy is whole again.",
    ],
    modules: {
      missing: [
        "Look closely to find the part that is missing from the toy.",
        "Then drag that part back onto the toy where it belongs.",
      ],
      silly: [
        "Look at the toy and tap the silly part that does not belong.",
        "Then drag the right part onto the toy to fix it.",
      ],
    },
  },
  "birthday-party": {
    default: [
      "Look at the party and the friends who are waiting there.",
      "Count what you see, then place the right number where it goes.",
    ],
    modules: {
      each: [
        "Look at each friend at the party, who needs one cupcake.",
        "Drag one cupcake to each friend until everyone has one.",
      ],
      candles: [
        "Count how many candles the birthday cake needs.",
        "Then drag that many candles onto the cake.",
      ],
    },
  },
  "blend-read": [
    "Tap each letter to hear the sound that it makes.",
    "Then tap the picture that matches the word you built.",
  ],
  "brick-abc-tower": {
    default: [
      "Look at the letters at the top and find the next one.",
      "Drag that letter brick on top to build the tower.",
    ],
    modules: {
      three: [
        "Find the next letter to build a tower of 3 letters.",
        "Drag it on top: A, B, C, then D, E, F.",
      ],
      five: [
        "Find the next letter to build a tower of 5 letters.",
        "Drag it on top: A to E, then F to J, and so on.",
      ],
      ten: [
        "Find the next letter to build a tower of 10 letters.",
        "Drag it on top: A to J, then K to T, then U to Z.",
      ],
    },
  },
  "brick-build-steps": [
    "Look carefully at the model that you are going to build.",
    "Then drag the right brick onto the shadow where it fits.",
  ],
  "brick-count-sort": {
    default: [
      "Look at the bricks on the screen and count them carefully.",
      "Then tap or drag the bricks to finish the round.",
    ],
    modules: {
      sort: [
        "Look at the colour of each brick that you see.",
        "Then drag it into the crate that has the same colour.",
      ],
      tower: [
        "Count the bricks one by one as you stack them up.",
        "Then tap That's it! when you have reached the number.",
      ],
    },
  },
  "brick-first-sound": [
    "Look at the picture and think about the word it shows.",
    "Then drag the first letter of the word onto the plate.",
  ],
  "brick-lab": {
    default: [
      "Pick a design that you would like to build.",
      "Then build it with colourful bricks on the plate.",
    ],
    modules: {
      copy: [
        "Look carefully at the design, then build the very same one.",
        "Tap That's it! when you are done to check your work.",
      ],
      free: [
        "Pick a colour and a brick that you would like to use.",
        "Then drag bricks onto the plate to build anything you like.",
      ],
    },
  },
  "brick-pattern-wall": [
    "Look carefully at the pattern of colours in the wall.",
    "Then drag the next brick in the pattern to finish it.",
  ],
  "brick-plus-tower": [
    "Look at the sum and think about how many bricks it needs.",
    "Then drag bricks on to build the tower to match.",
  ],
  "brick-spell-words": [
    "Look at the picture and think of the word it shows.",
    "Then drag letter bricks on, one by one, to spell it.",
  ],
  "burj-lift": {
    default: [
      "Look at the friend waiting in the glass lift.",
      "Help them ride the lift to the right floor.",
    ],
    modules: {
      updown: [
        "Look at the picture in the friend's bubble.",
        "Press up or down to ride to that floor.",
      ],
      match: [
        "Look at the colour of the friend's balloon.",
        "Tap the floor that has the same colour.",
      ],
    },
  },
  "burj-towers": {
    default: [
      "Look at the towers standing side by side.",
      "Listen, then tap the tower that answers.",
    ],
    modules: {
      tallshort: [
        "Listen: is it the taller or the shorter tower?",
        "Tap that tower to give it a gold star.",
      ],
      order: [
        "Find the shortest tower and tap it first.",
        "Then tap the middle one, then the tallest.",
      ],
    },
  },
  "car-garage": {
    default: [
      "Look at the car in the garage and see what it needs.",
      "Then drag the parts onto the car to fix it up.",
    ],
    modules: {
      build: [
        "Look at the next car part that is waiting to be added.",
        "Then drag it onto the car where it belongs.",
      ],
      missing: [
        "Look closely to find the part that is missing from the car.",
        "Then drag the part that fits into the empty spot.",
      ],
    },
  },
  "color-paint": [
    "Listen and tap the crayon that the voice asks for.",
    "Then paint the picture with your finger using that colour.",
  ],
  "color-shape-friends": {
    default: [
      "Listen carefully to what Berry asks you to find.",
      "Then tap the right colour or shape to help Berry.",
    ],
    modules: {
      colors: [
        "Look at the colour that Berry is holding up.",
        "Then tap the tile that has the very same colour.",
      ],
      shapes: [
        "Look at the shape that Berry is holding up.",
        "Then tap the easel that shows the very same shape.",
      ],
      sorter: [
        "Tap a block to pick it up and look at its colour.",
        "Then tap the hole that has the same colour.",
      ],
    },
  },
  "magic-fill": {
    default: ["Tap a paint pot to pick a paint.", "Then tap each part of the picture to fill it."],
    modules: {
      splash: ["Tap a paint pot to pick a colour.", "Then tap each part of the animal to fill it."],
      patterns: [
        "Tap a pot to pick stripes, dots, stars or glitter.",
        "Then tap each part of the animal to fill it.",
      ],
      alive: ["Pick a paint and fill every part of the animal.", "Then watch it come alive!"],
    },
  },
  "paint-number": {
    default: ["Look at the mark on each part.", "Pick the pot that matches, then tap the part."],
    modules: {
      dots: ["Look at the coloured dot on each part.", "Pick the same colour, then tap the part."],
      numbers: [
        "Look at the number on each part.",
        "Pick the pot with that number, then tap the part.",
      ],
      mosaic: [
        "Pick a number, then tap a square with that number.",
        "Paint every number to find the hidden picture!",
      ],
    },
  },
  "glow-studio": {
    default: [
      "Paint with glowing light on the dark board.",
      "Trace, draw or stamp with your finger.",
    ],
    modules: {
      trace: ["Put your finger on the big ring.", "Follow the dots to make the shape glow."],
      mirror: ["Draw anywhere on the dark board.", "Watch your lines turn into a magic pattern!"],
      stamp: ["Listen to what to stamp, then tap the sky.", "Count the stamps as they glow!"],
    },
  },
  "brush-painter": {
    default: ["Tap a paint pot to dip the brush.", "Then paint the animal with your finger."],
    modules: {
      dip: [
        "Tap a paint pot to dip the brush, then paint the animal.",
        "When the brush runs dry, dip it again!",
      ],
      match: [
        "Look at the coloured dot on each part.",
        "Dip the brush in the same colour, then paint that part.",
      ],
      rainbow: ["Dip the brush in the rainbow pot.", "Paint every part, then watch it come alive!"],
      sparkle: ["Dip the brush in any colour.", "Paint the animal with glittery paint!"],
    },
  },
  "look-compare": {
    default: ["Look at the pictures.", "Tap the one you are asked for."],
    modules: {
      large: ["Look at the sizes.", "Tap the large one, the largest or the smallest."],
      same: ["Look at the picture at the top.", "Tap the one below that is just the same."],
      long: ["Look at how long each one is.", "Tap the long one, the longest or the shortest."],
    },
  },
  "measure-it": {
    default: ["Look and listen.", "Tap the right one."],
    modules: {
      tall: ["Look at how tall each one is.", "Tap the tall one, the tallest or the shortest."],
      heavy: ["Look at the two things on the scale.", "Tap the heavier one or the lighter one."],
      blocks: ["Count the blocks under it.", "Tap the number that says how long it is."],
      tools: ["Tap each tool to hear its name.", "Then tap the tool that measures it."],
    },
  },
  "sort-spot": {
    default: ["Look at the things.", "Put each one where it belongs."],
    modules: {
      kind: ["Drag each thing into its group.", "Animals with animals, food with food!"],
      type: ["Drag each thing into its group.", "Look closely: which kind is it?"],
      colour: ["Drag each thing into the box of its colour."],
      odd: ["Three things go together.", "Tap the one that does not belong."],
    },
  },
  "mix-paint": {
    default: [
      "Dip the brush in each paint and dab it on the palette.",
      "Swirl them together to make a new colour, then paint!",
    ],
    modules: {
      orange: [
        "Dab red and yellow on the palette and swirl them together.",
        "Then paint the empty parts with your orange!",
      ],
      green: [
        "Dab blue and yellow on the palette and swirl them together.",
        "Then paint the empty parts with your green!",
      ],
      purple: [
        "Dab red and blue on the palette and swirl them together.",
        "Then paint the empty parts with your purple!",
      ],
      pink: [
        "Dab red and white on the palette and swirl them together.",
        "Then paint the empty parts with your pink!",
      ],
    },
  },
  "brush-strokes": {
    default: [
      "Put your finger on the big dot.",
      "Paint along the dotted line to finish the picture.",
    ],
    modules: {
      lines: ["Start on the big dot.", "Paint straight down the dotted line."],
      curves: ["Start on the big dot.", "Paint along the curvy dotted line."],
      zigzags: ["Start on the big dot.", "Paint the zigzag, up and down."],
      circles: ["Start on the big dot at the top.", "Paint round and round the circle."],
    },
  },
  "colours-build": ["Tap each part to colour it.", "Then watch it drive away!"],
  "colours-emergency": ["Tap each part to colour it.", "Then watch it rush off to help!"],
  "colours-road": ["Tap each part to colour it.", "Then watch it drive away!"],
  "colours-sea": ["Tap each part to colour it.", "Then watch it sail away!"],
  "colours-sky": ["Tap each part to colour it.", "Then watch it fly away!"],
  "colours-space": ["Tap each part to colour it.", "Then watch it zoom away!"],
  "counting-numbers": [
    "Count the things that you can see on the screen.",
    "Then tap or drag the right number to show how many.",
  ],
  "cvc-match": {
    default: [
      "Look at the pictures and read the words next to them.",
      "Then drag each word onto the picture that it matches.",
    ],
    modules: {
      a: [
        "Read the short a words and look at each picture.",
        "Then drag each word onto the picture that it matches.",
      ],
      e: [
        "Read the short e words and look at each picture.",
        "Then drag each word onto the picture that it matches.",
      ],
      i: [
        "Read the short i words and look at each picture.",
        "Then drag each word onto the picture that it matches.",
      ],
      o: [
        "Read the short o words and look at each picture.",
        "Then drag each word onto the picture that it matches.",
      ],
      u: [
        "Read the short u words and look at each picture.",
        "Then drag each word onto the picture that it matches.",
      ],
    },
  },
  "dino-dig": {
    default: [
      "Listen carefully for the letter that the dino needs.",
      "Then choose the right letter to help the dino.",
    ],
    modules: {
      feed: [
        "Listen for the letter that the dino asks for.",
        "Then tap the matching stone to feed the hungry dino.",
      ],
      stones: [
        "Look for the next letter in the alphabet order.",
        "Then drag it into the gap to build the bridge.",
      ],
    },
  },
  "door-count": {
    default: [
      "Look carefully at all of the doors on the screen.",
      "Then tap the right door to find the answer.",
    ],
    modules: {
      count: [
        "Listen for the number that you need to find.",
        "Then tap the door that shows that many things.",
      ],
      compare: [
        "Listen to find out if you need more or fewer.",
        "Then tap the door that has more or fewer things.",
      ],
    },
  },
  "feed-the-fish": [
    "Look at the hungry fish swimming in the water.",
    "Then tap the water to drop some food for them.",
  ],
  "drum-beats": [
    "Tap the big drum as many times as the voice says.",
    "Then tap it again for some more, and count them all.",
  ],
  "feed-the-shark": {
    default: [
      "Look at the lowercase letter fish swimming around.",
      "Then drag each fish to its uppercase letter shark.",
    ],
    modules: {
      one: [
        "Drag the little fish over to its uppercase letter shark.",
        "Feed both sharks, one fish at a time, to finish the round.",
      ],
      both: [
        "Two little fish swim around at the same time.",
        "Drag each fish to its own uppercase letter shark.",
      ],
    },
  },
  "find-the-mouse": {
    default: [
      "Look at the cheese with all of its little holes.",
      "Then tap the answer that you find.",
    ],
    modules: {
      peek: [
        "Watch carefully to see which hole the mouse peeks out of.",
        "Then tap that hole to find the mouse.",
      ],
      count: [
        "Count how many mice are poking out of the cheese.",
        "Then tap the number that you counted.",
      ],
    },
  },
  "finish-song": ["Listen to the bird's song.", "Tap the egg that finishes the rhyme."],
  "food-sort": {
    default: [
      "Look carefully at all of the foods on the screen.",
      "Then drag each one to the plate where it belongs.",
    ],
    modules: {
      colours: [
        "Look at the colour of each food that you see.",
        "Then drag it to the plate that has the matching colour.",
      ],
      shapes: [
        "Look carefully at the shape of each one.",
        "Then drag it to the place where it fits.",
      ],
      sizes: [
        "Look at each food and decide if it is big or small.",
        "Then drag it to the place where it belongs.",
      ],
      kitchen: [
        "Look carefully at each thing that you find in the kitchen.",
        "Then drag it to the place where it belongs.",
      ],
    },
  },
  "fruit-easy": ["Drag each piece onto the plate.", "Make the fruit whole again!"],
  "fruit-tricky": ["Drag all four pieces onto the plate.", "Fit each piece in its place."],
  "jigsaw-fun": [
    "Drag each puzzle piece onto the board, one at a time.",
    "Fit all of the pieces together to finish the picture.",
  ],
  "jungle-spy": [
    "Listen carefully for the hidden letter that you need to find.",
    "Then tap every bubble that has that letter inside.",
  ],
  "letter-hunt": {
    default: [
      "Listen for the letter that Penny asks you to find.",
      "Then tap each matching letter that you can see.",
    ],
    modules: {
      free: [
        "Listen for the letter that Penny asks you to find.",
        "Then tap it as soon as you spot it.",
      ],
      "five-star": [
        "Listen for the letter that Penny asks you to find.",
        "Then tap all five of them to earn your stars.",
      ],
    },
  },
  "letter-tracing": {
    default: [
      "Pick a letter that you would like to trace.",
      "Then trace it slowly with your finger.",
    ],
    modules: {
      uppercase: [
        "Pick a uppercase letter that you would like to trace.",
        "Then trace it slowly with your finger.",
      ],
      lowercase: [
        "Pick a lowercase letter that you would like to trace.",
        "Then trace it slowly with your finger.",
      ],
      numbers: [
        "Pick a number that you would like to trace.",
        "Then trace it slowly with your finger.",
      ],
      sequencing: [
        "Look at the empty spaces that are waiting for letters.",
        "Then drag the letters into the right order to fill them.",
      ],
    },
  },
  "magic-hat": ["Listen to the word the hat wants.", "Drag the right letter into the hat."],
  "magnet-match": [
    "Look at the gray letters that are waiting on the screen.",
    "Then drag each magnet onto the letter that matches it.",
  ],
  "math-maze": {
    default: [
      "Tap the numbers in the right order, one by one.",
      "Follow them along the maze all the way to the prize.",
    ],
    modules: {
      "one-five": [
        "Tap the numbers in order from 1 up to 5.",
        "Follow them along the maze all the way to the prize.",
      ],
      "one-ten": [
        "Tap the numbers in order from 1 up to 10.",
        "Follow them along the maze all the way to the prize.",
      ],
      "count-down": [
        "Tap the numbers in order while counting down.",
        "Follow them along the maze all the way to the prize.",
      ],
      twos: [
        "Tap the numbers in order while counting by twos.",
        "Follow them along the maze all the way to the prize.",
      ],
    },
  },
  "number-groups": {
    default: [
      "Count the things in each group that you see.",
      "Then match each number to the group it belongs with.",
    ],
    modules: {
      plates: [
        "Listen carefully for the number that you need to find.",
        "Then tap the plate that has that many things on it.",
      ],
      cards: [
        "Count the things that you see on each card.",
        "Then drag each number onto the card that matches.",
      ],
    },
  },
  "number-hunt": {
    default: [
      "Look and find the number that you are asked for.",
      "Then match each group to the number that fits it.",
    ],
    modules: {
      find: [
        "Listen carefully for the number that you need to find.",
        "Then tap everything that is wearing that number.",
      ],
      boxes: [
        "Count the things that you see on each card.",
        "Then drag the card to the box that shows its number.",
      ],
    },
  },
  "number-match": [
    "Count the things that you see on each card.",
    "Then drag each number under the card that it matches.",
  ],
  "number-safari": {
    default: [
      "Count the animals you see, then tap the number that tells how many.",
      "If a number is missing, drag it into the gap.",
    ],
    modules: {
      easy: [
        "Count the animals you see, then tap the number that tells how many.",
        "If a number is missing, drag it into the gap.",
      ],
      medium: [
        "Count the animals you see, then tap the number that tells how many.",
        "If a number is missing, drag it into the gap.",
      ],
      hard: [
        "Count the animals you see, then tap the number that tells how many.",
        "If a number is missing, drag it into the gap.",
      ],
    },
  },
  "number-train": {
    default: [
      "Drag the carriages onto the train in the right number order.",
      "Or tap the carriage that is missing from the train.",
    ],
    modules: {
      build: [
        "Look carefully at the numbers on the carriages.",
        "Then drag each one onto the train in the right order.",
      ],
      missing: [
        "Look closely to find the empty spot in the train.",
        "Then tap the carriage that has the missing number.",
      ],
    },
  },
  "ocean-abc": {
    default: [
      "Choose uppercase or lowercase letters, and then pick a letter.",
      "Then build it, pop it, or trace it.",
    ],
    modules: {
      combined: [
        "Choose a letter to start playing.",
        "Then build the letter, pop its bubbles, and trace it.",
      ],
      build: [
        "Choose a letter to start playing.",
        "Then drag the pieces together to build the letter.",
      ],
      pop: [
        "Choose a letter to start playing.",
        "Then tap the bubbles with that letter to pop them.",
      ],
      trace: [
        "Choose a letter to start playing.",
        "Then trace the letter slowly with your finger.",
      ],
    },
  },
  "ocean-hunt": [
    "Look carefully at the row of letters on the screen.",
    "Then drag the missing letter into the empty bubble.",
  ],
  "odd-sound": [
    "Listen carefully to the names of all four pictures.",
    "Then tap the one that starts with a different sound.",
  ],
  "on-off": [
    "Listen to hear if you should put it ON or take it OFF.",
    "Then drag the thing onto its shadow.",
  ],
  "phonics-show": [
    "Look carefully at the picture and listen to its word.",
    "Then tap the letter sound that the word starts with.",
  ],
  "pirate-match": [
    "Look at the letter and the pictures next to it.",
    "Then drag each letter to the picture that it matches.",
  ],
  "plane-seats": {
    default: ["Look at the number on the ticket.", "Tap the seat with that number."],
    modules: {
      number: ["Look at the number on the ticket.", "Tap the seat with that number."],
      sums: ["Count the dots on the ticket.", "Tap the seat with that number."],
    },
  },
  "plane-snacks": {
    default: ["Help the friends on the plane.", "Tap the picture they need."],
    modules: {
      snacks: ["Look at the snack in the bubble.", "Tap that snack on the trolley."],
      window: ["Watch the window. Something flies past!", "Tap the picture of what you saw."],
    },
  },
  "plane-trip": {
    default: ["Look at the bag on the belt.", "Tap the friend with the same bag."],
    modules: {
      bags: ["Look at the bag on the belt.", "Tap the friend with the same bag."],
      pack: ["Look at the thing to pack.", "Tap the sunny or snowy suitcase."],
    },
  },
  "pond-numbers": {
    default: [
      "Count the dots or the frogs that you can see.",
      "Then tap the number that shows how many there are.",
    ],
    modules: {
      quick: [
        "Look quickly at the dots when they show up.",
        "Then tap the number of dots that you saw.",
      ],
      more: [
        "Count the frogs that are sitting on the log.",
        "Then one more hops on, so tap how many there are now.",
      ],
    },
  },
  "rhyme-detective": [
    "Listen to the word on the case file.",
    "Tap the thing in the room that rhymes.",
  ],
  "rhyme-families": {
    default: ["Listen to the word for the picture.", "Drag it to the house it rhymes with."],
    modules: {
      houses: ["Listen to the word for the picture.", "Drag it to the house it rhymes with."],
    },
  },
  "rhyme-match": {
    default: ["Listen to the word in the middle.", "Drag the picture that rhymes onto it."],
    modules: {
      match: ["Listen to the word in the middle.", "Drag the picture that rhymes onto it."],
    },
  },
  "rhyme-or-not": {
    default: ["Listen to the two words.", "Tap thumbs up if they rhyme, thumbs down if not."],
    modules: {
      rhyme: ["Listen to the two words.", "Tap thumbs up if they rhyme, thumbs down if not."],
    },
  },
  "rhyme-rocket": ["Listen to the word on the rocket.", "Fly it to the planet that rhymes."],
  "rhyme-train": ["Listen to each picture.", "Drag each friend to the carriage that rhymes."],
  "rocket-countdown": {
    default: [
      "Look carefully at the rocket on the screen.",
      "Then tap to count and watch it blast off.",
    ],
    modules: {
      count: [
        "Tap the stars in order, counting down from the biggest number to 1.",
        "Then the rocket blasts off.",
      ],
      fuel: [
        "Count how many stars the rocket needs.",
        "Then put in that many star cells to fuel it.",
      ],
    },
  },
  "sesame-activities": {
    default: [
      "Look at the ball or the snack that Percy has or wants.",
      "Then tap the matching ball or snack.",
    ],
    modules: {
      colours: [
        "Look carefully at the ball that Percy is holding.",
        "Then tap the ball that has the same colour.",
      ],
      snack: ["Listen to hear which food the pal wants.", "Then tap the plate that has that food."],
    },
  },
  "shadow-match": {
    default: [
      "Look carefully at the picture and the shadows.",
      "Then drag the picture to its shadow, or tap one.",
    ],
    modules: {
      find: [
        "Look carefully at the big picture on the screen.",
        "Then drag it onto its own matching shadow.",
      ],
      size: [
        "Look carefully at the two shadows on the screen.",
        "Then tap the big one or the small one, as asked.",
      ],
    },
  },
  "shape-circle": ["Tap and drag the circles.", "Find circles all around you!"],
  "shape-match": [
    "Match the shapes first, and then fit in the missing pieces.",
    "Drag each piece to the place where it belongs.",
  ],
  "shape-rectangle": ["Tap and drag the rectangles.", "Find rectangles all around you!"],
  "shape-square": ["Tap and drag the squares.", "Find squares all around you!"],
  "shape-star": ["Tap and drag the stars.", "Find stars all around you!"],
  "shape-triangle": ["Tap and drag the triangles.", "Find triangles all around you!"],
  "silly-robot": {
    default: [
      "Look carefully at the dots on the silly robot.",
      "Then find the part that has the matching dots.",
    ],
    modules: {
      fix: [
        "Look carefully at the dots on the robot's tummy.",
        "Then tap the part that has the same dots.",
      ],
      peek: [
        "Watch carefully as the robot's dots flash on the screen.",
        "Then tap the number of dots that you saw.",
      ],
    },
  },
  "silly-sandwich": ["Listen to the monster's word.", "Put the rhyming fillings on his bread."],
  "sound-show": [
    "Listen to the letter sound on the big sign.",
    "Then tap the picture that starts with that sound.",
  ],
  "sock-case": [
    "Look carefully at all of the socks on the screen.",
    "Then drag the matching sock, or tap the odd one.",
  ],
  "sort-it": {
    default: [
      "Look carefully at each thing on the screen.",
      "Then drag it to the board that it belongs on.",
    ],
    modules: {
      size: [
        "Look carefully at the size of each thing.",
        "Then drag it to the BIG board or the SMALL board.",
      ],
      home: [
        "Look carefully at each thing and think about where it lives.",
        "Then drag it to the board where it lives.",
      ],
    },
  },
  "sort-two-ways": {
    default: [
      "Drag each thing into the tray where it belongs.",
      "Then sort the very same things in another way.",
    ],
    modules: {
      shapes: [
        "Drag each shape into the tray where it belongs.",
        "Then sort the shapes a second time in a new way.",
      ],
      animals: [
        "Drag each animal into the tray where it belongs.",
        "Then sort the animals a second time in a new way.",
      ],
      sweets: [
        "Drag each sweet into the tray where it belongs.",
        "Then sort the sweets a second time in a new way.",
      ],
    },
  },
  "space-letters": [
    "Drag the pieces one by one into the shape of the letter.",
    "Build the whole letter to finish and win.",
  ],
  "tangram-town": {
    default: [
      "Drag each shape onto the picture where it fits.",
      "Fit all seven shapes to finish the picture.",
    ],
    modules: {
      easy: [
        "Drag each shape to the spot with its matching colour.",
        "Fit all seven shapes to finish the picture.",
      ],
      medium: [
        "Drag each shape onto its outline on the picture.",
        "Fit all seven shapes to finish the picture.",
      ],
      hard: [
        "Look carefully at the shadow picture on the screen.",
        "Then drag the seven shapes to fill it up.",
      ],
    },
  },
  "tiny-toy-shop": {
    default: [
      "Look carefully at all of the toys in the shop.",
      "Count them, and then tap your answer.",
    ],
    modules: {
      pick: ["Listen carefully to hear the number that you need.", "Then tap that many toys."],
      add: ["Count the toys in the two little groups.", "Then tap the total number of toys."],
    },
  },
  "whats-inside": [
    "Look carefully at the treasure chest on the screen.",
    "Then tap the toy inside, or the right chest.",
  ],
  "word-quiz": [
    "Look carefully at the picture on the screen.",
    "Then tap the word that matches the picture.",
  ],
  "words-animals": ["Look and listen to each word.", "Tap or drag the one I say."],
  "words-food": ["Look and listen to each word.", "Tap or drag the one I say."],
  "words-home": ["Look and listen to each word.", "Tap or drag the one I say."],
  "words-out": ["Look and listen to each word.", "Tap or drag the one I say."],
  "words-body": ["Look and listen to each word.", "Tap or drag the one I say."],
  "word-builder-a": [
    "Tap the letters to hear their sounds.",
    "Then drag the letters to build the word.",
  ],
  "word-builder-e": [
    "Tap the letters to hear their sounds.",
    "Then drag the letters to build the word.",
  ],
  "word-builder-i": [
    "Tap the letters to hear their sounds.",
    "Then drag the letters to build the word.",
  ],
  "word-builder-o": [
    "Tap the letters to hear their sounds.",
    "Then drag the letters to build the word.",
  ],
  "word-builder-u": [
    "Tap the letters to hear their sounds.",
    "Then drag the letters to build the word.",
  ],
  "rainbow-words-red": [
    "Listen to the word and tap it.",
    "Then tap the word that fits the sentence.",
  ],
  "rainbow-words-orange": [
    "Listen to the word and tap it.",
    "Then tap the word that fits the sentence.",
  ],
  "rainbow-words-yellow": [
    "Listen to the word and tap it.",
    "Then tap the word that fits the sentence.",
  ],
  "rainbow-words-green": [
    "Listen to the word and tap it.",
    "Then tap the word that fits the sentence.",
  ],
  "rainbow-words-blue": [
    "Listen to the word and tap it.",
    "Then tap the word that fits the sentence.",
  ],
  "rainbow-words-indigo": [
    "Listen to the word and tap it.",
    "Then tap the word that fits the sentence.",
  ],
  "rainbow-words-violet": [
    "Listen to the word and tap it.",
    "Then tap the word that fits the sentence.",
  ],
  "our-world-animals": ["Drag each thing to where it belongs.", "Then tap the one I ask for."],
  "our-world-sea": ["Drag each thing to where it belongs.", "Then tap the one I ask for."],
  "our-world-road": ["Drag each thing to where it belongs.", "Then tap the one I ask for."],
  "our-world-food": ["Drag each thing to where it belongs.", "Then tap the one I ask for."],
  "our-world-play": ["Drag each thing to where it belongs.", "Then tap the one I ask for."],
  "our-world-body": ["Drag each thing to where it belongs.", "Then tap the one I ask for."],
  "try-it-float": ["Guess what will happen, then watch.", "Then drag each thing to what it did."],
  "try-it-roll": ["Guess what will happen, then watch.", "Then drag each thing to what it did."],
  "feed-me-farm": ["Look at the animal.", "Tap the food it eats."],
  "feed-me-jungle": ["Look at the animal.", "Tap the food it eats."],
  "feed-me-wild": ["Look at the animal.", "Tap the food it eats."],
  "goes-together-weather": ["Look at the picture.", "Tap what goes with it."],
  "goes-together-homes": ["Look at the picture.", "Tap what goes with it."],
  "goes-together-things": ["Look at the picture.", "Tap what goes with it."],
  "big-small-animals": ["Look at the pictures.", "Tap the big one or the small one."],
  "big-small-food": ["Look at the pictures.", "Tap the big one or the small one."],
  "big-small-toys": ["Look at the pictures.", "Tap the big one or the small one."],
  "peek-a-boo-garden": ["Watch where the animals hide.", "Then tap where the animal is hiding."],
  "peek-a-boo-home": ["Watch where the animals hide.", "Then tap where the animal is hiding."],
  "peek-a-boo-farm": ["Watch where the animals hide.", "Then tap where the animal is hiding."],
  "make-it-garden": ["Tap anywhere to add to your picture.", "Pick another stamp and tap again."],
  "make-it-sky": ["Tap anywhere to add to your picture.", "Pick another stamp and tap again."],
  "make-it-party": ["Tap anywhere to add to your picture.", "Pick another stamp and tap again."],
  "sticker-studio-garden": [
    "Drag the sticker I ask for into the picture.",
    "Then make your own picture and tap Done.",
  ],
  "sticker-studio-space": [
    "Drag the sticker I ask for into the picture.",
    "Then make your own picture and tap Done.",
  ],
  "sticker-studio-farm": [
    "Drag the sticker I ask for into the picture.",
    "Then make your own picture and tap Done.",
  ],
  "sticker-studio-park": [
    "Drag the sticker I ask for into the picture.",
    "Then make your own picture and tap Done.",
  ],
  "sticker-studio-street": [
    "Drag the sticker I ask for into the picture.",
    "Then make your own picture and tap Done.",
  ],
  "sticker-studio-party": [
    "Drag the sticker I ask for into the picture.",
    "Then make your own picture and tap Done.",
  ],
};

/** The lines to show for a game (and the module the child picked, if any). */
export function howToPlayFor(gameId: string, moduleId?: string): readonly string[] | undefined {
  const e = HOW_TO_PLAY[gameId];
  if (!e) return undefined;
  if (Array.isArray(e)) return e;
  const entry = e as {
    default: readonly string[];
    modules: Readonly<Record<string, readonly string[]>>;
  };
  return (moduleId && entry.modules[moduleId]) || entry.default;
}

/**
 * Games that open the card from their own start button (useHowToPlay().gate).
 * Every other game still shows it before the game mounts, so no game is ever
 * without it while the rest are wired up.
 */
export const GATED_GAMES: ReadonlySet<string> = new Set<string>([
  "animal-repair",
  "birthday-party",
  "blend-read",
  "brick-abc-tower",
  "brick-build-steps",
  "brick-count-sort",
  "brick-first-sound",
  "brick-lab",
  "brick-pattern-wall",
  "brick-plus-tower",
  "brick-spell-words",
  "burj-lift",
  "burj-towers",
  "car-garage",
  "color-paint",
  "color-shape-friends",
  "colours-build",
  "magic-fill",
  "paint-number",
  "glow-studio",
  "brush-painter",
  "mix-paint",
  "brush-strokes",
  "sort-spot",
  "measure-it",
  "look-compare",
  "colours-emergency",
  "colours-road",
  "colours-sea",
  "colours-sky",
  "colours-space",
  "counting-numbers",
  "cvc-match",
  "dino-dig",
  "door-count",
  "drum-beats",
  "feed-the-fish",
  "feed-the-shark",
  "find-the-mouse",
  "finish-song",
  "food-sort",
  "fruit-easy",
  "fruit-tricky",
  "jigsaw-fun",
  "jungle-spy",
  "letter-hunt",
  "letter-tracing",
  "magic-hat",
  "magnet-match",
  "math-maze",
  "number-groups",
  "number-hunt",
  "number-match",
  "number-safari",
  "number-train",
  "odd-sound",
  "ocean-abc",
  "ocean-hunt",
  "on-off",
  "pirate-match",
  "phonics-show",
  "plane-seats",
  "plane-snacks",
  "plane-trip",
  "pond-numbers",
  "rhyme-detective",
  "rhyme-families",
  "rhyme-match",
  "rhyme-or-not",
  "rhyme-rocket",
  "rhyme-train",
  "rocket-countdown",
  "sesame-activities",
  "shadow-match",
  "shape-circle",
  "shape-match",
  "shape-rectangle",
  "shape-square",
  "shape-star",
  "shape-triangle",
  "silly-robot",
  "silly-sandwich",
  "sock-case",
  "sound-show",
  "sort-it",
  "sort-two-ways",
  "space-letters",
  "tangram-town",
  "tiny-toy-shop",
  "whats-inside",
  "word-quiz",
  "words-animals",
  "words-food",
  "words-home",
  "words-out",
  "words-body",
  // the lesson kits on NgShell (its Play button opens the card)
  "feed-me-farm",
  "feed-me-jungle",
  "feed-me-wild",
  "goes-together-weather",
  "goes-together-homes",
  "goes-together-things",
  "big-small-animals",
  "big-small-food",
  "big-small-toys",
  "peek-a-boo-garden",
  "peek-a-boo-home",
  "peek-a-boo-farm",
  "make-it-garden",
  "make-it-sky",
  "make-it-party",
  "word-builder-a",
  "word-builder-e",
  "word-builder-i",
  "word-builder-o",
  "word-builder-u",
  "rainbow-words-red",
  "rainbow-words-orange",
  "rainbow-words-yellow",
  "rainbow-words-green",
  "rainbow-words-blue",
  "rainbow-words-indigo",
  "rainbow-words-violet",
  "try-it-float",
  "try-it-roll",
  "our-world-animals",
  "our-world-sea",
  "our-world-road",
  "our-world-food",
  "our-world-play",
  "our-world-body",
  "sticker-studio-garden",
  "sticker-studio-space",
  "sticker-studio-farm",
  "sticker-studio-park",
  "sticker-studio-street",
  "sticker-studio-party",
]);

/**
 * Split games whose LESSONS open on the game's own home screen: the child
 * sees the home, presses Play, gets the "How to Play" card, presses Play and
 * the lesson starts. (Any other lesson still shows the card before the game
 * mounts, so no lesson is ever without it.) NgShell games do this by
 * themselves (the lesson's title screen and its one Play card).
 */
export const LESSON_HOME_GAMES: ReadonlySet<string> = new Set<string>([
  // NgShell
  "animal-repair",
  "birthday-party",
  "brush-painter",
  "brush-strokes",
  "sort-spot",
  "measure-it",
  "look-compare",
  "burj-lift",
  "burj-towers",
  "car-garage",
  "drum-beats",
  "glow-studio",
  "magic-fill",
  "mix-paint",
  "number-groups",
  "number-hunt",
  "number-train",
  "paint-number",
  "plane-seats",
  "plane-snacks",
  "plane-trip",
  "rocket-countdown",
  "shadow-match",
  "silly-robot",
  "sock-case",
  "tiny-toy-shop",
  "whats-inside",
  // converted: home → Play → card → the lesson
  "brick-abc-tower",
  "brick-count-sort",
  "brick-lab",
  "jigsaw-fun",
  "tangram-town",
  "shape-match",
  "blend-read",
  "cvc-match",
  "letter-tracing",
  "math-maze",
  "food-sort",
  "counting-numbers",
  "number-safari",
  "color-shape-friends",
  "sort-two-ways",
  "door-count",
  "pond-numbers",
  "sort-it",
  "find-the-mouse",
  "feed-the-fish",
  "jungle-spy",
  "letter-hunt",
  "magnet-match",
  "dino-dig",
  "feed-the-shark",
  "space-letters",
  "ocean-abc",
  "ocean-hunt",
  "pirate-match",
  "sesame-activities",
]);
