require('dotenv').config();
const express = require('express');
const cors = require('cors');
const { MongoClient, ServerApiVersion, ObjectId } = require('mongodb');

const app = express();
const port = process.env.PORT || 3000;

// Middleware
app.use(cors());
app.use(express.json());

// MongoDB URI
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
    // await client.connect();
    console.log("✅ MongoDB connected successfully!");

    const recipeCollection = client.db("recipeDB").collection("recipes");

    // ✅ Update old recipes that don't have likeCount...
    const updateResult = await recipeCollection.updateMany(
      { likeCount: { $exists: false } },
      { $set: { likeCount: 0 } }
    );
    console.log(`🔧 ${updateResult.modifiedCount} old recipes updated with likeCount = 0`);

    // Root route
    app.get('/', (req, res) => {
      res.send('Hello Bangladesh! Server is running. 🇧🇩');
    });

    // GET user's or all recipes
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

    // DELETE recipe
    app.delete('/add-recipes/:id', async (req, res) => {
      try {
        const id = req.params.id;
        const result = await recipeCollection.deleteOne({ _id: new ObjectId(id) });
        res.json(result);
      } catch (error) {
        console.error(error);
        res.status(500).json({ error: "Failed to delete recipe" });
      }
    });

    // PUT (Update) recipe...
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

    // POST new recipe
    app.post('/add-recipes', async (req, res) => {
      try {
        const recipe = req.body;
        if (recipe.likeCount === undefined) {
          recipe.likeCount = 0;
        }
        const result = await recipeCollection.insertOne(recipe);
        res.json(result);
      } catch (error) {
        console.error(error);
        res.status(500).json({ error: "Failed to add recipe" });
      }
    });

    // GET top 5 recipes..
    app.get('/top-recipes', async (req, res) => {
      try {
        const topRecipes = await recipeCollection
          .find()
          .sort({ likeCount: -1 })
          .limit(6)
          .toArray();
        res.json(topRecipes);
      } catch (error) {
        console.error(error);
        res.status(500).json({ error: "Failed to fetch top recipes" });
      }
    });

    // GET recipe by ID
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

    // PATCH like a recipe (return updated likeCount)
    app.patch('/recipes-details/:id/like', async (req, res) => {
      try {
        const id = req.params.id;

        const updated = await recipeCollection.findOneAndUpdate(
          { _id: new ObjectId(id) },
          { $inc: { likeCount: 1 } },
          { returnDocument: "after" }
        );

        if (!updated.value) {
          return res.status(404).json({ error: "Recipe not found" });
        }

        res.json({ likeCount: updated.value.likeCount });
      } catch (error) {
        console.error(error);
        res.status(500).json({ error: 'Failed to like recipe' });
      }
    });

    // Start server
    app.listen(port, () => {
      console.log(`🚀 Server running on http://localhost:${port}`);
    });

  } catch (err) {
    console.error(err);
    process.exit(1);
  }
}

run().catch(console.dir);
