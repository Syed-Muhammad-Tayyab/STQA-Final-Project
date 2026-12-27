window.STQA_RESULTS = {
  "browser": "Chromium 159.0.8154.112",
  "project": {
    "unit": {
      "total": 83,
      "failed": []
    },
    "browser": {
      "total": 29,
      "failed": []
    }
  },
  "with-bugs": {
    "unit": {
      "total": 83,
      "failed": [
        "age boundary 18 gives true",
        "R1: subtotal 1200, coupon CRAVE10, member true",
        "P2: logged in true with 0 items gives EMPTY_CART",
        "Delivered + cancel gives Invalid"
      ]
    },
    "browser": {
      "total": 29,
      "failed": [
        "TC-09",
        "TC-11",
        "TC-12",
        "TC-24",
        "TC-27"
      ]
    }
  },
  "bugs": [
    {
      "id": "WB-01",
      "title": "Age 18 is rejected",
      "technique": "Boundary value analysis",
      "severity": "High",
      "file": "with-bugs/js/app.js",
      "function": "validateAge",
      "wrong": "n > MIN_AGE",
      "right": "n >= MIN_AGE",
      "steps": "Create an account with age 18",
      "unit": [
        "age boundary 18 gives true"
      ],
      "browser": [
        "TC-09"
      ],
      "expected": "Welcome, Test User.",
      "actual": "Age must be a whole number from 18 to 60.",
      "screenshot": "results/screenshots/with-bugs/TC-09.jpg"
    },
    {
      "id": "WB-02",
      "title": "Members lose their 5% when they use a coupon",
      "technique": "Decision table",
      "severity": "High",
      "file": "with-bugs/js/app.js",
      "function": "calculateDiscount",
      "wrong": "else if (isMember)",
      "right": "if (isMember)",
      "steps": "Add 2 Loaded Dogs, apply CRAVE10 and tick member",
      "unit": [
        "R1: subtotal 1200, coupon CRAVE10, member true"
      ],
      "browser": [
        "TC-12"
      ],
      "expected": "Rs. 1,200 / Rs. 180 / Rs. 1,020",
      "actual": "Rs. 1,200 / Rs. 120 / Rs. 1,080",
      "screenshot": "results/screenshots/with-bugs/TC-12.jpg"
    },
    {
      "id": "WB-03",
      "title": "An empty bag can be ordered",
      "technique": "Basis path testing",
      "severity": "High",
      "file": "with-bugs/js/app.js",
      "function": "canPlaceOrder",
      "wrong": "cartCount < 0",
      "right": "cartCount <= 0",
      "steps": "Log in and press Place order with an empty bag",
      "unit": [
        "P2: logged in true with 0 items gives EMPTY_CART"
      ],
      "browser": [
        "TC-11"
      ],
      "expected": "Your bag is empty. Add food first.",
      "actual": "Order placed for Rs. 0",
      "screenshot": "results/screenshots/with-bugs/TC-11.jpg"
    },
    {
      "id": "WB-04",
      "title": "A delivered order can be cancelled",
      "technique": "State transition testing",
      "severity": "Medium",
      "file": "with-bugs/js/app.js",
      "function": "getOrderStatusTransition",
      "wrong": "Delivered: { cancel: \"Cancelled\" }",
      "right": "Delivered: {}",
      "steps": "Place an order, then confirm, ship and deliver it",
      "unit": [
        "Delivered + cancel gives Invalid"
      ],
      "browser": [
        "TC-24"
      ],
      "expected": "Delivered, no actions left",
      "actual": "Delivered, \"Cancel order\" offered",
      "screenshot": "results/screenshots/with-bugs/TC-24.jpg"
    },
    {
      "id": "WB-05",
      "title": "The Subscribe button cannot be clicked",
      "technique": "Browser testing",
      "severity": "Medium",
      "file": "with-bugs/css/style.css",
      "function": ".ghost",
      "wrong": "pointer-events rule is missing",
      "right": ".ghost { pointer-events: none; }",
      "steps": "Click Subscribe in the footer",
      "unit": [],
      "browser": [
        "TC-27"
      ],
      "expected": "Please enter a valid email address. (abc@ kept)",
      "actual": "Nothing happened",
      "screenshot": "results/screenshots/with-bugs/TC-27.jpg"
    }
  ],
  "cases": [
    {
      "id": "TC-01",
      "requirement": "Menu shows dishes, prices and availability",
      "expected": "6 dishes, 1 sold out",
      "project": {
        "status": "PASS",
        "screenshot": "results/screenshots/project/TC-01.jpg"
      },
      "with-bugs": {
        "status": "PASS",
        "screenshot": "results/screenshots/with-bugs/TC-01.jpg"
      }
    },
    {
      "id": "TC-02",
      "requirement": "Search by name",
      "expected": "1 dish found",
      "project": {
        "status": "PASS",
        "screenshot": "results/screenshots/project/TC-02.jpg"
      },
      "with-bugs": {
        "status": "PASS",
        "screenshot": "results/screenshots/with-bugs/TC-02.jpg"
      }
    },
    {
      "id": "TC-03",
      "requirement": "Search with no match",
      "expected": "No matching food found.",
      "project": {
        "status": "PASS",
        "screenshot": "results/screenshots/project/TC-03.jpg"
      },
      "with-bugs": {
        "status": "PASS",
        "screenshot": "results/screenshots/with-bugs/TC-03.jpg"
      }
    },
    {
      "id": "TC-04",
      "requirement": "Unavailable food cannot be added",
      "expected": "Sold out, disabled",
      "project": {
        "status": "PASS",
        "screenshot": "results/screenshots/project/TC-04.jpg"
      },
      "with-bugs": {
        "status": "PASS",
        "screenshot": "results/screenshots/with-bugs/TC-04.jpg"
      }
    },
    {
      "id": "TC-05",
      "requirement": "Checkout needs a login (path P1)",
      "expected": "Please log in before placing an order.",
      "project": {
        "status": "PASS",
        "screenshot": "results/screenshots/project/TC-05.jpg"
      },
      "with-bugs": {
        "status": "PASS",
        "screenshot": "results/screenshots/with-bugs/TC-05.jpg"
      }
    },
    {
      "id": "TC-06",
      "requirement": "Wrong password is rejected",
      "expected": "Invalid email or password.",
      "project": {
        "status": "PASS",
        "screenshot": "results/screenshots/project/TC-06.jpg"
      },
      "with-bugs": {
        "status": "PASS",
        "screenshot": "results/screenshots/with-bugs/TC-06.jpg"
      }
    },
    {
      "id": "TC-07",
      "requirement": "Age and password below minimum are rejected",
      "expected": "Age must be a whole number from 18 to 60. Password must be 8 to 20 characters.",
      "project": {
        "status": "PASS",
        "screenshot": "results/screenshots/project/TC-07.jpg"
      },
      "with-bugs": {
        "status": "PASS",
        "screenshot": "results/screenshots/with-bugs/TC-07.jpg"
      }
    },
    {
      "id": "TC-08",
      "requirement": "Age and password above maximum are rejected",
      "expected": "Age must be a whole number from 18 to 60. Password must be 8 to 20 characters.",
      "project": {
        "status": "PASS",
        "screenshot": "results/screenshots/project/TC-08.jpg"
      },
      "with-bugs": {
        "status": "PASS",
        "screenshot": "results/screenshots/with-bugs/TC-08.jpg"
      }
    },
    {
      "id": "TC-09",
      "requirement": "Age and password at minimum are accepted",
      "expected": "Welcome, Test User.",
      "project": {
        "status": "PASS",
        "screenshot": "results/screenshots/project/TC-09.jpg"
      },
      "with-bugs": {
        "status": "FAIL",
        "screenshot": "results/screenshots/with-bugs/TC-09.jpg"
      }
    },
    {
      "id": "TC-10",
      "requirement": "Demo login is accepted",
      "expected": "Welcome, Syed Tayyab.",
      "project": {
        "status": "PASS",
        "screenshot": "results/screenshots/project/TC-10.jpg"
      },
      "with-bugs": {
        "status": "PASS",
        "screenshot": "results/screenshots/with-bugs/TC-10.jpg"
      }
    },
    {
      "id": "TC-11",
      "requirement": "Checkout needs food in the bag (path P2)",
      "expected": "Your bag is empty. Add food first.",
      "project": {
        "status": "PASS",
        "screenshot": "results/screenshots/project/TC-11.jpg"
      },
      "with-bugs": {
        "status": "FAIL",
        "screenshot": "results/screenshots/with-bugs/TC-11.jpg"
      }
    },
    {
      "id": "TC-12",
      "requirement": "Discount rule R1",
      "expected": "Rs. 1,200 / Rs. 180 / Rs. 1,020",
      "project": {
        "status": "PASS",
        "screenshot": "results/screenshots/project/TC-12.jpg"
      },
      "with-bugs": {
        "status": "FAIL",
        "screenshot": "results/screenshots/with-bugs/TC-12.jpg"
      }
    },
    {
      "id": "TC-13",
      "requirement": "Discount rule R2",
      "expected": "Rs. 1,200 / Rs. 120 / Rs. 1,080",
      "project": {
        "status": "PASS",
        "screenshot": "results/screenshots/project/TC-13.jpg"
      },
      "with-bugs": {
        "status": "PASS",
        "screenshot": "results/screenshots/with-bugs/TC-13.jpg"
      }
    },
    {
      "id": "TC-14",
      "requirement": "Discount rule R3",
      "expected": "Rs. 800 / Rs. 40 / Rs. 760",
      "project": {
        "status": "PASS",
        "screenshot": "results/screenshots/project/TC-14.jpg"
      },
      "with-bugs": {
        "status": "PASS",
        "screenshot": "results/screenshots/with-bugs/TC-14.jpg"
      }
    },
    {
      "id": "TC-15",
      "requirement": "Discount rule R4",
      "expected": "Rs. 800 / Rs. 0 / Rs. 800",
      "project": {
        "status": "PASS",
        "screenshot": "results/screenshots/project/TC-15.jpg"
      },
      "with-bugs": {
        "status": "PASS",
        "screenshot": "results/screenshots/with-bugs/TC-15.jpg"
      }
    },
    {
      "id": "TC-16",
      "requirement": "Discount rule R5",
      "expected": "Rs. 1,200 / Rs. 60 / Rs. 1,140",
      "project": {
        "status": "PASS",
        "screenshot": "results/screenshots/project/TC-16.jpg"
      },
      "with-bugs": {
        "status": "PASS",
        "screenshot": "results/screenshots/with-bugs/TC-16.jpg"
      }
    },
    {
      "id": "TC-17",
      "requirement": "Discount rule R6",
      "expected": "Rs. 1,200 / Rs. 0 / Rs. 1,200",
      "project": {
        "status": "PASS",
        "screenshot": "results/screenshots/project/TC-17.jpg"
      },
      "with-bugs": {
        "status": "PASS",
        "screenshot": "results/screenshots/with-bugs/TC-17.jpg"
      }
    },
    {
      "id": "TC-18",
      "requirement": "Discount rule R7",
      "expected": "Rs. 800 / Rs. 40 / Rs. 760",
      "project": {
        "status": "PASS",
        "screenshot": "results/screenshots/project/TC-18.jpg"
      },
      "with-bugs": {
        "status": "PASS",
        "screenshot": "results/screenshots/with-bugs/TC-18.jpg"
      }
    },
    {
      "id": "TC-19",
      "requirement": "Discount rule R8",
      "expected": "Rs. 800 / Rs. 0 / Rs. 800",
      "project": {
        "status": "PASS",
        "screenshot": "results/screenshots/project/TC-19.jpg"
      },
      "with-bugs": {
        "status": "PASS",
        "screenshot": "results/screenshots/with-bugs/TC-19.jpg"
      }
    },
    {
      "id": "TC-20",
      "requirement": "Quantity stops at 10",
      "expected": "10",
      "project": {
        "status": "PASS",
        "screenshot": "results/screenshots/project/TC-20.jpg"
      },
      "with-bugs": {
        "status": "PASS",
        "screenshot": "results/screenshots/with-bugs/TC-20.jpg"
      }
    },
    {
      "id": "TC-21",
      "requirement": "Order is created (path P3)",
      "expected": "CR-1001 Pending Rs. 450",
      "project": {
        "status": "PASS",
        "screenshot": "results/screenshots/project/TC-21.jpg"
      },
      "with-bugs": {
        "status": "PASS",
        "screenshot": "results/screenshots/with-bugs/TC-21.jpg"
      }
    },
    {
      "id": "TC-22",
      "requirement": "Pending order can be cancelled",
      "expected": "Cancelled",
      "project": {
        "status": "PASS",
        "screenshot": "results/screenshots/project/TC-22.jpg"
      },
      "with-bugs": {
        "status": "PASS",
        "screenshot": "results/screenshots/with-bugs/TC-22.jpg"
      }
    },
    {
      "id": "TC-23",
      "requirement": "Confirmed order can still be cancelled",
      "expected": "Cancelled",
      "project": {
        "status": "PASS",
        "screenshot": "results/screenshots/project/TC-23.jpg"
      },
      "with-bugs": {
        "status": "PASS",
        "screenshot": "results/screenshots/with-bugs/TC-23.jpg"
      }
    },
    {
      "id": "TC-24",
      "requirement": "Delivered order cannot be cancelled",
      "expected": "Delivered, no actions left",
      "project": {
        "status": "PASS",
        "screenshot": "results/screenshots/project/TC-24.jpg"
      },
      "with-bugs": {
        "status": "FAIL",
        "screenshot": "results/screenshots/with-bugs/TC-24.jpg"
      }
    },
    {
      "id": "TC-25",
      "requirement": "Edited saved price is ignored",
      "expected": "Rs. 800",
      "project": {
        "status": "PASS",
        "screenshot": "results/screenshots/project/TC-25.jpg"
      },
      "with-bugs": {
        "status": "PASS",
        "screenshot": "results/screenshots/with-bugs/TC-25.jpg"
      }
    },
    {
      "id": "TC-26",
      "requirement": "Damaged saved bag does not crash the page",
      "expected": "0 items, 0 errors",
      "project": {
        "status": "PASS",
        "screenshot": "results/screenshots/project/TC-26.jpg"
      },
      "with-bugs": {
        "status": "PASS",
        "screenshot": "results/screenshots/with-bugs/TC-26.jpg"
      }
    },
    {
      "id": "TC-27",
      "requirement": "Subscribe checks the email",
      "expected": "Please enter a valid email address. (abc@ kept)",
      "project": {
        "status": "PASS",
        "screenshot": "results/screenshots/project/TC-27.jpg"
      },
      "with-bugs": {
        "status": "FAIL",
        "screenshot": "results/screenshots/with-bugs/TC-27.jpg"
      }
    },
    {
      "id": "TC-28",
      "requirement": "Closed bag cannot take keyboard focus",
      "expected": "not focused",
      "project": {
        "status": "PASS",
        "screenshot": "results/screenshots/project/TC-28.jpg"
      },
      "with-bugs": {
        "status": "PASS",
        "screenshot": "results/screenshots/with-bugs/TC-28.jpg"
      }
    },
    {
      "id": "TC-29",
      "requirement": "Page fits a phone screen",
      "expected": "no sideways scroll",
      "project": {
        "status": "PASS",
        "screenshot": "results/screenshots/project/TC-29.jpg"
      },
      "with-bugs": {
        "status": "PASS",
        "screenshot": "results/screenshots/with-bugs/TC-29.jpg"
      }
    }
  ]
};
