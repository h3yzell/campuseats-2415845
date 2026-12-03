# AI usage log
## Week 1
- Tool(s): None.
- What I asked for: -
- What I kept, changed or rejected, and why: - 
- One thing the AI got wrong and how I fixed it: -

## Week 2
- Tool(s): None.
- What I asked for: -
- What I kept, changed or rejected, and why: -
- One thing the AI got wrong and how I fixed it: -

## Week 3
- Tool(s): ChatGPT
- What I asked for: 
    Explanation on how to use and the mechanics behind React and Javascript functions like useState, useEffect, reduce, AbortController. The step by step and tracing on how these works and compliment each other.
- What I kept, changed or rejected, and why: 
    I understand the mechanics and the flow behind the functions, so I can apply it to my code.
- One thing the AI got wrong and how I fixed it: -

## Week 4
- Tool(s): Claude
- What I asked for: 
    I struggled with understanding hooks, context, and routing. Therefore, I asked for the flow and for a diagram to see clearly what is happening when I use these. I also asked for guides where things should go since I am quite overwhelmed with many changes that is happening with the new feature.
- What I kept, changed or rejected, and why: 
    I kept the suggested structure and fit it to my app. 
- One thing the AI got wrong and how I fixed it: -

## Week 5
- Tool(s): ChatGPT
- What I asked for:
    I asked how Firebase Auth remembers who is signed in after a refresh, how onAuthStateChanged updates AuthContext, and how a protected route sends someone to login and then back to the page they wanted.
- What I kept, changed or rejected, and why:
    I kept the Firebase auth listener and the loading check so the app waits for Firebase before redirecting. I used the same return-to-page pattern for the daily special so guests can sign in and come straight back to the vendor menu.
- One thing the AI got wrong and how I fixed it:

## Week 6
- Tool(s): ChatGPT
- What I asked for:
    I asked how Firestore listeners update the menu and Orders page without a refresh, how one checkout can create an order for each vendor, and how the daily-special countdown reads its end time from Firestore.
- What I kept, changed or rejected, and why:
    I kept the onSnapshot listeners so changes in Firestore appear in the app automatically. I also kept the batch write because orders from the same checkout should all be saved together. For the daily special, I used the Firestore specialEndsAt timestamp so I can change the end time in the console and see the countdown update live.
- One thing the AI got wrong and how I fixed it:

## Week 7
- Tool(s): ChatGPT 
- What I asked for:
    I asked why the users collection did not show up after I logged in. I also asked how to use Rules Playground for my screenshots.
- What I kept, changed or rejected, and why:
    Turns out that I did not publish firestore rules in firestore, so I publish it then it worked fine. 
- One thing the AI got wrong and how I fixed it:

## Week 8
- Tool(s): ChatGPT
- What I asked for:
    When I add one cake to my cart, the number in the header changes. Why would React draw the other menu cards again if they still look the same? I also wondered how I could test the last few seconds of the daily special without waiting for the timer every time.
- What I kept, changed or rejected, and why:
    I kept memo on the menu cards and useCallback on the cart function so React can skip drawing cards that did not change. For the countdown, I moved the time calculation into its own file. I used a fake clock in the tests so I could check the last few seconds and the exact time the offer ends.
- One thing the AI got wrong and how I fixed it:
    The first cart example matched items using only the item ID. Two shops can have the same item ID, so I kept the shop ID in the check too.
