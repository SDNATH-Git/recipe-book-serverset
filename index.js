// require('dotenv').config()
// const express = require('express')
// const cors = require('cors')
// const app = express()
// const port = process.env.PORT || 3000

// app.use(cors());
// app.use(express.json());



// const { MongoClient, ServerApiVersion } = require('mongodb');
// const uri = `mongodb+srv://${process.env.DB_USER}:${process.env.DB_PASS}@cluster0.y7n1te0.mongodb.net/?retryWrites=true&w=majority&appName=Cluster0`;

// // Create a MongoClient with a MongoClientOptions object to set the Stable API version
// const client = new MongoClient(uri, {
//   serverApi: {
//     version: ServerApiVersion.v1,
//     strict: true,
//     deprecationErrors: true,
//   }
// });

// async function run() {
//   try {
//     // Connect the client to the server	(optional starting in v4.7)
//     await client.connect();
//     // Send a ping to confirm a successful connection
//     await client.db("admin").command({ ping: 1 });
//     console.log("Pinged your deployment. You successfully connected to MongoDB!");
//   } finally {
//     // Ensures that the client will close when you finish/error
//     await client.close();
//   }
// }
// run().catch(console.dir);





// app.get('/', (req, res) => {
//   res.send('Hello Bangladesh!')
// })

// app.listen(port, () => {
//   console.log(`Example app listening on port ${port}`)
// })


require('dotenv').config();
const express = require('express');
const cors = require('cors');
const { MongoClient, ServerApiVersion, ObjectId } = require('mongodb');

const app = express();
const port = process.env.PORT || 3000;

// Middleware
app.use(cors());
app.use(express.json());

// MongoDB URI এবং ক্লায়েন্ট সেটআপ
const uri = `mongodb+srv://${process.env.DB_USER}:${process.env.DB_PASS}@cluster0.y7n1te0.mongodb.net/?retryWrites=true&w=majority&appName=Cluster0`;

const client = new MongoClient(uri, {
  serverApi: {
    version: ServerApiVersion.v1,
    strict: true,
    deprecationErrors: true,
  }
});

async function run() {
  try {
    // MongoDB কানেক্ট
    await client.connect();
    console.log("✅ MongoDB connected successfully!");

    const recipeCollection = client.db("recipeDB").collection("recipes");

    // Root route
    app.get('/', (req, res) => {
      res.send('Hello Bangladesh! Server is running. 🇧🇩');
    });

    // ✅ ১. GET - ইউজারের রেসিপি অথবা সব রেসিপি
    app.get('/add-recipes', async (req, res) => {
      try {
        const email = req.query.email;
        const query = email ? { email } : {};
        const recipes = await recipeCollection.find(query).toArray();
        res.json(recipes);
      } catch (error) {
        console.error(error);
        res.status(500).json({ error: "Failed to fetch recipes" });
      }
    });

    // ✅ ২. DELETE - রেসিপি মুছে ফেলা
    app.delete('/add-recipes/:id', async (req, res) => {
      try {
        const id = req.params.id;
        const result = await recipeCollection.deleteOne({ _id: new ObjectId(id) });
        res.json(result); // { deletedCount: 1 }
      } catch (error) {
        console.error(error);
        res.status(500).json({ error: "Failed to delete recipe" });
      }
    });

    // ✅ ৩. PUT - রেসিপি আপডেট করা
    app.put('/add-recipes/:id', async (req, res) => {
      try {
        const id = req.params.id;
        const updatedData = req.body;
        delete updatedData._id;

        const result = await recipeCollection.updateOne(
          { _id: new ObjectId(id) },
          { $set: updatedData }
        );
        res.json({ result });
      } catch (error) {
        console.error(error);
        res.status(500).json({ error: "Failed to update recipe" });
      }
    });

    // ✅ ৪. POST - নতুন রেসিপি যোগ করা
    app.post('/add-recipes', async (req, res) => {
      try {
        const recipe = req.body;
        const result = await recipeCollection.insertOne(recipe);
        res.json(result);
      } catch (error) {
        console.error(error);
        res.status(500).json({ error: "Failed to add recipe" });
      }
    });

    // ✅ ৫. GET - Top Recipes (by likeCount descending)
    app.get('/top-recipes', async (req, res) => {
      try {
        const topRecipes = await recipeCollection
          .find()
          .sort({ likeCount: -1 }) // বেশি লাইক আগে
          .limit(5)
          .toArray();

        res.json(topRecipes);
      } catch (error) {
        console.error(error);
        res.status(500).json({ error: "Failed to fetch top recipes" });
      }
    });

    app.get('/recipes-details/:id', async (req, res) => {
      try {
        const id = req.params.id;
        const recipe = await recipeCollection.findOne({ _id: new ObjectId(id) });
    
        if (!recipe) {
          return res.status(404).json({ error: "Recipe not found" });
        }
    
        res.json(recipe);
      } catch (error) {
        console.error(error);
        res.status(500).json({ error: "Failed to fetch recipe details" });
      }
    });
    

    // ✅ সার্ভার শুরু
    app.listen(port, () => {
      console.log(`🚀 Server running on http://localhost:${port}`);
    });

  } catch (err) {
    console.error(err);
    process.exit(1);
  }
}

run().catch(console.dir);
