# The Thirteenth Passenger

[Play in browser](https://raresportan.github.io/thirteen/)

![The Thirteenth Passenger gameplay screenshot](preview.png)

Launch The Thirteenth Passenger.app on macOS. Everything runs offline. Click two passenger portraits to exchange their positions. Check the order to hear a witness. Journal revisits past statements without losing progress. Hint fixes one correct position.

Number keys select portraits, Z undoes, H gives a hint, M toggles audio, and Control-Command-F toggles full screen. Progress is stored locally in macOS preferences. You can revisit the final decision after finishing.

Run `sh build.sh` to compile and locally sign the app. Run `sh build.sh test` for the WebKit campaign test and title preview. The test uses an isolated save in memory. The puzzle generator in generate.py checks uniqueness by enumerating every ordering. The narrative clues in src/story.js are paired with those exact puzzles.
