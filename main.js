// set game name
let gameName = "Guess the Word";
document.title = gameName;
document.querySelector("h1").innerHTML = gameName;
document.querySelector(
  "footer"
).innerHTML = `${gameName} Game &copy; ${new Date().getFullYear()}`;

// words
let numOfLetters;
let words;
let secretWord;

function getRandomLettersCount() {
  return Math.floor(Math.random() * 6) + 3; // 3 → 8
}

async function loadWords(letterCount) {
  const response = await fetch("words.json");
  const data = await response.json();
  return data[letterCount];
}

async function startGame() {
  numOfLetters = getRandomLettersCount();

  words = await loadWords(numOfLetters);
  secretWord = words[Math.floor(Math.random() * words.length)].toUpperCase();

  console.log("Letters:", numOfLetters);
  console.log("Words array:", words);
  console.log("Secret word:", secretWord);
}

startGame();

// game logic
let numOfTries = 6;
let currTry = 1;
let numOfHints = Math.floor(Math.random() * (numOfLetters - 1)) + 1;
let hintsTemp = numOfHints;
let messageArea = document.querySelector(".final-message");

// inputs
function generateInputs() {
  const inputsContainer = document.querySelector(".inputs");

  for (let tryNum = 1; tryNum <= numOfTries; tryNum++) {
    const tryDiv = document.createElement("div");
    tryDiv.classList.add(`try-${tryNum}`);
    tryDiv.innerHTML = `<span>Try → ${tryNum}</span>`;
    if (tryNum !== 1) tryDiv.classList.add("disabled-input");

    // create inputs
    for (let letterIndex = 1; letterIndex <= numOfLetters; letterIndex++) {
      const input = document.createElement("input");
      input.type = "text";
      input.id = `guess-${tryNum}-letter-${letterIndex}`;
      input.setAttribute("maxlength", "1");
      tryDiv.appendChild(input);
    }
    inputsContainer.appendChild(tryDiv);
  }
  inputsContainer.children[0].children[1].focus();

  // solve tab problem (all disabled)
  const inputsInDisable = document.querySelectorAll(".disabled-input input");
  inputsInDisable.forEach((input) => (input.disabled = true));

  // make all small or capital
  const inputs = document.querySelectorAll("input");
  inputs.forEach((input, index) => {
    input.addEventListener("input", function () {
      this.value = this.value.toUpperCase();
      // console.log(index);

      // make the focus change
      const nextInput = inputs[index + 1];
      if (nextInput) nextInput.focus();
    });

    // move with keyboard arrows
    input.addEventListener("keydown", function (event) {
      const currIndex = Array.from(inputs).indexOf(event.target);
      if (event.key === "ArrowRight") {
        const nextInput = currIndex + 1;
        if (nextInput < inputs.length) inputs[nextInput].focus();
      }
      if (event.key === "ArrowLeft") {
        const prevInput = currIndex - 1;
        if (prevInput >= 0) inputs[prevInput].focus();
      }
    });
  });
}

window.onload = function () {
  generateInputs();
};

const guessButton = document.querySelector(".check");
guessButton.addEventListener("click", checkWord);

function checkWord() {
  let successGuess = true;
  console.log(secretWord);
  for (let letterIndex = 1; letterIndex <= numOfLetters; letterIndex++) {
    const inputField = document.querySelector(
      `#guess-${currTry}-letter-${letterIndex}`
    );
    const letter = inputField.value.toUpperCase();
    // console.log(letter);
    const actualLetter = secretWord[letterIndex - 1];

    // game logic
    if (letter === actualLetter) {
      inputField.classList.add("in-place");
    } else if (secretWord.includes(letter) && letter !== "") {
      inputField.classList.add("not-in-place");
      successGuess = false;
    } else {
      inputField.classList.add("wrong");
      successGuess = false;
    }
  }
  // check win or lose
  if (successGuess) {
    // console.log("You Win!");
    if (numOfHints === hintsTemp) {
      messageArea.innerHTML = `<p>Congrats! You didn’t use any hints.</p>`;
    } else {
      messageArea.innerHTML = `You win! The word is <span>${secretWord}</span>`;
    }

    // add disabled class in all try divs
    let allTries = document.querySelectorAll(".inputs > div");
    allTries.forEach((tryDiv) => {
      tryDiv.classList.add("disabled-input");
    });
    hintButton.disabled = true;
    guessButton.disabled = true;
  } else {
    // console.log("You Lose!");
    document.querySelector(`.try-${currTry}`).classList.add("disabled-input");
    const currTryInputs = document.querySelectorAll(`.try-${currTry} input`);
    currTryInputs.forEach((input) => (input.disabled = true));

    currTry++;

    const nextTryInputs = document.querySelectorAll(`.try-${currTry} input`);
    nextTryInputs.forEach((input) => (input.disabled = false));
    const nextTryDiv = document.querySelector(`.try-${currTry}`);
    if (nextTryDiv) {
      nextTryDiv.classList.remove("disabled-input");
      nextTryDiv.children[1].focus();
    } else {
      messageArea.innerHTML = `Ahaaa, what a loser! The word is <span>${secretWord}</span>`;
      guessButton.disabled = true;
      hintButton.disabled = true;
    }
  }
}

// hints
document.querySelector(".hint span").innerHTML = numOfHints;
const hintButton = document.querySelector(".hint");
hintButton.addEventListener("click", getHint);

function getHint() {
  if (numOfHints > 0) {
    numOfHints--;
    document.querySelector(".hint span").innerHTML = numOfHints;
    const enabledInputs = document.querySelectorAll("input:not([disabled])");
    // console.log(enabledInputs)
    const emptyEnabledInputs = Array.from(enabledInputs).filter(
      (input) => input.value === ""
    );
    // console.log(emptyEnabledInputs)
    if (emptyEnabledInputs.length > 0) {
      const randomIndex = Math.floor(Math.random() * emptyEnabledInputs.length);
      const randomInput = emptyEnabledInputs[randomIndex];
      const indexToFill = Array.from(enabledInputs).indexOf(randomInput);
      /*
       * randomIndex selects a random empty input from the filtered list
       * but it does NOT represent the letter position in the word.
       *
       * indexToFill gets the actual position of that input
       * among all enabled inputs, which matches the word order.
       *
       * This ensures the hinted letter appears in the correct place.
       */
      if (indexToFill !== -1) {
        randomInput.value = secretWord[indexToFill].toUpperCase();
      }
    }
  } else {
    hintButton.disabled = true;
  }
}

// handle Enter, shiftEnter , backspace
document.addEventListener("keydown", function (event) {
  if (event.key === "Enter") {
    event.preventDefault();

    if (event.shiftKey) {
      document.querySelector(".hint")?.click();
    } else {
      document.querySelector(".check")?.click();
    }
  }
  if (event.key === "Backspace") {
    const notDisabledInputs = document.querySelectorAll(
      "input:not([disabled])"
    );

    const currIndex = Array.from(notDisabledInputs).indexOf(
      document.activeElement
    );

    if (currIndex > 0) {
      const currInput = notDisabledInputs[currIndex];
      const prevInput = notDisabledInputs[currIndex - 1];

      currInput.value = "";
      prevInput.value = "";
      prevInput.focus();
    }
  }
  if (
    (event.key === "ArrowUp" || event.key === "ArrowDown") &&
    event.target.tagName === "INPUT"
  ) {
    event.preventDefault();
  }
});
