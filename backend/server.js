const jwt = require("jsonwebtoken")
const express = require("express")
const cors = require("cors")
const mongoose = require("mongoose")
const { MongoMemoryServer } = require("mongodb-memory-server")
const User = require("./models/User")
const Consulta = require("./models/Consulta")

const SECRET = "segredo_super"

const app = express()

app.use(cors())
app.use(express.json())

async function iniciarBanco(){

const mongoServer = await MongoMemoryServer.create()
const uri = mongoServer.getUri()

await mongoose.connect(uri)

console.log("Banco MongoDB em memória conectado")

}

// ROTA TESTE
app.get("/", (req,res)=>{
res.json({
mensagem:"API da clínica funcionando"
})
})

// ✅ ROTA CADASTRO
app.post("/cadastro", async (req,res)=>{

const {nome,email,senha,tipo} = req.body

const usuarioExistente = await User.findOne({email})

if(usuarioExistente){
return res.status(400).json({
mensagem:"Email já cadastrado"
})
}

const user = new User({
nome,
email,
senha,
tipo
})

await user.save()

res.json({
mensagem:"Usuário cadastrado com sucesso"
})

})

// ✅ ROTA LOGIN COM TOKEN
app.post("/login", async (req,res)=>{

const {email,senha} = req.body

const user = await User.findOne({email,senha})

if(!user){
return res.status(401).json({
mensagem:"Login inválido"
})
}

const token = jwt.sign(
{ id:user._id, email:user.email },
SECRET,
{ expiresIn:"1h" }
)

res.json({
mensagem:"Login realizado com sucesso",
token:token
})

})

// 🔐 MIDDLEWARE TOKEN
function verificarToken(req,res,next){

const authHeader = req.headers["authorization"]

if(!authHeader){
return res.status(403).json({
mensagem:"Token não fornecido"
})
}

const token = authHeader.split(" ")[1]

jwt.verify(token, SECRET, (err,decoded)=>{

if(err){
return res.status(401).json({
mensagem:"Token inválido"
})
}

req.user = decoded
next()

})

}

// 🔐 ROTA PROTEGIDA
app.get("/perfil", verificarToken, (req,res)=>{

res.json({
mensagem:"Acesso permitido",
usuario:req.user
})

})

// ===============================
// 📅 ETAPA 4 — AGENDAR CONSULTA
// ===============================
app.post("/agendar", async (req,res)=>{

const {paciente,data,hora} = req.body

const existe = await Consulta.findOne({data,hora})

if(existe){
return res.status(400).json({
mensagem:"Horário já ocupado"
})
}

const consulta = new Consulta({
paciente,
data,
hora
})

await consulta.save()

res.json({
mensagem:"Consulta agendada com sucesso"
})

})

// ===============================
// 📋 ETAPA 5 — LISTAR CONSULTAS
// ===============================
app.get("/consultas", async (req,res)=>{

const consultas = await Consulta.find()

res.json(consultas)

})

// INICIAR SERVIDOR
iniciarBanco().then(()=>{

app.listen(3001, ()=>{
console.log("Servidor rodando na porta 3001")
})

})