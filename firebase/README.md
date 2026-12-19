# Friends servers for Wake Me There

The friends feature (shared locations and quests) runs on a free Firebase Realtime Database. Everyone uses the app's server unless they set up their own.

## Make a private server for your group

One person does this once, on a phone or a computer. It is free (Firebase's Spark plan) and takes about 10 minutes. You need a Google account.

1. **Make a project.** Go to [console.firebase.google.com](https://console.firebase.google.com), tap **Create a project**, give it any name, and finish. Google Analytics is not needed.
2. **Turn on sign-in.** Open the ☰ menu: **Security > Authentication > Get started > Sign-in method > Anonymous**, turn it on, then **Save**. No one types a password: each phone gets its own anonymous account.
3. **Make the database.** In the ☰ menu: **Databases & Storage > Realtime Database > Create database**. Pick the place nearest your group (Singapore for the Philippines), choose **Start in locked mode**, then **Enable**. Do not pick Firestore.
4. **Add the rules.** Open the **Rules** tab, delete everything there, paste the whole of [`rules.json`](https://raw.githubusercontent.com/huanglee26/Wake-Me-There/main/firebase/rules.json), then tap **Publish**.
5. **Find the database link.** On the **Data** tab, copy the link at the top. It looks like `https://your-project-default-rtdb.asia-southeast1.firebasedatabase.app`.
6. **Find the web key.** Tap the ⚙️ next to Project Overview, then **Project settings**. Under **Your apps**, tap the **</>** (web) button, give it any nickname, and tap **Register app**. Copy the `apiKey` value. It starts with `AIza`.
7. **Put it in the app.** In Wake Me There: **👥 Friends > Private server**. Paste the web key and the database link, then tap **Use this server**.
8. **Send the key and link to your group.** Everyone does step 7 with the same two values. Then you add each other with friend codes as usual.

### Good to know

- The web key and database link are safe to share with your group. They only say which server to use; the rules decide who sees what. **Never** share your Google password or a "service account" file.
- Friends on a different server cannot see you, and your friend code is different on each server.
- To go back, tap **Use the app's server**. Your friends there are still there.
- The free plan is plenty for a group: about 100 phones at once and 1 GB of data.
- Coins stay on each phone. The server only holds names, levels, friend lists, shared locations and quests.

## What the rules protect

- You see a friend's location only after they accept you, and only while they share it.
- A friendship needs a request first, so nobody can add themselves to your list.
- A quest can only be given to a friend, and its coins are capped by the giver's level.
- A "do something" quest is only done when the giver confirms it.
- Nobody can change someone else's name, friend list or location.

## The app's own server

The app reads the app's server settings from [`friends.json`](../friends.json), so the server can be changed without an app update.
