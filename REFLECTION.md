# Week 1 reflection
1. What is the difference between building a UI imperatively (plain DOM code) and
declaratively (React)?

Imperative means we manually tell the browser what to do step by step. On the other hand, declarative means we just describe how the UI should look based on the data, and React handles the updates for us.

2. Why must a component name start with a capital letter?

Because React uses capital letters to differentiate between custom components and normal HTML elements.

3. What does a fragment <>...</> do, and why not just use a <div>?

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