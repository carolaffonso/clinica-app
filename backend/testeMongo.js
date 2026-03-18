const { MongoClient, ServerApiVersion } = require('mongodb');

const uri = "mongodb+srv://clinica:clinica@clinica-cluster.2l6cyjq.mongodb.net/?appName=clinica-cluster";

const client = new MongoClient(uri, {
  serverApi: {
    version: ServerApiVersion.v1,
    strict: true,
    deprecationErrors: true,
  }
});

async function run() {

  try {

    await client.connect();

    await client.db("admin").command({ ping: 1 });

    console.log("MongoDB conectado com sucesso!");

  } finally {

    await client.close();

  }

}

run().catch(console.dir);