# Firebase for Wake Me There

The app's friends feature (shared locations and quests) runs on a Firebase Realtime Database.

1. Paste `rules.json` into **Realtime Database > Rules**, then tap **Publish**.
2. The app reads the project's public keys from `friends.json` in this repo. Those keys only identify the project. The rules decide who may read and write what:
   - you see a friend's location only after they accept you,
   - a quest can only be given to a friend, and its coins are capped by the giver's level,
   - nobody can change someone else's name, list of friends or location.
