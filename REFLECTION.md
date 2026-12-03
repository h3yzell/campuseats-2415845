# Week 1 reflection
1. What is the difference between building a UI imperatively (plain DOM code) and
declaratively (React)?

Imperative means we manually tell the browser what to do step by step. On the other hand, declarative means we just describe how the UI should look based on the data, and React handles the updates for us.

2. Why must a component name start with a capital letter?

Because React uses capital letters to differentiate between custom components and normal HTML elements.

3. What does a fragment <>...</> do, and why not just use a `<div>`?

A fragment allows us to group multiple elements without adding an extra element to the DOM. It doesn't create an unnecessary wrapper that might affect the layout or styling.

4. Name one benefit of splitting the UI into small components.

It makes our code easier to manage and reuse. Instead of writing the same code multiple times, we can create a component once and use it wherever needed.

# Week 6 reflection
1. What happens after I click Place order?

When I click Place order, handleSubmit in CheckoutForm.jsx calls validate to check my name, mahallah, and pickup time. If those values are valid, onPlaceOrder calls handlePlaceOrder in CartPage.jsx. That handler awaits placeOrders, which groups the cart items by vendor and uses one Firestore batch to write an order for each vendor. Each order starts with the status Received and gets a createdAt timestamp from the server. Once Firestore confirms the write, clearCart empties the cart and navigate('/orders') opens the Orders page. There, useMyOrders calls subscribeToMyOrders, which listens for orders with my studentUid and sorts them newest first. I never call setOrders from the checkout or order actions because onSnapshot sends the latest results to the hook, which updates the page.

2. Why is orders a top-level collection, and why copy names and prices?

I used a top-level orders collection so I can fetch all of a student's orders with one studentUid query, even when the orders come from different vendors. Each order still stores vendorId and each line still stores itemId so I know where they came from. I also copy the vendor name and each item's name and price into the order at checkout. That lets the Orders page show what the student actually bought and paid even if a vendor later renames an item, changes its price, or removes it from the menu. The page can display that information directly from the order document.

3. Where does my daily special store and read its data?

My daily special is Amiette's Basque Burnt Cheesecake, stored at vendors/2415845-amiette/menu/2415845-m7. The document uses special: true to mark the item and the Firestore timestamp specialEndsAt to store when the offer ends. useVendor gets live menu data through subscribeToMenu, so editing specialEndsAt in Firestore gives the banner a new value. The line "const endsAt = item.specialEndsAt?.toMillis?.() ?? 0" in src/components/SpecialBanner.jsx reads that timestamp and converts it to milliseconds. The banner subtracts the current time from that value and updates the countdown every second for signed-in users.

# Week 7 reflection

1. What does one of my Firestore rules do?

match /menu/{itemId} {
  allow read: if true;
  allow write: if isAdmin() || (signedIn() && vendorOwner(vendorId) == request.auth.uid);
}

The first line picks the menu items in a shop. The read line lets anyone see the menu. The write line lets an admin change the menu. A shop owner can also change it if they sign in and their user ID matches the shop owner's ID. Firestore blocks everyone else from changing it.

2. Who can read and write users, vendors, menu and orders?

- Guest — Can see approved shops and read menus.
- Student — Can see what a guest sees, make and read my own profile, and edit it if I keep the same role. Can apply for a shop and see my application. Can place and read my own orders, and change the pickup time or cancel while an order is Received.
- Vendor — Can still use my own profile and place orders. Can see and edit my shop, but only an admin can change its owner or approve it. Can change my menu and update the status of orders for my shop.
- Admin — Can read, edit or delete any profile. Can see, add, edit or delete shops, approve applications, change menus and read all orders.

3. Why is hiding the vendor buttons in React not enough to stop a student changing a menu price?

When hiding a button in React, it only changes what the student sees. The student can still try to send a price change to Firestore. Firestore checks who sent the request before it saves the change. The menu rule blocks the student if they do not own the shop and are not an admin.

# Week 8 reflection

1. List your tests (at least 3). For each: what it checks, and what
bug it would catch.

- My checkout test checks that 11:15 pm is rejected, so it would catch a wrong closing time.
- My menu test checks that the Sold out button is disabled, so it would catch a sold-out item that can still be added to the cart.
- My protected route test checks that a guest goes to the login page, so it would catch a guest seeing the Orders page.
- My countdown test checks that an expired offer has no time left, so it would catch a timer that keeps showing after the offer ends.

2. Your deployment: the steps you ran, your live URL, and one
problem you hit (e.g. 404 on refresh) with its fix.

- I set Firebase Hosting to use the dist folder. The npm run deploy command builds the app and uploads it with the Firestore rules. 
- My live site is https://campuseats-2415845.web.app. I needed /orders to work when opened directly, so I used a rewrite that sends the page to index.html. I checked that the live link opened.

3. One decision from Weeks 5–8 you would make differently now,
and why.

I would put the countdown code in its own file from the start. I first wrote it inside the React component. In Week 8, I moved it to features.js so I could test it with a fixed time. Doing that earlier would have made it easier to check when an offer should end.
