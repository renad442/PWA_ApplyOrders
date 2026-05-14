var promiseDB = idb.open("MyStore", 6, (upgradeDB) => {
  //upgradeDB.createObjectStore("Products", { keyPath: "id" });
  //upgradeDB.createObjectStore("Orders", { keyPath: "id" });
  var store = upgradeDB.transaction.objectStore("Products");
  store.createIndex("name", "name", { unique: true });
});

document.getElementById("prdBtn").onclick = function () {
  var items = [
    {
      name: "Couch",
      id: "cch-blk-ma",
      price: 499.99,
      color: "black",
      material: "mahogany",
      description: "A very comfy couch",
      quantity: 3,
    },
    {
      name: "Armchair",
      id: "ac-gr-pin",
      price: 299.99,
      color: "grey",
      material: "pine",
      description: "A plush recliner armchair",
      quantity: 7,
    },
    {
      name: "Stool",
      id: "st-re-pin",
      price: 59.99,
      color: "red",
      material: "pine",
      description: "A light, high-stool",
      quantity: 3,
    },
    {
      name: "Chair",
      id: "ch-blu-pin",
      price: 49.99,
      color: "blue",
      material: "pine",
      description: "A plain chair for the kitchen table",
      quantity: 1,
    },
    {
      name: "Dresser",
      id: "dr-wht-ply",
      price: 399.99,
      color: "white",
      material: "plywood",
      description: "A plain dresser with five drawers",
      quantity: 4,
    },
    {
      name: "Cabinet",
      id: "ca-brn-ma",
      price: 799.99,
      color: "brown",
      material: "mahogany",
      description: "An intricately-designed, antique cabinet",
      quantity: 11,
    },
  ];

  promiseDB.then((DB) => {
    var tx = DB.transaction("Products", "readwrite");
    var store = tx.objectStore("Products");

    Promise.all(
      items.map((item) => {
        console.log("adding new item", item);
        store.add(item);
      }),
    ).catch((err) => {
      tx.abort();
      console.log(err);
    });
  });
};

document.getElementById("ordBtn").onclick = function () {
  var items = [
    {
      name: "Cabinet",
      id: "ca-brn-ma",
      price: 799.99,
      color: "brown",
      material: "mahogany",
      description: "An intricately-designed, antique cabinet",
      quantity: 7,
    },
    {
      name: "Armchair",
      id: "ac-gr-pin",
      price: 299.99,
      color: "grey",
      material: "pine",
      description: "A plush recliner armchair",
      quantity: 3,
    },
    {
      name: "Couch",
      id: "cch-blk-ma",
      price: 499.99,
      color: "black",
      material: "mahogany",
      description: "A very comfy couch",
      quantity: 3,
    },
  ];

  promiseDB.then((DB) => {
    var tx = DB.transaction("Orders", "readwrite");
    var store = tx.objectStore("Orders");

    Promise.all(
      items.map((item) => {
        return store.add(item);
      }),
    ).catch((err) => {
      tx.abort();
      console.log(err);
    });
  });
};

document.getElementById("searchBtn").onclick = function () {
  let prdName = document.getElementById("prdName").value;

  promiseDB
    .then((DB) => {
      var tx = DB.transaction("Products", "readonly");
      var store = tx.objectStore("Products");
      //store.get(id)
      var index = store.index("name");
      return index.get(prdName);
    })
    .then((product) => {
      console.log(product);
      if (product) {
        document.getElementById("result").innerHTML = "";
        for (var elem in product) {
          document.getElementById("result").innerHTML +=
            `${elem}:${product[elem]}<br>`;
        }
      } else {
        document.getElementById("result").innerHTML = "not found";
      }
    });
};

/**
 * ApplyOrders
 *
 */
document.getElementById("applyBtn").onclick = function () {
  promiseDB.then((DB) => {
    const tx = DB.transaction(["Products", "Orders"], "readwrite");
    const productStore = tx.objectStore("Products");
    const orderStore = tx.objectStore("Orders");

    return orderStore.getAll().then((orders) => {
      return Promise.all(
        orders.map((order) => {
          return productStore.get(order.id).then((product) => {
            if (!product) {
              console.log(`Product not found: ${order.name}`);
              return;
            }
            if (product.quantity < order.quantity) {
              console.log(
                `Not enough quantity for product ${product.name}. Available: ${product.quantity}, Ordered: ${order.quantity}`,
              );
              return;
            }
            product.quantity -= order.quantity;

            console.log(
              `Applying order for ${order.name}. Remaining quantity: ${product.quantity}`,
            );

            return productStore.put(product);
          });
        }),
      ).catch((err) => {
        tx.abort();
        console.log(err);
      });
    });
  });
};
