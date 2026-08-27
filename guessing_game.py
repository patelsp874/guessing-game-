"""
Guess The Number - backend / reference game logic.

Rules:
  * The secret number is a random integer from 1 to 9.
  * A new secret number is chosen every time a game starts (restart).
  * The player has 3 chances to guess it exactly.

This is the original console version. The same rules are implemented in the
browser front end (index.html / script.js) so the game can be played with
nice visuals, but this file stays as the canonical logic.
"""

import random

GUESS_LIMIT = 3
LOW, HIGH = 1, 9


def new_secret_number():
    """Pick a fresh secret number from 1..9 (called on every restart)."""
    return random.randint(LOW, HIGH)


def play_once():
    secret_number = new_secret_number()
    print(f"Guess the right number ({LOW}-{HIGH}) in {GUESS_LIMIT} chances")

    guesses_used = 0
    while guesses_used < GUESS_LIMIT:
        try:
            guess = int(input("guess: "))
        except ValueError:
            print("Please type a whole number.")
            continue

        guesses_used += 1

        if guess == secret_number:
            print("you won, congrats!")
            return True

        if guesses_used < GUESS_LIMIT:
            hint = "too high" if guess > secret_number else "too low"
            print(f"{hint} - {GUESS_LIMIT - guesses_used} left")

    print(f"sorry, you lose. The number was {secret_number}")
    return False


def main():
    while True:
        play_once()
        again = input("play again? (y/n): ").strip().lower()
        if again != "y":
            print("thanks for playing!")
            break


if __name__ == "__main__":
    main()
