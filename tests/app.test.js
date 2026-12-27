/* CRAVE. unit tests. Developed by Syed Muhammad Tayyab
   The same tests run on both versions. APP_VERSION picks the folder: project or with-bugs. */
const {
  PRODUCTS, DEMO_ACCOUNT, MAX_QUANTITY, validateAge, validatePassword, validateQuantity,
  requirePositiveQuantity, validateEmail, validateLogin, validateRegistration, calculateDiscount,
  calculateCartTotal, countItems, addToCart, restoreCart, normalizeSearch, searchProducts,
  getOrderStatusTransition, canPlaceOrder, createOrderId, formatPrice
} = require(`../${process.env.APP_VERSION || "project"}/js/app`);

const password = length => "x".repeat(length);

describe("Lab 1: EP and BVA", () => {
  test.each([[17, false], [18, true], [19, true], [59, true], [60, true], [61, false]])(
    "age boundary %i gives %s", (age, expected) => expect(validateAge(age)).toBe(expected)
  );
  test.each([["", false], ["abc", false], [18.5, false], [-1, false], ["35", true]])(
    "age partition %p gives %s", (age, expected) => expect(validateAge(age)).toBe(expected)
  );
  test.each([[0, false], [7, false], [8, true], [9, true], [19, true], [20, true], [21, false]])(
    "password length %i gives %s", (length, expected) => expect(validatePassword(password(length))).toBe(expected)
  );
  test("password that is not text is rejected", () => expect(validatePassword(null)).toBe(false));
  test.each([[0, false], [1, true], [2, true], [9, true], [10, true], [11, false]])(
    "quantity boundary %i gives %s", (quantity, expected) => expect(validateQuantity(quantity)).toBe(expected)
  );
  test.each([[999, 0], [1000, 100], [1001, 100]])(
    "coupon threshold %i gives discount %i",
    (subtotal, discount) => expect(calculateDiscount(subtotal, "CRAVE10", false).discount).toBe(discount)
  );
});

describe("Lab 2: discount decision table", () => {
  test.each([
    ["R1", 1200, "CRAVE10", true, 180, 1020],
    ["R2", 1200, "CRAVE10", false, 120, 1080],
    ["R3", 800, "CRAVE10", true, 40, 760],
    ["R4", 800, "CRAVE10", false, 0, 800],
    ["R5", 1200, "INVALID", true, 60, 1140],
    ["R6", 1200, "INVALID", false, 0, 1200],
    ["R7", 800, "INVALID", true, 40, 760],
    ["R8", 800, "INVALID", false, 0, 800]
  ])("%s: subtotal %i, coupon %s, member %s", (rule, subtotal, coupon, member, discount, total) => {
    expect(calculateDiscount(subtotal, coupon, member)).toEqual({ subtotal, discount, total });
  });
});

describe("Lab 3: basis paths and order states", () => {
  test.each([
    ["P1", false, 2, "LOGIN_REQUIRED"],
    ["P2", true, 0, "EMPTY_CART"],
    ["P3", true, 1, "ORDER_ALLOWED"]
  ])("%s: logged in %s with %i items gives %s", (path, loggedIn, count, expected) => {
    expect(canPlaceOrder(loggedIn, count)).toBe(expected);
  });
  test.each([
    ["Pending", "confirm", "Confirmed"],
    ["Pending", "cancel", "Cancelled"],
    ["Confirmed", "ship", "Shipped"],
    ["Confirmed", "cancel", "Cancelled"],
    ["Shipped", "deliver", "Delivered"],
    ["Shipped", "cancel", "Invalid"],
    ["Delivered", "cancel", "Invalid"],
    ["Cancelled", "confirm", "Invalid"],
    ["Unknown", "confirm", "Invalid"]
  ])("%s + %s gives %s", (status, event, expected) => {
    expect(getOrderStatusTransition(status, event)).toBe(expected);
  });
});

describe("Lab 5: cart", () => {
  test("total is price multiplied by quantity", () => {
    expect(calculateCartTotal([{ price: 600, quantity: 2 }, { price: 450, quantity: 1 }])).toBe(1650);
  });
  test("an empty cart totals zero", () => expect(calculateCartTotal([])).toBe(0));
  test("adding the same dish twice increases its quantity", () => {
    const cart = addToCart(addToCart([], "taco", 1), "taco", 2);
    expect(cart).toHaveLength(1);
    expect(countItems(cart)).toBe(3);
  });
  test("a second dish gets its own line", () => {
    const cart = addToCart(addToCart(addToCart([], "taco", 1), "pizza", 1), "taco", 1);
    expect(cart.map(line => line.quantity)).toEqual([2, 1]);
  });
  test("quantity stops at the limit", () => {
    expect(countItems(addToCart(addToCart([], "taco", 9), "taco", 5))).toBe(MAX_QUANTITY);
  });
  test("a sold-out dish is not added", () => expect(addToCart([], "veggie", 1)).toEqual([]));
  test("an unknown dish is not added", () => expect(addToCart([], "sushi", 1)).toEqual([]));
  test("a tampered saved price is replaced by the menu price", () => {
    const cart = restoreCart([{ id: "burger", price: 1, quantity: 1 }]);
    expect(calculateCartTotal(cart)).toBe(800);
  });
  test("damaged saved lines are dropped", () => {
    expect(restoreCart([null, { id: "burger", quantity: -2 }, { id: "burger", quantity: 99 }])).toEqual([]);
    expect(restoreCart("not a list")).toEqual([]);
  });
});

describe("Lab 5: account, search and helpers", () => {
  test("demo login is accepted, with spaces and capitals in the email", () => {
    expect(validateLogin(" SYED@crave.example ", "Crave@123")).toBe(true);
  });
  test.each([["syed@crave.example", "wrong"], ["other@crave.example", "Crave@123"], ["", ""]])(
    "login %p / %p is rejected", (email, pass) => expect(validateLogin(email, pass)).toBe(false)
  );
  test("a valid registration has no errors", () => {
    expect(validateRegistration({ name: "Ali", age: "22", email: "ali@crave.example", password: "Password1" })).toEqual({});
  });
  test("an empty registration marks every field", () => {
    expect(Object.keys(validateRegistration({}))).toEqual(["name", "age", "email", "password"]);
  });
  test("an email cannot be registered twice", () => {
    const details = { name: "Ali", age: 22, email: DEMO_ACCOUNT.email, password: "Password1" };
    expect(validateRegistration(details).email).toMatch(/already/);
  });
  test.each([["a@b.pk", true], ["a@b", false], ["a b@c.pk", false], [undefined, false]])(
    "email %p gives %s", (email, expected) => expect(validateEmail(email)).toBe(expected)
  );
  test("search ignores spaces and capitals", () => expect(normalizeSearch("  TACO ")).toBe("taco"));
  test("missing search text becomes empty text", () => expect(normalizeSearch(undefined)).toBe(""));
  test("search finds matching dishes", () => expect(searchProducts(PRODUCTS, "pizza")).toHaveLength(1));
  test("an empty search returns the whole menu", () => expect(searchProducts(PRODUCTS, " ")).toBe(PRODUCTS));
  test("each order gets its own number", () => {
    expect([createOrderId(0), createOrderId(1)]).toEqual(["CR-1001", "CR-1002"]);
  });
  test("prices use a thousands separator", () => expect(formatPrice(2490)).toBe("Rs. 2,490"));
});

describe("Lab 5: exceptions", () => {
  test.each([[0], [-1], [1.5], ["2"]])("quantity %p throws", quantity => {
    expect(() => requirePositiveQuantity(quantity)).toThrow("Quantity must be a positive integer");
  });
  test("a valid quantity is returned", () => expect(requirePositiveQuantity(3)).toBe(3));
  test.each([[-1], [NaN], [Infinity], ["1200"]])("subtotal %p throws", subtotal => {
    expect(() => calculateDiscount(subtotal, "CRAVE10", false)).toThrow(RangeError);
  });
});
