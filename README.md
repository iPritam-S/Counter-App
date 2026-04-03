# Counter App

The backend of the counter will only one endpoint.
- we will connct mongodb with it. help us to understand concurrent req concept

## Step 0
- We are building one endpoint `/count`
- One mongodb document storing count
    - As of now, later we can add a sign up signin
- Safe concurrent update using mongo command `$inc`
    - Will learn about this only

## Step 1 - Schema
_id and count: string


---

## Study Notes

```md
# Counter App with MongoDB (Mongoose) — Learning Notes

## 1. Purpose of This Project

The goal of this project was to understand:

- How a backend server interacts with a database
- How to safely update shared data under concurrent requests
- How MongoDB + Mongoose works in a real API
- How atomic operations prevent data loss

---

## 2. Core Problem

We want to build an endpoint:

```

GET /count

````

Each time it is hit:
- Increase a counter by 1
- Store it in MongoDB
- Return updated count

---

## 3. Key Concept: Race Condition

### Naive approach (wrong)

```js
const doc = await Counter.findById("views");
doc.count += 1;
await doc.save();
````

Problem:

* Multiple requests read same value
* Updates overwrite each other
* Leads to lost updates

---

## 4. Solution: Atomic Operation

MongoDB provides `$inc`:

```js
{ $inc: { count: 1 } }
```

This ensures:

* No race condition
* Safe concurrent updates
* Operation happens inside DB

---

## 5. Key Concept: Atomicity

Atomic = indivisible operation

Meaning:

* Multiple requests can safely increment
* No intermediate state is exposed
* No data loss

---

## 6. Database Behavior

### Important concept: Lazy creation

MongoDB does NOT create:

* Database
* Collection

Until data is written

Flow:

1. Connect to DB (just a reference)
2. First insert/update happens
3. MongoDB creates:

   * database
   * collection
   * document

---

## 7. Project Structure

```
project/
│
├── app.js          → main server
├── db.js           → database connection
├── models/
│   └── counter.js  → schema + model
└── .env            → environment variables
```

---

## 8. Database Connection

### db.js

```js
import mongoose from "mongoose";
import dotenv from "dotenv";

dotenv.config();

const URI = process.env.MONGO_URI;

export const connectDB = async () => {
  try {
    await mongoose.connect(URI);
    console.log("MongoDB Connected");
  } catch (err) {
    console.log(`ERROR: Mongo not connected! ${err}`);
    process.exit(1);
  }
};
```

---

## 9. Model Definition

### models/counter.js

```js
import mongoose from "mongoose";

const counterSchema = new mongoose.Schema({
  _id: String,
  count: {
    type: Number,
    default: 0
  }
});

export const Counter = mongoose.model("Counter", counterSchema);
```

### Key points:

* `_id` is controlled manually
* We use `"views"` as fixed identifier
* Only one document exists

---

## 10. Why `_id` is controlled?

Instead of random IDs:

* We want a single global counter
* So we fix `_id = "views"`

This ensures:

* Always updating same document
* No need to search

---

## 11. Main API Endpoint

### app.js

```js
import express from "express";
import { connectDB } from "./db.js";
import { Counter } from "./models/counter.js";

const app = express();

app.get("/count", async (req, res) => {
  try {
    const result = await Counter.findByIdAndUpdate(
      "views",
      { $inc: { count: 1 } },
      { returnDocument: "after", upsert: true }
    );

    return res.status(200).json({
      count: result.count
    });
  } catch (err) {
    return res.status(500).json({
      message: "Internal Server Error"
    });
  }
});
```

---

## 12. Understanding `findByIdAndUpdate`

```js
Counter.findByIdAndUpdate(id, update, options)
```

### Parameters:

#### 1. `"views"`

* `_id` of the document

#### 2. `{ $inc: { count: 1 } }`

* Atomic increment

#### 3. Options:

* `returnDocument: "after"`

  * Return updated document

* `upsert: true`

  * If document doesn’t exist → create it

---

## 13. First Request Flow

1. No document exists
2. `upsert: true` creates:

```json
{ "_id": "views", "count": 1 }
```

---

## 14. Subsequent Requests

Each call:

* Increments count
* Returns updated value

---

## 15. API Design Discussion

### Current response:

#### Success:

```json
{ "count": 5 }
```

#### Error:

```json
{ "message": "Internal Server Error" }
```

### Is this valid?

Yes, but:

* Not consistent structure
* Works for small apps
* Not scalable for large systems

---

## 16. Better API Pattern (for future)

```json
{
  "success": true,
  "data": { "count": 5 }
}
```

```json
{
  "success": false,
  "error": "Internal Server Error"
}
```

---

## 17. Important Backend Concepts Learned

### 1. Atomic Operations

Use DB operators instead of manual updates

### 2. Concurrency Handling

Multiple users can safely update same data

### 3. Separation of Concerns

* db.js → connection
* models → schema
* app.js → routes

### 4. Lazy Database Creation

DB exists only after data insertion

### 5. API Design Basics

Consistency matters as system grows

---

## 18. Mental Models to Remember

* Never trust `read → modify → write` in concurrent systems
* Let database handle shared state updates
* Model = interface, not the database itself
* `_id` = identity of document
* API = contract between backend and frontend

---

## 19. Next Step (Extension)

To move forward:

* Per-user counters
* Authentication (signup/login)
* Multiple documents instead of one global counter

This transitions from:

* Simple system → real backend architecture

<p align="right">Pritam</br>April 3, 2025</p>
