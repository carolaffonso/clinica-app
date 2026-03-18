const mongoose = require("mongoose")

const ConsultaSchema = new mongoose.Schema({

paciente:String,
data:String,
hora:String

})

module.exports = mongoose.model("Consulta",ConsultaSchema)